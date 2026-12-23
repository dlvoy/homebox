# 01 Fork branch, image build and NAS deployment: status

**State:** done

Release: first deployed to box.dzienia.pl on 2026-12-21, image
`registry.dzienia.pl/homebox:a6accbf9-amd64` (`v0.27.1+custom.a6accbf9`). Now running
`registry.dzienia.pl/homebox:c2244a34-amd64` (`v0.27.1+custom.c2244a34`, adds intent 06),
deployed 2026-12-23. Before it: `af85bfa7-amd64` (adds intent 05), deployed 2026-12-21.

## Done

- `upstream` remote; `custom` branch with one commit per intent, based on `v0.27.1`, pushed to
  `origin/custom` (github.com/dlvoy/homebox).
- `CLAUDE.md`, `docs/specs/`, `deploy/build-and-push.sh`, `deploy/build-and-push.ps1`,
  `deploy/README.md`.
- Local check: the image starts on a database created by the official v0.27.1 image
  ("goose: no migrations to run. current version: 20260821000000").
- `homelab-stacks`: `stacks/homebox/docker-compose.yml` runs
  `registry.dzienia.pl/homebox:latest-amd64`, `METADATA.md` describes the image; deployed with
  `stack_deploy homebox`.

## Known gaps

- Upstream `main` cannot migrate a v0.27.1 database: `20260513000000_add_warranty_notification`
  was merged after v0.27.1 with a timestamp older than v0.27.1's newest migration, and
  `goose.Up` refuses "missing" migrations. This is why `custom` follows release tags. Before
  rebasing onto the next release, run the local check in `deploy/README.md`.
- The registry also holds `622eb1eb-amd64`, a build on upstream `main` that fails to start on
  the live database, and `62501ed6-amd64`, an intermediate build (blank placeholder image on
  nested pages). Neither should be deployed.
- The backup branch `custom-on-main` exists only in the local clone (`custom` is on `origin`).
- On v0.27.1, `pnpm typecheck` reports about 190 errors in upstream code (fixed upstream after the
  release); fork-touched files add none.

## Open questions

- Drop `custom-on-main` once `custom` sits on a release that includes upstream's newer frontend.
