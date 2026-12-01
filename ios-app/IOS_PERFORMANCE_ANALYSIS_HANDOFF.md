# iOS performance analysis and optimization handoff

Latest implementation checkpoint, December 1: owner-authorized fixes for all four
backend opportunities are complete locally. See
[implementation evidence and remaining QA](IOS_BACKEND_PERFORMANCE_IMPLEMENTATION.md).
Matched fixtures: waitlist no-op writes 300→0; 100-game map requests 102→2;
badge result bytes 34,143→8,498; identical concurrent moderation provider calls
2→1. Final 215 backend/81 native tests, API typecheck and normal build pass.
No release, remote migration or measured physical speedup. Earlier entries below
retain their historical scope; broader suite limits are in the implementation log.

Latest investigation checkpoint, December 1: see
[backend performance investigation](IOS_BACKEND_PERFORMANCE_INVESTIGATION.md).
It records executed synthetic SQL counts/plans, moderation reservation counts,
source-confirmed map fan-out and participation double refresh, plus implementation
risks and next-agent tests. Three research tests pass; no real provider/network
timing, API/native implementation change or remote operation occurred. Historical
evidence below retains its original scope/date.

Created November 30, 2026 at the owner's request.

**Status:** Steps 1–4 source review and Step 6 improvement planning are complete.
Step 5 has a completed local synthetic baseline with explicit remaining physical,
signed-in and profiling gaps. See [findings and plan](IOS_PERFORMANCE_FINDINGS_AND_PLAN.md).
Stages 1, 2A, 2B, 2C, 3 and 4 are implemented locally; Stage4 is owner accepted. Stage5A is in progress; validation evidence is recorded below. No release
has been made. Use the [implementation tracker](IOS_PERFORMANCE_IMPLEMENTATION_TRACKER.md)
for current step plans, statuses, safeguards and next-agent actions.

## Working rule: one step at a time

Complete one bounded analysis or implementation step, record its findings and evidence here, update
its status, and identify the next step before starting it. Keep this document
current throughout the work; do not wait until the entire investigation is over.
Continue sequentially without asking the owner after each analysis step. The
owner reiterated this instruction on November 30; approval is for the resulting
implementation plan, not a gate between analysis steps.
For each step record scope, inspected files, confirmed facts, hypotheses,
measurements or gaps, recommendations, and completion criteria. Source review
completion does not mean an optimization is implemented or validated. Do not mark
measurement complete without measurements or implementation complete without
verification. Preserve previous findings and explain any corrections.

## Sequential progress

| Step | Scope | Status | Evidence / next action |
| --- | --- | --- | --- |
| 1 | Context, app launch and court/weather loading dependencies | Complete: source review | Findings below; controlled request spans in Step 5, real-device impact open |
| 2 | Community entry, account refresh, Feed and Find Games loading | Complete: source review | See Steps 2/5; dual-tab dispatch observed, signed-in duplication unmeasured |
| 3 | My Games, game details and maps | Complete: source review | Sequential map and participation dependencies confirmed |
| 4 | Groups, players, discussions/chat, notifications and images | Complete: source review | Privacy-driven refetching, media churn and polling documented |
| 5 | Runtime baseline and bottleneck confirmation | Partial: synthetic simulator baseline complete; device/session gaps remain | Measurements and physical/signed-in/profiling gaps recorded in Step 5 |
| 6 | Prioritized improvement plan and acceptance criteria | Complete: plan prepared | See findings/plan; first proposed implementation is court-first loading |

These steps divide the phases below into reviewable units. Update statuses only
when each unit's stated scope is complete.

## Instructions to the analysis agent

You are a senior iOS developer, senior full-stack developer, and senior UI/UX
engineer. Your job is to preserve the existing functionality of the OpenCourts
iOS app while making it substantially faster. The owner reports that the app
currently feels slow, particularly when loading content.

**First analyze the app, then present a prioritized, evidence-based improvement
plan. Do not begin implementing optimizations until the owner approves the plan.**
You may inspect source, build the current app, and perform non-destructive local
profiling to establish the baseline. Use synthetic/local data for experiments.
Do not change production settings/data, send notifications, create live games, or
publish a website/API/native release as part of analysis. If measurement needs
unavailable device/session access, report the gap and continue independent source
analysis; do not fabricate timings or conclusions.

The goal is faster useful content and faster interactions, with correct, fresh
data. Removing a feature or merely hiding its loading indicator is not a solution.

## Required context and release boundaries

Read before starting:

- [Repository agent instructions](../AGENTS.md).
- [Current deployment architecture](../docs/DEPLOYMENT_ARCHITECTURE.md).
- [Current deployment workflow](../docs/DEPLOYMENT_WORKFLOW.md).
- [Frontend/backend separation log](../docs/FRONTEND_BACKEND_SEPARATION_LOG.md).
- [iOS working handover](IOS_APP_HANDOVER.md).
- [iOS implementation worklist](IOS_IMPLEMENTATION_WORKLIST.md).
- [iOS feature parity checklist](../docs/IOS_FEATURE_PARITY_CHECKLIST.md).

Inspect Git status and preserve unrelated user work. Prefer Xcode tools for
project navigation, diagnostics and builds. Read applicable SwiftUI and profiling
skills and consult Apple's current DocumentationSearch before choosing APIs.
For Instruments/xctrace, follow the profiling skill and inspect installed tool
capabilities rather than assuming a command or template exists.

Native iOS, website assets, API Workers, databases, reminder scheduler and APNs
sender are separate release boundaries. Identify backend opportunities in the
plan, but do not implement or deploy them under an iOS-only change. Database
migrations and Production releases require their own authorization. Never copy
Production data into Preview or expose tokens, emails, chat content or precise
locations in profiling artifacts.

## Phase 1: map the loading architecture

Trace the actual implementation, starting with the app entry, root navigation,
store, authentication/session handling and API clients. Locate the current files
through Xcode; do not assume filenames prove responsibility. Useful starting
points include `MyApp.swift`, `ContentView.swift`, `PlayTogetherView.swift`,
`OpenCourtsStore.swift`, `OpenCourtsAPI.swift`, `CommunityAPI.swift`,
`NativeCommunityLists.swift`, and `NativeGamesMap.swift`.

For each slow flow, map:

1. What triggers loading: launch, scene activation, navigation, tab changes,
   refresh, search input, notifications or changes to account/location.
2. What the user must wait for before seeing useful content or interacting.
3. Which requests are sequential, independent, duplicated, paginated or repeated
   for every row/game. Separate essential requests from supplemental requests.
4. Where decoding, sorting, filtering, image decoding and other work execute;
   identify main-actor work and SwiftUI updates that may block interaction.
5. Existing cache policy, expiry, invalidation, request cancellation, retries,
   in-flight deduplication and account isolation.
6. How errors, empty results, authentication changes and partial results behave.

The handover describes sequential per-game detail reads for My Games maps and
supplemental participation requests for maps. Treat these as **investigation
leads**, not established causes. Confirm current source and measure their impact
before recommending concurrency, batching, caching or API changes.

## Phase 2: measure the current experience

Prioritize launch/sign-in, initial community content, Feed, Find Games, My Games,
game details and maps. Also inspect groups, discussions, chat, notifications,
player search and profile images so improvements do not shift delays elsewhere.
Include returning to a previously visited screen and pull-to-refresh.

Use a physical device where available, preferably including an older supported
device. Record model, OS, app version/build, source revision, build configuration,
network conditions and dataset size. Separate cold launch, warm launch, empty
cache and warm cache. Do not compare simulator Debug timings directly to device
Release timings. Confirm whether network latency, API response time, decoding,
rendering or an intentional wait dominates each flow.

For representative repeated runs, record:

| Flow | Conditions and sample count | First useful content | Required content complete | Requests / bytes | Main-thread or UI delays | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| Fill from measurement | Device/build/network/cache/data size | Measured duration | Measured duration | Measured totals | Trace/observations | Local artifact reference |

Define what useful and complete mean for each screen. Report median and spread;
use p95 only with enough samples to support it. Note unavailable measurements.
Do not make the user wait on avatars or unrelated tabs just to measure completion.

Use appropriate Instruments traces and network timing where available: launch,
Time Profiler, SwiftUI updates, hangs/hitches, allocations and request timings.
Use URLSession task metrics or lightweight signposts only where needed and within
the approved analysis scope; propose instrumentation changes before adding them.
Correlate API timing with the loading sequence instead of blaming the backend
from total wall time alone. Keep traces private and outside Git.

## Phase 3: evaluate improvements, preserving behavior

Evaluate only where evidence supports the change:

- Eliminate repeated requests from lifecycle/view updates and coalesce identical
  requests already in flight.
- Load independent critical data concurrently with sensible limits; cancel work
  when its screen, query, account or scene is no longer relevant. Avoid unbounded
  per-row task fanout or increased API/database load.
- Reuse appropriate account-scoped data and images, with explicit expiry,
  invalidation after mutations and complete clearing on logout/account switch.
- Show safe cached content while refreshing where useful, with clear freshness
  and error behavior. Never show stale authorization, membership, capacity,
  waitlist offers, moderation access or participation state as authoritative.
- Reduce decoding/image work and unnecessary SwiftUI invalidation on the main
  actor. Inspect list identity, expensive body work and row/image loading.
- Preserve pagination while reducing unnecessary page/detail waterfalls; inspect
  whether existing responses already contain the needed information.
- Improve perceived responsiveness using progressive content and stable layouts
  where appropriate. Treat skeletons/placeholders as UX improvements separately
  from measured reductions in load time.
- Consider API payload or batched endpoint changes only if client-side changes
  cannot adequately solve the measured bottleneck. State authorization, privacy,
  request volume, database cost and separate release implications.

Preserve all current feature behavior: authentication and Apple/Google linking,
search/location rules, game creation/editing, invitations, participation and
waitlists, map scope/tab semantics, groups and roles, chat/discussions, moderation,
blocking/reporting, notifications and push deep links. Preserve accessibility,
Dynamic Type, VoiceOver, light/dark appearance, loading/empty/error/retry states,
refresh behavior and navigation. Use Swift concurrency and existing architecture;
avoid introducing Combine or a broad rewrite without evidence and justification.

## Required analysis report and plan

Deliver a separate findings report after analysis, with:

1. **Executive findings:** where time is spent and the main user-visible delays.
   Distinguish confirmed bottlenecks, source-based hypotheses and measurement gaps.
2. **Baseline:** reproducible scenarios, timings and evidence, including cold/warm
   behavior and the device/build/network used.
3. **Prioritized proposal table:** for each change give affected flows/files,
   supporting evidence, mechanism, expected benefit, confidence, effort, risks,
   dependencies and native/API/database scope. Estimates must be labeled as such.
4. **Implementation stages:** quick wins first, followed by larger changes only
   where justified. Give an independently reviewable scope and rollback approach
   for each stage. Avoid mixing API/database/native releases.
5. **Acceptance criteria:** propose realistic numeric targets after measuring the
   baseline; include first useful content, complete load, repeat navigation and
   UI responsiveness. Set request-volume, memory, battery and data-correctness
   guardrails so speed gains do not increase overall system cost unreasonably.
6. **Validation plan:** repeat the same device/build/data/network scenarios,
   compare before/after, build with Xcode BuildProject, and run focused correctness
   checks. Include slow/offline network, rapid navigation, cancellation, account
   switches, background/foreground transitions and accessibility/theme checks.
7. **Approval boundary:** finish with the specific first implementation stage
   recommended for approval. The initial task ends with analysis and the plan;
   implementation and release require subsequent owner authorization.

## Completion checklist for the analysis agent

- [x] Read current architecture, release instructions and native handovers.
- [x] Inventory loading flows and request dependencies in the current source.
- [x] Establish local measured baselines and clearly document remaining access/tooling gaps.
- [x] Identify confirmed causes separately from hypotheses.
- [x] Produce a prioritized plan with correctness and system-load safeguards.
- [x] Propose measurable targets, regression checks and separate release scopes.
- [x] Prepare the report and recommended first stage for owner approval.


## Step 1 findings — launch and initial court/weather loading

**Status:** Complete for source review, November 30, 2026.
**Source baseline:** `50cd802fc5c52be3ceb140ae85e09b9ca7e518a9` on
`feature/play-together`. No pending Swift/project-file diff was present at review.
Existing unrelated documentation edits were preserved.

### Scope and evidence

Reviewed current architecture/release boundaries and relevant native handover,
worklist and feature-parity context. Inspected app entry and root state, initial
court/weather store load and public API client through Xcode. This step does not
claim full community/account-flow analysis; those are Step 2.

Source references (filesystem paths relative to this directory; line numbers are
review-time anchors):

- `ios-app/MyApp.swift:4`: app entry, root ContentView, push scene coordination.
- `ios-app/ContentView.swift:51`: root stores and presentation state.
- `ios-app/ContentView.swift:125`: initial splash and navigation-bar visibility.
- `ios-app/ContentView.swift:240`: await store load before dismissing splash;
  foreground reload trigger at line 245.
- `OpenCourtsStore.swift:47`: initialization and cached-data restore.
- `OpenCourtsStore.swift:78`: cache age/place validation.
- `OpenCourtsStore.swift:120`: initial/refresh load and state transitions.
- `OpenCourtsStore.swift:170`: concurrent U.S. courts/weather/alerts followed by
  rain assessments, then cache save and completion.
- `OpenCourtsStore.swift:213`: sequential international courts/weather path.
- `OpenCourtsAPI.swift:117`: sequential rain request batches.
- `OpenCourtsAPI.swift:141`: URLSession request and actor-isolated decoding.

### Confirmed behavior

1. **The launch splash waits for all of `store.load()`.** Root navigation is
   hidden until `hasCompletedInitialLoad` becomes true after that await. Cached
   courts do not independently dismiss the splash.
2. **The U.S. path has a synchronization point for three requests.** Courts,
   weather and alerts start with `async let`, but results are assigned only after
   all three succeed. A slower weather/alert response can therefore postpone the
   court result assignment. The tuple's error path also means one failure can
   prevent new court data from being assigned even if that request succeeded.
3. **Rain adds a sequential tail to successful initial loading.** After those
   three results, the store awaits rain assessments for the nearest up to 50
   courts. The API client sends batches of up to 12, awaiting each before starting
   the next: up to five rain POSTs. Splash dismissal waits for this tail too.
4. **Court caching already exists.** Place-matched court data younger than three
   days is restored from UserDefaults and marked stale. This cache contains no
   weather/rain/alert payload. The first-load splash still covers it while the
   network refresh runs, so a cache hit does not remove this initial wait.
5. **Foreground refresh repeats the broad store load.** Once initial loading is
   complete, scene activation starts another load unless one is already flagged
   in progress. There is no elapsed-time freshness check at that trigger. Actual
   transfers and server work depend on response caching; they were not measured.
6. **International courts and weather are fetched sequentially** before their
   successful values are published. Unlike the U.S. tuple, separate error handling
   can retain one successful result. Preserve that behavior in any future change.
7. **The public API client is an actor.** Network work awaits URLSession, and
   decoding/normalization run in that actor's methods. Do not describe all API
   decoding as main-thread work merely because the observable store is MainActor.
   Cache serialization and court filtering/sorting in the store are separate
   candidates for profiling; no CPU cost is established yet.

### Interpretation and measurement gaps

The successful U.S. loading dependency is approximately:

```text
start courts + weather + alerts concurrently
    → wait for all three → assign results
    → rain batch 1 → batch 2 → ... → batch 5 (depending on court count)
    → save cache → return from load → dismiss splash
```

This is a source-derived dependency graph, not a timing result. It establishes
that supplemental loading participates in initial screen readiness. It does not
establish which endpoint is slow, actual seconds saved, request overlap on a
particular device, or whether this explains all reported slowness. Network,
backend, rendering and device costs remain unmeasured. No new runtime profile,
benchmark, build or live API/database operation was performed in this step.

### Candidate improvements to evaluate after the baseline

- Decouple usable court/map readiness from supplemental weather/alert/rain
  completion while preserving all features and honest section loading/error states.
- Consider displaying validated cached courts during refresh; keep stale/fresh
  status explicit and maintain current place/country boundaries.
- Measure the sequential rain tail before choosing bounded parallelism or
  on-demand loading. Preserve assessment coverage and avoid increasing overall
  request volume, backend concurrency or weather-provider load without evidence.
- Evaluate foreground freshness/coalescing and international request overlap;
  preserve manual refresh, country-specific behavior and partial-success handling.

No optimization is approved, implemented or claimed faster by this review.

### Completion and next step

- [x] Confirm current architecture and native release boundaries.
- [x] Trace launch/splash readiness, court cache, U.S./international dependencies.
- [x] Record source-confirmed facts separately from hypotheses and timing gaps.
- [x] Update this document immediately on completing the step.
- [x] Step 2 community/account/Feed/Find Games source review completed below.


## Step 2 findings — community, account, Feed and Find Games

**Status:** Complete for source review. No implementation or runtime timing claim.

Evidence: `ios-app/NativeAccount.swift:85–228,266–340`,
`ios-app/CommunityAPI.swift:127–220`, `ios-app/PlayTogetherView.swift:39–131,275–345,761–894`,
and Step 1 root lifecycle hooks in `ios-app/ContentView.swift:163–184`.

- Community entry calls account refresh; root and community scene handlers also
  refresh on activation. `NativeAccountStore.refresh` uses generation checks to
  reject obsolete results but has no shared in-flight refresh task or freshness
  window. Once a refresh has started `auth/me`, a later generation does not itself
  cancel that network request. Multiple callers are confirmed; actual overlapping
  requests are a runtime hypothesis, not a measured count.
- Refresh restores credentials from Keychain and checks the session before
  requesting `auth/me`. Biometrics and provider-authorization guards are present.
  Preserve them; a speed change must not skip session verification or unlock.
- Successful account refresh assigns `player`, whose didSet creates a new
  `photoRevision` and invokes push account coordination even for the same player
  ID. Inspect downstream photo reloads and push deduplication in Step 4 before
  claiming how much extra work results.
- Public discovery and authenticated community transports are ephemeral with
  URLCache disabled; their requests bypass local response cache. No general
  coalescing or account-scoped response cache exists in these inspected clients.
  Both use a 20-second request timeout; this is not a guaranteed total flow limit.
- Feed and Find Games fetch one page for initial content, not every page. Additional
  pages append with stable game-ID deduplication. Feed's groups request runs in a
  separate task on entry; it is not an initial Feed-list dependency. Pull refresh
  awaits list then groups sequentially. Preserve manual pagination and filtering.
- Non-pagination reload clears games/groups immediately. Backgrounding clears
  content for authorization revalidation; activation changes reloadID. Reopening
  the full-screen community reconstructs its local view state. These paths can
  show loading again without an app-level community cache. Exact TabView
  retention/instantiation and inactive-tab request behavior need a runtime trace.
- A selected location suggestion can avoid another geocode. Free text search
  without a selected place awaits geocode before issuing the filtered games request.
- Generation/cancellation checks prevent obsolete results from replacing current
  list data. Any cache/coalescing work must retain account, query and scene guards,
  and must not expose previously authorized private content after revalidation fails.

**Candidates:** coalesce same-session account refresh; avoid photo revision churn
for unchanged profile content; scoped list reuse with explicit revalidation and
mutation invalidation. Verify these before adding caches or changing privacy rules.
**Next:** Step 3, My Games, details and maps. No new build or backend operation in
this source-review step.


## Step 3 findings — My Games, details and maps

**Status:** Complete for source review; actual user timings pending Step 5.
Evidence: `ios-app/NativeCommunityLists.swift:3–27,737–881`,
`ios-app/NativeGamesMap.swift:169–258,304–337`,
`ios-app/PlayTogetherView.swift:1030–1059,1215–1231,1439–1532`,
`ios-app/NativeGameParticipation.swift:450–493`.

- My Games initially loads one selected `games/mine` page through NativePagedStore;
  tab changes clear/reload it. More pages are user-driven. Source rows are retained
  on disappear via suspend to preserve NavigationLink identity; do not remove this
  safeguard while optimizing returning navigation.
- Maps independently refetch matching data rather than reusing the parent list.
  Feed/Find Games maps fetch every cursor page sequentially and publish markers
  only after completion. All-or-error behavior prevents partial results being
  presented as complete; repeated cursors throw rather than loop.
- My Games maps additionally fetch one game detail per distinct scheduled game,
  sequentially within each page, before moving to the next page. Critical request
  count is P + N for P schedule pages and N unique games, before row media. Marker
  publication waits for this entire chain. This is a confirmed scaling dependency.
- My Games map scope is Upcoming/Requests/Waitlisted only. Feed-only future-start
  filtering must not be applied to My Games. Map cards reuse schedule statuses;
  other map cards can request participation when a location card is rendered.
- Game detail fetch publishes its game before awaiting chat-unread loading, so
  chat is not a gate to the first game content. The unread check uses the chat
  page endpoint, not a lightweight count endpoint. Preserve that distinction
  when measuring initial detail content versus full supplemental completion.
- Participation controls perform a separate serial chain: participation, conditional
  participants, organizer requests, conditional waitlist, guests, game detail and
  final participation revalidation. The final state comparison guards changing
  permissions; data is published after validation. Up to seven requests can be
  involved depending on role/state. The parent already requested game detail,
  but removing this later read blindly would remove a revalidation safeguard.
- Attendance rows can fetch participants then load up to three private avatars;
  these are supplemental to text. Profile/cover transports are reviewed in Step 4.

**Candidates:** first optimize map detail reads with bounded concurrency and
cancellation while preserving request count and complete-result semantics. Consider
reusing validated list data for map bootstrap only with explicit completeness and
freshness rules. For participation, retain initial authorization and final
revalidation, but evaluate concurrency for reads permitted by the initial state.
A later additive API response could eliminate N detail requests; it is a separate
backend proposal requiring its own review, not an assumed native-only fix.
**Next:** Step 4, secondary flows, photos, polling and rendering. No source change.


## Step 4 findings — secondary flows, media and rendering

**Status:** Complete for loading-path source review, not a full functional audit.
Evidence: `ios-app/NativeCommunityLists.swift:402–435,1105–1144`,
`ios-app/NativeGroupDiscussions.swift:302–309,347–401`,
`ios-app/NativeGameChat.swift:428–434,561–610`,
`ios-app/NativeNotifications.swift:69–99,327–334,357–378`,
`ios-app/NativeGroupCover.swift:53–67,71–106,109–172`,
`ios-app/NativeProfilePhoto.swift:260–364`,
`ios-app/NativePushRegistration.swift:241–260,315–347`,
`ios-app/CommunityAPI.swift:43–53`, `OpenCourtsStore.swift:103–117`.

- Group membership details publish before a supplemental full Inbox read used to
  find unread discussion announcements. Players list loads before its blocks
  list. Neither supplemental read should be described as delaying first content;
  they extend full screen readiness and can duplicate requests made elsewhere.
- Chat polls after ten seconds between completed loads; discussions and Inbox
  use 30-second loops while active. Parent toolbar summaries also poll the full
  Inbox. Shared summary refresh uses generation protection but no in-flight
  coalescing. Root summary stops when community is presented; do not claim both
  parent loops always run together. Inbox overlay and community summary may still
  overlap; actual visibility scheduling requires runtime observation.
- Chat deliberately rebuilds retained history pages from fresh server responses;
  with more than 50 retained messages it can recheck full metadata. Discussions
  rebuild retained pages, then recheck group membership/archive state; multi-page
  replies also recheck the latest post response. Costs grow with retained pages.
  These protect removed/blocked private content; unsafe incremental merging or
  persistent message caching is not an acceptable shortcut.
- Profile avatars have only local visible-control image state, with no shared or
  persistent cache. Keys include actor, target, game context, global photoRevision,
  view refresh ID and scene. Leaving the view clears data. Successful account
  refresh always advances photoRevision, so it can trigger renewed avatar fetches
  even for unchanged identity/profile content. Actual transfer volume unmeasured.
- Public covers also disable response caching and clear local data on disappear.
  Each fetch generates a JPEG thumbnail up to 1200 pixels; artwork recreates
  UIImage from Data in body. Private photos use that same thumbnail transformation
  in the API actor and later UIImage construction in MainActor views. Profile
  sizes are much smaller, so image sizing/decoding merits profiling. Preserve MIME,
  size, redirect and authorization checks; do not introduce private disk caching.
- Push account coordination already guards unchanged session fingerprints and
  checking/busy states. Corrects any inference that every player assignment must
  cause a complete push registration/network round trip.
- Game start/date labels instantiate date formatters when computed; Feed filters
  by parsed date in a computed collection. Court filtering/sorting is a computed
  MainActor property read by multiple UI regions. These are concrete repeated-work
  sites, but CPU impact has not been profiled; do not prioritize a broad UI rewrite
  based on file size or these patterns alone.
- Lists generally use model IDs and page deduplication. No evidence from this
  review establishes identity churn as the primary loading bottleneck. Manual
  EnvironmentKey declarations in AppDesign have stable defaults; Apple's SwiftUI
  guidance recommends @Entry modernization, but that cleanup alone is not an
  evidenced loading-speed fix and is outside the initial optimization scope.

**Candidates:** session-scoped coalescing for duplicate authorized reads; avoid
unnecessary profile revision changes; small public-cover memory reuse after
reviewing invalidation; size-aware image preparation; consolidate Inbox reads
without changing unread/read semantics. Treat private media/content reuse as
security-sensitive and retain server revalidation. Profile view/formatter costs
before changing them. Do not simply slow chat polling or drop history/features.
**Next:** Step 5, local build/runtime measurements and explicit device/session gaps.


### Step 5 supporting check — backend cost boundary

While preparing runtime interpretation, inspected `../functions/api/rain.ts`
(read-only). The current handler samples each court separately for 1h/3h/6h NOAA
rainfall, with batches of ten per period and the three periods concurrent.
For 50 courts this can mean up to 150 upstream identify calls across the iOS rain
batches, assuming all sampling completes. This is a source-derived upper count,
not observed Production traffic. Responses are `no-store`; no per-court reuse is
implemented in that handler. Weather and alert handlers have separate cache
policies (weather commonly 1800s; U.S. alerts 60s).

Consequently, blindly running all five iOS rain batches concurrently may amplify
provider concurrency even with unchanged total request count. Prefer removing
supplemental rain from the court-readiness dependency while keeping current
assessment coverage and bounded work. Profile before changing provider scheduling.
No handler/configuration/database/deployment changes made.


## Step 5 findings — controlled simulator runtime baseline

**Status:** Local synthetic request baseline complete; full runtime baseline remains
partial. Physical-device, signed-in, CPU/memory and frame-accurate rendering
measurements remain open. No app/source/project/scheme changes or optimization
implementation were made.

**Setup and evidence:** November 30, 2026; native source at Git HEAD
`50cd802fc5c52be3ceb140ae85e09b9ca7e518a9`, with existing documentation-only
worktree changes preserved. Scheme `ios-app`, Debug, iPhone 17e simulator,
iOS 27.2 (24B8117), arm64, device UUID
`0387B316-1CF0-44E8-BEE1-C7517C003BCE`. Xcode BuildProject succeeded with no
errors in 15.077 seconds (build time is not app launch time). The initially
selected iPhone 17 was not used for app runtime; switched to the initially
shutdown iPhone 17e to avoid existing account sessions. No sign-in or Keychain
inspection/manipulation was performed.

The actual app ran with per-run Debug environment
`OPENCOURTS_NATIVE_API_ORIGIN=http://127.0.0.1:8769`, empty launch arguments
(`ScreenshotMockContent` OFF), and a loopback-only threaded Python fixture server.
Every fixture endpoint slept 200 ms and returned `Cache-Control: no-store`.
Courts were distinct synthetic venues; weather was valid but empty; rain was
synthetic dry assessments. No upstream weather/community/Production requests
were made by these API clients. Apple MapKit map tiles remain external/system
traffic and are outside the fixture timings. No authentication credentials,
private content, production data, precise user location or writes were needed.

**Measured metric:** Server monotonic elapsed time from receipt of the first
relevant request to completion of the last response. Includes gaps between
requests, excludes process launch before the first request and excludes final
rendering. These are controlled request-chain timings, **not actual launch or
time-to-usable-screen measurements**, and must not be presented as Production
latencies. Relaunches reused the same simulator/app container; only the first
50-court run started without this experiment's synthetic cached courts. No clean
install/cold-cache comparison is claimed. Three process relaunches per court
count and three independent map openings were captured.

| Synthetic case | Relevant requests per run | Request spans, seconds | Median, seconds |
| --- | --- | --- | --- |
| 0 courts | 3 overlapping GETs; no rain | 0.211 / 0.223 / 0.215 | 0.215 |
| 12 courts | 3 overlapping GETs, then 1 rain POST | 0.592 / 0.587 / 0.466 | 0.587 |
| 50 courts | 3 overlapping GETs, then 5 serial rain POSTs | 1.707 / 1.751 / 1.456 | 1.707 |
| Find Games map, two pages / two games | 2 serial discovery GETs | 0.410 / 0.407 / 0.419 | 0.410 |

**Confirmed observations:**

- Courts/weather/alerts GETs overlap in all nine launch samples. At 50 courts,
  the trio finished after 0.239 / 0.223 / 0.241 seconds; rain followed in five
  strictly serial batches of 12, 12, 12, 12, 2. Remaining request-chain duration
  after the trio was 1.468 / 1.528 / 1.214 seconds. This confirms supplemental
  rain extends completion substantially even with fast fixed-delay responses.
  Source already establishes splash awaits `store.load`; exact splash removal
  time was not instrumented. Retain the existing rain batch concurrency/load
  rather than increasing upstream pressure as the first fix.
- Signed-out community entry initiated both `/api/games/feed` and `/api/games`
  requests; their 200 ms responses overlapped. Selecting Feed issued another
  public Feed read. This establishes real dispatch beyond static analysis;
  authenticated account refresh duplication remains unmeasured.
- Public Find Games rendered a synthetic card and Load more; opening the map
  refetched both fixture pages sequentially, despite a first page already loaded
  in the list. Three map openings each fetched two pages, and hierarchy/screenshots
  confirmed two games and two markers. This validates page dependency/re-fetch
  cost; My Games per-game detail chains require a signed-in baseline.
- App stayed running; inspected signed-out map/discovery screens had readable
  controls and no obvious overlapping/truncated primary text. This was a narrow
  performance run, not a full visual/accessibility audit. Fixture-unimplemented
  provider challenge prefetches returned synthetic 404 responses; no actual
  authentication was attempted or measured.

**Private local artifacts (temporary, not Git):** fixture server, config and
monotonic request log at `/private/tmp/opencourts-ios-baseline-20261130/`
(`server.py`, `config.json`, `requests.jsonl`). Server was restarted once before
community/map fixtures, so monotonic values across that restart must not be
compared. Group samples by run ID. Launch analysis filters to courts/weather/
weather-alerts/rain; later public community requests share `0-3` run ID but are
excluded from that launch span. Xcode UI hierarchy/screenshots/logs are under
`/var/folders/f9/zp9bxcn162s728_11yqvm6d00000gn/T/ActionArtifacts/F04D006B-EFDD-4B5C-BD91-FC2F1B00CFBA/DeviceInteractionSynthesize/`,
with session prefix `Synthetic Performance Baseline Fresh Simulator` and timestamps
14:18:22 through 14:21:32. The two-marker map is visible in the 14:20:52 capture.
The BuildProject log is in the same artifact root's `BuildProject/` folder.

**Profiling limitations and next actions:** xctrace help and record help were
inspected per the profiling skill. `xcrun xctrace list templates` crashed with
NSCocoaErrorDomain 513 / POSIX EPERM creating
`.../C/com.apple.dt.InstrumentsCLI/path_manager`; a scoped elevated retry failed
identically. No Time Profiler trace, CPU ranking, memory baseline, energy result,
hang attribution or frame timings are claimed. No physical device was used.
Signed-in My Games/account refresh, permissions, photos, Inbox, chat, long history,
and network/offline/error matrices remain unmeasured; use an isolated synthetic
account fixture or owner-approved test session before validating those changes.
Current results support a prioritized plan, not performance acceptance or release.
**Next:** Step 6, prioritize court-first loading without dropping supplemental
features or increasing requests; define measurable before/after gates and preserve
open runtime gaps. Device session is closed and the experiment's own local server
is stopped after collection.


## Step 6 findings — prioritized plan prepared

**Status:** Complete: analysis synthesized into
[IOS_PERFORMANCE_FINDINGS_AND_PLAN.md](IOS_PERFORMANCE_FINDINGS_AND_PLAN.md).

The plan ranks court-first readiness first, then visible-tab loading and
same-session request coalescing, then bounded map improvements, followed by
measured media/participation work. Backend opportunities and unprofiled CPU
candidates are explicitly separated. Includes effort/confidence/risks, proposed
numeric gates, account/privacy correctness checks, request/concurrency safeguards,
Release-device baseline requirements and rollback/release boundaries.

Additional read-only backend evidence: `../functions/lib/my-games.ts` omits
coordinates and a full map DTO; a future summary requires more than adding two
coordinate fields. `../functions/lib/game-waitlist.ts:32–36` performs sequential
refreshWaitlist maintenance before returning Waitlisted data. These are future
API-review inputs, not new Production latency measurements or authorization to
modify those semantics.

No app Swift/project/scheme source diff, backend/database change, live send or
release was made. Local simulator build and fixture measurements are documented
in Step 5; no CPU trace or frame-accurate/physical/signed-in timing is claimed.
Continue updating this log after each later approved implementation stage with
before/after evidence. Recommended next action for owner review is Stage 1.


## Follow-up finding — action feedback and public caching

Owner reports a small noticeable wait after game-request/group actions and asks
whether non-private caching would help. Source review, November 30, 2026:

- `ios-app/NativeGameParticipation.swift:500–552`: management actions can first
  recheck participation, then await POST, then await the full participation load
  documented in Step 3. `busy` remains true through that reload. Thus the perceived
  action wait includes post-action revalidation, not just the mutation request.
- `ios-app/NativeGroupRequests.swift:101–147`: after approval/rejection POST, load
  requests group detail, request queue, then group detail again before publishing
  and showing success. This protects authority changes and request versions;
  server acknowledgement and final UI readiness are distinct milestones.
- `ios-app/NativeCommunityLists.swift:439–452`: membership actions clear protected
  detail/access state before POST, then reload. Preserve that clearing for actions
  such as leaving a group; keeping protected content visible would change privacy.

**Recommendation:** prioritize measuring tap-to-feedback, POST acknowledgement and
revalidated-control readiness separately. Show immediate pending feedback on the
affected row; report confirmed success only after authoritative acknowledgement;
keep further protected actions gated until permissions/state are refreshed.
Refresh only affected data where safe, coalesce identical reads, and investigate
an optional authoritative mutation response summary as a separately reviewed API
improvement. Never automatically replay an uncertain mutation or remove the final
permission checks solely for speed. Signed-in timing remains unmeasured.

**Public caching:** court data is already cached for three days, but startup
covers it until the broad load completes. Make that existing cache useful first.
Public court metadata, public group covers and correctly keyed place suggestions
are candidates for bounded reuse with explicit expiry/invalidation. Weather and
alerts need their own short freshness policy respecting response headers and
location; cache hits must not be presented as current safety information without
freshness context. No fixed new TTL is approved here. Public game data can still
be volatile: capacity, cancellations, requests and availability must be refreshed
and server-checked before actions. Caching public metadata alone will not resolve
the POST-plus-private-revalidation chain. No cache or UI/API code changed.


## Follow-up finding — slow chat sending

Source review after owner reports the Sending state is slow:
`ios-app/NativeGameChat.swift:511–557`, `../functions/lib/game-chat.ts:45–58,74–87`,
and `../functions/lib/content-moderation.ts:211–242`.

Sending first GETs the full chat page to validate access/room/canSend, then POSTs
with a stable clientId. Backend POST performs authorization/rate-limit checks and
awaits content moderation before its database batch/save acknowledgement. Native
code clears sending after that acknowledgement, then awaits load to reconcile
messages (which can rebuild retained history). Thus Sending duration covers the
preflight GET and POST, while display of the confirmed message can additionally
wait for readback. Do not incorrectly attribute the post-acknowledgement readback
to the sending Boolean itself. No signed-in latency or provider duration measured.

Prioritize sender-only in-memory pending feedback keyed by the existing clientId;
mark Sent only after valid server acknowledgement, reconcile server history without
unnecessarily blocking the composer, and preserve rejection/edit/retry semantics.
Use the same clientId for uncertain retries; do not auto-replay messages or claim
recipient delivery from a save acknowledgement. Evaluate existing GET state=1 for
a lightweight preflight only after verifying validation/metadata requirements.
Measure preflight, moderation, persistence/notification-event creation, ack and
readback separately; retain moderation and authorization. Public caching will not
shorten the required moderation/write path. No real message sent or API changed.


## Verification pass requested — actions, chat, startup, duplicate work, maps/cache

Owner requested checking all proposed areas. This is verification/analysis, not
approval to implement or release optimizations. Continue without per-step questions.

| Check | Status | Evidence |
| --- | --- | --- |
| A. Game/group action feedback and revalidation | Source check complete; legacy test fixtures need maintenance | Findings below |
| B. Chat sending, lightweight preflight and moderation | Complete: local backend/model checks | 59 existing tests, five controlled probes and eight Swift model checks pass |
| C. Startup and existing public court cache | Complete: targeted simulator scenarios; persistence gap remains | Delayed/failing supplemental requests below |
| D. Duplicate/offscreen community requests | Complete: signed-out runtime | Findings below; authenticated scope unmeasured |
| E. Map reload/pagination | Complete: public later-page failure/retry runtime | Prior three openings plus failure probe below |
| F. Public cache policy and final recommendations | Complete: source and focused tests | Five existing cache tests pass; policy below |
| G. Notification Inbox loading | Complete: source and local backend probe | Authenticated device timing remains open; findings below |

### Check A — game/group action results

Native source review reconfirms busy state includes permission checks and post-POST
reload. Group approvals perform POST then three serial reads; member removal uses
similar before/queue/after revalidation; role changes first search current members
(possibly multiple pages), check current group authority, then POST and dismiss.
Evidence: `ios-app/NativeGroupRequests.swift:101–147`,
`ios-app/NativeGroupMembers.swift:155–202`, `ios-app/NativeGroupRoles.swift:143–201`,
`ios-app/NativeGameParticipation.swift:450–552`. No artificial fixed sleep was
found in these inspected mutation methods. Network/service waits accumulate;
actual signed-in timing remains open. Do not confuse a slow state refresh with
proof the write itself is slow.

Verification exposed stale local test fixtures: unmodified games/groups suites
reported 255 failures and three passes, largely before action assertions, because
explicit old migration lists omit columns now used by session handling. No app
code was changed to hide the failures. In an isolated temporary checkout, loading
all current migrations yielded 58/58 game tests and 188/200 group tests passing.
Eleven remaining group failures tried to create already-applied discussion tables;
one player-locality expectation still failed and needs separate fixture/behavior
review. A narrower migration-only diagnostic passed 242/258 but lacked newer
notification tables for other tests. Neither diagnostic makes the original suite
green or proves full native UI acceptance.

Raw JSON reports are private temporary files:
`/private/tmp/opencourts-actions-current-schema.json` and
`/private/tmp/opencourts-actions-minimal-schema.json`; isolated fixture edits only
under `/private/tmp/opencourts-ios-action-diagnostics`. Main workspace source/tests
were untouched. This test-infrastructure issue is separate from observed app waits.

Recommendation remains immediate pending feedback plus authoritative completion
and targeted refreshes; do not remove version/role/capacity checks. Consider
post-action permission/readiness as a separate measured phase. No live action run.


### Check B — chat sending verified locally

Unmodified `tests/game-chat.test.ts`: **59/59 pass**, including permission,
moderation, retry deduplication, rate-limit, group/series and capacity behavior.
The suite uses all current migrations, in-memory SQLite and mocked moderation.
No real provider request or live message was sent.

Five additional temporary probes against the actual handlers passed. They were
appended only in `/private/tmp/opencourts-ios-action-diagnostics`, not committed
or added to the main workspace. For one sample at each injected provider delay:

| Mock moderation delay | Local POST-to-acknowledgement time | Result |
| --- | --- | --- |
| 0 ms | 10.82 ms | 201 saved; retry 200, one saved message/provider call |
| 200 ms | 206.15 ms | Same deduplication behavior |
| 600 ms | 603.16 ms | Same deduplication behavior |
| Primary failure, 200 ms fallback | 204.43 ms | Fallback awaited; 201 saved |

These are local handler timings, not iPhone/network/Cloudflare/provider latency;
no p95 or normal real-world send time is inferred. They confirm the provider wait
is on the acknowledgement path. Source uses 5.5-second primary timeout and a
separate 5.5-second fallback wait; a slow/failing primary followed by fallback can
extend sending substantially, but this has not been observed on Production here.

Existing GET `chat?state=1` was compared to full chat after seeding synthetic rows:
full response 4,358 bytes and nine prepared statements versus 251 bytes and seven
for state-only. It retains identical available/expired/viewerId/roomId/canSend/
expiresAt fields and returns empty message/audience arrays. Counting includes
handler/session prepared statements in this fixture; it is not measured D1
billing/read cost. This is lower-payload/lower-statement preflight using an
existing API, not a proposal to remove permission checks or bypass moderation.

A standalone Swift 6.4.2/macOS 27 probe compiled the unchanged native model source
from NativeGameChat.swift. **Eight checks passed**: state-only page validation,
empty array acceptance, wrong actor and missing-message rejection, stable retry
encoding with trimming, empty text rejection, UTF-16 limit rejection and denied
page handling. No app UI, network, Keychain or schema was involved. Native send UI
still needs an isolated signed-in scenario before changing it.

Artifacts: `/private/tmp/opencourts-chat-current-check.json`,
`/private/tmp/opencourts-chat-performance-probes.txt`,
`/private/tmp/opencourts-native-chat-model-probe.swift`.

**Recommendation strengthened:** use existing lightweight state for pre-send
validation in a future approved native change; add a sender-only Pending row,
confirm Sent at acknowledgement and reconcile afterward. Keep clientId retry
identity, rejection editing, all authorization checks and moderation. No native
or backend implementation changed in this check.


### Check C — startup delay and supplemental failure runtime

Completed targeted unchanged-app scenarios on the same iPhone 17e/iOS27.2 Debug
simulator, with screenshot mock OFF and loopback origin `http://127.0.0.1:8773`.
No app code, scheme, defaults or Keychain data was edited. One sample per scenario;
these are controlled dependency probes, not normal Production latency estimates.

- With 12 synthetic courts and 20-second rain delay, three initial GETs finished
  in 0.216 seconds; the rain POST then ran 20.006 seconds, giving a 20.306-second
  request span. At 14:40:15 and14:40:31, hierarchies contained 12 courts/markers
  behind the overlay, but screenshots showed only the full-screen splash. This
  directly confirms rain blocks visible access despite court data being ready.
- With courts delayed 12 seconds and weather 15 seconds, the 15.229-second total
  span included the later rain request. Splash remained visible during the wait;
  after all responses,14:40:51 capture showed court UI. This reconfirms the trio
  cannot publish courts until weather/alerts complete.
- With successful courts/weather and 503 alerts, the trio completed in 0.213 seconds,
  no rain request followed, and the hierarchy retained 12 cached courts with the generic data-unavailable
  error. Supplemental alert failure therefore fails the combined refresh; stale
  courts are preserved when a valid cache is restored.
- Persisted court-cache restoration was observed in the alert-failure run
  (12 courts retained despite no new court publication). The separate delayed
  weather run did not restore it: an early capture of
  the delayed-courts relaunch showed 0 courts despite prior successful synthetic
  runs. InstallAndRun/container persistence or defaults flush could be involved;
  no cause is attributed, and no cache key was cleared. Previous wording about
  the container being reused does not prove a valid cache was restored. The
  rain case proves already-loaded courts are masked; cache availability is inconsistent across these tool-driven reinstall/relaunches
  and needs a controlled non-reinstall probe before acceptance.

Artifacts: `/private/tmp/opencourts-ios-baseline-20261130/server-checks.py` and
`checks-requests.jsonl`; Xcode DeviceInteractionSynthesize artifact root from Step5,
session prefix `Synthetic Extended Performance Checks`, captures14:40:15,
14:40:31,14:40:35,14:40:45,14:40:51 and14:41:01. Hierarchy can expose views
under the splash; screenshot evidence is required when claiming visible content.
Next: Check D public duplicate/offscreen dispatch.


### Check D — duplicate/offscreen public community dispatch

Completed one controlled entry → Feed → Find Games → Courts → reopen sequence
on the unchanged simulator app/local fixture from Check C. Entry selected Find
Games in the captured hierarchy, yet dispatched both public endpoints. No account
or private API behavior is inferred.

| Navigation trigger | Feed GET count | Find Games GET count |
| --- | --- | --- |
| Initial Play Together entry, Find Games selected | 1 | 1 |
| Switch to Feed | 1 | 0 |
| Switch back to Find Games | 0 | 1 |
| Close to Courts, reopen community | 1 | 1 |

Six public discovery reads occurred across this short sequence; switching back
reloaded the previously visited tab, and reopening reloaded both. First-entry
requests overlapped over a 0.335-second server request span; reopen overlapped
over 0.247 seconds (fixed 200 ms responses). These are not tap-to-render times.
The Feed read while Find Games was selected confirms offscreen work; it does not
by itself prove every eager load should be removed, since initial selected-tab
transitions and freshness requirements must be preserved.

Evidence: `checks-requests.jsonl`, run IDs `D-entry`, `D-switch-feed`,
`D-switch-find`, `D-reopen`; UI captures14:41:32–14:41:59 in the Step5 artifact
root, session `Synthetic Extended Performance Checks`. Signed-in account refresh,
Inbox overlap, notification summaries and private media coalescing remain gaps.
Next: Check E later-page map failure behavior.


### Check E — public map later-page failure and retry

Previous Step5 three successful openings already establish repeated full two-page
fetching. Added one unchanged-app failure/retry scenario with first page 200,
second page 503, fixed 200 ms each. Two sequential requests took 0.434 seconds from
first request receipt to last response. Captured UI showed "Couldn't load games"
and "Try again", with no synthetic game marker or misleading complete one-game
result. This preserves all-or-error semantics when a later page is unavailable.

After restoring the second page to 200, tapping Try again fetched both pages
again and the hierarchy showed 2 games/two markers. This is one recovery sample,
not comprehensive error coverage. Repeated-cursor and signed-in My Games detail
failure paths remain untested at runtime; do not remove their source guards.
No crash or obvious unreadable/overlapping primary controls appeared in these
captured error/recovery screens.

Evidence: `checks-requests.jsonl`, runs `E-page2-fail`, `E-retry-ok`; captures
14:42:14,14:42:22,14:42:30 and14:42:31 under the Step5 artifact root/session
`Synthetic Extended Performance Checks`. Timing remains server request-chain
span, not actual UI readiness. Only the local fixture origin was used. Session
closed, own fixture server stopped, original Any iOS Device destination restored.
Next: Check F public cache policy/source and final recommendations.


### Check F — public caching policy and final boundaries

Existing edge responses already allow public caching: courts six hours; weather
30 minutes; supported weather alerts 60 seconds (unsupported-area response 30
minutes). Rain assessments are explicitly no-store. Edge-cache read failures are
misses; writes are scheduled with waitUntil when available and failures contained.
Do not extend safety-related freshness or cache no-store rain merely to improve
startup. Native court persistence already exists with a separate three-day,
place-matched policy; show its age/refresh state and validate actual restoration
without tool-driven reinstall before relying on it.

Ran unchanged tests/edge-cache.test.ts and tests/court-browser-cache.test.ts:
5/5 pass. The latter validates the WEBSITE's sessionStorage behavior, not native
iOS cache correctness. Source: functions/api/courts.ts, weather.ts,
weather-alerts.ts, rain.ts and functions/lib/edge-cache.ts. Output:
/private/tmp/opencourts-public-cache-check.txt.

Prioritize rendering existing courts sooner, selected-tab loading and same-session
request coalescing. These can reduce waiting without new database tables, writes,
or migrations. Private Inbox/chat bodies need separate authorization/invalidation;
public caching does not accelerate required moderation or mutations. No new TTL,
API, concurrency increase or implementation was introduced.

### Check G — notification Inbox loading

Added at owner's request. Source review: NativeNotifications.swift:61–99,
163–428; PlayTogetherView.swift:120–129; functions/lib/notification-inbox.ts;
game-waitlist.ts:26–30 and category helper functions.

- The badge summary fetches the entire games/notifications response, then retains
  only actor/unread count. Inbox opening independently fetches that same response;
  there is no shared in-flight request or shared authorized list snapshot.
- Inbox clears its list on disappearance/inactive/account changes and fetches on
  entry. A fresh empty view waits for the whole response. Refresh while visible
  normally retains rows; errors deliberately remove private rows. Both the Inbox
  and community summary have 30-second refresh loops. The community loop has no
  inboxPresented guard: overlapping private reads are possible, not device-measured.
- Marking one update read is POST then full Inbox GET. Mark-all uses one sequential
  POST per selected non-chat update, then full GET. It is explicitly not atomic;
  uncertain writes stop and report confirmed count. Chat is excluded from bulk
  update clearing. Preserve these semantics.
- Backend notificationInbox awaits ten category helpers sequentially, sorts all
  category results and returns newest 100. Helpers add schema/access queries.
  This same set defines the APNs badge: a raw unread COUNT across tables would
  change semantics and could include inaccessible/expired notifications.
- waitlistNotifications first finds up to 100 distinct waitlisted group games for
  the actor's active group memberships (not just the actor's own waitlist rows),
  then awaits refreshWaitlist per game before selecting visible offers. This read
  path may maintain business state. Review separately; do not simply remove it,
  memoize offers, or increase refresh concurrency/frequency.

Controlled probe in the detached diagnostic worktree, current migrations,
in-memory SQLite and synthetic sessions/game/chat: one test passed. Warmed schema
checks, then injected 10ms into each actual statement operation. A single-chat
Inbox used 14 prepared statements, peak concurrent operations 1, elapsed154.47ms,
one returned row and zero write statements for THIS fixture with no waitlists.
The test also removed participation and confirmed the chat notification vanished.
This demonstrates sequential dependencies and preserved access filtering, not D1
read billing, real-device delay, or proof that other Inbox cases are read-only.
Artifact: /private/tmp/opencourts-inbox-performance-probe.txt. Temporary probe only;
no tests/app code added to the user's worktree and no real notifications read.

Recommended order: coalesce identical in-flight badge/Inbox reads in an
account/session-scoped native store; make one visible owner responsible for
polling; avoid redundant refresh after a confirmed mutation when an authoritative
result supports it. Preserve clearing on access failure, logout/lock/account
change and revalidate destinations. Any retained private snapshot requires an
explicit freshness/revocation policy; no private disk cache recommended. If still
slow, measure category timings/query plans and waitlist maintenance first, then
review a separate API change (bounded batch read acknowledgement/count contract).
Do not blindly Promise.all every category or introduce analytics writes.
Authenticated Inbox tap-to-first-row, large-history/mixed-category and concurrent
badge behavior remain runtime validation gaps. No speedup claimed or deployed.


## Stage 1 implemented and locally verified — November 30, 2026

Authorization: owner asked to move toward improvements, with earlier direction to
work sequentially without asking after each step. Owner then confirmed frontend
scope. This stage changes only native iOS source plus checks/docs; no website,
backend, schema, data, secrets, configuration or release change.

Implemented court-first publication and cached-result readiness; independent
court/weather/alerts/rain loading; section-specific failure banners; structured
child loads and request-generation/cancellation guards after every await. Court
success writes the existing local cache immediately. Old-location results are
cleared even for U.S.-to-U.S. changes. Court failure exposes retry instead of holding
the splash. Generic refresh waits for all sections, while map and court-list
search indicators stop when courts finish. Rain API batching is unchanged.

Xcode BuildProject passed10.847s before final wording/court-list indicator edits;
final build is recorded below. Live diagnostics initially zero issues in both
changed Swift files. Seven Swift Testing checks passed in isolated macOS harness
using production loading code with iOS location UI methods omitted. Harness file
PerformanceTests/run.sh, tests PerformanceTests/CourtLoadingTests.swift. No iOS
target/scheme/build setting change. A first harness attempt hit cache permissions,
then iOS-only CLLocation availability; harness uses temporary cache/build paths
and omits those platform methods. No app code was altered to accommodate macOS.
Output /private/tmp/opencourts-stage1-swift-tests.txt.

Device-interaction verification (synthetic loopback8777; screenshot mock OFF;
iPhone17e/iOS27.2; no real session/data):

| Case | Evidence/result |
| --- | --- |
| 50courts, weather12s, rain2s per batch | Light screenshot14:47:22 shows map/courts with no splash/search spinner while supplementals remain pending. Exactly8requests; five sequential rain batches12/12/12/12/2. Full request span12.008s, court response about0.205s. No claim of exact UI readiness timestamp. |
| Weather and alerts503 |12courts retained, readable Retry/banner; light14:48:05 and dark14:48:15 captures;4requests0.482s including rain. |
| Zero courts, weather8s | Dark map shows0courts14:48:20 before weather completes, no splash/search spinner;3requests8.004s. |
| Court503 after cached zero result | Dark error/Retry0courts14:48:32, no splash;3requests0.218s. Cached empty-result banner wording refined to court results afterward. |

Artifacts: /private/tmp/opencourts-ios-baseline-20261130/server-stage1.py and
stage1-requests.jsonl. Xcode DeviceInteractionSynthesize common artifact root from
Step5, session prefix Stage One Court Readiness Verification. Session/server closed,
light appearance and original Any iOS Device destination restored. Physical/signed-in
and Instruments gaps remain; no accepted real-world speedup or native release.


Final Stage1 native build after section-indicator/wording/screenshot-readiness edits:
BuildProject success5.407s, no errors, BuildProject-Log-20261130-145114.txt.
Owner requested explicit plans/status for every implementation step. Created
IOS_PERFORMANCE_IMPLEMENTATION_TRACKER.md with per-step changes, safeguards,
validation gates, status, remaining acceptance and next-agent starting action2A.
Links added to the main native handover, worklist and findings/plan.


## Stage 2A in progress — selected community discovery loading

Owner requested the next step. Marked2A In progress in the implementation tracker
before source changes. Scope: PlayTogetherView.swift only, plus performance docs.
Preserve stage1, existing transports, filters, pagination and fresh tab returns.

Implemented explicit selected-tab input for Feed/Find/Groups; block discovery on
never-selected tabs. An unknown initial account waits for the initial tab decision;
an already-known actor may load the selected Feed immediately while the existing
account refresh proceeds. Child task identity includes selection, actor and scene;
on deselection invalidate generations, loading and retained rows without resetting
applied filters. Keep a fresh fetch on every return/reopen; no availability TTL.
Account refresh coalescing and Inbox polling remain steps2B/2C, not bundled here.

Initial BuildProject passed7.6s (BuildProject-Log-20261130-145411.txt). Synthetic
signed-out navigation now produces4discoveryGETs vs6baseline: initialFind1, Feed1,
Find1, reopenFind1. No initial/reopen hidden Feed read. Selected hierarchy correct.
Pagination/errors/filter/rapid-switch/foreground/light-dark checks are in progress;
not marked complete until evidence is recorded. A subsequent known-actor readiness
refinement preserves the same signed-out behavior; final build pending.


### Stage 2A completed locally — public discovery validation

Final BuildProject passed6.111s, no errors (BuildProject-Log-20261130-145812.txt).
Final source includes known-actor initial readiness (do not await repeated account
refresh to start a known actor's selected Feed) and selected/scene-keyed debounced
city/group autocomplete. These two refinements compile but were not in the running
signed-out simulator build; signed-in and autocomplete runtime acceptance remain open.

| Controlled navigation/check | Discovery requests | Result |
| --- | --- | --- |
| Entry → Feed → Find → Courts → reopen |4total vs6baseline | Find1, Feed1, Find1, reopenFind1; no hiddenFeed entry/reopen |
| Load more on two-page Find |1additional cursorGET | Both synthetic cards rendered, cursor preserved |
| Doubles then reset |2FindGETs | format=doubles then format=any |
|503 then recovery / Try again |1failed +1successful per probe | Error/retry displayed; successful retry restores results |
| Feed delayed6s then switch Find |1Feed +1Find | Find remains selected, no late Feed replacement/spinner |
| Pull refresh |1FindGET | Existing refresh behavior preserved |
| Background/foreground return |1FindGET | No duplicate discovery/hiddenFeed |

Light/dark captures reviewed, no new layout issue. Existing root court/weather/
alert/rain refresh contributes4other public requests on foreground while community
is displayed; unchanged and excluded from discovery savings. Potential future
visibility optimization, not claimed fixed by2A. No TTL introduced: every selected
tab return/reopen still revalidates; no private-data caching or API/database edit.

Artifacts: /private/tmp/opencourts-ios-baseline-20261130/server-stage2.py and
stage2-requests.jsonl. UI session Stage Two Selected Tab Verification,
14:54:45–14:57:21 in common Step5 DeviceInteractionSynthesize artifact root. Root
recounted entry/feed/find/reopen: one respective discoveryGET each. Device session
and own loopback server closed, light appearance and Any iOS Device restored.

Stage2A marked complete locally for public flows, with signed-in/private-feed,
autocomplete/geocoding, physical-device and exact latency acceptance explicitly
open. Next tracker step2B is account refresh coalescing. No commit/push/release.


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

Public simulator artifacts: `/private/tmp/opencourts-stage2c-public/requests.jsonl`
(and server.py/config.json). Across three launches/navigation:19requests = courts,
weather, weather-alerts and rain4each, games2, groups1; notification requests0.
This is a signed-out regression count, not a before/after speedup. Captures under
`/var/folders/f9/zp9bxcn162s728_11yqvm6d00000gn/T/ActionArtifacts/7DE7BA25-6C62-45D2-AAE1-D6E6CB2C6635/DeviceInteractionSynthesize/`,
prefix `Stage Two C Public Lifecycle`: light map15_47_21_565, Find15_47_29_693,
MyGames15_47_43_208, Account15_48_11_262, final-source dark map15_48_47_853,
dark Find15_48_54_984, restored light15_49_15_576. Navigation/background/foreground
showed no crash or visible layout issue; no physical timing claim.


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


## Stage 2C signed-in synthetic UI acceptance — November 30, 2026 (interim evidence)

Owner explicitly requested the remaining runtime checks. Device verification uses
real app views on iPhone17e/iOS27.2 with loopback-only HTTP fixtures and a temporary
Debug/simulator/in-memory credential adapter at the Keychain boundary. The adapter
requires the explicit fixture flag and local origin; no real credential is used.
Push settings intentionally fail locally before installation-Keychain access or
registration. Repro tools live in PerformanceTests/InboxUIFixtures; raw state,
logs and source backup live outside the repository. Source restoration and a final
normal build are required before this verification is closed.

Interim evidence: root notification GET15:59:46 and tick16:00:16; Inbox entry16:00:41
and tick16:01:13 show one timer owner, without a second root tick. Single-read
synthetic-0 POST200 followed by fresh GET changes header4→3. A reset bulk snapshot
posts synthetic-0=200 then synthetic-1=503, stops, and never posts chat2 or later3.
UI shows partial confirmation, unavailable unread count and clears uncertain rows.
Periodic GET revalidation remains allowed; it is not mutation replay. Opening a
pushed destination resumes the badge owner, with GET16:02:36 and16:03:08; hidden
Inbox does not add a second loop. This is the intended visibility handoff.

A fixture initially used invalid game IDs and was rejected locally; corrected
UUID IDs were necessary to reach the server. A real fixture game-detail403 at
16:03:44 shows a current error with no stale detail. GET503 at16:03:54 clears rows,
disables mark-all and shows explicit refresh; toolbar refresh16:04:00 recovers.
History16:04:13 shows the archived cancelled row only. Corrected observed singular
partial-result wording to "1 update confirmed read"; final-source recheck follows.
These are local synthetic functional/request-count results, not Production or
physical speed measurements. Final results/restoration/build will follow below.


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


## Stage 3 — baseline and bounded map-detail implementation, November 30

Stage2C runtime acceptance is closed locally; user requested proceeding. Current
source confirmed serial schedule-page→detail1→detail2…→next-page loading. Synthetic
signed-in iPhone17e baseline (100ms/page,400ms/detail), list reads excluded:

| Scope | P+N | Peak details | Server chain |
| --- | --- | --- | --- |
| Upcoming2 games | 1+2 | 1 | 0.920s |
| Requests6 games | 2+6 | 1 | 2.662s |
| Waitlisted6 games | 2+6 | 1 | 2.670s |

Six UUIDs ending001–006 and six court markers were present; cards showed Organizing,
Awaiting approval and Place offered. Public map baseline: page-two503 P2 N0=.215s
shows error without partial markers; retry P2 N0=.213s returns6markers; repeated
cursor P2 N0=.209s fails closed. Fixture scripts: PerformanceTests/MapsUIFixtures;
raw log /private/tmp/opencourts-maps-ui/requests.jsonl. Baseline screenshot prefix
Games Map Serial Baseline:16_16_49_897,16_17_17_627,16_17_55_835,16_18_25_596,
16_18_40_487,16_18_44_032. Independent dark baseline:
/private/tmp/opencourts-maps-ui/baseline-dark-waitlisted.png.

Decision: native-only structured detail concurrency capped at2 per page. Pages
stay serial; successful completed flows keep P+N. The loader returns only a full
snapshot, maintains order despite completion order, deduplicates within/across
pages, rejects wrong IDs and repeated cursors, cancels siblings on error, and
checks view validity/cancellation before dispatching more. Same-session epoch and
credential are pinned across every schedule/detail GET; generalized the existing
notification helper name to authenticatedReadSession without behavioral change.
Map tasks now clear private data on disappearance/lock and suppress late errors.
Public list-cache reuse is deferred: no shared exact-query snapshot ownership/
freshness contract exists today, and no TTL is introduced to chase request savings.
No schema/data migration or backend/API contract change is required.

Initial candidate native build passed9.846s, zero errors,
BuildProject-Log-20261130-161952.txt. Focused Swift harness passes45/45 across2suites:
35prior account/Inbox tests and10map-order/bounds/failure/cancellation/scope tests.
On a failed/canceled flow, one already-started sibling can finish remotely despite
local cancellation; concurrency2 is per load, not a global server guarantee across
rapid reopen. No Production/physical speedup, CPU, memory or energy claim. Candidate
simulator before/after verification and final normal build are still in progress.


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

Profiling retry: `xcrun xctrace help` and `help list` succeed, but
`xcrun xctrace list templates` terminates before discovery with Cocoa 513 /
POSIX 1 while creating InstrumentsCLI `path_manager` in its cache directory.
No trace was recorded and no CPU/frame/peak-memory measurement is inferred.
Profile-photo settings follow-up now pins its visibility GET to the starting
session and checks activity/generation/cancellation before dependent image dispatch;
Xcode file diagnostics report zero issues. Candidate simulator check and final
normal build remain pending at this checkpoint.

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


### Stage5B candidate — November30,20:48

Baseline simulator empty-history send: full preflight0.405356s/380bytes, POST5.002453s/56response bytes/87body bytes, history3.005612s/614bytes, chain8.450618s. Sending footer persists through history. Candidate uses state=1, immediate sender-only Sending row and validated acknowledgement receipt before authoritative history. NativeChatSendFlow isolates preflight→POST with current room/viewer/expiry/canSend validation, stable immutable retry body/clientId, lifecycle checks and ack validation. Chat reads/preferences/writes pin session epoch/fingerprint. Old operation completion cannot clear a newer send state. No automatic replay, retained private cache or backend changes.

Candidate normal compiler diagnostics zero; BuildProject8.914s/zero errors before UI. Harness initially lacked accessChanged in its inert CommunityError fixture; corrected test fixture.68/68 Swift Testing checks pass (60prior+8chat tests, including6preflight parameter cases), `/private/tmp/opencourts-stage5b-checks.log`. Existing59chat backend tests pass. Candidate simulator shows immediate inlineSending20:47:47 and Sent20:47:57 before history20:47:58; rapid doubletap dispatches1POST. Candidate retained-history statepreflight294bytes versus prior full614bytes; baseline history differs, so no total-byte/latency comparison yet. Fault/appearance/lifecycle gates still in progress.


### Owner steering — closed chat end notices, November30

Owner requests an end-of-conversation message when chat is disabled by game cancellation or the24-hour reply window. Implemented native footer using the lifecycle-message style, after retained history. Chat response has no cancellation reason; when available/nonexpired chat explicitly reports canSendfalse, a session-pinned game detail GET confirms cancellation. Cancelled status has priority; nonsseries closesAt elapsed gives the24-hour wording; otherwise show generic read-only wording (e.g. missing display name must not imply cancellation). No added game request for sendable chat. Footer is derived presentation, not a synthetic persisted/delivered message or read-cursor event. Refresh replaces rather than appends footer; clear on lifecycle/error. Empty closed chats omit the invitation to start messaging.

69/69focused checks pass, including cancellation/deadline/read-only/series/expired/unavailable notice cases. Finalinstalled simulator closure/appearance and no-write-on-preflight checks are in progress. No API/backend/schema or release changes.


### Stage5B complete locally — November30,20:59

Finalcandidate:69/69focused Swift Testing checks pass and59/59existing backendchat tests pass. Simulator pendingSending→validatedSent→authoritativehistory works; rapidtap1POST;422retainseditabletext; lost503ack+explicitretry keepidenticalclientId/body andone savedmessage; malformedack neverconfirms; history503 clears privatecontent without resend;403 clears andexplicitrefresh recovers. Close during15sPOST and Home during15sPOST each allow only alreadydispatchedwrite andzeroobsoleteackfollowupGET; foreground conservative explicitretry uses sameid. No automaticwrites.

Closure24-hour/cancelled notices rendercorrectly light/dark, cancellationpriority confirmed, activechat removesnotice. Finalpreflightread-only scenario20:58:26blocksPOSTwith onlymainerror/noattempt;20:58:38freshclosednotice hasnoredfooter;20:58:46activechat restorescomposer withoutstalenotice/error. Genericreadonlydoesnotinventcancellation; seriesdeadlineisnot24-hourrule. These are native displaynotices, no persistedservermessage.

Normal NativeAccount restoredexactly SHA256f205bcbc069265a75249e269bc705caa90b3379910828aaa2dc53e3ab15ba644; BuildProject5.546s/zeroerrors, BuildProject-Log-20261130-205925.txt. Fixtureadapterreapplied onlyfor nextStage5C UI baseline.69testlog `/private/tmp/opencourts-stage5b-checks-final.log`; conversationrawlog `/private/tmp/opencourts-conversations-ui/requests.jsonl`. Match claim limitedtopreflightpayload/noaddedrequests forsendablechat; moderationlatencyunchanged. Broaderliveprovider/account/device acceptance remainsopen. Stage5C startsbaseline now. No remotechange/commit/push/release.


### Stage 5C candidate checkpoint — November 30, 21:04

Initial thread entry now starts 5 avatar GETs (header plus replies 6–9), compared with 51 before scrolling in the baseline: 46 fewer requests, or 90.2% fewer in this exact initial window. These are synthetic 404 avatar responses; no image decoding, physical CPU or whole-navigation savings are implied. The same first 50 replies remain 16,806 JSON bytes, 0.405629 seconds versus baseline 0.404654 seconds. No history-response latency improvement is claimed.

Owner also requested compact reply spacing. Options move into the author header, reply padding/spacing are reduced, and reply avatars are 32 points. Like/menu controls retain 44-point tap targets; three reply headers fit in the captured viewport versus two before, with no overlap or clipped content. Reply rows keep stable post IDs and individually participate in List visibility.

The production discussion loader preserves fresh retained-page reconstruction, order, duplicate/cursor checks, final membership validation and latest-post revalidation after multi-page replies. It checks cancellation/current screen after every await. Page and membership requests pin the starting session; the parent group detail/unread reads now use the same session guard without changing count or unread semantics. New visibility ownership stops hidden polling/manual follow-ups.78/78 focused Swift Testing checks pass (69 prior plus 9 discussion loader tests), including order, current post lock, invalid cursor/duplicates, cancellation, membership loss and later-page failure. Log: `/private/tmp/opencourts-stage5c-checks.log`.

Candidate pagination shows replies 1–55 in ascending order and keeps the original older-page/latest-post request shape. History503 clears private content and explicit refresh recovers. Permission/lifecycle/appearance checks remain in progress before final source restoration and build.


## December 1 final continuation checkpoint

The concise current record is [IOS_PERFORMANCE_CURRENT_HANDOFF.md](IOS_PERFORMANCE_CURRENT_HANDOFF.md). Stages 5A–5C are complete locally, including owner-requested closure notices and compact replies. Initial discussion avatar requests fell from 51 to 5 in the matched synthetic entry window. A lazy-row Like reappearance regression was reproduced and fixed. Final normal source build passes in 6.601 seconds with zero errors (BuildProject-Log-20261201-074121.txt); 79 focused and 7 court Swift checks pass; existing chat/discussion backend checks passed 59/37 locally. NativeAccount is restored exactly to f205bcbc069265a75249e269bc705caa90b3379910828aaa2dc53e3ab15ba644.

A final unit-tested guard prevents one cancelled occurrence from implying that shared series chat is closed; no explanatory game lookup is added for series. That specific UI edge case is not yet reinstalled/retested. Maximum accessibility text testing was interrupted after preferences changed, so cleanup must be confirmed separately. Spoken VoiceOver, real accounts/providers/privacy rules, physical profiling and an unclassified process exit during text-size changes remain open. Do not turn local completion into a claim of full acceptance. No commit, push, remote change or release occurred.


## December 1 final continuation checkpoint

The concise current record is [IOS_PERFORMANCE_CURRENT_HANDOFF.md](IOS_PERFORMANCE_CURRENT_HANDOFF.md). Stages 5A–5C are complete locally, including owner-requested closure notices and compact replies. Initial discussion avatar requests fell from 51 to 5 in the matched synthetic entry window. A lazy-row Like reappearance regression was reproduced and fixed. Final normal source build passes in 6.601 seconds with zero errors (BuildProject-Log-20261201-074121.txt); 79 focused and 7 court Swift checks pass; existing chat/discussion backend checks passed 59/37 locally. NativeAccount is restored exactly to f205bcbc069265a75249e269bc705caa90b3379910828aaa2dc53e3ab15ba644.

A final unit-tested guard prevents one cancelled occurrence from implying that shared series chat is closed; no explanatory game lookup is added for series. That specific UI edge case is not yet reinstalled/retested. Maximum accessibility text testing was interrupted after preferences changed, so cleanup must be confirmed separately. Spoken VoiceOver, real accounts/providers/privacy rules, physical profiling and an unclassified process exit during text-size changes remain open. Do not turn local completion into a claim of full acceptance. No commit, push, remote change or release occurred.


### December 1 cleanup confirmed

Simulator Larger Accessibility Sizes restored OFF, standard text size 50%, light appearance, Home. Exact hierarchy confirmations: 07:41:54/07:42:01, Home 07:42:17. Owned loopback fixture stopped and sessions closed. Normal NativeAccount hash remains f205bcbc069265a75249e269bc705caa90b3379910828aaa2dc53e3ab15ba644; no adapter state remains. Continue with the open acceptance tests in IOS_PERFORMANCE_CURRENT_HANDOFF.md, not a new implementation stage or release.
