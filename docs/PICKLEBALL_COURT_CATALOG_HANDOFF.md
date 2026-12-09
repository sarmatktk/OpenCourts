# Pickleball court catalog and fallback handoff

## Candidate source

- API base revision: `3e3104ac2110740d3caf5b685f4fca49386118d8`, which is one
  commit after the dual-sport API base and includes migration 0050, already
  applied to Preview.
- Current aligned work branch: `feature/pickleball-court-refresh-aligned-20261208`
  at `/private/var/tmp/opencourts-pickleball-court-refresh-aligned-20261208`.
- The earlier worktree `feature/pickleball-court-refresh-20261208` at
  `/private/var/tmp/opencourts-pickleball-catalog-refresh-20261208` is retained
  unchanged as a recovery point; it is based before migration 0050.
- This branch adds the monthly source/import workflow changes. It is not pushed,
  deployed, or approved for a Production migration.

## Behavior

- `/api/courts?sport=tennis|pickleball` scopes both D1 catalog reads and the
  Overpass fallback to the requested sport. If D1 is absent, unavailable, or
  has no matching records for an area, the API falls back to live Overpass.
- International tennis retains the bundled catalog, D1, Geoapify, and Overpass
  chain. International pickleball uses the sport-scoped D1 lookup then Overpass.
- D1 lookup failures and empty regional results fall through to Overpass. If all
  providers fail, the API returns a bounded 503 with a retry hint; an outer
  handler guard converts unexpected international lookup errors into the same
  recoverable response. Optional cache writes are best-effort and cannot turn a
  successful lookup into a failure. Website and iOS callers already catch lookup
  errors and keep their search screens open; iOS keeps any cached court results
  visible when refresh fails.
- The monthly GitHub workflow collects tagged venues for both sports in all
  five U.S. Geofabrik regions. Shared tennis/pickleball venues retain one OSM
  source row and receive both sport links in `court_sports`.
- The catalog importer requires a complete five-region manifest and checks each
  source file hash. Reconciliation aborts if total count change exceeds 25% or
  deletions exceed 2% of existing venues. A partial regional feed cannot run as
  a destructive full-catalog replacement.
- Workflow verifies `court_sports` exists and reports imported counts by sport.
  It does not apply database migrations.
- The scheduled/manual Production workflow is guarded to run only from `main`.
  Its schema gate is read-only for both `tennis_courts` and `court_sports`; it
  does not create schema as a side effect. Source completeness/hash checks run
  before the importer is invoked.

## Database and release boundary

The API candidate includes migration `0049_dual_sport.sql`, which creates and
backfills `court_sports`; its deployment chain also contains migrations
`0045`–`0048`. Preview and Production migrations remain separate operations.
Before enabling the scheduled importer, inspect each target's pending migration
list, back up Production D1, review the complete migration chain, and apply only
with explicit authorization. If `court_sports` is missing, the scheduled job
fails before importing. No D1 writes have been made by this candidate.

This was the gate-1 plan and is superseded by the gate-2 record below: the
reviewed API commit is now deployed to the isolated Preview Worker. The monthly
Production workflow remains untriggered. The Preview D1 has the needed schema;
Production Worker deployment, Production migration, and monthly Production
import still require separate review and authorization.

## Current check evidence

On December 8, the stable Preview international health script passed tennis
courts/weather checks in 14 cities. London's pickleball query returned two OSM
facilities; its tennis query returned 54. International place suggestions still
returned zero results for London, Paris, and Tokyo. These live checks do not
prove D1 fallback behavior; the isolated API tests must cover that contract.

## Error handling follow-up

The API now guards unexpected international court lookup exceptions and returns
HTTP 503 with `Retry-After: 30`, rather than allowing an unhandled exception to
tear down the request. International persistent-cache writes are optional and
swallowed on failure after logging; court results still return. The generic
sport lookup already catches D1/Overpass failures and returns a retryable 503.
No endpoint returns an empty success response when all providers failed.

The web `getCourts` caller throws a user-facing recoverable error that its search
view renders inline. The iOS create-game search catches errors inline and does
not dismiss the screen; previously cached results remain in place. No iOS source
change was needed for this error-handling request. Device behavior has not been
retested in this API-only worktree.

## Production readiness gate 1 review — Dec 8, 2026

Historical gate-1 note (superseded): the candidate was initially uncommitted. It has since been source-aligned, reviewed, committed, and deployed to the isolated Preview Worker as recorded below. The monthly workflow has not been triggered; Production schema/data actions remain separately gated.

Started gate 2 with the documented read-only Preview command:
`npx wrangler d1 migrations list opencourts-dev --remote --env preview --config backend/wrangler.jsonc`.
The setup docs and workflow show two separate credential locations: the monthly GitHub Action receives `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` from GitHub repository secrets, while local Wrangler uses its saved OAuth login. Cloudflare Worker runtime secrets are a separate set and are not local Wrangler credentials. The GitHub Action secrets are not injected into this local Xcode command process. `npx wrangler whoami` confirmed that this machine's saved OAuth token is expired and could not be refreshed non-interactively; the migration-list command then reported that no `CLOUDFLARE_API_TOKEN` is present in this process. No token values were read, printed, copied, or requested, and no migration command was run. Preview and Production migration status remain unknown. Architecture documentation records Production 0044 as previously applied, but that historical note is not a live status check. Resume with the existing owner-authenticated Wrangler login in the normal Terminal described by the recovery docs, or use another already-approved secure local credential injection; list Preview first, then Production. Do not apply migrations while listing/status is unresolved.

Owner-requested auth retry: reread deployment setup and ran `npx wrangler whoami`; it still reports the saved local OAuth login expired and unable to refresh, despite the GitHub Action having its own repository secret. Retried the read-only Preview migration list; `whoami` failed first, so the list did not run. Interactive `wrangler login` could not start because this execution environment cannot allocate a PTY (`failed to openpty: Operation not permitted`). No token values were accessed and no remote mutation occurred. The docs' owner normal-Terminal login path is required to restore CLI access.

## Read-only migration status — Dec 8, 2026

Preview (`opencourts-dev`, config ID `cae4849c-3e99-4945-9d70-bef7b48707ce`): Wrangler reports no unapplied migrations. The remote `d1_migrations` ledger includes 0001–0050, and a read-only schema query confirms `tennis_courts` and `court_sports` exist. Preview has not been migrated by this task.

Production (`opencourts-courts`, config ID `56c414b7-aca5-429b-acfa-b9e8e87b052b`): after a fresh private export, the remote ledger is applied through 0048; `tennis_courts` exists and `court_sports` does not. From the initial stale source stopping at 0049, Wrangler listed 0049 alone. Re-running from the correctly aligned source lists both `0049_dual_sport.sql` and `0050_schedule_occurrence_settings.sql` as pending. The current source's list is authoritative for release planning; applying migrations would run both unless the release procedure is changed and reviewed. The export is `/private/tmp/opencourts-production-preflight-20261208.sql`, mode 0600, SHA-256 `74b7fe70051206820518dee82e6cdf94fd6cd9926363aa87b02b2bfcbbb276f6`. It contains Production data; do not copy into the repo or expose its contents.

The original candidate was behind Preview because it stopped before migration 0050. To resolve that source mismatch without rewriting the existing worktree, created the aligned worktree/branch above from `3e3104a` and carried forward the reviewed catalog changes. No migration, Worker deployment, or D1 data write occurred during the alignment.

## Preview D1-backed court lookup — Dec 8, 2026

Read-only Preview catalog count: 103 tennis venues, 3 pickleball venues. Stable
Preview API at the Washington, DC center returned HTTP 200 with 648 tennis-tagged
rows for tennis and 89 pickleball-tagged rows for pickleball. This confirms the
deployed Preview D1-backed happy path only; it does not simulate D1 failure or
verify the new monthly importer.

The isolated aligned candidate passed `npm run typecheck:api`, the focused
`tests/court-catalog.test.ts` and `tests/dual-sport-api.test.ts` suites (24/24),
and `git diff --check`. The catalog suite covers sport-scoped D1 fallback on
empty/error results for both tennis and pickleball, and retryable 503 behavior
when both D1 and Overpass fail for either sport. A synthetic five-region
manifest/import dry run prepared 10 venue rows (5 tennis, 5 pickleball) without
remote access or D1 writes. Workflow YAML and changed Node scripts parse cleanly.

Production source-aligned migration-list correction: reran `npx wrangler d1 migrations list opencourts-courts --remote --env production --config backend/wrangler.jsonc` from aligned branch `feature/pickleball-court-refresh-aligned-20261208` (base 3e3104a). It lists both 0049 and 0050 pending. The earlier 0049-only output came from the stale checkout whose migrations directory omitted 0050; do not use that list for release planning. Do not apply either migration as part of these checks.


## Preview Worker deployment and hosted checks — Dec 8, 2026

API-only commit `1b166ea` (`Add resilient dual-sport court catalog refresh`)
on branch `feature/pickleball-court-refresh-aligned-20261208` was deployed with
the documented Preview Worker command,
`npx wrangler deploy --env preview --config backend/wrangler.jsonc`. Wrangler
reported success and Preview Worker version
`50170d5b-dc8c-49fa-9168-5315a4353839`. No frontend assets were built or
deployed, no migration was applied, and no D1 data was written.

Hosted requests through `https://feature-play-together.opencourts.pages.dev`
returned HTTP 200: Washington, DC tennis 648 rows; Washington, DC pickleball
89 rows; London tennis 54 rows; and London pickleball 2 rows. The London
pickleball provider briefly returned HTTP 503 with `Retry-After: 15`; an
immediate retry returned HTTP 200 with two rows. This demonstrates graceful
retry behavior during a transient provider failure, not guaranteed provider
availability. Earlier focused tests cover both-sport 503 handling when all
providers fail.

Frontend and API remain separate release units. This branch contains no website
asset changes; Preview website requests above were used only as a route through
which to exercise the Preview API. Production Worker, database migration,
monthly Production catalog import, Pages, and native releases have not been
performed.

## Production migration review gate — Dec 8, 2026

Read the exact pending SQL from the aligned source. `0049_dual_sport.sql` adds
sport columns and indexes to games/groups, creates pickleball profile preferences
with discoverability defaulting off, creates `court_sports`, backfills tennis
and pickleball links from existing court tags, and adds sport consistency
triggers. `0050_schedule_occurrence_settings.sql` adds optimistic-concurrency
state to game edit jobs and replaces the adopted-schedule write guard with a
more specific set of authorized schedule-management conditions. The latter is
not part of the court catalog alone and must be reviewed as a broader scheduling
behavior change.

At the time of this review Production was recorded at 0048, making both 0049
and 0050 pending. They were subsequently applied with explicit owner
authorization, as recorded below. The current private export and exact database
IDs are above. The monthly import workflow remains untriggered.


## Authorized Production schema migration — Dec 8, 2026

The owner explicitly authorized applying both pending migrations to Production
`opencourts-courts` (`56c414b7-aca5-429b-acfa-b9e8e87b052b`). Before applying,
verified the private export at `/private/tmp/opencourts-production-preflight-20261208.sql`
(mode 0600, 97,753,701 bytes, SHA-256
`74b7fe70051206820518dee82e6cdf94fd6cd9926363aa87b02b2bfcbbb276f6`) and
relisted the pending set; it contained exactly 0049 and 0050. Wrangler applied
both successfully. A subsequent migration list reports no pending migrations.

Read-only verification confirms `court_sports` contains 201,799 tennis links
and 589 pickleball links; the expected immutable sport/group/series triggers and
`game_schedule_adopted_legacy_write_guard` exist; `game_edit_jobs.expected_version`
exists. No catalog import or other data refresh ran. The Production Worker was
not deployed by this migration task, and no frontend or native release occurred.
The monthly Production workflow now passes its table prerequisite, but remains
untriggered and separately authorized.


### Existing Production sport defaults — Dec 8, 2026

The owner confirmed existing discoverable player profiles are tennis profiles
and current groups are tennis groups. Migration 0049 preserves this without
asking players or group owners to edit records: `games.sport` and
`tennis_groups.sport` default to `tennis`; legacy player profile fields remain
the tennis profile; `player_sport_preferences` has no rows until a player opts
in to pickleball. A read-only Production count after migration found 65 tennis
games, 2 tennis groups, and no pickleball preference rows. This is additive
backend behavior; no player or group records were rewritten.

Cloudflare read-only deployment status on Dec 8 reports Production Worker
version `eadedc1e-0866-4b4e-ab87-f4105ef8595b` (created Dec 5 18:06 UTC; source
unknown). This task did not deploy Production Worker code.


## Authorized Production API Worker release — Dec 8, 2026

Following the documented backend-only release path, checked the clean aligned
branch and committed source, verified Production D1 migrations 0001–0050,
confirmed the Production `/api/auth/me` preflight returned HTTP 200, ran
`npm run typecheck:api` successfully, and completed the Production Wrangler
dry-run against `opencourts-courts` and existing Production bindings. Deployed
with `npx wrangler deploy --env production --config backend/wrangler.jsonc`.
Wrangler reported the `opencourts.us/api/*` trigger active at version
`bad147f2-b6de-4762-9c4e-a519398de253`. Previous version
`eadedc1e-0866-4b4e-ab87-f4105ef8595b` is the code rollback point; no route
removal or data rollback is needed for a Worker rollback.

Post-deploy `/api/auth/me` returned HTTP 200. Read-only Production court checks
returned HTTP 200: Washington, DC tennis 1,617 rows and pickleball 5 rows;
London tennis 54 rows and pickleball 2 rows. The DC sport queries are scoped;
the five pickleball courts are shared venues also tagged for tennis. London
pickleball first returned the expected handled HTTP 503 (`Retry-After: 15`)
during a provider timeout, then succeeded with two rows on retry. Wrangler
confirmed version `bad147f2-b6de-4762-9c4e-a519398de253` is active.

This was an API Worker release only: no Pages assets were built/published, no
iOS/native app was changed, and no monthly catalog import or GitHub workflow was
triggered. The workflow edits remain on this backend/data candidate branch and
are not active on `main`; Production D1 currently has the historical court
catalog plus migration backfill links. The monthly import is still a separately
reviewed data-write step.

## Fairfax Preview empty-result investigation — Dec 8, 2026

The stable Preview UI showed no public pickleball venues near Fairfax because
the Preview D1 bounding-box query returned three pickleball-tagged venues, all
restricted/private. The public-court client correctly hides those records. The
API treated any non-empty D1 result as complete and never asked live OSM for
other venues. A direct read-only Overpass query for the same approximately
15-mile area returned 106 pickleball-tagged OSM objects, including public and
unknown-access candidates.

API-only candidate `fix/pickleball-courts-catalog-fallback-20261208` is based on
`feature/pickleball-court-refresh-aligned-20261208` at `39172ae`. For regional
pickleball searches only, it now falls back to Overpass when the local D1 slice
contains no venue that can appear in public discovery. Restricted-only D1 rows
do not count as usable results. The pickleball cache key version is bumped so
an earlier restricted-only response cannot mask the fallback. Tennis request
behavior is unchanged. No frontend, iOS, D1, migration, or Production source
was changed.

API typecheck passed. `tests/court-catalog.test.ts` passed 13/13, including a
new regression case for a restricted-only pickleball D1 slice. The first test
attempt had two unrelated fixture setup failures because this fresh worktree
lacked `.wrangler/`; creating that ignored test directory and rerunning passed.
`git diff --check` passed. API-only commit `8ac5e4a` was deployed using the
documented Preview Worker command; Wrangler reported active version
`50563e80-8497-4c7c-9f38-33779be424c3`. The stable Preview Fairfax request
returned HTTP 200 with 93 pickleball OSM elements after fallback; 86 are not
tagged with an explicit restricted access/fee value. The client still applies
its normal private-club filter. No database write, migration, Production API,
Pages, or iOS change occurred.
