# iOS performance findings and improvement plan

Latest December 1 status: the owner authorized fixes after investigation. All four
local steps are complete; see [implementation evidence](IOS_BACKEND_PERFORMANCE_IMPLEMENTATION.md)
for cost reductions, compatibility, 215 backend/81 native passing checks and the
remaining installed/Preview/provider/physical tests. Original proposal/baseline
statements below are historical. No deployment or remote migration occurred.

December 1 follow-up: [backend investigation](IOS_BACKEND_PERFORMANCE_INVESTIGATION.md)
supersedes earlier source-only uncertainty about waitlist statement cost. The
production Inbox helper executes 314 SQL statements (300 no-op writes) for 100
unrelated group waitlists and no actor entries in the synthetic fixture. Three
local research tests pass. Map-ready projection, lighter badge projection and
moderation timing proposals have separate evidence/validation requirements in
that document. No backend implementation or live latency measurement occurred.

Current restart and remaining tests: [current handoff](IOS_PERFORMANCE_CURRENT_HANDOFF.md).

Current restart and remaining tests: [current handoff](IOS_PERFORMANCE_CURRENT_HANDOFF.md).

Current step-by-step plans and status: [implementation tracker](IOS_PERFORMANCE_IMPLEMENTATION_TRACKER.md).

November 30, 2026. Analysis of native source revision
`50cd802fc5c52be3ceb140ae85e09b9ca7e518a9`.

**Stages 1, 2A, 2B, 2C, 3 and 4 implemented locally; Stage4 owner accepted. Stages5A,5B and5C are complete locally; broader acceptance remains open.** Detailed
step-by-step evidence and open measurement gaps are in the
[performance analysis log](IOS_PERFORMANCE_ANALYSIS_HANDOFF.md). Native source changed;
API, database, release configuration and store releases remain unchanged.

## Main conclusion

The strongest evidenced problem is how loading is sequenced. The initial splash
waits for weather, alerts and every rain-assessment batch, although court data is
already available. Maps reload pages and, for My Games, add serial game-detail
requests. Several refresh and media paths can repeat work. These findings support
targeted changes rather than an app rewrite.

The initial recommendation was **court-first loading**, preserving weather/rain/alerts and their
loading, stale-data, error and retry behavior. Keep existing rain concurrency and
coverage. This can improve time to useful content without increasing API/database
work. It does not make the weather provider itself respond faster.

## What was measured

The current unmodified Debug app built successfully and ran on an iPhone 17e
simulator, iOS 27.2, against a loopback fixture server with 200 ms artificial
response delay and no-store responses. Screenshot mocking was disabled. There
were three samples per case. Each span runs from the first relevant server
request receipt to the last response completion, **not process launch to visible
or interactive UI**. Relaunches reused the same app container; this is not a
clean-install/cold-cache benchmark.

| Local synthetic scenario | Request pattern | Median span | Range |
| --- | --- | --- | --- |
| 0 courts | Three overlapping GETs | 0.215 s | 0.211–0.223 s |
| 12 courts | Initial GETs, then one rain batch | 0.587 s | 0.466–0.592 s |
| 50 courts | Initial GETs, then five serial rain batches | 1.707 s | 1.456–1.751 s |
| Two-page public games map | Two sequential GETs on each opening | 0.410 s | 0.407–0.419 s |

At 50 courts the initial trio finished in 0.223–0.241 seconds. The remaining
request-chain duration was 1.214–1.528 seconds. Source confirms the splash waits
for that completion; actual splash-removal timestamps were not recorded. These
numbers demonstrate a dependency cost under controlled conditions, not a promised
real-device speedup. Three samples are insufficient for meaningful p95 claims.

The simulator also showed both Feed and Find Games requests on community entry,
and two page fetches again on each of three map openings. Map UI showed the two
synthetic games/markers. No private session or Production data was used.

Instruments template discovery failed from cache permissions even after a scoped
retry. CPU/memory/energy traces, exact rendering times, physical-device timings
and signed-in runtime baselines remain open. Those gaps are validation work,
not evidence that the corresponding flows are fast or slow by a known number.

## Confirmed dependencies and hypotheses

| Finding | Evidence strength | User impact / limit |
| --- | --- | --- |
| Splash waits for supplemental rain | Source plus nine local launch request traces | Court readiness depends on work unrelated to drawing the initial courts |
| Community loads Feed and Find Games on entry | Source plus signed-out runtime dispatch | Initial work includes a tab the user may not use; visibility lifecycle needs a targeted fix |
| Public map refetches all cursor pages | Source plus three local openings | Repeat opens incur page-chain delay; list-to-map reuse requires completeness/freshness rules |
| My Games map uses P schedule reads plus N serial detail reads | Source confirmed; signed-in runtime not measured | Scales with schedule size; cannot quantify real-device seconds yet |
| Participation controls await up to seven role-dependent reads | Source confirmed; signed-in runtime not measured | Retains deliberate authorization checks; safe overlap requires careful design |
| Account refresh callers and photo revision changes can repeat work | Source confirmed; live duplication volume unmeasured | Coalescing and less image invalidation may reduce workload |
| Full Inbox polling and retained chat/discussion re-fetching | Source confirmed; foreground overlap unmeasured | Some duplication is avoidable; fresh authorization/private-content removal must stay |
| Formatter, sort/filter and image preparation work | Source candidates only; CPU unmeasured | Do not claim these dominate loading or justify a broad UI rewrite |

## Prioritized changes

Effort is a rough engineering estimate: Small = roughly one focused working day;
Medium = several days including regression coverage; Large = cross-platform/API
work and release review. These are planning estimates, not delivery commitments.

| Priority / stage | Proposal and relevant files | Expected benefit / confidence | Effort | Main risks and release scope |
| --- | --- | --- | --- | --- |
| P0 / 1 | Court-first readiness; separate court/weather/alert/rain state in OpenCourtsStore and ContentView. Add minimal local readiness/request timing for before/after verification. | Remove rain and unrelated response completion from the court/splash dependency. High confidence in mechanism; real-device gain unmeasured. | Medium | Preserve same-place cache, country boundaries, error/partial-success behavior and cancellation. Native only. |
| P1 / 2 | Load only the selected community tab; coalesce identical same-session account and Inbox refreshes. PlayTogetherView, NativeAccount, NativeNotifications, ContentView. | Avoid unused-tab and overlapping identical work; likely lowers requests as well as repeat waits. High confidence in observed tab dispatch; refresh savings need signed-in trace. | Medium | Exact session/query keys; cancellation must not cancel other valid consumers; preserve biometrics, provider authorization and unread semantics. Native only. |
| P1 / 3 | Improve map loading. Reuse a validated public first page when safe; preserve all-page completion. For My Games, overlap independent detail reads with a small limit, initially two, if baseline supports it. NativeGamesMap, NativeCommunityLists, PlayTogetherView. | Shorter serial detail chain and fewer redundant page reads where reuse is valid. Source-supported; signed-in benefit unmeasured. | Medium | No fabricated complete results, lost pages, incorrect scope, stale roles or unbounded concurrency. Reuse may require immutable query/account snapshots. Native only initially. |
| P2 / 4 | Avoid unnecessary photoRevision changes; coalesce in-flight image reads within the same authorized session/context; prepare correctly sized images once. NativeAccount, NativeProfilePhoto, NativeGroupCover. | Reduce repeat downloads, image work and flicker. Source-supported; bytes/CPU savings need measurement. | Medium | Maintain photo/block/sharing invalidation, redirect checks and logout clearing. No private disk cache; defer retained caching until invalidation is reviewed. Native only. |
| P2 / 5 | Optimize participation read scheduling after initial permission checks and before final revalidation. NativeGameParticipation. | Reduce serial wait without skipping authority checks. Medium confidence until signed-in role matrix is measured. | Medium | Role transitions, guests, organizer queues, membership loss, waitlist offers and uncertain writes. Native only; retain final server revalidation. |
| P3 / 6 | If client fixes are insufficient, additive map-ready schedule summary or lightweight unread response. functions/lib/my-games, game-waitlist, notification-inbox and native decoders. | Potentially remove N detail reads / reduce payload, benefiting request volume. Source-supported opportunity; query cost needs review. | Large | Separate API contract, native adoption and Preview/Production releases; no migration assumed without schema review. |
| Conditional | Formatter reuse, derived court indexes/sorts, SwiftUI update isolation. CommunityAPI, OpenCourtsStore, affected rows. | Improve scrolling/CPU only if profiling identifies cost. Low confidence in material impact today. | Small–Medium | Date/time-zone correctness and observation/row identity; native only. |

### Backend boundaries that affect the choices

The rain handler (`functions/api/rain.ts`) can issue three NOAA requests per court,
up to 150 provider calls for 50 courts if all sampling completes. Increasing iOS
rain concurrency could amplify provider load. Stage 1 keeps its batch order and
coverage, improving readiness rather than raising concurrency.

`functions/lib/my-games.ts` selects a limited schedule projection, not a full
map-ready CommunityGame DTO. Coordinates alone would not satisfy the current map
model's other required fields. A future additive summary must define all needed
map/attendance fields and preserve each view's access rules. Upcoming/Requests
and Waitlisted use different code paths.

`functions/lib/game-waitlist.ts:32–36` first loops over up to 100 eligible games
and awaits refreshWaitlist before returning the waitlisted schedule. That GET may
perform business-state maintenance. This is a source finding, not a measured
Production bottleneck. Do not cache away those semantics or increase refresh
frequency; profile and review them separately if Waitlisted remains slow.

## Implementation order and review points

1. **Stage 1 first:** establish exact court-readiness timestamps on the unchanged
   build, then decouple readiness from supplemental loading. Keep existing request
   counts, batch concurrency, functionality and final result coverage. Use separate
   load generations so old rain/weather cannot overwrite a newly selected place.
   Display validated cached courts with an explicit stale/refreshing state when
   available. U.S. weather/alert failure must not erase successfully loaded courts;
   preserve international partial-success behavior. Verify each section still
   reports its own failure and permits retry.
2. **Stage 2:** measure tab and duplicate-refresh counts, add visibility/coalescing
   with account/session/query boundaries, repeat navigation and session tests.
   Do not introduce broad retained private-data caching as part of this stage.
3. **Stage 3:** establish signed-in small/large schedule baselines first. Try bounded
   native concurrency before proposing a backend contract. Keep map scope,
   pagination, repeated-cursor handling and all-or-error behavior intact.
4. **Stages 4–5:** implement only if image/participation measurements justify the
   work. Preserve all authorization and mutation safeguards.
5. **Stage 6:** propose a separate API change only when native measurements show
   enough remaining benefit. Review database read/write cost and payload size;
   no schema or Production change is authorized by this report.

Review each implemented stage with its before/after evidence and update the
analysis log immediately. Keep stages in separate commits. Stop or revert a
stage if correctness or system-load guardrails fail; do not carry a regression
forward to make an aggregate benchmark look better.

## Proposed acceptance gates

These are proposed regression budgets, not measured achievements. Revisit
physical-device targets after collecting the missing Release baseline.

- With the same 50-court/200 ms fixture, court UI readiness must no longer await
  weather, alerts or any rain response. Target court-result-to-usable-UI delay
  below 250 ms on the chosen profiling device; instrument this before claiming it.
  A five-second delayed rain fixture must not keep the initial court UI/splash
  blocked for five seconds. Rain still completes with all 50 results.
- Stage 1 keeps the 50-court fixture's eight API requests and rain batches
  12/12/12/12/2; rain-batch concurrency remains one. Test slow/failing weather and
  alerts independently and test international/zero-court cases.
- With only one settled tab selected, do not refresh never-selected community
  tabs. Document any initial auth-driven tab transition separately. Identical
  concurrent GETs under the same session/query should produce one transport
  request after coalescing; different actors/filters must remain separate.
- Map results must contain exactly the same game IDs and statuses before/after.
  No missing pages, repeated-cursor loop or false complete count. A native
  concurrency change may not increase P + N request count and starts with at most
  two in-flight map-detail requests. Record API/database/provider load as well as
  latency; higher concurrency requires evidence and separate review.
- For all stages, no increase in requests/bytes for an equivalent completed flow
  unless explicitly justified. Record peak memory and energy before setting
  numeric budgets; do not claim unchanged memory or battery without measurement.
- Use representative Release builds on a physical device, including an older
  supported device if available. Collect at least ten samples per important
  cold/warm scenario; report median and range. Collect substantially more before
  interpreting p95. A candidate 30% median improvement for the targeted slow flow
  is a planning goal to confirm against that baseline, not a promised outcome.
- Xcode BuildProject and focused Swift Testing/XCUIAutomation checks must pass.
  Run light/dark, large Dynamic Type and VoiceOver checks; rapid navigation,
  account switch/logout, background/foreground, offline/slow/error and cancellation
  cases; public/group/unlisted games; organizer/member/outsider permissions;
  capacity/guest/participation/waitlist transitions and push deep-link routing.
  Use synthetic accounts and fixtures; do not send live notifications for speed tests.

## Validation and rollback

Capture source revision, device, OS, build configuration, data size, cache/session
state, network condition, sample count, first useful content, completion time,
request count/bytes and any main-thread work. Distinguish first frame (which may
only be splash) from useful content and actionable controls.

Use URLSession task metrics to separate network transactions and cache behavior,
and Instruments/signposts to correlate responses with main-thread/UI readiness
when profiling access is available. Apple's current documentation consulted:
[SwiftUI performance analysis](https://developer.apple.com/documentation/swiftui/performance-analysis),
[URLSessionTaskMetrics](https://developer.apple.com/documentation/foundation/urlsessiontaskmetrics),
[launch metric responsiveness](https://developer.apple.com/documentation/xctest/xctapplicationlaunchmetric/init(waituntilresponsive:)).
The existing tools could build and interact with the simulator but could not
capture an Instruments trace; close that gap before CPU/energy claims.

For native changes, revert the isolated stage commit and rebuild if a gate fails.
If a build has reached distribution, rollback means a reviewed replacement app
release, not reverting a website. Future additive API changes must retain old
client compatibility and use their own Worker rollback; never roll back D1 data
with a native performance change. Follow the current deployment documents for
any later live release.

## Approval boundary

Recommended first implementation: **Stage 1, measured court-first loading with
unchanged supplemental features and request concurrency.** The analysis steps
were completed sequentially without intermediate permission questions. This report
contains the plan for owner review; no optimization has been implemented or
published and no speedup is yet accepted.


## Follow-up priority — game/group actions and public caches

The owner specifically notices delay after game/group actions. Treat this as a
priority alongside startup: collect tap-to-pending-feedback, POST acknowledgement
and safe-control-readiness timings for game approval/rejection and group decisions.
Current code awaits revalidation after POST (group requests use three further
serial reads); do not attribute the whole visible wait to the database mutation.
See the analysis log's follow-up evidence.

Use row-level pending feedback without premature success, then update from
confirmed server results and refresh the affected state. Preserve authority,
request-version, capacity, membership and uncertain-write checks. An additive
mutation response could eventually reduce extra fetches, but is separate API work.

For low-impact caching, first surface the existing public court cache during
refresh. Next evaluate bounded public-cover/place-result reuse with version/expiry
rules. Respect weather/alert freshness and cache headers. Public does not mean
immutable: do not use cached game availability, cancellations or permissions to
authorize actions. This caching proposal improves public/read navigation; it does
not replace safe post-action revalidation. No implementation or new TTL approved.


## Follow-up priority — chat send responsiveness

Promote chat send feedback and phase timing alongside game/group action work.
Current path: full chat preflight GET → POST (including awaited server moderation
and persistence) → acknowledgement → history refresh. Sending is cleared at ack;
confirmed-message visibility can still await readback.

Propose a sender-only pending row keyed by the existing stable clientId, confirmed
Sent only after server acknowledgement, followed by guarded background readback.
Preserve room/account boundaries, rejection editing, uncertain retry deduplication
and fail-closed access handling. No durable/offline private queue is proposed.
Investigate the existing lightweight state=1 preflight after model validation,
and measure moderation/provider versus database/response time before backend work.
Do not bypass moderation or show Sent while the server may still reject the text.
Signed-in device timing remains a gap. Only synthetic local test messages were used; no real message or implementation was performed.


## Verification update — including notification Inbox

Follow-up checks A–G are recorded individually in the analysis log. A controlled
20-second rain response kept the splash over 12 loaded courts. Public tab
navigation produced six discovery reads across entry, two switches and reopening.
A failed second map page correctly showed an error; retry loaded both pages.
Keep this completeness/error behavior when optimizing maps.

Chat: 59 existing backend tests, five temporary timing/contract probes and eight
isolated Swift model checks passed. Synthetic moderation delays propagated into
POST acknowledgement; state=1 preserved required access metadata with a smaller
response in the tested fixture. This supports evaluating lightweight preflight,
pending feedback and phase timing while preserving moderation and retry identity.
Legacy games/groups test fixtures are stale: the unchanged suites failed before
most actions. Temporary current-schema diagnostics passed58/58 games and188/200
groups; remaining group fixtures/expectations require maintenance. These are not
a green full regression suite or demonstrated Production regressions.

**Promote Inbox responsiveness into stage2:** badge and Inbox currently fetch the
same full private list independently, with separate 30-second loops. Inbox entry
starts empty after lifecycle clearing; mark-one-read adds a full reload, and bulk
read sends sequential POSTs. Coalesce in-flight requests for the same authenticated
session and coordinate visible polling first. Preserve newest-100 unread semantics,
chat-specific clearing, uncertainty handling and private-data invalidation.

The backend gathers ten notification categories sequentially. A small synthetic
Inbox probe passed with14 prepared statements and peak concurrency1; injected
10ms/operation yielded154.47ms. This is a dependency test, not a D1 benchmark.
Waitlist notification gathering can also refresh up to100 group games before
returning. Measure that category and query plans before a separate API change;
do not blindly parallelize maintenance or cache authorization. A simple unread
COUNT would not preserve current filtering/APNs semantics.

Five focused existing public-cache tests passed (two edge tests; three WEBSITE
court-cache tests). Existing edge TTLs are courts6h, weather30m, active alerts60s;
rain is no-store. Public cache reuse helps repeated browsing, while chat sends and
private Inbox need the targeted changes above. No database migration or additional
write is needed for the first native coalescing/readiness changes.

No native/API source changed. Physical-device, signed-in Inbox/actions, mixed
notification history, privacy invalidation and Instruments traces remain required
before accepting implementation gains. Detailed evidence and artifacts are in
Checks A–G of the analysis log.


## Stage 1 implementation — November 30, 2026

Owner authorized moving into improvements, then confirmed frontend scope. Implemented
native iOS court-first readiness in OpenCourtsStore and ContentView. Valid restored
court results or a completed court response reveal the UI independently of weather,
alerts and rain. Empty results and court failures reveal the result/error UI too.
The map court-search indicator and court-list empty loading state use court loading;
weather and dry-court sections retain their own loading indicators. Pull-to-refresh
still waits for the whole structured load. Supplemental failures show the existing
adaptive Retry banner without discarding fresh court results.

Court results are cached on court success rather than waiting for weather/rain;
place-match and three-day expiry remain. Clear previous-location data on all place
changes, including U.S.-to-U.S., to avoid showing old courts at the new center.
Generation checks now begin before country lookup and guard every post-await write,
including rain, errors and loading completion. Native data-source/defaults injection
supports deterministic isolated checks; production still uses the existing API and
standard defaults. No telemetry or additional API/database write was added.

Validation: Xcode build passed; seven Swift Testing checks pass for readiness,
failures/cache preservation, stale generations, empty/error results, expiry/place
mismatch, cancellation and international forecast rain. The macOS harness loads
production models/API and unchanged store loading code, omitting iOS-only location
permission/delegate/directions methods. It does not replace the native build or
simulator verification. Run `zsh PerformanceTests/run.sh`.

Targeted iPhone17e/iOS27.2 simulator fixtures: 50courts visible while12-second
weather and five2-second rain responses were outstanding; still8requests and rain
batches12/12/12/12/2 sequential. Weather/alert503 retained12courts with Retry;
light/dark screenshots checked. Zero courts with8-second weather revealed0courts
before weather completed; court503 revealed error/Retry without splash. These are
controlled functional checks, not measured tap-to-render or real-device speedups.
Physical-device, frame/CPU/memory and signed-in checks remain open.

Stage1 is implemented and locally verified, not released or committed. Next native
stage is selected-tab loading and request coalescing, including the Inbox; API-side
changes remain separate proposals.


## Stage 2A implementation — selected discovery tabs

PlayTogetherView now gates Feed/Find/Groups discovery by actual selected tab and
active scene, including initial account-driven selection. Known actors can start
the selected Feed immediately; unknown account state resolves the default tab
before discovery. Deselection invalidates pending result generations/rows; filters
remain applied. Autocomplete task identity includes selection/scene. Tab return,
reopen, pull refresh, retries and cursor pagination still fetch fresh results.

Final Xcode build passed6.111s. Synthetic public navigation uses4discovery reads
instead of6, with no unused Feed read on entry/reopen. Pagination, Doubles/reset,
503 recovery, rapid switching with a6-second Feed response, refresh/foreground and
light/dark layouts passed targeted simulator checks. No new cache lifetime or
backend/database work. Known-actor readiness and final autocomplete gating compile;
their signed-in/autocomplete runtime checks remain open, along with physical-device
latency. See tracker2A and the analysis log for artifacts and precise boundaries.
Next:2B account refresh coalescing. No release was made.


## Stage 2B completed locally — November 30, 2026

Same-session simultaneous account reads now share only in-flight work, keyed by
credential fingerprint and local session epoch. Completed responses are not cached.
Store generation/cancellation guards prevent stale publication. Lock/unlock,
credential exchange, invalidation, logout and profile mutations rotate the epoch.
Review found a late-401 edge case with a reused token after lock/unlock; the account
transport now checks its expected epoch before HTTP error side effects, protecting
the restored session. A dedicated regression passes.

`zsh PerformanceTests/run-account.sh` passed 15/15 Swift Testing checks at 15:41,
including concurrent API/store reads, cancellation isolation, retry cleanup, actor
switch, same-token lock/unlock, late401, logout, profile mutation, nil account,
current401, store lock and provider authorization. Full Xcode build succeeded in
11.559s with no errors (BuildProject-Log-20261130-154114.txt); native diff whitespace
check passed. The harness substitutes inert credential/biometric/push fixtures;
it does not touch real credentials or Production. Photo revision refresh remains
unchanged because auth/me has no photo version; equal profile fields cannot prove
an unchanged remote photo.

Real signed-in/Keychain/biometric/provider/push acceptance and physical timing remain
open. No new layout was introduced; no signed-in light/dark runtime claim is made.
No commit, push, store upload, backend change or database operation. Next: tracker2C
Inbox/badge request sharing and polling ownership. See the tracker for boundaries.


## Stage 2C implementation — November 30, 2026

Implemented native in-flight notification read sharing with exact session,
lifecycle scope and notification mutation revision. Generalized the existing
account coalescer to typed responses, retaining the15 account regressions.
Visible Inbox owns polling and updates the badge from its confirmed deduplicated
list; root/community summary tasks pause. Hidden Inbox clears private rows and
stops its loop. Account/lock/scene changes invalidate scope; Inbox errors preserve
scope so retry remains explicit. Notification-read/chat-read mutations invalidate
older notification GETs before and after the operation, including failure. No
completed private-body cache, new TTL, optimistic read-all or chat read state.

Final synthetic harness run at15:48 passed27/27 Swift Testing checks:15 account
and12 notification/summary checks. Concurrent badge/Inbox callers use1 GET; a
subsequent completed-flow fetch makes a fresh request. Tests cover mutation
readback, cancellation,503 retry, actor/logout/lock boundaries, obsolete401,
background scope, owner release/suppression, deduplicated unread count and late
publication clearing. Harness platform/badge services are inert. An initial
late401 test fixture matched equal URLRequests and answered both old/new requests;
fixed it to select protocol-instance identity before the final passing run.

Signed-in SwiftUI Inbox owner timing, light/dark Inbox UI, read-one/bulk uncertainty,
expiry/access removal and physical profiling are still open. Source review confirms
existing sequential bulk/chat exclusions and destination reauthorization remain;
that is not a full runtime acceptance result. Tracker2C remains qualified as
implemented locally with runtime acceptance open. No Production test, credential
experiment, backend/database operation, commit/push or release is included.


Final2C validation: all seven court-loading regressions also pass. Final native
BuildProject succeeded at15:49:22 in0.905s, no errors;
BuildProject-Log-20261130-154922.txt. Device verification used isolated loopback
fixtures on iPhone17e/iOS27.2: public root and Find Games render correctly in
light/dark, and signed-out My Games/account gating behaves correctly. This does
not validate signed-in Inbox layouts or owner timing. Original iPhone17e destination
was unchanged, light appearance restored, session and owned fixture server closed.


## Step 2C correctness follow-up — November 30, 2026

Owner requested fixing current issues before advancing. Review found missing
lock/cancellation checks between bulk POSTs, no pinned session across bulk actions,
and a single-read uncertainty UI that still allowed retry against old rows. Fixed
these through a shared production batch helper used by both actions. The helper
pins the starting credential/session epoch, checks current visibility/lock and
cancellation before each sequential request, counts only valid acknowledgements,
stops on uncertainty, and never replays. Transport checks the epoch before dispatch
as well as before response handling. Authorization validation precedes revision
changes, so a rejected stale action cannot invalidate another session's current
Inbox read. UI blocks loading/mutation overlap, clears uncertain read-one rows,
cleans up busy state, and shows unavailable unread count instead of a false0.

35/35 synthetic account/notification Swift Testing checks pass (15:54:47): the
previous27 plus8 batch/session/acknowledgement regressions. They cover exact ID
snapshot/order, partial503 failure, missing/negative ack, hidden Inbox, cancellation,
same-token lock/unlock, actor change and stale-mutation interference. An initial
request-body assertion exposed URLSession's streamed body representation; the
URLProtocol fixture now captures the stream before asserting exact payload IDs.
No product request-body change was necessary. Existing court-loading checks remain
unchanged. Initial follow-up native build passed11.944s; final simulator/build
confirmation is recorded below when available.

No stage3 work, backend/database operation, real credential experiment or release.
Actual signed-in SwiftUI polling handoffs, Inbox error/action rendering, mixed
history/access revocation and physical-device/APNs checks remain explicit gaps;
synthetic batch tests do not replace them.

Final follow-up build:5.192s, zero errors,
BuildProject-Log-20261130-155511.txt. Isolated iPhone17e public smoke passed
root→FindGames→signed-out MyGames with no crash/navigation/layout issue:5fixture
requests (courts/weather/alerts/rain/games1each), notification requests0.
Artifacts: common DeviceInteractionSynthesize directory, prefix
`Stage Two C Final Public Smoke` at15_55_15_764,15_55_21_749,15_55_28_718.
Session/server closed; original destination/light appearance preserved. This smoke
cannot validate signed-in Inbox/error-header/batch UI. Those gates remain open.


## Stage 2C signed-in synthetic runtime acceptance completed — November 30, 2026

Real iPhone17e/iOS27.2 SwiftUI views were tested against127.0.0.1:8787. A temporary
Debug/simulator/explicit-flag/local-origin credential adapter bypassed actual
Keychain read/save/clear; push settings503 prevented installation-Keychain access
and registration. Tools: PerformanceTests/InboxUIFixtures/{server.py,harness.py,
README.md}. Source restored after testing, not retained as an app fixture mode.

| Gate | Evidence |
| --- | --- |
| Root ownership | Notification GET15:59:46, tick16:00:16 |
| Root→Inbox ownership | Entry16:00:41, tick16:01:13; no extra root timer |
| Community ownership | GET16:05:20, tick16:05:52 |
| Community→Inbox ownership | Entry16:06:03, tick16:06:34 |
| Settings/hidden Inbox | Badge owner GET16:07:09, tick16:07:41; no overlapping Inbox timer |
| Background | No notification GET16:04:20–16:05:06; one foreground GET16:05:07 |
| Read-one | synthetic-0 POST200 then fresh GET; header4→3 |
| Bulk partial failure | synthetic-0 POST200 then synthetic-1 POST503; no chat2/later3 POST or replay; rows clear and count unavailable |
| Error/retry | GET503 screenshot16:03:54; toolbar and inline Refresh inbox recover, including inline16:08:35 |
| Revoked details | Actual valid-UUID game40316:03:44 and group40316:06:51; current error, no stale details |
| History/expiry | Archived cancellation and expired invitation History-only; excluded from active/unread; expired capture16:11:09_932 |
| Hide during bulk | First POST16:11:28.538, Back~16:11:28.7 before ack16:11:33.542; no next POST; return16:11:51 shows authoritative3 unread without stale error |
| Light/dark | Normal list and unavailable/partial-error rendering checked; singular text corrected to1 update |

Root independently counted the timed request windows and POST snapshots above.
These are functional/request-count fixture results, not real-world latency gains.
35 focused synthetic account/notification tests remain the algorithm/session
regression evidence; seven prior court regressions are unchanged.

Visual investigation: some image-tool views appeared to lack header text. Direct
simulator captures `/private/tmp/opencourts-inbox-ui/independent-dark.png` and
`independent-dark-error.png` have real glyph pixels. Settings crop(180,340)-(480,425)
is byte-identical in both (SHA256 d4dce14696a94b6ef38f6a18076ca0fcf17f522ba1717fd97ffc0d2f33c1ed7a),
as is Active crop(900,340)-(1070,425). Root also decoded each PNG's first250 rows:
alpha255 throughout,8383 bright glyph pixels each. This establishes a viewing/
resizing artifact rather than missing app content; no speculative layout fix made.
Normal PNG SHA256460a45b9468ea5d8bc08264033e83e2ee9238834671b625bd5c322fdd640bf66;
error PNG fbae8b61e25cfe03262f7f863ce0ffc97042e573837bcbb068e83f961b2f9795.

Screenshots/hierarchies are in the common ActionArtifacts directory:
`/var/folders/f9/zp9bxcn162s728_11yqvm6d00000gn/T/ActionArtifacts/7DE7BA25-6C62-45D2-AAE1-D6E6CB2C6635/DeviceInteractionSynthesize/`.
Prefixes `Inbox Synthetic Acceptance`: light16_00_41_250, dark16_08_09_612,
partial error16_08_25_692, GET50316_03_54_064, group40316_06_51_846,
history16_08_44_187. Follow-up prefix `Inbox Dark Rendering Investigation`,
including expired-history16_11_09_932. Raw request log remains outside repo at
`/private/tmp/opencourts-inbox-ui/requests.jsonl`.

Final normal source restoration SHA256
`3f402af989696822125be7565c2fc581b0466aafade2d33df3082b02646d6adf` independently
verified; temporary fixture hook absent and no pending harness state. Normal
BuildProject passed5.846s, zero errors, BuildProject-Log-20261130-161212.txt.
Server/session closed; original destination and light appearance restored. No
Production, real account, live mutation, backend/database or release operation.
Only persistent product edit is singular confirmation wording.

Stage2C is complete locally for its modified native flows. Physical performance,
real auth/biometrics and APNs delivery remain broader acceptance gaps. Chat
read-on-open and lock/cancel-mid-batch UI were not retested (focused synthetic
checks cover chat-read revision, cancellation and session guards). Settings
navigation/poll ownership passed with intentionally unavailable push/preferences
fixtures; preference editing was not tested or changed. Next bounded step:3 map
baseline/DTO inspection, without automatic API/database changes.


## Stage 3 completed locally — November 30, 2026

Candidate simulator verification used the same100ms/page and400ms/detail fixtures
and separately labeled list reads. Results:

| Flow | Serial server chain | Candidate chain | P+N before/after | Peak detail before→after |
| --- | --- | --- | --- | --- |
| Upcoming2 | 0.920s | 0.513s | 1+2 | 1→2 |
| Requests6 | 2.662s | 1.835s | 2+6 | 1→2 |
| Waitlisted6 | 2.670s | 1.846s | 2+6 | 1→2 |

Approximately44%/31%/31% shorter fixture chains, not measured real-device or overall
app gains. These are single samples, not medians or p95. UUIDs001–006, six markers
and organizer/pending/offer statuses match baseline. Main implementation uses a
structured two-detail window per page, preserving page seriality, order, dedup and
full completion. Pin private pages/details to session epoch/fingerprint. No public
cache reuse/TTL or backend contract change was introduced. Wrong detail IDs fail
closed. Clear on disappearance/lock and guard every published result/error.

Final focused harness47/47 passes:35prior +10loader cases +2map-specific session
transport regressions. The latter prove a late map schedule401 cannot clear a new
actor's session and a same-token lock/unlock rejects old detail dispatch before HTTP.
Map model checks preserve past games and scope/status metadata rather than applying
Feed's future-only filter to My Games. Initial45checks and final47checks are recorded
separately above; no backend regression suite or physical metric is implied.

Runtime guards: private page2failure P2+N3→error/no partial markers; retry P2+N6→6
markers; repeated cursor P2+N6→error/no loop; detail403 onlyP1+N2 (IDs1,2), noID3 or
page2. Dismiss during3-second details dispatches onlyP1+N2; reopen with changed2-game
fixture shows2fresh markers, no stale6. Public Find page2failure/retry preserves
P2+N0 and final6markers. Light/dark status cards remain readable. A canceled server
read may finish remotely; the bound is2per load and successful-flow request count
staysP+N. Root independently ran MapsUIFixtures/summarize.py against the raw log.

Candidate captures in the common DeviceInteractionSynthesize artifact directory,
prefix Games Map Bounded Candidate: Organizing16_21_08_144,
Awaiting approval16_21_26_060, Place offered16_21_49_491,
private503/retry16_22_01_787/16_22_25_039, cursor/detail40316_22_30_589/16_22_33_668,
dismiss/reopen16_22_48_452/16_22_56_422, public503/retry16_23_21_871/16_23_23_972.
Independent dark capture /private/tmp/opencourts-maps-ui/candidate-dark-waitlisted.png.
Scripts/replay guidance: PerformanceTests/MapsUIFixtures. Raw requests remain outside
repo at /private/tmp/opencourts-maps-ui/requests.jsonl.

Temporary NativeAccount adapter restored exactly to candidate SHA256
799cec782d9f3b8a4f5c98afabfb38d895adcff789aef00f9c7eb2fc67facb3e; root verifies
hook absent and restoration state removed. Final normal BuildProject5.675s,
zero errors, BuildProject-Log-20261130-162345.txt. Session/server closed; original
destination and light appearance restored. No real credential, live game action,
Production request, database operation, backend change, commit/push or release.

Stage3 complete locally for modified My Games scheduling. Physical Release timing,
CPU/frame/memory/energy, real credential/provider/account-switch UI and real large
schedules remain acceptance gaps. Public result reuse remains deferred until an
exact query/session/freshness contract is justified. Next bounded stage4 starts
with repeated photo/cover download/image-work measurement; implementation remains
conditional on evidence. No extra cache or backend change is assumed authorized.


## November 30 — stage 4 cover preparation in progress

Source inspection found repeated `UIImage(data:)` construction in cover artwork
body. An isolated synthetic simulator snippet measured 200 constructions at
31.461 ms; 200 retained-image reads took 0.018 ms. This is construction overhead,
not measured app scrolling, decoding dominance or network savings. The cover
artwork now asynchronously prepares the bounded thumbnail per source and retains
it in view state, clearing on disappearance and rejecting canceled results.
A scale-1 1200×600 fixture retained size/orientation, invalid bytes were rejected,
and the prepared image released when its owner dropped it. Normal native build
passed in 15.946 s with zero errors. Public-cover simulator UI acceptance passed; see the acceptance addendum below.

Private image transport/freshness and cover downloads are unchanged. Repeated
navigation download counts, private same-session overlap, revocation/edit guards,
physical CPU/hitches and peak memory remain open. See the current tracker for
stage 4 evidence and remaining acceptance; do not mark the whole stage complete.


### Stage 4 public-cover acceptance — November 30

Actual Groups→detail renders the local WebP in light and dark. Back/reopen and
background/return restore the cover. Switching groups to404 shows “No group
cover”;503 shows “Cover unavailable,” without old artwork. Three successful
reads ×379216 bytes =1137648 bytes. No network reduction is claimed; public
Groups discovery rows do not themselves contain covers. Fixture requests had
no Authorization/Cookie headers. Source replacement by different groups/error
states passed; actual upload/replacement/removal acceptance is still open.

Local fixture: `PerformanceTests/MediaUIFixtures/server.py`; request evidence:
`/private/tmp/opencourts-media-ui/requests.jsonl`; independently inspected dark
image: `/private/tmp/opencourts-media-ui/cover-dark.png`. Device artifacts use
`Prepared Group Cover Verification` prefix, light16_30_47_409,
return16_31_40_090,40416_31_57_413,50316_32_00_401.
Temporary signed-out simulator credential adapter restored exactly (SHA256
`799cec782d9f3b8a4f5c98afabfb38d895adcff789aef00f9c7eb2fc67facb3e`),
fixture hooks absent, server/session closed and light appearance restored.
Final normal build passed in5.753 s with zero errors:
`BuildProject-Log-20261130-163219.txt`. Diff whitespace check passed.

Stage4 remains in progress: public-cover preparation is complete locally;
private-photo overlap/counts and session/revocation safety, actual media edits,
physical frame-time/CPU and peak memory remain open. Do not advance stage5 on
an assertion that all stage4 acceptance has passed.


## November 30 — owner feedback and discussion performance follow-up

Owner confirms photo uploading is working. This does not close remaining media
removal/sharing/revocation or device performance acceptance. Added planned
**step5C: group discussion loading** to the performance tracker/worklist. Review
`NativeGroupDiscussions.swift` and group-detail entry in `NativeCommunityLists.swift`;
measure first visible posts, repeated requests/bytes, pagination, post/reply
opening, refresh and foreground return before selecting an optimization.
Preserve fresh membership/access checks, complete ordered results, unread
semantics and private-content clearing. No discussion code changed or performance
improvement claimed by this documentation update.

### Stage 4 private-photo session guard — November 30

Found and reproduced a transport safety gap: a photo read started before
same-token lock/unlock accepted an obsolete 404; an obsolete 401 cleared the
restored session and synthetic credential vault. Both regression checks failed
before the fix (three issues total). `playerPhoto` now checks cancellation before
dispatch and pins response handling to the starting account epoch, unlocked state,
unexpired session and credential before any HTTP status side effects. Current
session 401 behavior remains unchanged. No private cache, request coalescing,
automatic mutation retry or photoRevision suppression was added.

The account harness now compiles production photo transport and redirect guard,
using an identity thumbnail transform to exclude UIKit decoding. Final 52/52 Swift
Testing checks pass, including five new media checks: obsolete 401/404, actor-change
bytes, current 401 and repeated fresh reads with gameId/auth/cache policy preserved.
The repeated-read synthetic transport check dispatches two reads for two completed
loads; it is not a simulator navigation or image-decode benchmark. Full normal
Xcode build passed in 5.656 s, zero errors,
`BuildProject-Log-20261130-184548.txt`. Test log:
`/private/tmp/opencourts-stage4-session-checks-final.log`.

Stage 4 remains in progress. Private simulator navigation/counts/bytes, media
removal/sharing/revocation and physical CPU/frame/memory acceptance remain open;
no network or device speedup claimed. Stages 5A–5C have not advanced.

### Stage 4 owner-avatar overlap candidate — November 30

Measured private-photo overlap using the actual simulator Account views and a
loopback fixture returning a 379216-byte WebP after100ms. Before owner-avatar
coalescing: Account18:47:59 and photo→Back18:48:10 each dispatched three overlapping
GETs,1137648 bytes per window. An earlier entry18:47:09 dispatched two, so this is
not a universal three-request baseline. Profile settings separately loads one image.

Implemented a dedicated owner-avatar in-flight coordinator keyed by session epoch,
credential fingerprint, player target and account.photoRevision. Toolbar and own
non-game avatar use it. Other-player/game-context avatars and profile-editor reads
remain independent. It retains no completed response, preserves account-driven
freshness invalidation, and isolates cancellation per waiter.

57/57 focused Swift Testing checks pass (five new overlap checks): three identical
callers use one transport; completed reads stay fresh; target/revision boundaries
remain independent; cancellation does not cancel another consumer; lock/unlock
rejects old401 without clearing the new session; failure needs explicit fresh read.
An initial test compilation failed due to argument order; corrected before the
passing run. Log:`/private/tmp/opencourts-stage4-owner-coalescing.log`. Identity
thumbnail fixture means no UIKit decoding/CPU claim follows.

Candidate simulator entry18:50:56 and photo→Back18:51:07 each dispatch two image
GETs,758432 bytes per window; settings still dispatches one. These exact windows
use379216 fewer bytes than the recorded three-request windows. Different photo
revisions deliberately stay separate; request logs do not expose key revisions,
so no claim that all neighboring requests should collapse to one. This is a
synthetic request/byte result, not measured physical latency or frame performance.

Synthetic settings guard: dismiss during15s visibility read (18:48:04→19);
no dependent image request followed the obsolete response. Sharing off retained
the owner's image after readback. DELETE cleared preview, disabled sharing and
removed the removal control; logout displayed signed-out UI. These are fixture
UI checks, not validation of server-side revocation or actual media processing.
Dark-mode switching was blocked by sandbox CoreSimulator connection failure;
existing public-cover dark acceptance remains separate.

Additional candidate acceptance: non-owner Find Players avatar rendered200 at
18:52:03 (379216 bytes); refreshed403 at18:52:14 (40 bytes) cleared it to initials,
without old-photo display. Screenshots use `Shared Private Photo Verification`
18:52:03/18:52:15. This tests server-denial handling, not live block/sharing rules.
Root independently checked request windows from the raw log. Candidate source
restored exactly to SHA256
`f205bcbc069265a75249e269bc705caa90b3379910828aaa2dc53e3ab15ba644`, fixture hooks
absent, app/session/server closed. Normal native BuildProject passed5.497s with
zero errors,`BuildProject-Log-20261130-185246.txt`; scoped whitespace check passed.
A Settings-UI dark-mode fallback is being attempted separately before closing
local appearance acceptance.

### Stage 4 final local checkpoint — November 30,18:55

Dark appearance fallback succeeded through Settings UI: image18:53:51, sharing
off18:54:01, removal18:54:13 and503 clear/error/retry18:54:25 all rendered
correctly. Artifacts:`Dark Private Photo Verification`. Light restored and
confirmed selected18:54:39. This supersedes the earlier blocked dark-switch
checkpoint; no appearance/source/fixture session is left active.

Final restored-source checks:57/57 Swift Testing checks pass in
`/private/tmp/opencourts-stage4-final-normal-checks.log`; normal BuildProject
passes5.472s with zero errors,`BuildProject-Log-20261130-185519.txt`. Source hash
remains`f205bcbc069265a75249e269bc705caa90b3379910828aaa2dc53e3ab15ba644`; temporary
credential adapter absent. Scoped diff whitespace check passes. No commit, push,
deployment, store upload, real account or remote mutation occurred.

Implemented locally: bounded cover preparation, owner-avatar in-flight sharing,
photo response session guard and visibility→image lifecycle guard. Synthetic
light/dark navigation, sharing/removal, denied shared image, error and logout
checks pass. Stage4's remaining acceptance is real media replacement/processing,
live sharing/block/member revocation, actual biometric/account-switch flows and
physical CPU/frame/peak-memory/energy measurements. A physical iPhone17 Pro Max
is listed by Xcode; it was not used. Instruments template discovery still fails
from cache permissions, so no physical performance claim is made.

Stage4 remains in progress against its full acceptance gates. Stages5A/5B/5C
remain unimplemented; discussion-loading measurements are still required before
selecting a Stage5C fix. Preserve the new owner-photo scope rather than extending
it to shared-player/game images without separate access-context evidence.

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


## Stage6 review boundary — November30 continuation

The remaining backend opportunities are proposals, not native checklist code changes. Source review reconfirms three independent candidates:

- My Games map still uses P schedule pages plus N authorized detail reads. Native concurrency2 lowers synthetic chain duration without changing P+N. A future additive map-ready projection would need the full CommunityGame fields and per-scope permissions, cursor/order, attendance/waitlist semantics and session freshness; coordinates alone are insufficient. No new query or index is justified by source shape alone.
- notification-inbox composes separately authorized game/reminder/group/guest/chat/discussion categories then retains the newest100 accessible entries. Any lightweight badge contract must return the same unread semantics over that accessible window, preserve chat/read rules and distinguish unavailable from zero. A raw COUNT or category truncation is not an equivalent optimization. Measure per-category D1 timing/rows before changing SQL or adding indexes.
- game-waitlist:get refreshes up to100 eligible games serially through refreshWaitlist before producing the current list. These reads may perform business maintenance. Do not cache away maintenance or blindly overlap D1 writes. Measure maintenance versus projection phases on isolated synthetic Preview data before proposing another contract.

Chat moderation remains a server-side wait. The native state-only preflight removes history/audience payload work and feedback can precede history reconciliation; it does not shorten moderation/provider deadlines. Any provider/fallback change needs separate moderation correctness/cost review. Never skip moderation or automatically replay uncertain sends to meet a latency target.

No backend schema/data change is required by the native work. No migration, Worker/Pages release, TestFlight upload or App Store publication is part of this continuation. Future API implementation would need a reviewed additive contract, representative synthetic query plans/timings and request/bytes/read-write/provider budgets, its own focused tests/typecheck, then separately authorized Preview validation. Production remains explicitly unauthorized. Without live query-plan/timing evidence, there is no supported recommendation to alter indexes, parallelism or retention today.
