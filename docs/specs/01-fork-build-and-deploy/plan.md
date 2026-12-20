# 01 Fork branch, image build and NAS deployment: plan

## Approach

A long-lived `custom` branch rebased onto upstream release tags, rather than merging upstream into
it: the fork stays a short, readable stack of commits on top of a release, and
`git log v0.27.1..custom` (the current base tag) is the complete list of fork changes. Release
tags rather than `main`, because `main` can carry migrations that released databases cannot
take (see the intent). The image is built with upstream's own `Dockerfile`, unchanged, so
build fixes upstream makes arrive with the rebase. The build runs in WSL Docker on the
workstation, like the other apps deployed to the NAS (`love-food-select`, `rusty-links`).

## Components

- `deploy/build-and-push.sh`
  - Computes `SHA` (`git rev-parse --short HEAD`), `VERSION`
    (`git describe --tags --abbrev=0 --match 'v[0-9]*'` + `+custom.<sha>[-dirty]`), `BUILD_TIME`.
  - `docker login registry.dzienia.pl` only when no stored login exists for it, or when
    `REGISTRY_USERNAME`/`REGISTRY_PASSWORD` are given.
  - `docker build --platform linux/amd64` of the root `Dockerfile` with build args `VERSION`,
    `COMMIT`, `BUILD_TIME`; tags `latest-amd64` and `<sha>-amd64`; pushes both.
- `deploy/build-and-push.ps1`: runs the bash script in WSL from PowerShell, forwarding
  `REGISTRY_USERNAME`/`REGISTRY_PASSWORD` when set.
- `deploy/README.md`: branch workflow (upstream sync, rebase), build, deploy, rollback.
- `homelab-stacks/stacks/homebox/docker-compose.yml` (separate repo,
  `gitea.dzienia.pl/dzienia/homelab-stacks`): `image: registry.dzienia.pl/homebox:latest-amd64`.
- `CLAUDE.md`: fork workflow summary for later sessions, plus the Specs section.

## Steps

1. Add the `upstream` remote, create `custom` (first from `main`, then rebased onto `v0.27.1`
   after the migration problem showed up in the local check; the main-based state is kept as
   branch `custom-on-main`).
2. Write `CLAUDE.md`, `docs/specs/` and this intent.
3. Write `deploy/build-and-push.sh`, `deploy/build-and-push.ps1`, `deploy/README.md`.
4. Build and push the image from `custom`; start it locally on a database seeded by the
   official image of the base release (`HBOX_DEMO=true`) and check it migrates and serves.
5. Pull `homelab-stacks`, switch the compose image, commit and push to Gitea `master`.
6. `stack_deploy homebox` through the `nasz` MCP server; check container state, logs and
   `https://box.dzienia.pl/api/v1/status` (`build.version` shows `+custom.`).

## Tests

- By hand: the status endpoint reports the custom version; logging in with Google OIDC and local
  login still work; items, photos and tags from before the switch are all there.
