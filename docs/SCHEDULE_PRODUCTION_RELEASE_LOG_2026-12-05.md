# Schedule release log — December 5, 2026

This log records each release action separately. The Production process remains
split across Pages, API Worker, D1 and iOS. A combined test worktree or combined
commit is not deployable. The current source repository and its existing work
are preserved.

## Baseline and release boundaries

- Read `DEPLOYMENT_ARCHITECTURE.md`, `DEPLOYMENT_WORKFLOW.md` and
  `FRONTEND_BACKEND_SEPARATION_LOG.md` before changes.
- Canonical checkout: `/Users/bigdataanalalytica/Documents/OpenCourts`, branch
  `feature/ios-performance-reconciled-20261201`, HEAD
  `e7ee5ae10aefc00e2ece915bdeb0a31104dee4bf`.
- It had no staged changes. Its existing unstaged and untracked iOS/documentation
  work was preserved byte-for-byte; no branch switch, reset, stash or stage was
  performed there.
- Current Production release is governed by the guarded static-only Pages path;
  API Worker and D1 migration are separate releases. iOS source/store delivery is
  a separate platform path.

## iOS source publication

- Created isolated worktree `/private/tmp/opencourts-ios-schedule-source-20261205`
  from the recorded baseline. Applied the existing iOS/documentation diff and
  copied the exact untracked iOS continuation sources/tests from the preserved
  checkout. No website, API or migration source entered this branch.
- Xcode BuildProject passed in 18.2 seconds. The dedicated schedule validation
  script passed all 12 Swift Testing cases. `git diff --check` passed. One
  pre-existing extra blank line at EOF was removed from the staged copy after
  `git diff --check` reported it; no logic changed.
- Source commit: `c01d30f4e72bcf7aa37f04022f86e142ce19d6cb`
  (`Add native 26-week recurring schedule flows`).
- Pushed `release/ios-schedule-source-20261205` to origin. A follow-up log-only
  commit `57a1112` records the push and is also pushed. This is Git source
  publication only, not a TestFlight/App Store release.

## Remaining release steps

Owner-authenticated hosted Preview acceptance remains pending; the signed-out
API checks cannot enable the schedule capability endpoint. After the owner
reviews and accepts the authenticated Preview flows, record that acceptance and
continue with Production as separate operations: confirm and back up the
Production D1 target/migration set, apply only approved pending migrations,
deploy the reviewed API-only Worker with the Production capability explicitly
enabled, then merge/build/deploy only the reviewed frontend source through the
guarded `main` Pages workflow. Preserve rollback versions and verify each
service independently. No Production Pages, Worker, or D1 change has occurred.
The iOS native source branch is already pushed; no native store release has
occurred.

## API integration verification and Preview state inspection

- Published API source branch `release/recurring-schedule-api-20261205` is at
  `61bbb23` (API-only code/config/tests); its Production schedule flag remains
  false. The source worktree is clean and tracks origin.
- The disposable integration worktree combines API `61bbb23` with reviewed
  frontend source and migrations 0045–0048 solely for testing. `npx tsc -b`,
  `npm run typecheck:api` and `npx tsc -p functions/tsconfig.json` passed.
- Focused integration: 566 tests passed in 5 files. Browser/API integration:
  all 13 scenarios passed, zero outbound calls, zero browser errors. This ran
  against the local test environment and does not constitute hosted acceptance.
- Read-only Wrangler Preview migration inspection ran from the API source
  worktree using `npx wrangler d1 migrations list opencourts-dev --remote --env
  preview --config backend/wrangler.jsonc`; Wrangler reported “No migrations to
  apply.” That worktree has only migrations through 0044, so this result did not
  inspect candidate migrations 0045–0048. No remote database was changed. Before
  another migration-list command, create a temporary Preview promotion checkout
  containing the exact reviewed 0045–0048 files and API config, verify target
  database ID `cae4849c-3e99-4945-9d70-bef7b48707ce`, and confirm all four are
  the sole pending set. Then obtain a fresh private Preview export before apply.
- No hosted Preview deployment or migration has occurred; Production is
  untouched. Keep this step ordering in force until the exact Preview schema
  state and backup are verified.

## Hosted Preview — schema and API Worker

- Rechecked migrations from the migration-owning checkout, whose config names
  Preview `opencourts-dev` / `cae4849c-3e99-4945-9d70-bef7b48707ce`. Wrangler
  listed no unapplied files. A read-only `d1_migrations` query confirmed
  migrations 0045, 0046, 0047 and 0048 are already recorded there, and the
  expected schedule tables plus `games.removed_from_schedule_at` and
  `game_notifications.expires_at` exist. No migration or backup was run because
  there was no database change to make. This also revealed that the earlier
  release log’s “no migration applied” state is stale relative to today’s
  live Preview database; source history does not identify who applied them.
- Deployed the committed API-only source revision `61bbb23` to the isolated
  Preview Worker from `/private/tmp/opencourts-recurring-schedule-api-20261205`.
  Cloudflare version: `3667f062-8949-4c0b-ad25-d11dbd47373f`. Wrangler
  confirmed `opencourts-dev`, development media resources, Preview origin and
  `RECURRING_SCHEDULE_PREVIEW_ENABLED=true`; Production flag remains false.
  No Pages, Production Worker, Production database, secrets, or native binary
  changed.

## Hosted Preview — Pages candidate preparation and correction

- Created isolated Pages worktree `/private/tmp/opencourts-recurring-schedule-pages-preview-20261205`
  from `origin/feature/play-together` (`0b902893f47b15b022306c44793ceefb311783c6`).
  The separately prepared web worktree was based on older `main`; the first
  overlay therefore regressed the group discovery card. Cloudflare briefly
  published that stale variant at `f90d79d0cf972a91f6e2bce20733ce5388adae89`.
  I detected the mismatch by inspecting the served JavaScript, then restored the
  original Preview-branch `src/Groups.tsx` in follow-up `2811bdcd295d84f3813ecae821d5c8ccf23bd6a3`.
  The follow-up was pushed to both the release branch and stable
  `feature/play-together`. The final Pages source preserves the existing compact
  group cards, expandable descriptions, and series-chat polish; it does not
  introduce an additional group UI change. No backend or native source entered
  either Pages commit.
- The final local `npm run build:frontend:preview` passed TypeScript and Vite;
  `git diff --check` passed. Vite emitted the >500 KB chunk advisory. `npm ci`
  reported four development dependency advisories (3 high, 1 critical); no
  dependency edits or automatic fixes were made.
- Cloudflare Pages reports Preview deployment
  `fa1b56ee-8561-4e88-8575-0b0dc291b5ac`, source `2811bdc`, active on
  `feature/play-together`. Stable Preview returns HTTP 200; served JavaScript
  `index-DGOqheNY.js` SHA-256
  `68f083e4a4369533ac9d2b529f7bf9a41f6ab52ee89addb72ea049e10bd04a37` contains
  the compact group discovery UI and series-chat copy and omits the redundant
  group-list approval sentence. Deployment-specific hostnames have shown 404s
  in this Pages project; use the stable Preview alias.
- Logged-out hosted smoke checks: `/api/auth/me` returns 200 with provider
  readiness; schedule capabilities returns 401 and an unauthenticated schedule
  preview request returns 403. Thus authenticated hosted schedule acceptance
  has not been performed. Owner sign-in/review on the stable Preview site is the
  remaining gate before Production. No Production Pages, Worker, or D1 change
  occurred.

## Production preflight — read-only database inspection and Pages candidate

- Rechecked the canonical monorepo state before proceeding. It remains on
  `feature/ios-performance-reconciled-20261201` at
  `e7ee5ae10aefc00e2ece915bdeb0a31104dee4bf`, with no staged changes. Existing
  unstaged and untracked work is confined to iOS source and documentation and
  remains untouched.
- Confirmed Production D1 target from the isolated migration worktree:
  `opencourts-courts`, ID
  `56c414b7-aca5-429b-acfa-b9e8e87b052b`. Before inspecting pending migrations,
  created a schema-only preflight export and then a full data-and-schema export.
  Full export is at
  `/private/tmp/opencourts-production-schedule-backup-20261205.sql`, mode
  `0600`, size `97,587,504` bytes, SHA-256
  `8fd6dbc1831413d6219d524a98de0bd2aedc22320df487e435c78bc534efef35`.
  The export is private recovery material and was not added to Git or printed.
- Read-only `wrangler d1 migrations list` reports exactly four pending files:
  `0045_recurring_schedule_metadata.sql`,
  `0046_removed_cancelled_games_from_schedule.sql`,
  `0047_backfill_closed_series_schedule_removal.sql`, and
  `0048_backfill_closed_legacy_series.sql`. No SQL was applied. The backup
  exports are the pre-migration recovery point; migration application remains
  gated on authenticated Preview acceptance.
- Created Pages production-candidate worktree
  `/private/tmp/opencourts-recurring-schedule-pages-production-candidate-20261205`
  from clean `origin/main` `6cb5905` on branch
  `release/recurring-schedule-pages-production-candidate-20261205`. Overlaid
  only the 25 reviewed `src/` files from the current Preview feature revision;
  backend, migrations, native sources, documentation, and deploy scripts were
  excluded. Changes are isolated and uncommitted while the production candidate
  is reviewed. Pages Production remains unchanged.
- The owner said “do it” after the release checkpoint, which confirms the
  request to proceed with Production work. The documented Pages step still
  requires review of the hosted Preview before merging/deploying. Since no
  authenticated schedule creation/review has been recorded, no Production
  migration, Worker deployment, or Pages deployment was started. This is a
  release-process prerequisite, not a request for a second general deployment
  authorization.
- The isolated Pages candidate currently contains only scoped `src/` changes;
  it has not yet been built from a clean `main` checkout because that build and
  release step belongs after Preview acceptance. It has no dependency install
  in the candidate worktree. Existing Preview tests/build evidence is recorded
  above and does not substitute for owner acceptance.

## Production rollout complete — December 5, 2026

This section supersedes the earlier Preview-gate and Production-preflight
checkpoints above. The owner confirmed authenticated Preview testing before this
rollout.

### Database

- Reconfirmed Production target `opencourts-courts`
  (`56c414b7-aca5-429b-acfa-b9e8e87b052b`) and created a fresh full
  pre-migration export at
  `/private/tmp/opencourts-production-schedule-backup-20261205-final.sql`.
  It is mode `0600`, 97,587,504 bytes, SHA-256
  `90eadc0190760a2440ee5f82f3b31f3f6a073b4810e4d0332ffde2b708934b9d`;
  private recovery data was kept outside Git.
- Confirmed exactly migrations 0045–0048 pending and reviewed their hashes in
  the migration worktree. An initial Wrangler invocation with unsupported
  `--yes` exited without changing the database; the documented command was
  rerun with `--force`. All four migrations applied successfully. A subsequent
  migration listing has no pending files; read-only checks confirmed schedule
  tables and triggers.

### API Worker

- Enabled `RECURRING_SCHEDULE_PRODUCTION_ENABLED` in the API-only release
  branch and passed `npm run typecheck:api`.
- API commit `d3c2cbc` (`Enable recurring schedules in production API`) was
  pushed on `release/recurring-schedule-api-20261205` and deployed separately
  to `opencourts-api-production`. Active version:
  `8c8a44e6-f1b8-4f37-98d0-4a34355d4989`; deployment
  `15382e6e-5c20-4d37-ac03-b5d7ab16356b`; route remains
  `opencourts.us/api/*`. Previous Worker rollback target:
  `ca83b2f3-02a1-407c-a382-bf9894984683`.
- Post-deploy smoke checks: `/api/auth/me` returned HTTP 200; logged-out
  `/api/games/scheduling-capabilities` returned HTTP 401, as expected.

### Static Pages

- Frontend-only commit `f883d85` was merged into clean `main` as `aa10343`
  and pushed. The clean-main frontend release build and artifact preparation
  succeeded; no API, database, native, or Worker files were included.
- Published through the guarded static-only Pages workflow. Deployment ID:
  `6a32c785-17a1-4c98-ae37-82342013dde0`; URL:
  `https://6a32c785.opencourts.pages.dev`; source `aa10343`. Previous Pages
  rollback target: `48801f7c-5588-406f-9541-0697f441a47e`.
- Production origin and deployment hostname returned HTTP 200; `/api/auth/me`
  returned HTTP 200; logged-out schedule capabilities returned HTTP 401.
  Served asset `assets/index-DGOqheNY.js` SHA-256 is
  `68f083e4a4369533ac9d2b529f7bf9a41f6ab52ee89addb72ea049e10bd04a37`; it
  includes the 26-week UI, group-series chat wording, and group detail changes.

### Scope, validation, and limitations

- The owner reported testing the authenticated Preview flows before Production.
  No authenticated Production owner session was available for a write-flow
  smoke test. Production checks above were read-only/logged-out HTTP checks.
- `npm ci` reported four existing dependency audit advisories (3 high,
  1 critical); dependencies were not changed or automatically fixed. The
  frontend build reported a large-chunk advisory. No full test suite was run
  for this release.
- iOS source remains on the separately pushed
  `release/ios-schedule-source-20261205` branch; the native build was not
  submitted to TestFlight or the App Store. No Android source or store release
  was part of this rollout.
- The canonical user checkout was not switched, staged, reset, stashed, or
  otherwise modified. It remains on
  `feature/ios-performance-reconciled-20261201` at
  `e7ee5ae10aefc00e2ece915bdeb0a31104dee4bf`; existing unstaged and untracked
  user work remains preserved.
