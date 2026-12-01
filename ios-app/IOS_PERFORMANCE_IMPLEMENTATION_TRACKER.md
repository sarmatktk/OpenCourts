## Current release status — December 1, 2026

The backend performance candidate was separately released to Production Worker
version `ca83b2f3-02a1-407c-a382-bf9894984683` from source `38c0eef`; no D1
migration was required or applied. The compact mobile court-search website update
was separately released to Production Pages deployment
`48801f7c-5588-406f-9541-0697f441a47e`. The iOS source and supporting performance
fixtures are published on `feature/ios-performance-20261201` at source commit
`ec6f0d792d20a9a6fe4d6914c9c5840f53b32e11`. Git publication
is not a native binary release: signed archive validation, TestFlight/App Store
status, real-device and broader accessibility acceptance remain unverified/open.
See the [current handoff](IOS_PERFORMANCE_CURRENT_HANDOFF.md) and
[deployment architecture](../docs/DEPLOYMENT_ARCHITECTURE.md).

# iOS performance implementation tracker


## Feature branch integration — December 1, 2026

The iOS source branch was fast-forward integrated into `feature/play-together`
from the reviewed Preview baseline. This keeps the native source available in the
existing Xcode branch while retaining the dedicated source branch for review and
rollback reference. The integration changes only `ios-app/` and the iOS parity
checklist; no website source, API Worker code, database, or Production deployment
is included. Cloudflare Preview branch builds are enabled for this branch, so
verify any resulting deployment separately; Production remains unchanged.

The original local checkout still contains pre-existing staged and unstaged
changes and was not switched or reset as part of this integration. To sync that
checkout, first preserve or commit its unrelated local edits, then fast-forward
`feature/play-together` to its remote tip in Xcode/Git.

## December 1 backend implementation checkpoint — Preview (historical)

Status update: the API candidate is deployed to isolated Preview Worker version
`c7e76fd8-af63-4f8e-82d3-46bfff80193e` (rollback target
`561597dc-5d1b-424b-96ad-b9ee02f1c7c0`). Typecheck passes and the focused
seven-file backend suite passes 282/282. At that Preview checkpoint, authenticated Preview acceptance and Production
authorization remained open. The subsequent Production API release is recorded in
the current release status above; authenticated Preview acceptance remains open.

Website compatibility continuation: current frontend and recorded Production
source each pass five synthetic handler-backed browser checks; 279 combined
API/web unit checks pass. No website application code change required. The games
fixture migration gap is fixed and 58/58 games tests pass. See
[website compatibility evidence and remaining checks](../docs/WEB_BACKEND_PERFORMANCE_COMPATIBILITY.md).

- [x] Investigate map projection, Inbox/unread, waitlist maintenance and moderation.
- [x] Reproduce waitlist statement costs and moderation reservation paths locally:
  three research tests pass using in-memory SQLite and fake providers.
- [x] Record priorities, evidence limits, proposed changes and validation matrix in
  [the backend investigation](IOS_BACKEND_PERFORMANCE_INVESTIGATION.md).
- [x] Owner authorized local fixes: actor-scoped maintenance and one participation
  refresh; additive map-ready API/native loader; compact APNs badge projection;
  identical concurrent moderation sharing and opt-in sanitized timing.
- [x] Validate local correctness/cost fixtures: 215 backend tests, 81 native checks,
  API typecheck and normal Xcode build pass. See
  [implementation evidence](IOS_BACKEND_PERFORMANCE_IMPLEMENTATION.md).
- [x] Deploy the reviewed API candidate to isolated Preview and verify signed-out
  route health; Preview D1 has no pending migration.
- [ ] Installed map UI, authenticated Preview D1 races, inbox semantics,
  provider/APNs and physical acceptance. Production remains separately authorized.

All four implementation steps are complete locally. Earlier three-test investigation
evidence remains historical. No release or broad device acceptance is implied.

Updated December 1, 2026. Read [the current handoff](IOS_PERFORMANCE_CURRENT_HANDOFF.md) first for the latest results, remaining tests and cleanup state. This is the current implementation checklist and
next-agent starting point. Keep the [findings/plan](IOS_PERFORMANCE_FINDINGS_AND_PLAN.md)
and [analysis/evidence log](IOS_PERFORMANCE_ANALYSIS_HANDOFF.md) as supporting records.

## Scope and working rules

The owner authorized improvements, one step at a time, without questions between
steps, and requested a written plan/status for every step. Current implementation
scope now includes the four specifically authorized Stage 6 local API/native
changes above. Preserve features, permissions, moderation, light/dark appearance,
navigation, errors and retry behavior. No website source or database operation is included in the native source push.
The API and website releases recorded above are separate; this branch push does
not redeploy either service or release a native binary.

Read ../AGENTS.md and the current deployment architecture/workflow before changing
or building. Worktree contains unrelated user documentation changes; inspect it,
preserve those changes, and do not stage/commit/push them. The performance candidate is published on the
dedicated iOS branch listed above; no TestFlight upload or App Store release is
claimed.

For EACH numbered step below:

1. Mark **In progress** before changing code; add the intended bounded changes.
2. Implement that step and run its stated checks. Record actual results and gaps.
3. Mark **Complete locally** only after its checks pass; this never means released,
   real-world speedup accepted, or all device/privacy tests complete.
4. Update this tracker and the evidence log immediately. Record exact remaining
   work before proceeding. If a check cannot run, keep that gate open explicitly.
5. Keep changes reviewable per stage. No per-step permission question is needed
   for authorized native work. Do not turn a conditional backend idea into a live
   API/database action.

## Status board

| Step | Problem | Status | Next action |
| --- | --- | --- | --- |
| 1 | Courts hidden behind weather/rain/splash | Complete locally; physical acceptance open | See evidence below; preserve workload in later stages |
| 2A | Offscreen/repeated Feed and Find Games reads | Complete locally for public flows; signed-in acceptance open | Preserve visibility ownership; step2B next |
| 2B | Duplicate account refresh and needless profile invalidation | Complete locally; signed-in/device acceptance open | Preserve photo freshness; step2C next |
| 2C | Slow notification Inbox and duplicate badge/list polling | Complete locally; physical/real-account acceptance open | Preserve verified ownership and uncertainty behavior; step3 next |
| 3 | Maps wait for serial pages and per-game detail reads | Complete locally for My Games detail scheduling; physical acceptance open | Preserve completeness/session guards; public reuse deferred; step4 measurement next |
| 4 | Repeated private photo/cover work | Complete locally; owner accepted | Preserve scoped sharing/session guards; broader device/live acceptance remains open |
| 5A | Delay after game/group actions | Complete locally; broader real-role/device acceptance open | Preserve action lifetime/session guards;5B next |
| 5B | Chat Sending delay and slow confirmed-message appearance | Complete locally; includes closed-chat notices | Preserve validated receipt, explicit retry and session guards |
| 5C | Group discussion loading | Complete locally; broader acceptance open | See current handoff for accessibility/device/live checks |
| 6 | Remaining backend/query costs | Four owner-authorized local steps complete; 215 backend/81 native checks, API typecheck and build pass | Installed UI, isolated Preview D1/provider/APNs and physical acceptance remain |
| Acceptance | Physical-device performance and signed-in correctness | Open | Establish safe signed-in/device fixtures; CPU/frame/energy measurements |

The order follows the existing plan; 2A–2C and 5A–5C make previously grouped
problems explicit. Complete one substep before starting the next. If evidence
justifies reordering, record why here first. Do not mark a source-reviewed idea
implemented.

## Step 1 — court-first readiness

**Status: Complete locally.**

**Plan:** Publish courts and reveal navigation as soon as valid cached court
results or a court response are ready. Load weather, alerts and rain independently;
retain structured cancellation and existing rain coverage/batches. Keep individual
loading/errors/retry; prevent old locations or canceled responses overwriting new
state. Preserve same-place cache expiry and international forecast rain.

**Implemented:** OpenCourtsStore now tracks court readiness and section loading,
publishes/caches successful court results immediately, guards post-await writes
with a generation reserved before country lookup, and reports supplemental errors
through the existing adaptive Retry banner. ContentView uses court readiness for
the splash/navigation; map/court-list, weather and rain placeholders use their
section flags. Clear old-location data on all place changes. Generic full refresh
still awaits all structured child loads. Production API transport and rain batching
are unchanged; injected data source/defaults support isolated loading checks.

**Validation completed:**

- Xcode final BuildProject: success,5.407s, no errors; log
  BuildProject-Log-20261130-145114.txt.
- Seven Swift Testing checks pass: early courts; supplemental failure/cache;
  older-location suppression; empty/error results; cache place/expiry boundaries;
  cancellation; international forecast rain without U.S. alert/radar calls.
  Run `zsh PerformanceTests/run.sh`; see its README for macOS harness limits.
- iPhone17e/iOS27.2 loopback fixtures:50courts visible during12-second weather
  and outstanding rain; exactly8requests and sequential batches12/12/12/12/2.
  Supplemental503 retains courts with Retry; light/dark screenshots checked.
  Zero courts and court503 reveal usable result/error UI without splash.
- Final edits after device captures only refine cached-empty-result wording and
  switch court-list/weather loading indicators to section flags; final native
  build passes. Full evidence/artifacts are in the analysis log's Stage1 entry.

**Remaining acceptance:** physical-device/Release readiness timing, frame/CPU/memory/
energy and on-device rapid-location/cancellation checks. Simulator captures prove
visibility during delayed dependencies, not a numeric real-world speedup. No
additional database write, schema change or release.

## Step 2A — load the visible community tab

**Status: Complete locally for the public discovery flow; signed-in acceptance open.**

**Plan:** Inspect PlayTogetherView and CommunityExploreView task identities,
selected-tab binding and account-driven tab changes. Give each public list a
clear visible lifecycle owner. Fetch on first visible entry or explicit refresh;
avoid fetching never-selected Feed/Find views merely because TabView constructs
them. Reuse an in-memory loaded list on quick tab return only with explicit
query/place/account freshness rules; preserve refresh and cursor reset semantics.

**Safeguards:** Account-driven navigation must still land on the intended tab.
Keep filters, pagination, access-dependent content and background invalidation.
Do not silently add a long TTL for public game availability.

**Checks to complete:** Repeat existing entry→Feed→Find→Courts→reopen fixture;
compare per-endpoint requests (baseline six total), selected content and errors.
Check selected-tab changes during sign-in, empty pages, pull-to-refresh and
light/dark layouts. Build and record counts/screenshots before completion.

**Implemented:** Resolve the initial account-driven tab choice
before enabling discovery tasks; pass explicit selected-tab visibility into each
CommunityExploreView. Gate list/groups loads on selection and active scene; include
selection/account/phase in task identity and invalidate pending work on deselection.
Keep fresh reads on tab return and reopen (no retained-result TTL in this step).
Preserve applied filters/cursors, refresh, errors and background/account clearing.
Validate the baseline navigation request counts with synthetic fixtures, plus
pagination/filter/error/light-dark checks. Native source only; no backend change.

**Validation completed:** Synthetic signed-out entry→Feed→Find→Courts→reopen
uses4discoveryGETs, down from6 (entryFind1, Feed1, Find1, reopenFind1). Two-page
Load more merges both cards with cursor preserved. Doubles sends format=doubles;
Reset sends format=any. A503 shows Try again and one successful retry. A6-second
Feed response after switching to Find does not replace Find or leave its spinner
active. Pull-to-refresh and foreground return each send one selected discoveryGET.
Light/dark screenshots show no new layout issue. Existing root court/weather/rain
refresh also runs on foreground while community is shown; unchanged, not counted
as discovery savings. City autocomplete/geocoding and signed-in/private flows
remain runtime acceptance gaps. Final source also cancels/gates debounced city/group
autocomplete by selection/scene; that refinement compiles in the final build; its runtime acceptance remains open.
No private cache or backend edits. Final BuildProject passed6.111s, no errors,
BuildProject-Log-20261130-145812.txt. The known-actor initial readiness shortcut
also compiles but requires signed-in runtime acceptance.

Artifacts: /private/tmp/opencourts-ios-baseline-20261130/server-stage2.py and
stage2-requests.jsonl. UI session Stage Two Selected Tab Verification, captures
14:54:45–14:57:21 in the common DeviceInteractionSynthesize artifact directory.
Root independently checked the navigation log counts. Session/server closed;
light appearance and original Any iOS Device destination restored.

**Remaining acceptance:** signed-in initial routing/account changes, private Feed
filters/groups, city autocomplete/geocoding, and physical-device timing. Keep these
open; four-versus-six is a request-count result for one synthetic navigation flow,
not a measured overall app speedup.

**Next:** Step2B account refresh coalescing; do not implement backend changes.

## Step 2B — coalesce account refresh

**Status: Complete locally; signed-in/device acceptance open.**

**Plan:** Inspect NativeAccount refresh callers. Share identical in-flight refresh
work only for the exact active session; retain generation checks and clear the
shared task on all completion paths. Keep profile/photo revision stable when
relevant server data has not changed. Preserve explicit profile/photo updates.

**Safeguards:** Never join different actors/tokens or reuse a locked/logged-out
session. One canceled consumer must not incorrectly cancel valid other consumers.
Preserve biometrics, session expiry and existing push registration fingerprinting.

**Checks to complete:** Controlled simultaneous same-session callers dispatch one
transport request; different session/logout/lock cases do not share results. Check
late success/error after account switch, retry after failure and actual changed
profile/photo invalidation. Signed-in runtime gap must be recorded if unavailable.

**Bounded implementation decision:** Share only simultaneous auth/me GETs after
session restoration/unlock, keyed by credential fingerprint plus a local session
epoch. Keep store generation checks and biometric/provider flow; do not cache
completed responses. Rotate epoch on lock/unlock, invalidation, credential exchange,
logout and profile mutations. One canceled waiter must not cancel other valid
waiters. Add deterministic synthetic Swift Testing checks for concurrency, cleanup,
failures, session changes and late responses. API transport/body fixtures remain
local, with no real credentials or Keychain experiments.

**Avatar finding:** auth/me contains no photo version. Equal profile fields do not
prove a remote photo is unchanged. Preserve fresh-read photo invalidation rather
than introduce stale avatars; defer finer invalidation to measured stage4 with an
explicit revision policy. This is a deliberate functionality safeguard.

**Validation completed (November 30, 15:41):** `zsh PerformanceTests/run-account.sh`
passes all 15 Swift Testing checks. Simultaneous API/store callers use one transport;
completed reads are not cached. Cancellation does not cancel a valid second waiter.
Failure permits retry. Credential changes, lock/unlock, invalidation, logout and
profile mutation reject obsolete responses; provider authorization suppresses old
store publication while allowing the explicit post-exchange refresh. Current 401
and nil-account results clear the session. Added a response-epoch check before
HTTP error handling: an obsolete 401 after same-token lock/unlock cannot clear the
restored session. Its regression passes. Photo freshness is deliberately preserved.
Final Xcode BuildProject succeeded (11.559s, no errors), log
BuildProject-Log-20261130-154114.txt. Native diff whitespace check passed.

**Remaining acceptance:** The macOS harness compiles production account models,
coalescer, API and store with inert Keychain/biometric/push fixtures, excluding UI
and iOS media decoding. It validates synthetic session logic, not actual Keychain,
biometrics, Apple/Google sign-in, push registration, signed-in navigation or physical
performance. No UI layout changes in 2B; prior light/dark captures do not validate
real signed-in flows. No backend/database changes or release; no numeric device
speedup claimed. Next bounded step is 2C.

## Step 2C — notification Inbox and badge

**Status: Complete locally for modified Inbox/badge flows; physical/real-account acceptance open.**

**Plan:** Inspect NativeNotifications, root/community summary tasks and Inbox
presentation lifecycle. Share identical in-flight games/notifications reads under
one account/session identity, and coordinate one visible polling owner. Let the
same confirmed response update list and badge. Initially avoid retained private
body caching; any snapshot reuse requires an explicit freshness/revocation policy.
Keep network errors distinct from an authoritative empty list.

**Safeguards:** Keep newest100 accessible notifications and APNs badge semantics,
account/lock/background clearing, destination reauthorization and chat unread
rules. Preserve sequential bulk-update read uncertainty handling. Do not invent
atomic read-all behavior or locally mark unread chat read. Backend Inbox category/
waitlist maintenance is unchanged in this native stage.

**Checks to complete:** Inbox entry concurrent with badge produces one shared
request; no overlapping hidden polling. Verify unread/list consistency, read-one,
partial bulk failure, expiry, removed game/group access, logout/account switch,
background/re-entry and errors. Use synthetic private fixtures; do not touch real
notifications. Build, light/dark checks and request counts required.

**Signed-in UI verification plan (owner requested):** Run actual Inbox views on
an iPhone simulator against a loopback fixture. Temporarily substitute an in-memory
synthetic credential at NativeKeychain read/save/clear only, gated by Debug simulator,
explicit fixture flag and loopback origin. Do not use actual Keychain, real accounts,
Production, push sends or live notification state. Preserve reusable fixture tools;
restore the exact production source afterward and build again. Check root/community
30-second polling ownership, hidden destination behavior, background/re-entry,
read-one/bulk uncertainty, GET failures/retry, revoked destinations, mixed history,
counts and light/dark screenshots. Record observed results and remaining gaps.

**Correctness follow-up plan:** Pin notification read-one/bulk mutations to their
starting session epoch and credential; check visibility, lock and cancellation
between sequential requests. Stop on partial/uncertain failure without replay.
Clear uncertain single-read rows just as bulk failure does, and show unavailable
unread count instead of a false zero. Test production batch orchestration with
synthetic transport, including actor/lock changes and malformed acknowledgements.

**Bounded implementation (November 30):** Reuse a typed in-flight read coordinator
for notification GETs under credential/session, lifecycle scope and notification
mutation revision. Reject old responses before auth-error side effects. Keep no
completed response cache. Visible Inbox pauses root/community badge loops and
updates badge from the same deduplicated response; hidden Inbox stops polling.
Preserve sequential read mutations and uncertainty messages. Rotate notification
revision around notification/chat read mutations so readback cannot join older GETs.
Synthetic transport/session tests and full build first; rendered light/dark and
signed-in lifecycle acceptance must be recorded separately.

**Implemented:** Account and notification reads use a typed session-read coalescer.
Notification keys include credential fingerprint, account session epoch, lifecycle
scope and notification mutation revision. No completed response cache or private
disk cache is introduced. Obsolete responses are rejected before a late401 can
invalidate a restored session. Read-one and chat-read POSTs rotate notification
revision before/after completion (including uncertain failure), forcing fresh
readback. The visible Inbox owns the 30-second refresh; root/community badge loops
pause while it is visible. Disappearance stops Inbox polling; a pushed destination
can resume the badge owner. The same deduplicated response supplies list and count.
Lifecycle clear rotates scope and restarts visible Inbox loading; error clear
preserves scope to retain the error/retry UI without an automatic retry loop.
Read-all remains sequential, stops on uncertainty and excludes chat. Destination
views still reauthorize access using their existing detail fetches.

**Checks completed:** 27/27 Swift Testing checks in `run-account.sh` pass (15 prior
account checks plus12 notification/summary checks, November30 15:48). Controlled
concurrent badge/Inbox callers dispatch exactly1 GET. A later completed-flow read
sends a fresh GET. Coverage includes cancellation isolation,503/retry, read-one and
chat-read mutation boundaries, same-token lock/unlock late401, actor switch,
logout, background scope change, visible owner suppression/release, unknown count
on failure and late-private-publication suppression. Five fixture entries with a
duplicate, a read entry and an archived entry yield4 unique rows and2 unread.
Tests use in-memory credential/biometric/push/badge fixtures, never real services.
A test initially delivered a401 to both identical URLRequests; corrected fixture
targeting to protocol-instance identity, then the final27 checks passed. This was
a fixture defect, not evidence of a product session regression.

**Final build/public regression:** Seven court-loading checks pass. Final native
BuildProject passed at15:49:22 (0.905s, no errors),
BuildProject-Log-20261130-154922.txt. Isolated loopback iPhone17e/iOS27.2 public
root/Find Games light-dark and signed-out My Games/account gating passed. These
public captures do not close signed-in Inbox gates. Session/server closed, light
appearance restored and original iPhone17e destination preserved.

**Correctness follow-up results (November30,15:54):** Read-one and bulk actions now
use the same tested production batch helper. It captures one credential/session
epoch for the operation, checks visibility/lock/cancellation between sequential
POSTs, stops on the first uncertain/invalid acknowledgement, and never replays.
Transport validates the pinned epoch before dispatch and before response side
effects. Rejected stale actions no longer rotate the notification revision and
invalidate a current read. UI prevents overlapping loading/mutation, clears
uncertain single-read rows (matching bulk failure), restores busy state on every
valid completion path, and displays unknown unread count instead of false zero.
35/35 account/notification tests pass, including8 new checks for explicit snapshot
order, partial503, malformed/negative ack, hidden Inbox, cancellation, same-token
lock/unlock, account change and stale-mutation interference. URLSession supplies
POST bodies as streams to URLProtocol; the fixture now captures that stream for
exact ID assertions. This fixes a test assertion assumption, not product transport.
Final follow-up build passed5.192s, zero errors, log
BuildProject-Log-20261130-155511.txt. Public simulator smoke passed with5fixture
requests and0notification requests; original destination/light appearance restored,
session/server closed. Signed-in UI gates below remain open; stage3 has not started.

**Signed-in synthetic runtime gates completed (November30,16:12):** Real app
views on iPhone17e/iOS27.2 used a loopback server with an in-memory credential
adapter at the Keychain boundary. No real account, Keychain credential, Production
request, push send or live notification mutation was used. Reusable tooling and
restoration instructions: [Inbox UI fixtures](PerformanceTests/InboxUIFixtures/README.md).

| Scenario | Observed result |
| --- | --- |
| Root polling | Entry15:59:46, one tick16:00:16 |
| Root→Inbox | Entry16:00:41, one tick16:01:13; no second root timer |
| Community polling | Entry16:05:20, one tick16:05:52 |
| Community→Inbox | Entry16:06:03, one tick16:06:34 |
| Hidden Inbox/settings | Badge owner resumes:16:07:09 and16:07:41; no overlapping Inbox loop |
| Background/foreground | Zero notification GETs16:04:20–16:05:06; one return GET16:05:07 |
| Read one | Confirmed POST then fresh GET; displayed unread4→3 |
| Bulk uncertainty | First POST200, second503; no chat/later IDs or mutation replay; partial-result error and unavailable count |
| Interrupted bulk | Back before5-second first ack; no subsequent POST; return fetch displays authoritative3 unread |
| Error/retry | GET503 clears rows/disables bulk; inline Refresh inbox recovers |
| Access removal | Valid UUID game and group detail GET403 display current error without stale content |
| History/expiry | Archived cancellation and expired invitation appear in History, excluded from active/unread |
| Appearance | Light/dark normal/error states verified; singular confirmation wording corrected |

Some viewed snapshots appeared to omit header glyphs. Independent simulator PNGs
and raw decoded pixel checks confirmed they are present: Settings/Active regions
are byte-for-byte identical in normal/error captures. This is an image viewing/
resizing artifact, not a missing-content app defect. Evidence and paths are in the
analysis log; do not "fix" product layout to compensate for the viewer.

**Restoration/final build:** Temporary NativeAccount adapter removed; source restored
to SHA256 `3f402af989696822125be7565c2fc581b0466aafade2d33df3082b02646d6adf`.
Root independently verified hash, absence of fixture hook and no pending harness
state. Final normal BuildProject passed5.846s, zero errors,
BuildProject-Log-20261130-161212.txt. Session/server closed; original destination
and light appearance restored. Only product change in this verification is the
singular partial-result wording. No commit/push/upload/release or backend change.

**Remaining broader acceptance:** Physical-device timing/CPU/frame/memory/energy,
actual credentials/biometrics/providers and APNs icon delivery remain open. Actual
chat read-on-open UI and lock/cancel-mid-batch UI were not retested here (the35
synthetic account/notification checks cover cancellation, session boundaries and
chat-read invalidation). Settings navigation/owner handoff was checked; preference
editing was outside scope and the fixture deliberately fails push/preferences
fetches. These are not claimed as runtime achievements. Stage3 may now begin as a
separate bounded native step; no backend implementation is authorized.

## Step 3 — map loading

**Status: Complete locally for bounded My Games detail scheduling; physical/real-account acceptance open.**

**Plan:** Inspect NativeGamesMap and native schedule/list DTOs. Reuse a compatible
validated public page only with exact query/place/session and completeness rules.
For My Games, first establish small/large signed-in P-page plus N-detail baseline;
then consider a maximum of two independent detail requests in flight. Keep cursor
pages and final completion explicit rather than showing partial results as final.

**Safeguards:** Upcoming/Requests/Waitlisted retain their own scope, not Feed's
future-only filter. Preserve later-page errors, repeated-cursor guard, authority
checks and all expected marker IDs. Do not fabricate missing DTO fields or use
stale availability to authorize an action.

**Checks to complete:** Same IDs/statuses before/after for each scope, two-page
reopen counts, later-page503/retry, repeated cursor, canceled navigation and actor
switch. Record P+N request count and concurrency; no unbounded parallel fan-out.
API map-ready summaries remain a separate stage6 proposal.

**Bounded plan:** Measure the existing serial My Games path with small and large
synthetic schedules, recording P schedule pages + N unique details, peak concurrency,
IDs/statuses and request-chain duration separately from UI readiness. If confirmed,
load at most2 details concurrently within each page, retain page order and complete
all-page/error behavior, pin authenticated reads to one session, and test cancellation,
duplicates/cursor guards/later failures. Public page caching is deferred unless
exact compatible snapshot/freshness ownership can be proven without new TTLs.
No API contract, backend or database change. Fixture gains are not device speedups.

**Baseline/implementation decision:** Isolated signed-in simulator baseline with
100ms/page and400ms/detail: Upcoming P1+N2 peak1=0.920s server chain; Requests
P2+N6 peak1=2.662s; Waitlisted P2+N6 peak1=2.670s. Source loads every detail
serially. Proceed with a structured two-detail limit per page, same request count,
order/IDs/statuses and final all-page result. Pages stay serial. No public result
cache, no new TTL. On failure at most one already-started sibling read can remain
in flight until cancellation; successful completed flows retain P+N.

**Implemented/validated:** Structured child tasks fetch at most2 independent details
per schedule page. Keep serial cursor pages, first-seen ID deduplication, original
schedule order, statuses and complete-snapshot publication. Reject mismatched detail
IDs and repeated cursors. Pin every My Games schedule/detail request to the starting
session epoch/fingerprint; clear map data on disappearance/lock and suppress late
results/errors. No new cache lifetime or public first-page reuse.

| Identical synthetic map flow | Before server chain | After server chain | Requests unchanged | Peak details after |
| --- | --- | --- | --- | --- |
| Upcoming2 | 0.920s | 0.513s | P1+N2 | 2 |
| Requests6 | 2.662s | 1.835s | P2+N6 | 2 |
| Waitlisted6 | 2.670s | 1.846s | P2+N6 | 2 |

These are single controlled fixture chains (100ms/page,400ms/detail), not UI-render
timing, statistical medians or physical speedups. Same UUID001–006, markers and
Organizing/Awaiting approval/Place offered cards verified. Public Find still
follows all pages and errors on later failure; no discovery cache was introduced.

**Checks completed:**47/47 Swift Testing checks pass (35prior +10map loader +2map
session-transport regressions). Verify order/dedup/empty pages, bound2, cancellation,
view invalidation, wrong ID, later failures, repeated cursor, past-game/scope/status
preservation, stale map401 after actor switch and same-token lock/unlock before
detail dispatch. Simulator private page2fail P2+N3 shows error/no partial markers;
retry P2+N6 restores6; repeated cursor P2+N6 fails closed. Detail403 dispatches
onlyP1+N2 and no later page. Dismiss during3-second details sends onlyP1+N2;
reopen with a changed2-game fixture shows only2 fresh markers. Light/dark cards
and public Find503/retry passed. Root independently summarized the raw request log.

**Restoration/final build:** Temporary credential adapter removed, NativeAccount
restored to SHA256 `799cec782d9f3b8a4f5c98afabfb38d895adcff789aef00f9c7eb2fc67facb3e`,
verified by root. Final normal BuildProject passed5.675s, zero errors,
BuildProject-Log-20261130-162345.txt. Fixture server/session closed, original
simulator destination/light restored. No API contract, schema/data migration,
backend, commit/push or release. Fixtures: PerformanceTests/MapsUIFixtures.

**Remaining broader acceptance:** Physical Release timing, CPU/frame/memory/energy,
real sign-in/biometrics/account-switch UI and large real schedules remain unmeasured.
Synthetic tests cover account/lock boundaries, not actual credential-provider flows.
Public first-page reuse is deferred because there is no exact snapshot/freshness
ownership contract; do not add a TTL as an unreviewed shortcut. Next: stage4 measure
photo/cover downloads and preparation before deciding whether to implement.

## Step 4 — photos and covers

**Status: Complete locally; owner accepted. See final Stage4 checkpoints and owner acceptance below; broader device/live acceptance remains open.**

**Plan:** Inspect NativeProfilePhoto/NativeGroupCover and profile revision changes.
Measure identical downloads on repeated navigation and image decode/resize work.
Coalesce only identical authorized in-flight image requests; prepare a correctly
sized decoded image once where measured. Avoid unrelated styling changes.

**Safeguards:** Keys include actor/session, target, revision and access context.
Preserve block/sharing/member revocation, redirect validation, scene clearing and
explicit photo changes. No private disk cache or indefinite private-image reuse.

**Checks to complete:** Download counts/bytes, correct image after edits, removed
access/logout/lock, navigation cancellation and memory behavior. Verify both
appearances and row identity. If CPU evidence is unavailable, record it; do not
claim decoder or formatter work is the measured dominant cost.


**November 30 cover preparation evidence:** A synthetic UIKit snippet using a
1200-point renderer at the simulator's default scale (3600-pixel width) measured
200 `UIImage(data:)` constructions at 0.031461 s versus 0.000018 s for 200 reads of
one retained image (equal width checksums). This isolates object construction;
it is not a SwiftUI invalidation count, full decode timing, hitch profile or app
speedup. Source inspection found this construction directly in
`NativeCoverArtwork.body`.

The artwork now prepares the existing bounded thumbnail once per source using
UIKit's asynchronous `byPreparingForDisplay()`, retaining it only in view state.
Source changes cancel the prior task, canceled results cannot assign, source
matching prevents old-image display, and disappearance clears the references.
Network transport, uploads, authorization and private photos are unchanged.
A second runtime snippet with an explicit scale-1 fixture preserved 1200×600
size/upright orientation; malformed bytes were rejected and a weak-reference
check confirmed release after dropping the prepared image owner. No claim of
whole-app memory stability follows from that isolated check.

Native build passed (15.946 s, zero errors), log
`BuildProject-Log-20261130-162906.txt`. Public-cover simulator UI acceptance passed; see the acceptance addendum below.
Private media still needs measured overlap/counts before coalescing; auth/me has
no image version, so account-driven freshness invalidation remains necessary.
Physical CPU/hitch/peak-memory and real edit/revocation acceptance remain open.

## Step 5A — game/group action responsiveness

**Status: Complete locally.**

**Plan:** Inspect NativeGameParticipation and group membership/request actions.
Measure tap→pending feedback, POST acknowledgement and post-action safe-control
readiness separately. Add immediate row-level pending feedback; publish success
only after confirmed response. Review safe overlap of independent reads after
initial authority validation, preserving final permission revalidation.

**Safeguards:** Keep capacity, organizer/role/membership, requestUpdatedAt/version,
guest/waitlist and uncertain-write rules. No optimistic approval, permission grant
or automatic mutation replay. A richer mutation result is stage6 API work.

**Checks to complete:** Approve/reject, role change, join/leave, capacity race,
permission removal mid-action, network uncertainty and duplicate-tap prevention.
Legacy games/groups backend test fixtures are stale (see CheckA); do not report
the full suite green or treat fixture failures as Production regressions. Native
runtime fixtures and focused meaningful checks are required before completion.

## Step 5B — chat send responsiveness

**Status: Complete locally; synthetic correctness/appearance gates pass.**

**Plan:** Inspect NativeGameChat send/load and existing stable clientId attempts.
Measure preflight, POST/ack and history readback separately. Evaluate existing
state=1 as lightweight preflight (contract/model probes already passed), retaining
all access/room/canSend validation. Show a sender-only in-memory pending row,
confirm Sent only on valid acknowledgement, then reconcile history without an
unnecessary composer block. Preserve draft/rejection editing and explicit retry.

**Safeguards:** Moderation remains mandatory and server-side. Reuse clientId for
uncertain retries; no automatic/offline replay, false recipient-delivery state,
private disk queue or cross-room/account pending rows. Clear private data on access
loss. Server provider timeouts and moderation persistence are not frontend fixes.

**Checks to complete:** Slow moderation, fallback, rejected content, timed-out ack
with deduplicated retry, missing/malformed ack, history failure, removed access,
room/account switch and rapid taps. Baseline59 backend tests/five synthetic probes/
eight model checks passed; repeat relevant checks for the changed contract and add
native pending-state verification. Record sending versus message-visibility timing.

## Step 5C — group discussion loading

**Status: Complete locally; synthetic pagination, lifecycle and appearance gates pass. Broader accessibility/device/live acceptance remains open.**

**Plan:** Review `NativeGroupDiscussions.swift`, group-detail entry in
`NativeCommunityLists.swift` and related discussion destinations. Measure
open group→discussion→first visible posts, request counts/bytes, pagination,
pull-to-refresh, back/reopen and foreground return. Separate membership/access
validation, unread-announcement reads, discussion history and image preparation
from rendering. Check whether offscreen work, duplicate identical reads or serial
independent reads explain the delay before choosing a bounded native fix.
Include opening a post/replies where supported; distinguish loading from sending.

**Safeguards:** Preserve current membership/role, archive/block/moderation and
content-access checks, cursor order/completeness, stable post identity and unread
semantics. Cancel/discard late responses on group/account/scene changes; clear
private content on access loss/logout/lock. Do not introduce private disk caches,
optimistic permission grants or automatic write retries. Backend changes remain
separate proposals under step6.

**Checks before completion:** Controlled before/after first-content timings and
request counts; small/large/empty discussions; pagination without duplicates or
missing posts; error/retry; rapid group switching and dismissal; access revoked
mid-load; foreground return; light/dark and scrolling. Record physical CPU/frame
and memory gaps explicitly. This is a new planned item, not completed testing.

## Step 6 — conditional backend proposals

**Status: Implemented locally and deployed to Preview; authenticated acceptance pending.**

**Plan if native fixes leave a measured bottleneck:** Document category/query
phase timings and query-plan evidence for Inbox/waitlist maintenance; evaluate a
map-ready schedule projection, lightweight unread contract or bounded bulk-read
acknowledgement. Assess moderation-provider latency separately. Estimate database
read/write/provider impact and privacy correctness before proposing implementation.

**Boundaries:** Do not remove waitlist business maintenance or replace accessible
newest100 badge semantics with a raw COUNT. Do not blindly parallelize D1 work.
Any API/native contract, schema/data migration and remote Preview/Production
release has its own documented review/authorization, checks and recovery plan.
No migration is assumed necessary or approved.

## Next-agent handoff

Read [IOS_PERFORMANCE_CURRENT_HANDOFF.md](IOS_PERFORMANCE_CURRENT_HANDOFF.md). Stages 1–5C are complete locally for their implemented scope, including closed-chat notices and compact replies. The latest Xcode build passed December 1; previously recorded focused suites and unsigned optimized Release build are summarized in the handoff. Remaining work includes maximum accessibility text, spoken VoiceOver, the unclassified font-change/process-exit observation, real-account/privacy/provider acceptance and physical Release profiling. Stage 6 backend implementation is deployed to Production Worker version `ca83b2f3-02a1-407c-a382-bf9894984683`; authenticated Preview acceptance and live/provider/device acceptance remain. Verify the cleanup record before assuming simulator preferences are restored.

## Owner acceptance and next step — November 30

Owner reports the app is much better and explicitly asks to cross Stage4 off and
move on. Stage4 is complete locally and owner-accepted for the implemented scope.
The documented physical profiling, real media processing/replacement, live
sharing/block/member revocation and actual biometric/account-switch checks remain
open in broader acceptance; this acceptance does not claim those measurements.

Stage5A is now in progress: measure action→pending feedback, mutation ack and
authoritative readback separately using synthetic simulator fixtures. Inspect
game participation and group membership decisions, preserve initial/final
authority checks, request versions, capacity/waitlist and uncertain-write rules.
Choose a bounded native change from the measurements, verify it and update these
documents. No automatic retries, backend/database changes or release authorized.

### Stage5A bounded group-request change — in progress

Baseline with20 synthetic requests,5s POST and150ms reads: selected row disabled
by the first capture (~0.7s from confirmation tool start), but no local progress
indicator; footer was offscreen. Duplicate tap sent no second POST. POST5.0069s,
ack→three serial authority/queue/authority reads0.4979s; total5.5048s. Exactly
1POST+3GET,2857 response bytes and48-byte decision body. Tool capture timing is
not exact tap-to-frame latency. Applicant disappeared only after readback.

Implement row-local Approving/Rejecting progress and distinguish membership
checking during readback; keep1POST+3GET and both authority checks. Pin the full
chain to session epoch/fingerprint, check generation after each await and track
operation identity so obsolete completion cannot modify a reopened screen.
Require valid `{ok:true}` acknowledgement; uncertain errors refresh without
replaying writes. Game paths remain under review; no backend concurrency change.

### Stage5A group candidate checkpoint

Selected-row Approving/Rejecting progress is visible while all action buttons
remain disabled. Candidate approve:1POST+3GET,2857response bytes/48request bytes,
5.0058s POST+.4933s readback. Reject:1POST+3GET,2759response bytes/48request bytes,
5.0069s POST+.4809s readback. Root independently inspected raw candidate log.
This improves visible pending feedback, not network/mutation completion latency.
Normal build before UI pass passed5.432s with zero errors; file diagnostics clean
after the final nil-session recovery refinement. Final fixture-restoration build
and uncertainty/revocation/navigation checks remain pending.

### Stage5A game baseline and bounded plan

Two synthetic management approvals: preflightGET→POST→seven serial readbackGETs,
6.3125/6.2780s total. Preflight~.153s, POST~5.008s, readback1.1472/1.1157s;
1591 response bytes and29-byte POST body. Selected row has disabled options but
no local progress; generic Updating is above disclosures. Excludes an interleaved
Inbox poll. Raw evidence and game-baseline-summary.json remain in
`/private/tmp/opencourts-actions-ui/`.

Add route-specific pending progress to acted-on player/guest rows, operation
identity and session-pinned preflight/POST/readback. Require validok acknowledgement
and successful current readback before returning ready/success to callers. Preserve
all reads, order, initial/final authority, capacity handling, role-dependent
visibility and uncertain-write recovery. Keep reads serial: participation and
waitlist endpoints may run group waitlist maintenance; no safe consistent snapshot
or backend concurrency guarantee was established by these fixtures.

### Stage5A group-request verification passed; game candidate under test

Group approve/reject preserve exact1POST+3GET shape,48-byte bodies including
requestUpdatedAt and2857/2759 response bytes in matched fixtures. First capture
(<1s tool interval) exposes selected-row progress; stable screenshots confirm
rendered spinner/text and disabled actions. Baseline footer was offscreen.
No network latency reduction is claimed: ~5s POST+.5s validation is unchanged.

Synthetic UI gates pass: duplicate taps; malformed{} and negativeok ack (error +
fresh readback, no false success/replay); authority revoked after write (names/
actions clear); queue503 + explicit refresh; dismiss/reopen during5s write (no
stale pending/success); light/dark appearance. Baseline raw log retained separately
at`/private/tmp/opencourts-actions-ui/baseline-requests.jsonl`; candidate log and
summaries in the same directory. Actual provider/session/device acceptance remains
separate. No new unit tests mirror row presentation; existing57 focused checks
cover the generic pinned transport, while these simulator cases exercise the
changed UI/control flow.

Game candidate now adds row-local player/guest pending progress and session-pinned
preflight/write/readback, validatesok acknowledgement and returns safe readiness
only after successful current readback. Serial read count/order and capacity-error
behavior are preserved. Normal BuildProject passes7.436s with zero errors,
`BuildProject-Log-20261130-191049.txt`; game file diagnostics zero. Candidate game
UI gates and final source-restoration checks are in progress.

Stage5A game uncertainty regression found during verification: negativeok guest
acknowledgement correctly causes readback and no automatic replay, but the stable
full-top view loses its error message. Leave-sheet malformed/negative ack and
successful-ack/readback503 cases retain the sheet/error correctly. Do not mark
Stage5A complete yet. Temporary Debug-only lifecycle probes (no actor/body/token
values) are being used to identify the guest-specific loss; remove all probes
before final normal build.

Stage5A uncertainty cause confirmed by temporary lifecycle probes: rebuilding
Section rows during readback fires disappear/task-restart; taskclear then erases
the pending operation/error and starts another participation load. No actual
navigation/background occurred. Probes removed. Bounded fix moves initial-load
ownership/cancellation to a screen-owned lifetime token; repeated Section tasks
for the same context do not clear active/completed action state. The actual
detail screen invalidates the owner on navigation, scene/account changes, access
loss or explicit reload. Leave-sheet handoff captures the current lifetime before
its still-required preflight. Verify lost-error repro, cold entry, genuine
navigation/background cancellation and leave-sheet success/failure before closure.

### Stage5A lifetime fix — focused verification

The disappearing guest error was caused by a List Section appearance restart
clearing the active operation during readback. Temporary probes are removed.
Initial participation loading now belongs to the detail screen's lifetime;
transient Section rebuilds retain action feedback, while screen/account/scene
changes invalidate the context and cancel owned loading. Session-pinned transport
and operation identities reject obsolete responses. Three production-lifetime
checks cover active cancellation, replacement and cancellation before task start.
The focused harness passes **60/60** in
`/private/tmp/opencourts-stage5a-final-checks.log`.

Simulator retest confirms the guest negative/malformed acknowledgement error
survives settled readback, with exactly one preflight, one POST and seven reads;
no write replay or duplicate lifecycle load. Final genuine navigation/foreground
and leave-sheet handoff checks are still running. Do not interpret this checkpoint
as physical-device performance or broader real-role/capacity acceptance.

### Stage5A final action comparison and navigation checks

Matched game fixture: baseline6.3125/6.2780s versus candidate6.3086s;
candidate preflight0.1558s, POST5.0069s, readback1.1430s. Both use one
preflight GET, one POST and seven serial readback GETs,1591response bytes and
29POST-body bytes. Differences are fixture noise; the improvement is visible
pending feedback and safer completion. Reads remain serial because participation
and waitlist reads can perform waitlist maintenance. No network/backend speedup
is claimed.

Latest simulator checks pass: cold participation entry, row-local pending,
duplicate taps, guest capacity409, permission loss before dispatch (zero POST),
negative/malformed guest acknowledgement with retained error, and leave-sheet
success versus failed-readback readiness. Back during a five-second POST allows
the dispatched write to finish but sends zero obsolete follow-up reads. Light/dark
pending presentation is clean. Full foreground return is awaiting a narrow retest:
a system StoreKit rating prompt obscured the first capture; it was not an app
failure and no rating/review was submitted.

Fixture adapter restored to NativeAccount SHA256
`f205bcbc069265a75249e269bc705caa90b3379910828aaa2dc53e3ab15ba644`;
no adapter/probe hooks remain. Normal Xcode build passes6.412s,zero errors,
`BuildProject-Log-20261130-192924.txt`. A final foreground fixture run will
restore the same source again. Final matched summary:
`/private/tmp/opencourts-actions-ui/final-game-candidate-summary.json`.
Broader real-account role/join/leave/waitlist/capacity races and physical-device
CPU/frame/memory acceptance remain open; synthetic responses do not prove those
backend rules. Group role/member-management screens were not changed.


### Stage5A closure — November30,20:42

Narrow simulator foreground retest passed on iPhone17: same app process before/after Home; returning clears and reloads current authorized participation, no rating prompt. Request window1796089293.159–1796089294.500: detail2, participation2 (initial/final), participants/requests/waitlist/guests1 each and expected chat403. No POST or duplicate load chain. Capture `Finish Native Performance Checklist-20_41_42_097`. All60 focused Swift Testing checks pass again. Interrupted prior fixture adapter was found active; its exact saved patched hash verified before reuse and restoration. Normal NativeAccount restored exactly to `f205bcbc069265a75249e269bc705caa90b3379910828aaa2dc53e3ab15ba644`. Normal BuildProject passes5.870s,zero errors, `BuildProject-Log-20261130-204207.txt`. Stage5A complete locally; retain broader real-role/capacity/provider and physical-performance acceptance gaps. Next5B baseline and state-only preflight/pending presentation review. No remote changes or release.


### Stage5B measured-change plan — November30

Inspecting existing contract confirms `state=1` preserves current viewer/room/expiry/canSend authorization while omitting message/audience queries. Existing59 chat backend tests pass locally. Capture actual baseline preflight→POST→history with loopback delay before source edits. Candidate scope: create stable attempt immediately from current room/draft; sender-only Sending row; use state-only preflight with complete current authority validation and pinned account session; show Sent only on validated ack, then replace receipt with authoritative history without duplicate rows. Preserve moderation422 editing, stable explicit uncertain retries, no automatic replay and no optimistic access/read-cursor changes. Pin chat history/preference chains too, stopping obsolete follow-up dispatch. Meaningful orchestration/model checks and delayed simulator error/retry/lifecycle checks required.

Instruments discovery retried (`xcrun xctrace help` succeeds; `list templates` fails Cocoa513/POSIX1 creating InstrumentsCLI/path_manager in cache). Same result with requested escalated command. No CPU/frame/memory/energy trace recorded; retain physical acceptance gap.


### Stage5B candidate — November30,20:48

Baseline simulator empty-history send: full preflight0.405356s/380bytes, POST5.002453s/56response bytes/87body bytes, history3.005612s/614bytes, chain8.450618s. Sending footer persists through history. Candidate uses state=1, immediate sender-only Sending row and validated acknowledgement receipt before authoritative history. NativeChatSendFlow isolates preflight→POST with current room/viewer/expiry/canSend validation, stable immutable retry body/clientId, lifecycle checks and ack validation. Chat reads/preferences/writes pin session epoch/fingerprint. Old operation completion cannot clear a newer send state. No automatic replay, retained private cache or backend changes.

Candidate normal compiler diagnostics zero; BuildProject8.914s/zero errors before UI. Harness initially lacked accessChanged in its inert CommunityError fixture; corrected test fixture.68/68 Swift Testing checks pass (60prior+8chat tests, including6preflight parameter cases), `/private/tmp/opencourts-stage5b-checks.log`. Existing59chat backend tests pass. Candidate simulator shows immediate inlineSending20:47:47 and Sent20:47:57 before history20:47:58; rapid doubletap dispatches1POST. Candidate retained-history statepreflight294bytes versus prior full614bytes; baseline history differs, so no total-byte/latency comparison yet. Fault/appearance/lifecycle gates still in progress.

Stage5B follow-up: simulator rejection/uncertain/malformed/history-failure checks pass so far. A lost-ack503 and explicit201retry use identicalclientId/body and yield one saved message; no autoreplay. Validack+history503 clears private history/receipt and offers refresh, without a send retry (ack confirmed save). Bounded refinement now drops a newly-created attempt on preflight failure before any POST, while preserving prior uncertain attempts. Immediate pending row no longer shows an unrelated empty-history placeholder. Final installed verification and restoration build pending.


### Owner steering — closed chat end notices, November30

Owner requests an end-of-conversation message when chat is disabled by game cancellation or the24-hour reply window. Implemented native footer using the lifecycle-message style, after retained history. Chat response has no cancellation reason; when available/nonexpired chat explicitly reports canSendfalse, a session-pinned game detail GET confirms cancellation. Cancelled status has priority; nonsseries closesAt elapsed gives the24-hour wording; otherwise show generic read-only wording (e.g. missing display name must not imply cancellation). No added game request for sendable chat. Footer is derived presentation, not a synthetic persisted/delivered message or read-cursor event. Refresh replaces rather than appends footer; clear on lifecycle/error. Empty closed chats omit the invitation to start messaging.

69/69focused checks pass, including cancellation/deadline/read-only/series/expired/unavailable notice cases. Finalinstalled simulator closure/appearance and no-write-on-preflight checks are in progress. No API/backend/schema or release changes.

Closure verification caught a stale preflight-error footer after authoritative read-only refresh; candidate now clears that error when no uncertain attempt remains. Game-status lookup failure falls back to a deadline/generic notice rather than clearing independently authorized history; session/cancellation still rechecked. Final simulator/build verification pending.

### Closed-chat verification checkpoint — November30,20:57

Final preflightread-only blocks write (state1GET,zeroPOST) and leaves no uncertain retry. Cancellation and24-hour notices render at the end in light/dark, no composer. Sendable refresh removes notice. A stale preflight footer was reproduced and fixed by treating a never-dispatched send as the main load error only; authoritative refresh replaces it. Newly installed final check pending. Authorized history now publishes before optional5-second game-status lookup; lookup denial/failure cannot itself remove independently authorized chat history, but invalid session/cancelled lifecycle cannot publish. Active chats do not gain a game-status request. Native-only scope preserved.


### Stage5B complete locally — November30,20:59

Finalcandidate:69/69focused Swift Testing checks pass and59/59existing backendchat tests pass. Simulator pendingSending→validatedSent→authoritativehistory works; rapidtap1POST;422retainseditabletext; lost503ack+explicitretry keepidenticalclientId/body andone savedmessage; malformedack neverconfirms; history503 clears privatecontent without resend;403 clears andexplicitrefresh recovers. Close during15sPOST and Home during15sPOST each allow only alreadydispatchedwrite andzeroobsoleteackfollowupGET; foreground conservative explicitretry uses sameid. No automaticwrites.

Closure24-hour/cancelled notices rendercorrectly light/dark, cancellationpriority confirmed, activechat removesnotice. Finalpreflightread-only scenario20:58:26blocksPOSTwith onlymainerror/noattempt;20:58:38freshclosednotice hasnoredfooter;20:58:46activechat restorescomposer withoutstalenotice/error. Genericreadonlydoesnotinventcancellation; seriesdeadlineisnot24-hourrule. These are native displaynotices, no persistedservermessage.

Normal NativeAccount restoredexactly SHA256f205bcbc069265a75249e269bc705caa90b3379910828aaa2dc53e3ab15ba644; BuildProject5.546s/zeroerrors, BuildProject-Log-20261130-205925.txt. Fixtureadapterreapplied onlyfor nextStage5C UI baseline.69testlog `/private/tmp/opencourts-stage5b-checks-final.log`; conversationrawlog `/private/tmp/opencourts-conversations-ui/requests.jsonl`. Match claim limitedtopreflightpayload/noaddedrequests forsendablechat; moderationlatencyunchanged. Broaderliveprovider/account/device acceptance remainsopen. Stage5C startsbaseline now. No remotechange/commit/push/release.


### Stage 5C baseline and bounded plan — November 30, 21:00

The unchanged simulator discussion list fetches its first 20 posts (6,958 JSON bytes, 0.405407 seconds) plus final group authority (465 bytes); only four visible/prefetched avatar reads start. Opening a thread fetches 50 replies (16,806 JSON bytes, 0.404654 seconds) plus group authority, but starts 51 avatar reads for 50 unique authors before any scroll. The screenshot shows only replies 6/7. Author 25 is requested twice for the header and its reply; other-player reads deliberately remain independent. These are synthetic 404 avatar reads, not downloaded-image/CPU measurements.

Proceed with one stable List row per reply instead of nesting all replies inside one VStack. Preserve reply actions, order, spacing, pagination and text scaling. Keep full fresh retained-page rebuilds and final membership validation; do not append cached private bodies. Add a tested discussion loader that checks screen generation/cancellation after every await and pins page/membership reads to the starting session. Pause hidden screens and suppress stale follow-up requests on navigation, group/account/scene changes. Compare initial avatar request counts and completed page IDs before claiming any reduction. No change to write paths, unread announcements, access rules or server contracts.


### Stage 5C candidate checkpoint — November 30, 21:04

Initial thread entry now starts 5 avatar GETs (header plus replies 6–9), compared with 51 before scrolling in the baseline: 46 fewer requests, or 90.2% fewer in this exact initial window. These are synthetic 404 avatar responses; no image decoding, physical CPU or whole-navigation savings are implied. The same first 50 replies remain 16,806 JSON bytes, 0.405629 seconds versus baseline 0.404654 seconds. No history-response latency improvement is claimed.

Owner also requested compact reply spacing. Options move into the author header, reply padding/spacing are reduced, and reply avatars are 32 points. Like/menu controls retain 44-point tap targets; three reply headers fit in the captured viewport versus two before, with no overlap or clipped content. Reply rows keep stable post IDs and individually participate in List visibility.

The production discussion loader preserves fresh retained-page reconstruction, order, duplicate/cursor checks, final membership validation and latest-post revalidation after multi-page replies. It checks cancellation/current screen after every await. Page and membership requests pin the starting session; the parent group detail/unread reads now use the same session guard without changing count or unread semantics. New visibility ownership stops hidden polling/manual follow-ups.78/78 focused Swift Testing checks pass (69 prior plus 9 discussion loader tests), including order, current post lock, invalid cursor/duplicates, cancellation, membership loss and later-page failure. Log: `/private/tmp/opencourts-stage5c-checks.log`.

Candidate pagination shows replies 1–55 in ascending order and keeps the original older-page/latest-post request shape. History503 clears private content and explicit refresh recovers. Permission/lifecycle/appearance checks remain in progress before final source restoration and build.


### December 1 cleanup confirmed

Simulator Larger Accessibility Sizes restored OFF, standard text size 50%, light appearance, Home. Exact hierarchy confirmations: 07:41:54/07:42:01, Home 07:42:17. Owned loopback fixture stopped and sessions closed. Normal NativeAccount hash remains f205bcbc069265a75249e269bc705caa90b3379910828aaa2dc53e3ab15ba644; no adapter state remains. Continue with the open acceptance tests in IOS_PERFORMANCE_CURRENT_HANDOFF.md, not a new implementation stage or release.
