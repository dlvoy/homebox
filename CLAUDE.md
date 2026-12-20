# CLAUDE.md

Personal fork of [Homebox](https://github.com/sysadminsmedia/homebox) (home inventory: Go API
in `backend/`, Nuxt 4 + Vue 3 + shadcn-vue SPA in `frontend/`), with its own features on top,
built into `registry.dzienia.pl/homebox` and run on the NAS at https://box.dzienia.pl.

## Fork workflow

The full rules are in [docs/specs/01-fork-build-and-deploy](docs/specs/01-fork-build-and-deploy/intent.md);
the essentials:

- `main` mirrors `upstream/main` (`github.com/sysadminsmedia/homebox`) and never gets fork
  commits. All fork work goes on the `custom` branch, one intent (or step) per commit.
- `custom` is based on the newest upstream release tag (now `v0.27.1`), not on `main`: upstream
  `main` can hold migrations that a released database cannot take. New release:
  `git fetch upstream --tags && git rebase --onto vX.Y.Z v0.27.1 custom`, check the build locally
  against a database from the previous base, then build and redeploy (deploy/README.md).
- Keep the fork easy to rebase: new files over edits to upstream files; unavoidable edits to
  upstream files small and local. Fork UI strings go in `frontend/locales-fork/<locale>.json`
  (en and pl, under the `fork` key), never in `frontend/locales/`.
- No database schema changes or migrations in the fork.
- Build and push the image: `bash deploy/build-and-push.sh` in WSL (or
  `.\deploy\build-and-push.ps1`). Deploy: `nasz` MCP `stack_deploy homebox` (stack config lives
  in the `homelab-stacks` repo, `stacks/homebox/`; pull it before changing it). See
  [deploy/README.md](deploy/README.md).

## Upstream conventions

Upstream's contributor notes still apply: [.github/AGENTS.md](.github/AGENTS.md) and the
per-area files in [.github/instructions/](.github/instructions/) (frontend, handlers, services,
data layer).

- Frontend components are not auto-imported (`components.dirs` is empty in `nuxt.config.ts`):
  import every component explicitly. Composables and stores are auto-imported.
- Icons: static `~icons/mdi/<name>` imports (unplugin-icons). Tag icons can be any MDI name and
  render through `getIconComponent` in `frontend/lib/icons.ts`.
- `frontend/lib/api/types/data-contracts.ts` is generated; do not edit it by hand.

## Commands

Run from `frontend/` (pnpm is not on PATH; use `npx -y pnpm@10.28.0 <cmd>`):

- `install --frozen-lockfile`, `lint`, `typecheck` (on v0.27.1, `typecheck` reports about 190
  errors in upstream's own code, fixed upstream after the release; only errors in files the fork
  touches matter)
- unit tests: `npx vitest --run <path>` (the `test:*` scripts start an API server and need Go)
- The full app (Go + frontend) is built by the root `Dockerfile`; Go is not installed on
  Windows, so build and run it with Docker in WSL.

## Specs

Feature specs live in [docs/specs](docs/specs/README.md). Use them when planning:

- Before planning a change, read the intents it touches (`intent.md`, `plan.md`, `status.md`).
  Their rules, especially the fork rules in intent 01 (rebase-friendly changes, no schema
  changes), stay in force unless the user changes them.
- A new feature gets a new intent folder `NN-intent-name`, taking the next free two-digit number
  (`01`, `02`, ...), with `intent.md` (what and why), `plan.md` (how) and `status.md` (state, done,
  known gaps). Write `intent.md` and `plan.md` while planning, before writing code.
- A change to an existing feature updates that intent's files instead.
- Keep `status.md` current as work progresses, and add new intents to the table in
  `docs/specs/README.md`.
