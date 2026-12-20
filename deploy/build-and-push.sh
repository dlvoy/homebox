#!/usr/bin/env bash
# Builds the fork's Homebox image with upstream's own root Dockerfile and pushes it to
# registry.dzienia.pl, tagged `latest-amd64` and `<commit-sha>-amd64`. Runs on WSL.
# See docs/specs/01-fork-build-and-deploy.
#
# Usage: bash deploy/build-and-push.sh [registry-username]
#
# The image is built from the committed tree (git archive HEAD): uncommitted changes are not in
# it, so what runs on the NAS is always exactly the commit in its tag.
# Logs in to the registry only when there is no stored login for it, or when a username or
# REGISTRY_PASSWORD is given (then prompts for the password unless REGISTRY_PASSWORD is set).

set -euo pipefail
cd "$(dirname "$0")/.."

REGISTRY=registry.dzienia.pl
IMAGE="$REGISTRY/homebox"

SHA=$(git rev-parse --short HEAD)
COMMIT=$(git rev-parse HEAD)
BRANCH=$(git rev-parse --abbrev-ref HEAD)
# Nearest upstream release tag; "+custom.<sha>" is semver build metadata, so the app compares
# equal to that release and shows the "new version" notice only for newer upstream releases.
BASE=$(git describe --tags --abbrev=0 --match 'v[0-9]*' 2>/dev/null || echo v0.0.0)
VERSION="$BASE+custom.$SHA"
BUILD_TIME=$(date -u +%Y-%m-%dT%H:%M:%SZ)

if [[ "$BRANCH" != "custom" ]]; then
  echo "warning: building from branch '$BRANCH', not 'custom'" >&2
fi
if [[ -n "$(git status --porcelain --untracked-files=no)" ]]; then
  echo "warning: uncommitted changes are NOT part of this image (it is built from $SHA)" >&2
fi

REGISTRY_USERNAME="${1:-${REGISTRY_USERNAME:-}}"
DOCKER_CONFIG_FILE="${DOCKER_CONFIG:-$HOME/.docker}/config.json"
if [[ -n "$REGISTRY_USERNAME" || -n "${REGISTRY_PASSWORD:-}" ]] ||
  ! grep -q "\"$REGISTRY\"" "$DOCKER_CONFIG_FILE" 2>/dev/null; then
  if [[ -z "$REGISTRY_USERNAME" ]]; then
    read -rp "Registry username for $REGISTRY: " REGISTRY_USERNAME
  fi
  if [[ -n "${REGISTRY_PASSWORD:-}" ]]; then
    docker login "$REGISTRY" -u "$REGISTRY_USERNAME" --password-stdin <<<"$REGISTRY_PASSWORD"
  else
    docker login "$REGISTRY" -u "$REGISTRY_USERNAME"
  fi
fi

echo "Building $IMAGE:$SHA-amd64 (version $VERSION, branch $BRANCH)"
git archive --format=tar HEAD | docker build \
  --platform linux/amd64 \
  -f Dockerfile \
  -t "$IMAGE:latest-amd64" \
  -t "$IMAGE:$SHA-amd64" \
  --build-arg VERSION="$VERSION" \
  --build-arg COMMIT="$COMMIT" \
  --build-arg BUILD_TIME="$BUILD_TIME" \
  -

docker push "$IMAGE:$SHA-amd64"
docker push "$IMAGE:latest-amd64"

echo "Pushed $IMAGE:latest-amd64 and $IMAGE:$SHA-amd64 ($VERSION)"
