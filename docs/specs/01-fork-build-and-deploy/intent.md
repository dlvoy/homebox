# 01 Fork branch, image build and NAS deployment

## Goal

Keep personal enhancements to Homebox on top of upstream `sysadminsmedia/homebox` so that each new
upstream release can be taken in with a plain rebase, and run that build (not the official image)
on the NAS instance at https://box.dzienia.pl.

## Behaviour

- Remotes: `origin` is the fork (`github.com/dlvoy/homebox`), `upstream` is
  `github.com/sysadminsmedia/homebox`.
- Branch `main` mirrors upstream `main` and carries no fork commits. It only moves by fast-forward
  (`git merge --ff-only upstream/main`, or GitHub "Sync fork").
- Branch `custom` is the newest upstream release tag (now `v0.27.1`) plus the fork commits. All
  fork work is committed there, one intent (or one logical step of it) per commit, so a rebase
  conflict stays inside one feature.
- `custom` follows releases, not upstream `main`: `main` can hold migrations that cannot run on
  a database migrated by the last release. (In December 2026 upstream merged
  `20260513000000_add_warranty_notification.sql` after v0.27.1, older than v0.27.1's newest
  migration `20260821000000`, so a `main` build stops at startup with "found 1 missing
  migrations".) The live database has only ever been migrated by releases.
- Taking in upstream: when a new release `vX.Y.Z` is out, `git fetch upstream --tags`,
  `git rebase --onto vX.Y.Z <current base tag> custom`, check the new build locally against a
  database from the current base (see `deploy/README.md`), then build and redeploy.
- `deploy/build-and-push.sh` (run in WSL; `deploy/build-and-push.ps1` wraps it for PowerShell)
  builds the root `Dockerfile` for `linux/amd64` and pushes
  `registry.dzienia.pl/homebox:latest-amd64` and `registry.dzienia.pl/homebox:<short-sha>-amd64`.
- The build reports its version as `<nearest upstream tag>+custom.<short-sha>` (for example
  `v0.27.1+custom.1a2b3c4`, with `-dirty` when the tree had uncommitted changes). Semver ignores
  the `+…` part, so the "new version available" notice appears only when upstream publishes a
  newer release, which is the cue to rebase.
- The NAS stack `homebox` (Dockhand git stack from `homelab-stacks`,
  `stacks/homebox/docker-compose.yml`) runs `registry.dzienia.pl/homebox:latest-amd64`. A
  redeploy (`nasz` MCP `stack_deploy homebox`) re-pulls the image; data, environment, port 3545
  and the DSM reverse proxy stay as they are.

## Rules

- Prefer new files over edits to upstream files; keep unavoidable edits to upstream files small
  and local, so upstream changes rarely touch the same lines.
- Fork-only files: `CLAUDE.md`, `docs/specs/`, `deploy/`, `frontend/locales-fork/`.
- UI strings added by the fork go in `frontend/locales-fork/<locale>.json` under the top-level
  `fork` key (English and Polish), never in the upstream `frontend/locales/*.json`, which upstream
  rewrites through Weblate.
- No database schema changes or migrations in the fork. The data must stay readable by the
  official image of the same release, so going back to it is a compose change.
- The fork's `main` is never force-pushed and never gets fork commits.
- A build on a new upstream base is started locally on a database created by the previous base
  before it goes to the NAS; it must start and migrate without errors.

## Out of scope

- Publishing the fork's image anywhere other than `registry.dzienia.pl`, or for other
  architectures.
- Upstream's GitHub workflows. They are left untouched; they fire on `main`, tags, pull requests
  to `main` and schedules, so pushing `custom` starts none of them.
- Sending fork features upstream as pull requests (possible later, per feature).
