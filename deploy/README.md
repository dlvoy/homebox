# Fork build and deployment

Rules and reasons: [docs/specs/01-fork-build-and-deploy](../docs/specs/01-fork-build-and-deploy/intent.md).

## Branches

| Branch | What it is |
| --- | --- |
| `main` | Mirror of `upstream/main` (`github.com/sysadminsmedia/homebox`). No fork commits, fast-forward only. |
| `custom` | The newest upstream release tag (now `v0.27.1`) + the fork's commits. Everything the NAS runs is built from here. |

`custom` follows releases, not upstream `main`: `main` can carry migrations that a database
migrated by the last release cannot take (see the intent).

Keep `main` in step with upstream (for reference and for reading upcoming changes):

```sh
git fetch upstream --tags
git switch main && git merge --ff-only upstream/main && git push origin main
```

When upstream publishes a release `vX.Y.Z`:

```sh
git fetch upstream --tags
git switch custom
git rebase --onto vX.Y.Z v0.27.1 custom   # v0.27.1 = the current base tag
# resolve conflicts commit by commit (each fork commit is one feature)
git push --force-with-lease origin custom   # only if custom is pushed to GitHub
```

Then check the new build locally (below), build and push, and redeploy.

`git log --oneline v0.27.1..custom` (current base tag) lists every fork change.

## Build and push

From WSL (Docker in WSL, logged in to `registry.dzienia.pl`):

```sh
bash deploy/build-and-push.sh
```

From PowerShell: `.\deploy\build-and-push.ps1`.

The image is built from the committed tree (`git archive HEAD`) with upstream's root
`Dockerfile`, for `linux/amd64`, and pushed as `registry.dzienia.pl/homebox:latest-amd64` and
`registry.dzienia.pl/homebox:<short-sha>-amd64`. The app reports its version as
`<upstream tag>+custom.<short-sha>`.

## Check a new base locally

Before the NAS gets a build on a new upstream base, start it on a database made by the previous
base (in WSL; port 7746 is free):

```sh
docker volume create hb-check
docker run -d --name hb-old -v hb-check:/data -e HBOX_DEMO=true \
  -e HBOX_AUTH_API_KEY_PEPPER=local-check-pepper-0123456789abcdef -p 7746:7745 \
  ghcr.io/sysadminsmedia/homebox:<previous base, e.g. 0.27.1>
sleep 20 && docker stop hb-old && docker rm hb-old
docker run -d --name hb-new -v hb-check:/data -e HBOX_DEMO=true \
  -e HBOX_AUTH_API_KEY_PEPPER=local-check-pepper-0123456789abcdef -p 7746:7745 \
  registry.dzienia.pl/homebox:latest-amd64
docker logs hb-new 2>&1 | grep -i -E "migrat|error|panic"   # must show no errors
curl -s localhost:7746/api/v1/status                           # build.version = <tag>+custom.<sha>
docker rm -f hb-new && docker volume rm hb-check
```

The demo user is `demo@example.com` / `demodemo` (seeded by `HBOX_DEMO`; `HBOX_DEMO_PASSWORD` overrides it), at http://localhost:7746.

## Deploy

The NAS stack `homebox` is a Dockhand git stack from the `homelab-stacks` repo
(`stacks/homebox/docker-compose.yml`, image `registry.dzienia.pl/homebox:latest-amd64`, with
re-pull and force redeploy on). After a push, redeploy through the `nasz` MCP server:
`stack_deploy homebox`, then check `https://box.dzienia.pl/api/v1/status` (`build.version`).

The stack keeps data in `/volume1/docker/data/homebox/data` on the NAS, listens on port 3545,
and is reached through the DSM reverse proxy for `box.dzienia.pl` (no Traefik/Authelia; Homebox
does its own login with Google OIDC).

## Roll back

- To an earlier fork build: retag its `<sha>-amd64` image as `latest-amd64` and push, or point the
  compose file at `registry.dzienia.pl/homebox:<sha>-amd64`; then `stack_deploy homebox`.
- To the official image: set the compose image back to the base release,
  `ghcr.io/sysadminsmedia/homebox:0.27.1` (or any later release). The fork adds no migrations.
