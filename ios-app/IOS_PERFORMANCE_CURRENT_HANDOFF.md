# Current iOS performance handoff

Updated December 12, 2026. Read this first to resume without rereading the long logs.
For active branch, file, API-origin and cross-branch source locations, see the [current source map](IOS_APP_HANDOVER.md#current-ios-source-map--december-12-2026). It distinguishes the existing compact Play Together toolbar in `ContentView.swift` from the still fixed-width Groups toolbar in `PlayTogetherView.swift`.
The [implementation tracker](IOS_PERFORMANCE_IMPLEMENTATION_TRACKER.md) remains the checklist;
the [analysis log](IOS_PERFORMANCE_ANALYSIS_HANDOFF.md) contains historical evidence.

## Membership request badge candidate — December 12, 2026

The canonical iOS checkout includes the focused pending membership-request
count change on `feature/ios-performance-reconciled-20261201` at base
`a0e8e95e911ebbaeaf7ca5acfe4ceab735f895ae`. Xcode target `ios-app` is set to
version 2.0.9 (16) on pushed branch
`feature/ios-contextual-badges-20261212` (source commit
`25e7ddc1aca0086831a54109848aab86ae68c7bc`); 2.0.8 (15) was previously
submitted. Build 16 has not been uploaded or submitted. Existing request API responses
provide per-group counts to already-authorized owners/co-owners/organizers/admins.
The badge appears on group details and compact group cards, hides zero/failure/
unauthorized states, and does not clear on viewing. Existing detail foreground/
return refresh and request-screen updates synchronize counts. The original iOS badge change reused its existing API contract; a separately
authorized Preview-only projection restoration is recorded below. No permission
change was made. See [release handover](IOS_APP_HANDOVER.md) for the six-file
scope, existing attention indicators reviewed, and exact validation limitations.
Xcode BuildProject passed on December 12, 2026 (log: `/var/folders/f9/zp9bxcn162s728_11yqvm6d00000gn/T/ActionArtifacts/3DF62A48-7058-4154-81C3-A4E24E5C7FF1/BuildProject/BuildProject-Log-20261212-161248.txt`). Simulator visual verification for this agent’s run remained outstanding due to CoreSimulatorService failure. The owner’s Reston Tennis screenshot showed the pending-request badge but no
member total. Debug targets the Pages Preview origin; the Preview API was
missing `memberCount`, while Production returned it. On Dec 12 the existing
aggregate projection was restored to Preview in isolated API worktree branch
`api/preview-member-count-20261212`; Worker version
`4fe79533-2534-4dd3-9656-570b377d3436` now returns `memberCount: 4` for the public
tennis search check. The iOS model and cards already support this value; reload
the Debug app to refresh. API typecheck and the focused count tests passed; the
full group suite had 194 passes and 8 unrelated failures. No schema, role,
permission, iOS source, or Production change was made. Full evidence and exact
commands are in the [separation log](../docs/FRONTEND_BACKEND_SEPARATION_LOG.md#2026-12-12--ios-debug-group-member-count-regression-investigation).

## Production compatibility for build 2.0.9 (16) — December 12, 2026

After the Preview fix, the live Production `GET /api/groups?q=tennis` was
rechecked read-only and returned two groups with `memberCount` values 7 and 3.
The Release app uses `https://opencourts.us`; the existing iOS model/cards already
consume that field. No Production API or database change is needed for the member
count display. The owner will submit build 2.0.9 (16) from
`feature/ios-contextual-badges-20261212` (source commit
`25e7ddc1aca0086831a54109848aab86ae68c7bc`); this task did not archive, upload,
or submit it. This endpoint check is not a new UI run of build 16. See the
[release handover](IOS_APP_HANDOVER.md#209-16-member-count-release-compatibility--december-12-2026)
and [separation log](../docs/FRONTEND_BACKEND_SEPARATION_LOG.md#2026-12-12--production-member-count-compatibility-recheck-for-ios-release).

## Native release status — December 9, 2026

The live App Store version is 2.0.7. Version 2.0.8 (15) was submitted to Apple
for review after restarting Xcode resolved the App Store Connect authentication
error. The current
source builds and launches in the simulator, but visual, TestFlight and
physical-device acceptance remain open. Recent native group/game reporting,
sharing and role-label changes use existing API routes and require no Worker
deployment. See the [release handover](IOS_APP_HANDOVER.md) and [release
checklist](../docs/PLAY_TOGETHER_RELEASE_CHECKLIST.md).

The website compatibility checkpoint below is historical as of December 1; see
[the website/API compatibility report](../docs/WEB_BACKEND_PERFORMANCE_COMPATIBILITY.md).
At that December 1 checkpoint, website Preview was deployed at
`https://feature-play-together.opencourts.pages.dev` (Pages deployment
`45f04849-3925-46e0-9af2-9df5168fb369`, asset `index-Cg1CaqRI.js`). The Dec 1
Preview API checkpoint below is historical and superseded for the member-count
field by Worker version `4fe79533-2534-4dd3-9656-570b377d3436` (details above).
Authenticated Preview waitlist, Inbox, map, chat, provider and old-client
acceptance remains open. No Production website, API or database release is
authorized by this Preview checkpoint.

## Release boundary

Website acceptance follow-up: 12 local checks now pass, adding actual local
logout/revocation, Inbox outage recovery and synthetic actor-switch privacy.
The Preview asset and API identity are now deployed and verified; real Preview
provider/role/lifecycle and authenticated backend performance checks remain
pending. See the [website checkpoint](../docs/WEB_INBOX_PERFORMANCE_INVESTIGATION.md).
No native source change or remote data mutation accompanied those website checks.

### Release optimizer failure — December 1, 2026

Owner's archive failed in Swift 6.4.2 Release `CopyPropagation`, with an ownership
checker consuming/post-dominance failure in `NativeNotificationsView.markUpdatesRead`.
The compiler diagnostic identified a `NativeNotificationReadFailure` containing
an existential underlying Error. This is a compiler crash, not a signing failure.
Moved confirmed-count extraction into a small `@inline(never)` synchronous helper,
keeping the cast out of the async UI optimizer pipeline. Batch ordering, partial
confirmation, session guards and error wording are unchanged; optimization remains
enabled for the app. Normal Xcode build passed in 15.087 seconds and all 81 focused
checks passed. Unsigned arm64 iPhone Release build **passed** with optimization enabled
(`CODE_SIGNING_ALLOWED=NO`, generic iOS destination). The ownership/compiler crash
did not recur. Owner can retry Product → Archive and distribution validation;
this unsigned build does not validate signing or upload to TestFlight.
Logs: `/private/tmp/opencourts-release-compiler-check.log` and
`/private/tmp/opencourts-archive-inbox-checks.log`.

### App Store readiness checkpoint — December 1, 2026

Owner asked whether the native app is ready to submit. **Implementation and local
checks are complete for the recorded scope; App Store release readiness is not yet
verified.** The latest normal build passed with zero reported warnings/errors,
but that is not a signed Release archive, distribution validation or TestFlight
acceptance. No upload or publication has been performed or authorized by this
readiness question.

Before submission, record a signed Release archive/validation for the exact
candidate and complete a real-device/TestFlight smoke pass: Apple/Google sign-in,
session lock/logout/account switching, Inbox/read counts, game actions, chat and
closed/series-chat behavior, discussions and notifications. Verify the installed
native map against the deployed Preview API and the legacy response contract;
Production API remains on its existing version until separately authorized.
Confirm version/build, signing, Production configuration and absence of test
adapters in the archived candidate. Backend and website releases remain separate.

The detailed open acceptance items below remain open: maximum accessibility text,
spoken VoiceOver, the unclassified text-size/process-exit observation, live
provider/privacy behavior and physical Release profiling. Not all profiling or
accessibility work is necessarily a store submission blocker, but it cannot be
marked passed or used to support an accessibility/performance claim without evidence.

Website follow-up is complete locally: shared Inbox/account reads, lifecycle and
mutation guards, Players-style sign-in notices shared by Players/Inbox/My Games,
and consistent light/dark primary action aliases. Frontend build passed; nine
focused compatibility/performance/theme checks and five existing Inbox regressions
passed. The local preview has no connected account API. See
[the website report](../docs/WEB_INBOX_PERFORMANCE_INVESTIGATION.md).

Latest bell/Inbox loading check: [native findings and website measurement](../docs/WEB_INBOX_PERFORMANCE_INVESTIGATION.md).
Native already coalesces overlapping reads and pauses badge polling while Inbox
is visible; fresh full-response waiting and shared backend latency remain possible
causes. Native device timing is still needed. Website duplicates are now fixed locally with shared reads, one polling owner
and lifecycle/mutation guards. Nine local browser checks pass; 100-notification
mount/focus/burst each uses one account + one Inbox GET. Website sign-in prompts
share native wording; Players/Inbox/My Games reuse the Players recovery layout.
Phone light/dark, focus and Account navigation checks pass. These are not native timings;
the website serial account/Inbox latency remains. No deployment or native edit.

Latest owner-requested UI fix, December 1, 08:23: `NativeInboxToolbarLabel` badge
now sits 4 points below the top, with vertical capsule padding,
fixed text size layout and monospaced digits. The bell retains its 44-point target
and full-count accessibility label; 100 continues to display `99+`. Four DEBUG
previews in `NativeNotifications.swift` reproduce actual toolbar constraints with
7, 100, 100 dark and 100 xxxLarge. All four rendered/visually passed on iPhone 17,
iOS 27.2: no cropped glyphs/capsule or account-button collision. These are isolated
synthetic layout checks, not real notification delivery or spoken VoiceOver.
Snapshots: `/var/folders/f9/zp9bxcn162s728_11yqvm6d00000gn/T/ActionArtifacts/52EA1EA8-CC6C-45F0-BE0D-CD6DA7BE0DE4/RenderPreview/`
(`Inbox badge` variants at 08:22:45, 08:22:56, 08:23:06 and 08:23:11).
Normal build passed, 4.432 seconds, zero errors:
`BuildProject-Log-20261201-082332.txt`. No account/notification data, backend,
credential adapter, device preference or release changes were made for this fix.
Owner follow-up at 08:26 moved the badge 2 points right by removing its trailing
inset; vertical placement is unchanged. Updated iPhone 17 previews for 7 and 100
(`99+`) passed with more bell clearance and no clipping/account collision.
New snapshots in the same directory: 08:26:19 and 08:26:34. Dark/xxxLarge evidence
above precedes this horizontal-only adjustment.
Final normal build passed in 0.745 seconds with zero errors:
`BuildProject-Log-20261201-082656.txt`.
At 08:28, owner requested the Xcode warning fix. `ScreenshotMockContent`'s
launch-argument flag and pure JSON sanitization helpers are explicitly nonisolated,
so background API actors can call them without violating main-actor isolation.
UI sample-model properties retain their existing isolation. Final normal build
passed in 6.432 seconds (`BuildProject-Log-20261201-082857.txt`); Issue Navigator
reports zero warnings/errors. No screenshot-mode behavior or release code changed.

**Local work only. The owner explicitly prohibits Production deployment.** No commit,
push, website/Worker deployment, database migration, TestFlight upload or App Store
publication was performed. Preserve the existing staged and unstaged user work.
Read `../AGENTS.md` and the current deployment architecture/workflow before changes.

## Completed locally

Stages 1–4 were implemented before this continuation; Stage 4 was owner accepted.
Their broader device/live-account gaps remain in the tracker.

### Stage 5A: game/group actions

- Finished the previously pending foreground-return check. One normal authorized
  reload occurred, with no duplicate mutation or load chain.
- Preserved the previous session/lifetime guards, immediate row progress,
  acknowledgement validation and uncertain-write behavior. No read concurrency change.
- The original 60 focused checks passed again and restored-source builds passed.

### Stage 5B: chat

- Created sender-only pending feedback before preflight. Uses the existing `state=1`
  authorization response instead of full history/audience for send preflight.
- Shows **Sent only after a validated server acknowledgement**, while authoritative
  history reconciles. The receipt disappears when history arrives; no duplicate row.
- Pins chat read/write/preference chains to the starting session. Lifecycle/room
  changes reject old completion and stop obsolete follow-up work.
- Preserves moderation rejection editing and explicit uncertain retry with identical
  client ID/body. No automatic mutation retry, offline queue or private disk cache.
- Handles a never-dispatched preflight failure as a load error, without a misleading
  uncertain-send footer. Fixed a stale error after returning to closed/active chat.
- Owner addition: an end notice explains **game cancellation** or **closure 24 hours
  after the game ended**. A generic read-only notice handles other reasons.
  Authorized history renders before an optional, session-pinned game-status lookup
  (5-second timeout). Lookup failure cannot erase independently authorized history.
  Notices are native display elements, not persisted server messages/read events.
- A cancelled occurrence must not imply that a shared series chat is cancelled.
  The final December 1 guard limits cancellation/deadline explanations to standalone
  games, and skips the explanatory game lookup for series. Unit/build verified;
  the specific series UI edge case still needs a simulator/live-account check.

### Stage 5C: discussions and compact replies

- Replaced one eager stack containing all replies with individual stable List rows.
  Matched initial thread entry: **51 avatar GETs before scrolling became 5**.
  These are synthetic 404 avatar responses; no physical CPU/image-decoding claim.
- Kept the same 50-reply payload (16,806 JSON bytes) and required authority reads.
  History response timing stayed approximately 0.405 seconds in both fixtures.
- Owner addition: compact reply padding/spacing and 32-point avatars; options moved
  into the author header. Like/menu tap targets remain at least 44 points.
- Preserved complete fresh pagination, order, duplicate/cursor validation, final
  membership checking and latest-post revalidation for multi-page reply history.
- Added cancellation/generation checks between awaits and session-pinned page,
  membership and parent group/unread reads. Hidden screens stop polling/follow-ups.
- Verification caught and fixed a lazy-row regression: idle Like controls became
  disabled after scrolling away/back. Idle viewport disappearance now preserves
  readiness; interrupted/uncertain mutations still require reconciliation, and
  account/scene invalidation remains conservative. No write preflight was removed.

### Stage 6: owner-authorized local implementation

The owner subsequently requested fixes one by one, emphasizing speed and cost.
Read [the backend implementation handoff](IOS_BACKEND_PERFORMANCE_IMPLEMENTATION.md)
for the exact API/native scope, compatibility, risks and acceptance tests.

- Waitlist Inbox work is actor-scoped; participation refreshes once. The matched
  empty-Inbox fixture fell from 314 to 14 statements and 300 to zero no-op writes.
- My Games supports optional map-ready pages; native validates/uses them, retaining
  the bounded legacy fallback. The 100-game fixture needs two map page responses
  rather than 102 schedule/detail requests. Installed UI validation remains open.
- Compact APNs badge projection retains exact newest-100/archive/access semantics:
  34,143 to 8,498 result bytes in the mixed fixture. Native still shares its full
  Inbox/badge read to avoid duplicate queries when those consumers overlap.
- Moderation shares only identical concurrent classifications; actor quotas and
  each authorized write remain independent. No completed verdict cache or changed
  provider deadlines. Optional provider timing is off by default.

These are local synthetic work/byte reductions, not live D1 billing or physical
speed measurements. No deployment, migration or real provider experiment occurred.

## Verification completed

| Check | Result |
| --- | --- |
| Focused Swift Testing harness | 81 passed; `/private/tmp/opencourts-step4-native.log` |
| Court-loading harness | 7 passed; `/private/tmp/opencourts-final-court-checks.log` |
| Backend/web research, games, map loader, chat, discussions, push and moderation | 279 passed; `/private/tmp/opencourts-web-compat-all-unit.log` |
| API typecheck | Passed; `/private/tmp/opencourts-final-api-typecheck.log` |
| Final normal Xcode build | Passed, 6.313 seconds, zero errors; `BuildProject-Log-20261201-080959.txt` |
| Scoped whitespace check | Passed |

The macOS harness compiles production logic with inert credential/biometric/push
fixtures; it does not test real provider sign-in, UIKit image decoding or device energy.

Simulator checks passed: pending/Sent/history phases; rapid taps; moderation 422;
lost/malformed acknowledgements; same-ID explicit retry with one saved message;
history 503; access 403; dismissal/background during delayed sends with no obsolete
ack readback; standalone closure notices in light/dark; active-chat restoration;
25-post and 55-reply pagination/order; empty and single-post lists; refresh/error
recovery; membership revoked after history; delayed dismissal; foreground reload;
compact layout/menu labels/tap targets; idle Like scroll-away/back recovery.
Largest **standard** text size rendered compact replies readably. This is not a
completed maximum accessibility-category test or a spoken VoiceOver audit.

## Work still to test — do not check these off without evidence

Stage 6 additionally needs installed map UI checks against additive and legacy API
responses, separately authorized isolated Preview D1 concurrency/APNs checks and
real provider timing before deadline tuning. The previously recorded 56 games
fixture failures are resolved by applying current migrations in the test fixture;
all 58 games tests now pass. One earlier player-discovery invitation timeout was
not rerun. Unrelated existing browser contrast/tooling/analytics failures are in
the website compatibility report. The full repository is not claimed green.

1. **Maximum accessibility Dynamic Type:** the follow-up reached Larger Text with
   accessibility sizes enabled and slider 100%, then the verification agent hit its
   usage limit before checking the app. Test compact replies, action menus, pending/
   Sent rows, closure notices and the accessibility-layout composer. Restore original
   simulator settings afterward. Cleanup status is recorded below.
2. **Unclassified process exit:** a tool reported `Crashed` while Settings changed
   text size around November 30, 21:07 and installation was also occurring. Captured
   stdout only closed; no exception stack was available. Subsequent installed runs
   were stable. Reproduce font changes without concurrent installation; inspect
   simulator crash diagnostics if it repeats. Do not claim a proven app crash or a
   crash-free run from this observation.
3. **Spoken VoiceOver and broader accessibility:** labels/counts/hit targets were
   inspected in the hierarchy; actual screen-reader announcements/navigation were
   not exercised. Some global tab/map labels truncated at large standard size;
   those areas were not changed or investigated by this continuation.
4. **Real account/provider/privacy acceptance:** actual Apple/Google sign-in,
   Keychain/biometrics, lock/account switching; real role/capacity/waitlist races;
   live sharing/block/membership revocation; media replacement/processing; real
   moderation fallback/provider timing; actual series cancellation behavior.
   Local responses do not establish the real server rules or provider behavior.
5. **Physical Release performance:** court readiness, map/chat/discussion latency,
   CPU, frame hitches, peak memory and energy. Instruments template discovery still
   fails creating `InstrumentsCLI/path_manager` with Cocoa 513 / POSIX 1, including
   an escalated retry. No physical trace or real-world speedup was measured.

## Source, fixtures and restart

This continuation changes `NativeGameChat.swift`, `NativeGroupDiscussions.swift`,
`NativeDiscussionReactions.swift`, and the group detail/unread reads in
`NativeCommunityLists.swift`. Earlier performance changes remain in the worktree.
New checks: `PerformanceTests/ChatSendTests.swift`, `DiscussionLoadingTests.swift`;
the existing account harness now compiles those production helpers.

Run `zsh PerformanceTests/run-account.sh` and `zsh PerformanceTests/run.sh`.
Build with Xcode `BuildProject`. Relevant backend tests, from the monorepo parent:
`npm test -- tests/game-chat.test.ts tests/group-discussions.test.ts`.

Conversation UI fixture: `PerformanceTests/ConversationUIFixtures/README.md` and
`server.py`, loopback **127.0.0.1:8788**. Reuses base ActionsUIFixtures routes;
conversation requests log under `/private/tmp/opencourts-conversations-ui/`, base
routes under `/private/tmp/opencourts-actions-ui/`. Raw logs and screenshots are not
committed. Read the Inbox fixture adapter's exact backup/hash/restore procedure.
Never test against real accounts or Production by substituting a remote origin.

NativeAccount is restored exactly to SHA256
`f205bcbc069265a75249e269bc705caa90b3379910828aaa2dc53e3ab15ba644`.
No temporary credential adapter/probe remains in normal source. The final build
above uses this restored source. The final series-specific guard is newer than
the last installed simulator binary; reinstall with the documented gated adapter
only if continuing synthetic UI checks, then restore and build normal source again.

Cleanup confirmed December 1: Larger Accessibility Sizes is **OFF**, standard text
size is **50%**, light appearance is restored, and the simulator is on Home.
Hierarchy captures confirm OFF at 07:41:54 and 50% at 07:42:01; Home at 07:42:17.
The owned port-8788 fixture server was stopped; port 8787 was no longer listening.
Device sessions were closed. Maximum accessibility-category UI testing remains
open: changing the preference alone did not validate the app.

## December 1, 2026 current-worktree build checkpoint

Xcode `BuildProject` completed successfully on the current worktree in 16.387
seconds with zero build errors. Log:
`/var/folders/f9/zp9bxcn162s728_11yqvm6d00000gn/T/ActionArtifacts/FBB4D5F4-8975-4298-8BF8-2EF363F1BE4E/BuildProject/BuildProject-Log-20261201-093143.txt`.
This is a normal local build only; it does not establish a signed archive,
TestFlight upload, App Store approval, or physical-device acceptance. Those
release and accessibility gates listed above remain open.

## December 1, 2026 website/API Production release

The reviewed website performance/UI candidate and API performance candidate
were released separately with owner authorization. Website main commit
`3176cc9` is active in Pages deployment
`03cfb16d-f35c-468d-89bb-676fb62123de`; API commit `38c0eef` is active in
Worker version `ca83b2f3-02a1-407c-a382-bf9894984683`. No database migration
was pending or applied. Production smoke checks passed for the website routes,
signed-out auth and public courts; protected signed-out Players/Inbox routes
returned expected 401. See the deployment architecture and separation log for
rollback IDs and exact verification. This did not deploy or approve the iOS app;
native signed archive, TestFlight, App Store and device/accessibility acceptance
remain separate.


### Xcode branch synchronization — December 1, 2026

The remote `feature/play-together` branch now contains the iOS performance source
and docs at `471ebe3d5a7d5c991a2fa1ca6a64b62703b84527`. Preview deployment
`dcdc2873-b7d7-48ea-a961-2e65b5905c83` is marked active; stable Preview homepage,
JS/CSS assets and `/api/auth/me` returned HTTP 200. The unique deployment hostname
currently returns HTTP 404 despite that active status. See the separation log.

The original Xcode checkout is still on `50cd802` and contains 111
pre-existing staged, unstaged and untracked paths. Its safety snapshot is stash
`0c3c069f85e723d40ec06acb95b02b7e088a1c27`. I left that checkout unchanged.
The remote Preview branch is not an appropriate Xcode base: its earlier merge
of the static website release branch removed native project files and shared
API source. See the December 1 separation-log entry.

## December 1, 2026 iOS-only reconciliation checkpoint

Created local branch `feature/ios-performance-reconciled-20261201` in an
isolated worktree from the current Xcode base `50cd802`. Replayed only native
performance commit `ec6f0d7`; resolved the overlaps using that reviewed iOS
commit's versions of the touched native files and iOS handoff/test files. The
reconciled source commit is `aba25e5fdf369b8191d954e339766b1a0c2046db`. It
contains iOS source, iOS tests/fixtures and documentation only; no website
source, API handler/Worker source, migration, binding or secret was included.
Documentation and separation-log update commit: `2a2ab2d`. The dedicated
branch was published to `origin/feature/ios-performance-reconciled-20261201`;
the Preview website branch was not changed. The pre-existing Xcode checkout and
its staged state remain untouched.

Verification: `xcodebuild -project ios-app/ios-app.xcodeproj -scheme ios-app
-destination 'generic/platform=iOS Simulator' -derivedDataPath
/private/tmp/opencourts-ios-reconciled-deriveddata-20261201
CODE_SIGNING_ALLOWED=NO build` completed with **BUILD SUCCEEDED**. The first
sandboxed invocation could not access Xcode's Swift package cache; the retry
with package-cache access resolved all eight existing packages and compiled
the app. CoreSimulator was unavailable, but this generic simulator-target
build does not require booting a simulator. No signed archive, TestFlight
upload, App Store submission or physical-device acceptance was run.

Follow-up focused checks: `zsh ios-app/PerformanceTests/run-account.sh` passed
**81/81** Swift Testing checks across account/Inbox, actions, chat sending,
discussion loading and map loading. `zsh ios-app/PerformanceTests/run.sh`
passed **7/7** court-loading checks. Both use synthetic fixtures and no network
accounts or Production data. These harnesses do not replace UI/device/provider
acceptance; no live API or website tests were run because this branch changes
neither API nor website source.

Next: open this dedicated branch in Xcode for continued native work. Keep the
original checkout's website/API edits on their documented release branches
before considering a checkout switch. Do not merge the Preview branch wholesale
or treat this iOS branch as a backend or website release.
