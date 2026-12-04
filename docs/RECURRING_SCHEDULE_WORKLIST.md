## Verified hosted website Preview — December 4, 2026

Published website source `10aae9f8e307fae034cd1d002b4691cb7aefbb24` plus build-format correction `3d7a44c339b9e02955bdccc39c84a549f59f1d5b` to `feature/play-together`. Automatic Pages deployment `fa3d737a-3b9a-42ce-98d6-44609237f9c0` succeeded. Stable review URL: https://feature-play-together.opencourts.pages.dev . Prior working Preview rollback point: `471ebe3d5a7d5c991a2fa1ca6a64b62703b84527`, deployment `dcdc2873-b7d7-48ea-a961-2e65b5905c83`.

Verified stable Preview: five community/account routes serve the new artifact; shortened creation copy is present; `/api/auth/me` returns HTTP 200 signed out with Google/Apple providers enabled. JavaScript `index-C0OAY8Dx.js` SHA-256 `889379e4a1a8ac3de542f529e97e08198ce8a75b8cd88d3e7c697a0f56e70c49`; CSS `index-DOExHu6p.css` SHA-256 `829b65f300813b2b373f64c85adee84a7e0b24983eb3e48e62bcf80ff31a66f2`. Both match the locally verified artifact. Noindex header retained. `/api/games/scheduling-capabilities` returns 404 on the unchanged hosted API; frontend compatibility fallback applies. New recurring capability and member-count API support are not released by this website push. Real authenticated/OAuth acceptance and VoiceOver are still pending.

The first automatic attempt `202d2c61-10ce-4f3c-b7af-6cc6f82e5557` failed before publication because deprecated Wrangler `--outfile` emitted multipart data. Corrected to advanced-mode module directory `--outdir dist/_worker.js`; successful automatic build packages only the forwarding bridge, with no D1/domain handlers. No Worker, database, scheduler, secret, native or Production release was performed. Continue iOS in a dedicated product worktree, preserving the canonical checkout. Historical local-only checkpoints below are superseded by this website-only publication.

## Website hosted Preview publication — December 4, 2026

Owner authorized pushing the website changes to hosted Preview. Website-only candidate is prepared in `release/website-preview-20261204` at `/private/tmp/opencourts-website-hosted-preview-20261204`, based on reviewed Preview commit `471ebe3d5a7d5c991a2fa1ca6a64b62703b84527`. Only website source, frontend build preparation, focused browser checks and handoff documentation are included. Existing native/API files inherited from that base are unchanged. Canonical checkout remains on `feature/ios-performance-reconciled-20261201` at `e7ee5ae10aefc00e2ece915bdeb0a31104dee4bf`, with no staged, unstaged or untracked paths.

Latest UI includes short creation copy, compact right-aligned owner decisions, membership requests before invitations, green approval/red decline and archive controls, purple private/green public badges, teal member/attendance accents, amber host chips, and feed status above the image with one visible date. Game time uses the saved game timezone, not device timezone.

Validation: frontend TypeScript passed; 24 focused Chromium scenarios passed; automatic Preview build passed locally. The Preview build emits `dist` with an advanced-mode `_worker.js` compiled solely from the existing Preview API middleware; repository API handlers are not packaged. Production build behavior is unchanged. Raw results: `/private/tmp/opencourts-hosted-preview-checks.log` and `/private/tmp/opencourts-hosted-preview-build.log`.

This release does not publish the candidate API, run migrations, enable new hosted recurrence capabilities, change secrets, send notifications, or modify/build iOS. Member counts remain hidden if the hosted API does not supply them. Local recurrence acceptance used the separate in-memory integration server and is not hosted acceptance. Real Google/Apple login and authenticated owner flows need hosted manual acceptance; VoiceOver remains pending. Next product step is native iOS parity work after the website Preview deployment is verified. Earlier no-publication statements below are historical.

# Recurring scheduling: next feature worklist

Created December 4, 2026. Revised steps 1–5 now pass locally for the rolling
26-week scope, extensions and weekday-stop planning. Local preview, atomic
creation/extension and reviewed legacy adoption pass their test gates.
Step 6 local gate is complete: management, lifecycle, reads and performance checks pass.
Single/weekday/future rescheduling (6D1–6D2) also pass locally.
Management summaries/pagination (6E1) pass locally. General read compatibility
(6E2) passes locally with 714 tests, actual website/native loader execution and
local D1 feed traversal. Step 6F reminder eligibility passes with 802 tests.
Step 6G1 fixes reproduced reminder Inbox starvation beyond 500; 805 tests pass.
Step 6G2 forced-overlap local D1 writes pass four race scenarios.
Step 6G3 local page bounds and oversized-selection recovery design are recorded.
Step 6G4 lifetime 546-game operations/backlog checks pass; 809 tests green.
Step 6 local performance matrix passes predefined ceilings.
Next: Step 7 website in its isolated product branch; UI implementation starts next.
Capabilities remain disabled; no client product UI is implemented. Read the [current scope](RECURRING_SCHEDULE_SCOPE_UPDATE.md)
and [agent handover](RECURRING_SCHEDULE_HANDOVER.md) first.

## Owner-confirmed scope

Create a schedule once on the website or native iOS app. Select multiple weekdays
and one shared local start time/duration. All new dates must fit within a rolling
26-week forward window. Users can explicitly extend the same series as time
passes; series lifetime is not capped at 26 weeks. Explain this during creation.

Each occurrence keeps independent attendance, invitations, requests, guests,
capacity and waitlist. Preserve chat/history. Offer cancellation of one game,
this and following original-weekday games, or all following games. Stopping a
weekday must also prevent it from returning in extensions. Use cancellation,
not permanent record deletion. Review affected dates before applying changes.

The [scope update](RECURRING_SCHEDULE_SCOPE_UPDATE.md) defines new requirements,
edge cases and supersedes old 52-week examples below. Monthly/custom-date repeats,
different shared times per weekday, automatic extensions, recurring player
enrollment, court reservations and silent restart/add-weekday remain outside scope.

The owner requested sequential implementation and testing, with Production
protected from unreviewed changes. Complete each numbered gate before starting
the next implementation step. Fix failures and retest the affected behavior;
do not mark untested, skipped, or blocked checks as passed.

## Working and release rules

- Follow [deployment architecture](DEPLOYMENT_ARCHITECTURE.md),
  [deployment workflow](DEPLOYMENT_WORKFLOW.md), and [AGENTS.md](../AGENTS.md).
  Use the [separation log](FRONTEND_BACKEND_SEPARATION_LOG.md) for boundaries and
  rollback history. This plan does not replace those release procedures.
- Preserve the canonical checkout, index, existing worktrees and stashes. Use
  separate named branches/worktrees for API, migration, website, native and
  integration work. Establish each product's correct reviewed base first; the
  iOS branch is not automatically the current website or API source.
- Record exact candidate commits, test commands, counts, failures, evidence and
  limitations after every step. Review path-scoped diffs before any commit.
- Local work and tests may proceed within the requested scope. Do not push a
  branch, apply a remote migration, publish Preview, deploy Production, or upload
  a native build without the authorization required by the deployment workflow.
  A Preview branch push can itself publish assets. Prepare reviewable candidates
  before requesting any required remote authorization.
- API, database, Pages and native releases remain separate. A combined local
  integration checkout is test-only. Production release requires completed
  acceptance evidence and explicit authorization for each release operation.
- Report local, hosted Preview, simulator, physical-device and Production results
  separately. A successful build is not functional or device acceptance.

## Sequential implementation and test gates

### 1. Establish baselines and freeze schedule semantics

- [x] Record canonical branch/HEAD/upstream and staged, unstaged and untracked
  paths separately; establish exact API, website and iOS candidate bases.
- [x] Reproduce existing single-game and 2–12-week creation, series review,
  exception preservation, cancellation, and per-date participation in local
  fixtures. Record existing relevant test failures without concealing them.
- [x] Specify exactly how weeks are counted, the first partial week, weekday
  ordering and a start date not included in the selected weekdays. Choose one
  consistent rule for both clients and backend; document boundary examples.
- [x] Specify the rolling all-date cutoff separately from legacy 180-day rules;
  reject out-of-window dates without silently truncating a requested schedule.
- [x] Define weekday changes after creation, original occurrence ordering after
  rescheduling, collision handling, and single/future/same-weekday edit scopes.
  Distinguish moving existing dates from changing recurrence rules. Preview any
  added/removed dates and preserve records with attendance/history.
- [x] Define maximum games (up to 182 new dates for seven days over 26 weeks; lifetime history
  can exceed 182), request-size limits, abuse limits and oversized-schedule errors.

- [x] Define the rolling cutoff, extension period boundary and stopped-weekday
  persistence; testable examples must cover later starts and cancelled last dates.

Gate: documented input/output examples and passing current-behavior baseline;
any baseline failure has an explained disposition. No schema or product changes.

### 2. Design matching website and iOS flows

- [x] Design One game / Repeat weekly controls, accessible weekday selection,
  one time/duration, 1–26 weeks, and a concise schedule summary.
- [x] Show court time zone, first/last actual date and total games; offer a
  reviewable date list without forcing users to inspect hundreds of rows.
- [x] Design empty weekday selection, invalid week count, DST errors, loading,
  submission uncertainty, retry, cancel/back and draft-preservation states.
- [x] Design management choices: this game, this and following games, and this
  weekday and following weeks. Do not infer a weekday's identity from an
  individually moved date without the rule established in step 1.
- [x] Check narrow/mobile/desktop layouts, light/dark appearance, Dynamic Type,
  keyboard navigation, focus and VoiceOver labels/selection announcements.

- [x] Design Extend series preview and Stop Tuesday games confirmation, including
  future-pattern changes and no-room/ended-series states.

Gate: reviewable flow/specification with dated examples matching step 1. Reuse
existing platform controls and styling; no unrelated visual redesign.

### 3. Build and test backend date generation and contract

- [x] Implement one authoritative, deterministic backend schedule generator.
  Clients submit rules; the server calculates actual court-local dates.
- [x] Separate number of weeks, selected weekdays, occurrence number and total
  occurrences. Define a versioned/additive API contract and preview result.
- [x] Keep legacy repeatWeeks validation/response contracts supported. Record
  actual older-client decoding/management acceptance as a later integration gate.
- [x] Test 1, 2, 12, 13 and 26 weeks; reject 0, 27, fractions and malformed data.
- [x] Test one, two and seven selected weekdays; duplicates, empty/invalid days,
  first/partial weeks, month/year/leap-day boundaries and deterministic ordering.
- [x] Test DST gaps and overlaps, zones without DST, local-time preservation,
  time-zone validation and horizon boundaries. Return actionable date errors.
- [x] Run the API typecheck and focused contract/date tests.

- [x] Replace former 52/364 policy with 26/182 bounds, validate every proposed
  date against the rolling horizon and define extension/weekday-stop contracts.

Gate: date/contract tests pass; documented 26-week examples match both UX specs.
No remote changes and no independent client implementation of date rules.

### 4. Prepare and verify the database migration locally

Prerequisite satisfied locally: revised steps 1–3 pass for the current scope;
real persistence, client and hosted acceptance remain later gates.

- [x] Design series metadata plus independent occurrences. Replace the existing
  12-only limits safely, keeping stable game IDs and foreign keys. Prefer
  additive occurrence metadata with null legacy week labels for new series if
  this preserves the old constraints/indexes without rebuilding games.
- [x] Inspect dependent indexes, triggers, audit records, chats, notification
  records and authorization checks before choosing a migration strategy.
- [x] Add a new migration; never edit an already-applied migration. Include only
  approved, necessary data conversion and document its effects.
- [x] Test migration from the actual previous schema with synthetic existing
  single games and series, exceptions, participants and related records.
- [x] Verify counts, constraints, indexes, foreign keys and legacy behavior;
  rehearse backup/recovery locally and define code rollback compatibility.

- [x] Persist extension period coverage, current weekday pattern, stable lifetime
  ordinals and audited/idempotent changes without a lifetime 182-row cap.

Gate: migration and preservation checks pass. Exact migration, environment
checks and backup/recovery procedure are reviewable; no remote migration applied.

Local gate passed: additive 0045 plus seven focused checks and 59 existing chat
checks (66 total). See [migration design/recovery](RECURRING_SCHEDULE_MIGRATION.md).
This supplies storage/guards; actual authorized lifecycle writes, retry responses,
legacy adoption and single-game promotion remain later implementation gates.

### 5. Implement and test creation and preview end to end locally

- [x] Wire server preview and creation to the same generation rules; bind
  confirmation to the exact input/preview and validate again before writing.
- [x] Create all bounded occurrences upfront using a verified atomic strategy.
  If platform limits require another design, resolve and test that before
  shipping; never silently create only part of a schedule.
- [x] Normalize selected weekdays in request hashing. Preserve exact-body
  retries, reject changed-body reuse and prevent concurrent duplicate series.
- [x] Recheck current session, group role, membership and archive state in writes.
- [x] Test failure injection, lost response, duplicate submit, retry, permission
  changes, moderation and rate limits, plus public/unlisted/group access.
- [x] Test independent attendance, invitations, requests, guests and waitlists
  across occurrences; retain existing chat access and lifecycle behavior.
- [x] Test 26, 52 and maximum-size creation against actual runtime limits and
  verify complete persistence, response behavior and absence of duplicate IDs.

- [x] Add and test extension preview/apply/reconciliation with the same series
  identity, rolling horizon, version/permission checks and no duplicate dates.
- [x] Implement reviewed legacy-series adoption before enabling extension for old
  series; never infer original identities from moved timestamps. Resolve one-date
  promotion/chat preservation or show an explicit unavailable state before release.

Gate: API typecheck and focused create/security/retry/participation tests pass;
successful confirmation always corresponds to a complete authorized schedule.

Step 5 local gate passed: 48 HTTP integration checks plus 490 planner/migration/
game/group/chat checks pass (538 total). Local
Miniflare/workerd + D1, at the API's 2026-10-09 compatibility date, creates all
182 games in a single batch, rolls back injected failures and extends by 91 to
273 lifetime games with duplicate-free replays. No external requests occurred.
API and Functions typechecks pass. New routes require an explicit test switch
and both request/configured origins to be localhost; capability flags stay false.
Modern series cannot fall through to legacy edit/cancel/order logic, even with
the switch off. Those actions intentionally return 409 until step 6 is implemented.
Reviewed adoption now preserves IDs, labels, attendance and shared chat. Ambiguous
original rules require an explicit reviewed first date/time; incomplete/ended or
expired sources are rejected. Standalone promotion returns an explicit unavailable
state and preserves its chat. Per-date invitation/request/guest/capacity/waitlist
checks pass, as do native bearer/CSRF and existing website DTO/date handling.
Xcode's existing CommunityGameDetail decoded four actual local API response
fixtures and formatted dates successfully. The local Cloudflare runtime also
adopts 4- and 12-week sources, checks rollback and blocks a stale legacy write.
The unapplied 0045 candidate gained a database guard for that adoption race.
Existing moderation protections remain covered by regression suites; creation
adds no external moderation calls. New management/notification behavior and
accurate lifetime read summaries remain step 6; client UI and hosted/device
acceptance are still later gates. Step 6 is next, with capabilities disabled.
See the latest [handover checkpoint](RECURRING_SCHEDULE_HANDOVER.md).

### 6. Implement and test management and large-series reads

- [x] Implement preview/confirm for each defined edit/cancel scope; preserve
  exceptions by default for rescheduling and explain cancellation treatment.
- [x] Retain IDs, attendance and history. Protect past/started/cancelled games,
  detect version conflicts and recheck actor authority before atomic apply.
- [x] Test editing Tuesdays without changing Wednesdays, a moved exception,
  crossing dates, collisions, stale previews and concurrent edits/cancellation.
- [x] Bound and batch database reads; verify management and schedule/map
  pagination never hide later occurrences or leak inaccessible records.
- [x] Verify notification deduplication, authorized recipients, reminder timing,
  cancellation handling and shared-series chat behavior. Use synthetic delivery
  adapters locally; do not send real notifications as part of local tests.
- [x] Verify latency/query/write counts and platform limits for 52/104/maximum
  occurrences. Set measurable acceptance bounds before evaluating results.

- [x] Persist weekday stops and future occurrence cancellations atomically; test
  extension races, stopped-day exclusion, all-days-stopped and whole-series close.

Gate: management, privacy, lifecycle, pagination and size-limit checks pass;
larger series do not undermine all-or-nothing writes or existing protections.

Step 6A cancellation checkpoint: 561 combined checks pass, API/Functions
typechecks pass, and local Cloudflare D1 verifies weekday cancellation, stopped-day
extension exclusion, stale-plan rejection, rollback/replay, 182-date cancellation
and 512-target lifetime confirmation. A 546-target selection is rejected in full;
it is never truncated. One capped target query and one aggregate skip-count query
avoid per-game API reads; aggregate scan cost remains part of the read/latency gate.
the local confirmation cap is 512, not a lifetime series cap. Single cancellation
keeps the weekday active; final-day removal/whole-future cancellation closes
extension. Original identities, attendance and chat are retained. Cancellation
includes moved exceptions and shows their original versus actual dates.

The unapplied migration now uses transient revision/session-bound management
context and immutable cancellation targets, protecting modern/adopted records
against old writes while allowing the audited cancellation batch. Notification
context attributes the actual actor, suppresses self-notices and is cleaned
atomically. Local tests verify recipient deduplication and history preservation.
These results do not establish reminder delivery or the complete lifecycle gate.

**Step 6B group archival checkpoint:** 570 combined tests, API/Functions typechecks
and local workerd D1 archival/rollback/retry pass. Archival closes root revisions,
records audit, cancels actual future games and preserves IDs/history; standalone
and unadopted legacy handling is retained. The HTTP route returns 409 on a
zero-row authority race. See the handover for exact hashes and fixture limitations.

**Step 6C organizer lifecycle checkpoint:** 624 tests, both typechecks and local
workerd D1 transfer/deletion rollback/retry pass. Root/all linked games transfer
together; IDs/history persist and existing account privacy cleanup remains.
The draft migration intentionally replaces one old player-delete trigger while
retaining legacy behavior. Auth deletion rechecks live authority inside its batch.

**Step 6D1 single-game rescheduling:** 654 tests, both typechecks and local workerd
D1 rollback/retry pass. One game moves with stable identity/attendance/history and
unchanged repeat defaults; DST, horizon, revision/authority and collision guards
apply. Extension rejects a new date occupied by a moved exception, including
apply-time races. Weekday/future rescheduling is deliberately unsupported so far.

**Step 6D2 bulk rescheduling:** 680 tests, both typechecks and local workerd D1
checks pass. Weekday/future scopes use original ordering, preserve individual
exceptions by default and keep extension defaults unchanged. Staged final-target
validation permits vacated slots and rejects partial/ignored writes. Local 182-game
apply/rollback and oversized whole-selection rejection pass.

**Step 6E1 management reads:** 702 tests, both typechecks and local workerd D1
checks pass. Retained lifetime summaries and 20-row signed revision-bound pages
support all/upcoming filters, original labels beyond 52 weeks and current row/
manager permissions. A 546-game history traverses 28 pages without duplicates.
Pre-0045 fallback and legacy management boundaries remain safe.

**Step 6E2 local checkpoint:** general labels, full 182-date list/map traversal,
104-date waitlist pagination and adopted/moved labels pass; 705 tests and both
typechecks pass, as do existing local D1 checks and unchanged iOS decoding.
See the handover for exact artifacts and limitations.

**Step 6E2 continuation:** 714 tests pass; actual website 182-date loader, native
182-date/four-page loader, pre-0045/privacy coverage and D1 364-date/15-page feed
traversal pass. No product source changed. See latest handover for limits.

**Step 6F local checkpoint:** 802 tests pass, including independent weekday
attendance, both reminder leads/deduplication, cancellation, rescheduling and
extended dates; local D1 generation passes without sends. No product fix needed.

**Step 6G1 local checkpoint:** reproduced/fixed Inbox starvation after 500
recipients on isolated scheduler branch. 805 combined tests, both typechecks and
local D1 501-recipient progress pass. See handover for branch/limits.

**Step 6G2 local checkpoint:** forced overlap at the D1 batch boundary passes
duplicate creation, competing extensions, cancel-versus-reschedule and competing
single moves with atomic winners/revision conflicts/idempotent retries. No product
source changed. The 805-test baseline remains current; see handover for limits.

**Step 6G3 checkpoint:** local request counts/output bounds pass with retained
546-game history; oversized-selection UX recovery is specified for both clients.
No hosted latency or rendered UI acceptance is claimed.

**Step 6G4 checkpoint:** archive/transfer preserve 546-game histories and all
attendance/mappings; reminder backlog progresses 500/500/2 within its window and
expires without late backfill. 809 tests pass and local D1 fanout succeeds.

**Step 6 remains open.** Finish its explicit 52/104/maximum performance-bound
criterion, then start Step 7 website implementation with capabilities disabled.
Later gates retain hosted
concurrency/fanout/performance and oversized-confirmation recovery UX gates. Capabilities stay disabled.

**Local Step 6 gate completed:** the predefined 52/104/182 matrix and indexed
seek checks pass; retained 546-game page/lifecycle coverage passes. See latest
handover/performance document for exact ceilings/artifacts. Earlier “Step 6
remains open” notes above are historical checkpoints. Hosted performance and
actual client recovery are later acceptance gates. Capabilities remain disabled.

### 7. Implement and test the website flows

- [x] Work in the website-owning branch against the reviewed API contract.
- [x] Add shared-time weekday selection and 1–26-week scheduling with a complete
  date/count preview, court-local time zone and extension explanation.
- [x] Add same-series extension, explicit legacy adoption review/unavailable
  standalone promotion, and single/weekday/future cancellation confirmations.
- [x] Show original versus moved dates, affected/skipped counts, pattern changes,
  stale confirmation recovery and disabled/unavailable capability states.
- [ ] Test keyboard, narrow/wide layouts, screen readers, validation, retries,
  permission changes, history preservation and old-client compatibility.

Gate: website feature/browser/accessibility tests pass against the exact API
candidate; no Production publication or native source change is implied.

Local automated review checkpoint: actual API browser flow (13 assertions),
16 focused browser checks and 835 regression checks pass. Separate product patches,
bundles and manifests are ready for owner review. The final accessibility item is
still open for an actual VoiceOver session; automated names/focus/contrast and
at-least-200% enlarged-flow-text checks pass. Hosted enablement/acceptance remains
separate and unauthorized. See latest handover before proceeding.

### 8. Implement and test native iOS flows

- [ ] Use a separate native branch and the matching API contract/capabilities.
- [ ] Add shared-time multi-weekday creation, full preview, extension, adoption
  review and scoped cancellation with the same court-local semantics.
- [ ] Preserve existing game navigation, attendance and shared conversation IDs.
- [ ] Test loading/error/retry, stale revisions, revoked authority, offline
  recovery and unsupported-server behavior with actual native transport.
- [ ] Build with Xcode, run focused Swift Testing/UI tests and verify device or
  simulator flows, VoiceOver, Dynamic Type and date/time-zone presentation.

Gate: native build and feature tests pass with recorded device/runtime evidence;
website or Worker deployment does not publish the native app.

### 9. Run cross-client integration and regression acceptance

- [ ] Use a clearly named test-only integration worktree; record exact website,
  API, migration and native revisions/overlays. Never deploy that mixed checkout.
- [ ] Exercise create/extend/adopt/reschedule/cancel across website and native,
  including existing clients, moved exceptions and lifetime histories over 52 weeks.
- [ ] Verify atomicity, authority changes, concurrent confirmations, retries,
  stable IDs, chat, invitations, attendance and notification deduplication.
- [ ] Verify lifetime pagination, reminder eligibility, fanout/latency and
  complete-selection limits without silently dropping dates.
- [ ] Resolve failures one at a time and update the handover with exact results.

Gate: cross-client and regression acceptance passes; local evidence is recorded
separately from hosted persistence and physical notification receipt.

### 10. Validate isolated Preview after authorization

- [ ] Prepare reviewable API, migration, website and native candidates separately.
- [ ] Obtain explicit authorization for each remote Preview deployment/migration;
  verify isolated resources and the migration backup/recovery plan first.
- [ ] Follow the current deployment workflow; do not copy Production data/secrets.
- [ ] Test authenticated hosted creation, extension, adoption, management and
  lifecycle behavior from both clients against isolated Preview persistence.
- [ ] Verify notifications/reminders independently, record hosted latency and
  retain rollback identities and unresolved acceptance gaps.

Gate: authorized hosted Preview acceptance passes and owner review is recorded;
no Production change follows automatically.

### 11. Prepare the reviewed release and final handover

- [ ] Review narrow product-owned diffs/commits and exact tested source identities.
- [ ] Record migration, API, website and native rollout order, compatibility,
  capability enablement conditions, backup/recovery and separate rollback plans.
- [ ] Require explicit authorization for each Production migration/API/website/
  native release and follow the current platform-specific deployment procedures.
- [ ] Verify each authorized service/client independently; monitor failures and
  preserve history. Never treat a successful local run as Production acceptance.
- [ ] Finish the handover with completed work, remaining tasks, exact branches,
  revisions, checks, deployments if any, limitations and next-agent instructions.

Gate: all requested acceptance is complete and documented; any unapproved
release remains pending with capabilities disabled as appropriate.

## Resume record

- Next action: step 4 migration design/local preservation. Revised spec/design
  and pure planner/contract pass locally: 162 new checks, 261 regressions and
  eight prototype profiles. Persistence, concurrency and real client flows are
  still pending; see the handover for exact scope and source identities.
- Canonical checkout: `/Users/bigdataanalalytica/Documents/OpenCourts`.
- Canonical branch: `feature/ios-performance-reconciled-20261201`, tracking
  `origin/feature/ios-performance-reconciled-20261201`.
- Baseline HEAD: `e7ee5ae10aefc00e2ece915bdeb0a31104dee4bf`.
- Initial state: no staged paths, no unstaged paths, no untracked paths.
- Documentation branch: `docs/recurring-schedule-worklist-20261204`.
- Documentation worktree: `/private/tmp/opencourts-recurring-schedule-worklist-20261204`.
- This worktree contains documentation/design and the native worklist pointer only. It is local,
  uncommitted and unpublished; retain it to resume. No stash/recovery operation
  was needed. No feature, migration, service, or native release changed.
- Documentation verification: `git diff --check` passed; a local Python check
  verified 11 ordered steps, 11 gates, resolving plan links/native pointer and
  initially no completed-feature checkboxes. Canonical branch/HEAD and all three change
  categories were rechecked unchanged. That initial plan-only check ran no
  application tests; the step 1 baseline results are recorded in the handover.

For each completed step, append date, owning branch/worktree, exact revisions,
changed paths, commands/check counts, evidence, unresolved issues and next action.

## Step 1 completion — December 4, 2026

All six checklist items completed with the exact rules and examples in the
[specification](RECURRING_SCHEDULE_SPEC.md) and verification in the
[handover](RECURRING_SCHEDULE_HANDOVER.md). API source baseline: 38c0eef, tested
with compatibility fixtures from 9bb1e19 plus three uncommitted baseline cases;
website: 6cb5905; iOS: e7ee5ae. No product/schema edits or remote changes.
This was the step 1 checkpoint; see step 2 completion below for current status.

## Step 2 completion — December 4, 2026

[UI/UX design](RECURRING_SCHEDULE_UX.md) and its local interactive prototype
cover creation/review, weekday-scoped management, errors and recovery. Eight
HTML prototype profiles pass (320/390/1280, light/dark, plus 320px at 200% text),
with 32 screenshots and no network requests. Layout was visually inspected and
narrow spacing improved, then all eight profiles rerun successfully. The
[handover](RECURRING_SCHEDULE_HANDOVER.md) records exact evidence and limits.
This is design validation; real website/native/API and owner acceptance remain
pending. Step 3 backend date generation/contract is next; steps 3–11 unchecked.

## Step 3 completion — December 4, 2026

The API-only worktree based on reviewed 38c0eef now contains a pure, explicit-clock
schedule generator and versioned response/capability helpers. Existing gameStart
keeps its future/180-day guard around the extracted time resolver. No route is
added, new fields are not accepted by the current create route, and capabilities
remain disabled by default. [Contract](RECURRING_SCHEDULE_API_CONTRACT.md) specifies
future endpoint integration without claiming it is implemented.

118 focused tests pass; 261 existing API checks pass in the test-only baseline
with the exact candidate game-time.ts overlaid. API and Functions typechecks
pass. The [handover](RECURRING_SCHEDULE_HANDOVER.md) records source hashes, tests,
limitations and next step 4. No schema, deployment or client source changed.

## Scope revision after step 3 — December 4, 2026

The owner chose weeks rather than calendar months: rolling 26-week forward
scheduling, explicit same-series extensions and stopping one recurring weekday.
Reopened steps 1–3; two baseline inspection/testing items remain complete.
Prior completion entries below/above are historical evidence for 52 weeks.
Current API/prototype remain unchanged and must not be accepted for the new scope.
No migration or remote change occurred. Follow the current-scope document and
handover before proceeding.

## Revised steps 1–3 completion — December 4, 2026

The new specification fixes a court-local civil cutoff at captured now + 182
calendar days. Every new date must fit. Revised UX/prototype adds extension and
persistent weekday-stop previews; eight profiles pass. The revised pure backend
planner has 26/182 limits, civil cutoff/coverage metadata and extension/pattern
helpers with safe lifetime ordinals/revisions. 162 tests pass, plus 261 legacy
regressions; API and Functions typechecks pass. Prototype evidence includes
40 screenshots; two revised screens were visually inspected. No actual client,
HTTP route, atomic write, migration or notification change is claimed.

Next step 4 must preserve lifetime history, original identity, covered periods
and current weekday patterns. The latest handover records six uncommitted API
files and current artifact hashes. Prior 52-week completion records are historical.

## Step 7 continuation — December 4, 2026

Website creation, extension, reviewed legacy adoption and modern scoped management
are implemented locally behind disabled server capabilities. TypeScript/frontend
bundle and eight mocked browser checks pass; actual API integration, expanded
rescheduling/recovery and accessibility/layout acceptance remain. Step 7 stays
unchecked. See the latest handover for exact files/hashes, limitations and next work.
