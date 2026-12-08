# Monthly court catalog refresh handoff

Updated December 8, 2026.

## Scope and boundaries

The scheduled workflow at `.github/workflows/refresh-court-catalog.yml` writes
the Production court catalog in D1. It is independent of Pages, API Worker
deployments, iOS releases, and schema migrations. The workflow is guarded to
run only from `main`, uses the existing GitHub Actions Cloudflare secrets, and
does not print or copy credential values.

The current Production D1 is `opencourts-courts`
(`56c414b7-aca5-429b-acfa-b9e8e87b052b`). Migrations 0049 and 0050 were applied
on December 8 after a private pre-migration export. Migration 0049 provides
`court_sports`, which the workflow checks read-only. The scheduled job never
creates or migrates schema. The API Worker is separately deployed and does not
deploy as part of this workflow.

## Refresh behavior and safety

- Collect U.S. OSM tennis and pickleball venues from all five Geofabrik regions.
- Preserve venues tagged for both sports and write their tennis/pickleball
  associations to `court_sports`.
- Require all five regional exports and a manifest with matching file hashes
  before reconciliation. The importer blocks large total-count changes and
  excessive deletions; it reports data-quality counts without guessing playing
  court counts from venue counts.
- Verify `tennis_courts` and `court_sports` exist using read-only queries.
- No one-region or one-sport subset is valid input for the full-catalog importer.

Current Production app data remains unchanged by this catalog workflow: all
currently discoverable player profiles are tennis profiles; existing groups
and games are tennis. New catalog links do not opt players into pickleball or
change a group's sport. Pickleball profile discovery remains opt-in.

## Release and run status

The workflow update is being promoted to `main` in a dedicated worktree from
the reviewed current `origin/main`; it is not bundled with API, Pages, native,
or database source changes. Promoting the scheduled workflow does not execute
the importer immediately. The cron is `17 9 1 * *` (09:17 UTC on the first of
each month); the next scheduled run after this update is January 1, 2027.
`workflow_dispatch` remains available on `main` for a separately requested
manual refresh. No manual import was run as part of this promotion.

After promotion, verify the pushed `main` revision and monitor the next Actions
run. A failed table check indicates schema drift and must be resolved through
the separate migration procedure, never by adding schema changes to the data
refresh job.
