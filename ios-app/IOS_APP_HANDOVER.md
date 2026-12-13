# OpenCourts iOS app: working handover

Current native release status: see the December 12 build 2.0.9 (16) compatibility section below. Current step-by-step plans: [implementation tracker](IOS_PERFORMANCE_IMPLEMENTATION_TRACKER.md). The website's current production version is live; website release status is maintained separately in the deployment handoff.

## Current iOS source map — December 12, 2026

Use this map before searching other branches. The canonical Xcode checkout remains
`feature/ios-performance-reconciled-20261201` at
`a0e8e95e911ebbaeaf7ca5acfe4ceab735f895ae`. The App Store candidate is now
published on `feature/ios-contextual-badges-20261212`, current source commit
`f81b30704549d84b242b6ac9d6b0ce840024e4d1`; this is the branch for version
2.0.9 (build 16). The membership request badge originated at `25e7ddc1` and
the Owner crown at `76ad3f5`. The separate recovery/dual-sport tree is not the
release checkout.

| Functionality | iOS source in the active checkout | Existing API/source location |
| --- | --- | --- |
| Pending membership-request counts | `AppDesign.swift` (`NativeNumericBadge`); `NativeGroupRequests.swift` (loader/badge); `NativeCommunityLists.swift` (details row); `PlayTogetherView.swift` and `NativeCommunityLists.swift` (group cards) | Existing authenticated `GET /api/groups/:id/requests` |
| Owner marker in the group roster | `NativeGroupMembers.swift` (`NativeGroupMemberRow`, `NativeOwnerCrownMark`) | Existing `GET /api/groups/:id/members` role field |
| Group member totals | `CommunityAPI.swift` (`CommunityGroup.memberCount`); `AppDesign.swift` (`NativeMemberCountBadge`); `NativeCommunityLists.swift` and `PlayTogetherView.swift` (cards/details) | Aggregate query/projection in `functions/lib/groups.ts` on `feature/dual-sport-api-20261206`, carried into `release/api-groups-all-production-aligned-20261209`, restored to Preview on `api/preview-member-count-20261212` commit `8c29b7388c7171e98ddb15938eb118bf815cb120` |
| API origin selection | `NativeAccount.swift` (`NativeCommunityAPI.origin`) | Debug defaults to `feature-play-together.opencourts.pages.dev`; Release uses `opencourts.us` |
| Compact main-map toolbar item | `ContentView.swift` (`ViewThatFits` around the Play Together button) | Added in `b8a1b2d`; already present in the active checkout |
| Compact Play Together toolbar | `PlayTogetherView.swift` (`CommunityToolbar`) | On compact horizontal size classes, the shared toolbar tightens the plus-to-Courts gap and Courts-label padding; the map icon and “Courts” text remain. Implemented in `f81b307` on the 2.0.9 release branch. |

The member-total display was already in the native code. At investigation time,
Debug/Preview omitted the field; the existing aggregate was present on the
later release-aligned API source branch and was restored to Preview on Dec 12
(see below). Production Worker version
`02527dd8-1ae3-40fe-af44-094bb4ce8da2` was recorded December 9, but its exact
source revision was not correlated. A fresh read-only Production query on
December 12 returned `memberCount` values 7 and 3, confirming API compatibility
for the Release app. Simulator/physical visual acceptance of build 2.0.9 (16)
remains separate from this API payload check. Do not
port API/schema or dual-sport changes into this iOS release branch as part of the
badge task.

### iOS branch and version map — December 12, 2026

- `feature/ios-contextual-badges-20261212` is the pushed 2.0.9 release branch.
  It includes the native membership-request badge (`25e7ddc1`), Owner crown
  (`76ad3f5`), and compact shared toolbar spacing (`f81b307`). Its App Store
  version remains **2.0.9 (16)**.
  This is the branch to build for the owner’s planned App Store submission.
- `feature/ios-performance-reconciled-20261201` at `a0e8e95` is the reconciled
  base branch, not the 2.0.9 release branch.
- `feature/ios-contextual-badges-current-20261212` at `147dbc9` is an older
  candidate/base and does not contain the current 2.0.9 (16) version change.
- `api/preview-member-count-20261212` is the separately pushed API branch
  (source commit `8c29b7388c7171e98ddb15938eb118bf815cb120`) carrying the Preview Worker projection fix. It is not the App Store app branch; Production already returns
  the field, so that Preview change is not required for the Release app.

The compact toolbar change at `ContentView.swift` does not apply to the Groups-page
`CommunityToolbar`; keep those two locations distinct when testing small screens.
For the separate December 8 iOS recovery/dual-sport source, see
[`ios-recovery-20261208/CURRENT_HANDOFF.md`](docs/ios-recovery-20261208/CURRENT_HANDOFF.md).
For the ongoing native checklist, see the
[implementation tracker](IOS_PERFORMANCE_IMPLEMENTATION_TRACKER.md); for API
and release boundaries, see the repository
[deployment architecture](../docs/DEPLOYMENT_ARCHITECTURE.md),
[deployment workflow](../docs/DEPLOYMENT_WORKFLOW.md), and
[frontend/backend separation log](../docs/FRONTEND_BACKEND_SEPARATION_LOG.md).

## Owner crown in native group members — December 12, 2026

The dedicated Group members roster now places a compact, gold-gradient crown
medallion beside the Owner role. The crown is decorative and hidden from
VoiceOver; the localized Owner text remains the role announcement. It appears
only when the existing server-provided role is `owner`. Co-owner, Organizer,
Member, and Legacy Admin have no crown and retain their existing role colors.
The existing member-list endpoint and authorization checks are unchanged.

Changed Swift file: `ios-app/NativeGroupMembers.swift`. This is an iOS-only UI
change on `feature/ios-contextual-badges-20261212`, the version 2.0.9 (build 16)
candidate. An unsigned Debug iOS Simulator build using Xcode 27.2 completed
successfully with `xcodebuild -project ios-app/ios-app.xcodeproj -scheme ios-app
-destination 'generic/platform=iOS Simulator' -derivedDataPath
/private/tmp/opencourts-ios-crown-derived CODE_SIGNING_ALLOWED=NO build`.
CoreSimulatorService is currently unavailable (`simctl list devices available`
returned connection refused), so the app could not be installed or visually
inspected in the simulator. No archive, TestFlight upload, App Store submission,
API, backend, website, Android, database, or permission change was made.

## Membership request count candidate — December 12, 2026

The canonical iOS checkout now contains the targeted membership-request count
change on `feature/ios-contextual-badges-20261212`, committed as
`25e7ddc1aca0086831a54109848aab86ae68c7bc` and pushed to `origin`. The source
was based on `feature/ios-performance-reconciled-20261201` at
`a0e8e95e911ebbaeaf7ca5acfe4ceab735f895ae`. Xcode target `ios-app` remains
marketing version 2.0.9 and is set to build 16; build 15 (2.0.8) was previously
submitted for review. Version 2.0.9 (16) is the App Store candidate on the pushed branch
`feature/ios-contextual-badges-20261212`; it has not been uploaded or submitted.

The shared `NativeNumericBadge` reuses the Discussions count appearance. Pending
membership requests are shown on the group details row and compactly on the My
Groups, Feed, and Groups result cards for users already allowed to manage those
requests. Counts come from the existing authenticated
`GET /api/groups/:id/requests` response and are scoped per group. The client
counts unresolved returned requests, caps display at `99+`, hides zero, and hides
the indicator on request failure/loading or when the existing owner/co-owner/
organizer/admin permission check does not allow request management. Opening the
requests screen does not clear the count. Detail refresh on return/foreground and
request-screen load/approve/decline updates keep visible surfaces in sync; card
counts load with the existing card lifecycle. The iOS work did not change an endpoint, database, website, Android app, or
authorization rule. The separate Preview API field restoration is recorded
below; Production already returned the field.

Related existing attention indicators were reviewed: game detail already shows
organizer join-request counts and pending guest-request status; Inbox already has
unread counts, group Discussions has its existing total and unread marker, and
game invitation rows already distinguish unread invitations. No cross-game
aggregate was added because it would need a separate per-game/aggregate read and
would expand this targeted change.

Swift files changed: `AppDesign.swift`, `CommunityAPI.swift`,
`NativeCommunityLists.swift`, `NativeGroupDiscussions.swift`,
`NativeGroupRequests.swift`, and `PlayTogetherView.swift`. Xcode BuildProject passed on December 12, 2026 from the canonical checkout
after it matched the candidate branch’s Swift changes and 2.0.9 (16) project
settings (build log: `/var/folders/f9/zp9bxcn162s728_11yqvm6d00000gn/T/ActionArtifacts/3DF62A48-7058-4154-81C3-A4E24E5C7FF1/BuildProject/BuildProject-Log-20261212-161248.txt`). Simulator installation/rendering for this candidate has not been
verified: CoreSimulatorService failed during the previous install attempt. The
owner-provided Reston Tennis request-screen screenshot shows one pending request,
so that group should display `1` for an authorized owner; it is not a screenshot
of this updated candidate. The owner’s December 12, 3:27:55 PM screenshot later
visually confirms the `1` badge on Reston Tennis in dark mode. The earlier
December 12 screenshots show member totals on the live-version cards (7 and 3),
while the Debug candidate cards show no totals. The iOS model and cards already
support `memberCount`. The aggregate response implementation is present in
`feature/dual-sport-api-20261206` and the later
`release/api-groups-all-production-aligned-20261209` branch: it counts active
members whose player accounts are active and includes `memberCount` in group
previews. Xcode Debug defaults to the Pages Preview origin, while Release uses
`https://opencourts.us`; the latest documented Preview deployment predates the
member-count implementation. Read-only public `GET /api/groups?q=tennis` checks
on December 12 confirmed the mismatch: Preview returned 1 group without a
`memberCount` field, while Production returned 2 groups and both included the
field (counts 7 and 3, matching the live-version screenshot). Thus the missing
numbers are not missing iOS code. The owner reports an earlier Debug test did
show them. Git history shows the Debug origin has defaulted to the same Preview
host since November 21, and the shared `ios-app` scheme has no explicit
`OPENCOURTS_NATIVE_API_ORIGIN` override. The pre-fix Preview response lacked the field, so this was a Preview/API-state
regression or an earlier run using a separate local origin; the exact historical
difference has not been identified.
Do not describe member totals as inherently unavailable in Debug. On Dec 12,
the existing count projection was restored to the Preview Worker using isolated
branch `api/preview-member-count-20261212` (base `a0e8e95e911ebbaeaf7ca5acfe4ceab735f895ae`),
Worker version `4fe79533-2534-4dd3-9656-570b377d3436`. Public Preview verification
returned `memberCount: 4` for the tennis search result. The iOS app already reads
this field; reload the Debug app to refresh its existing group list. No iOS
source change, database migration, permission change, or Production deploy was
made. The exact scope and test results are in the [separation log](../docs/FRONTEND_BACKEND_SEPARATION_LOG.md#2026-12-12--ios-debug-group-member-count-regression-investigation).
The Preview Worker source is now correlated to this task’s isolated local
worktree; Production Worker source remains uncorrelated, though its live response
contains the counts. No Xcode test target is configured for this app scheme.

## 2.0.9 (16) member-count release compatibility — December 12, 2026

The 2.0.9 (16) candidate on `feature/ios-contextual-badges-20261212` already
contains the `CommunityGroup.memberCount` decoding and
existing card presentation. Release selects `https://opencourts.us`; after the
Preview fix, a fresh read-only Production `GET /api/groups?q=tennis` returned
two results with `memberCount` values 7 and 3. This confirms the live Production
API supplies the field used by the candidate. No Production backend, database,
permission, or iOS source change is required for member totals in this app build.
The Preview Worker correction is Debug-environment-only.

The owner intends to submit build 2.0.9 (16) from the pushed branch above. This
task did not create an archive, upload to App Store Connect, submit the build,
or release it. The API
check is response-compatibility evidence; a new TestFlight or simulator visual
run of build 16 was not performed here. Current Preview deployment, exact test
results, and source worktree are recorded in the
[separation log](../docs/FRONTEND_BACKEND_SEPARATION_LOG.md#2026-12-12--production-member-count-compatibility-recheck-for-ios-release).

## App Store candidate review — December 9, 2026

At the December 9 checkpoint, Xcode project settings were version 2.0.8, build 15, bundle ID
`us.opencourts.ios`. Version 2.0.7 remains live; 2.0.8 (15) has been submitted
to Apple for review. Xcode BuildProject passed after the
latest group role badge change, and the app was installed/launched in the
selected iPhone 17 simulator. Visual acceptance of role labels and updated
menus, TestFlight, and physical-device acceptance remain open.

**Source-control traceability:** the current iOS source checkout is branch
`feature/ios-performance-reconciled-20261201` at commit
`a0e8e95e911ebbaeaf7ca5acfe4ceab735f895ae`, pushed to the matching GitHub
branch. This records the current Git revision, not a verified archive mapping:
the exact Git commit used to create the uploaded 2.0.8 (15) archive was not
recorded at archive time. Do not claim that the submitted binary was built from
this commit without checking the archive/build provenance. A Git push updates
the source branch only; it does not upload or submit an App Store build.

**Review status:** Organizer initially reported “Unable to authenticate with
App Store Connect” and “No App Store Connect access for the team.” The owner
confirmed restarting Xcode resolved the error. Upload and processing of this
archive completed, and the owner confirms version 2.0.8 (15) was submitted to
Apple for review. Version 2.0.7 remains the live App Store version until Apple
approves and releases the candidate. If the authentication error returns,
verify the browser account/team and retry after re-authenticating Xcode. If
browser access or the app record is actually missing, an App Store Connect
Account Holder/Admin should verify user/app access and upload role. Apple's
instructions: [add and edit App
Store Connect users](https://developer.apple.com/help/app-store-connect/manage-your-team/add-and-edit-users/)
and [upload builds](https://developer.apple.com/help/app-store-connect/manage-builds/upload-builds/).
Apple's [Developer Forums](https://developer.apple.com/forums/thread/741770)
have documented this same generic Organizer error even for an existing admin
account; it does not by itself prove team access was revoked. If retrying Xcode
still fails while browser access works, try Apple's other supported uploader
(Transporter) or contact Apple Developer Support with the Xcode distribution
log and the exact error.

The native app's new group/game/player reporting UI uses the existing
`/api/players/report` endpoint with `subjectType` values `group`, `game`, and
`player`; the API handler and report authorization are pre-existing. The app's
Discover role label combines public group results with authenticated
`/api/groups/mine?scope=all` membership data and follows the cursor pages so
memberships beyond the first 100 are included. No API handler, Worker config,
secret, binding, route, or database migration changed for this native work. A
read-only check on December 9 found Production Worker version
`02527dd8-1ae3-40fe-af44-094bb4ce8da2` and no pending remote Production D1
migrations; its deployed source revision was not independently correlated.
No Worker deployment was made.

The group detail card now places visibility beside the group name, with skill,
activity, and membership/role labels grouped beneath the location. Discover
cards show visibility and, for groups the signed-in user belongs to, the
current membership role/status. The earlier December 5 layout description
below is historical.

## Group details presentation — December 5, 2026

The native group detail card places the group name above its location, aligns
Private/Public and member-count badges to the trailing side of the location row,
and right-aligns skill, membership status and role badges beneath. Public group
description starts collapsed in an “About this group” disclosure. The Series
chat section uses an accent header icon, softly tinted chat tiles, stronger
title hierarchy and a trailing navigation chevron. Existing authorization,
unread state/counts, destination and navigation behavior are preserved.

## Native 26-week schedules — December 4, 2026

The native recurring-schedule implementation is restored in the active Xcode
checkout on `feature/ios-performance-reconciled-20261201` (base
`e7ee5ae10aefc00e2ece915bdeb0a31104dee4bf`). It includes 1–26-week,
multi-weekday creation with server preview/review, schedule extension and legacy
adoption, and modern series management for rescheduling and scoped cancellation.
The private source worktree `/private/tmp/opencourts-ios-website-parity-20261204`
remains intact on `feature/ios-website-parity-20261204`.

After restoration, Xcode BuildProject passed and RunProject launched the app in
the selected iPhone simulator. These checks establish compilation and launch;
native schedule submissions, live API recovery, VoiceOver/Dynamic Type and
physical-device acceptance remain open. No schedule data was written and no API,
database, website or App Store release was made. See the
[native schedule continuation](IOS_RECURRING_CONTINUATION_HANDOFF.md) for current
scope and acceptance gates.

**December 1 release-readiness checkpoint:** local implementation/build checks
pass, but App Store submission readiness is not yet verified. Signed Release
archive/validation and real-device/TestFlight acceptance of the exact candidate
remain unrecorded. See the [current handoff](IOS_PERFORMANCE_CURRENT_HANDOFF.md)
for required checks and the remaining device/accessibility/provider limitations.
The latest website Inbox/sign-in fixes are local, separate web changes; they do
not build or publish the native app. No new upload/deployment was performed.

## Archive compiler fix — December 1, 2026

The first Release archive hit a Swift 6.4.2 optimizer ownership crash in Inbox
mark-updates-read. A narrow non-inlined error-count helper avoids the failing
async optimization path. Normal build, 81 focused checks and an unsigned arm64
Release build now pass. Retry the signed Archive/Validate flow; TestFlight upload
and device acceptance are still separate. See the current handoff for evidence.

## Performance analysis requested — November 30, 2026

The owner reports slow loading and requests analysis followed by a prioritized
improvement plan before implementation. See the
[iOS performance analysis handoff](IOS_PERFORMANCE_ANALYSIS_HANDOFF.md) for the
agent brief, measurement requirements, behavior safeguards and expected report.
Steps 1–4 source analysis and Step 6 planning are complete. Step 5 includes a
controlled simulator request baseline; physical/signed-in/UI-frame/CPU profiling
gaps remain explicit. Read the [findings and prioritized plan](IOS_PERFORMANCE_FINDINGS_AND_PLAN.md).
Stage 1 court-first loading is implemented locally with current rain workload
preserved. Build, seven loading checks and targeted simulator checks pass, including
supplemental failures and light/dark appearance. No native release or real-device
speedup acceptance is claimed. Stage2A selected discovery loading also passes public
simulator checks: four navigation requests vs six, with filters/pagination/retry
preserved; signed-in/autocomplete acceptance remains open. Stages2B account-read
coalescing and2C Inbox/badge coordination now pass scoped synthetic/session/UI checks.
Stage3 bounds My Games detail concurrency at2 with complete pages/statuses preserved:
controlled fixture chains0.920→0.513s (2games) and~2.67→~1.84s (6games), sameP+N.
47focused account/Inbox/map tests and final native build pass. Physical/real-auth/
profiling acceptance remains open; fixture timings are not real-world speedups.
Stage4 is complete locally and owner accepted: view-local cover preparation, owner-avatar in-flight sharing and session guards pass57 focused checks and scoped light/dark simulator checks. Broader live-media/revocation and physical profiling acceptance remains open. Stage5A is now in progress, measuring game/group action feedback and safe readback.
Continue updating the analysis log after each approved implementation stage.

## Game reminder scheduler corrected — November 30, 2026

The shared Production scheduler was missing its reminder-generation call. It is
now corrected in Worker `237f8e5b-aeb2-42b6-b1f7-11528d09ddaa`, source `e7ec1ba4408ca1985e63743e753deecd5a345a2f`, after isolated
Preview verification. The deployed executable and natural minute cron were
verified; existing settings/bindings/secrets and the API/APNs versions are
unchanged. **No iOS app rebuild or release is needed for this correction.**

See [IOS-REMINDERS-2026-11-30](../docs/IOS_GAME_REMINDER_INVESTIGATION.md) for
live evidence, rollback and pending physical 24-hour/3-hour receipt/tap checks.
Local focused tests: **106/106 pass**, both backend typechecks pass. No migration,
website/API/native/APNs release or synthetic game occurred. The owner requested
one missed-reminder test; exact profile/game confirmation is pending and no test
has been sent. [All 26 notification types](../docs/NOTIFICATION_CATALOG.md) are
now documented. Keep session re-enable, foreground suppression and the separate
>500-pair Inbox issue distinct from this corrected scheduler omission.

## App Store release handoff — November 29, 2026

Owner accepted the final Find Games spacing and indicated readiness for App Store
release. The latest Xcode build passed (7.982 seconds), log
`BuildProject-Log-20261129-122616.txt`. Final Find Games spacing uses zero additional
section spacing, removes the default minimum row height on that screen, and
reduces the heading's top inset. Owner confirmed the result looks much better.
This is visual acceptance, not completion of every edge-case test below.

The current Xcode project settings are version 2.0.4 / build 11; this existing
version bump is included with the owner-authorized Git handoff. Xcode BuildProject
passed again on November 29 (18.213 seconds), with no errors, log
`BuildProject-Log-20261129-125333.txt`. Native map/card source and these handover
notes are being committed together on `feature/play-together`. A Git push does
not publish an App Store build. No signed archive, upload or submission was
performed by this agent; the latest uploaded build has not been independently
verified. Complete distribution through Xcode Organizer and App Store Connect.
No API or database release is required for the native map changes.

Suggested What's New:

- Explore games on a map from Feed, Find Games and My Games.
- See attendance, available capacity and your participation status at a glance.
- Browse cleaner, more compact game cards with improved spacing.

My Games maps cover Upcoming, Requests and Waitlisted only; Past and History stay
list-only. Preserve the detailed pending acceptance items in the entries below.

## Compact game cards — November 29, 2026

The shared `CommunityGameRow` used by Feed/Find Games now puts title and full
date/time on one row when their natural widths fit; otherwise the header stacks.
Host and participation badge share a row, followed by court/distance and a compact
attendance row. Group thumbnails are 66×44 instead of 88×58; vertical padding is
reduced. Accessibility text sizes stack host/status and attendance metadata.
Game actions, data sources, map cards and My Games cards are unchanged.

Validation: Xcode BuildProject passed (17.242 seconds), log
`BuildProject-Log-20261129-121857.txt`; whitespace checks passed. Visual acceptance
remains open for short/long titles, group images, status badges and larger text
in light/dark appearance. No backend or deployment changes.

## My Games map — November 29, 2026 (local iOS source)

My Games now shows the shared floating map button only for Upcoming, Requests
and Waitlisted. Past and History have no map button. The map loads all cursor
pages from `games/mine` using the selected tab, then reads each distinct game's
existing authenticated detail endpoint for coordinates and attendance. It does
not substitute Feed results or apply Feed's future-start filter to schedule tabs.
Detail reads are sequential and cancellation/account/scene guarded; a failed read
shows the shared retry state rather than claiming complete results.

Selected-court rows reuse `NativeScheduledGameStatus` directly, preserving the
My Games labels/colors, including waitlist and offer status. Selecting a game
dismisses the map before navigating to existing game details. Account changes
clear map/detail presentation. No backend or database changes are required.

Validation: Xcode BuildProject passed (11.125 seconds), log
`BuildProject-Log-20261129-121532.txt`; whitespace checks passed. Simulator/device
acceptance remains open for tab-specific results, absent Past/History buttons,
multiple pages, detail-fetch errors, account/background changes and map-to-detail
navigation. Larger schedules require one additional detail request per game.
No deployment or store release was performed.

## Map game participation badges — November 29, 2026

Map game-list rows now show a shared `CommunityGameStatusBadge` above the title.
The Feed row reuses the same component, preserving its existing Going, Organizing,
Awaiting approval and Cancelled styling. Map rows additionally read the existing
signed-in participation endpoint for current viewer status, including Waitlisted,
Place offered, Removed and Request declined. Waitlist/offer colors match My Games
in light and dark appearance. No status is inferred from overall attendance.
Supplemental requests are cancelled/invalidated on account or scene changes;
failed requests retain only the status supplied by the original game response.
No backend or schema changes were made.

Validation: Xcode BuildProject passed (13.741 seconds), log
`BuildProject-Log-20261129-121058.txt`; whitespace checks passed. Visual checks and
account-specific going/pending/waitlist/offer/error cases remain open. No deployment.

## Feed map — November 29, 2026 (local iOS source)

Feed now exposes the same floating map button as Find Games. The shared map
accepts either a Find Games search or a Feed source. Feed uses the existing
`CommunityAPI.feed` endpoint with the selected `all`, `groups`, or `mine` filter
(signed-out requests use `all`), fetches every cursor page, deduplicates IDs,
and excludes games without a future start date to match the Feed list.
The map header identifies Feed · All, Feed · My Groups, or Feed · My Games;
its empty-state guidance refers to Feed filters. Find Games retains its applied
search and its existing endpoint.

Recurring games at identical coordinates share a game-count marker; selecting
it shows individual dated games and opens the existing details after dismissal.
Attendance badges, retry/cursor guards and account/scene invalidation are shared.

Validation: Xcode BuildProject passed (7.066 seconds), log
`BuildProject-Log-20261129-120622.txt`; whitespace checks passed. Runtime acceptance
remains open for all three Feed filters, signed-out Feed, multi-page upcoming-only
results, grouped recurring games, marker selection and detail navigation. No API,
database, signing or deployment changes were made.

## Find Games map — November 29, 2026 (local iOS source)

Added a 48-point circular map button above the floating dock on Find Games.
`ios-app/NativeGamesMap.swift` presents a MapKit sheet using the applied location,
radius, date, format and skill filters. It reads every cursor page from the existing
`CommunityAPI.games` route, deduplicates game IDs, groups identical coordinates,
and lets each marker's game list open the existing game-detail screen. Invalid
coordinates are excluded with an explicit count. Loading, retry, empty states,
show-all framing, cancellation and account/background invalidation are handled.
`ios-app/PlayTogetherView.swift` owns map presentation and opens the selected detail
after dismissal. Existing server visibility rules remain authoritative.

Prior implementation-session validation (as recorded by the previous agent):
Xcode BuildProject and whitespace checks passed. iPhone 17 simulator checks verified button placement above the dock, map loading, marker selection,
and opening the existing game details. Initial single-court framing was too tight;
it now shows neighborhood context (0.06-degree span) for nearby markers, including
the Show all action, while retaining manual zoom. Physical-device, large-result
pagination, repeated-cursor/error recovery and accessibility acceptance remain open. No backend,
website, database, signing, or store release changes were made.

Documentation review — November 29: checked these notes against the current Swift
source and Git diff; build and simulator checks were not rerun. The map uses the
last successfully applied Find Games search, not unapplied filter edits. It fetches
all pages before showing markers; a failed page or repeated cursor shows a retry
state rather than partial results. Panning/zooming does not issue a new area search.
Account changes dismiss the map; leaving the active scene clears its results and
returning to the active scene reloads them. These are source-verified behaviors,
not additional runtime acceptance results. No API/schema change or migration is
needed for this implementation, and no release of the map is confirmed.

### Attendance badges — November 29, 2026

Map annotations now show a compact material badge above the tennis-ball icon:
`2/4 going` for a single game with space, `Full` when playerCount reaches or
exceeds capacity, and `3 games` for multiple games at the same coordinates.
Counts use the existing API playerCount/capacity values, not summed availability
across different games. Tapping the badge or icon selects the existing court
card; the court name remains the annotation title. The marker accessibility label
includes the court name and availability, with a hint on the selection button.

Validation: Xcode BuildProject passed (7.14 seconds), log
`BuildProject-Log-20261129-120055.txt`. Badge rendering, selection, dense maps,
VoiceOver and large text still need simulator/device acceptance. This is a local
native UI change; no API, database or deployment changes.

Remaining map acceptance:

- [ ] Physical-device layout and marker-to-detail navigation, including multiple
  games at one coordinate and Show all framing.
- [ ] Multiple cursor pages, duplicate IDs, repeated cursors, page failure/retry,
  empty results and invalid-coordinate counts.
- [ ] Dismissal during loading, account changes and background/foreground reload;
  verify stale results do not reappear.
- [ ] VoiceOver, larger Dynamic Type sizes, light/dark appearance and narrow screens.

## Historical checkout snapshot — November 29, 2026

At documentation review, HEAD is `c875e06` (`Add native player discovery and invite
refinements`) on `feature/play-together`. Pending Swift work is
`ios-app/NativeGamesMap.swift` (staged addition plus unstaged refinements) and
`ios-app/PlayTogetherView.swift` (unstaged integration). The three accompanying
map documentation updates are this handover, `IOS_IMPLEMENTATION_WORKLIST.md`,
and `../docs/IOS_FEATURE_PARITY_CHECKLIST.md`. Existing staging was preserved.
This supersedes the checkout/changed-file snapshot below, not its historical QA.

For current web/API deployment state and procedures, use
[deployment architecture](../docs/DEPLOYMENT_ARCHITECTURE.md) and
[deployment workflow](../docs/DEPLOYMENT_WORKFLOW.md). Older deployment IDs below
are dated evidence, not the current release instructions.

## Historical status — November 28, 2026

### iOS release candidate — November 28, 2026

- The current source baseline is `a296bc2` on `feature/play-together`, and
  `origin/feature/play-together` is synchronized to that commit. The working
  tree has uncommitted iOS changes in `NativeAccount.swift`,
  `NativeCommunityLists.swift`, `NativeCreateGame.swift`, and
  `NativeGameInvitations.swift`, plus Xcode version metadata and the related
  handover/feature/separation documentation. No Worker, Functions, database,
  or website source change is pending in this working tree.
- Xcode project version is `2.0.3` (build `10`). The project built
  successfully, and RunProject launched it on the iPhone 17 simulator. The
  owner has tested the feature flows and reported that they work; the compact
  game-invite row layout was also reviewed in the simulator.
- No signed App Store archive, upload, or submission from this candidate has
  been confirmed. For an App Store release, archive and upload this iOS source
  as a signed native binary through Xcode Organizer/App Store Connect. Do not
  deploy Pages or Workers for these native-only changes.
- The shared game-invite API activity field is already available in Production
  Worker version `144cc518-b575-497b-8f1a-447df4916b32`; the Preview Worker is
  `59579f0c-5b61-4fd5-aada-15945f048fc6`. No additional backend rollout is
  needed for the pending native UI changes.

- Preview D1 `opencourts-dev` has migrations 0042 and 0043 applied.
- Production web assets are static Pages deployment
  `https://c1093cbc.opencourts.pages.dev`; API requests use independent Worker
  version `144cc518-b575-497b-8f1a-447df4916b32` on `opencourts.us/api/*`.
  See the [deployment architecture handoff](../docs/DEPLOYMENT_ARCHITECTURE.md)
  for current web/API boundaries. Reminder scheduler Worker
  `cff7613f-0e31-4e55-837b-07c47635f612`, APNs/badge Worker
  `5ef2710b-2c8c-48a4-92cc-c198d0f35e67`. Production migrations 0042/0043
  are applied. Reminders fan out through existing eligible Web Push (website
  and Android TWA) and APNs (iOS) registrations and create separate 24-hour
  and 3-hour inbox entries. A real reminder's receipt has not yet been
  confirmed; never create synthetic Production games or notifications.
- Previously reviewed App Store builds and their dated release notes below are
  historical. The current release candidate and its version/build state are
  recorded above; do not infer that this candidate has already been uploaded.
- The owner has confirmed Production APNs notification receipt and that the
  previously reported chat issue is working. A notification-tap crash was
  diagnosed in Build 8 and a SwiftUI environment-injection fix is in source;
  confirm it on the build in review after release. Do not change APNs/backend
  for any remaining tap crash without new evidence.
- The owner confirms Apple and Google sign-in work on the Production website
  and native iOS app after the Apple key formatting correction. This does not
  change the native app's separate signing, build, or App Store release process.
- Find Players activity labels are deployed on the website. The feature returns
  coarse status only; existing players have no historical timestamp and gain
  one after authenticated use. A missing status field is not evidence that an
  exact activity time should be exposed.
- Website and Android notification behavior is unchanged except for the
  requested 24-hour/3-hour game reminders and activity-recency feature.

See the [Production issue handover](../docs/PRODUCTION_ISSUE_HANDOVER.md),
[feature parity checklist](../docs/IOS_FEATURE_PARITY_CHECKLIST.md), and
[notification architecture](../docs/NOTIFICATION_ARCHITECTURE.md) for the
current server contracts. The long dated entries below are the investigation
history; older “local only,” “not deployed,” and pre-fix statuses are historical
checkpoints superseded by this section and the latest dated deployment records.

### Lock-screen push failure confirmed — November 27, 2026

The owner clarified that the app icon badge shows the expected count but no lock-screen alert arrives. Read-only Production D1 checks found push opt-in enabled, one valid active Production APNs device registration (`production`, topic `us.opencourts.ios`, active iOS session), and a recent failed APNs delivery (`provider_403`). The sender was then instrumented to persist only an allowlisted/normalized provider reason; no token, payload, response body, or secret is logged. Controlled retry of that same legitimate unexpired delivery produced `provider_reason_badenvironmentkeyidintoken`, which corresponds to Apple's `BadEnvironmentKeyIdInToken`.

Read-only Preview/Production config comparison: both use Team ID `D8Z42UUJXX`, Key ID `PL878X442V`, topic `us.opencourts.ios`; Preview uses sandbox APNs and the dev DB, Production uses production APNs and the production DB. Preview previously returned APNs HTTP 200 and the owner confirmed a physical device alert. Production rejects the same configured Key ID for the production environment. Apple now supports APNs signing keys scoped to Development or Production; a Development-only token key is a strong explanation for sandbox success and Production rejection. Both Workers have `APNS_PRIVATE_KEY` by secret name, but encrypted values cannot be compared through Wrangler. No secret values were read or changed. Apple documentation: [APNs response errors](https://developer.apple.com/documentation/usernotifications/handling-notification-responses-from-apns) and [APNs authentication token keys](https://developer.apple.com/help/account/capabilities/communicate-with-apns-using-authentication-tokens/).

The Production diagnostic-only APNs Worker versions were `53b88674-8c89-4801-a56a-3deca632e855`, `d46cbf78-a155-41f7-ae2e-bf98aeef087e`, and `d741d26b-9fd7-4ab0-baf4-a4b2b13937a4`; latest is active. No website, Android, Web Push, shared preferences, or iOS client code changed. Next: owner checks Apple Developer key scope for Key ID `PL878X442V`. If Development-only, prepare a Production-capable key, then explicitly authorize changing only the isolated Production APNs Worker credentials/config. Preview remains untouched. Verify an authorized real delivery returns APNs 200 and reaches the device before closing. Do not change secrets without explicit authorization; the owner's standing constraint is to preserve secrets.

Owner clarified that the APNs secret private key was changed and believes the Key ID is correct. The private `.p8` still must correspond to the configured Key ID and be Production-authorized. The 403 reason identifies an environment/key-ID rejection; it does not independently distinguish a Development-scoped key from an incorrect private-key/Key-ID pairing. Verify the key metadata and `.p8` origin in Apple Developer before any further secret change.

Owner requested a rebuild and retry. Rebuilt/deployed the isolated Production APNs Worker as `f49483db-0adc-4928-a026-42191b65edb0`; Functions TypeScript compilation and whitespace check passed. Requeued exactly one legitimate existing unexpired approved notification to the owner's active Production iOS registration. APNs again returned `BadEnvironmentKeyIdInToken`; the delivery is failed after one attempt, so Apple did not accept it and no lock-screen alert was delivered. No new notification/event was generated and no secret was read or changed. Rebuilding did not resolve the provider authorization issue. Next: verify that the active replacement `.p8` is Production-enabled and matches the configured Key ID, then authorize any narrowly scoped Production secret update if required.

Owner now recalls selecting “Sandbox”/development when creating the APNs key. Given the Preview sandbox success and Production's `BadEnvironmentKeyIdInToken`, this is the leading explanation. Confirm the key's environment scope in Apple Developer; a Production-enabled APNs key is needed on the Production Worker. This is server configuration and does not require an iOS rebuild. Preserve the existing secret-change constraint: agent has not updated any APNs secret.

Owner supplied new APNs Key ID `Q3593PGS2H` after replacing the private-key secret. Updated only the Production Worker `APNS_KEY_ID`, deployed version `dcb50a35-55b7-4ff1-9066-6c1b4832d156`, and retried one existing eligible notification. APNs response changed to `InvalidProviderToken`; Apple did not accept the notification. Next verify key ID ↔ `.p8` match and Apple Team ID `D8Z42UUJXX` ↔ key team, plus APNs enabled and topic `us.opencourts.ios` authorized. Then retry once. Never send `.p8` material through chat.

Follow-up: live version metadata confirms `APNS_KEY_ID=Q3593PGS2H`. The shared checked-in `release/wrangler.apns-production.json` still had `PL878X442V`, which could have reverted it on a later deployment. Updated the Production config to `Q3593PGS2H`; Preview sandbox intentionally remains `PL878X442V`. No new deploy or notification retry was necessary because the live Production Worker was already on the new ID.

Owner then requested another rebuild/retry. Rebuilt from the corrected checked-in config and deployed `233b157c-8f44-4139-839c-88283cff98bb`; Wrangler confirms `Q3593PGS2H`. Retried the same eligible approved delivery once; APNs returned `InvalidProviderToken` again, so it remains unaccepted. The next useful step is verifying `.p8`/Key ID, Team ID, and topic authorization; another code rebuild with the same credentials is not expected to change the provider response.

Owner identified that the APNs private key had been added to the wrong Worker and corrected it. Redeployed the isolated Production sender as `aac56dc5-fcfe-42f3-892d-1ffe3f5cdc9a`, keeping `Q3593PGS2H`. Retried the existing eligible approved delivery; D1 recorded `sent` with one attempt and no error. Owner confirmed receiving the notification on the phone. Production APNs delivery is verified. No secret value was read or changed by agent; Preview, website, and Android notification behavior were not modified.

## Intermittent notification tap launch — November 27, 2026

After confirming Production push receipt, owner reports tapping notifications sometimes opens the app and sometimes does not. This is distinct from APNs delivery. In the current source, `NativePushAppDelegate.userNotificationCenter(_:didReceive:)` parses the payload and queues a tap on `MainActor`; `ContentView.presentPendingPush()` opens `NativePushOpenedView`; that view then calls `NativePushCoordinator.authorizedDestination(...)` to validate the target against the current authenticated account/session. Thus backend authorization can affect destination routing after launch, but not whether iOS launches the app in response to the tap.

Historical evidence: physical iPhone crash reports showed UIKit assertion failures when the notification delegate completion ran off-main. The code was fixed to use explicit completion-handler delegate methods and complete on `MainActor`; earlier Preview game/group tap checks succeeded afterward. Current Production binary inclusion of that fix and this report's exact failure mode are unconfirmed. Next distinguish: (1) app not launched/crash, (2) app opens to Inbox/fallback, or (3) app reaches the target. Check installed version/build against the MainActor callback fix; for (2), inspect safe backend destination authorization results. Do not change APNs sender configuration for this separate issue absent evidence.

Owner clarified two repeatable outcomes: taps sometimes open the app directly to Inbox; other times the app begins opening and crashes. These indicate two separate layers: Inbox is the intended safe fallback when `authorizedDestination(...)` cannot validate the payload against the active registration/session/backend; a launch crash points to iOS callback/lifecycle or destination presentation. Historical crash evidence matches the latter, but the current App Store binary's inclusion of the callback fix is not confirmed. Next check the installed marketing/build version against the version containing the explicit MainActor callback fix. For Inbox fallback, capture only whether the API call succeeded and the safe result category (no tokens, actor IDs, or notification payload identifiers). For crash, inspect the latest device crash report and compare its stack to the old delegate-completion failure. No APNs backend changes indicated.

Owner confirms the crashing live App Store app is version `2.0.1` / build `8`. The MainActor notification-delegate completion fix is present in the source commit dated November 25, before the workspace was bumped to 2.0.1/build 8, so build 8 is expected to contain it; the exact App Store archive-to-commit mapping has not been independently verified. Xcode's App Store crash aggregation query for `us.opencourts.ios` currently returns no signatures. Need the newest iPhone `.ips` crash report from Xcode Devices and Simulators → View Device Logs to distinguish a recurrence in `didReceive` from a crash in `NativePushOpenedView` / `NativeGameChatView`. The attached iPhone appeared as a run destination, but the device-interaction session could not select it, so the report was not retrievable through that tool. Until the stack is available, do not claim a specific current crash cause or change backend/APNs code.

Owner performed another tap on the live notification and confirmed the app crashed again. After reconnection, Xcode's run-destination list now shows the iPhone 17 Pro Max as an eligible physical device, but the non-workspace device-interaction session still rejects it and offers simulators only. No live process/console capture or device log was available. App Store crash aggregation filtered to version 2.0.1 still returned no signatures. Current evidence confirms reproducibility on build 8 but does not identify the faulting frame. Obtain the newest `.ips` from Xcode Devices and Simulators → View Device Logs, or iPhone Settings → Privacy & Security → Analytics & Improvements → Analytics Data, then inspect the OpenCourts crash report. Do not change backend/APNs code absent evidence.

Owner uploaded `/Users/bigdataanalalytica/Downloads/Analytics-2026-11-24-082635...session.ips.ca 2.synced`. Inspected file is `bug_type: 211` and contains only `MobileAssetDownloadResultsV3_GMS90Days` for Apple's visual asset download; it has no OpenCourts process, exception, crashed thread, or app stack, and predates the Nov 27 reproduction. This is not the needed crash report. Request the Analytics Data item whose filename begins `OpenCourts-` and whose timestamp matches the latest crash (or export OpenCourts from Xcode device logs).

Owner reports there is no Analytics Data item named `OpenCourts`. Do not assume app-name naming; ask for a screenshot of the Analytics Data filenames near the crash timestamp or any `.ips` report from that time. Check process/app name inside the report before diagnosing. Xcode run destination recognizes the phone but device-interaction session cannot retrieve its logs; Apple aggregate crash query still has no 2.0.1 signature.

Owner uploaded `/Users/bigdataanalalytica/Downloads/Analytics-2026-11-27-074210...session.ips.ca.synced`. Inspected header is `bug_type: 211`, timestamp 2026-11-27 07:40 -0500; body is `MobileAssetDownloadResultsV3_GMS90Days` for Apple's `com.apple.MobileAsset.UAF.FM.Overrides` download. Despite same-day timing, it has no app process, exception, or crash stack and is not the notification crash report. Continue seeking an actual crash report (typically `bug_type: 309` / app crash with process and crashed-thread section) or retrieve crash logs through Xcode/Apple diagnostics.

**Crash report received and analyzed (November 27):** `/Users/bigdataanalalytica/Downloads/ios-app-2026-11-27-072435.ips` is the actual App Store crash report: app `ios-app`, `us.opencourts.ios`, version `2.0.1`, build `8`, iPhone OS `27.0.1`; launch at 07:24:31.759, crash at 07:24:35.494. `EXC_BREAKPOINT` / `SIGTRAP` on the main thread. Top stack is Swift `_assertionFailure` → `SwiftUICore specialized EnvironmentValues.subscript.getter` → SwiftUI dynamic-property/view-graph evaluation; it is not the previously observed off-main notification delegate completion crash. The app frame is unsymbolicated in the available report. Source inspection found `NativePushOpenedView` routes chat to `NativeGameChatView`, which requires `@Environment(OpenCourtsStore.self)`, while the sheet content did not explicitly inject the shared store. Added `.environment(store)` to the notification/account sheet's `Group` in `ios-app/ContentView.swift` so every push destination in the sheet receives the required store. Xcode BuildProject succeeded Nov 27 (10.132 s; no errors). This is a concrete fix for the missing environment dependency consistent with the crash; the App Store archive's unsymbolicated app frame prevents definitive line-level attribution. No device install or physical crash retest was performed; keep release validation pending. No backend/APNs configuration changed.

**Additional crash reports (November 27):** Owner supplied `ios-app-2026-11-27-072744.ips`, `072551.ips`, `073651.ips`, `073839.ips`, and `074726.ips`. All five identify the same App Store app/version/build (`ios-app`, 2.0.1/8), same app binary UUID `524fc98f-eda6-3f11-8989-c8ec1853a6dc`, OS 27.0.1, and identical main-thread `EXC_BREAKPOINT`/`SIGTRAP` stack at Swift `_assertionFailure` → `EnvironmentValues.subscript.getter` → SwiftUI dynamic-property update. This corroborates one reproducible SwiftUI environment-context crash, distinct from the delegate callback failure; no second crash signature appears. Four reports occur about 3.6–3.8 seconds after process launch; one report is captured about 67 seconds after launch. They all predate the local environment-injection fix/build. App frame is unsymbolicated, so exact Swift property remains inferred. Confirm with a device/TestFlight build containing the fix.

Owner clarifies one reproduction reached Inbox, then tapping the game/chat destination crashed for the same conversation. Report `ios-app-2026-11-27-072551.ips` shows process launch at 07:24:43.756 and crash capture at 07:25:50.705 (~67 seconds later), with the exact same SwiftUI environment assertion as the fast-launch reports. This timing is consistent with the Inbox destination reproducing the same environment-context failure, not a separate crash. The explicit `.environment(store)` on the enclosing notification sheet `Group` supplies `OpenCourtsStore` to both `NativePushOpenedView` and its fallback Inbox/navigation destination. Physical retest after a build with this injection remains required.

**Feed sign-in card visual adjustment (November 27):** Owner requested that the Feed “Sign in or create account” button match the My Games prompt by removing only its trailing disclosure arrow. The Feed card's `NavigationLink` is inside a `List`, which supplies a disclosure indicator; applied `.navigationLinkIndicatorVisibility(.hidden)` to that specific link in `ios-app/PlayTogetherView.swift`. Xcode BuildProject succeeded Nov 27 (7.691 s; no errors). No screenshot/device retest performed. Other navigation indicators remain unchanged.

**Dry Courts compact layout (November 27):** Owner asked to reduce whitespace while retaining all information, colors, and making three courts fit on one screen when possible. In `ios-app/ContentView.swift`, tightened `RainPlannerSection` spacing and insets; reduced DryCourtCard vertical spacing, score-ring diameter/stroke, card padding/shadow, rainfall-pills spacing/padding/type size, and Directions button padding. Existing scores, status text, distances, rainfall periods/amounts, lighting/court-count badges, directions action, and colors are preserved. Xcode BuildProject succeeded Nov 27 (5.863 s; no errors). No device screenshot retest yet; long names and platform size may still require scrolling.

Owner scope clarification: this is an iOS APNs issue only. Website and Android notifications are working; do not change either path. Keep follow-up changes confined to iOS registration and the dedicated APNs sender, without modifying browser Web Push, Android notification behavior, or shared notification preferences.

## Find Games public-list decoding fix — November 24, 2026

The iPhone 18 Pro simulator reproduced “Play Together could not load” on Find Games. Preview `GET /api/games?radius=25&format=any&skill=any` returned HTTP 200, but public game DTOs intentionally omit `organizer.id` to avoid exposing a private player identifier. `CommunityGame.Organizer.id` was required, so JSON decoding failed and the UI replaced the error with a generic unavailable state. Made the organizer ID optional and show the existing initials avatar when no ID is present; authenticated feed responses can still load permission-checked avatars. Xcode BuildProject passed (log `BuildProject-Log-20261124-230544.txt`). Reinstalled the changed build and verified on iPhone 18 Pro: Find Games loaded “Tuesday Test” and “Friday Night Test” with no error; authenticated Feed and Find Games requests completed without decode/network errors. Evidence is under `/var/folders/f9/zp9bxcn162s728_11yqvm6d00000gn/T/ActionArtifacts/99C8AD4E-012B-4CCC-AFFC-08BFF85FA05E/DeviceInteractionSynthesize/` (prefix `Verify Find Games Fix-23_08_22_813`). No backend, Preview, Production, database, or secrets were changed. This is an iOS client fix and requires a new app binary for release; no upload/deployment was performed.

## Backend content moderation — November 24, 2026

Local implementation adds a fail-closed shared moderation gate before individual-game, series-chat, and group-chat writes. It also checks group-discussion post creation, comments, and edits before save/triggered notifications. Exact retries of already-saved submissions skip repeat provider calls. The gate first normalizes text and checks a small exact-word/phrase list, then calls OpenAI `omni-moderation-latest`; Cloudflare Workers AI `@cf/meta/llama-guard-3-8b` is called only if OpenAI is missing, unavailable, rate-limited, or at the app quota. Rejections return a friendly 422; moderation/budget failure returns retryable 503. Existing reporting, block, and moderator queues are untouched.

Quota reservations use atomic D1 upserts in migration `0041_content_moderation.sql`. Defaults are capped at 4,000 OpenAI requests/day, 200/minute, and 8,000 estimated tokens/minute; Workers AI is capped at 50 fallback requests/day and 4,000 estimated neurons/day; each account is capped at 20 moderation attempts/minute and 80/day. Failed provider reservations/calls are conservatively counted. Limits can be lowered with `OPENAI_MODERATION_DAILY_LIMIT` and `WORKERS_AI_MODERATION_DAILY_LIMIT`; values above the safe defaults are clamped. Expired accounting rows are pruned by the existing scheduled push worker.

Validation before Preview: moderation/chat/discussion tests passed 104/104 in the isolated candidate; `npm run build:dev` passed (existing Vite large-chunk advisory). Tests cover tennis-language pass-through, obfuscated profanity, AI rejection before save/notifications, fallback, both providers unavailable, concurrent calls at a one-request daily budget, and discussion post/comment/edit moderation. Provider calls are mocked; no external AI moderation request was made. Preview smoke checks after deployment returned HTTP 200 from `/api/auth/me` and `/api/games`; these confirm the Pages functions and Preview database are reachable, but do not exercise authenticated message submission or live AI-provider responses.

Preview rollout completed November 24: Preview secret `OPENAI_API_KEY` was confirmed present without reading its value, and Workers AI binding `AI` was confirmed present. A moderation-only detached candidate from branch commit `8084120` was deployed as Pages deployment `ca26ddb0` to `feature/play-together`: https://feature-play-together.opencourts.pages.dev. This supersedes deployment `a747fd77` and adds red error treatment for rejected messages plus an exact dictionary match for the evasion spelling shown in the owner's screenshot. The isolated D1 migration 0041 remains applied. Production configuration, secrets, database, deployment and the primary working tree's unrelated changes were not modified. The Preview stylesheet, `/api/auth/me`, and `/api/games` returned HTTP 200 after deployment. Focused tests/build passed before deployment; live authenticated and provider checks remain open.

Native iOS rejection handling is also changed locally: a definite HTTP 422 clears the unsafe retry lock, preserves the rejected text so the player can edit it, and displays the red server explanation without hiding the conversation. Xcode BuildProject passed (`BuildProject-Log-20261124-234900.txt`). This native fix is not part of the website deployment; install a new debug build to verify it. A new App Store binary is required if this native UX fix is to reach released users. No archive or upload was performed.

Historical pre-rollout gate (November 24): review Production AI cost controls and privacy disclosure, apply migration 0041, then deploy moderation. This gate was superseded on November 26–27: migration 0041 was already applied, policy disclosure shipped, moderation/auth were restored, and Production `AI` binding was added in deployment `6cb8a410`. Live authenticated Production pass/reject/fallback acceptance remains open; do not read the historical “Before Production” text as current deployment status.

Scope caveat: profile bios, game descriptions/notes, group descriptions and other freeform user content have not been audited or added to this pipeline; review them before claiming all UGC covered for App Review Guideline 1.2. Keep this as a distinct follow-up, not an assumed completion.

Historical next step (November 24), superseded by the Production rollout below: run authenticated provider checks and audit the remaining user-generated-content surfaces. Continue the broader UGC/App Review audit; this chat fix does not establish moderation coverage for profiles, game descriptions/notes, or group descriptions.

## Historical continuation — court discovery and autocomplete (November 23, 2026)

- Latest owner finding/fix: `22033` could show a Ukrainian result first because the suggestion API used global Photon ranking. The API now gets the preferred country first (active/saved place or browser locale), then adds other-country fallbacks; a five-digit ZIP defaults to US preference and exact ZIP matching. The suggestion cache key includes the preferred country. Native Courts and Create Game send their selected place country as the preference.
- Venue grouping now removes court-number suffixes (for example, “Chantilly High School Tennis Court 1”), groups same-facility courts within 0.15 miles regardless of per-court lighting/surface/access/shelter differences, and reports an aggregate court count. Mixed lighting/surface metadata stays conservative. This change is shared by website court results, native Court results, and authenticated Create Game signing.
- International routing parity follow-up: `OpenCourtsAPI` now resolves explicit country names/codes using the website's supported-country rules and ISO region names; `OpenCourtsStore` persists the resolved country with a selected place. GPS locations reverse-geocode `CLPlacemark.isoCountryCode`, so foreign coordinates do not silently use the US court feed. Both Courts and Create Game pass non-US country codes to `/api/courts`. On the authenticated `/api/games/courts` route, international searches skip the US-oriented D1 shortcut and US-only Overpass context enrichment and use the website's country-aware international provider/catalog handler. Venue grouping and signed proofs remain in place. Xcode BuildProject passed at `BuildProject-Log-20261123-140642.txt`; `npx tsc -p functions/tsconfig.json --noEmit` and `git diff --check` passed. This is local source only; Preview/device verification is pending.
- Debug location suggestions now use `NativeCommunityAPI.origin`, matching the configured Preview backend; release builds continue to use `https://opencourts.us`. This prevents a debug/Preview build from silently querying production for autocomplete while its signed-in community API uses Preview.
- Main Courts search and Create Game address suggestion states now distinguish “no suggestions” from temporary API failure and show that feedback beside the field.
- Courts results persist for three days in `OpenCourtsStore` and in Create Game's per-account/per-location cache. The persistent app cache stores court records only; forecasts, alerts and rain results are not restored. Create Game strips the 30-minute signed proof from cached records, shows those records immediately, and refreshes the authenticated court endpoint to obtain current proofs before a court can be submitted. A cached-row tap during refresh is carried into the response; a cached-row tap after a failed refresh starts a new verification search.
- Duplicate courts are grouped before signing by reusing `groupCourtsByVenue` from `src/services.ts`, the same venue grouping used by Courts. One venue selection uses a merged location/id and reports the consolidated court count, e.g. “6 courts.” This remains distinct from the number of courts planned for the game.
- BuildProject passed at `/var/folders/f9/zp9bxcn162s728_11yqvm6d00000gn/T/ActionArtifacts/486622A5-3202-4939-AF4E-39AEBFACD9E8/BuildProject/BuildProject-Log-20261123-135916.txt`; `npx tsc -p functions/tsconfig.json --noEmit` passed. No tests, deployment, simulator/device acceptance, or game submission occurred.
- Data path: US authenticated `/api/games/courts` reads the isolated D1 catalog when matching courts exist, otherwise uses `/api/courts`, then performs bounded Overpass context enrichment, groups venues, and signs results. International searches now go directly through country-aware `/api/courts` without those US-specific shortcuts.
- Latest build: Xcode BuildProject passed at `BuildProject-Log-20261123-141503.txt`; `npx tsc -p functions/tsconfig.json --noEmit` and `git diff --check` passed. No deploy or device acceptance occurred.
- Next: verify Preview returns Virginia first for `22033` and one Chantilly High School venue with the combined count. Then verify international explicit-country/GPS searches, cached rows and proof refresh. Production requires deploying and verifying these changes. Continue Batch 3 creation permissions, DST, account/archive races and ambiguous retry. Per owner direction, finish notification-specific testing last.

## Stability priority — November 22, 2026

Owner paused feature work after Edit Game returned to the main map and other actions opened unexpected screens. Simulator baseline reproduced Play Together → My Games → Saturday game → Edit game: editor flashed, then Map appeared; process stayed running. Treat as navigation/presentation failure, not a crash. Targeted changes retain NavigationLink source rows and presenting game/group state when covered by child screens; in-flight work is invalidated, while account changes and scene privacy clearing remain. My Games/My Groups retain explicit account-change clearing. The first lifecycle-only build still reproduced the collapse. Presentation ownership was then moved from transient AppHeader toolbar content to stable ContentView; toolbar buttons now use bindings. That build passed but both Edit and Invite still collapsed to Map in a freshly built simulator binary. Host dialogs were then consolidated into a single NativeGameHostAction item sheet on the parent game-detail List, capturing game/version independently of participation reloads. Edit stayed open and Cancel returned to the correct game in the simulator after this move. Owner then confirmed cancel/other game-detail actions shared the failure. All participation confirmation dialogs and the leave-place sheet were also moved to the parent List; the leave form now owns its draft/busy/error state, with existing guarded mutation callbacks. Account/scene changes clear parent presentations. Owner also requested predictable dialog placement. Destructive confirmations now use centered system alerts with action-specific labels; game tools/leave use explicit large sheets. Build passed (19:18:37). Simulator acceptance passed: Edit/Cancel, Invite/Done, Schedule/Done, centered Cancel Game alert/safe Cancel, Stop Playing/Keep my place, Courts→Map→reopen Play Together, and Account. No saves, invites, destructive confirmations or other server mutations were performed. Physical-device retest, actual edit/decision outcomes, scrolling refresh continuity, other routes and accessibility remain open. Do not mark the wider stability audit complete.

Owner separately confirmed **game request notifications work on the real iPhone**. Group request receipt/tap had already been confirmed. This confirms delivery only; remaining navigation, request decision and lifecycle acceptance stays open.


Latest verified push status (November 22): owner confirmed group and game request notification receipt on the real iPhone 17 Pro Max; group tap opened Reston Tennis. Dedicated sender/Preview opt-in remains limited to sam test. Request decisions and remaining lifecycle scenarios require acceptance. Production and existing auth secrets unchanged.

## Standing owner instructions — November 22, 2026

Act as a senior iOS developer and senior UI/UX designer to develop the existing app across the iOS checklist. Continue from the newest verified handover and current implementation; use engineering and design judgment to deliver compact, coherent native experiences. Implement and verify manageable feature slices, preserving existing Courts behavior and server-authorized product rules. Keep these handovers, the implementation worklist and detailed parity checklist updated after every slice so the next agent can continue. Record changed files, actual validation, unresolved risks/acceptance gaps and the concrete next task. Never equate source implementation or a successful build with complete feature/release acceptance. This is continuing development authorization within the existing environment/data safeguards; existing production, secrets, signing and release restrictions remain in force.

## Group-game policy decision — November 21, 2026

User clarification supersedes historical public-group event exceptions (including migration 0022 and the November 18 public-event rollout notes): **all group games are members-only, in both public and private groups**. Public visibility exposes the limited group preview, never its games. A player requests group membership first; an active Owner, Co-owner or Organizer approves the request; only then can that approved active member view/join group games, subject to capacity and existing lifecycle rules. Pending, rejected, removed and signed-out players have no group-game access. Game-host approval, invitations and shared URLs cannot substitute for membership approval. Standalone public/unlisted games retain their separate host-approval rules. Organizers approve/reject membership requests but do not gain group metadata, role-assignment, archive or other managers' game powers. Legacy Admin compatibility remains existing behavior.

Local implementation: membership checks in details, discovery/feed, participation, chat, invitations, inbox and push delivery; migration `0036_members_only_group_games.sql` restores the database participant guard and includes Organizers in membership-request notifications. At the November 21, 2026 checkpoint, this migration and server changes had not yet been applied remotely. That dated status was superseded by later Production rollout records; the December 9 migration-ledger check reported no pending Production migrations. Review existing outsider attendance/requests for a separate explicit migration decision before rollout; this migration does not silently delete historic attendance. Native group membership approval UI is now implemented locally with a timestamp conflict guard (latest continuation); check the current deployment handoff for backend rollout and acceptance status. Native request/leave and approved-member game navigation exist.

Updated November 21, 2026. This document describes the current native project for future iOS work. It is a working handover; inspect current code and newer evidence before relying on a status. The implementation queue is [IOS_IMPLEMENTATION_WORKLIST.md](IOS_IMPLEMENTATION_WORKLIST.md), and the detailed requirement IDs are in [the repository parity checklist](../docs/IOS_FEATURE_PARITY_CHECKLIST.md).

## Product direction

OpenCourts is an existing native SwiftUI app. Courts and Play Together are two connected experiences in the same app. The header switches between them and keeps account access available. Play Together has Feed, Find Games, My Games, Groups and Players destinations. The owner wants the website's functionality and visual consistency, adapted into compact, polished iPhone layouts. Use the app's existing colors, selected/unselected navigation states, icon treatment and typography. Avoid oversized empty space, duplicate headings and nonfunctional placeholder controls.

## Project map

- `ios-app.xcodeproj` and `ios-app/MyApp.swift`: Xcode project and native entry point.
- `ios-app/ContentView.swift`: Courts screens, main header, bottom navigation and brand styles.
- `Models.swift`, `OpenCourtsAPI.swift`, `OpenCourtsStore.swift`: shared court, location, weather, rain and data-loading models and logic.
- `ios-app/PlayTogetherView.swift`: full-screen community navigation, public/personal discovery, filters and game/group details.
- `ios-app/NativeGamesMap.swift`: Find Games MapKit sheet, complete paginated discovery, coordinate grouping and selected-location game cards.
- `ios-app/CommunityAPI.swift`: community models and API transport.
- `ios-app/NativeAccount.swift`: account state, native provider sign-in, Keychain session and account/profile flows.
- `ios-app/NativeCommunityLists.swift`: My Games, My Groups, group membership, player discovery, invitations and safety controls.
- `ios-app/NativeGroupEditor.swift`: native create/edit metadata, visibility confirmation, creation retry and edit-version guards.
- `ios-app/NativeGroupRequests.swift`: authorized membership review and timestamp-bearing approve/reject decisions.
- `ios-app/NativeGroupMembers.swift`: approved-member directory/search/pagination and authorized confirmed removal.
- `ios-app/NativeGroupRoles.swift`: Owner-only role choices, current-authority checks and confirmed assignment.
- `ios-app/NativeGroupInvitations.swift`: manager link expiry/sharing/revocation and recipient pasted-link preview/pending request.
- `ios-app/NativeGroupCover.swift`: public cover reads and Owner/Co-owner system picker, unsaved preview, confirmed publish/replace/remove with lifecycle guards.
- `ios-app/NativeSeriesManagement.swift`: authorized occurrences, single/future schedule previews, exceptions/cancellation, explicit confirmation and original-actor exact-body retries.
- `ios-app/Info.plist`, `ios-app/ios-app.entitlements` and project settings: platform integration. Preserve the existing app identity and signing settings.

Paths reflect the current checkout. The Xcode project uses its own project-structure paths, which can differ from filesystem paths.


## Current continuation: group-event creation (November 21)

- Implemented the missing Group event option in NativeCreateGameView. Membership suggestions come from authenticated groups/mine, require active group and active membership, and include Owner/Co-owner/Organizer only; legacy Admin is excluded. CommunityGroup.canSuggestGameHosting is a presentation helper, not an authorization grant.
- The form has loading/error/empty/refresh states and an explicit group picker. It explains public/private discovery and member instant joining. Creation sends visibility=group, groupId and joinPolicy=instant; public/unlisted retain approval.
- Before a new group submission, memberships are fetched again. Existing exact-body/request-ID retries remain unchanged and are checked against the original player. Group options clear on account/lifecycle/disappearance and request generations reject stale results. The create handler continues to enforce current membership, permissions, capacity and privacy.
- Xcode build and Create Game file diagnostics passed. Eight decoded Swift membership fixtures passed (Owner/Co-owner/Organizer accepted as suggestions; legacy Admin, Member, pending membership, archived group and missing optional fields excluded). Existing games/groups backend suites passed 103/103. Simulator evidence is recorded below. No server deployment, migration, production changes or game creation has been performed.
- Still open in batch 3: authenticated group creation for public/private groups, role removal/archive/account change races, ambiguous retry and DST/date-boundary acceptance, and live verification after the court-search timeout/error-placement fix below. Batch 4 (join/leave/host management) follows; profile-photo account avatar remains explicitly queued in batch 8.

## Current continuation: court-search diagnosis and native-create contracts (November 21)

- Reproduced the silent Fairfax, VA search: after waiting, the lookup returned idle at the top of the form; scrolling to the bottom revealed “The request timed out.” There was no scene interruption. The error existed but was out of view.
- Court/manual-geocode failures, empty results and lifecycle interruption now use courtError displayed inside Choose a court, beside the lookup controls. Submission failures remain beside Create/Retry. Editing location or changing entry mode clears obsolete lookup messages.
- NativeCommunityAPI.request now accepts an explicit timeout with the existing 20-second default. Only the read-only games/courts discovery call uses 45 seconds to accommodate discovery followed by bounded context enrichment. Build and NativeAccount/NativeCreateGame live diagnostics passed.
- Added eight durable native-bearer cases in tests/groups.test.ts using an isolated in-memory database: public/private group creation with native fields and no duplicate on exact retry; conflicting retry rejection; permission/membership/archive changes before creation; CSRF and account switching; revoked session after success; DST gap/fold rejection with no partial write. The games/groups/native-auth suites passed 125/125. These are local server-contract checks, not remote simulator submissions.
- Live lookup and inline-error checks passed as recorded below. Signed court selection is confirmed below. Still required: actual native public/private submissions using confirmed synthetic Preview accounts, dropped-response retry, mid-request account/permission races and physical-device acceptance. Do not claim all G01–G04 acceptance is complete from local tests. No deployment, production changes or Preview game writes were performed.

## Current implementation and evidence

- Create Game continuation: the existing local native form is wired from community discovery and supports signed court selection, geocoded manual locations, public/unlisted games, court time zones, capacity, weekly repeats and acknowledgements. This continuation invalidates court lookups after edits/mode/account/lifecycle changes, clears account-bound selection/results, validates manual name/address lengths, supplies every supported 15-minute duration, shows submission progress and warns before leaving an ambiguous result. Existing exact-body/request-ID retry and original-player checks are retained. Xcode build passed, file diagnostics were clear and the existing games backend suite passed 57/57. Group visibility/selection has since been added as described in the current continuation above; authenticated create/retry/DST/capacity acceptance and full recurrence management remain open. No game was submitted by this continuation and no backend was deployed. Simulator checks on iPhone 18 Pro / iOS 27.2 confirmed the authenticated form opens, 105/135-minute duration choices are present, a 75-minute selection persists, manual entry exposes the expected fields, and incomplete creation stays disabled. No layout issue was observed in those targeted checks; no game was submitted.

- Feed Your Groups now loads the signed-in player's memberships from `groups/mine`, displays compact group shortcuts and a See all link, and provides loading, empty and retry states. Requests are invalidated and private results cleared on account/background changes. Xcode build passed; the simulator displayed an existing membership and verified See all and Find groups. The final header-spacing adjustment built successfully; membership-revocation and two-account acceptance remain open.

- Courts, map, location, weather, radar and international forecast functionality existed before the community work. The older iOS README contains historical gaps; verify current code before implementing them again.
- Community navigation, public game/group discovery, search and basic detail screens are present. The simulator has opened all five tabs, account and the Courts return action. Selected navigation styling was aligned with the main screen. This is not a full feature or accessibility acceptance pass.
- Native Google and Apple controls and a native provider exchange exist in the development build. The owner reported successful Apple and Google sign-in on Preview simulator. This does not establish production native authentication, cross-provider linking, same-account mapping in every scenario, or physical-device acceptance.
- Profile editing, player search, game invite picker, blocking/reporting, basic group membership, My Games and waitlist offer actions exist. Screen presence does not prove full website parity or all server edge cases.
- Compact Players rows place the avatar/name, invite button and safety menu together, with location/skill below. The simulator check confirmed the invite sheet opens and controls fit at standard text size.
- The Xcode project has built successfully during the current Mac session. Earlier handover claims of no Mac build or simulator checks are historical; detailed physical-device, accessibility, two-account and release checks remain open.

## Environment and data safety

The documented development target is the stable isolated feature Preview, `https://feature-play-together.opencourts.pages.dev`; Preview accounts and data are separate from production. Use Debug and isolated test accounts for development writes. Check `CommunityAPI.swift`, `NativeAccount.swift`, scheme settings and the latest handover before assuming which endpoint or build configuration is active.

Native provider sign-in uses a server-issued challenge and verified identity exchange; credentials are stored in Keychain. Preserve server-side identity, access, CSRF/origin and authorization checks. Never merge identities based only on matching email or names. Do not include tokens or secrets in source, logs, this document or chat.

Do not change production databases, Cloudflare secrets, provider settings, signing identity, bundle ID or store configuration without explicit authorization. The owner has specifically said not to change existing secrets. Ask before TestFlight or App Store upload. Consult the current backend and newest release evidence: website functionality and native APNs are separate capabilities.

## Working method

1. Read the relevant section of [IOS_IMPLEMENTATION_WORKLIST.md](IOS_IMPLEMENTATION_WORKLIST.md), the detailed parity checklist, current backend handler and current Swift implementation.
2. Implement one agreed feature batch using native controls, preserving existing behavior and server-authorized rules. For games, groups, invitations and chats, validate access and error states rather than inferring permissions locally.
3. Build with Xcode. Run targeted simulator checks for UI changes and meaningful automated tests for contracts or state changes where needed. Use synthetic Preview accounts for actions involving shared data.
4. Record exactly what was implemented, how it was tested and remaining gaps here and in the detailed parity checklist/handover. A successful build alone is not evidence of feature completion.
5. Before release, complete physical-device checks for both providers, photo flows, chat and notification delivery; test accessibility, small screens, both themes, account changes and two-account permission/capacity scenarios.

## Important references

- [iOS feature parity checklist](../docs/IOS_FEATURE_PARITY_CHECKLIST.md)
- [iOS upgrade handover](../docs/IOS_UPGRADE_HANDOVER.md)
- [Play Together iOS blueprint](../docs/PLAY_TOGETHER_IOS_BLUEPRINT.md)
- [Play Together handoff](../docs/PLAY_TOGETHER_HANDOFF.md)
- [Group discussions](../docs/GROUP_DISCUSSIONS.md), [game chat](../docs/GAME_CHAT.md), and [notification architecture](../docs/NOTIFICATION_ARCHITECTURE.md)
- [Play Together test results](../docs/PLAY_TOGETHER_TEST_RESULTS.md) and [release checklist](../docs/PLAY_TOGETHER_RELEASE_CHECKLIST.md)

Chronological documentation can contain superseded statements, including old claims that native sign-in or web push does not exist. Use the newest specific evidence and current code; do not treat web push as evidence of native APNs support.

Simulator search limitation: Fairfax, VA lookup showed loading then returned without rows or an explanatory message; court selection/invalidation was not verified. Lifecycle interruption now explicitly displays a retry message rather than silently discarding an in-flight lookup. That final message change built cleanly but was not rechecked in the simulator; the observed search issue remains open for diagnosis.

November 21 native header styling: owner requested removing the top logo and extra header copy using native-app references. Replaced the Courts header logo with a single Courts title, made Play Together/account actions compact labeled icons, removed the Feed/Find Games/Groups intro and marketing block, and used native large navigation titles across community root tabs. Courts return remains an accessible map icon. Xcode BuildProject passed; simulator review is recorded separately. Feature implementation order remains unchanged.

Header simulator review: Courts, Feed, Find Games and Groups displayed the new titles without overlap; account navigation and map-icon return worked. Removed the additional My Games and Players intro blocks as part of the same pass; final title changes built successfully. No shared-data writes.

Final simulator reinstall confirmed My Games and Players each show one large native title with no introductory block; header and toolbar controls fit.

November 21 owner header-spacing correction: large title bands still felt too spacious. Superseding the preceding styling entry, the main app now uses a native inline navigation bar for the selected destination and account/community actions; its standalone AppHeader row is removed from phone and expanded layouts. Removed the multi-line promotional headings from Courts, Dry Courts and Weather while preserving location, forecast/radar context and attribution. Community root titles are compact inline titles with intros removed. Xcode BuildProject passed.

Compact-header simulator evidence: Map, Courts, Weather and Feed displayed inline titles and compact actions without overlap; Account and Play Together opened correctly. A remaining standard grouped-list top margin was reduced to 8 points on community root lists; Xcode build passed after that adjustment. No shared-data writes.

Final Feed simulator check confirmed the first card begins 8 points beneath navigation with no overlap.

November 21 visual consistency pass: added shared AppTabLabel, AppToolbarIcon and AppPrimaryButtonStyle in AppDesign.swift. Both experiences now share adaptive green foreground tint, monochrome symbols, readable caption-style tab labels and selected pills. Main toolbar inherits the same tint. Filled community search buttons explicitly use white symbols/text; primary fill remains the brand dark green. Matched Filters/Sort minimum heights, removed duplicate group-link arrows, aligned group heading baselines, gave player names more space with compact labeled invite icons and aligned supporting text to the name column. Main card/canvas colors use grouped semantic surfaces so dark mode matches community. Removed serif section typography and tiny uppercase distance units. Xcode build passed; shared-style and community-file diagnostics were clear. ContentView live diagnostics initially reported unresolved new shared symbols despite successful compilation; simulator evidence follows. No backend or shared-data writes.

Visual review evidence: simulator light/dark checks confirmed matching adaptive toolbar accents, white icons/text on primary search buttons, aligned Filters/Sort control heights, readable compact player invites and matching charcoal-card/black-canvas dark surfaces. Main/community navigation bars now explicitly share the same canvas color. Moved Create Game from the oversized first list row to an accessible native leading + toolbar action on Feed/Find Games. Build passed after final changes. Simulator appearance was restored to Light with Automatic off, matching its initial state. No account or shared-data mutation.

Final consistency simulator check confirmed the Feed begins with groups, its accessible Create game + opens the native form, and main/community toolbar surfaces match without overlap in Light. The preceding dark check covered primary buttons, card/canvas surfaces and adaptive icons; final toolbar-surface override was checked in Light only.

November 21 screenshot follow-up: launch overlay now covers the entire root navigation screen so the animated logo is not clipped below a visible title bar. Courts and Play Together use one AppFloatingBar; the main Search action is a normal aligned item rather than a raised center button. Map/Courts count-location and Filters share one row (with Sort on Courts). Added reusable mappin location labels across court/address, group, game and weather displays, and matched player metadata pin treatment. Shared top-account photo rendering is explicitly queued under P03–P06 and batch 8, not claimed implemented. Xcode build passed; simulator follow-up recorded below.

Simulator follow-up passed: full-screen launch logo with no navigation showing; matched main/community bars; compact Map row and clean two-line Courts location beside Filters/Sort; Filters and Search open their native sheets; location pins visible in court metadata and Feed groups. No shared-data writes.

Group-event simulator evidence: existing authenticated Preview account saw Public/Unlisted/Group event options; group picker listed Reston Tennis. Selecting it displayed private-group active-members-only guidance plus member-direct-join/access-recheck guidance. Incomplete Create remained disabled and no layout overlap was observed. No game was submitted. Empty-membership behavior was covered by fixtures/source only, not account mutation.

Final group-event UI check: Refresh groups preserved the eligible selection; switching back to Public removed group controls and restored approval/unlisted guidance. Empty/revoked-role branches were not exercised on device. No submissions or account changes. Continue with remaining batch-3 acceptance/court-search diagnosis before treating G01–G04 as fully verified; then batch 4 join/manage games.

Live court-search fix verification: Fairfax, VA returned court rows within a 25-second simulator wait; editing the query cleared results immediately. Invalid place input showed the geocode error directly below Find courts, fully visible without scrolling. Court selection marker is being checked separately; no submission was made.

Court-selection follow-up: simulator center-of-row taps on Carney Park failed twice with keyboard focus absent. The plain button label included an unfilled Spacer hit area. Added an explicit full-width, minimum-44-point rectangular content shape and selected accessibility trait; Xcode build and file diagnostics passed. Final tap verification passed as recorded below. This is a UI interaction fix; no server or shared-data change.

Final court-selection verification: center-row tap on Carney Park selected on the first attempt after the hit-area fix; both visible checkmark and accessibility Selected trait were confirmed. Editing the query cleared results and selection. Session ended with no game submission. Evidence: DeviceInteractionSynthesize/Verify Court Hit Area-23_10_16_586-screenshot.png and matching hierarchy in this session’s Xcode ActionArtifacts.

### Native participation continuation — local implementation

`NativeGameParticipation.swift` now supports current participation state, standalone request/withdraw, approved-member group join/leave, optional private leave reason, authorized roster/requests, host approve/reject/remove, independent host attendance and confirmed game cancellation. Server remains authoritative; state clears/reloads across account/scene/access changes and mutations are not automatically retried. Batch 4 is partial: the native editor is now implemented (see latest entry); device acceptance, guests and full waitlist parity remain. Simulator read-only check verified a standalone nonparticipant request screen and absence of host/roster controls; host/member mutation UI acceptance remains unverified. A floating-bar overlap of final detail copy was observed and requires layout follow-up.

Push notifications remain required: reuse durable server events for membership requests/decisions, game requests/decisions, cancellation/schedule changes, invitations, guest decisions, waitlist offers and chat/discussions. Native APNs registration/session revocation, per-category preferences/mutes, minimal private payloads, delivery-time membership checks and signed-in deep-link routing/closed-app acceptance are still pending. Existing web push and event tests do not constitute native push delivery. No APNs credentials or production capabilities were changed.

Validation for the November 21 membership-only correction: full local backend suite 502/502 passed; TypeScript app/backend checks passed; Xcode BuildProject succeeded. No remote migration/deployment. Native membership approval UI, APNs and full signed-in multi-account acceptance remain open.

## Native game editor — November 21, 2026

Local implementation now includes `NativeGameEditor.swift`, presented from authorized open-game Host controls in `NativeGameParticipation.swift`. Hosts/managers can edit title/notes, singles/doubles format, 1–16 planned courts and total capacity up to 128. Review calls the server's `edit-preview` before Save; it shows confirmed places, reserved offers and the eligible waiting-player count. Capacity decreases demote the most recently joined non-host attendance parties as needed; group players enter the waitlist and standalone players return to pending host approval. Capacity increases offer explicit automatic waiting-player confirmation; approved guests remain separate. Every draft change invalidates review. Saves carry the original version and current-session CSRF; conflicts and ambiguous save responses require closing/refreshing before another attempt. Parent detail/participation refreshes after sheet dismissal. Account/scene changes invalidate review; unsaved drafts require explicit discard. Existing permissions decide authority; game audience, court and schedule are not editable here. Series edits affect this date only.

November 24 device report: changing a four-place doubles game to singles (two places per court) returned the obsolete “capacity must cover confirmed players…” rejection with three places occupied. The current backend previews and demotes the newest non-host party/parties, preserving the host and active reserved offers; group demotions enter the waitlist and standalone demotions become pending host approvals. Published this backend to Preview `6b9814ed` at the stable feature alias; G10 acceptance remains open until the user retries the reduction on device and confirms the waitlist result.

Follow-up security correction: `functions/lib/game-edit.ts` capacity-fill plan now excludes outsider requests for every group visibility, consistent with the current membership-only policy. Native bearer regression covers read-only preview, eligible-only confirmation, notification event creation, stale version/no overwrite, confirmed guest totals and archived-group denial. No remote API/database mutations or deployment performed.

Validation: Xcode BuildProject succeeded. Full backend suite: 503/503 across 33 files passed; backend TypeScript check passed. Native editor touch/visual and two-account simulator/device acceptance remain pending; no live game was edited. G10 remains Partial until those acceptance checks pass. Batch 4 editing implementation is now present; guest requests/approvals are now implemented locally (see latest entry); next is complete waitlist controls. Native group membership approval UI and APNs remain on the worklist. Push uses existing server events; no client-generated notification or new delivery claim.

## Native guest places — November 21, 2026

Local G09 implementation is now in `ios-app/NativeGameParticipation.swift`: confirmed participants select 1–3 guests; ordinary players submit a pending request, while the server's `canAddGuestsDirectly` flag controls direct guest additions for eligible roles. The UI shows requested versus confirmed counts, allows confirmed-guest cancellation or pending-request withdrawal with explicit confirmation, and preserves the player's own place. Authorized host managers see pending guest requests with approve/reject actions; rejection asks for confirmation. Pending requests are surfaced both on the collapsed Guest places disclosure and beside Number of guests. A full-capacity response to a direct add shows an alert and confirms that no guests were added; a failed approval keeps the request pending and explains how to increase capacity. Guest controls close with the game. Guest data clears on reload/errors/account/scene changes and is filtered by the latest participation permissions. Mutations use existing bearer/CSRF transport, refresh roster/game/guest state and are never automatically retried after an ambiguous response. Device acceptance for the new badge placement and full-capacity alerts remains pending.

Rules come from `docs/play-together-participation.md` (Member-brought guests), current `game-guests.ts` and `GameGuests.tsx`: guests are counted places attached to a confirmed player's attendance; they gain no account/group membership/private-content access and no guest identity is collected. Pending requests reserve no capacity. Approved guests and active waitlist offers count against available places; approval is whole-party atomic. Leaving releases the player and attached guests. Native UI does not infer direct-add permissions from role names.

Native bearer regression covers duplicate request handling, unauthorized approval denial, whole-party capacity rejection with pending state intact, independent cancellation, approve/reject, durable guest approval notification events, Organizer direct additions and membership-revocation denial. No new server behavior, live game mutations, migration or deployment in this guest slice. APNs remains a separate pending implementation; these actions reuse existing durable server notification events.

Native waitlist join/leave, queue and offer presentation are now implemented locally (latest entry); next is invitations. G09 is Partial until native touch/visual, two-account races and physical-device acceptance pass. The existing floating-bar overlap in game detail remains an open visual acceptance item.

Guest slice validation: Xcode BuildProject succeeded; all 504 backend tests across 33 files passed; git diff whitespace check clean. Native guest visual/mutation acceptance was not performed against live accounts.

## Native game-detail waitlist — November 21, 2026

G11 local implementation is now in `NativeGameParticipation.swift`. Current approved group members see Join waitlist when capacity including reserved offers is full. Existing waiting/offered state takes precedence over the ordinary join button; shows FIFO position or offer deadline; supports accept and confirmed leave. A local clock disables acceptance after the deadline, with a refresh action; the server remains authoritative for clock/eligibility/capacity conflicts. Expired entries may rejoin at the back through normal signup. Game organizers reclaim a playing place through ordinary join, not the waitlist. Rejected/removed players have no waitlist signup action. Member-readable queue shows waiting/offered names and offer deadlines, with manual refresh and no reorder/force-confirm controls. Queue data clears on reload/account/scene loss and is applied only if the final participation response still grants approved-member access.

Existing My Games Waitlisted position/deadline/accept/leave implementation remains available. Offer expiry/promotion runs on shared API refresh, not a new native scheduler or delivery worker; offers last at most two hours and never past game start. Active offers reserve one playing place; guest requests are separate. Native bearer regression covers FIFO positions, one offered place blocking ordinary joins, read-only member queue, expiry advancement and expired acceptance denial, successful acceptance, leave and revoked-membership denial. No live group/game mutations or deployments. APNs offer delivery remains pending under the notification milestone.

Next: native invitations and sharing lifecycle. G11 remains Partial pending native touch/visual, multi-account race and physical-device acceptance. Full game-detail visual acceptance (including the previously noted floating dock overlap) remains open.

Waitlist slice validation: Xcode BuildProject succeeded; 505/505 backend tests across 33 files passed; whitespace check clean. No native waitlist mutation acceptance against live accounts was performed.

## Native game invitations and sharing — November 21, 2026

Local implementation is in `ios-app/NativeGameInvitations.swift`. The current game organizer opens Invite players from an upcoming public/unlisted game's Host controls; the sheet searches the server's eligible discoverable players by name/city/ZIP, shows up to 25 results and the used count out of ten, disables existing invitations/limit sends and refreshes after mutations. Search edits invalidate stale results. Unlisted games additionally list recipient-specific and forwardable grants, expiry/revocation state, confirmed revoke and a newly generated seven-day link through the system share sheet. Raw generated addresses remain in memory only and clear across account/scene/disappearance changes; existing link addresses cannot be recovered. The current backend creates forwardable links for the selected duration, but redemption also requires an upcoming scheduled game; recipient-specific access expires at the earlier of seven days or game start. No invitation reserves capacity or bypasses host approval.

My Games now has a Game invitations toolbar destination. It filters the shared recent inbox (at most 100 combined notifications, not an exhaustive invitation history), shows unread/current invitation status, marks individual opened invitations read and opens the existing game-detail/participation flow for server-authorized requests/approval or member joining. Expired/cancelled/completed entries remain explanatory when returned by the server. Revoked, blocked or inaccessible entries are removed by the existing server filters. The inbox offers Open an invitation link: a signed-in player pastes a shareable address; native validation requires the exact configured environment/path and a 64-character lowercase hexadecimal fragment, then the existing invitation-accept API grants viewing access and detail reloads authorization. Tokens are never logged or persisted. This is an explicit paste flow; universal/deep links and sign-in return routing remain pending under batch 11. Public/group game sharing uses the existing web address; group copy explicitly requires approved membership.

Scope boundary: the current game-invitees endpoint only supports host-owned public/unlisted games, so the new game-detail picker deliberately follows that server contract. Group invitations from the existing Players picker retain backend membership checks; game-detail group invite search remains open and must use approved current members only. Do not broaden outsider access. This slice changes no server behavior, migrations, credentials, remote resources or production data. Native APNs remains pending.

Validation: Xcode BuildProject succeeded. Full local backend suite passed 507/507 across 33 files, including two new native-bearer invitation/sharing lifecycle cases; targeted player-invitation suite passed 22/22. Coverage includes eligible search/count/duplicates, CSRF, recipient-only reads, no reserved capacity, existing approval, recipient/forwardable access, revoke and expiry. RunCodeSnippet passed nine native URL fixtures and mixed inbox decoding. Read-only simulator acceptance confirmed My Games envelope navigation and the empty inbox at 402×874 in light appearance; final link-opening verification is recorded below. No live invitations, link creation/redemption or game mutations were performed. Host composer/send/revoke/share-sheet, populated recipient flow, lost responses, account/permission races, accessibility sizes and physical-device acceptance remain pending; L03/L05/G14/G15 stay Partial. The previously reported floating-dock overlap in game detail is still open, not established fixed by this slice.

Next: finish signed-in two-account invitation/sharing acceptance and membership-safe group game-detail invitee search, then batch 6 native group management (including membership approval). Preserve the separate open identity/create/participation acceptance gates; do not infer completion from build or backend checks.

Final invitation simulator verification: the final build installed/launched successfully; My Games → Game invitations → Open an invitation link navigated correctly. Empty input and `https://example.com/not-an-invitation` kept Open invitation disabled both visually and in the accessibility hierarchy. Light appearance at 402×874 showed readable copy and no clipping/overlap in these screens. Evidence: `DeviceInteractionSynthesize/Verify Invitation Link Entry-23_43_11_694-screenshot.png` and matching hierarchy under this session's Xcode ActionArtifacts. An earlier intermediate install/debug launch failure did not reproduce on the final build. Session ended; no link redeemed or shared-data mutation. Host composer/populated inbox and full game-detail dock overlap remain unverified.

## Approved-member group invitation search — November 21, 2026

Local continuation extends `players/game-invitees` to the current host's upcoming group games for both public and private groups. The host must still have active approved membership in an active group. Results reuse the same recipient eligibility expression as atomic invitation sending: approved active membership, active/discoverable player, neither block direction, no existing participation/request, and available playing capacity including confirmed guests. Pending/rejected/removed/left members and outsiders are excluded. Other members/managers cannot use another host's invitation picker; this preserves existing sender authority rather than expanding management permissions. Invitations reserve no places or membership and never bypass join authorization.

Native Host controls now expose Invite players for group games as well as public/unlisted games. The sheet explains approved-member eligibility and current member joining rules instead of incorrectly promising host approval for a group event; the empty state identifies discoverable group members. Search generation invalidation, account/scene cleanup, ten-invitation counts and mutation refresh remain in place. This supersedes the previous entry's public/unlisted-only game-detail picker limitation. The backend change is LOCAL ONLY and requires a separately authorized Preview rollout before the hosted API supports the new group picker. No migration, deployment, remote writes, credentials or signing changes were made.

Validation: Xcode BuildProject succeeded. Full local backend suite passed 515/515 across 33 files; backend TypeScript and whitespace checks passed. Eight additional native-bearer cases cover both group visibilities, approved-only search, duplicate/count state, no reserved capacity, direct member joining, recipient removal between search/send, both block directions, disabled/opted-out players, non-host denial, host membership removal, archive races, full guest capacity and loss of inbox/detail/join access after membership removal. Group fixture uses the actual instant-join policy; no live membership/game mutations were performed. Native host/group-picker visual and two-account/device acceptance remain open; simulator scope is recorded separately. L03/G15 remain Partial until acceptance, with implementation now present for groups.

Next development batch: native group management, starting with authorized membership request review/approve/reject for Owner, Co-owner and Organizer. Before claiming invitation parity complete, finish isolated two-account host/populated-inbox/share/revoke and group-picker acceptance against the matching Preview backend. Universal/deep links/sign-in return, physical-device checks and the recorded game-detail dock overlap remain separate open items.

Read-only simulator follow-up: latest app installed/launched; Play Together → My Games → Game invitations remained readable at 402×874 in light appearance. Current account has no upcoming/hosted group games, so the new group picker was not available for runtime acceptance. Evidence: `DeviceInteractionSynthesize/Verify Group Invitation Availability-23_47_48_340-screenshot.png` and matching hierarchy in the Xcode ActionArtifacts session. Device session ended without backend writes or account changes.

## Native membership request review — November 21, 2026

Local implementation: `ios-app/NativeGroupRequests.swift`, linked from My Groups → group → Member details → Membership requests and from discoverable group details through Membership & member details. Active Owner/Co-owner/Organizer and legacy Admin roles receive the presentation hint; listing and decisions remain server-authorized. Ordinary/pending members and archived groups have no entry. Compact applicant rows have distinct accessible Approve/Reject controls, 44-point minimum button height, adaptive horizontal/vertical layout and explicit decision confirmations. The queue supports empty/loading/error/refresh states and explains the 200-row server cap without claiming a total or exhaustive history. Group membership approval grants member content/game eligibility, not a reserved playing place. No directory/removal/role-assignment powers were added for Organizers.

The local requests API now includes membership `updatedAt`; native decisions send optional `requestUpdatedAt`. For snapshot-bearing decisions the server requires the target still be pending at that timestamp, checks it in the conditional SQL update as well as preflight, and retains live session, applicant status, manager membership and active-group predicates. Existing web decisions without the optional field retain their prior behavior. Native controls stay disabled with an explanatory message if an older service omits timestamps. Queue loading checks group authority before and after fetching names; account/background/disappearance, access failures and refresh clear private state and confirmations. Decisions are never automatically retried after ambiguous responses; current state is reloaded before further action. Group membership detail loading/actions also gained account/scene guards so stale manager links cannot repopulate across identity changes.

Validation: Xcode BuildProject succeeded. All 524 local backend checks across 33 files passed; backend TypeScript and whitespace checks passed. Nine new native-bearer cases cover Owner/Co-owner/Organizer/legacy Admin review and approval/rejection, CSRF, duplicate decision conflicts and existing notification rows, withdrawal/re-request timestamp conflicts, atomic changes after preflight, ordinary/pending member denial, role/session revocation, archival and disabled applicants. RunCodeSnippet passed nine eligibility fixtures and modern/legacy request decoding.

Read-only simulator check reached Groups → My Groups → existing owner group → Membership requests and showed a pending applicant. The hosted Preview response lacks the new timestamp, so both decision controls correctly remained disabled with the service-update message; Refresh stayed available. Light appearance at 402×874 was readable without clipping/overlap. Evidence: `DeviceInteractionSynthesize/Verify Membership Request Review-23_52_38_356-screenshot.png` and matching hierarchy in this session's Xcode ActionArtifacts. No live decision, account change or backend write; session ended. Enabled confirmation/touch behavior, empty queue, other-role/account transitions, two-account notifications and physical-device/accessibility acceptance remain open. R05 stays Partial.

Rollout: these backend changes are LOCAL ONLY; a separately authorized matching Preview deployment is required to enable native decisions. No migration, deployment, credentials, signing or production change was made. Existing durable membership notifications are reused; APNs delivery remains pending. This supersedes historical statements that native membership approval UI is unimplemented.

Next: native member directory with search/pagination and authorized member removal, preserving Owner/Co-owner/Organizer/legacy-role boundaries. Complete the open two-account request/decision acceptance against the matching isolated Preview backend before claiming R05 parity.

## Native Create Group and Edit Group — November 21–22, 2026

Implemented `ios-app/NativeGroupEditor.swift` using the existing shared group endpoints. Signed-in players open Create group from the Groups tab's leading plus button. Successful creation refreshes discovery and opens the created group's membership/details screen. Active Owner/Co-owner/legacy Admin managers open Edit group from Member details; fresh detail loading supplies the current version and rechecks authority. Organizers retain membership-request and own-game powers but cannot edit group metadata. This implements the user's priority of group creation/editing before the remaining directory work.

Both forms contain group name (80 UTF-16 units), general city/area (120), public description (500), members-only description (2,000), public/private visibility and member-only skill preference. Required names/locations, allowed choices and prohibited control characters match server validation. Copy distinguishes discoverable previews from members-only data: both public and private groups have limited previews, and ALL group games/member lists require approved membership. No private address is requested. Visibility changes during editing require explicit confirmation; the current server remains authoritative.

Creation retains one immutable encoded body/request ID in memory for uncertain-response retries and disables input while that retry is pending. Definitive server 4xx responses permit correcting the draft; dismissal warns if creation may already have completed and directs the player to My Groups before starting another submission. Editing sends the original server version, never automatically retries, and requires closing/reloading after a conflict, ambiguous response or background transition. Dirty drafts require explicit discard. Account changes clear the draft/retry and invalidate the form; actor/scene/generation checks ignore obsolete completions. No separate group database or backend behavior was introduced.

Validation: Xcode BuildProject succeeded. All 533 backend checks across 33 files passed (81 group checks); backend TypeScript and whitespace checks passed. Nine added native-bearer cases cover public/private group creation, exact retry without duplicate groups, Owner projection and private-field isolation, account-scoped request IDs, Owner/Co-owner/legacy Admin edit authority, Organizer/member/outsider denial, version conflicts, visibility edits, role/session/archive changes, metadata validation and CSRF. RunCodeSnippet passed native draft limits including emoji UTF-16 boundaries/control characters, create/edit payload shape and five edit-role fixtures. Simulator evidence is recorded separately below.

No live groups were created or edited; no deployment, migrations, credentials, signing or production changes were made. Create/edit use existing backend contracts; the separately pending membership-request timestamp rollout still applies to request decisions. R02 remains Partial until actual isolated Preview create/save, retry/conflict/privacy/account-change and physical-device/accessibility acceptance pass. Group covers, directory/removal, role assignment, group invitations and archive UI remain separate work.

Next: native member directory/search/pagination and authorized removal, then remaining group-management capabilities. Continue updating this handover, the implementation worklist and detailed parity checklist with exact evidence.

Create/edit simulator acceptance (November 21–22): at 402×874 light appearance, Groups → Create group opened with Private selected; selecting Public worked, member-only fields/skill were visible, and blank Create stayed disabled. Cancel after changing visibility showed discard confirmation and closed correctly. My Groups → owner group → Edit group loaded the existing metadata; unchanged Save changes stayed disabled and Cancel returned directly. No clipping/overlap in these sheets. Evidence: `DeviceInteractionSynthesize/Verify Group Editors-23_59_12_890-screenshot.png`, `Verify Group Editors-23_59_46_125-screenshot.png` and `Verify Group Editors-23_59_52_176-screenshot.png` with matching hierarchies in the session's Xcode ActionArtifacts. No backend writes/account changes; session ended. A creation-only footer sentence was subsequently replaced with edit-specific membership/role copy; final November 22 build passed. Final Swift validation additionally passed all 33 control-character fixtures against the server rules, including carriage returns. Actual submissions/visibility-save confirmation, ambiguous retries and conflict/account/privacy races remain acceptance gaps.

## Native group member directory and removal — November 22, 2026

Implemented `ios-app/NativeGroupMembers.swift`, linked from My Groups/group member details → Group members. Approved active members can browse compact name/role rows, search by member name (80 UTF-16-unit limit), refresh and load additional 50-row cursor pages. The opaque cursor remains server-owned; pages deduplicate by stable player ID and preserve the applied query. Editing a query immediately clears obsolete results/cursors and confirmations. Owner, Co-owner, Organizer, Legacy Admin and Member labels are readable; no avatars or private profile fields were added.

Removal is exposed through a row menu only for current Owner/Co-owner/legacy Admin managers. The Owner can remove eligible non-owner members; other managers cannot remove Co-owner/legacy Admin peers. Self/Owner removal and Organizer/ordinary-member removal controls are excluded. Confirmation explains loss of member/game access, future attendance/guest release and server-handled hosted-game transfer. The server rechecks current actor/target authority and performs existing lifecycle cleanup. Decisions are never automatically retried; success or ambiguous failure reloads authorization and the first matching page before another action.

Directory loading checks approved active group access before and after fetching names, and uses actor/scene/generation/query guards. Refresh, search edits, account/background/disappearance and access failures clear private results and pending confirmations. This uses existing members/remove APIs without backend behavior changes; the separately pending timestamp rollout still applies to membership-request decisions, not to directory browsing/removal.

Validation: Xcode BuildProject succeeded. All 546 local backend checks across 33 files passed (94 group checks); backend TypeScript and whitespace checks passed. Thirteen added native-bearer cases cover both group visibilities, approved-only search, pending-member denial, invalid cursors/long search, deterministic 50+5 member pagination, disabled accounts, removal-role boundaries, protected Owner/self/manager peers, role/session/archive changes, notification creation, immediate access revocation, future attendance/guest release and Organizer-hosted game transfer to the primary Owner. RunCodeSnippet passed 30 actor/target role pairs, self/signed-out exclusions and opaque cursor decoding. Simulator evidence is recorded separately below.

No live member removal or other shared-data mutation, migration, deployment, credentials or signing change was performed. R05 remains Partial until enabled membership-decision, destructive removal, multi-account revocation, large-directory pagination and device/accessibility acceptance pass. Existing membership-request timestamp compatibility and other earlier acceptance gaps remain open.

Next: native Owner-controlled role assignment with one Co-owner/one Organizer, permanent primary Owner and legacy-role compatibility (R06), then remaining group invitation/archive/photo capabilities. Do not expand Organizer removal or metadata authority.

Directory simulator verification: at 402×874 in light appearance, the existing two-member group displayed Owner/Member labels. The Owner had no removal menu; the other member's options target measured 44×44. Remove from group opened the expected confirmation and was dismissed without mutation (system popover dismissal by tapping outside). Searching a matching name returned both appropriate rows; editing the query cleared obsolete rows immediately. A no-match query showed the empty state, and Refresh retained the query and empty result. No overlap/clipping was observed. Evidence: `DeviceInteractionSynthesize/Verify Group Members-00_04_55_585-screenshot.png` (directory), `Verify Group Members-00_05_07_326-screenshot.png` (confirmation) and `Verify Group Members-00_05_56_772-screenshot.png` (refreshed no-match), plus matching hierarchies in the current Xcode ActionArtifacts session. Pagination/other roles were unavailable in this small live group; no member/account/backend mutation occurred and session ended.

## Native Owner-controlled role assignment — November 22, 2026

Implemented `ios-app/NativeGroupRoles.swift`, opened from Group members → eligible member menu → Change role. Current active primary Owner only; Co-owner, Organizer, legacy Admin and ordinary Member do not receive assignment controls. Primary Owner/self/unknown-role targets are excluded. The current server handler and site `GroupDetails.tsx` are authoritative: the older `play-together-roles.md` proposal allowed transfer/Co-owner assignment, but current code prohibits ownership transfer and reserves ALL role assignment to the Owner. Verified `groups.ts`, `group-game-access.ts`, migrations 0011/0014 and the newest membership-only policy before implementing; the role document now has a current-rules clarification.

The compact native sheet shows the current member/group/role and three full-width explained choices: Member, Organizer and Co-owner. Restrained brand-colour icon tiles, separate current-role labels, visible selection checkmarks, selected accessibility traits and minimum-44-point hit areas preserve the existing visual system. Every change requires a role-specific review confirmation. Legacy Admin is a display/transition state only: no Admin assignment option and no preselected conversion. Existing supported roles start selected and unchanged Review stays disabled. Copy explains one Co-owner/one Organizer and permanent primary ownership. Occupied slots are not inferred from the directory's partial pages; server conflicts remain authoritative.

Before showing choices and again before saving, the sheet reloads current Owner authority and finds the active target by stable ID through the server's searchable/paginated directory. Changed target roles or lost eligibility stop the operation. Role saves use the existing role endpoint; concurrent slot enforcement and live role/session/target checks remain server-side. No mutation is automatically retried. Any failed/uncertain save clears private target details/selection and requires explicit fresh loading; account/scene/disappearance clear state. Closing the sheet refreshes the directory. Existing demotion triggers transfer future scheduled hosted group games to the primary Owner when hosting permission is lost, while active member attendance remains.

Validation: Xcode BuildProject succeeded; all 556 backend checks across 33 files passed (104 group checks), backend TypeScript and whitespace checks passed. Ten new native-bearer cases cover supported/legacy conversion, permanent ownership/protected self, all non-owner role denials, concurrent single-role slots and release by demotion, CSRF, target membership loss, session revocation, archival and Organizer/Co-owner demotion lifecycle. RunCodeSnippet passed 30 Owner-only actor/target combinations, protected identities and explicit assignment choices. Simulator evidence is recorded separately below.

No live role assignments or other shared-data mutations, backend behavior changes, migrations, deployments, credentials or signing changes were made. Current role UI uses existing backend contracts; the earlier membership-request timestamp rollout remains separate. R06 remains Partial pending actual isolated role save/conflict/demotion, multi-account revocation, legacy-account and physical-device/accessibility acceptance.

Next: native group invitation creation/sharing/revocation and recipient approval flow (R08), followed by Owner archive confirmation/revocation (R09) and remaining media/acceptance work. Preserve current role and membership boundaries.

Role simulator verification: at 402×874 light appearance, current Member showed Current, selected checkmark and accessibility Selected trait; unchanged Review was disabled. Full-row Organizer/Co-owner selection moved the checkmark/trait and enabled Review. Co-owner review showed the correct readable member name, permissions and permanent-Owner message, with Assign Co-owner (no resource-debug text). Confirmation was dismissed and sheet cancelled; the directory still showed Member. No overlap/clipping observed. Evidence: `DeviceInteractionSynthesize/Verify Member Role Review-00_12_09_372-screenshot.png` and `Verify Member Role Review-00_12_30_609-screenshot.png`, with matching hierarchy artifacts. Root visually reviewed the first screenshot. No live role/account mutations; device session ended. Dark mode was not available through this interaction session and remained unchanged; occupied-slot/non-owner/legacy/error/success/device/accessibility cases remain acceptance gaps. Final build includes the subsequent error-path private-state clearing fix.

## Native group invitation lifecycle — November 22, 2026

Implemented `ios-app/NativeGroupInvitations.swift` after verifying `group-invitations.ts`, site `GroupInvitations.tsx`/`GroupInvitation.tsx` and `docs/play-together-invitations.md`. Active Owner/Co-owner managers open Group invitations from member details. Legacy Admin/Organizer/Member have no management entry. The screen offers the site's 1/7/30-day or no-expiry options (default seven days), creates a forwardable membership link, exposes it through the system share sheet only when freshly created, lists up to 50 recent metadata rows and confirms revocation. Existing addresses cannot be recovered from list metadata. Status copy says Not revoked rather than assuming effective validity: creator permission loss and group archival can also invalidate a link. Revocation leaves existing active members and pending requests unchanged.

Groups now includes Open group invitation. The explicit paste flow validates exact configured origin/path and a 64-character lowercase hexadecimal fragment; it rejects game addresses, wrong environments, credentials/query-token forms and malformed tokens. Public preview uses the existing session-free endpoint and displays only its allowlisted name/location/visibility/public description. Signed-in recipients explicitly Request membership, then open the existing group membership screen for server-authorized status. Signed-out recipients can preview and navigate to native sign-in; the form instructs them to paste again afterward, matching the site's reopen requirement. Universal/deep links and retained sign-in return remain batch 11 work. No invitation grants group roles, active membership, private member/game access or a playing place.

Manager loading revalidates permissions before and after fetching metadata; private state, new URLs and confirmations clear on account/scene/disappearance/refresh/access changes. Generation guards also protect post-mutation refresh so interrupted callbacks cannot restore a new raw link. Creation has no idempotency contract, so no automatic retries are performed. After uncertain responses the list refreshes and explains that creation/revocation may already have completed. Recipient input edits and lifecycle changes invalidate previews/tokens; uncertain acceptance clears the preview and advises checking My Groups or previewing again. Raw tokens stay in view memory; they are never logged, persisted or added to API query strings.

Validation: Xcode BuildProject succeeded. All 571 local backend checks across 33 files passed (119 group checks); backend TypeScript and whitespace checks passed. Fifteen new native-bearer cases cover both group visibilities, limited public previews/token hashing, idempotent pending redemption with no private access, all expiry choices and expiration, Owner/Co-owner-only management, CSRF, revocation preserving existing memberships, creator demotion/archive invalidation, display-name/live-session requirements, invalid expiry and ten-per-minute creation limits. RunCodeSnippet passed ten URL fixtures, five manager-role fixtures, four expiry payloads and nullable metadata decoding. Simulator evidence is recorded separately below.

No live link creation/sharing/revocation/redemption or other shared-data mutations, backend behavior changes, migrations, deployment, credentials or signing changes were made. These screens use existing backend contracts; the earlier membership-request timestamp rollout remains separate. R08 stays Partial pending actual isolated sharing/preview/request/revoke/expire, creator-role/account races and physical-device/accessibility acceptance.

Next: Owner-only archive confirmation and immediate access revalidation/revocation (R09), then remaining group media and acceptance work. Preserve all-group-games-members-only policy and existing role boundaries.

Invitation simulator checks: at 402×874 light appearance, the owner invitation manager opened with seven days selected; the expiry menu included 1/7/30 days and No expiry. Recent metadata was empty, lifecycle copy readable, and no creation/share/revoke action was taken. Open group invitation navigated correctly; empty and invalid/game-address input kept Preview disabled in the hierarchy. A visual disabled-state issue was corrected using AppPrimaryButtonStyle, then verified visibly dimmed. Evidence: `DeviceInteractionSynthesize/Verify Group Invitation Links-00_18_54_295-screenshot.png` and `Verify Invitation Disabled Style-00_21_04_986-screenshot.png`, with matching hierarchies. Root visually reviewed the manager screenshot. Valid-token preview/request, existing-link revoke confirmation, other roles, dark mode and physical-device/accessibility acceptance remain open. No live writes/account changes; sessions ended.

Related group-detail layout verification corrected an earlier finding: Edit group scrolls clear and is tappable; the final discussion-count row was the actual obstruction at maximum scroll. A targeted fix measures the existing floating dock's actual height in PlayTogetherView, passes that value through AppDesign's stable environment value, and uses it as NativeGroupMembershipView's bottom scroll-content margin. This avoids a device-specific constant and does not change invitation/API permissions. Apple DocumentationSearch confirmed the geometry and content-inset APIs; final build passed. Final settled-scroll evidence follows; the separately recorded game-detail overlap is not claimed fixed by this group-detail change.

Final group-detail simulator verification passed at 402×874 in light appearance: at settled maximum scroll, Discussions occupies y720–772 above the dock beginning at y778, with no undue blank space. Edit group opens and cancels unchanged; Group invitations still opens. Root visually reviewed the settled screenshot: `/var/folders/f9/zp9bxcn162s728_11yqvm6d00000gn/T/ActionArtifacts/F5E9F9D8-B7BD-479B-BB80-F59B532C6672/DeviceInteractionSynthesize/Verify Group Dock Clearance-00_23_58_169-screenshot.png`. No backend/account writes; device session ended. Broader device sizes, dark appearance and accessibility acceptance remain pending.


## Native group archival — November 22, 2026

Implemented Owner-only Archive group in NativeGroupMembershipView (R09 Partial local), using the existing groups/{id}/archive POST with an empty JSON body. NativeGroupDetail.canArchive requires an unarchived group, active Owner membership and member content. Website/server sources verified: src/GroupDetails.tsx and functions/lib/groups.ts; archival closes discovery/new requests and member-only access, preserves the group/membership records, and has no undo route. No ownership transfer or Co-owner/legacy Admin archive permission was added.

The destructive action uses a system alert with explicit Archive group / Keep group active controls and full irreversible/access-consequence copy. Initial simulator review found confirmationDialog presented a popover without visible cancellation; changed to alert. The archive row sits separately beneath member content and above a footer explaining the consequence. Member content and pending presentations clear before submitting any membership mutation, including archive; action success fetches fresh detail rather than assuming a 200 means a state change. Request failure keeps private detail cleared and exposes manual refresh, without automatic mutation retry. Archived detail shows a closed-group explanation and no member controls/content. Account/scene/disappearance invalidation dismisses pending archive/edit/leave presentations and rejects stale responses. This provides fail-closed local action/reload behavior, not push-driven invalidation on another member's already-open device; cross-account immediate invalidation remains an acceptance/architecture gap under R09/T10.

Validation: Xcode BuildProject passed after the final alert change. RunCodeSnippet passed 30 archive-role/status/archive-state fixtures. Full backend suite passed 573/573 across 33 files, including 121 group checks and two new native-bearer public/private archive cases. The additions verify Owner-only scope, CSRF, private-content/role/count revocation for Owner/Co-owner/Member, member/request/invitation denial, closed join/discovery, and preserved records. Backend TypeScript and git diff --check passed. No backend behavior changes, migrations, deployment, credentials or signing changes. No live archival or account/backend mutations were performed. Final alert simulator evidence follows.

Next: verify the public group-cover media contract and implement native cover upload/replace/remove (R03), preserving explicit public-photo semantics. R09 remains Partial pending isolated actual archival/lost-response races, cross-account access invalidation, dark appearance, accessibility and physical-device acceptance.

Final archive simulator evidence: at 402×874 in light appearance the archive row clears the dock at maximum scroll (y674–726). The final alert displays both Archive group and Keep group active, with the full irreversible/access message readable and unclipped. Only Keep group active was tapped. Back/reopen confirms active Owner membership and restored details. Root visually reviewed `/var/folders/f9/zp9bxcn162s728_11yqvm6d00000gn/T/ActionArtifacts/F5E9F9D8-B7BD-479B-BB80-F59B532C6672/DeviceInteractionSynthesize/Verify Explicit Archive Cancel-00_28_27_108-screenshot.png`. No archival or other shared-data/account writes; session ended.


## Native public group covers — November 22, 2026

Implemented NativeGroupCover.swift and linked Manage cover photo from group member details for active Owners/Co-owners only. Read-only covers also appear in native discoverable and active member group details. Verified current contracts against functions/lib/media.ts, src/PhotoUpload.tsx, src/photo-request.ts and docs/play-together-media.md; historical setup/deployment notes do not imply a new deployment. Group covers are public even for private groups. Legacy Admin, Organizer and Member have no cover-management grant.

The native flow uses PhotosPicker and a bounded FileRepresentation import: JPEG/PNG/WebP bytes are validated using ImageIO, capped at 5 MB before file materialization, and a downsampled 2:1 local preview is shown as Unsaved preview. Preferred compatible encoding is requested; unsupported returned encodings fail with a supported-format message. Selection/upload bytes stay in memory and are discarded on account/scene/disappearance/error/refresh. No original image is persisted by the app. Explicit Publish cover confirmation repeats public-photo semantics; replacement and confirmed removal use existing raw PUT/DELETE media endpoints. Removal warns that previously cached public copies may remain. Backend resizing/metadata stripping remains authoritative; local preview generation is not a substitute. NativeCommunityAPI.request gained a contentType argument with its existing JSON default preserved, retaining bearer/CSRF/session guards and no automatic mutation retries. A fresh group permission check precedes each media mutation. Failures clear the editor and require refresh/review before retry, including ambiguous responses.

NativeGroupCoverAPI reads only public cover bytes without credentials/cookies/disk cache, follows the existing version redirect and checks response origin/path/type/size. Covers are loaded again on view appearance; stale asynchronous responses are rejected. Permission/account/scene changes clear pending editor state. This does not provide push-based invalidation across devices. No profile-photo/visibility-sharing controls were added; P03–P06 and the shared account-avatar work remain in their existing queue.

Validation: final Xcode BuildProject passed. All 588 backend checks across 33 files passed, including 136 group checks. Fifteen new native-bearer media cases cover both group visibilities, Owner/Co-owner versus legacy Admin/Organizer/Member mutation authority, public reads/versioned cache, replacement/removal cleanup, CSRF/format/5 MB/storage guards, and demotion/removal/archive/revoked-session changes during processing preserving the old cover and cleaning uncommitted bytes. Backend TypeScript and whitespace checks passed. RunCodeSnippet passed two valid JPEG/PNG payload/thumbnail fixtures, three empty/malformed/oversize rejection fixtures and 30 role/status/archive fixtures. Native WebP selection and HEIC compatible conversion still need specific acceptance; no claim is made from backend WebP fixtures alone.

Read-only simulator acceptance at 402×874 light appearance: existing simulator stock flower photo selected through system picker, unsaved preview rendered, public-photo confirmation readable, Keep editing and Discard worked; back/reopen returned to no saved cover. At maximum scroll, Publish y620–698 and Discard y698–772 clear the dock beginning y778. Root visually reviewed the preview and confirmation. Evidence directory: /var/folders/f9/zp9bxcn162s728_11yqvm6d00000gn/T/ActionArtifacts/F5E9F9D8-B7BD-479B-BB80-F59B532C6672/DeviceInteractionSynthesize/; screenshots Verify Group Cover Editor-00_32_52_466-screenshot.png (empty), -00_33_17_249-screenshot.png (preview), -00_33_23_355-screenshot.png (settled bottom), -00_33_32_014-screenshot.png (publish alert). No publishing, removal or backend/account changes occurred; session ended. Later localization/error-copy and post-refresh actor-identity refinements built successfully without changing this layout.

R03 remains Partial local pending isolated actual save/refresh/replace/remove, removal confirmation, role/account changes and ambiguous failures, public rendering of a saved cover, dark appearance, accessibility and physical-device acceptance. No deployment, migrations, media enablement, credentials, signing or production changes were performed.

Next: review and finish remaining group-game entry points/authority (R07/R12) and visibility-access checks (R10) against the current membership-only policy, before proceeding to later series/profile-photo batches. Preserve existing native group creation/invitation/archive work and outstanding acceptance gates.


## Group-specific native game creation — November 22, 2026

R12 continuation: NativeGroupMembershipView now offers Create group game to active Owners, Co-owners and Organizers with member-content access in an unarchived group. Legacy Admin and Member are excluded. The action presents the existing native creation form in a sheet, passing the selected group ID and the current Courts/Play Together Place through a stable optional environment value (AppDesign/PlayTogetherView). There is no fabricated location fallback; absence of the app context hides this entry. Group identity is kept fixed in this contextual form, with no visibility/group switcher or silent fallback to a public/unlisted game. Generic Create game retains its existing visibility/group choices. The groups/mine response must still contain this exact eligible group, otherwise creation stays unavailable with an inline refresh/recovery message.

Verified against src/GroupDetails.tsx's Owner/Co-owner/Organizer entry, src/CreateGame.tsx's contextual groupId route, functions/lib/group-game-access.ts, current user policy and existing native creation tests. The website's older public-group event copy conflicts with the latest documented policy; the user policy takes precedence. Corrected native creation copy to say that only approved active members can view/join games in BOTH public and private groups. The analogous older website copy remains outside this native change and should be corrected separately when that surface is in scope.

The native form initializes group visibility/selection from its input, filters refreshed hosting suggestions to that group and rechecks permission before creating a new submission. Actor/scene/generation/cancellation checks reject stale hosting responses. Existing exact-body/request-ID retry and original-player checks remain; pending submissions are not discarded simply to close the sheet on account/scene changes. A successful response arriving after an account/scene change retains its exact retry body instead of rendering the old account's game. Existing server authority is unchanged: Owner/Co-owner manage group games, Organizer manages only games they currently organize, and games remain members-only after public/private transitions. No new group hosting permissions, reservation semantics or approval bypasses were added.

Validation: final Xcode BuildProject passed, RunCodeSnippet passed 30 hosting-entry role/membership/archive fixtures, all 588 backend checks across 33 files passed, and git diff --check passed. Existing native-bearer creation checks cover both group visibilities, exact retry/no duplicate, conflicting changed retry, role/archive/membership revocation, CSRF/account/session changes and DST. These are local server checks, not live submissions. Read-only simulator evidence follows. No game was created; no backend behavior change, migration, deployment, credentials/signing or production change was made.

R12 remains Partial local pending actual isolated public/private creation, permission/account/scene/uncertain-response races and device/accessibility acceptance. R07/R10 acceptance remains open. Next: review remaining native Organizer own-game management/access revalidation (R07) and visibility-transition access behavior (R10), then continue the series/profile-photo batches in the existing worklist.

Final R12 read-only simulator verification: at 402×874 light appearance, Owner Create group game entry scrolls clear of the dock; sheet opens/reopens with exact Reston Tennis identity, Members-only group game and approved-active-members-only copy. Contextual visibility/group selectors are absent. Incomplete Create is disabled, Cancel works twice, no dock appears in the sheet and no clipping was observed. Generic Find Games → Create retains its Visibility/Public picker. Root visually reviewed the contextual and disabled-bottom captures: `/var/folders/f9/zp9bxcn162s728_11yqvm6d00000gn/T/ActionArtifacts/F5E9F9D8-B7BD-479B-BB80-F59B532C6672/DeviceInteractionSynthesize/Verify Group Game Draft-08_09_02_669-screenshot.png` and `Verify Group Game Draft-08_09_04_444-screenshot.png`. No backend/account writes; session ended. Other-role UI, actual submissions, races and dark/device/accessibility acceptance remain pending.


## Organizer game management revalidation — November 22, 2026

R07 Partial local: verified current group-game authority and lifecycle against functions/lib/group-game-access.ts, game-participation.ts, game-edit.ts, game-guests.ts, docs/play-together-roles.md and play-together-group-games.md. Current isOrganizer means game-management authority; isGameOrganizer means actual hosting identity. Only current Owner/Co-owner or the Organizer of this game can manage it. Legacy Admin and ordinary members have no grant. Future games transfer to the primary Owner after Organizer demotion/departure/removal; transfer does not itself give the Owner a playing place. The separate direct-guest permission intentionally includes a group Organizer even on another host's game and must not be replaced by the own-game management flag.

NativeGameEditor now checks current participation authority AND expected game version before exposing the draft, reviewing it or saving. The draft is hidden during each permission check. Failed preflight, access-denied response, uncertain save failure or scene interruption hides editing/review controls and requires close/refresh; denied/failed authority clears editable title/notes. Cancel/interactive-discard behavior avoids a false dirty-draft prompt after access was cleared. Stale actor/generation/cancellation responses cannot restore the draft. The server's edit-preview/edit authorization, version and SQL guards remain final and unchanged; no automatic mutation retry was added.

NativeGameParticipation explicitly preflights management-only approve/reject/remove/guest-decision/cancel actions against fresh participation state before POST. It clears stale management queues/roster/guest state while checking, rejects revoked authority before sending the mutation, and refreshes after success/failure. Account/scene checks reject obsolete feedback; hosting identity never overrides the management flag. Self participation/waitlist/guest request routes retain their separate server rules. Group host controls are now titled Group game management to reflect authorized managers who are not the recorded host. No new backend permissions or behavior were introduced.

Validation: Xcode BuildProject passed. All 601 local backend checks across 33 files passed, including 149 group checks. Thirteen new native-bearer cases cover public/private Owner/Co-owner/Organizer/legacy Admin/Member edit-preview scope, Organizer denial on another host's game, and demotion/leave/removal transfer with refreshed authority, retained attendance only for demotion, denied former-manager edits and no automatic Owner playing place. Backend TypeScript and whitespace checks passed. RunCodeSnippet passed eight management/hosting/version fixtures and thirteen management-versus-self route fixtures. This is local server/Swift evidence, not real role changes or remote editor saves.

Read-only simulator: My Games Upcoming is empty, so authorized editor loading/review and role-change UI cannot be accepted on the current account. An existing public game loaded participation/guest rules, Request to join was available and non-host management controls remained hidden; no actions were taken. This check reproduced the previously documented bottom-dock obstruction in game details. A targeted CommunityDetailView bottom scroll-content margin now uses the existing measured community dock height for game details only. Settled maximum-scroll verification passed: guest helper y708.7–772.4 clears dock y778–826; Request to join y515–593 remains reachable with no undue blank space. Root visually reviewed `/var/folders/f9/zp9bxcn162s728_11yqvm6d00000gn/T/ActionArtifacts/F5E9F9D8-B7BD-479B-BB80-F59B532C6672/DeviceInteractionSynthesize/Verify Game Detail Clearance-08_16_06_891-screenshot.png`. Earlier no-managed-game evidence: Verify Game Management Access-08_13_28_737-screenshot.png in the same directory. No backend/account writes; sessions ended.

R07 remains Partial pending authorized managed-game UI acceptance, isolated role-loss/departure/transfer during an open editor/confirmation, lost-response recovery, multiple accounts, dark appearance/accessibility and physical devices. No live game/member mutations, backend deployment, migration, signing or production changes. The existing cross-device push-invalidation gap remains open; fresh action/refresh checks do not imply real-time revocation.

Next: R10 native public/private transition and outsider-content refresh checks against the all-group-games-members-only policy; preserve outstanding acceptance gates and then continue recurring-series/profile-photo work.


## Visibility transitions and native group-event refresh — November 22, 2026

R10 Partial local: CommunityGroupEvents now binds loading to current account AND scene, clears rows/cursors on account change, disappearance, backgrounding and every refresh/pagination attempt, and checks current approved membership before AND after fetching event data. Previous pages are restored only after the final access check; failures leave no event rows. Current actor/scene/generation/cancellation guards reject stale responses. Signed-out accounts do not fetch group events. The screen explains that both public and private groups' games require approved active membership. CommunityDetailView also captures actor identity and rejects obsolete detail/error responses; a group game cannot render with no signed-in player, even if a stale native session still exists. Existing server access remains authoritative; these are refresh/action guards, not push-driven cross-device revocation.

NativeGroupEditor visibility review uses an explicit alert with Save visibility change and Keep editing. Both directions explain that the limited preview and cover remain public while member details/lists and ALL group games remain members-only. Before an edit POST the app reloads current group authority/version; a conflict/access change prevents sending the edit. Failed/ambiguous edits clear the member description/version and require close/reload. Member-only form fields stay hidden until access is loaded and after edit interruption/access failure. Creation's exact-body retry path is unchanged. Verified against the current groups.ts and games.ts/group-game-access.ts, the existing native editor and the newest membership-only policy; older public-group event exceptions do not apply.

Validation: final Xcode build passed. All 612 local backend checks across 33 files passed, including 160 group checks. Eleven new native-bearer cases cover public→private and private→public with absent/pending/rejected/removed outsiders; signed-out and outsider detail/participation/roster/guest/waitlist/scoped-feed denial; public lists, personal schedules and previously recorded notification non-disclosure; denied join/waitlist acceptance; limited group previews; retained approved-member attendance/feed access; denied Organizer/Member visibility edits; and stale confirmed-version rejection without overwrite. RunCodeSnippet passed 40 visibility/membership/archive/content fixtures and both versioned visibility edit payloads. Backend TypeScript and whitespace checks passed. No backend behavior changes or remote visibility/member/game mutations were made. Current checkout tests do not establish deployed membership-only enforcement; the previously documented server/migration rollout remains separate and pending.

Read-only simulator at 402×874 light appearance: Upcoming group games showed members-only guidance and the empty state; refresh, back and reopen worked. Existing Owner Edit group changed Private→Public only in the local draft. Save changes opened the readable public-preview/cover/member-only alert with explicit Keep editing. Keep editing, then Cancel→Discard and close worked; no Save visibility change was tapped. Root visually reviewed `/var/folders/f9/zp9bxcn162s728_11yqvm6d00000gn/T/ActionArtifacts/F5E9F9D8-B7BD-479B-BB80-F59B532C6672/DeviceInteractionSynthesize/Verify Group Visibility Review-08_28_02_069-screenshot.png` and `Verify Group Visibility Review-08_29_05_470-screenshot.png`. No layout issues observed in these scoped checks; no backend/account writes; session ended. Populated/paginated/error/non-member UI, actual visibility saves, live account/access races, dark appearance, accessibility and physical devices remain unverified. R10 remains Partial.

Next implementation batch: recurring-game occurrence list and authorized single/future schedule-management preview/apply (S02–S05), after checking the site's current game-series contracts. Existing weekly creation is already implemented locally; do not recreate it or mark S01 complete without DST/creation acceptance. Keep all group/privacy acceptance and server rollout gates open. Profile photos/shared avatars follow in batch 8.


## Native recurring schedule management — November 22, 2026

Implemented NativeSeriesManagement.swift, linked from current manager Host/Group game management → Manage schedule for an upcoming game. The existing game-series endpoint supports a standalone game or an authorized series; no new endpoint/schema was added. Verified current functions/lib/game-series.ts, src/ManageSeries.tsx, game-time.ts contracts and the series section of PLAY_TOGETHER_IOS_BLUEPRINT.md. The old cookie-only/native-endpoint warning is historical for the current checkout: existing native bearer/CSRF transport works in the added local cases, without a separate schedule endpoint. Remote rollout/acceptance remains separate.

The native sheet lists authorized dates with court-zone time, confirmed places/effective capacity, cancelled/past status, individual exceptions and visible/accessibility selection. It offers single/future date/time changes or cancellation. Future rescheduling preserves individual exceptions by default; cancellation sends preserveExceptions=false. The selected occurrence's IANA zone is used for DatePicker and Gregorian/POSIX startLocal encoding. Missing/invalid zones block date changes rather than silently using the phone zone. Server validation remains authoritative for DST folds/gaps, every target's 180-day window and duration/spacing.

Preview is explicit and read-only for the schedule. The review lists every affected old/new date and server-provided skipped date/reason before an explicit Confirm reschedule/Confirm cancellation; Keep schedule discards the preview. A frozen apply body includes the reviewed input, planHash and one UUID. Uncertain transport/response failures preserve only that exact retry body/anchor/original actor in memory, not visible old plan rows. Retry same confirmation reuses it; Check current schedule reloads current authorized dates before ending the retry. Account/scene/disappearance clears visible schedule/review state and stale generations cannot restore it. Original-player guards prevent another account using the body; nothing retries automatically. A definitive 4xx other than408 discards the old confirmation and requires refresh/new preview. A 409 never overwrites automatically. Leaving an uncertain confirmation warns to check My Games. Acknowledgements validate ok=true, including idempotent replies with no changed count. Occurrence IDs, attendance and invitations are never recreated by the client.

Validation: Xcode BuildProject passed; full local backend suite627/627 across33 files passed (175 group checks). Fifteen added native-bearer cases cover public/private group listings and exact retry, ISO list versus millisecond plan dates, read-only preview, stable occurrence/attendance records after reschedule, future exception preservation and cancellation, Owner/Co-owner/Organizer/legacy Admin/Member scope, Organizer per-occurrence filtering/skips, version/role/archive changes after preview, CSRF/original actor/request-ID protection, a later occurrence's DST gap, and standalone public/unlisted schedule use. Backend TypeScript and git diff --check passed. RunCodeSnippet passed ISO/fractional dates, millisecond plan decoding, both DST-fold instants producing the same wall string for server rejection, invalid-zone rejection, stable retry bytes/request ID, cancellation omission/preserve flag, skipped-date decoding and idempotent acknowledgement fixtures.

UI evidence is NETWORK-FREE PREVIEW FIXTURES, not live schedule acceptance. SwiftUI #Preview fixtures use the actual occurrence/review row components; the iPhone18Pro simulator UUID B0DF137B-1CF1-4D65-B682-3C70FC66192F rendered selected/upcoming/exception/cancelled/capacity states and changed/skipped dates. Light and dark schedule reviews had no clipping/overlap. Root visually reviewed occurrence states and dark review. Evidence directory: `/var/folders/f9/zp9bxcn162s728_11yqvm6d00000gn/T/ActionArtifacts/F5E9F9D8-B7BD-479B-BB80-F59B532C6672/RenderPreview/`; files `Schedule review - 2026-11-22 at 8.44.43 AM.png`, `Occurrence states - 2026-11-22 at 8.44.52 AM.png`, `Schedule review - 2026-11-22 at 8.44.59 AM.png` (actual filenames contain a narrow no-break space before AM). These fixtures are development previews only, not fake application/backend records. Main initial destination selector used platformName iOS Simulator and produced a matching warning but selected the correct known simulator; subsequent identifier-only renders matched. Current account has no upcoming managed game, so full native selection/form/preview/confirm/retry navigation and permission/lifecycle races remain unverified. No live series preview/apply requests, schedule/member/account changes or phone installs occurred. Explicit simulator session ended.

Device safeguard for continuation: the user selected a physical iPhone17ProMax in Xcode and configured their development team; the device build subsequently succeeded. Do not assume the current destination is a simulator. DeviceInteractionInstallAndRun describes using the current target, so it was deliberately not invoked for this slice. Preview renders used the explicit known simulator identifier; phone selection/signing were left unchanged. Use explicit simulator-only verification and do not install work-in-progress builds on the phone without a clear user request. BuildProject only builds.

S02–S05 remain Partial local: authorized occurrence UI, fresh preview/plan conflict handling and exact retry are implemented; actual isolated save/refresh/cancel, mixed-role series, expired/lost responses, account/scene races, DST/180-day end-to-end, accessibility and physical-device acceptance remain open. Weekly creation existed before this slice (2–12 dates) and is not newly reimplemented or release-accepted. S06's independent attendance/invitation/guest/waitlist acceptance stays open. No deployment, migration, production change, credentials or signing changes were made by this slice.

Next development: batch8 native profile-photo selection/crop/replace/remove and explicit sharing, then authorized shared avatars/account-header integration (P03–P06/L02), checking the current site/media/privacy contracts first. Preserve all series/group/server-rollout acceptance gates; do not mark features complete based on mocks or previews alone.


## Native profile-photo editor — November 22, 2026

P03–P05 Partial local. Account → Your photo now opens NativeProfilePhoto.swift: bounded system PhotosPicker import (JPEG/PNG/WebP ≤5 MiB), circular crop preview, accessible zoom/horizontal/vertical sliders, reset, explicit Save photo, replacement, discard selection, confirmed removal and the single sharing choice across Players/games/groups. Framing matches src/AvatarCrop.tsx defaults (x50/y25/zoom1, zoom1–3), with the same geometry used by preview and a 512×512 square PNG export. Reuses NativeCoverSelection's orientation-normalized in-memory thumbnail; original metadata/files are not persisted. Native crop controls use sliders; drag/pinch is not implemented.

Verified routes and privacy against src/PhotoVisibility.tsx, src/AvatarCrop.tsx and functions/lib/media.ts. Existing authenticated raw-body PUT/DELETE and CSRF visibility POST are used; first-photo privacy, replacement preserving sharing and removal atomically disabling sharing remain server authority. Sharing requires a freshly confirmed saved photo and is disabled while a selection is unsaved. Settings and saved preview reload after acknowledgements. Failed/ambiguous mutations clear local photo/settings and require explicit refresh before another action; no automatic mutation replay. Account, scene and disappearance clear in-memory images/selection/settings and invalidate stale responses. Generation guards prevent old loads/mutations from clearing current loading state or restoring old photos.

NativeCommunityAPI.playerPhoto uses the existing ephemeral credential-scoped session, bearer auth, no disk/cache/cookies, redirect refusal, token revalidation, bounded WebP validation and 401 invalidation. This slice uses it only for the owner's account editor. It is not yet a shared-avatar component and does not implement game-context image authorization. Header/discovery/game/group avatar integration, shared invalidation and cross-device revocation remain P06/L02 pending.

Validation: Xcode BuildProject passed (11:42:28 log). RunCodeSnippet passed 29 framing/export fixtures, including portrait/landscape defaults, all 27 zoom/position boundary combinations and 512×512 output. Network-free crop-component previews rendered on explicit simulator B0DF137B-1CF1-4D65-B682-3C70FC66192F in light and dark; both visually reviewed with readable controls and circular clipping. Evidence: RenderPreview/Photo framing - 2026-11-22 at 11.42.47 AM.png and 11.43.08 AM.png under the existing F5E9F9D8-B7BD-479B-BB80-F59B532C6672 ActionArtifacts directory (filenames use a narrow no-break space before AM). Initial inline preview triggered a Swift compiler macro crash; moving the fixture into a separate View resolved it. git diff --check passed. No server code changed; prior 627 backend checks were not rerun for this native-only slice.

Acceptance remains open: actual picker/editor navigation, save/replace/remove/sharing against isolated accounts, server-disabled/503 and lost-response behavior, account/scene races, photo-required conflict, accessibility/large text and physical device. Preview fixtures are not live account evidence. No real account/media mutations, deployments, migrations, signing changes or phone installations were performed.

Next: finish P06/L02 authorized avatar integration, starting with the shared account header in Courts and Play Together and photo-change refresh; then discovery/game/group avatars with current server access and block rules. Add native-bearer media contract coverage and isolated end-to-end photo acceptance. Preserve all existing series/group rollout and acceptance gates.


## Shared account-header avatar — November 22, 2026

P06/L02 Partial local header slice: both Courts AppHeader and Play Together CommunityToolbar now use NativeAccountToolbarAvatar (NativeProfilePhoto.swift). It preserves the existing Account button/navigation with a 44pt hit area and Account accessibility label, a 30pt circular owner-photo badge, two-initial fallback or person icon. Owner reads remain permitted when sharing is off, verified against current functions/lib/media.ts; no shared-profile visibility is inferred from this header behavior. Uses the authenticated, redirect-refusing ephemeral playerPhoto transport added in the previous slice, with no persistent/global image cache.

NativeAccountStore.photoRevision changes whenever player state is assigned/refreshed; photo PUT/DELETE/sharing attempts invalidate it after completion, including ambiguous failures and scene-interrupted returns for the same actor. The badge reloads on revision/account/scene task changes and appearance, clears on disappearance/inactive scene, and only displays images matching the current account/revision/scene key. Cancellation/generation/key checks reject obsolete image responses. A denied/missing/failed image shows fallback; 401 clears transport credentials and refreshes account state. This is refresh-based revocation, not cross-device push invalidation. No new backend endpoints or cache were introduced.

Validation: Xcode BuildProject passed at11:45:36; subsequent final badge change also compiled in RenderPreview. Seven RunCodeSnippet fixtures passed for initials (blank, whitespace, Unicode, one/two names) and player assignment/sign-out revision changes. Network-free Account avatar states preview index1 rendered on explicit simulator B0DF137B-1CF1-4D65-B682-3C70FC66192F: light11:45:14, dark/AX3 initially11:45:34 and corrected11:45:54. Large-text initial truncation found and fixed by keeping the decorative initials at12pt inside the fixed toolbar badge; Account remains the accessible control name. Root visually reviewed light and corrected dark/AX3. Evidence files are in the existing ActionArtifacts/F5E9F9D8-B7BD-479B-BB80-F59B532C6672/RenderPreview directory, named Account avatar states with these timestamps (narrow no-break space before AM). These synthetic-image previews are component/layout evidence, not live account integration acceptance. git diff --check passed. Backend unchanged; existing627 backend checks were not rerun. No account/media writes, phone install, signing/destination changes or deployment.

Still pending: actual header-photo refresh after isolated upload/replacement/removal/sign-out/account switch, denied/expired sessions and scene/network races; read-only real-account header appearance and VoiceOver/physical-device acceptance. Next implement authorized shared avatars in Players discovery/details, game rosters and group members, including gameId context where needed, sharing/block/access fallback and in-memory invalidation. Add native-bearer media contract coverage and isolated end-to-end photo acceptance. Preserve existing group/series rollout gates.


## Authorized shared player avatars — November 22, 2026

P06/L02 Partial local: NativePlayerAvatar in NativeProfilePhoto.swift now replaces initials-only presentation in Players discovery, confirmed game-roster playerRow and group member directory rows. NativeCommunityAPI.playerPhoto accepts an optional validated UUID gameID and encodes the exact gameId query used by media.ts. Game roster supplies its game ID; discovery/group rows rely on the server's discoverability/common-active-membership rules. Sharing/active status, blocks in either direction and live game-chat access remain server authority; no local role or supplied photo URL grants access. Guest-request/join-request queues, invitations, notifications and chat avatars are not covered by this slice.

Shared avatars use authenticated ephemeral transport, redirect refusal and no persistent/global image cache. Each visible view keeps only its image in memory. Its display/request key includes current actor, subject, game context, account photo revision, parent refresh generation and scene. Account/scene/disappearance changes and stale generations cannot restore an old image. Missing, private, blocked, unavailable or failed reads use decorative initials/person fallback with adjacent readable player name; 401 refreshes account state. Parent game/group refresh generations trigger rereads; Players first-page refresh removes/recreates rows. Native Players now binds its task to actor identity and clears old results/sheets on actor changes. Block/unblock attempts invalidate avatar revisions at start and completion, including failure. These are lifecycle/refresh safeguards, not push-driven cross-device revocation. Repeated reads are deliberate; no authorized image cache was added.

Validation: Xcode BuildProject passed (11:48:14). All635 backend checks across33 files passed, including183 group checks; eight new native-bearer media cases cover private/discovery/common-group reads, both block directions, removed membership, anonymous denial, owner private reads, private/no-store headers without redirects, replacement/removal/reset behavior and game-context access requiring live attendance. The game case confirms no-context denial, context grant, attendance removal denial and invalid context denial. Initial fixture room insertion conflicted with an existing trigger-created room; fixture upsert corrected it. Backend TypeScript and git diff --check passed. Backend production code/schema unchanged. Existing badge previews apply to the shared visual component; actual populated list/roster/member UI with authorized photos, account/scene races and live permission changes remain unverified. No real media/account/game/member mutations, phone installs, deployment, migrations or signing changes.

Next: isolated end-to-end profile-photo acceptance (picker, crop/save/replace/remove, sharing-required conflicts and uncertain responses), then populated shared-avatar UI and denial/refresh/block/account-switch acceptance. Add any missing photo-bearing surfaces only after checking site behavior. Preserve all existing group/series rollout/acceptance gates. Do not mark P03–P06/L02 complete from local tests or component previews.


## Photo recovery and runtime acceptance audit — November 22, 2026

NativeProfilePhoto now preserves the server's actionable error reason (OpenCourts HTTP400–599) alongside explicit refresh-before-retry guidance, rather than replacing disabled-upload/validation/conflict messages with a generic failure. Signed-out errors request sign-in; unknown/time-out errors remain explicitly unconfirmed. No automatic replay or rollback claim. NativePhotoFeedback is isolated for verification. Seven Swift fixtures passed for403/409/413/415/503, timeout and signed-out recovery messages. Xcode BuildProject passed at11:53:08. Full local backend suite637/637 across33 files passed (185 group checks): two additional native-bearer cases verify saved-photo-required sharing409, CSRF403, another-account404, successful sharing only after save, and session revocation during image processing rejecting the reference swap409 while cleaning the uncommitted object. Backend implementation unchanged.

Local acceptance setup audit: development/wrangler.local.json configures only D1, and scripts/dev-environment.mjs seeds courts/games, with no isolated native account/photo/media processor acceptance setup. No migrations/seed/credential modifications were performed to manufacture a signed-in test account. Full native upload/share/remove acceptance therefore remains open. In-memory backend fixture mutations above are automated local checks, not real account changes.

Applied device-interaction skill via verify_photo_navigation agent. Explicit simulator UUID B0DF137B-1CF1-4D65-B682-3C70FC66192F confirmed deviceIsSimulator=true. Installed Account screen has no Your photo entry, demonstrating an older installed binary. Agent stopped without picker/backend actions and ended session. Root visually reviewed screenshot Verify Installed Profile Photo Navigation-11_52_54_509-screenshot.png in the existing ActionArtifacts/F5E9F9D8-B7BD-479B-BB80-F59B532C6672/DeviceInteractionSynthesize directory. No layout issue was visible on that older screen; it is not evidence for the new editor. An explicit-UUID simctl install attempt for the current Debug-iphonesimulator binary failed because this command environment could not connect to CoreSimulatorService (connection refused); no install succeeded. DeviceInteractionInstallAndRun was not used because it targets the current destination and could install on the user's phone. No destination/signing changes or phone installs occurred.

Next: launch the current build on an explicitly selected simulator and verify Account → Your photo → picker → local crop/discard without backend writes. Provision an isolated local account/media processor/storage acceptance environment before actual upload/replace/share/remove/account-switch checks. P03–P06/L02 remain Partial. Do not repeat stale-installed-binary checks or claim current runtime acceptance from previews. git diff --check passed.


## Historical simulator photo-flow verification — November 22, 2026

Resolved the stale-installed-app verification blocker using an Xcode workspace interaction session explicitly pinned to B0DF137B-1CF1-4D65-B682-3C70FC66192F. StartWorkspaceSession returned the exact UUID and deviceIsSimulator=true; InstallAndRun with that session's key successfully built/installed/launched the current app on the simulator. This replaces the previous overly conservative assumption that the keyed install could not target the explicit simulator. Shell simctl remains unavailable in its command environment; no shell escalation or phone installation was needed. Use this explicitly confirmed session-key workflow for continuation, never an omitted/default device or a phone session. No explicit signing/scheme/destination edits were made.

Device-interaction skill applied via verify_current_photo_flow agent. Current native Account → Your photo works. Existing account has no saved photo: sharing is off/disabled, remove is absent. System PhotosPicker opens stock library; selecting an image locally retains the crop draft after picker dismissal. Circular preview and zoom/horizontal/vertical controls render without observed clipping. Adjustments changed zoom1→2, horizontal50→76%, vertical25→69%; Reset restored1/50/25. Unsaved sharing stays off/disabled with save-first guidance. Discard returns the no-photo screen. No Save photo, sharing toggle, remove, sign-out or other backend/account mutations were submitted.

Small site-parity fix: disable each positioning slider when the current scaled image has no overflow on that axis, matching src/AvatarCrop.tsx. Latest build11:56:10 passed and latest binary reinstalled on the same confirmed simulator. Landscape stock image at zoom1 has vertical control disabled; zoom2 enables both axes; Reset returns default framing and disables vertical again. Both initial flow and updated-control checks passed. Session ended. Root visually reviewed reset/disabled-axis and discard screenshots; no observed layout defect in these light/default-size checks.

Evidence under existing ActionArtifacts/F5E9F9D8-B7BD-479B-BB80-F59B532C6672/DeviceInteractionSynthesize/: Verify Current Profile Photo Flow-11_57_52_747-screenshot.png (zoom2), -11_58_01_372-screenshot.png (reset/disabled axis), -11_58_10_041-screenshot.png (discarded). Local photo selection only; no fake backend records. No physical device interaction or production changes. git diff --check passed. Backend unchanged; prior637/637 checks remain latest suite evidence, not rerun for two disabled modifiers.

P03–P06/L02 remain Partial: current picker/crop/reset/discard and no-saved-photo UI now have simulator evidence; upload/replace/remove/sharing against isolated accounts, populated authorized shared-avatar screens, uncertain responses/access races, large-text/VoiceOver full-flow and physical-device acceptance remain open. Preserve separate server-rollout gates. Next development is batch9 native game/group-series chat (H01–H08), starting with current site/server room/access contracts and a read-only room/message slice; carry the isolated photo mutation acceptance gate forward rather than repeating the already verified picker flow.


## Native chat reader — November 22, 2026

Batch9/H01–H03/H06–H07 Partial local: NativeGameChat.swift added and linked from signed-in Game detail → Open conversation as a separate sheet with its own navigation. Reads existing games/:gameID/chat using native bearer transport. Server response determines Game/Series chat and canonical roomId; group-series dates do not create separate native rooms. Verified current src/GameChat.tsx, functions/lib/game-chat.ts and series-chat.ts access/retention contracts, plus latest SwiftUI scroll documentation. No new backend route/schema or permissions. Native model accepts unavailable/expired minimal responses and validates active response actor, room, expiry, unique IDs and increasing message sequence before display.

Reader shows latest50 messages chronologically, bottom initial anchor, explicit Latest messages action, own-message treatment, authorized avatar/initials, moderator removal text and quiet joined/left/inactive notices. People & privacy disclosure shows current audience/roles, retained-history/block guidance, non-E2E warning and game/series expiry/inactivity/staff rules. Unavailable/expired/empty/error/signed-out states and manual refresh exist. Same-origin ephemeral authenticated image loader gets game context; each successful poll invalidates avatar reads so opt-out/access changes can fall back. No persistent chat/image cache. Stable message IDs and SwiftUI scroll binding are used; earlier-page loading and scroll-follow/read behavior are not yet complete.

Visible active chat polls every10seconds, matching site cadence. Actor/scene/task cancellation/generation guards reject stale responses; scene/account/disappearance clears messages/audience. Failed/denied refresh discards old content. Local expiry task clears content at the known expiry; expired minimal responses do not restart an immediate expiry loop. Polling may retain currently authorized snapshot until next refresh, not real-time push revocation. GET of a series may perform existing server lifecycle maintenance; no native send/read/mute/report POST is implemented by this slice. Messages are not marked read automatically, so unread counts remain until a later read-cursor slice. Latest50 guidance is shown when older messages exist.

Validation: final Xcode BuildProject passed12:04:28. All641 local backend checks across33 files passed (189 group checks), including four new native-bearer cases for latest50/ordering/audience/unread-with-no-read-write, moderated-body redaction, both blocked/removed group denial, public outsider minimal unavailable response and canonical shared group-series room/removed-owner denial. Existing lifecycle system notices required identifying the explicit moderated message in its fixture rather than assuming first row. Backend TypeScript and git diff --check passed. Swift snippet verified minimal denied/expired decoding, series identity, removed-body suppression, actor mismatch rejection and millisecond timestamps. Backend implementation unchanged.

Network-free Conversation states preview index0 rendered light12:02:04 and dark/AX3 12:03:05 on explicit simulator B0DF137B-1CF1-4D65-B682-3C70FC66192F. Root reviewed both; dark/AX3 included fallback avatars, own/removed/system rows with wrapping and no clipping. Preview fixtures are not live access evidence. Runtime device-interaction skill via verify_chat_reader used an explicitly confirmed simulator workspace session and keyed InstallAndRun. My Games → Past → Tennis in Reston (Nov20, Fred Crabtree Park) → Open conversation loaded the existing self message. Done, Refresh, People & privacy and Latest messages visible; refresh retained the room, Done dismissed to Game. Root visually reviewed populated capture. No backend POSTs, fabricated records, phone actions or signing changes; session ended. Final subsequent changes add signed-out guidance and avatar poll-revision invalidation and compiled successfully; these two paths were not separately runtime-raced.

Evidence in existing ActionArtifacts/F5E9F9D8-B7BD-479B-BB80-F59B532C6672/: RenderPreview/Conversation states timestamps above (narrow no-break space before PM); DeviceInteractionSynthesize/Verify Native Chat Reader-12_03_14_124-screenshot.png, -12_03_30_605-screenshot.png (refresh), -12_03_39_405-screenshot.png (Done). Past horizontal filter initially outside viewport with an AX hitPoint clamped outside; scrolling the chip strip exposed it. Existing horizontal scrolling behavior, not changed in this chat slice.

Next: H03 earlier-message pagination and position preservation/latest-follow behavior, then H05 keyboard-safe composer with stable clientId/exact retry and fresh authorization. Continue read cursor/unread/mute, reporting and full live series/access/retention acceptance in later chat slices. H01/H02/H03/H06/H07 remain Partial, H04/H05/H08 Pending. Actual denied/expired/empty/group-series UI, multiple accounts/access races, authorized avatar images, keyboard/send/retry/read actions, VoiceOver/physical devices remain unverified. Preserve photo mutation acceptance and all existing group/series server rollout gates; do not mark chat complete from this reader.


## Native chat history — November 22, 2026

H03 Partial local: Earlier messages now replaces the latest50-only guidance. NativeGameChatView stores a retained history floor and uses before=oldestSeq to prepend one extra page on request. Each poll/manual refresh starts with the latest server page and rebuilds the retained range from fresh pages; it never restores private bodies from a previous response. Earlier-page response actor/canonical room and strictly decreasing cursor are validated; empty terminal pages stop cleanly, non-progressing/overlapping/duplicate pages fail closed. NativeChatHistory.prepend is a small validated merge helper. Multi-page fetches finish with a fresh full chat GET to recheck access/expiry/current metadata. Full GET intentionally preserves audience metadata; state=1 omits audience. A final denied/expired response or fetch failure clears visible retained history. Existing actor/scene/generation/cancellation guards remain.

Stable message IDs and the existing SwiftUI scrollPosition binding preserve the current visible message identity during prepend; the prior first row is fallback when no bound row exists. Latest messages targets the newest loaded row. Manual Refresh now revalidates the retained window without clearing history/position first. Account/scene/disappearance/expiry and access errors still clear the whole window. Rebuilds serialize behind the existing loading lock; a polling tick skips while an earlier request runs. New messages arriving or blocks/moderation changing during multiple requests are subject to normal server snapshots/10s polling, not atomic real-time revocation. Automatic near-bottom following/read acknowledgement is not newly implemented; exact pixel-offset retention still needs populated UI acceptance.

Validation: Xcode BuildProject passed12:08:58. Six Swift snippet fixtures passed ordering, stable anchor identity and empty/cursor/duplicate rejection. Full backend suite643/643 across33 files passed (191 group checks). Two added native-bearer cases reconstruct105 message bodies across cursor pages without duplicate IDs, verify room/viewer consistency and final access loss, and confirm earlier-page reads apply new moderation redaction/block filtering. Backend code/schema unchanged. git diff --check passed. The final full-GET metadata correction compiled after the suite; backend behavior did not change.

Device-interaction skill via verify_chat_history used explicit simulator UUID B0DF137B-1CF1-4D65-B682-3C70FC66192F with simulator=true and keyed InstallAndRun. Tennis in Reston → Open conversation still shows its existing single message; Refresh retains message/layout, Latest works and Done returns to the previous game position. No overlap/clipping/crash observed. Root reviewed refreshed screenshot. Evidence under existing ActionArtifacts/F5E9F9D8-B7BD-479B-BB80-F59B532C6672/DeviceInteractionSynthesize/: Verify Chat History-12_08_37_320-screenshot.png (Refresh), -12_08_42_626-screenshot.png (Latest), -12_08_47_909-screenshot.png (Done). Session ended; no backend POSTs, fabricated records, physical-device actions or signing changes. Current accessible room has only one message, so actual earlier-button/prepend/anchor stability, large histories and mutation-during-pagination runtime acceptance remain open. Final metadata-query change affects only multipage paths and was build-checked, not runtime accepted.

Next: H05 native keyboard-safe composer, text validation and stable clientId/exact retry, checking current send/access/rate contracts first. Preserve H03 long-history/pixel-anchor/latest-follow acceptance alongside remaining H04 read cursor/unread/mute, H06 live access races, H08 reporting, physical/accessibility checks and isolated photo mutation/server rollout gates. Do not mark H03 complete from helper/backend tests or a one-message room.


## Native chat composer continuation — November 22, 2026

H05 Partial local. Continued the previously unrecorded composer implementation in NativeGameChat.swift. Each Send/Retry first fetches and validates current actor/room/access; POST uses an immutable normalized body, UUID clientId and encoded bytes retained for explicit Retry same message after uncertain responses. No automatic write replay. Account changes clear retry state; background clears private content/draft; close/discard warn that a message may already exist. Server remains authoritative for membership, reply windows and rate limits.

Unified composer and payload validation in NativeChatText: trimmed nonempty body, at most 2,000 UTF-16 units and prohibited control-character rejection. Counter now reflects the normalized outgoing body. Composer uses one to three scrollable text lines to reduce keyboard space, with vertically stacked footer controls at accessibility sizes. Existing bottom safeAreaInset preserves system keyboard avoidance; runtime verification is still required. Added network-free dark/AX3 composer preview fixture; RenderPreview timed out, so no visual acceptance is claimed for that fixture.

Validation: nine Swift text fixtures passed (empty/whitespace, ASCII boundary, emoji UTF-16 boundary, multiline/tab, embedded control and trimming), plus exact retained retry bytes/body/clientId and JSON decoding checks. Existing two native-bearer send checks passed (191 other group checks skipped): one-message idempotency, changed-body conflict, removed-member denial, emoji limits and rate rejection. Final BuildProject passed12:19:08; Xcode reports no file diagnostics; whitespace check passed. No backend implementation/schema changes in this continuation; full backend suite was not rerun.

Device-interaction skill used via verify_chat_composer, explicit simulator B0DF137B-1CF1-4D65-B682-3C70FC66192F confirmed simulator=true, keyed InstallAndRun succeeded. My Games → Past → Tennis in Reston → Open conversation displays existing message and explicit Read-only conversation. Root reviewed expanded privacy screenshot with no clipping/overlap. No composer exists in this closed room, so keyboard/Send/multiline runtime verification remains open. No message POST, account changes, fabricated records, physical-phone actions, signing changes or deployment. Session ended. Evidence: ActionArtifacts/646320F7-4A20-478A-A51C-DC90DFCD4908/DeviceInteractionSynthesize/Verify Chat Composer Keyboard-12_18_50_055-screenshot.png and matching hierarchy.txt.

Next: verify keyboard/Send and long drafts in an authorized writable isolated room, then actual send/refresh, lost-response exact retry, rate/offline recovery and actor/scene/access races. Preserve H03 populated pagination/latest-follow, H04 read/unread/mute, H08 reporting and all prior photo/group/series rollout gates. Do not mark H05 complete from build/model checks or the read-only runtime room.


## Chat composer runtime layout verification — November 22, 2026

Continued H05 acceptance without modifying remote records. A temporary DEBUG-only MyApp launch branch (--verify-chat-composer) opened the actual NativeChatComposer via the existing network-free fixture, with a no-op Send callback. This isolated text entry/layout from authentication and reply-window access. The temporary branch was removed afterward; MyApp restored exactly and fixture remains private. No harness entry point remains in the app source.

Device-interaction skill via composer_keyboard_harness used explicit simulator B0DF137B-1CF1-4D65-B682-3C70FC66192F with simulator=true and keyed InstallAndRun. Eight-line147-UTF16-unit draft capped to three visible lines and scrolled internally to caret. Counter147/2,000 and enabled Send remained visible in portrait and landscape. Root reviewed both screenshots with no clipping/overlap. No-op Send tap did not crash; this is not live send evidence. Software keyboard remained hidden in hardware-keyboard mode, so avoidance of the onscreen keyboard remains unverified. Empty-draft runtime check was inconclusive and is not a pass; earlier Swift empty-validation fixtures remain valid. No global simulator preference changes, real messages, account mutations, credential reads, signing changes or phone interaction. Session ended and orientation restored.

Evidence directory: /var/folders/f9/zp9bxcn162s728_11yqvm6d00000gn/T/ActionArtifacts/646320F7-4A20-478A-A51C-DC90DFCD4908/DeviceInteractionSynthesize/. Files Verify Network Free Composer-12_22_24_417-screenshot.png (portrait), -12_22_33_759-screenshot.png (landscape), -12_22_45_622-screenshot.png (no-op tap), matching -hierarchy.txt files. These are component harness evidence, not populated live-room acceptance.

Validation: full local backend suite645/645 across33 files passed12:21:44 (includes both native-bearer send cases added in the preceding composer work). Final normal-source BuildProject passed12:23:36 after harness removal. No production/backend source changes in this verification slice.

H05 remains Partial: still needs writable isolated room, actual send/refresh, lost-response exact retry, rate/offline recovery and account/scene/access races; onscreen-keyboard, accessibility-size and physical-device acceptance remain open. User was asked which existing isolated writable test conversation/account to use; none identified yet. Do not re-run the known closed Tennis room expecting a composer. Next independent development task is H04 native read/unread cursor and mute/unmute, using the existing games/:id/chat/read and /mute contracts and only marking messages actually viewed at latest. Inbox integration remains separate. Carry the H05 acceptance gate forward; do not wait indefinitely or weaken access just to expose Send. Update handover/checklist after every task and explicitly state the next task in the completion update, per user instruction.

Cleanup verification: normal app reinstalled on the same explicit simulator with commandLineArguments:[]; normal Map/Courts/Search/Dry Courts/Weather/Play Together/Account hierarchy confirmed, session ended. Evidence prefix Restore Normal Courts App-12_23_50_401 in the same DeviceInteractionSynthesize directory. Transient harness is absent from both source entry point and installed normal launch.


## Native chat read/unread and mute controls — November 22, 2026

H04 Partial local in NativeGameChat.swift. Active chat automatically acknowledges the latest loaded sequence only when the bottom marker is inside the actual message viewport and unread>0, after a350ms layout/scroll settling delay. It does not mark read on fetch, earlier-page load or Latest button tap alone. Latest scrolls to the end marker. The viewport is separate from the Latest control, so a row behind that control does not count as visible. Uses onGeometryChange supported by the existing deployment target; onScrollVisibilityChange was rejected by compiler for requiring iOS18 and was not retained. A per-actor/canonical-room/sequence/generation task key and session-local monotonic acknowledged cursor suppress duplicate work. Changing account/scene/room/disappearance clears read state. Scroll cancellation is silent; subsequent server refresh reconciles an acknowledgement lost during cancellation.

Mute chat push / Unmute chat push is shown only with available, unexpired server metadata. This is the existing conversation preference shared across group-series dates, not native APNs registration or device notification consent. Copy explains unread is preserved. Read and mute serialize against sends/history loads and each other, freshly validate access/actor/canonical room before POST, use existing bearer+CSRF transport and require ok:true. Post-ack server readback is independent of the visibility task so cursor-task cancellation cannot cancel reconciliation. No optimistic unread-zero/mute claim or automatic mutation replay. Non-cancellation failures clear private messages and require explicit refresh for recovery; failed reads remain paused until manual refresh/re-entry. Muting/reading do not renew series activity. Full native inbox integration remains pending under notifications work.

Validation: final BuildProject passed12:29:45; earlier file diagnostics clean; git diff --check passed. Swift snippets verified exact numeric throughSeq versus boolean muted payloads, read/mute/unmute payloads and distinct actor/room/sequence/generation identities. Full local backend suite648/648 across33 files passed12:28:13. Three new native-bearer cases verify monotonic read cursor, mute retaining unread, unmute retaining cursor, invalid cursor/mute rejection, bad CSRF, removed-membership denial with no preference row, and canonical read/mute state across three series occurrences. Backend production code/schema unchanged; fixture writes are isolated in-memory tests.

Acceptance remains open: populated unread-at-bottom versus earlier history/long-message viewport, delayed/cancelled read acknowledgement, lost mute response/manual recovery, two-account/scene/membership/block/expiry races, live series preference sharing, native inbox refresh, Dynamic Type/VoiceOver and physical device. H05 writable-room send/retry/onscreen-keyboard acceptance, H03 populated pagination and all photo/group/series rollout gates carry forward. Next independent implementation task: H08 message reporting via current reporting contract (eligible other-player messages, categories/details, confirmation and server limits), with no fabricated live reports. Then notifications/inbox integration. Continue to update checklist and handovers after each task and state the next task to the user.

Runtime H04 layout evidence: device-interaction skill via verify_chat_read_mute used explicit simulator B0DF137B-1CF1-4D65-B682-3C70FC66192F, confirmed simulator=true, keyed InstallAndRun. Existing own-only Tennis in Reston room showed no unread badge. Mute control/guidance, collapsed/expanded People & privacy and read-only text rendered without overlap; Latest and Refresh retained the existing message; Done returned Game. Root reviewed both screenshots. No mute/send/account mutations were performed. Automatic read cursor could not be exercised because unread=0. Final source cancellation-only correction built12:29:45; visual behavior unchanged. Session ended. Evidence under ActionArtifacts/646320F7-4A20-478A-A51C-DC90DFCD4908/DeviceInteractionSynthesize/: Verify Chat Read And Mute Layout-12_30_13_131-screenshot.png (collapsed), -12_30_36_811-screenshot.png (expanded), matching hierarchy.txt files. Populated read/mute acceptance remains open. Ancillary existing My Games issue: Past filter begins fully offscreen with no obvious scroll affordance; horizontal swipe exposes it. Logged for later navigation/UX acceptance, not changed in this chat slice. No deployment, migrations, signing/destination changes or physical-device interaction.


## Native chat message reporting — November 22, 2026

H08 Partial local. NativeGameChat message rows expose a44pt ellipsis menu only for another non-deleted author’s ordinary, unhidden message; own/system/moderated/deleted-author rows have no Report action. The sheet receives only actor/room/message/sequence identity, and NativeChatReport.swift fetches fresh authorized message data before displaying its excerpt. If the target is earlier than latest50, it requests the cursor page before targetSeq+1. Actor/canonical-room/message/sequence and eligibility are rechecked; active sheet revalidates every10s. Account/scene/disappearance clears message/details and generation guards prevent stale restoration. Parent automatic read tracking pauses while the reporting sheet is open.

Form uses five existing categories (harassment/spam/unsafe/privacy/other), required trimmed explanation up to1,000 UTF-16 units, shared control-character validation, a counter, privacy/emergency guidance and an explicit confirmation alert with Submit report / Keep editing. Polling and submitting serialize so a late access check cannot re-enable a second submission. Before POST, fresh message authorization is checked again; immutable messageId/category/details payload uses existing bearer+CSRF transport. Only ok:true yields Report submitted. Reporting never claims automatic removal. Definitive HTTP4xx shows Report not accepted with server reason; lost/invalid/5xx response after POST shows outcome unconfirmed with no automatic retry. Once a submission starts, scene re-entry cannot restore a ready-to-submit form; successful acknowledgement remains submitted, otherwise uncertain/rejected state is retained. Final authorization, duplicate-open report protection, five-per-hour limit and evidence retention remain server authority. No new backend route/schema, native moderation queue or moderator powers were added.

Validation: six Swift eligibility fixtures, six details boundary/control/emoji fixtures, exact encoded report JSON and category contract passed. Four new isolated native-bearer backend cases cover read-only reporting, authorized context evidence and no automatic message removal, duplicate409/one report, own/system/hidden/blocked denials, invalid category/details/UTF-16, bad CSRF, five-per-hour limit, membership revocation and canonical series reporting across occurrence routes. Full local suite652/652 across33 files passed12:38:10. Final normal-source BuildProject passed12:39:22; both production Swift files had no code issues and whitespace check passed. Backend production code/schema unchanged; automated fixture mutations are in-memory, not live moderation evidence.

Device-interaction skill via verify_report_form used explicit simulator B0DF137B-1CF1-4D65-B682-3C70FC66192F confirmed simulator=true. Temporary DEBUG launch branch --verify-chat-report opened the actual NativeChatReportForm via NativeChatReportPreview with synthetic local excerpt/no network. Empty Submit disabled; all5 picker reasons visible; Privacy selection retained; multiline76/1,000 counter and enabled Submit; no clipping/overlap. Initial confirmationDialog omitted its cancel action in popover adaptation, so production and fixture now use alert. Retest confirmed both actions and Keep editing preserves exact27/1,000 draft. Root reviewed multiline form and corrected alert screenshots. No final Submit or live moderation report. Software keyboard stayed hidden in hardware-keyboard mode, so keyboard avoidance remains unverified. Temporary MyApp launch branch removed; DEBUG-only preview fixture remains, with no normal/release app entry point. Normal app reinstalled with commandLineArguments:[]; normal Courts/Map hierarchy confirmed; all sessions ended. No phone, global settings, credentials, signing/destination changes, migration or deployment.

Evidence under /var/folders/f9/zp9bxcn162s728_11yqvm6d00000gn/T/ActionArtifacts/646320F7-4A20-478A-A51C-DC90DFCD4908/DeviceInteractionSynthesize/: Verify Chat Report Form-12_37_19_772-screenshot.png (empty), -12_37_30_463-screenshot.png (reasons), -12_37_49_049-screenshot.png (multiline); Verify Chat Report Alert-12_38_56_303-screenshot.png (both actions), -12_39_01_599-screenshot.png (Keep editing retained draft); Restore Normal App-12_39_36_773-screenshot.png. Matching hierarchy files share basenames.

H08 acceptance still open: populated eligible-row menu → real sheet authorization → isolated submit/receipt, earlier-page target, duplicate/rate/blocked/moderated/expired/removed message UI, uncertain responses, scene/account races, live evidence/moderator workflow, dark/large-text/VoiceOver and physical-device/onscreen keyboard. H03 long-history, H04 populated read/mute/inbox, H05 writable-room send/retry/keyboard, photo mutations and group/series remote-rollout gates remain open. No item is release-complete from fixtures/builds.

Next task on the ordered implementation worklist is batch10/T01–T03: members-only group discussions list/count and post/reply reader, starting with current site/server visibility, membership and pagination contracts. Native notifications/inbox integration, including H04 refresh, stays in batch11. This ordered worklist takes precedence over earlier next-step predictions mentioning notifications directly after reporting. Continue updating handovers/checklist and stating the next task after each completed slice, per user instruction.


## Native members-only discussions reader — November 22, 2026

Batch10/T01–T04/T10 Partial local. NativeGroupDiscussions.swift adds typed list/thread models, member-only reader, compact post rows with authorized avatar fallback, timestamps and live Owner/Co-owner/Organizer labels, title/body excerpt, reply count, edited and locked indicators. Full thread shows full post text and one chronological reply level. NativeGroupMembershipView now has separate Group details / Discussions section controls and an unconstrained viewer-visible count badge; controls stack at accessibility text sizes. Old static Discussions count row removed. Outsider/public-preview/archived states do not gain tabs or discussion data. Group name stays visible in discussions.

Existing GET discussions/:groupId returns20 posts in descending createdAt/id order; thread returns latest50 replies ascending with opaque before cursor. More discussions appends freshly fetched older posts; Earlier replies prepends freshly fetched older comments. Every30s poll and manual refresh rebuild the retained page count from current server pages, never cached private bodies. Models validate viewer, requested post, unique UUID IDs, ordering and page bounds; merge checks enforce strict older boundaries/disjoint IDs and repeated cursors fail closed. Empty terminal pages stop cleanly. Final group read rechecks active approved membership/archive; multi-page thread read also rechecks current post metadata. These are request snapshots/30s refresh, not atomic realtime block/deletion revocation. No persistent discussion cache.

Actor/scene/disappearance clears visible private content and invalidates stale responses. Failed reads clear rows/count; membership/access denial revalidates group and removes discussion access when lost. A deleted/blocked post is distinguished from lost group membership by fresh group lookup, preserving a useful unavailable thread with Back when membership remains valid. Destructive group actions clear count/tab authorization hints before sending. A minimal authorization presentation hint can survive navigation while actual group private details are cleared, preventing the discussions destination host from being destroyed on push; account/scene/error/permission changes invalidate it. Thread navigation uses a separate selected destination ID, independent of private list rows being cleared, rather than row-bound links. Populated thread/back runtime acceptance remains open. Current list window reloads on re-entry; exact scroll/offset and pagination position preservation are not acceptance-complete.

Validation: final Xcode BuildProject passed12:50:20; NativeGroupDiscussions diagnostics clean and whitespace check passed. Swift fixtures verify minimal/unavailable decoding, list/thread viewer and post identity, createdAt/id tie ordering, duplicate/non-progress history rejection, chronology and millisecond dates. Initial snippet's throwing call inside precondition was corrected in the snippet only. Three new native-bearer in-memory cases verify23 posts across20+3 pages, viewer-visible counts/role labels,105 replies across50+50+5 chronological cursor pages, deleted/blocked reply filtering/counts, public/private outsider/pending/removed denial, archive and revoked session denial. Full backend suite655/655 across33 files passed12:46:05. Backend production code/schema unchanged. Compiler assertion from shorthand optional bindings in the large group body was resolved by explicit presentation-state logic; no toolchain/signing/build-setting change.

Device-interaction skill via verify_discussions_reader used explicit simulator B0DF137B-1CF1-4D65-B682-3C70FC66192F, confirmed simulator=true and keyed normal InstallAndRun args[]. Existing Reston Tennis active owner group has0 posts. Group sections/count, real empty state, group header, Refresh and switching back/forth worked with no observed clipping/overlap/flicker. Session ended, no backend POSTs/manufactured records. Root reviewed settled screenshot. Evidence in ActionArtifacts/646320F7-4A20-478A-A51C-DC90DFCD4908/DeviceInteractionSynthesize/: Verify Discussions Reader-12_47_19_203-screenshot.png and -12_47_24_792-screenshot.png (refresh), matching hierarchy.txt files. Final post-navigation/privacy-hint refinements compiled afterward and were not populated-runtime checked.

Network-free Discussion rows #Preview rendered on the same explicit simulator dark/AX3; root reviewed selected stacked section controls,1,234 count badge and Owner post row, readable without clipping (four-line excerpt intentionally truncates). Evidence: ActionArtifacts/646320F7-4A20-478A-A51C-DC90DFCD4908/RenderPreview/Discussion rows - 2026-11-22 at 12.48.07 PM.png (actual filename has narrow no-break space before PM). Other/full-text row lies below viewport; preview is component evidence, not real populated membership/navigation acceptance. No temporary app launch branch used, phone actions, credentials, remote migrations, deployment or signing/destination changes.

Still open: populated real list→thread/fulltext/reply/back navigation, earlier pagination/scroll-position retention, polling/block/delete/archive/role/account races, shared avatar authorization in populated discussions, unavailable schema/error states, full dark/Dynamic Type/VoiceOver/physical-device acceptance. T03 is read-only Partial; create/edit/delete/version conflicts are not built in this slice. T05–T09/T11 remain Pending. All H03/H04/H05/H08, photo and group/series rollout acceptance gates carry forward.

Next: T03/T05 native new-discussion and reply composers, text limits, fresh membership/locked-thread checks and immutable request/clientId recovery against current server contract; then own edit/delete with version conflicts. Likes/follow/management/reporting and notification preferences follow in subsequent discussion slices. Continue updating handovers/checklist and explicitly stating the next task after every slice.


## Native new-discussion and reply composers — November 22, 2026

T03/T05 Partial local. NativeDiscussionComposer.swift adds New discussion and Write a reply sheets from the authorized reader. New post supports optional120-unit title, required4,000-unit body; reply requires up to2,000 units and omits title. Counts use trimmed outgoing UTF-16 length, with empty/control-character rejection and visible overflow/control feedback. Omitted titles use a Unicode-scalar-safe prefix fitting120 UTF-16 units, avoiding a split surrogate or an overlong emoji title. Actual submitted payload is normalized once and encoded with sorted keys. Final freshly checked group/thread destination is shown under Posting to. No edit/delete actions yet.

Every send/retry freshly fetches active group membership/archive plus actor-validated discussions/thread availability; replies additionally require the current requested post to be unlocked. Final server SQL checks, posting rates and display-name rules remain authoritative. Existing endpoints are POST discussions/:group and POST discussions/:group/:post/comment; clientId UUID and exact immutable title/body/encoded bytes are retained after uncertain POST responses, including definitive rate errors where the same attempt can later be checked/retried explicitly. No automatic POST replay. Only a valid acknowledged UUID closes the composer; parent refreshes server content and opens a newly created thread. Reply refresh uses current server comments, not an optimistic cached append. Existing server subscription/announcement/reply events are reused; no new native delivery claim.

NativeDiscussionSubmissionStore is session-only @Observable state owned by the group screen and explicitly passed through reader/thread/sheet. It retains one pending actor/group/post-specific payload across sheet/reader/scene recreation while that group screen remains mounted, exposes Resume pending submission instead of a new composer, and clears on account change or explicit confirmed close/discard. Retry bodies display only after fresh access succeeds. Background/disappearance clears visible draft/context and invalidates stale responses but retains an uncertain submission in the group store. It is not durable across leaving/destroying the group screen, app termination or relaunch; Close warns before losing a retry. Retry checks never substitute the current text/account/target. New attempts cannot silently overwrite an existing pending submission from another thread. User must explicitly discard pending retry before writing again. Unsent local input clears on scene loss per existing privacy policy; cross-scene draft preservation is not claimed.

Draft close requires Keep editing / Close confirmation; uncertain close/discard explicitly says already-posted content is unaffected. Inputs disable during send; check and send serialize. Thirty-second access polling never resends. Scene/account/generation guards suppress stale UI/acknowledgements; newly authorized access is required before showing destination/retry details after interruptions. Locked/removed/archived/unavailable conditions hide submission controls; a retained retry is still checked before any POST.

Validation: final BuildProject passed12:58:46; NativeDiscussionComposer code diagnostics clean; whitespace check passed. Swift fixtures passed seven text cases,4,000/2,000 emoji boundaries,120-unit safe title prefix including119 ASCII+emoji boundary, exact post/reply JSON omission/routes, stable clientId/bytes in session store and clearing. Three new native-bearer in-memory cases verify creation and reply retry returns original ID/one row, unchanged original body when server receives changed-body reuse, author subscription, lock/block/removal/archive denial,120/4,000/2,000 UTF-16 limits and control rejection,5-post/minute and10-reply/minute rates. Full backend suite658/658 across33 files passed12:57:18. An initial new test syntax typo was corrected before the passing run; backend production code/schema unchanged. Important existing contract: server deduplicates by actor/clientId but does not reject a changed valid body for the same ID; immutable native retry bytes are therefore required.

Device-interaction skill via verify_discussion_composer used explicit simulator B0DF137B-1CF1-4D65-B682-3C70FC66192F confirmed simulator=true, keyed normal InstallAndRun args[]. Reston Tennis → Discussions → New discussion performs authorized GET preflight and opens actual form. Empty Post discussion disabled, optional0/120 title/body0/4,000 counters; body-only38-unit draft enables Post. Close prompts, Keep editing preserves exact draft/counter, second Close/discard returns underlying real Discussions0/empty hierarchy. No Post button was tapped; no records/manufactured content or remote mutations. Root reviewed preserved draft screenshot. Final dismissal screenshot caught animation, though hierarchy confirmed return; final static dismissed screen is not claimed. Software keyboard absent in hardware-keyboard mode, so keyboard avoidance remains unverified. Session ended. Evidence: ActionArtifacts/646320F7-4A20-478A-A51C-DC90DFCD4908/DeviceInteractionSynthesize/Verify Discussion Composer-12_57_53_531-screenshot.png and matching hierarchy; -12_58_06_391 for dismissal hierarchy. Final destination label/control-feedback additions compiled after runtime check.

Network-free actual reply-form preview rendered dark/AX3 on same explicit simulator. Root reviewed destination, multiline input,58/2,000 and privacy guidance wrapping without overlap; submission is below the viewport and requires Form scrolling, so this snapshot does not prove large-text Post reachability. Evidence: ActionArtifacts/646320F7-4A20-478A-A51C-DC90DFCD4908/RenderPreview/Reply draft · Large text - 2026-11-22 at12.58.59 PM.png (actual filename has space after at and narrow no-break space before PM). DEBUG-only previews have no app launch branch or backend mutations. No signing/destination/global settings/phone/credential changes, deployment or migration.

Still open: isolated actual create/reply/ack→fresh thread/list navigation, reply row/scroll reveal, lost response and Resume/discard lifecycle runtime, account/scene/lock/archive/block/session races, native rate/error recovery and unavailable endpoints, full title-entry/overflow/VoiceOver/dark/AX navigation and software-keyboard/physical-device acceptance. T03/T05 remain Partial; own edits/deletes/version conflicts not implemented yet. Preserve all earlier reader/chat/photo/group/series rollout gates. Next: own post/reply edit and delete workflows using server versions, fresh authorization, conflict recovery and explicit deletion confirmation; then likes/follow/manager/report controls. Continue handover/checklist and next-task updates after every slice.


## Own discussion post/reply edit and delete — November 22, 2026

T03/T05/T09 remain Partial local. NativeDiscussionEditor.swift adds own-only post/reply menus outside navigation buttons, unlocked-only edit, and own deletion even in locked threads. The editor freshly reads authorized thread content (paging earlier replies when necessary), checks actor/author identity, and uses the originally loaded positive version in edit JSON. Shared form retains120-unit title,4,000-unit post/2,000-unit reply validation and normalized payloads. Save changes and explicit destructive deletion review/confirmation replace create terminology. Post deletion warns that replies/likes are removed and safety evidence may remain. Acknowledged changes refresh the reader; deleting the open post returns to the list. No privileged deletion/locking/reporting implemented in this slice.

Initial,30-second and final reads revalidate access/ownership/lock/version without replacing an unchanged draft. New version hides content and requires an explicit reload/discard review;409 never silently overwrites. Account/scene/disappearance clears private input/content and invalidates responses. Uncertain mutation outcomes are terminal in the sheet, with refresh guidance and no automatic or same-sheet retry. Editor drafts are deliberately not persistent across scene loss. Delete API has NO version field/atomic version guard: client compares fresh version before POST, but a concurrent change between GET and DELETE remains possible. Do not claim atomic deletion conflicts or realtime revocation. Server remains authoritative for permissions.

Validation: native Swift payload fixtures pass normalization, original numeric version, omitted reply title, reply identifier,2,000-unit emoji boundary, empty/version-zero/overflow rejection and empty post-delete JSON. Initial snippet failed due a throwing expression inside assert; corrected snippet passed from composer context. Two added native-bearer in-memory regressions verify own post/reply edit/version increments, stale409, foreign403, locked edit denial/own reply deletion, membership-loss denial and post disappearance after deletion. Full660/660 backend suite across33 files passed13:06:29; production backend/schema unchanged. BuildProject passed13:06:28 before final editor polling addition; final build evidence follows.

Open acceptance: actual populated menus/edit/delete/acknowledgement navigation, explicit conflict reload/discard, delete confirmation cancellation, uncertain writes, older-reply lookup, polling/account/scene/block/archive/lock races, dark/large-text/VoiceOver/software-keyboard and physical-device checks. No real discussion mutations, deployment, migrations or signing changes. Carry all prior reader/composer/chat/photo/group/series rollout gates forward.

Next: T06/T07 post/reply like/unlike and thread follow/unfollow using fresh authorization, locked-thread rules and explicit uncertain-outcome recovery. Then privileged moderation/locking, reporting and notifications. Update checklist/handovers and state next task after each slice.

Final validation: BuildProject passed13:07:27 after editor polling addition; git diff --check clean. Device-interaction skill via verify_discussion_own_actions confirmed explicit simulator B0DF137B-1CF1-4D65-B682-3C70FC66192F, simulator=true and normal launch args[]. Real Reston Tennis active owner group remains0 discussions: count, New discussion, empty state and Refresh render without overlap/clipping; no own menus on empty content. App running, session closed, no writes/settings changes. Root reviewed final screenshot. Evidence: ActionArtifacts/646320F7-4A20-478A-A51C-DC90DFCD4908/DeviceInteractionSynthesize/Verify Discussion Own Actions-13_07_26_705-screenshot.png and matching hierarchy. This is empty-screen regression only; populated edit/delete/conflict/polling and keyboard acceptance remain open. Next remains T06/T07 likes and follow controls.


## Discussion likes and follow controls — November 22, 2026

T06/T07 Partial local. NativeDiscussionReactions.swift adds44-point post/reply Like/Liked controls with server counts in the full thread, outside navigation buttons, plus post-level Follow replies/Following replies and Groups-preference guidance. Feed row navigation remains the entry to these controls. Existing author and first-reply subscriptions are reused, with explicit mute preserved on subsequent replies. Follow maps to POST discussions/:group/:post/mute with muted=!following; like maps to /like with explicit liked and optional commentId. No optimistic counts, broadcast events or native notification delivery claims. Both like and unlike are disabled on locked threads, matching the server; following can change while locked.

Every choice freshly validates actor/viewer, thread availability/lock and target visibility; older replies are found through authorized opaque-cursor pages with repeat-cursor protection. Requests encode a fixed desired boolean rather than toggle behavior. Mutations serialize within each reaction component and controls disable during reader refresh; separate rows may have concurrent independent requests. A valid ok:true is required before refreshing. Failures/uncertain writes trigger authorized reader reconciliation and offer Refresh status when necessary; no automatic write retry. Subsequent intentional choices require current reader status. Account/scene/disappearance invalidates stale acknowledgements and disables controls pending fresh revision. Reader30s membership/access clearing remains authoritative; final server permission checks apply. This is refresh-based access checking, not realtime revocation. Existing server endpoints may acknowledge a no-op if permission changes during SQL; refreshed state, not acknowledgement alone, drives the visible result.

Validation: BuildProject passed13:10:00. Native Swift fixtures verify explicit true/false likes, reply-only commentId, post omission, inverted follow/mute and unrelated-key omission. Two native-bearer cases verify repeated post/reply like/unlike produces at most one row, locked like/unlike denial, removed-member denial, repeated follow/unfollow, locked follow access and blocked-post denial. Follow test also checks default first-reply subscription and preservation of explicit mute. Full662/662 backend suite across33 files passed13:09:36 before adding the last two subscription assertions; targeted32/32 group-discussion checks passed13:10:22 including those assertions. Production backend/schema unchanged.

Open acceptance: populated post/reply controls and count changes, older reply actions, actual follow/unfollow preference acknowledgement, lost responses/concurrent choices/access/lock/block/archive/session races, software keyboard/VoiceOver/physical-device and full Dynamic Type/dark-mode interaction. Real group currently has0 posts; do not infer runtime reaction acceptance from its empty state. All previous reader/composer/edit/delete/chat/photo/group/series release gates carry forward. No backend records created, live mutations, migrations/deployment or signing/settings changes.

Next: T08/T09 Owner/Co-owner discussion lock/unlock and privileged content deletion, followed by explanation-required discussion reporting; then T11/batch11 notification/inbox integration. Update checklist/handovers and explicitly state next task after every slice.

Final UI validation: device-interaction skill via verify_discussion_reactions used explicit simulator B0DF137B-1CF1-4D65-B682-3C70FC66192F, simulator=true, normal keyed InstallAndRun args[]. Real Reston Tennis0-discussion state and Refresh pass without overlap/crash; same PID57310, session closed, no writes/settings changes. Evidence under ActionArtifacts/646320F7-4A20-478A-A51C-DC90DFCD4908/DeviceInteractionSynthesize/Verify Discussion Reactions-13_11_12_005-screenshot.png and matching hierarchy. Dark/AX3 network-free actual-component preview caught clipped Following text/bell crowding. Fixed by explicit12-point HStack spacing, flexible text height and full-width leading alignment; final preview renders full Following replies without clipping. Root reviewed final image: RenderPreview/Discussion reactions · Large text - 2026-11-22 at1.12.40 PM.png (actual filename has a space after at and narrow no-break space before PM), same explicit simulator. Preview is signed out with disabled controls and does not verify reactions/notification mutations. Final BuildProject passed13:12:47 after layout correction; whitespace clean. Next remains T08/T09 privileged lock/unlock/deletion, then reporting and notifications.


## Owner/Co-owner discussion management — November 22, 2026

T08/T09 Partial local. NativeDiscussionManagement.swift adds reusable lock/unlock review explaining continued read/follow access and closed replies/edits/like changes. Manage discussion controls appear only on authorized populated threads with server canManage=true. Accessible ellipsis menus now expose foreign post/reply deletion to managers in list/thread, without foreign edit actions. Existing own workflows remain available. Explicit confirmation precedes every lock/unlock/delete; deletion review uses neutral Post/Reply to delete wording and warns about cascaded replies/likes and retained safety evidence. Manager deletion works while locked.

NativeDiscussionChangeTarget binds actor/post/comment/operation plus requiresManagement. Shared editor fetches actor-validated visible content (including earlier reply pages), checks current canManage on every required page and final preflight, compares reviewed version, and revalidates every30s. Pure permission policy permits own edits, own/manager deletion, and manager-only post lock/unlock. Management access loss clears private review. Reload requires renewed review; management/delete recovery no longer incorrectly refers to an edit draft. Account/scene/disappearance invalidates responses and clears content. Acknowledged deletion refreshes reader or leaves a deleted open thread; acknowledged lock/unlock refreshes current server status. An already-desired lock state skips the POST. Uncertain writes are not replayed.

POST /lock uses a fixed locked boolean; server increments version on every accepted write and has NO atomic expected-version guard. Delete likewise has only client version preflight. Concurrent changes between final GET and POST remain possible; do not claim atomic lock/delete conflicts, realtime revocation or retry idempotence. Server can acknowledge a lock no-op after SQL permission races; refreshed reader state remains authoritative. Existing audit records for privileged deletion are reused, with no backend/schema changes.

Validation: final BuildProject passed13:29:37. Native Swift fixtures cover32 own/manager/post/reply permission combinations and exact true/false lock JSON. Two native-bearer in-memory cases verify organizer/member denial, co-owner/owner locking with version increments, foreign edit denial, foreign reply/post deletion while locked, deletion audit actor, demotion/block/archive denial. Initial demotion fixture incorrectly changed legacy role while assigned_role remained coowner; fixed to change effective assigned_role, then full664/664 backend checks across33 files passed13:15:58. Backend production code/schema unchanged; whitespace clean.

Device-interaction skill via verify_discussion_management confirmed explicit simulator B0DF137B-1CF1-4D65-B682-3C70FC66192F simulator=true and normal keyed InstallAndRun args[]. Reston Tennis owner group still has0 posts: empty state/count/New discussion/Refresh readable, no lock/delete menus without posts, session closed. Evidence under ActionArtifacts/646320F7-4A20-478A-A51C-DC90DFCD4908/DeviceInteractionSynthesize/Verify Discussion Management-13_25_09_967-screenshot.png and matching hierarchy. No live POSTs/manufactured records, physicaldevice/settings/signing changes, migrations or deployment.

Dark/AX3 actual lock-review component preview initially failed preview-thunk closure ambiguity; explicit trailing closure fixed it without API/behavior changes. Final preview rendered on same explicitUUID and root reviewed: title, action explanation and guidance wrap without overlap; further guidance and Lock button lie below viewport and require Form scrolling, so button reachability/confirmation is NOT runtime accepted. Evidence RenderPreview/Lock discussion · Large text - 2026-11-22 at1.29.32 PM.png (actual file has space after at and narrow no-break space before PM).

Open: populated own/other/manager menus, actual deletion confirmation/cancel/cascade/navigation, lock/unlock review/acknowledgement/reconciliation, demotion or lock changes during review, older reply paging and concurrent access races, VoiceOver/full Dynamic Type/dark/physicaldevice acceptance. Preserve all prior reader/composer/reaction/chat/photo/group/series release gates. Next: T09 explanation-required reporting for discussion posts/replies, with fresh authorization, report categories/details validation and acknowledged/rejected/uncertain outcomes; then T11/batch11 notification/inbox integration. Keep updating all handovers/checklist and state next task after each slice.


## Discussion post/reply reporting — November 22, 2026

T09 Partial local. NativeDiscussionReport.swift adds Report post/Report reply to non-own ellipsis menus in feed/thread; managers retain Delete as a separate action, and own content never offers Report. Reporting remains available in locked discussions. The sheet freshly retrieves actor-validated visible content, checks non-own author and searches older reply cursor pages with repeat-cursor protection. It shows author/content context, five existing categories (harassment/spam/unsafe/privacy/other), required normalized explanation up to1,000 UTF-16 units, counter, moderator/privacy guidance and explicit Submit confirmation. Closing a nonempty unsent explanation requires discard confirmation. Report form is separate from chat UI but reuses its category definitions/text validation.

Initial,30-second and final checks revalidate membership/thread/target visibility. If version changes, confirmation closes and current content must be reviewed before another explicit submission; final preflight never silently submits a newly changed version. Existing /discussions/:group/report endpoint receives subjectType=post/comment, subjectId, category, details. Only ok:true yields Report submitted;403/404/429 and other definitive4xx produce terminal rejection, while uncertain POST responses produce terminal unconfirmed guidance and no replay. Final preflight failure produces unavailable. Account/scene/disappearance clears private draft/context and invalidates stale responses. Drafts are session-local, not restored across scene loss. Reporting does not automatically remove content.

Server remains authoritative for duplicate-open-report/five-per-hour limits, authorized snapshot evidence and retention. Report API has no expected-version/client-id field; client GET/version preflight cannot prevent a change between the final GET and server snapshot, and there is no reliable report-status lookup for an uncertain response. Do not claim atomic snapshot review, durable retry, real-time revocation or native moderator-queue/delivery completion. Native reply checks require visible parent thread as well as visible reply. Backend production code/schema unchanged.

Validation: final BuildProject passed13:33:55; whitespace clean. Swift fixtures verify post/comment identifier mapping, all five categories, trimmed explanation and empty/whitespace/control/1,000-unit emoji boundaries. Two new native-bearer in-memory cases verify post/reply evidence snapshots, duplicate429, own-report404, evidence retained after post deletion, locked-thread reports, invalid explanations, five/hour limit, removed membership and blocked post denial. Full666/666 backend checks across33 files passed13:33:06. An XcodeUpdate replaceAll operation repeatedly inserted two self-containing blocks; duplicate sheet/helper blocks were removed, each verified to occur once, and clean-source build passed. No other work reverted.

NativeDiscussionReportPreview.swift is DEBUG-only, network-free actual report-form fixture (not an app launch branch). Populated menu/report opening, confirmation/Keep editing/discard, actual acknowledgement, live access/lock/block/archive/session/lifecycle races, older replies, rate recovery, evidence/moderation, VoiceOver/keyboard/full Dynamic Type/physicaldevice acceptance remain open. Preserve all prior reader/composer/edit/delete/reaction/chat/photo/group/series release gates. No live report submission or manufactured discussion records, deployment/migration/signing/global settings changes. Simulator/component evidence follows.

Next: T11/batch11 native notification/inbox integration. Inspect current inbox/read/read-all and discussion/announcement/chat destination contracts, add the native inbox/unread entry, and revalidate access before navigation. Group preferences/push delivery and remaining populated acceptance follow. Continue updating all handovers/checklist and state next task after every slice.

Final simulator/component evidence: device-interaction skill via verify_discussion_reporting confirmed explicit simulator B0DF137B-1CF1-4D65-B682-3C70FC66192F simulator=true and normal keyed InstallAndRun args[]. Reston Tennis0 Discussions/Refresh pass, no report menus absent posts, no visible overlap/crash; PID59739 remained running, session stopped. Evidence under ActionArtifacts/646320F7-4A20-478A-A51C-DC90DFCD4908/DeviceInteractionSynthesize/Verify Discussion Reporting-13_35_04_796-screenshot.png and matching hierarchy. Actual network-free report form rendered dark/AX3 on sameUUID; root reviewed author/body/reason/Privacy/details wrapping without overlap. Explanation continues below viewport, so Submit/footer reachability, scrolling, confirmation and keyboard are not verified. Preview: RenderPreview/Discussion report · Large text - 2026-11-22 at1.35.23 PM.png (actual filename has space after at and narrow no-break space before PM). No live submissions/settings changes. Next remains T11/batch11 native inbox/unread/read actions and authorized destinations.


## Native notification inbox foundation — November 22, 2026

Following the latest T11/batch 11 queue, added `ios-app/NativeNotifications.swift` and a signed-in Inbox bell in the shared Play Together toolbar (`PlayTogetherView.swift`). Native inbox uses existing authenticated `GET games/notifications`, stable server IDs/deduplication, Active/Unread/History filters, recent-100 unread count, timestamps, event-specific copy, guest counts/reasons, loading/empty/error/refresh states and individual explicit read actions. All currently known event kinds render; unknown kinds retain a generic fallback. Game/group links use existing CommunityDetailView and fetch current server-authorized content, rather than trusting notification payload permissions. No inline approval/join mutation was added.

The visible inbox refreshes every 30 seconds and on foreground/account changes. Account/scene/disappearance invalidates pending generations and clears private rows; failed refresh clears rows. Individual non-chat read sends the existing CSRF-protected endpoint and requires `ok:true`, followed by server reload. An uncertain acknowledgement shows refresh guidance, with no automatic mutation replay. Chat notifications deliberately offer navigation guidance instead of inbox read marking: the server's `chat:` read endpoint advances through the entire room, so existing visible-message chat cursor logic remains responsible. The count is for the latest 100 records, not a global unread total. Toolbar bell currently has no badge.

Validation: Xcode BuildProject passed (7.058 seconds; build log `BuildProject-Log-20261122-153745.txt`). RunCodeSnippet passed five mixed notification fixtures including group, archived invitation, chat, read discussion and unknown event, with unread excluding archived/read rows. Fast file diagnostics were unavailable (SourceEditorCallableDiagnosticError error 2); successful full build is the compilation evidence. Targeted whitespace check passed. No simulator visual/touch or live inbox mutation acceptance was performed, and no backend code/schema, deployment, production data, signing or settings changed.

N01–N03 remain Partial. T11 remains Pending: this slice renders discussion events and links to the group but does not implement group notification preferences or exact post navigation. Next: verify inbox toolbar/layout, filters and read actions on simulator with isolated accounts; add shared unread badge, explicit bulk-read semantics, exact discussion/chat destinations and stale/access-denied recovery. Then notification preferences/device management and APNs. Preserve all earlier acceptance gaps, including populated discussions, two-account access races, accessibility and physical-device checks. Keep all handovers/worklist/checklist updated after each slice.


## Notification badge, direct destinations and bulk updates — November 22, 2026

Continued batch 11 in `ios-app/NativeNotifications.swift` and `ios-app/PlayTogetherView.swift`. A root-owned Observable notification summary supplies the shared Play Together toolbar bell with a capped numeric badge and readable unread accessibility label. It counts unread non-archived records among the latest 100, not a global total. Active-scene/account tasks refresh every 30 seconds; actor/generation checks prevent obsolete results and clear unknown/error/account/background state. Inbox fetch/read refreshes update the shared count. Courts toolbar integration is not included in this slice.

Notification payload now retains postId. Chat opens NativeGameChatView directly; discussion announcements/replies open the existing NativeGroupDiscussionsView at that post with a session-local submission store. Each reader freshly authorizes access with its existing account/lifecycle guards. Other events open current game/group details. No cached notification grants access, no auto-join/approval occurs, and notification links do not implement universal/deep links. Exact reply highlighting is not implemented.

Added explicit confirmed “Mark all updates as read”: snapshots unread non-chat IDs when review opens, excludes newly arriving events and chat cursors, and sequentially acknowledges existing individual read calls because no atomic bulk API exists. Stops on an uncertain acknowledgement with confirmed-count/refresh guidance; no automatic mutation retry. Inbox polling pauses during confirmation/mutation. Individual chat read remains exclusively in the existing visible-message reader. Failed inbox refresh clears rows and shared summary. Bulk mutation/account/scene and partial-response runtime acceptance remain open.

Validation: final BuildProject passed (7.147 seconds, BuildProject-Log-20261122-154307.txt). RunCodeSnippet passed mixed decode/post ID, non-chat bulk eligibility, summary actor replacement and clearing fixtures. Targeted whitespace check passed. Device-interaction verification is recorded in the following evidence entry. No backend/schema/deployment/signing/production modifications or live notification mutation was performed by this implementation. Existing source changes preserved.

N01–N03 remain Partial pending live acknowledged/uncertain reads, account/revocation races, refresh timing, dark/Dynamic Type/VoiceOver and physical-device acceptance. T11 preferences remain Pending. Next: complete detailed schedule/request/invitation status presentation and native Games/Groups notification preference semantics (inspect current GET/update handlers first), then device ownership/unregister and APNs infrastructure. Keep all handovers and checklist current; preserve earlier populated discussion/photo/chat/group and release acceptance gaps.


Simulator evidence for inbox continuation: device-interaction skill verified explicit simulator B0DF137B-1CF1-4D65-B682-3C70FC66192F (`deviceIsSimulator:true`), normal app arguments [], final 15:43:07 implementation installed (PID65419). Feed bell exposed 3 unread; populated Inbox, Active/Unread/History, refresh, bulk confirmation dismissal with unchanged unread count, Open game → Friday evening → Back → Inbox → Feed passed. No read mutation, account change or chat opening performed; session closed. Root reviewed populated screenshot `DeviceInteractionSynthesize/Verify Native Inbox-15_42_28_613-screenshot.png` under ActionArtifacts/41DEB671-8A53-471F-9B91-2251469AFFFC. Final navigation screenshot `Verify Native Inbox-15_44_23_960-screenshot.png`. Confirmation uses system popover outside-dismiss behavior; an explicit Cancel is not visible on this simulator.

The check found filter row-center taps did not open the trailing menu. Replaced it with a full-width 44-point Menu label and explicit accessibility label/value. Added bottom content margin using shared communityDockHeight so final guidance scrolls above the floating dock. Final correction BuildProject passed (6.535 seconds; BuildProject-Log-20261122-154502.txt); focused runtime recheck follows. These observations do not establish dark/Dynamic Type/VoiceOver, mutation acknowledgement, exact discussion/chat routing or race acceptance.

Next-agent contract pointers: inspect `functions/lib/push.ts` and `src/PushSettings.tsx` before preferences work. Existing `push/preferences` PATCH requires all three booleans (`enabled`, `games`, `groups`); web device registration/VAPID availability must not be presented as native APNs support. No preference mutation or push implementation was performed in this continuation.

Final layout recheck: device-interaction skill reinstalled 15:45:02 build with normal [] arguments on the same confirmed simulator. Filter center hitPoint {201,188} now opens the menu; Unread/History/Active selections and accessibility value updates pass. At 100% scroll, final guidance is fully readable above the floating dock. No mutation/chat interactions; session closed. Screenshot: `ActionArtifacts/41DEB671-8A53-471F-9B91-2251469AFFFC/DeviceInteractionSynthesize/Verify Inbox Layout Fix-15_46_22_082-screenshot.png`. Remaining acceptance and next tasks are unchanged from the continuation above.


## Native notification preferences and registered devices — November 22, 2026

Added `ios-app/NativeNotificationSettings.swift`, linked from Inbox in `NativeNotifications.swift`. Uses existing authenticated `GET push/settings`, `PATCH push/preferences` and `DELETE push/devices` through native bearer/CSRF transport. Native account preferences expose explicit draft toggles for global push, Games and Groups (including discussions), with Save. All three request fields encode as booleans; server response flags decode strictly as integers 0/1. Unavailable responses do not fabricate preferences. Available responses require preferences and a bounded, unique, UUID-keyed device list; endpoint/key fields are neither decoded nor displayed. Registered browser/device rows show transport label, short registration suffix, update date and current-session indicator.

Save freshly reads current settings and compares with the reviewed baseline. Changed/disabled server settings replace the draft with an explicit review message before any PATCH. Acknowledged writes are reread and displayed from current server state. Uncertain saves/removals clear editable state and require reload, without automatic mutation replay. This is a client preflight, not atomic compare-and-set: the existing API has no version field and cannot prevent a concurrent change between final GET and PATCH. Existing server session, account ownership and category/delivery authorization remain authoritative.

Device removal requires confirmation, a fresh owned-registration check, explicit DELETE, `ok:true` and a verifying read. An already absent registration causes no DELETE. Unsaved preference edits disable removal/refresh; custom Back requires discard confirmation, and busy writes disable leaving through supplied controls. Account/scene/disappearance invalidates generations and clears settings/drafts. Drafts are session-local and not restored after scene loss. View uses the shared bottom dock content margin. Future server notifications already handed to a provider cannot be recalled by unregistering.

The screen explicitly states native iPhone push is unavailable and that saving these account-wide choices does not register this iPhone. Existing settings availability is gated by web-push environment/VAPID configuration; this is not evidence of APNs support. No OS permission prompt, native token registration, APNs transport/schema/sender/signing/credentials/capability or remote deployment was added or modified. No browser registration is created by this native view. Backend production code/schema unchanged.

Validation: final BuildProject passed (7.146 seconds; BuildProject-Log-20261122-155044.txt). Swift RunCodeSnippet passed numeric response flags, Boolean PATCH body, unavailable response and four malformed-response fixtures. Added two isolated in-memory native-bearer regressions to `tests/push.test.ts`: preference/read/removal auth, Origin/CSRF, malformed body, revoked session, cross-account device/pref isolation, native/web credential separation and disabled-service denial. All40 push checks passed. Whitespace clean. Simulator evidence follows; live preference-save/removal acknowledgements, uncertain responses, concurrent settings/account/lifecycle races, accessibility and physical-device acceptance remain open.

N04 and T11 now Partial local. Preserve all prior inbox/chat/discussion/photo/group release gaps. Next: implement local native APNs registration/session ownership and sender infrastructure (N05–N08), with a distinct native transport contract, current authorization and generic lock-screen payloads; do not reuse browser subscriptions or claim delivery from web push. Existing environment/secret/signing/release safeguards still apply. Also finish detailed schedule/request/invitation inbox presentation and remaining mutation/device acceptance. Continue updating both handovers, worklist and parity checklist after each slice.

Notification settings simulator evidence: device-interaction skill confirmed simulator B0DF137B-1CF1-4D65-B682-3C70FC66192F (`deviceIsSimulator:true`), installed final15:50:44 build with normal [] arguments and closed session. GET settings was available with three enabled preferences and one browser registration. Initial Save disabled; local Game-toggle edit enabled Save; Back prompted discard; outside-dismiss kept the draft; Back → Discard returned Inbox. Reopened settings retained the original server preference. Removal confirmation opened and was dismissed with registration unchanged. Bottom guidance fully readable above floating dock at100% scroll; no clipping/overlap/crash observed. No live saves/removals, unavailable/error-response UI or delivery acceptance performed. System popovers omit explicit Cancel/Keep editing buttons; outside-dismiss provides cancellation.

Root reviewed initial and final screenshots under ActionArtifacts/41DEB671-8A53-471F-9B91-2251469AFFFC/DeviceInteractionSynthesize: `Verify Notification Settings-15_50_31_518-screenshot.png` and `Verify Notification Settings-15_51_41_927-screenshot.png`. Fast Xcode file diagnostics timed out; successful full BuildProject is compilation evidence. Final whitespace check clean. Next remains distinct native APNs registration/session ownership and sender work; preserve the acceptance gaps above.


## Native APNs registration backend foundation — November 22, 2026

Implemented local `functions/lib/native-push.ts`, routed through existing `functions/lib/push.ts` as `/api/push/native/settings` (GET), `/native/devices` (POST/DELETE), and `/native/preferences` (PATCH). New migration `0037_native_push_registration.sql` adds hashed installation metadata linked to the existing APNs-capable notification_devices table and immediate native registration/queue cleanup when a session is revoked. Existing event fanout already supports channel=apns; existing web sender still processes webpush only. `push-worker.ts` additionally cleans expired native registrations independently of VAPID readiness, with a schema guard for unupgraded databases.

Registration is disabled by default, restricted to the exact isolated feature Preview or HTTP loopback, nonproduction/main configuration, explicit NATIVE_PUSH_DEVELOPMENT_ENABLED=true, APNS_ENVIRONMENT=sandbox and existing bundle identity APNS_TOPIC=us.opencourts.ios. Missing native migration returns unavailable, not a schema failure. Production native auth/registration remains disabled. These are new local contract names, not remotely configured settings. No remote migration, deployment, secrets, credentials, signing, entitlements, capabilities or store changes were made.

Native bearer sessions are mandatory; web credentials cannot register. Origin and current-session CSRF protect mutations. POST accepts bounded even-length hex deviceToken, a 64-lowercase-hex installationId secret, sandbox environment, matching topic and Boolean consent. Tokens are normalized without assuming a fixed APNs byte length; installation secrets are hashed and never returned. Device tokens reside only in the existing private endpoint column; web encryption fields are empty for APNs, with no fabricated browser subscription. Settings omit token/installation/endpoint hashes and expose only registration metadata/preferences. This establishes authenticated installation-secret possession, not device attestation or proof APNs has accepted the token.

consent=true is explicit opt-in and enables account-wide push while preserving Games/Groups choices. consent=false only refreshes an already registered installation in the same account AND session, and never re-enables push. New account/session registration requires explicit opt-in. Idempotent same-token retries retain one device and do not replay old events. Token rotation or account/session rebinding replaces the registration and cascades old queued deliveries. A token bound to another installation fails409 instead of silently transferring. Shared ten-registration cap includes web devices. Atomic registration batch repeats current ios-session, active-account and cap checks; revoked-between-check-and-batch cannot register or opt in. DELETE affects only the actor's APNs registrations; session revocation/suspension/account deletion and expiry cleanup cascade metadata/queued work.

Native preference PATCH uses the shared three-Boolean enabled/games/groups contract, independent of browser VAPID readiness, and repeats current native-session authority in its write. The existing Swift settings screen still uses the browser-compatible endpoints; native capability/client integration is the next slice.

All native settings and successful registration responses explicitly return deliveryAvailable=false. This continuation supplies NO native Swift registration/permission/delegate flow and NO APNs provider sender or delivery claim. Pending APNs queues are retained under existing event expiry; the web sender does not attempt them. Gate activation alone cannot enable delivery.

Validation: initial full backend suite676/676 and Xcode BuildProject passed (3.255 seconds; BuildProject-Log-20261122-155727.txt); subsequent opt-out-preserving refresh checks passed49/49 targeted push checks. Final full-suite/TypeScript evidence follows. New isolated in-memory cases cover gate/schema/production boundaries, bearer/Origin/CSRF/consent/token validation, idempotency/privacy/category preservation, rotation/no replay/web-sender exclusion, account/device isolation, logout/suspension/deletion/expiry, shared cap and mid-request session revocation. No live APNs token, permission request, device registration or push was attempted. No Swift/UI changes in this backend slice, so simulator UI acceptance is not claimed.

N05 now Partial local backend only; N06–N09 remain Pending. Next: native Swift opt-in/permission and UIApplicationDelegate token callbacks, Keychain installation identity (tokens never persisted), same-session consent=false token refresh, explicit re-enable on new sign-in, disable/unregister and account/lifecycle invalidation. Fetch native capability before offering opt-in and distinguish registration readiness from delivery readiness. Then implement the APNs sender using shared event authorization/category/session checks, privacy-safe allowlisted payloads, bounded retries/token invalidation and authorized tap routing. Keep signing/capability/secret changes and remote activation behind existing explicit authorization safeguards; only seek approval once concrete rollout artifacts are reviewable. Maintain all handovers/checklist and earlier release acceptance gaps.

Native registration race/retry refinement: POST also accepts expectedRegistrationId (null/omitted for first registration). Token rotation or account/session rebinding must reference the reviewed current registration ID. A delayed old-token or old-account request fails409 after a newer binding; matching current actor/session/token retries can recover the accepted registration ID even after a lost response. Tests verify stale-token/account denial and exact rotated-body recovery. The Swift client must keep the last acknowledged registration ID alongside the installation secret (not the APNs token), refresh capability/metadata before a new explicit enable and reconcile409 without blindly retrying. This is a registration-ID precondition, separate from the preferences API's non-atomic GET/PATCH limitation.

Final validation evidence: full local backend suite678/678 across33 files passed after native preference support; final registration-precondition/retry refinement then passed50/50 targeted push checks. Backend TypeScript check passed after precondition addition. Xcode BuildProject passed as above; Swift/UI unchanged. Final whitespace check clean. No remote/live mutations or deployment, no APNs client/sender or delivery acceptance. Next remains native Swift permission/token/installation/session lifecycle integration, followed by APNs sender and authorized tap routing.


## Native iPhone permission and token client — November 22, 2026

Added `ios-app/NativePushRegistration.swift`: native capability/review/request models, origin-separated Keychain installation identity/receipt, app-level Observable coordinator, UIApplicationDelegate APNs success/failure callbacks and This iPhone status/opt-in/removal screen. `MyApp.swift` installs the delegate and scene lifecycle forwarding while preserving Google URL handling. Notification settings links to This iPhone. `NativeAccount.swift` informs the coordinator of account changes and adds a SHA256 session fingerprint plus optional expectedSessionFingerprint transport guard. The guard rejects a changed credential before URLRequest/network construction and existing token equality checks still protect responses; raw session credentials are not exposed to the coordinator.

Backend `native-push.ts` now supplies playerId in available native capability responses; Swift requires it to match the captured visible actor. Added CSRF-protected POST `/api/push/native/installation` to review a possessed installation secret's current registration ID/current-session flag without exposing tokens or another player's identity. This supports fresh expectedRegistrationId preconditions and lost-acknowledgement/account-switch reconciliation without guessing from a device list. One new isolated native-bearer test covers absent/current/unknown/cross-session review and CSRF; existing registration/privacy checks now assert actor identity.

Enable remains offered only when BOTH native registration and delivery capability are available, the response is actor-bound and the bundle is the existing us.opencourts.ios. Current local backend deliberately returns deliveryAvailable=false and deployed native endpoints are not activated; no permission prompt or registration upload runs in this state. Once approved infrastructure is ready, a direct Enable tap freshly verifies capability/session/version, reads or creates a 32-byte CSPRNG installation secret in WhenUnlockedThisDeviceOnly Keychain, requests alert/badge/sound permission if not determined and asks UIKit for a current APNs token. Denied permission offers an explicit iPhone Settings link. A successful delegate callback uploads bounded variable-length token hex under the original session fingerprint and saves only installation secret plus acknowledged registration ID/actor/session digest. APNs tokens remain in memory and are never stored in Keychain/UserDefaults or logged. Provider errors use generic user copy, not raw diagnostics.

Launch/account/foreground refresh re-requests a token only for an acknowledged receipt matching current actor AND session, authorized OS permission and ready capability. It uses consent=false, preserving account-wide opt-out. New sessions/accounts require explicit enable. Foreground token callbacks can wait through temporary inactivity in memory; background/account changes invalidate generations, pending callbacks/timers and displayed metadata. Account changes best-effort clear the previous receipt while retaining the installation identity; receipt actor/session checks remain mandatory even if Keychain cleanup fails. A 20-second APNs-callback deadline and generic failure recovery are present. Busy state releases after interrupted permission/network awaits; uncertain uploads do not automatically replay and require fresh status/explicit action.

Confirmed removal freshly reviews matching current-session ownership, sends a pinned DELETE, requires ok:true, unregisters UIKit callbacks, clears receipt and verifies server metadata. OS permission and other registrations are unchanged. Existing server session-revocation/suspension/expiry guards remain authoritative. No UNUserNotificationCenter notification-response delegate, closed-app tap routing, APNs sender, signing/capability/entitlement change, secret/configuration change, remote migration/deployment or actual push delivery was added. Migration0037 and native handlers remain local. Current generic account preference screen still uses its existing browser-compatible endpoints; future native-preference fallback integration remains open.

Validation: final BuildProject passed (6.935 seconds; BuildProject-Log-20261122-161041.txt). Push/native-auth suites65/65 pass; backend TypeScript check passes. Swift fixtures pass unavailable/prepared and contradictory capability, actor mismatch, token hex/consent/version body, review validation and token-free metadata encoding. A transient fixture initially put throwing decode inside precondition's nonthrowing autoclosure; corrected fixture passed; app source built throughout. Separate transport fixture using only synthetic in-memory credentials verified changed-session pin rejection before networking, without Keychain/real credentials or server requests. Whitespace clean. No live permission, token registration, unregister or notification mutations performed.

Simulator (device-interaction skill): explicit B0DF137B-1CF1-4D65-B682-3C70FC66192F simulator=true, normal args[], initial16:06:33 build: Feed→Inbox→Notification settings→This iPhone, permission Not requested, unavailable explanation, Refresh and Back pass; no Enable, OS prompt or false Registration saved. Deployed endpoint produced a recoverable generic status error as well as unavailable copy; HTTP status was not captured and must not be claimed as a verified404. Non404 authorization/server failures intentionally remain visible rather than being masked. Root reviewed `ActionArtifacts/41DEB671-8A53-471F-9B91-2251469AFFFC/DeviceInteractionSynthesize/Verify Native Push Device-16_07_34_000-screenshot.png`; content clears dock. Final duplicate-heading removal/actor guard recheck follows.

N05/N07 now Partial local. N06 sender and N08/N09 receipt/tap/deep-link flows remain Pending. Enabled-path actual permission/callback/Keychain upload/removal, timeout/error/account/lifecycle races, dark/Dynamic Type/VoiceOver and physical iPhone acceptance remain open. Next: implement gated APNs sender with current event/session/category/access revalidation, allowlisted privacy-safe payloads, token invalidation and bounded retry/lease outcomes; only then expose delivery readiness and complete authorized notification taps. Before remote activation prepare reviewable migration/server/signing/capability/configuration steps and obtain the existing required approval; do not modify existing secrets. Continue updating both handovers/worklist/checklist and preserve prior acceptance gaps.

Final native push screen recheck: device-interaction skill installed16:10:41 build on the same explicit confirmed simulator with normal[] arguments, then closed session. One This iPhone title, Not requested permission, unavailable and recoverable-error states, Refresh, Back and dock clearance pass. No Enable/prompt/saved-registration claim, clipping, remote writes or permission changes. Evidence: `ActionArtifacts/41DEB671-8A53-471F-9B91-2251469AFFFC/DeviceInteractionSynthesize/Verify Final Push Screen-16_11_26_350-screenshot.png` and matching hierarchy. Enabled-path gates remain open; next is the gated APNs sender, then authorized receipt/tap routing.


## Local APNs provider and delivery queue — November 22, 2026

Implemented `functions/lib/apns-provider.ts` and `apns-delivery.ts`. Existing `push-worker.ts` invokes the native drain after the web drain, with native cleanup still in finally; web sender behavior is unchanged. `push-delivery.ts` exports only its Delivery type so the native adapter can reuse eventStillVisible for current membership, blocks, group/game lifecycle, invitation/waitlist, chat and discussion rules. Native drain independently checks ios-session/player/registration/token ownership, category preferences, sandbox/topic metadata and current lease, then rechecks authority after JWT/payload work immediately before provider egress. If recurring-chat authorization retargets the destination during final checks, the older payload is skipped. A DB/external-send race cannot be made atomic: already accepted messages cannot be recalled, so tap handling must freshly authorize access.

Sender is disabled by default and sandbox/development only. It requires existing native registration gates plus APNS_SENDER_ENABLED=true, APNS_TEAM_ID/APNS_KEY_ID (10 uppercase alphanumeric characters), APNS_TOPIC=us.opencourts.ios and owner-provided APNS_PRIVATE_KEY in the sender environment. Browser VAPID credentials are independent and not required for native delivery. These are local names/contracts, not remotely configured keys. The signing key must remain sender-only; do not place it in the iOS app or Pages settings. Existing authentication secrets are neither read, reused, changed nor rotated by this work. No remote flags, migrations, deployment, signing, capabilities or entitlements were changed. Production native transport remains forbidden.

Provider uses ES256 iss/iat/kid authentication, warm-run JWT caching for50 minutes (with config/clock-change invalidation), fixed sandbox host/topic, no redirects, five-second transport timeout, alert push type, bounded expiration, deterministic apns-id and hashed event collapse ID. Payloads contain only fixed OpenCourts title,22 allowlisted generic event messages (unknown kinds use safe fallback), version/kind/opaque tag, optional UUID-only game/group/post destination and UUID registrationId. No private names, reasons, locations, meeting times, text, invite/session/device tokens or arbitrary URLs enter the payload. No inaccurate global unread badge is sent. registrationId is for the next client's account-safe tap gate: require the current acknowledged receipt, actor and session before honoring the target; otherwise open a neutral inbox/sign-in flow. Token refresh can conservatively cause an old alert to fall back to Inbox.

Queue claims use two-minute leases, at most10 jobs/run and five attempts. Signing preflight failure leaves work/attempts untouched. APNs200 records provider acceptance (`sent`), not device receipt. Network/timeouts and429/5xx have bounded retry/backoff and stop when event expiry leaves no retry window;5xx waits at least15 minutes. Provider authentication failures stop the batch without deleting devices or consuming untouched jobs. Only recognized invalid-token responses can remove a matching registration, and old410 timestamps, refreshed registration times and superseded leases prevent a stale response from deleting newer state. Exhausted abandoned native leases become failed. Error storage is restricted to generic codes; response bodies/provider exceptions are never logged or persisted. Retry after an ambiguous accepted response can duplicate delivery; stable request/collapse IDs reduce duplication but do not guarantee exactly once. Native-only drains also advance waitlists/expiry without browser credentials.

Apple references: [token authentication](https://developer.apple.com/documentation/usernotifications/establishing-a-token-based-connection-to-apns), [request headers/expiration](https://developer.apple.com/documentation/usernotifications/sending-notification-requests-to-apns), [response handling](https://developer.apple.com/documentation/usernotifications/handling-notification-responses-from-apns). APNs requires HTTP/2; local workerd transport may differ from hosted Cloudflare proxy behavior, as documented in the [Cloudflare runtime issue](https://github.com/cloudflare/workerd/issues/4841). This adapter uses injected fetch for local verification. Hosted HTTP/2 connectivity, fleet-wide JWT cache/connection behavior and actual APNs responses require isolated hosted acceptance; no local mock establishes these.

Validation: added `tests/apns-provider.test.ts` with ephemeral synthetic signing keys and injected transport (no Apple requests), plus native queue/access/lease cases in `tests/push.test.ts`. Coverage includes JWT verification/cache, fixed headers/IDs/expiration,22 event templates and unknown/prototype kinds, token-free payload/registration binding, response classes/retry-after/oversized bodies, authorization-after-signing, category/access/read/revocation/expiry denial, overlap/lease takeover, retries/attempt limits, token invalidation freshness, provider-auth batch stop and sanitized errors. Initial three failures were fixture assumptions: membership removal/archive correctly generate generic outcome notices, and an unscoped status query selected a new pending notice. Fixtures now isolate the private game event and query the original source; shared policy was preserved. First full715/715 passed; final registration-ID payload run/TypeScript evidence follows. Xcode BuildProject passed (3.026 seconds; BuildProject-Log-20261122-161936.txt). Swift/UI unchanged in this slice; no new simulator/device-delivery claim.

N06 now Partial local. Native capability and registration responses STILL return deliveryAvailable=false; implementing a sender does not activate the client or certify delivery. Migration0037 and all new server/native work remain undeployed. Next: UNUserNotificationCenter foreground/response delegate plus closed-app receipt and registration/actor/session-bound authorized tap routing (N08/N09), preserving Google URL handling and clearing stale account routes. Then prepare reviewable isolated migration/deployment/signing/credential/readiness steps for the existing required approval and complete physical-iPhone/hosted sandbox acceptance. Do not flip delivery readiness merely because local mocks pass. Rollback distinction: APNS_SENDER_ENABLED controls APNs independently of browser PUSH_ENABLED; registration gate controls native endpoints too. Preserve all earlier inbox/profile/group/chat/discussion/release acceptance gaps and continue updating handovers/worklist/checklist.

Final APNs sender validation: registration-ID payload refinement passed the complete715/715 backend checks across34 files; backend TypeScript passed. Final targeted whitespace check clean. All provider requests in verification used injected transport and ephemeral synthetic keys; no Apple request, device push, remote mutation or deployment occurred. Build evidence remains BuildProject-Log-20261122-161936.txt (Swift/UI unchanged). Next remains registration/actor/session-bound receipt/tap routing, followed by approved hosted and physical-device acceptance; deliveryAvailable is still false.


## Native notification receipt and tap routing — November 22, 2026

Continued under the user's standing instruction to act as senior iOS developer and UI/UX designer, develop the app from the checklist, and keep handover documents current for the next agent.

NativePushAppDelegate now installs UNUserNotificationCenterDelegate before launch finishes, as required by Apple's delegate documentation. Foreground callbacks suppress OS banners/sound; existing visible inbox/summary polling remains responsible for refresh (no immediate foreground refresh claim). Only the default notification-open action queues navigation; dismiss/custom actions perform no mutation. No notification is marked read by the delegate.

New NativePushRouting.swift parses version1 numeric (not Boolean/string), UUID registration, one of22 fixed event kinds and matching game/group UUID destinations, plus optional valid group post UUID. Unknown/malformed payloads use a neutral Inbox/sign-in fallback. APS text, arbitrary URLs, names and extra fields are never used for navigation or displayed by this code. One pending tap is held only in memory; newer taps replace it. No notification payload/token is persisted. AppHeader waits for the active scene and existing Account/Play Together presentation dismissal before consuming the tap into the shared account sheet, avoiding interruption of an open edit. Google URL handling is unchanged.

NativePushOpenedView restores the account before resolving a destination. NativePushCoordinator requires the acknowledged Keychain receipt's registration UUID, actor and session fingerprint, then fresh actor-validated native capability/device membership and possessed-installation current-session review. The API pins the captured session; final generation/active/account/session checks discard interrupted resolutions. Unverifiable/rotated/revoked/stale registrations fall back to the current Inbox or account flow. Background/account changes clear resolved destinations; old queued targets are dropped on an established-account change. Account sign-in after fallback does not replay an old destination. Existing chat/discussion/detail readers still fetch current authorization; receipt validation grants no content access and does not make notification delivery proof of authorization. Only the existing visible chat reader may advance its read cursor.

Validation: BuildProject passed after final source changes (1.525 seconds, BuildProject-Log-20261122-163944.txt). RunCodeSnippet fixtures passed all22 kinds, cross-target denial, malformed versions/missing fields/invalid post UUID/unknown kinds, one-shot queue consumption and neutral fallback. Separate pure fixtures accepted matching receipt and rejected other actor, changed session, rotated registration and corrupt receipt without network or Keychain writes. Simulator device-interaction skill installed the routing UI build on explicit confirmed simulator B0DF137B-1CF1-4D65-B682-3C70FC66192F with normal[] arguments; root Map → Account → Done → Play Together → Courts → Account reopen → Done passed, without overlap/clipping/crash. Evidence: ActionArtifacts/41DEB671-8A53-471F-9B91-2251469AFFFC/DeviceInteractionSynthesize/Verify Routing Navigation-16_34_09_139-screenshot.png and16_34_11_114,16_34_21_282,16_34_35_698 with matching hierarchies. Session closed. Final receipt helper refinement was compiled/snippet-checked after that UI check. No incoming APNs/tap simulation, permission changes, registration, live chat/read writes or Apple request occurred. Backend unchanged; prior715/715 backend result remains the latest backend evidence.

N07/N08/N09 now include partial local delegate/tap navigation implementation; these entries do not close physical receipt, terminated-launch, actual foreground delivery, stale live notification, modal-deferred tap, membership-loss or session-switch acceptance. Universal/associated links remain pending; no Associated Domains, entitlements, capabilities, signing, secrets, deployment or remote migrations changed. deliveryAvailable remains false. Next: add controlled receipt/tap UI acceptance (including cold launch, pending edit dismissal, fallback and account/session changes), then prepare concrete isolated hosted/sandbox migration37, HTTP/2/provider, signing and physical-iPhone rollout artifacts for required approval. Do not enable readiness based on local fixtures. Preserve all prior release gaps and continue updating every handover/checklist.


## Sandbox activation preparation — November 22, 2026

Owner requested use of connected iPhone17 Pro Max, reports app installed and This iPhone status Not requested (this supersedes earlier statement that notifications were enabled). Assistant workspace device discovery still lists simulators only; CoreDevice fallback timed out and xcdevice fallback could not connect services. Do not claim physical installation/permission/receipt was independently verified. Owner is obtaining an APNs key; instructions supplied from Apple's current key-creation documentation. Never request private-key contents in chat.

Added docs/IOS_APNS_SANDBOX_ROLLOUT.md with reviewed environment/database identity, ordered migration/profile/Preview/worker/readiness steps, physical acceptance matrix and independent rollback. New development/wrangler.apns-sandbox.example.json is a dedicated sender template with native flags false, empty tester list and Apple identifiers, browser push false and no private key. Current checked-in entitlements have Sign in with Apple only, no aps-environment; actual installed provisioning remains unverified. No entitlement/signing/project capability or remote configuration was changed.

Replaced permanently hardcoded native deliveryAvailable=false with a default-off operator assertion NATIVE_PUSH_SANDBOX_READY=true plus an exact comma-separated NATIVE_PUSH_ALLOWED_PLAYER_IDS match, still within existing sandbox/Preview/schema/native-session gates. This allows controlled opt-in once hosted sender configuration is actually reviewed; the assertion does not certify device receipt. Pages needs no Apple key. Sender also requires exact native tester-list membership and rechecks it immediately before provider egress; empty/unset lists permit nobody. Existing APNS_SENDER_ENABLED/provider gates remain independent. Configure matching tester lists in Preview and sender; deployments are not atomic. Existing browser tester behavior is unchanged. No flags are activated by these local edits; the installed app still cannot enable until the remote setup is performed.

Validation: full backend719/719 across34 files passed; backend TypeScript passed; git diff --check clean. Four new cases cover default-off/exact-listed readiness, response parity and production denial, empty/other tester denial and tester removal at final egress. One initial fixture expected an unavailable response on main, but existing outer auth gate correctly returns404; assertion corrected, gate preserved. No Apple requests or configured signing keys used (synthetic/injected transport only). Swift/UI unchanged this slice; previous BuildProject and simulator evidence remain applicable, no new device acceptance claim.

Next: owner supplies secure local APNs .p8 path, Key ID and Developer Team ID; identify actual Preview tester player ID and confirm development App ID/profile. Follow IOS_APNS_SANDBOX_ROLLOUT.md for concrete isolated activation review, migration status/backup, hosted provider validation and physical permission/token/delivery/tap acceptance. Do not use existing authentication secrets for APNs, enable production, blindly apply unrelated pending migrations or mark N05–N09 complete. Continue all handover updates under standing senior iOS/UI/UX implementation instructions.


APNs key follow-up (November22): owner says APNs was enabled on the existing Sign in with Apple key, Key ID PL878X442V, Team ID D8Z42UUJXX. Owner explicitly forbids any Preview/production changes and authorizes examining the matching key in Downloads while ignoring other tokens. Located only the matching .p8 via filename search. File contains one complete PKCS8 block plus surrounding text; whole-file import fails, but extracting that single block in memory successfully imports/signs an ES256 JWT locally. No file was rewritten/copied, no key/JWT or surrounding contents printed, no other token files opened, no Apple request or remote/settings/secret change made. This proves local signing only, not Apple key identity, enabled APNs scopes or provider acceptance. Initial OpenSSL command lacked platform support for -check; switched to local jose validation. Preserve existing Apple sign-in configuration. Remote activation remains prohibited under the owner's latest instruction; continue local work or seek a specific authorized alternative before any hosted secret/configuration/deployment action.


November 22 key-path continuation: reconfirmed matching Downloads filename at `/Users/bigdataanalalytica/Downloads/opencourt-AuthKey_PL878X442V.p8`; owner supplied Team D8Z42UUJXX / Key PL878X442V. Updated IOS_APNS_SANDBOX_ROLLOUT.md with the concrete path, prior whole-file-import caveat, safe future in-memory extraction requirement and remaining tester/profile/device prerequisites. No key contents read or copied in this continuation. Preserve the latest recorded prohibition on Preview/production changes; no remote activation is authorized by supplying a path. Physical notification acceptance remains pending.


## Notification tap acceptance continuation — November 22, 2026

Continued the next local N07–N09 acceptance item without activating APNs. BuildProject passed in 1.038 seconds (BuildProject-Log-20261122-173240.txt). RunCodeSnippet checks passed malformed versions (Boolean/string/0/2/1.5), crossed game/group destination rejection, newest-tap replacement with neutral fallback, one-shot consumption, matching receipt and denial for changed actor/session, rotated registration and corrupt registration. Receipt fixtures used synthetic values only, without network or Keychain access. No Swift changes were required by these checks.

Device-interaction skill installed the current build with normal launch arguments on explicit confirmed simulator B0DF137B-1CF1-4D65-B682-3C70FC66192F. Account opened and survived background/foreground without observed layout defects or crash. Synthetic simctl push failed before delivery: CoreSimulatorService connection invalid / NSPOSIXErrorDomain Code61 connection refused (exit1). No notification appeared. This is an injection infrastructure limitation, not evidence that tap routing passed or failed. Cold launch, default-action callback, deferred presentation while editing, actual fallback UI and account/session-switch UI acceptance remain open. Session closed; no account/permission/server/key changes.

Evidence: ActionArtifacts/1762360B-A4C3-4C07-8079-CD1BD191E271/DeviceInteractionSynthesize/Verify Local Push Routing-17_32_28_287 (map),17_32_45_481 (Account),17_33_05_922 (background),17_33_14_422 (restored Account), each with hierarchy.txt/screenshot.png. Build log shares the same artifact root. No physical-device or Apple delivery claim. Next: restore simulator injection connectivity or use an authorized physical/hosted sandbox acceptance path, then complete cold-launch/deferred/fallback/account-switch matrix. Existing prohibition on Preview/production changes and all N05–N09 release gaps remain in force; do not enable readiness from local checks.


## Simulator restart and injection diagnosis — November 22, 2026

Owner restarted Simulator and reiterated keeping checklist/handovers current. Confirmed xcode-select uses /Applications/Xcode.app/Contents/Developer. Normal sandbox simctl still fails CoreSimulator connection with Code61, but the same read outside the command sandbox succeeds and identifies B0DF137B-1CF1-4D65-B682-3C70FC66192F as Booted iPhone18 Pro / iOS27.2. Therefore the earlier connection failure is assistant shell sandbox access, not proof that the simulator service needs another restart.

Device-interaction skill installed/ran the current app normally on the explicit confirmed simulator. Synthetic push outside the shell sandbox reached the simulator but failed exit211, UNErrorDomain code2003: Repository could not save notification; Source is not authorized. This is a separate notification-authorization blocker; no alert/tap was delivered, so cold-launch/deferred/fallback UI acceptance remains pending. Existing latest evidence says permission Not requested. Do not infer permission success from simctl connectivity. No permission, account, signing, server, Apple key, Preview or production changes were made.

Added development/ios-notification-routing.apns as a reusable local synthetic fixture with Simulator Target Bundle us.opencourts.ios, version1, generic alert and synthetic registration/game UUIDs. JSON and UUID validation passed. It contains no real device token, account/session credentials or APNs key. It must fall back safely rather than authorize game access. Next: establish notification authorization on the test simulator through a reviewed local test path, then retry this fixture using simulator-service access outside the command sandbox. Native in-app Enable remains gated by unavailable remote readiness; do not enable Preview or bypass authorization to claim success. Physical/hosted APNs acceptance and all prior N05–N09 gaps remain open.

Retry evidence: ActionArtifacts/1762360B-A4C3-4C07-8079-CD1BD191E271/DeviceInteractionSynthesize/Retry Local Push Routing-17_40_17_206 (background after rejected push) and17_40_26_287 (restored map), each hierarchy.txt/screenshot.png. App ran as PID78239; interaction session closed.


## Physical iPhone target correction — November 22, 2026

Owner explicitly requested notifications on real iPhone17 Pro Max. XcodeListRunDestinations now confirms eligible physical Devices iPhone17 Pro Max on iOS27.0.1 (isSimulator=false); XcodeSwitchRunDestination selected it successfully. Outside shell sandbox, devicectl list devices independently confirms connected physical iPhone17 Pro Max. Supersedes prior physical-discovery-unavailable statements. No device identifier/token is needed in public notification payloads.

Device Interaction cannot inspect this phone: current tool explicitly supports iOS Simulator27.0+ only, and rejects physical selection by name/UDID/current destination. No interaction session opened or installation performed. Therefore phone OS permission, installed entitlements and current APNs registration remain unverified. Source ios-app.entitlements still contains Sign in with Apple only, no aps-environment. Checked-in dedicated sender template remains disabled. No Apple request or real notification was sent. Simulator injection does not target this phone.

Next: review/authorize the isolated sandbox activation in docs/IOS_APNS_SANDBOX_ROLLOUT.md, preserving existing auth secrets and production. Required steps include correct development push capability/profile, reviewed migration0037 prerequisites, dedicated sender-only APNs key configuration, exact Preview tester allowlist/readiness and phone permission/token registration. The request authorizes a phone test send; do not silently treat it as permission for previously forbidden Preview deployment/configuration changes. Resolve that scope before remote activation. After registration, send one controlled generic sandbox notification and separately record Apple acceptance and owner-observed receipt/tap. Continue keeping checklist and both handovers current.


## Authorized physical-phone sandbox activation — November 22, 2026

Owner explicitly answered yes to completing isolated Preview/APNs sandbox setup for real iPhone17 Pro Max while leaving production and existing authentication secrets unchanged. This supersedes the earlier prohibition only for the reviewed isolated sandbox scope; no repeated activation approval is needed within that scope. Keep production and existing auth/provider credentials unchanged.

Added aps-environment=development with Xcode AddEntitlement. BuildProject for selected physical iPhone passed11.918 seconds (BuildProject-Log-20261122-174409.txt). Independently verified signed app aps-environment=development and application identifier D8Z42UUJXX.us.opencourts.ios; embedded profile grants development push, includes connected phone and expires November22,2027. devicectl successfully installed the built app on the real phone and launched us.opencourts.ios. This establishes installation/signing only, not notification permission/token/receipt.

Prepared development/wrangler.apns-sandbox.json with owner Team/Key IDs, all activation flags false, tester list empty and cron empty. No private key in config. Cloudflare whoami in bounded noninteractive mode reports saved OAuth login expired and unable to refresh; ordinary interactive refresh had stalled. Started wrangler login browser flow; awaiting owner approval. No remote database/Preview/worker/secret mutation has occurred. Also requested intended phone Preview profile name/email to resolve exact tester UUID; do not guess among existing players. Existing key contents have not been read/uploaded in this activation continuation. Next: finish Cloudflare login and identify tester, then review exact isolated migration status/backup and deployment artifacts before remote writes, configure dedicated sender-only key and verify hosted sandbox transport, enable exact tester and complete phone consent/registration and one controlled send. Keep N05–N09 partial until actual acceptance.

Activation preflight validation: targeted APNs provider/push/native-auth suites105/105 passed across3 files; backend TypeScript no-emit check passed; scoped whitespace check clean. These are local checks, not delivery evidence. Browser Cloudflare OAuth approval and exact phone tester identity still pending.


Cloudflare login follow-up (November22): owner approved browser flow but reported still authorizing. CLI saved-login expiry remained unchanged; callback port8976 was listening on IPv6 localhost but HTTP probe timed out. Stopped only the identified stuck login process and switched to documented wrangler login --device (no local callback). New device authorization pending owner approval; do not store its temporary code or tokens in documentation. Reference: https://developers.cloudflare.com/workers/wrangler/commands/general/#use-wrangler-login-without-a-local-callback-server . Exact phone Preview tester identity also pending. No remote configuration/database/secret changes or Apple notification sends have occurred; approved sandbox setup remains the active task.


Cloudflare approval verification follow-up (November22): owner reports device authorization done, but CLI session has not completed and bounded CI whoami still reports expired/unrefreshable saved login. No success or remote change claimed. Inspected installed Wrangler implementation: device flow awaits automatic browser opener before polling; pending flow printed browser-open line without subsequent token-poll diagnostics. Retried login --device --browser=false to eliminate that helper; this attempt stalls requesting device authorization before printing a code. Thus browser approval alone has not restored CLI credentials. Next recovery: run Wrangler device login in owner's normal Terminal outside assistant execution environment, then reverify whoami before any remote write. Avoid asking owner to repeatedly approve unverified login flows. Phone push-enabled build remains installed; exact Preview tester identity still needed. All prior sandbox authorization persists.


## Hosted sandbox activation progress — November22,2026

Owner completed login in normal Terminal; bounded CI whoami now verifies Cloudflare OAuth. Explicit CLOUDFLARE_ACCOUNT_ID avoids a stalled automatic memberships lookup. Verified opencourts Preview COURTS_DB is isolated opencourts-dev (cae4849c-3e99-4945-9d70-bef7b48707ce). Secure development backup exported to /private/tmp/opencourts-dev-before-apns-20261122.sql (mode600); do not display/import its credentials or data. Secure pre-change Pages config snapshot at /private/tmp/opencourts-pages-before-apns-20261122.json (mode600), not repository content.

Applied only0037_native_push_registration.sql plus migration ledger entry to isolated development D1; import3 queries succeeded. Re-list confirms0036_members_only_group_games.sql remains pending, deliberately outside push activation. No production DB change. Updated only five Preview nonsecret native variables: registration enabled, sandbox, existing topic, readiness false and empty exact-tester list. Before/after API checks verified production configuration and every preexisting Preview variable unchanged; no auth or Apple private key secret changed/uploaded.

Only active native-session player candidate is sam test; asked owner to confirm this is the phone account before allowlisting. Staged artifact /private/tmp/opencourts-apns-preview-20261122 uses deployed commit metadata22c0e9f plus six reviewed auth/native-provider/push source files, preserving native-provider sign-in and excluding unrelated frontend/group-policy working-tree changes. Added migration files only to staging fixtures (not applied remotely except0037). Staged build:dev passed; native-auth/provider plus baseline web-push tests56/56 passed across5 files. Initial staging tests lacked migration0035 fixture and attempted to import sender files excluded from Pages; corrected fixture inputs/baseline web tests, then passed. Root full-feature targeted APNs/native tests105/105 remain passing. Preview deployment and sender bundle attempts started; success/activation not yet established. Delivery readiness remains false and no phone APNs send occurred. Next: verify staged Preview deployment, configure/validate dedicated sender-only key and hosted sandbox transport, confirm exact tester, then consent/token registration and controlled delivery. Prior release gaps remain open.


## Preview and dedicated sender deployed, delivery still gated — November22,2026

Isolated staged Preview deployment succeeded:4ddd7f6f-7499-4efb-a819-d1c2e1b74607 at https://4ddd7f6f.opencourts.pages.dev with existing feature alias https://feature-play-together.opencourts.pages.dev . The artifact uses base22c0e9f and reviewed native-auth/push overlays, not the whole dirty tree. Staged build and56/56 checks passed. Unauthenticated GET /api/push/native/settings returns401, preserving access denial; no authenticated capability/readiness acceptance yet. Migration0037 applied only to dev;0036 remains pending.

Wrangler worker deploy/dry-run commands stalled, including direct Node entry. Used esbuild directly to bundle functions/push-worker.ts successfully, then documented Cloudflare multipart Workers API to create ONLY opencourts-apns-sandbox. Existing-worker preflight established it did not already exist. Config pins account and development D1, no cron, all native sender/registration flags false and empty tester list; browser sender false. Extracted exactly one PKCS8 block from owner-supplied Downloads file IN MEMORY and verified ES256 signing; stored as new APNS_PRIVATE_KEY secret only on dedicated worker. Original key file unchanged, no copy/key/JWT printed, no existing worker/auth/provider secret modified. API verification confirms secret_text binding and correct development D1/gates. Config is development/wrangler.apns-sandbox.json (no private material).

Attempted hosted signing/Apple sandbox connectivity through a temporary high-entropy guarded fetch handler on dedicated worker only. Received unexpected HTML at temporary workers.dev URL before JSON verification; HTTP status was not captured and must not be invented. Therefore hosted signing/connectivity/provider acceptance is NOT verified. Finally cleanup succeeded: original disabled sender restored with key binding preserved; workers.dev and preview URLs disabled. Temporary handler removed; no cron or device notification send occurred. Need investigate workers.dev route propagation/HTML response with sanitized status before claiming hosted readiness. Actual APNs HTTP/2, key identity/scope and device-token acceptance remain open.

After deployment, direct API comparison reconfirmed production deployment configuration identical to secure before snapshot. Existing Preview variables/auth secrets preserved. Owner confirmation of sole native-session candidate sam test (a291c59c-5497-4d94-b353-2a75e0348b92) remains pending; do not allowlist another account or bypass ownership to finish. Next: confirm phone tester, finish hosted provider preflight, configure matching exact tester lists and native sender gates, publish readiness only after reviewed hosted setup, then owner taps Enable on physical phone and accepts iOS prompt. Verify registration without printing token; send one controlled generic event and record Apple acceptance separately from owner-observed receipt/tap. N05–N09 remain partial and all prior acceptance gaps remain open. Sandbox authorization continues; no repeated approval needed within it.


## Confirmed tester and hosted sandbox enabled — November22,2026

Owner confirmed sam test is the real-phone account. Exact allowlist is a291c59c-5497-4d94-b353-2a75e0348b92 only. Hosted preflight retry initially returned404 HTML (workers.dev route propagation), then200 JSON with signing=true and sandboxHTTPStatus405 from GET https://api.sandbox.push.apple.com/ . This verifies hosted ES256 import/signing and reachability only; it does NOT establish Apple provider authentication, token/topic acceptance, actual device receipt or HTTP/2 compatibility for a notification POST. Temporary guarded fetch removed; original sender restored, workers.dev and preview endpoints disabled, secret binding preserved.

Activated ONLY dedicated opencourts-apns-sandbox: native registration and APNS_SENDER_ENABLED=true, exact tester allowlist, sandbox/topic and owner Team/Key, browser PUSH_ENABLED=false, minute cron. Set Preview exact tester allowlist and NATIVE_PUSH_SANDBOX_READY=true as operator readiness assertion after hosted setup; no receipt claim. Production and unrelated Preview values unchanged by verified API comparison. Redeployed SAME isolated artifact as6b60228a (https://6b60228a.opencourts.pages.dev; existing feature alias). Existing auth secrets untouched.

Token-free development DB query after deployment found NO native registration and no currently unexpired notification events for sam test. Asked owner on phone to navigate Play Together→Inbox→Notification settings→This iPhone, Refresh→Enable and accept iOS prompt, then report registered/error/unavailable. Physical UI automation remains unsupported; do not manufacture consent/token/receipt. Next: verify live registration metadata without exposing endpoint/token, perform one authorized controlled generic sandbox notification (no private content/destination; safe Inbox fallback), record sanitized APNs POST result and owner-observed receipt. If provider fails, return Preview readiness false and correct configuration before retry. Existing N05–N09 and physical/background/terminated/modal/account-switch acceptance gaps remain open.


Physical registration verified (November22): after owner reported Enable done, live token-free dev query confirms ONE current sandbox/us.opencourts.ios native registration357c90de-4c26-4be7-aece-1931e37dcf39 for confirmed sam test, bound to a live iOS session. No endpoint/token read or printed. Owner requested background/lock readiness before one test, because foreground delegate intentionally suppresses banners. Prepared syntax-checked local-only guarded hosted diagnostic script /private/tmp/opencourts-send-phone-test.mjs; no private key/token embedded. It requires exactly one current owned opted-in registration and revalidates actor/session/device/consent immediately before using existing provider client, emits generic activity with no content destination (neutral Inbox fallback), attempts exactly one POST with no ambiguous retry, and restores original sender/disables temporary public endpoint in finally. This diagnostic is not the event queue acceptance test. No notification POST has yet occurred in this registration verification. Next: owner background/lock readiness, send once and record sanitized provider result separately from visible delivery/tap. Keep all release gaps open.


## Accepted physical-phone APNs test and Workers transport fix — November22,2026

Owner confirmed phone closed/backgrounded. First guarded hosted phone diagnostic returned retry/delivery_error without Apple response. Rolled Preview readiness false, redeployed9fafb73e, disabled sender and removed cron; did not automatically repeat an ambiguous real-device request. Synthetic-only hosted probe reproduced TypeError before a provider response. Root cause: functions/lib/apns-provider.ts used redirect:error, unsupported by Cloudflare Workers before network I/O (official Request docs: https://developers.cloudflare.com/workers/runtime-apis/request/ ). Fixed to redirect:manual and explicitly fail/stop batch on3xx without following redirects or deleting registrations. Added five regression cases301/302/303/307/308 and updated transport contract assertion. Targeted APNs/push/native-auth110/110 passed; backend TypeScript and scoped whitespace checks passed. No unrelated source changes.

Rebuilt sender with esbuild. Synthetic hosted probe after fix returned invalid_token/provider_400, transportFailure=null, as expected for all-zero test token; this establishes actual hosted notification POST response handling. One intermediate synthetic probe hit non-JSON route propagation response; readiness probe now requires unique handler marker before POST, not generic404. No additional real-device POST was made during diagnosis.

Then one corrected real-phone diagnostic sent through the SAME hosted provider client, requiring exactly one current sam test registration, active original iOS session/player and explicit push opt-in; immediately revalidated before egress. Result diagnosticHTTPStatus200/status=accepted/code=null means Apple returned200 for physical registration357c90de-4c26-4be7-aece-1931e37dcf39. Payload uses fixed generic You have an OpenCourts update, activity kind, registration binding and no destination/private data, so tap should fall back to Inbox. No raw token/key/JWT/provider exception printed. This is a direct guarded diagnostic, NOT evidence that event fanout/leased queue delivery has passed. Owner-visible receipt and tap requested separately and still pending at this entry.

Temporary diagnostic removed in finally; original corrected sender restored; workers.dev and preview URLs disabled. Verified worker native gates and single tester list; restored minute cron and Preview readiness true, preserving all unrelated Preview values and production configuration (compared with preactivation snapshot). Redeployed reviewed isolated Pages artifact91e70294 (https://91e70294.opencourts.pages.dev, same feature alias). Key remains secret_text on dedicated sender only; no existing auth/provider secrets or production changes. Local config matches active sandbox state. N05–N09 stay partial. Next: record owner-visible background receipt and tap fallback, then controlled real event fanout/queue and authorized destination, terminated-launch/modal/account/session/membership-loss acceptance, accessibility and removal. Keep prior release gaps; APNs200 alone never marks complete.


## Owner-confirmed physical notification receipt — November22,2026

Owner explicitly confirmed receiving the generic You have an OpenCourts update alert on the real iPhone17 Pro Max after reporting the phone closed/backgrounded. Together with the hosted provider status accepted (APNs200), this passes the targeted sandbox physical alert-receipt check for confirmed sam test. It does not establish exact lock-screen versus background presentation independently, tap behavior, terminated launch, normal event fanout/leased queue, authorized entity destinations, account/session switches, membership-loss behavior, removal or full release acceptance. No additional notification was sent after this confirmation.

Next concrete acceptance: tap this generic activity notification and verify neutral Inbox fallback under the current signed-in account; then exercise a controlled existing authorized event through normal fanout/queue and verify its current-authorized destination, followed by terminated launch/modal/account-switch and removal checks. Continue sandbox only for sam test; production and existing authentication secrets remain unchanged. Keep N05–N09 Partial. Existing corrected sender, minute cron and exact tester opt-in remain active; no further configuration changes in this receipt-recording continuation.


## Game and group request routing-test sends — November22,2026

Owner requested specific game-request/group-request notifications to tap. Read-only dev checks identified sam test's future scheduled public Saturday game (a66f4fe0-9f57-4618-865e-80784db88ac5) and owned active Reston Tennis group (78ac937c-03b6-4977-9f68-4d1cc60be07c). No pending request exists for that game; group has an existing pending member. These are explicitly routing-test alerts, not newly submitted membership/game requests. No attendance, membership, requester identity, source inbox or event/queue records created/modified.

Used temporary high-entropy guarded hosted diagnostic with exactly one current native registration and consent/category/session/player checks; freshly rechecked host authority for future scheduled game and active group manager authority immediately before each send. Existing provider client produced normal fixed templates and version1 registered destination payloads: requested→game UUID; group_requested→group UUID. Each received status=accepted/code=null (Apple200). Two distinct event/collapse IDs preserve separate alerts. No token/key/JWT/private text logged. No automatic retry. Finally restored original corrected sender and disabled temporary public endpoints; existing cron/config unchanged.

Owner instructed to tap one at a time: game alert should open Saturday game; group alert should open Reston Tennis. Both specific receipt/tap destinations remain pending owner observation. These sends bypass event fanout/leased queue and do not close that acceptance gate. Current native routing goes to authorized entity detail, not directly to its request-management sheet; request-specific management destination polish is a separate possible follow-up. Existing generic alert physical receipt remains passed. Next: capture owner-reported actual destinations, fallback/errors/modal behavior and fix observed issues; then controlled real source-event/queue acceptance. Keep N05–N09 Partial and all earlier lifecycle/accessibility/removal/release gaps open.


## Physical tap crash diagnosed and callback fix built — November22,2026

Owner reported tapping specific request notification did not open app. Real-device process query found no OpenCourts process. Retrieved ONLY app crash reports ios-app-2026-11-22-180952.ips and181339.ips to /private/tmp/opencourts-tap-180952.ips and181339.ips. Both SIGABRT/NSAssertionHandler failures show UIApplication _performBlockAfterCATransactionCommitSynchronizes→snapshot/state restoration called by synthesized @objc closure in NativePushAppDelegate.userNotificationCenter(_:didReceive:) on non-main threads1/4. This is a verified app crash during notification response completion, not lack of APNs delivery or proof that default-action callback never fired.

Changed only delegate callbacks in ios-app/NativePushRegistration.swift from async imports to explicit completion-handler forms. Parse Sendable payload before hop, then queue default-open tap and invoke completionHandler on MainActor. Dismiss/custom actions still complete exactly once without queueing. Foreground suppression completion also runs on MainActor. Existing receipt/session/access checks, Google URL handling and payload privacy remain intact. File diagnostics clear; physical-target BuildProject passed28.498 seconds (BuildProject-Log-20261122-181555.txt). Installing corrected build; physical tap retest still required and not claimed fixed from compilation. No backend/provider/config changes in this crash-fix slice. Update N08 evidence to crash-reproduced/fix-built until owner retest and process/crash checks pass.


Tap-fix installation/retest (November22): devicectl successfully installed corrected signed build on real iPhone17 Pro Max (same bundle/account, app installation replaced without deleting data). Resent exactly two guarded routing tests requested/game and group_requested/group; both returned Apple accepted. Temporary handler removed and normal sender restored, public endpoints disabled. Asked owner to tap fresh GAME alert first and distinguish Saturday game vs app/Inbox vs still no open. Live physical pass remains pending; do not mark crash resolved from build/install/provider acceptance. Source whitespace clean. Next inspect new crash/process state and owner destination result, then verify second group tap.


## Owner-confirmed notification tap after callback fix — November22,2026

After installation of the explicit MainActor completion-handler delegate fix and fresh accepted game/group alerts, owner replied it worked to the instruction to tap the new game-request alert first. Record physical notification-tap success/no reported repeat crash for that game test. Owner did not separately name the visible screen, so do not expand this into independently confirmed Saturday-game detail, request-management-sheet or universal-link acceptance. Generic alert physical receipt was already confirmed. Group-request tap remains a separate next check: ask owner to tap group alert and verify Reston Tennis. No additional notification or remote mutation performed in this confirmation continuation. Normal event fanout/leased-queue, terminated launch distinction, deferred modal, account/session/membership-loss, accessibility and removal gates remain open; N05–N09 stay Partial.


## Owner-confirmed group-request destination — November22,2026

Owner explicitly confirmed that tapping the group-request test notification took them to Reston Tennis. This passes the targeted physical group-request notification→expected group detail check on real iPhone17 Pro Max after the MainActor completion fix. Together with prior generic receipt and game-tap worked confirmation, these are diagnostic tap successes, not a full event-fanout/leased-queue or release pass. Game exact displayed title/request-management sheet was not separately confirmed. No further send or remote configuration changes in this confirmation continuation.

Next concrete work: controlled real source-event→fanout→leased APNs queue→physical notification→fresh authorized destination acceptance; then repeat from terminated app and while editing, and verify account/session/membership-loss and removal. Group source/request-management navigation, stale notification fallback, accessibility and all other prior release gaps remain tracked. N05–N09 remain Partial. Existing isolated sandbox sender and sam test-only opt-in remain active; production/authentication secrets unchanged.


## Real group-request queue accepted; owner reports no visible alert — November22,2026

Owner submitted Preview request then reported no phone notification. Read-only dev evidence identifies actual new Reston Tennis group_requested event c17ad7226ad6662a49b80a1465cc3cd1 from source group_notifications/904b4ede7b9f30f5f5551f8e70eaafea at2026-11-22T23:23:00Z. Real fanout produced web and APNs deliveries. APNs434a98494aec3363c84333b488e582bb is sent, attempts1, last_error null, sent_at2026-11-22T23:23:49Z (18:23:49 Eastern). This is normal event→fanout→leased queue→Apple acceptance, distinct from earlier direct diagnostics. It is NOT proof of physical display; owner explicitly says none observed.

Verified delivery targets the same known phone registration357c90de-4c26-4be7-aece-1931e37dcf39, sandbox/us.opencourts.ios, active unrevoked/unexpired iOS session and opted-in Games/Groups preferences. Source read_at remains null. No game request exists for Saturday game in the checked result. App process is currently running; process existence does not establish foreground state at send time. Current delegate deliberately suppresses all foreground OS banners. Asked whether OpenCourts was open versus phone locked/other app when request submitted; awaiting answer, do not assume cause from running process alone. No duplicate notification, queue retry/reset, read mutation, permission or configuration changes performed during diagnosis.

Next: resolve phone foreground/background state. If foreground, distinguish expected suppression from missing transport; repeat a controlled background source-event check or design explicit safe foreground presentation per owner preference. If background/locked, inspect Notification Center/Focus/notification permission and capture device-side delivery evidence without claiming receipt from APNs200. Preserve event/lease/access rules and all existing release gaps.


Renewed real request (November22): owner confirmed prior missing alert occurred with OpenCourts foreground, consistent with deliberate foreground suppression. Owner then withdrew and requested again. Read-only queue check confirms fresh group_requested event253fd85022115e5260fcc4ec3c3e0945/source86cbc51595e1444ad18f31b74b148f1c created23:25:28Z; APNs delivery sent on first attempt with no error at23:25:49Z (18:25:49 Eastern). A distinct event was created, not replay of old alert. Renewed physical display/tap and phone background state remain to be confirmed by owner; no duplicate diagnostic send or remote mutation by assistant. Web channel is pending at this snapshot; browser sender behavior outside this native test is not claimed passed. Next record owner receipt/tap for renewed normal queue event. No foreground banner policy changes requested/applied.


## Owner-confirmed real group-request queue receipt — November22,2026

Owner replied It worked after withdrawal/re-request and verification of fresh group_requested event253fd85022115e5260fcc4ec3c3e0945 and first-attempt APNs acceptance23:25:49Z. Record targeted real Preview group request→event fanout→leased APNs queue→owner-confirmed physical receipt pass for sam test on iPhone17 Pro Max. Prior diagnostic group-request tap was separately confirmed to open Reston Tennis; this final reply does not independently specify renewed alert tap destination or exact lock-screen state, so preserve that distinction. No new assistant send/mutation in this confirmation.

Prior missing visible alert with app open was owner-confirmed foreground suppression, not missing server queue event. Current foreground policy remains no OS banners. Next: normal GAME request queue/receipt/tap acceptance, then terminated launch, modal defer, account/session/membership revocation, opt-out/removal and accessibility checks. Group-request targeted pass does not close full N05–N09 or release acceptance. Isolated sam test sandbox remains enabled; production and existing auth secrets unchanged.


## Native membership decision compatibility deployed — November22,2026

Owner could not accept/reject membership request after real group alert. Identified exact contract mismatch: NativeGroupRequestsView disables decisions when player.updatedAt is absent, while intentionally isolated push-only Preview artifact retained baseline groups.ts without timestamp projection/stale-decision guard. Earlier source implementation existed locally but was excluded from that deployment; disabled controls were safety behavior, not evidence that role authorization should be bypassed.

Added ONLY current functions/lib/groups.ts to isolated staging overlay manifest: request response updatedAt, atomic requestUpdatedAt guard and Organizer request-review/approve/reject authority (no metadata/archive/role powers). No new app source changes/reinstall and no membership decision made on owner's behalf. Migration0036 remains pending; no new database migration applied. Fixture0036 copied into staging for existing local tests only. Selected staged group contracts18/18 passed (182 unrelated cases skipped), covering Owner/Co-owner/Organizer/legacy Admin decisions, CSRF, role/session/archive denial, disabled applicant, withdrawn/replaced timestamps and atomic mid-decision race; staged backend TypeScript passed. No full200-test pass claimed. Existing prior local suites/build evidence retained.

Deployed isolated feature Preview48a4ea06 (https://48a4ea06.opencourts.pages.dev, existing feature alias) with unchanged frontend and existing native auth/push overlays; no production deploy/config or existing secret changes. Owner should open Reston Tennis→Membership & member details→Membership requests→Refresh requests, then use Approve or Reject and confirm. Live UI enabled-control and actual owner-chosen decision acceptance remain pending; do not claim completion solely from deployment. Request notification currently opens group detail, requiring navigation to request list. Next: owner refresh and confirmed decision, verify resulting state/outcome notification using normal APIs; retain race/lifecycle/account/accessibility/release gaps and all N05–N09 partial status.

### Game-detail stability verification — November 22, 2026

Changed `ios-app/ContentView.swift`, `ios-app/PlayTogetherView.swift`, `ios-app/NativeGameParticipation.swift` and `ios-app/NativeCommunityLists.swift`. Root presentation state is owned outside toolbar content; My Games/My Groups navigation rows remain while covered and are cleared on account/scene changes. All game participation dialogs now present from the game-detail List; host tools share one selected item with immutable game/version, and destructive alerts are centered with descriptive action labels. Guarded server mutations are unchanged.

Final simulator build `BuildProject-Log-20261122-191921.txt` passed. Explicit simulator B0DF137B-1CF1-4D65-B682-3C70FC66192F session closed. Evidence in ActionArtifacts/1762360B-A4C3-4C07-8079-CD1BD191E271/DeviceInteractionSynthesize, `Verify Host Action Presenter` timestamps: Edit19_15_08_273, Invite19_18_21_978, Schedule19_18_56_847, centered cancellation alert19_20_28_922, playing-place sheet19_20_55_322, Account19_21_33_021. Edit/Invite/Schedule passed before final alert-placement-only revision; final build verified cancellation/leave, Courts/reopen and Account. No server writes were performed. Physical iPhone 17 Pro Max BuildProject passed64.756 seconds (`BuildProject-Log-20261122-192251.txt`), and devicectl successfully installed the updated `us.opencourts.ios` app. Owner physical retest remains required. Do not resume feature work or mark broader stability/release acceptance complete from these targeted passes.

## Historical agent continuation — November 22, 2026

I read the implementation worklist and this handover through the latest entries. The immediate next action is the owner’s physical iPhone 17 Pro Max retest of the installed game-detail stability build. Repeat Edit/Cancel, Invite/Done, Schedule/Done, centered Cancel Game alert and safe cancel, Stop Playing/Keep my place, Courts→Map→reopen Play Together, and Account. The final simulator build passed and the physical-target build was installed, but physical UI acceptance is still outstanding. Do not resume feature work or mark the broader stability/release audit complete before this retest.

After that gate, continue the open notification acceptance: record the real queued GAME request receipt/tap destination; test terminated launch, presentation while editing, account/session/membership loss, opt-out/removal, and accessibility. The deployed membership-decision compatibility also needs the owner to refresh requests and report their chosen approve/reject outcome. Keep N05–N09 Partial until all acceptance gates pass.

Then return to the ordered worklist: account and reliable identity (batch 1) is the first product backlog batch. Work its next concrete unverified checklist item and add evidence here and in the worklist. Continue using only the authorized isolated Preview/sam test scope; do not alter production or existing authentication secrets. No code or remote configuration changes were made during this handoff-reading continuation.

## Follow-up continuation attempt — November 22, 2026

Owner asked to resume development before advancing beyond the current issue. I attempted Xcode Device Interaction on the physical iPhone 17 Pro Max; the workspace rejected it and offered simulator destinations only. The device-interaction workflow requires delegated operation for simulator UI events, and delegation is unavailable in this session. No physical stability retest occurred, and no app code, server, or remote configuration was changed. Do not treat this as acceptance evidence.

Next action remains the physical game-detail retest of the installed build. After that, resume account/reliable-identity work: A02/A03 require real Google/Apple account-association acceptance, and A06 explicit provider linking is the next clearly unimplemented account feature. Preserve the rule against merging by email/name and the isolated Preview/production safeguards.

## Community scroll content clear of floating dock — November 22, 2026

Owner reported that Feed copy such as “Games do not reserve courts” and similar content in other views could not be fully brought above the floating tab button. The scroll stopped with the end of content under the dock. The custom dock is inset outside nested TabView/NavigationStack content; SwiftUI’s inherited safe-area inset was not consistently creating a scrollable end gap in these nested lists. Other screens already compensated with the measured `communityDockHeight` scroll-content margin.

Applied the same `.contentMargins(.bottom, communityDockHeight, for: .scrollContent)` to the Play Together Feed/Find Games list and the My Games, My Groups and Players lists. Added the existing environment value to those roots. This should let the final row scroll fully above the fixed dock. No backend/API changes. Xcode build passed in 5.085 seconds; log: `ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-210627.txt`. Visual scrolling acceptance is still required on device/simulator: confirm the Feed disclaimer and bottom rows clear the dock in Feed, Find Games, My Games, My Groups and Players, then check a smaller phone and larger text. This targeted fix does not close the separate game-detail physical-device retest gate.

## Phone map screen layout refinement — November 22, 2026

Owner shared an iPhone 18 Pro screenshot showing a relatively small map, detached count/location and filter controls, and visible blank space above and below. Updated `ios-app/ContentView.swift` so phone map mode receives the available app height directly rather than scrolling a fixed 520-point map card. The map expands to the area above bottom navigation. Court count and location now share a floating material card on the map with Refresh and Filters controls; the legend is positioned below the card. Rounded map edges remain. Court-list mode and expanded Duo map sizing are unchanged. Since map mode no longer relies on an outer ScrollView, a direct Refresh action preserves refresh access.

BuildProject passed in 4.226 seconds; log `ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-211218.txt`. No device screenshot or interaction was run for this change. Next verify visually on iPhone 18 Pro and a smaller phone: usable map height above the dock, spacing/card/legend hierarchy, filter and refresh hit targets, selected-court preview clearance, light/dark, and larger text. Check that the overlay does not obscure too much of the court map and tune from that evidence.

## Labeled Courts / Play Together navigation — November 22, 2026

Responded to the owner’s concern that the people-only control beside the profile photo was confusing. On the Courts map header, Play Together is now a text-labeled green capsule action, and the account photo is an independent button with its own accessibility label. On Play Together, a labeled Courts/map action returns to Courts from the leading toolbar position; Inbox and Account are distinct trailing actions. Implementation is in `ios-app/ContentView.swift` and `ios-app/PlayTogetherView.swift`. BuildProject passed (4.744 seconds), log `ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-211816.txt`. UI visual acceptance remains open: inspect toolbar fit, title balance and tap targets on iPhone 18 Pro and a smaller phone, including larger text. This change does not satisfy the outstanding physical game-detail stability retest. Continue from the existing gates and backlog; do not infer visual acceptance from compilation.

### Toolbar appearance correction — November 22, 2026

The owner’s iPhone 18 Pro screenshot showed Play Together rendered icon-only with a dark green selected-looking fill inside the shared toolbar glass. The `Label` default was being adapted to icon-only by the toolbar context, and the custom Brand.actionFill was too visually heavy for this navigation control. Explicitly applied `.labelStyle(.titleAndIcon)` to both Play Together and Courts, and styled them with `Brand.accent` without a custom dark capsule fill. BuildProject passed (5.157 seconds), log `ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-212147.txt`. Check the refreshed build on iPhone 18 Pro: labels visible, accent consistent with Feed toolbar, account photo remains separately tappable. Visual acceptance is still pending.

### Explicit text labels for area switching — November 22, 2026

Owner asked that navigation buttons be clearly labeled. Replaced toolbar `Label` views with custom HStacks containing an SF Symbol and visible Text for “Play Together” (Courts) and “Courts” (Play Together), avoiding toolbar label-style collapse. Retained green accent styling and a separate account-photo button. BuildProject passed in 5.333 seconds; log `ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-214817.txt`. Next verify on iPhone 18 Pro and a smaller device that labels stay visible and fit beside the title, Inbox and profile; no screenshot was captured for this revision. Keep the single existing bottom bar per area; do not introduce a second persistent button row.

### Courts toolbar notification access — November 22, 2026

Owner asked for the notification bell on Courts. Added the signed-in-only Inbox link to the Courts top trailing toolbar group beside Account. The labeled Play Together switch is leading, so both areas now use leading destination switch + trailing Inbox/Account controls. `NativeNotificationSummary` is shared from ContentView with PlayTogetherView; Courts refreshes it on active account/screen state and every 30 seconds, while the existing Play Together refresh loop takes over when shown. Summary clears on inactive scene/sign-out, and the inbox continues to load current notification data on open. BuildProject passed in 7.397 seconds; log `ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-215715.txt`. Verify on-device that the bell appears when signed in, badge updates, tapping opens Inbox, and header fits on iPhone 18 Pro and smaller phones. No device interaction was run for this change.

## Inbox layout refinement — November 22, 2026

Owner shared iPhone screenshots showing excessive space before the first notification and the Play Together floating tab bar overlaying later notification cards. In `ios-app/NativeNotifications.swift`, condensed the settings/filter and unread/bulk-read controls into two horizontal rows while retaining the explanatory note, filter choices, confirmation, and accessible full action label. In `ios-app/PlayTogetherView.swift`, Play Together Inbox now opens as a full-screen presentation with a clear Done action; this covers the persistent community dock and retains navigation from notification rows into settings/game/group/chat destinations. Courts Inbox remains on its existing navigation route.

Validation: Xcode BuildProject passed in 4.535 seconds; log `ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-220508.txt`. Device screenshot acceptance remains pending. No notification read actions, account changes, or server writes were performed. Review the Inbox on iPhone 18 Pro and a smaller phone, including notification-detail navigation, compact/large text and bottom-most card scrolling; confirm that no dock overlays content and the first notification appears sooner. N01 remains Partial until device, accessibility, lifecycle and acknowledged/uncertain mutation acceptance pass.

Next action is still the pending physical iPhone 17 Pro Max game-detail stability retest documented above; the Inbox layout update does not clear that gate. After it is recorded, continue the ordered worklist from Batch 1, selecting the next unverified account/reliable-identity item. Maintain existing Preview-only test-account and production protections.

### Inbox card hierarchy second polish — November 22, 2026

Following the first spacing fix, the owner asked to reduce one-field-per-line notification cards and further organize the controls. In `ios-app/NativeNotifications.swift`, unread status is now a compact dot alongside sender and timestamp; message and game/group title use a tighter text hierarchy; destination and individual read actions share one action row. The top controls now use two compact list rows: Settings + filter, then unread count + bulk-read action with a short explanation. Retained the full accessibility label, 44-point action-row height, read confirmation, and the distinction that chats clear through viewing in Chat.

Xcode BuildProject passed in 4.381 seconds; log `ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-221035.txt`. No backend calls beyond build or notification actions were made. Review on iPhone 18 Pro and a smaller phone for long sender/title wrapping, large Dynamic Type, VoiceOver order, date readability, both action targets, scrolling to the final card, and the Done control on pushed destinations. This is source/build validation only; visual acceptance remains pending.

### Notification card spacing follow-up — November 22, 2026

Owner’s latest iPhone 18 Pro screenshot showed too much vertical space around the divider between notification content and its actions. Cause: SwiftUI rendered the notification content and action controls as separate List rows, each with system row insets. Each notification is now a single List row/card containing the compact content header, a controlled Divider, and its action row with 8-point stack spacing. This removes the extra List-row gaps while retaining the 44-point action target. Changed `ios-app/NativeNotifications.swift` only.

Xcode BuildProject passed in 4.574 seconds; log `ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-221344.txt`. The iPhone screenshot demonstrates the issue in the previous build; the new layout has not yet been visually retested. Recheck card top/bottom padding, divider spacing, long text and bottom scrolling on iPhone 18 Pro and a smaller phone. No notification read actions or server mutations were performed. N01 remains Partial pending the Inbox visual/accessibility/lifecycle acceptance already listed above.

## Group discussion and composer spacing refinement — November 22, 2026

Owner shared iPhone 18 Pro screenshots of the group Discussions list and New discussion composer. The list had a tall group/access explanation card and a large separate compose button. Removed the repeated membership explanation (the server still enforces approved active membership), kept only the group name, and moved New discussion to an accessible plus action in the navigation bar beside Refresh. In `NativeDiscussionComposer.swift`, removed the visible “Posting to” heading while retaining the group name; kept the title counter inline with the title field, preserved the blank-title hint for VoiceOver, reduced the body field’s initial/max line range from 4…10 to 3…7, shortened the privacy footer, and set compact Form section spacing. Existing field limits, validation, access recheck, immutable submission retry and close/discard behavior are unchanged.

Changed `ios-app/NativeGroupDiscussions.swift` and `ios-app/NativeDiscussionComposer.swift`. Xcode BuildProject passed in 4.412 seconds; log `ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-221745.txt`. No discussion was created or edited. Visual/device acceptance remains pending: verify the group title and plus/refresh toolbar fit, the first post moves up, and title/body fields, counters, helper copy, scrolling, keyboard, Dynamic Type and VoiceOver remain clear on iPhone 18 Pro and a smaller phone. T01–T05 remain Partial pending their existing live and device acceptance gates.

### Discussion header and composer action refinement — November 22, 2026

Owner’s follow-up iPhone screenshots showed excess vertical gaps from the Group header to group name/post, and from the New discussion header to its group context and fields. The group name now replaces the generic “Group” navigation title in the discussion list; removed its separate list card so the first post moves up. In the new-post composer, removed the bottom “Post discussion” card and placed a concise “Post” action in the top-right toolbar; the group name remains the only context row. Reduced the Form top scroll margin to zero and kept compact section spacing. The title count stays inline, and the body editor now starts at six lines and grows to twelve, giving writing more room while using space that was previously dead. The Post toolbar action preserves the same validation/disabled state and exact existing submission callback. Reply/edit forms retain their existing in-form actions.

Changed `ios-app/NativeGroupDiscussions.swift` and `ios-app/NativeDiscussionComposer.swift`. Xcode BuildProject passed in 4.598 seconds; log `ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-222644.txt`. No post was submitted or edited. Visual acceptance remains pending: check group name/title hierarchy, plus/refresh fit, Post/Close separation, editor keyboard and scroll at six/twelve lines, title/body validation, Dynamic Type, VoiceOver and small-phone layout. T01–T05 remain Partial until prior live/device acceptance gates pass.

## Group details layout refinement — November 22, 2026

Owner’s iPhone 18 Pro screenshots showed group detail content split across many padded List rows, leaving large gaps between the cover, name, location, visibility, membership/role, member tools and skill; lower content was also behind the persistent dock. In `ios-app/NativeCommunityLists.swift`, the loaded group name now becomes the inline navigation title. Consolidated the cover/location/public description and visibility/membership/role into a single compact summary card, with status/role shown as small green metadata chips. Consolidated member tools and member-only description/skill into one card with controlled 48-point action rows and dividers. Reduced List section spacing while keeping the measured dock scroll margin, role/permission gates, action destinations, descriptions and destructive archive/leave confirmation flows intact.

Xcode BuildProject passed in 4.292 seconds; log `ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-223250.txt`. No group data changed and no archive/leave action was performed. Visual acceptance remains pending: verify summary hierarchy, chip wrapping, nested action-link touch behavior, dock clearance, dynamic text and small-device layout in both public and private membership states. R01/R02/R04/R05/R06/R08/R09 implementation status is unchanged; their live authorization and device acceptance gates remain open.

## Discussion thread compact layout — November 22, 2026

Owner shared two iPhone 18 Pro screenshots of a discussion detail where Like and Follow controls, notification guidance, Replies, management, and Write a reply were split into widely spaced List rows; the floating Play Together dock overlapped the reply action. Updated `ios-app/NativeGroupDiscussions.swift` to compose the post content/reactions/menu/locked state into a single controlled stack, group each reply’s content and actions, and place lock/reply actions together. Updated `ios-app/NativeDiscussionReactions.swift` so Like and Follow share a compact action row, with shortened preference guidance. Added 24 points to the measured dock scroll-content margin so the final action can scroll clear of the dock. Permission checks, menus, mutation flows, and 44-point action targets remain intact.

Xcode BuildProject passed in 4.823 seconds; log `ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-223550.txt`. No like/follow, lock, edit, delete, reply, or other server mutation was performed. Visual acceptance is pending: inspect top and bottom of thread on iPhone 18 Pro and a smaller phone, empty and populated replies, locked and manageable states, long text, large Dynamic Type, VoiceOver, action target sizes, and that Write a reply remains fully scrollable above the dock. T01–T05 remain Partial until existing live/device acceptance gates pass.

## Group details row interaction correction — November 22, 2026

Owner reported that tapping Membership requests or other tools opened Edit group, and asked to keep the group name and status labels on one line. The action links and Edit button had been nested inside one custom VStack/List row with manually drawn separators. Reworked the Member details Section so each action is a direct List row with its own native NavigationLink/Button hit target and system separators. This should prevent the custom cell from sharing tap routing across destinations; verify each row independently on device before considering it resolved. The group summary now includes the group name alongside compact visibility/membership/role chips in a `ViewThatFits` layout, with a stacked fallback when the available width is too small. Changed `ios-app/NativeCommunityLists.swift`.

Xcode BuildProject passed in 4.495 seconds; log `ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-223939.txt`. No group action or server mutation was performed. On-device acceptance remains required: tap Upcoming group games, Group members, Membership requests, Group invitations, Manage cover photo, Edit group, and Create group game separately; confirm each opens its own expected screen/sheet and Back returns to Group details. Also verify single-line summary on iPhone 18 Pro and wrap fallback on a narrow phone / larger text. Group details parity remains Partial until this is confirmed.

## Discussion detail hierarchy follow-up — November 22, 2026

Owner’s latest screenshot asked for Reply directly beneath the post and before Like, the overflow menu beside the author, and less space between the post/replies/lock controls. In `ios-app/NativeGroupDiscussions.swift`, moved Write a reply into the post card between body and reactions; it opens the existing composer sheet. `NativeDiscussionRow` accepts an optional trailing action so the post’s ellipsis sits on the author line. In `ios-app/NativeDiscussionEditor.swift`, the existing menu now includes Lock/Unlock for authorized managers, removing the separate lock card. Applied compact List section spacing on the thread. Existing editor revalidation, permission guards, confirmations, 44-point reply target and mutation behavior remain.

Xcode BuildProject passed in 4.589 seconds; log `ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-224257.txt`. No reply, like, follow or lock action was invoked. Visual acceptance remains pending: check row spacing and author-menu fit, tap Write a reply and confirm the composer opens for this post, verify manager Lock/Unlock appears only for authorized managers and confirmation still works, and inspect populated/empty replies plus dock clearance at normal/large text on iPhone 18 Pro and a smaller phone. T01–T05 remain Partial.

## Feed spacing refinement — November 22, 2026

Owner’s latest iPhone 18 Pro screenshot showed the Your groups card using a separate full-width row for Find groups, tall group tiles, and the court-reservation note in its own large card. In `ios-app/PlayTogetherView.swift`, moved Find into the Your groups header beside See all, removed the redundant bottom action row, reduced group tile height/padding, and removed separators and excess row insets inside the group section. Moved “Games do not reserve courts.” into the Upcoming games heading as a compact secondary line and removed its standalone section/card. Game cards, filter choices, group destinations, and navigation actions remain unchanged.

Xcode BuildProject passed in 4.976 seconds; log `ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-224508.txt`. No group/game action or server mutation was performed. Visual acceptance remains pending on iPhone 18 Pro and a smaller device: check header action fit, long group names/location, horizontal tile scrolling/taps, segmented filter and game-card touch targets, empty/loading/error states, and dock clearance at large text. Feed parity remains Partial.

### Feed group header chevron cleanup — November 22, 2026

Owner’s screenshot showed two right chevrons after “See all” in the Your groups header: an explicit chevron in the label and the native NavigationLink disclosure indicator. Removed the custom chevron and retained the native link indicator, leaving one clear “See all” destination. The Find action and all navigation destinations are unchanged. Changed `ios-app/PlayTogetherView.swift`. Xcode BuildProject passed in 4.747 seconds; log `ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-230457.txt`. Confirm header spacing and the remaining disclosure indicator on-device; no server mutation or test run.

### Remove duplicate Feed group search action — November 22, 2026

Owner confirmed the Groups tab already provides a dedicated Find groups search, making the Feed’s additional Find action redundant. Removed Find from the Feed’s Your groups header; See all still opens My Groups, and group tiles remain direct shortcuts. Group search behavior is unchanged. The owner also shared the Groups screen and noted it needs a separate organization pass; no Groups layout changes were included here. Changed `ios-app/PlayTogetherView.swift`. Xcode BuildProject passed in 4.843 seconds; log `ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-230645.txt`. Device visual acceptance pending; no server mutation or tests.

### Groups, My Games and Players density pass — November 22, 2026

In response to screenshots, reorganized the Groups tab’s top controls into one compact Discover groups area: one search field with a Search button, plus side-by-side My Groups and Invitations shortcuts. Destinations and API query behavior are unchanged. Group results now place the group name and privacy badge on one line, with location and membership-approval information together below; optional descriptions are limited to two lines. In My Games, removed extra section spacing between the status filter chips and each game card and tightened the filter row’s vertical inset; waitlist controls remain grouped with their game. In Players, reduced row spacing and list insets while keeping the existing 44-point avatar/action targets and same profile, invite, block and report behavior. Changed `ios-app/PlayTogetherView.swift` and `ios-app/NativeCommunityLists.swift`. Xcode BuildProject passed in 4.728 seconds; log `ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-231228.txt`. Visual/device tap acceptance is pending, including small-screen and Dynamic Type checks. No server mutations or tests.

### Inbox mark-all confirmation and dismissal — November 22, 2026

Owner reported that the mark-all confirmation obscured the top of Inbox and that Inbox lacked a visible way back. Replaced the long confirmation dialog with a standard alert and shortened its explanation while preserving the same pending-ID snapshot, exclusions (chat and newly arriving updates), and mark-read handler. Added an explicit Back control inside the Play Together Inbox NavigationStack; it dismisses the full-screen Inbox and returns to the prior Play Together tab. Other Inbox entry paths retain their existing NavigationLink back behavior or push-notification Done control. Changed `ios-app/NativeNotifications.swift` and `ios-app/PlayTogetherView.swift`. Xcode BuildProject passed in 4.489 seconds; log `ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-231538.txt`. Confirm alert placement, exclusion text, Back behavior and marking read on-device; no notification mutation was triggered during implementation and no tests were run.

### Inbox header-to-content spacing — November 22, 2026

Owner’s follow-up screenshot showed excessive space between the Inbox navigation bar and the first settings/filter card. Set the Inbox List scroll content’s top margin to zero; row/section structure and notification actions are unchanged. Changed `ios-app/NativeNotifications.swift`. Xcode BuildProject passed in 4.768 seconds; log `ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-231718.txt`. Confirm header clearance and card spacing on-device; no tests or server mutations.

### Player discovery action and profile — November 22, 2026

Owner noted the mail icon was unclear and requested that tapping a player open a profile with their full bio. Replaced the icon-only invitation button with a labeled Invite pill. Made the player identity/details region a NavigationLink to a compact profile screen showing display name, shared general location, skill when present, and the full bio with wrapping; the discovery row keeps a one-line bio preview. The screen uses fields already returned by the authorized, signed-in `/players` discovery search; no new endpoint or profile visibility rule was added. Invite, block and report controls remain separate siblings so their taps do not trigger profile navigation. Changed `ios-app/NativeCommunityLists.swift`. Xcode BuildProject passed in 5.679 seconds; log `ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-232118.txt`. Verify profile row taps, long bio wrapping, Invite behavior and independent safety menu on-device; no backend changes or tests.

### My Games navigation title fit — November 22, 2026

Owner screenshot showed the centered My Games title truncated by the Courts leading control and trailing Inbox, account, and game-invitation actions. Added a principal title view with single-line scaling/tightening so “My Games” can fit in the remaining toolbar space while preserving all actions and destinations. Changed `ios-app/NativeCommunityLists.swift`. Xcode BuildProject passed in 4.773 seconds; log `ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-232246.txt`. Confirm full title legibility on iPhone 18 Pro, smaller phones and larger text; no tests or backend changes.

### Player row arrows and community title fit — November 22, 2026

Owner screenshot showed the Players list crowded by redundant disclosure chevrons and the labeled Invite action. Replaced the profile NavigationLink row with a plain profile Button and an explicit navigation destination, removing both the custom and native chevrons while preserving profile access and independent Invite/block/report actions. Changed Invite to a text-only pill to give profile details more width. Added a principal title view for Find Games and allowed both it and My Games to tighten/scale farther on one line, addressing truncation in the top bar without removing toolbar actions. Changed `ios-app/NativeCommunityLists.swift` and `ios-app/PlayTogetherView.swift`. Xcode BuildProject passed in 4.919 seconds; log `ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-232624.txt`. On-device visual/tap acceptance remains open: confirm title legibility, tap profile/body, Invite, and overflow independently, and check small widths/larger text. No tests or backend mutations.

### Groups shortcut arrow cleanup — November 22, 2026

Owner noted that disclosure arrows made the My Groups and Invitations shortcuts look crowded. Replaced the two NavigationLinks with sibling buttons and explicit navigation destinations, preserving the same destinations and full-row label hit targets while removing disclosure indicators. Changed `ios-app/PlayTogetherView.swift`. Xcode BuildProject passed in 4.695 seconds; log `ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-232728.txt`. Confirm the two shortcuts navigate correctly and display without arrows on-device; no tests or backend mutations.

### Groups discovery panel style correction — November 22, 2026

Owner reported that the filled shortcut capsules and prominent Search button did not match the rest of the app. Replaced the large filled controls with a compact bordered search field with an integrated magnifying-glass action; My Groups and Invitations are now plain green icon/text buttons separated by subtle dividers. Search submit and shortcut destinations are unchanged. Changed `ios-app/PlayTogetherView.swift`. Xcode BuildProject passed in 4.741 seconds; log `ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-233000.txt`. Device visual/touch acceptance remains pending; no tests or backend mutations.

### Group details row density — November 22, 2026

Owner screenshot showed excess vertical padding in each Member details category/action. Reduced action and metadata rows to 44-point minimum height, removed their extra vertical List insets, and removed the Create group game row's extra vertical padding. Existing independent native row destinations and actions remain; tap targets retain the 44-point minimum. Changed `ios-app/NativeCommunityLists.swift`. Xcode BuildProject passed in 4.833 seconds; log `ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-233257.txt`. Confirm density and comfortable taps on-device, including large text; no tests or backend mutations.

### Group result category alignment — November 22, 2026

Owner noted the Private/Public category chip sat too far from the group name. The result row now keeps the name and category chip adjacent on one line, with the disclosure affordance at the trailing edge; long group names can scale down to preserve the label. Changed `ios-app/PlayTogetherView.swift`. Xcode BuildProject passed in 4.794 seconds; log `ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-233354.txt`. Check long names and badge placement on-device; no tests or backend mutations.

### Public group detail hierarchy and scroll clearance — November 22, 2026

Owner reported that the public group detail did not feel integrated with the app and that the final text could not be reached above the floating navigation bar. Consolidated the cover, group name/visibility, location, description, membership details, Share group action and access guidance into one compact native card with fine dividers; changed the inline navigation title to the loaded group name and reduced the top content inset. Reserved the floating dock height at the bottom for group details as well as game details, so final copy remains scrollable above it. Changed `ios-app/PlayTogetherView.swift`. Xcode BuildProject passed in 8.962 seconds; log `ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-233733.txt`. Confirm card hierarchy, dock clearance/scrolling and membership/share routes on-device; no tests or backend mutations.

Follow-up routing refinement: owner reported that Membership & member details appeared to open the Share action. Kept the information summary in its own row and moved Membership and Share into separate direct List rows, each with an independent native action target. The subsequent owner screenshot showed the Group members screen, confirming the intended destination. Also compacted that screen’s member search into a bordered field with trailing search icon and reduced member rows to 44-point minimum height with zero vertical insets. Changed `ios-app/PlayTogetherView.swift` and `ios-app/NativeGroupMembers.swift`. Xcode BuildProject passed in 4.439 seconds; log `ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-234134.txt`. Verify row spacing/search operation on-device; no tests or backend mutations.

### My Games toolbar cleanup — November 22, 2026

Owner asked to remove the game-invitation shortcut immediately before the profile avatar on My Games. The first pass hid the shared Inbox bell instead of the separate game-invitations envelope; this correction removes the envelope and restores the bell. Also grouped leading/trailing toolbar actions into compact HStacks, put the create (+) action before Courts, and removed custom principal title overrides so My Games and Find Games use the same centered inline navigation title as other sections. Changed `ios-app/PlayTogetherView.swift`, `ios-app/NativeCommunityLists.swift`, and `ios-app/ContentView.swift`. Xcode BuildProject passed in 4.920 seconds; log `ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-234911.txt`. No tests or backend changes; visual confirmation of toolbar spacing remains pending.

### Return from Play Together to map — November 22, 2026

Owner reported that the Play Together Courts control returned to whichever Courts destination was previously selected. It now resets the Courts destination to Map and clears selected-court/details/search presentation state before dismissing Play Together. Confirmed the create (+) control precedes Courts in the shared toolbar. Changed `ios-app/PlayTogetherView.swift` and `ios-app/ContentView.swift`. Xcode BuildProject passed in 6.189 seconds; log `ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-235236.txt`. Verify return destination and header ordering on-device; no backend changes or tests.

## Discussion list card and inline reply follow-up — November 22, 2026

Owner’s latest screenshots requested the discussion list ellipsis on the author line, less card space below Open discussion, a tighter top inset, and clarified that replying should expand inline under the post instead of opening a separate window. In `ios-app/NativeGroupDiscussions.swift`, discussion feed cards now place the overflow menu on the author row; the post body/open-discussion text remains its own link action, and the extra management List row/Section wrapper was removed. Set the discussion List top scroll margin to zero. In `ios-app/NativeDiscussionComposer.swift`, added inline mode using the existing access revalidation, validation, idempotent pending-submission retry, and submit path. The thread’s Write a reply action expands this compact editor beneath the post while keeping the post visible; cancel/close and successful post collapse it, then refresh the thread. The full sheet composer remains for new discussions and existing recovery routes.

Follow behavior clarification: following applies to replies on that individual discussion post; the Groups notification preference governs delivery behavior. It does not follow all group discussions.

Xcode BuildProject passed in 5.184 seconds; log `ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-225129.txt`. No reply, like, follow, or other server mutation was made. Visual and interaction acceptance remains pending: confirm inline expansion/collapse, keyboard entry and submit, uncertain retry/discard warning, preserved group access behavior, top inset, menu alignment, reduced card bottom padding and floating dock clearance on iPhone 18 Pro and a smaller phone; also check large Dynamic Type and VoiceOver. T01–T05 remain Partial.

### Surface balance correction — November 22, 2026

Owner noted that removing all post containers would make multiple discussions blend into the screen background. Kept the system white List surfaces on the thread post and replies, while retaining reduced row insets and hidden separators for a cleaner card edge. The inline reply composer has no outer card; its text entry field uses a subtle green tint to remain distinct inside the post surface. Expanded the reply editor from 2–5 to 4–8 lines. Xcode BuildProject passed in 4.517 seconds; log `ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-225638.txt`. Visual acceptance pending to confirm card separation, expanded editor height, keyboard behavior and scrolling at large text sizes.

### Discussion list surface and generated-title polish — November 22, 2026

Owner noted that a shared rounded white block looked different and asked whether the posts should sit on white. Changed the discussion-list canvas to white and kept native fine separators between posts, creating a flat feed with distinct row boundaries rather than one oversized rounded container. Thread detail retains its existing background and post/reply surfaces. Also hid a displayed title when it exactly matches the auto-generated title derived from the start of the post body; this prevents the long post from repeating the same sentence as bold title and body. Changed `ios-app/NativeGroupDiscussions.swift`.

Xcode BuildProject passed in 5.411 seconds; log `ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-230031.txt`. Visual acceptance pending: inspect multiple posts on white, separator inset/color, custom-title preservation, generated-title de-duplication, long text truncation and dock clearance on-device. No post was edited or submitted.

### Plain white discussion surface correction — November 22, 2026

Owner reported the rounded shared block was still visible after the white-canvas change. The List retained its default grouped presentation, which kept rounded row backgrounds despite the outer white background. Explicitly set `NativeGroupDiscussionsView` to `.listStyle(.plain)`, use a white scroll canvas, and allow native separators between post/reply rows. Removed hidden row separators so the content remains visually divided without rounded cards. BuildProject passed in 5.020 seconds; log `ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-230226.txt`. This should produce a flat white discussion surface; inspect on-device to confirm the rounded block is gone and separators remain subtle. T01–T05 remain Partial.
### Profile editor field clarity — November 23, 2026

Owner noted that Bio had too little editing space and that General location needed a visual cue. The vertical Bio field now reserves four lines and grows to eight before scrolling; General location has a decorative pin icon while retaining its labeled text field and existing save behavior. Changed `ios-app/NativeAccount.swift`. Xcode BuildProject passed in 5.785 seconds; log `ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261123-073731.txt`. No tests or backend changes.

### Account hierarchy and floating-dock scroll clearance — November 23, 2026

Added a compact player identity row and clearer Profile, Security, and OpenCourts sections to Account, with icons on profile actions and the connected-provider status labeled. Account and Your photo Forms now reserve bottom scroll content space for the measured floating dock so their final rows and explanatory copy can be brought above it. Changed `ios-app/NativeAccount.swift` and `ios-app/NativeProfilePhoto.swift`. Xcode BuildProject passed in 6.239 seconds; log `ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261123-074046.txt`. Device scrolling and visual acceptance remain pending; no tests or backend changes.

### International court-location autocomplete coverage — November 23, 2026

Court-location suggestions are present in the main Courts search sheet and split-screen Courts panel, plus both Create Game location inputs: the City/address/ZIP field for nearby-court lookup and the manual street-address field. Selecting a nearby-court suggestion supplies its resolved coordinates to the court search; selecting a manual-address suggestion fills the address and resolved place. The native API now sends suggestion version 8 and recognizes ISO region names/codes through Foundation locale data. The `/api/suggest` route now defaults to an unscoped `any` country search when none is specified, while retaining explicit country filtering when a country code is provided. Changed `OpenCourtsAPI.swift`, `ios-app/NativeCreateGame.swift`, and `functions/api/suggest.ts`. Xcode BuildProject passed in 4.549 seconds; log `ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261123-074951.txt`. Device and deployed-backend acceptance remain pending; no tests or backend deployment.

### Community location autocomplete — November 23, 2026

Added the same suggestions to Groups “Name or location,” Find Games “City or area,” and Players “City, area or ZIP code.” Group suggestions run a location-text search; Find Games retains the selected place coordinates for distance-based results and fills the selected label into the field; Players fills the generalized city/area label (with country for non-US suggestions) to avoid searching by a street address. Suggestions wait for three characters, debounce typing, and reject stale responses. Added general-area metadata to `PlaceSuggestion`; updated `ios-app/PlayTogetherView.swift`, `ios-app/NativeCommunityLists.swift`, and `Models.swift`. Xcode BuildProject passed in 4.642 seconds; log `ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261123-075514.txt`. Verify these flows and international results on-device against the deployed suggest endpoint; no tests or deployment.

Deployment follow-up: deploy `functions/api/suggest.ts` global default-country behavior, then verify the international autocomplete flows against production. Until deployment, global suggestions are not live.

### Signed-out community entry prompts — November 23, 2026

`ios-app/PlayTogetherView.swift` now uses a shared branded sign-in card for signed-out Feed, My Games and Players. Feed copy explains that sign-in enables joining games, finding players and connecting with groups while public browsing remains available. My Games and Players have specific benefit copy and a prominent “Sign in or create account” link to Account. Xcode BuildProject passed in 25.475 seconds (`ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261123-082742.txt`). Check the three states, destination/back behavior, scrolling, VoiceOver and Dynamic Type on-device; no tests, backend changes or account mutations were performed.

### Signed-in Feed membership rail parity — November 23, 2026

`CommunityExploreView` now filters `groups/mine` to active memberships in active groups, matching `src/PersonalFeed.tsx`; pending memberships and archived groups are omitted. The All / My Groups / My Games segmented filter continues to use the backend's `all` / `groups` / `mine` values. Changing filters reloads and clears stale rows, paginated results are deduplicated by stable game ID, pull-to-refresh reloads games and memberships, and group navigation rechecks access in the destination. BuildProject passed in 1.381 seconds (`ActionArtifacts/54B3F7AA-16A9-40F9-A184-2FE08A9CCC9E/BuildProject/BuildProject-Log-20261123-090417.txt`); the app installed and launched on the iPhone 18 Pro simulator. Simulator acceptance confirmed the signed-in Your groups rail, selection of All / My Groups / My Games, Saturday game results in All and My Games, the empty upcoming-games state in My Groups, opening Reston Tennis group details, and Feed back navigation. The owner separately confirms Feed works on their phone. Membership revocation was not tested because it changes server-side test data. Revocation and broader destination acceptance remain open; no backend changes or tests.

### Native provider linking — November 23, 2026

Added signed-in Account actions to connect a missing Google or Apple identity to the existing OpenCourts player. The native provider challenge is CSRF-protected and bound to the active iOS session, player ID and recent-authentication window; exchange rechecks that same session before inserting the verified provider subject. Existing identities or provider slots owned by another player are rejected; identity matching never uses email. Added `functions/db/migrations/0038_native_provider_linking.sql` for the challenge binding fields. The migration and matching route are now deployed to the isolated Preview described below; production is unchanged.

Xcode BuildProject passed in 4.549 seconds (`ActionArtifacts/54B3F7AA-16A9-40F9-A184-2FE08A9CCC9E/BuildProject/BuildProject-Log-20261123-092423.txt`); `npx tsc -p functions/tsconfig.json --noEmit` passed. No tests or provider/account mutations were run. Simulator review confirmed the connected Google status, readable linking guidance, and inline Apple preparation error/retry state. The old Preview endpoint's age-confirmation response displayed “Apple linking is not available on this server yet. Please try again later.” The updated Preview route is now deployed; repeat acceptance with an authenticated, recently reauthenticated account. Verify successful linking, existing same-player identity, identity attached to another player, provider-already-connected conflict, stale/revoked session, and cancellation cases with isolated accounts. Do not deploy these changes to production without explicit approval.

Final simulator review artifacts: screenshot `/var/folders/f9/zp9bxcn162s728_11yqvm6d00000gn/T/ActionArtifacts/54B3F7AA-16A9-40F9-A184-2FE08A9CCC9E/DeviceInteractionSynthesize/Provider Linking Final Copy-09_25_13_176-screenshot.png`; hierarchy `/var/folders/f9/zp9bxcn162s728_11yqvm6d00000gn/T/ActionArtifacts/54B3F7AA-16A9-40F9-A184-2FE08A9CCC9E/DeviceInteractionSynthesize/Provider Linking Final Copy-09_25_13_176-hierarchy.txt`. Preview rollout is complete below; next agent should continue account-link acceptance with the owner and keep production untouched.

### Preview deployment — November 23, 2026

Owner authorized Preview deployment for provider-linking acceptance. Wrangler device authorization succeeded for `sarmatktk@gmail.com`; `whoami` hung in the Xcode execution environment, but authenticated D1 operations and Pages deployment completed from the owner's Terminal. Applied only `functions/db/migrations/0038_native_provider_linking.sql` to the verified `opencourts-dev` database (`cae4849c-3e99-4945-9d70-bef7b48707ce`) and registered it in `d1_migrations`. Wrangler's migration list then showed only `0036_members_only_group_games.sql` pending; it was intentionally left untouched. No production resource was changed.

Built a minimal Preview artifact from the existing feature-branch deployment snapshot plus the reviewed provider-linking route and migration, then deployed it to Pages project `opencourts`, branch `feature/play-together`. Deployment URL: `https://0493ece2.opencourts.pages.dev`; stable alias: `https://feature-play-together.opencourts.pages.dev`. POSTing `{"provider":"google","link":true}` without a signed-in session returned `401 {"error":"Sign in again before connecting another sign-in method."}`, confirming the updated route is live and enforces authentication. This was a non-mutating smoke check; no provider identity was linked and no account data changed. The older deployment returned the age-confirmation error for this request.

Next: install/build the iOS app containing the local linking UI, authenticate to the intended existing player with a recent session, connect the other provider, then sign out and verify each provider resolves to the same player. Also check link conflicts and stale sessions using isolated accounts. The web app supports explicit linking; matching email alone does not combine accounts. Production remains out of scope.

Owner's live Preview test: Google is the account to retain. The original separate Apple account was deleted, then the owner used standalone Apple sign-in from the signed-out flow; this created a new Apple-only player during account completion. That does not connect Apple to Google, and Google remains the intended account. Do not use standalone Apple sign-in again for this test. If the new Apple-only player has no data to retain, delete that newly created player, then sign in to the existing Google player and use **Account → Sign-in Methods → Connect Apple** while signed in; complete the Apple authorization there. If the new player has data to keep, stop before deleting and arrange account-level reconciliation. Confirm success by seeing both providers on the Google player's Account screen and signing in with each. No provider link or account data migration has yet been confirmed.

Simulator attempt after owner requested us to run the flow: initial launch was signed out; owner then signed into the canonical Google account in the simulator. In Account → Sign-in Methods, the app showed Google connected. Tapping **Continue with Apple** opened the iOS system alert **Apple Account Verification**, asking for the Apple Account password in Settings. Owner reported entering the password, but the Apple link did not complete. Two bounded retries from the signed-in Google account showed the saved Apple Account sheet; tapping **Sign In** returned to the same system password prompt. After the owner's attempt the app was back on Account, with Google connected, Apple unlinked, and no app-level error visible. The agent did not enter or capture credentials. No account deletion or provider mutation occurred during simulator attempts. Next: owner must finish Apple Account sign-in/verification in simulator Settings (including any additional verification step), confirm it is signed in there, then retry **Continue with Apple** from Google Sign-in Methods. If iOS again returns to the password prompt or displays a verification error, capture that exact system message; this is not yet an OpenCourts ownership conflict and linking is unverified. Captures: `/var/folders/f9/zp9bxcn162s728_11yqvm6d00000gn/T/ActionArtifacts/54B3F7AA-16A9-40F9-A184-2FE08A9CCC9E/DeviceInteractionSynthesize/Resume Provider Linking-10_30_23_472-screenshot.png`, `.../Resume Provider Linking-10_31_19_491-screenshot.png`, `.../Retry Apple Provider Link-10_33_02_176-screenshot.png`, and `.../Inspect Apple Link Result-10_34_53_578-screenshot.png`, with matching hierarchy files.

### Apple authorization failure follow-up — November 23, 2026

Owner reports Apple sign-in now fails even for a fresh account. The latest simulator evidence still shows Apple authorization failing before OpenCourts receives an identity token: Apple system logs reported `AKAuthenticationError -7034` and `com.apple.AuthenticationServices.AuthorizationError 1000`. On one retry the signed-in Google account remained connected and Apple remained unlinked. A separate simulator inspection found the Google session was no longer recent enough for provider linking (`Sign in again before connecting another sign-in method`), so that attempt did not launch Apple authorization. No identity was created, linked, deleted, or merged during these checks.

Updated `ios-app/NativeAccount.swift` so Apple authorization callback errors that arrive as generic `AKAuthenticationError` / AuthenticationServices `NSError` values are mapped to contextual app feedback rather than exposing the raw `cancelled` string. Transient refresh cancellation also preserves the currently displayed signed-in account. Xcode BuildProject passed at `ActionArtifacts/89296836-1F09-405C-9096-1A6C8975B98D/BuildProject/BuildProject-Log-20261123-105037.txt`. This improves error/session handling but does not resolve an Apple system authorization failure or prove Apple sign-in works. Next: verify the rebuilt app opens and preserves the Google session, then run one fresh Apple sign-in and one Google→Apple link only after the simulator/physical device has a verified Apple Account and the Google session has been freshly authenticated. Capture the full Apple error domain/code if it still fails. Do not delete or create more test accounts; keep Preview isolated and production unchanged.

### Biometric lock and Apple authorization — November 23, 2026

Owner reports that on the physical iPhone, Apple sign-in returns “Sign-in could not be verified, please try again later.” They also see a Face ID prompt during Apple linking while Google is already signed in. Source review found a likely lifecycle conflict: `ContentView` locked the native session for every non-active scene phase, including transient `.inactive`, while external provider authorization is presented. That could invalidate the session needed by the Apple callback and trigger the app's biometric overlay as iOS resumes. Apple documents `.inactive` as foreground but not receiving events, and distinguishes it from `.background` where the scene is no longer visible.

Changed `ios-app/ContentView.swift` to lock only on `.background`; `NativeAccountStore` now suppresses biometric relocking during Apple/Google authorization, and provider callbacks clear that guard. BuildProject passed at `ActionArtifacts/89296836-1F09-405C-9096-1A6C8975B98D/BuildProject/BuildProject-Log-20261123-105413.txt`. Latest pre-fix simulator inspection showed `sam test` with both Google and Apple listed as connected, but no Apple sign-in was attempted and this does not confirm the physical-device flow. Next: install this build on a device with app biometric lock enabled, test Google→Apple linking and fresh Apple sign-in, and verify the callback returns to the same player without a second app-level Face ID prompt. On current installed build, owner can temporarily turn off Account → Security → Lock with Face ID to isolate the provider flow. No account changes or deployment were made.

Physical-device install check: the iPhone 17 Pro Max appears in the general Xcode destination list, but the device-interaction provider rejected it and exposed only simulators as selectable. The lifecycle fix has not yet been installed or validated on the owner's physical phone. No simulator sign-out or provider auth was run after the owner's Face ID report.

### Verification-message source identified — November 23, 2026

Correction after inspecting the worker route: the exact Preview response `Sign-in could not be verified. Please try again.` is produced when `verifyNativeProviderToken` rejects the Apple ID token, before the linking session/account-owner checks. A locally locked session would instead fail the authenticated request as “Please sign in again.” The biometric lifecycle bug is still fixed, but by itself it does not explain this exact token-verification response. The account screen showing both providers confirms the Apple identity is linked to the Google player; the owner's subsequent sign-out followed by Apple-only sign-in still failed, so same-account linking is confirmed while independent Apple login is not.

Added safe worker diagnostics to `functions/lib/native-auth.ts`: on token-verification rejection, the worker records only provider, JOSE error code and (when applicable) failed claim name. It never logs the ID token, nonce, subject, or user data. `npx tsc -p functions/tsconfig.json --noEmit` passed. This diagnostic worker edit has not been deployed. Next: deploy the diagnostic to the existing isolated Preview only, have the owner retry Apple-only sign-in, inspect the verifier code/claim, then correct the cause and verify that Apple-only login returns to the same player. The iOS biometric lifecycle fix remains build-only because the device interaction service could not select the physical iPhone 17 Pro Max. Production remains unchanged.

### Preview token-verifier diagnostics deployed — November 23, 2026

Built the development Pages artifact with `npm run build:pages` (successful; existing Vite warning: the MapLibre chunk exceeds 500 kB). Deployed the safe verifier diagnostic to isolated Pages branch `feature/play-together`: `https://0c997621.opencourts.pages.dev`, alias `https://feature-play-together.opencourts.pages.dev`. Production was not changed. A Wrangler Preview deployment tail is open in the current workspace session and filters for `Native provider ID token rejected`; once owner retries Apple-only sign-in, inspect only provider/error code/claim and use that result to fix verification. Physical-device interaction remains unavailable through Xcode's device provider, so owner must install the latest iOS build from Xcode or wait until the phone is selectable. No provider/account mutation occurred during deployment.

Owner retried Apple-only sign-in after the Preview diagnostics deploy and still received the same verification error. The filtered live tail showed no matching verifier log at that time, so the request may have failed in the app's local credential/state guard or the attempt may have preceded log attachment. To distinguish these paths, the Apple local guard now has a distinct message (`Apple didn't return a complete sign-in response. Please try again.`); the server token-verifier message remains unchanged. Xcode BuildProject passed at `ActionArtifacts/89296836-1F09-405C-9096-1A6C8975B98D/BuildProject/BuildProject-Log-20261123-110725.txt`. This build is not yet installed on the physical phone. Next install current iOS build on physical iPhone; if the distinct local message appears, inspect state/token/code presence without logging values; if the server message appears, collect a verifier log using an attached tail and fix the reported JOSE code/claim.

Physical-device build update: despite DeviceInteraction being unable to attach to the phone, switching the Xcode run destination to the eligible iPhone 17 Pro Max and using RunProject succeeded. The latest callback-diagnostic build is now installed/launched on the physical phone (PID 78956; log `ActionArtifacts/89296836-1F09-405C-9096-1A6C8975B98D/RunProject/RunProject-Log-20261123-110759.txt`). No UI/auth interaction was performed, so account state remains as the owner left it. Retry Apple sign-in on this build and report whether the error is the new local callback message or the unchanged server verification message.

Owner's latest retry on the newly installed callback-distinction build showed **“Apple didn't return a complete sign-in response.”** This confirms the failure occurs in the local Apple credential/state guard before the Preview token verifier; no matching verifier log is expected. Split that guard into separate non-secret user-visible cases for unexpected credential type, missing/expired challenge, state mismatch, missing identity token, and missing authorization code. BuildProject passed at `ActionArtifacts/89296836-1F09-405C-9096-1A6C8975B98D/BuildProject/BuildProject-Log-20261123-111038.txt`. Install this newest diagnostic build on iPhone 17 Pro Max, then have owner retry once and report the more specific message. This will identify the precise missing/mismatched field without collecting credential values. Keep account/provider associations unchanged; production unchanged.

Xcode installed/launched the latest fine-grained callback build on physical iPhone 17 Pro Max successfully (PID 78988; log `ActionArtifacts/89296836-1F09-405C-9096-1A6C8975B98D/RunProject/RunProject-Log-20261123-111051.txt`). No account/auth interaction occurred. Owner can now retry once and report the exact specific Apple callback message.

### Apple callback challenge retention — November 23, 2026

Owner reports the exact result was **“Apple sign in expired before it could be verified.”** This matches `.appleChallengeMissing`, so the callback is failing locally before the Preview verifier or account resolution. Updated `NativeAccountView` to preserve the challenge captured when the Apple sheet opens, use that retained challenge in the completion handler, and skip challenge clearing/re-fetching while provider authorization is in progress (including scene reactivation). The missing-challenge copy now describes a locally unavailable request. BuildProject passed (`BuildProject-Log-20261123-111402.txt`); updated app installed/launched on physical iPhone 17 Pro Max (`RunProject-Log-20261123-111412.txt`). Next: owner retries Apple sign-in once on this build; if it still fails, report exact copy and inspect the isolated Preview verifier tail. No account/provider data changed; production untouched.

Follow-up after the first challenge-retention install: owner saw the revised “Apple sign-in request is no longer available” copy, confirming the callback still lacked the locally captured challenge. Moved the pending Apple challenge into the persistent `NativeAccountStore`; Apple request callbacks now store it there and completion reads the store before SwiftUI view-state fallbacks. BuildProject passed (`BuildProject-Log-20261123-111600.txt`) and this revision was installed/launched on iPhone 17 Pro Max (`RunProject-Log-20261123-111605.txt`). Next owner retry should establish whether the callback now reaches state/token validation and, if so, whether the Preview verifier diagnostic reports a server-side issue. Production and account data remain untouched.

Second challenge-retention build did not fix the issue: owner still sees “Apple sign-in request is no longer available.” Repository search confirms this exact copy comes from the local `.appleChallengeMissing` guard, while Preview verifier failures use different server feedback. Added temporary diagnostics containing presence booleans only for the request challenge and callback challenge sources (no challenge IDs, nonce, tokens, or account data). Build passed (`BuildProject-Log-20261123-111941.txt`) and diagnostic build installed/launched on iPhone 17 Pro Max (`RunProject-Log-20261123-112002.txt`). Next owner retry once, then inspect Xcode console for `[AppleAuth]` presence booleans to see whether challenge is absent when the Apple request is created or lost before callback. Remove temporary diagnostics after diagnosis. No account changes; production untouched.

### Apple button challenge gating — November 23, 2026

Owner retried the presence-diagnostic build and still saw the missing-request message. Xcode console output for that physical-device retry did not include the Swift `print` messages, so those diagnostics were inconclusive. Source review found the signed-out screen always constructed `SignInWithAppleButton` with an optional challenge and only disabled it when the challenge was nil. Changed the view to render the native Apple button only inside `if let challenge = appleChallenge`; the authorization request and completion now use that non-optional captured challenge (falling back to the account store's pending copy). While no challenge is available, the screen shows age confirmation, a preparation indicator, or an explicit retry action. Removed temporary `print` diagnostics. Build passed (`BuildProject-Log-20261123-112333.txt`) and latest app installed/launched on iPhone 17 Pro Max (`RunProject-Log-20261123-112341.txt`). This addresses a concrete local optional-challenge path, but owner acceptance is still required. Do not ask for another retry until this install is ready; owner now may retry once and report whether the message changes. Production and account data untouched.

### Apple sign-in verified; biometric timing review — November 23, 2026

Owner confirms Apple sign-in now works on the physical iPhone. Root cause was the signed-out screen constructing `SignInWithAppleButton` while the challenge was optional and relying on `.disabled` when missing. It now constructs the Apple button only in the non-nil challenge branch and captures that challenge as a non-optional value. Temporary `print` diagnostics were removed. Build passed (`BuildProject-Log-20261123-112333.txt`) and the revision was installed on the phone (`RunProject-Log-20261123-112341.txt`).

Face ID source review: `ContentView` requests a lock only on `.background`, so `.inactive` during system Apple/Google authorization does not interrupt the flow. On return to `.active`, account refresh automatically evaluates `.deviceOwnerAuthentication` only when biometric unlock is enabled and a stored session exists; this allows the system passcode fallback. The explicit lock overlay also offers Unlock and remains visible after cancellation/failure. One uncovered edge case: if the app truly backgrounds during provider authorization, the prior guard discarded the lock request. `NativeAccountStore` now defers that request and applies the lock when provider authorization ends. Build passed (`BuildProject-Log-20261123-113915.txt`); installed on iPhone 17 simulator for UI review, with no real-account actions. Simulator biometric acceptance is pending; physical-device Face ID timing remains unverified. No production/account data changes.

Simulator Face ID review result — iPhone 17 simulator opened an existing Google ASWebAuthenticationSession sheet; there was no signed-in test session to inspect Account → Security or verify lock/resume timing. No credentials were entered and no provider authorization/account mutation occurred. The review closed the OAuth sheet; DeviceInteraction then reported `Crashed`, but produced no app exception/termination signature, so treat this as inconclusive and investigate only if reproducible outside the auth sheet. Face ID behavior is not yet simulator-accepted. Screenshot/hierarchy: `/var/folders/f9/zp9bxcn162s728_11yqvm6d00000gn/T/ActionArtifacts/E553A279-C0CE-4B7D-AA77-8105ADD69F80/DeviceInteractionSynthesize/Face ID Return Timing Review-11_40_54_263-screenshot.png` and matching hierarchy. Next account acceptance: use a signed-in Preview test session to confirm one setup prompt, one unlock prompt on background→active, passcode fallback, no prompt during Apple/Google authorization, and deferred lock if authorization actually backgrounds the app. Then finish isolated two-account provider-link acceptance. After batch 1, batch 2 is Personal Feed/navigation: membership-revocation and wider destination-navigation verification.

### Batch 1 acceptance update and Batch 2 navigation review — November 23, 2026

Owner confirms both previously open identity/device checks: Apple and Google sign-in resolve to the same player after provider linking, and Face ID can be enabled/disabled with background-return unlock and passcode fallback. This confirms those acceptance items only; other account lifecycle work (expiry, switching, sign-out everywhere, recent-auth recovery, account deletion/owned-group restrictions) remains open.

Read-only simulator navigation review completed on iPhone 18 Pro using signed-in `sam test`. Feed, Find Games, My Games, Groups, Reston Tennis group details, Discussions list/detail, Players search/profile, Account, Inbox, notification settings, and opening a game from Inbox all passed. Back navigation passed from discussion to group, profile to Players, and game to Inbox to Players. App stayed running. Account showed Google and Apple connected. No account, provider, membership, game, invitation, discussion, or notification-setting mutations were made. Evidence screenshots and matching hierarchies: `/var/folders/f9/zp9bxcn162s728_11yqvm6d00000gn/T/ActionArtifacts/E553A279-C0CE-4B7D-AA77-8105ADD69F80/DeviceInteractionSynthesize/Batch 2 Navigation Acceptance-11_47_23_134-screenshot.png` (initial map), `...-11_47_31_103-screenshot.png` (Feed), `...-11_47_55_436-screenshot.png` (game detail), `...-11_48_10_076-screenshot.png` (group detail), `...-11_48_32_139-screenshot.png` (discussion), `...-11_48_56_952-screenshot.png` (player profile), `...-11_49_10_688-screenshot.png` (Account), `...-11_49_21_453-screenshot.png` (Inbox), and `...-11_49_47_548-screenshot.png` (game from Inbox). The discussion content begins `he “Following”…` in both visible text and accessibility label; this is the stored test post text, not clipped UI.

Remaining Batch 2 gate: membership-revocation acceptance. The current simulator identity is a group Owner, so it cannot demonstrate a member losing access; use a non-owner isolated test account and explicitly safe server-side test data. Confirm stale group/feed rows, entry into the revoked group, member-only discussions/games, and refresh recovery fail closed. Do not use production membership data. Source inspection shows private group state is cleared while revalidating on scene/account changes and group access is checked again in the destination, but that is not live revocation acceptance.

### Membership-revocation prerequisite and inbox badge polish — November 23, 2026

The owner signed the iPhone 18 Pro simulator into non-owner Preview account `sam ktk`. Read-only inspection found no active group memberships; Feed and My Groups were empty. The only discovered group, Reston Tennis, is private and requires approval, so its games, members and discussions are unavailable. No membership request or other mutation was made. To continue the revocation test, use a non-owner Preview account that is already an active member of an isolated test group; do not alter production membership data.

The owner also reported that the unread count on the Map toolbar bell looked out of place. In `ios-app/NativeNotifications.swift`, the toolbar previously used the `bell.badge` SF Symbol and drew a separate numeric badge offset outside the icon frame. It now uses the plain bell and places one numeric capsule at the 44-point icon's upper trailing corner. BuildProject passed (`BuildProject-Log-20261123-120032.txt`). Read-only simulator review with one unread item showed one green `1` attached to the bell without overlap with the account avatar. Screenshot/hierarchy: `/var/folders/f9/zp9bxcn162s728_11yqvm6d00000gn/T/ActionArtifacts/E553A279-C0CE-4B7D-AA77-8105ADD69F80/DeviceInteractionSynthesize/Verify Inbox Badge Layout-12_00_53_457-screenshot.png` and matching hierarchy. Inbox was not opened; notification state and settings were unchanged. No backend or account changes.

Next: resume membership-revocation acceptance with an active non-owner Preview member, then check badge appearance at other toolbar sizes and light/dark appearance.

### Active-member revocation acceptance — November 23, 2026

On iPhone 18 Pro simulator, signed-in non-owner Preview account `sam ktk` had an active Member membership in private Reston Tennis. Before revocation, Feed Your groups showed Reston Tennis, My Groups listed it, group details showed `Private · Active · Member`, the member directory showed the owner and two members, and Discussions showed two owner posts. The owner authorized the Preview-only check; the member account confirmed Leave group.

After the leave response, group detail showed Left / Request membership. Feed Your groups, Feed → My Groups and Groups → My Groups no longer listed Reston Tennis; navigating away and back kept the membership list empty. Reopening the discoverable private group showed only Membership & member details and Share group, plus explicit copy requiring approval to view games, members and discussions. No request to rejoin, notification change or other account/data action followed. The account is now a non-member in this Preview group. Screenshots/hierarchies are under `/var/folders/f9/zp9bxcn162s728_11yqvm6d00000gn/T/ActionArtifacts/E553A279-C0CE-4B7D-AA77-8105ADD69F80/DeviceInteractionSynthesize/` with prefix `Test Active Group Revocation-`; useful screenshots: `12_06_05_889` before (Feed group rail), `12_07_40_119` after (empty Feed rail), `12_08_35_520` after re-entry (private-group preview), and `12_09_20_054` after (empty My Groups).

No upcoming group events existed, so a stale group-game card and game-detail access after revocation could not be exercised. Group-list clearing, re-entry, member-directory visibility and Discussions visibility passed. Keep stale game-card access open. Next numbered work batch is 3, Create and discover games, with existing public/private group creation, permission/archive/account-change races, ambiguous retry and DST acceptance gates. Production was not touched.

### Confirmation and notification settings UX update — November 23, 2026

All first-party SwiftUI `confirmationDialog` popovers were replaced by centered `.alert` confirmations, including membership approve/reject, leave/withdraw, remove member, role change, block player, revoke invitation, remove photo/device registration, uncertain submission exit and editor draft actions. On views with multiple confirmation states, actions share a single alert. Destructive choices include explicit Cancel/Keep editing actions. BuildProject passed at `ActionArtifacts/486622A5-3202-4939-AF4E-39AEBFACD9E8/BuildProject/BuildProject-Log-20261123-122238.txt`.


Inbox Settings and Open destination rows now use buttons plus explicit navigation destinations. This removes the disclosure arrows without changing their destinations. Notification Settings now places this iPhone’s permission/registration state and Enable action on the same screen as account-wide Games/Groups preferences; device registrations remain removable there. Removed inaccurate copy saying iPhone app push registration is unavailable. The project still has the native iOS authorization/APNs path, gated by backend push capability and delivery availability. The app currently does not show a contextual opt-in prompt after game/group registration. Recommended follow-up: show a dismissible, non-blocking nudge after a successful join/registration, then request OS permission only when the user taps Enable. Permission must never block joining a game or group.

Simulator review confirmed Inbox Settings stayed open and rendered without the requested navigation arrows. The immediate return to the index was traced to shared `clear()` resetting navigation state on view disappearance; the reset now occurs only on account change. Device permission and account-wide preferences appeared together. Open group and other destination tap paths still need simulator acceptance. Evidence: `/var/folders/f9/zp9bxcn162s728_11yqvm6d00000gn/T/ActionArtifacts/486622A5-3202-4939-AF4E-39AEBFACD9E8/DeviceInteractionSynthesize/Verify Inbox Navigation Fix-12_27_11_981-screenshot.png` and `Verify Inbox Navigation Fix-12_27_00_500-screenshot.png`. No notification state was changed. A contextual post-join notification nudge remains a product follow-up.

### Compact game detail — November 23, 2026

To reduce scrolling, game summary content is compacted near the top: date, court, host/places, format/skill, series, notes, sharing/directions and conversation sit together. Players, waitlist, join requests, guest places and host controls are collapsed into disclosure sections, with counts on the participant/request sections. Participation status and the player's primary action remain visible. Attendance and non-reservation guidance now follows participation. Implementation: `ios-app/NativeGameParticipation.swift` and `ios-app/PlayTogetherView.swift`.

BuildProject passed at `ActionArtifacts/486622A5-3202-4939-AF4E-39AEBFACD9E8/BuildProject/BuildProject-Log-20261123-123150.txt`. iPhone 18 Pro simulator visual review found the summary and its key actions fit in one card; after a short scroll, host action, participant sections/counts and host controls were visible. The tab bar initially overlaps the Join requests row, but a short swipe exposes it. Guest places currently has no count. Screenshots/hierarchies are under `/var/folders/f9/zp9bxcn162s728_11yqvm6d00000gn/T/ActionArtifacts/486622A5-3202-4939-AF4E-39AEBFACD9E8/DeviceInteractionSynthesize/` with prefix `Verify Compact Game Details-`; final scrolled capture is `12_33_05_192-screenshot.png`. The review was read-only; no game, membership or notification data changed. Preserve broader batch 3 permission, DST and race acceptance gates.

### Chat composer refinement — November 23, 2026

The shared game-chat composer is also used for series chat; it now starts at two lines, grows up to five, and has an iMessage-style circular arrow send button instead of the text “Send message” pill. The inline group-discussion reply composer received the same visual treatment, with the accessible action name “Post reply.” The longer-form new/edit discussion form intentionally retains its full-width text submit action. Character limits, validation, sending/retry behavior and permissions are unchanged.

Xcode BuildProject passed at `ActionArtifacts/486622A5-3202-4939-AF4E-39AEBFACD9E8/BuildProject/BuildProject-Log-20261123-123704.txt`. Visual acceptance on simulator remains pending. No messages or discussion replies were sent and no server data changed.

Owner reviewed the first-pass screenshot and found the send arrow too large and visually detached from the field. Follow-up now places a 40-point arrow button inside the trailing edge of a single rounded composer; the field starts at one line and grows as content is entered, and the arrow is dimmed until sending is available. Applied to both game/series chat and inline group-discussion replies. Updated build passed at `ActionArtifacts/486622A5-3202-4939-AF4E-39AEBFACD9E8/BuildProject/BuildProject-Log-20261123-124028.txt`. Simulator visual acceptance for this revised layout remains pending. No message/reply was sent or server data changed.

### Apple sign-in button visibility — November 23, 2026

The signed-out Account screen previously omitted Apple’s provider button until the user switched on the 18+ confirmation, while Google stayed visible in a disabled state. `SignInWithAppleButton` now remains visible alongside Google and is disabled until age confirmation and an active server challenge are ready. The server challenge request and authorization still require the age confirmation; this is a visibility/consistency change only. BuildProject passed at `ActionArtifacts/486622A5-3202-4939-AF4E-39AEBFACD9E8/BuildProject/BuildProject-Log-20261123-124252.txt`. Simulator visual acceptance remains pending. No sign-in attempt/account change/backend write occurred.

### Game start push reminders — November 23, 2026

`functions/lib/game-reminders.ts` queues generic game reminders for confirmed
participants and hosts. Games created more than 24 hours before start receive a
24-hour reminder; games created more than 3 hours before start receive a 3-hour
reminder. The once-per-minute worker uses a 30-minute catch-up window. Existing
notification fanout honors account push enablement, Games category preference,
registered device/session and transport. Delivery rechecks the saved start time
and active participation, suppressing reminders after a reschedule or departure.
No database migration is needed. APNs payload text and native tap routing include
both reminder kinds.

Verified locally: focused push/APNs-worker/games/groups suite 363/363; npm build
passed; Xcode BuildProject passed at
`ActionArtifacts/486622A5-3202-4939-AF4E-39AEBFACD9E8/BuildProject/BuildProject-Log-20261123-125909.txt`.
No deploy, live game write, physical push or delivery receipt occurred. Existing
native APNs readiness gates still control phone delivery. Next acceptance: check
the iPhone settings/navigation/game/chat behaviors, then complete authorized
Preview/device reminder timing, opt-out and tap tests. Keep game DST, permission,
ambiguous retry and account/archive races open; consider a dismissible post-join
opt-in nudge without gating game participation.

Read-only iPhone 18 Pro simulator verification: Inbox → Notification Settings
stays open and has no disclosure arrow; Open group has no arrow and opens group
details; notification settings show push, Games and Groups controls; compact game
detail and the in-game chat's circular up-arrow composer render as expected. No
settings/game/group data changed or message sent. Series-chat composer could not
be reached safely and remains unverified. The group route showed approval-required
copy and no protected content. Evidence/hierarchies are in
`/var/folders/f9/zp9bxcn162s728_11yqvm6d00000gn/T/ActionArtifacts/486622A5-3202-4939-AF4E-39AEBFACD9E8/DeviceInteractionSynthesize/`.

Owner authorized a sandbox test notification for `sarmatktk`. Read-only isolated
development D1 lookup resolves the allowlisted account to active `sam test`
(`a291c59c-5497-4d94-b353-2a75e0348b92`) with Games push enabled, but found one
Web Push registration and no APNs/native iPhone registration. No test was sent
because there is no current iPhone APNs target; do not send to an unidentified
browser. Owner needs to enable notifications on This iPhone in the Preview app
and confirm registration. Then send one generic sandbox test through the existing
guarded diagnostic. Production was not queried or changed.

Owner confirmed This iPhone was enabled. A fresh read-only check found one
eligible APNs sandbox registration for the same allowlisted Preview account,
with active iOS session and push consent. Sent one generic notification with no
game/group destination through the one-shot guarded sandbox diagnostic. Apple
returned HTTP 200 (`accepted`, no provider code). The temporary diagnostic was
removed, the original sender restored and public diagnostic endpoints disabled.
This confirms provider acceptance, not owner-visible receipt or tap; those remain
pending. No game/group/account data changed and production was not queried or
changed.

Owner reported the generic test opened Inbox and displayed “You have an OpenCourts
update.” This was the expected neutral fallback for the destination-free
diagnostic, not a scheduled reminder. Local APNs and Web Push reminder bodies now
say “Reminder: Your game starts in about 24 hours” or “...3 hours.” Real reminder
payloads include the game destination and the iOS router opens game details. The
copy/routing source change has not been deployed or exercised with a real game
reminder. No second notification was sent.
### Contextual notification opt-in — November 23, 2026

Owner clarified that the prompt should cover actions likely to need notification follow-up, including a game join request. Added shared `NativeNotificationOptInNudge` to `ios-app/NativePushRegistration.swift` and use it for confirmed game participation, pending game requests, and pending group membership requests shown in group details. One per-account “Not now” choice applies across those contexts. Copy names game reminders, game request updates, or group membership/activity as appropriate. This is a one-time contextual nudge after the user enters a notification-relevant state, not a modal after every message or mutation.

The prompt requires sandbox native delivery readiness and the relevant account Games or Groups category to be on. It stays hidden if account push, that category, iPhone authorization and this iPhone’s current APNs registration are all enabled. It also respects a deliberate category opt-out. “Enable notifications” invokes the existing explicit iPhone permission/registration flow; denied permission opens iPhone Settings. No permission prompt is automatic, and joining/requesting never depends on notification opt-in. If the capability is not available, no misleading prompt is displayed. No game, group, preference or registration state was changed; no notification was sent or deployed.

BuildProject passed after generalizing the callout at `ActionArtifacts/486622A5-3202-4939-AF4E-39AEBFACD9E8/BuildProject/BuildProject-Log-20261123-133457.txt`. Read-only iPhone 18 Pro simulator review of the first version showed the joined-game prompt correctly; the earlier absent screenshot was from the pre-change installed build. After the group/game-request expansion, reinstall and review the pending game-request and group-request contexts, plus an already-enabled suppression case. No prompt controls were tapped; settings/data are unchanged. Continue physical-device permission, actual 24/3-hour reminder receipt/tap, accessibility and lifecycle acceptance. No tests run.
### Contextual notification prompt scope update — November 23, 2026

Extended the shared inline opt-in to active waitlists and the group membership request manager, in addition to confirmed game attendance and pending game/group requests. BuildProject passed at `ActionArtifacts/486622A5-3202-4939-AF4E-39AEBFACD9E8/BuildProject/BuildProject-Log-20261123-133553.txt`. The current-build simulator review after this expansion is pending. Existing one-time per-account dismissal and opted-in suppression apply across all these states.
### Current-build prompt review — November 23, 2026

Installed and reviewed the new build read-only on iPhone 18 Pro. The inline nudge appears in both an already-joined game and a pending “Awaiting host approval” game request, with context-specific copy. Screenshots and hierarchies: `/var/folders/f9/zp9bxcn162s728_11yqvm6d00000gn/T/ActionArtifacts/486622A5-3202-4939-AF4E-39AEBFACD9E8/DeviceInteractionSynthesize/Review Latest Reminder Request Flow-13_35_40_375-screenshot.png` and `...-13_36_08_320-screenshot.png`. No actions were tapped. The account had Games/push preferences on, while iPhone permission remained Not requested. Thus suppression when fully enabled could not be verified; no pending group request was available to inspect. The 13:35:53 build additionally adds waitlist and group-request-manager contexts; these contexts still need direct simulator review.
### Game and group communication prompt coverage — November 23, 2026

Extended the shared one-time nudge to game/series chat and group discussions, in addition to confirmed game participation, game requests/waitlists and group membership request flows. Context copy now identifies chat or discussion activity. On each presentation the nudge reloads the per-account dismissal state, so “Not now” stays applied when moving between these views. The latest Xcode BuildProject passed at `ActionArtifacts/486622A5-3202-4939-AF4E-39AEBFACD9E8/BuildProject/BuildProject-Log-20261123-134112.txt`. Read-only iPhone 18 Pro review on build 13:38:29 confirmed the prompt in a joined game and game chat, with no clipping/overlap; it confirmed pending game-request copy earlier. Screenshot/hierarchy prefixes `Review Shared Reminder Prompt-` and `Review Latest Reminder Request Flow-` are under `/var/folders/f9/zp9bxcn162s728_11yqvm6d00000gn/T/ActionArtifacts/486622A5-3202-4939-AF4E-39AEBFACD9E8/DeviceInteractionSynthesize/`. The account’s permission is Not requested, so already-enabled suppression remains unverified. The 13:39:13 build adds dismissal reload-on-appearance; group discussions, waitlist and group-request manager still need direct visual review. No control/settings/state was changed.


### Preview location suggestions and Create Game court grouping — November 23, 2026

Owner reported that ZIP 22033 still ranked Ukraine/Italy before Fairfax and Create Game listed Chantilly High School six times after an iPhone cache clear. Confirmed the device cache had been cleared and relaunched, then checked the live Preview. The deployed suggestion route still lacked country preference handling, and the Create Game signing route returned separate raw courts.

Deployed a focused Preview update to branch `feature/play-together` (deployment `d9b854f3`, alias `https://feature-play-together.opencourts.pages.dev`). It preserves the previously deployed native auth, push, and group API overlays. It includes preferred-country-first address suggestions, exact ZIP matching for Photon postcode features (which return `name: "22033"` without a `postcode` property), and venue grouping in the authenticated Create Game court-selection response. A fresh live request with `q=22033&preferred_country=us&v=10` now returns Fairfax, Virginia first, followed by secondary Ukraine/Italy/etc matches. The server cache key was bumped to v10 to avoid stale suggestion results.

Built the isolated Preview artifact successfully; Wrangler compiled and deployed the Worker. Production was not changed. The diff was limited to suggestions, grouping, and the existing country-aware game court source; an unrelated game visibility edit in the working tree was deliberately excluded. No database migration or game/account mutation occurred. The public court catalog still has 14 Chantilly-tagged raw records (including six named Court 1–6); the authenticated Create Game response itself needs owner-on-phone verification to confirm it shows one venue row and its court count. Ask owner to retry ZIP 22033 suggestions and Create Game on the connected iPhone. If the installed app keeps an older suggestion URL, reinstall the current iOS build; otherwise the server v10 key is fresh.


### Follow-up: stale iOS cache invalidation — November 23, 2026

Owner still saw the old ZIP ordering and Chantilly entries after the Preview API deployment. Found that the iOS app still requested suggestions with `v=9` through `URLSession.shared` and Create Game reused a three-day per-account venue cache. Bumped the suggestion request to `v=10`, set its request cache policy to `reloadIgnoringLocalCacheData`, and versioned the Create Game cache key to `v2` so prior venue rows cannot be reused by this build. The Xcode build succeeded (`BuildProject-Log-20261123-143325.txt`), and `RunProject` installed/launched the current build on the connected iPhone 17 Pro Max (session `78845e9f80`, PID 81148). Device interaction capture was unavailable for that physical target, so the updated ZIP ranking and venue list still need owner visual confirmation.

Interpretation note: one consolidated `Chantilly High School` row with subtitle `6 courts` is the intended result; six separate Chantilly rows indicate grouping is still failing. The live unauthenticated court catalog has six individually mapped court records at that school; Create Game must present one selectable venue and preserve its court count.


### Feed group cover tiles — November 23, 2026

Updated Feed → Your groups carousel to retain its compact horizontal-card layout while adding a group cover thumbnail on the left and group name/location text on the right, following the supplied reference. Existing public group cover endpoint and `NativePublicGroupCover` loader are reused; groups without a published image display a branded people-icon fallback. Pending membership status remains visible. Xcode BuildProject passed (`BuildProject-Log-20261123-143911.txt`), and `RunProject` installed/launched it on the connected iPhone 17 Pro Max (session `788757e280`, PID 81245). Visual confirmation of the updated card remains with owner.

### Feed game cards: attendance, group imagery, and navigation — November 23, 2026

Updated upcoming game rows to show a compact attendance strip with up to three attendee avatars and the existing going count. The row requests the game participant list only for the organizer, joined players, or a group game displayed in its group context; if unavailable, it retains a generic people icon and the count. Group games also show a small group cover thumbnail using the existing cover endpoint and branded fallback. Existing place/capacity and singles/doubles information remains visible. Removed decorative disclosure arrows from event rows while preserving the full row as the game detail navigation target. In dark mode, the Feed inbox bell now uses a brighter lime treatment and a dark-text unread badge; light mode keeps its existing appearance.

Xcode BuildProject succeeded at `BuildProject-Log-20261123-145149.txt`. RunProject installed and launched successfully on the selected iPhone 17 Pro Max target (session `787f868300`, PID 60214). Visual review of the new rows and attendee image authorization/fallback behavior remains pending on device. No game/account data was changed and no tests were run.

### Feed game card density and status colors — November 23, 2026

Reduced vertical stacking in upcoming game rows: status and date share the first line, title and organizer/group attribution stay together, venue and optional distance share a line, and capacity/format share the attendance-avatar row. Status labels now render as tinted chips: Organizing uses the brand accent, Going green, Awaiting approval orange, and Cancelled red. Build passed (`BuildProject-Log-20261123-145313.txt`); RunProject launched on iPhone 17 Pro Max (session `78845edb00`, PID 60493). Visual confirmation on device remains pending.

### Appearance-aware game status chips — November 23, 2026

Follow-up: status chip foregrounds now explicitly adapt to `colorScheme`. Organizing uses the adaptive brand accent; Going uses a dark-mode lime / light-mode brand green; Awaiting approval and Cancelled use darker shades on light surfaces and brighter shades in dark mode. The compact card layout remains as described above. Latest BuildProject passed (`BuildProject-Log-20261123-145406.txt`), and RunProject installed/launched on iPhone 17 Pro Max (session `788a644900`, PID 60619). Review both appearances on device.

### Group metadata badge colors — November 23, 2026

Updated `NativeGroupMetadataChip` used on group detail headers. Private/public visibility, active/pending/archived membership status, and owner/co-owner/admin/organizer roles now have distinct colors, with explicit light and dark palette values. The badge backgrounds use a restrained tint of each foreground. Build passed (`BuildProject-Log-20261123-145614.txt`) and RunProject launched on iPhone 17 Pro Max (session `786f8afc00`, PID 60948). Verify group header badges in both appearances on device.

### Remove event-card disclosure indicators — November 23, 2026

Owner screenshot showed disclosure chevrons still present in Feed upcoming-game cards and group upcoming-game rows. The earlier plain button style did not suppress the `List`-managed `NavigationLink` accessory. Replaced the event-card links with plain full-row buttons and explicit navigation destinations, preserving tap-to-open game detail while removing the automatic chevron. Build passed (`BuildProject-Log-20261123-145913.txt`) and RunProject launched on iPhone 17 Pro Max (session `788757c300`, PID 61375). Confirm both chevron removal and row navigation on device.

### My Games status badges — November 23, 2026

Applied the appearance-aware status-chip treatment to My Games rows: Organizing, Going, Awaiting approval, Waitlisted, Place offered, and Cancelled now use distinct semantic colors with matching subtle capsule backgrounds. The Awaiting approval label replaces the raw lowercase `pending` display. Build passed (`BuildProject-Log-20261123-150010.txt`) and RunProject launched on iPhone 17 Pro Max (session `788a6b6880`, PID 61622). Review My Games status badges in both appearances.

### Consistent group visibility badge color — November 23, 2026

Owner noticed Private used different colors in group detail and group discovery. Updated `NativeGroupMetadataChip` so both Private and Public visibility badges use the adaptive `Brand.accent`, matching the existing visibility treatment in group cards and public group summaries. Membership status and role badges retain their distinct semantic colors. Build passed (`BuildProject-Log-20261123-150145.txt`) and RunProject launched on iPhone 17 Pro Max (session `788a6b5f80`, PID 61901).

### Shared category colors and chat role badges — November 23, 2026

Owner clarified that each group category should keep one consistent, distinct color throughout the app. Added shared `NativeGroupCategoryPalette` and reused it for group visibility chips, membership status and role chips, My Groups rows, group discovery/public summaries, member lists, discussion author roles, and chat audience labels. Visibility, active/pending status, and group roles each have distinct light/dark colors; role colors are consistent for the same role across screens. Game chat labels its organizer as Host and shows Host/Player/Invited badges. Series chat shows Owner, Co-owner, Organizer, Member, or Participant badges from the audience role. Build passed (`BuildProject-Log-20261123-150555.txt`) and RunProject launched on iPhone 17 Pro Max (session `7869fd8600`, PID 62604). Verify badge consistency in group details, discovery, discussions, members, game chat, and series chat in both appearances.

### Unified group category colors and game host labels — November 23, 2026

Follow-up to the consistency review: shared visibility colors are now used in group detail, discovery, and public summaries; My Groups renders membership status and role values as palette chips instead of uncolored joined text. Group member rows and discussion author roles use the same role colors. Game-chat audience now displays a Host badge for a single-game organizer; series-chat audience uses Owner, Co-owner, Organizer, Member, or Participant badges based on group role. Upcoming game cards identify their host with a tinted, icon-led label: amber for an individual host and cyan for a group host, with adaptive dark/light colors. Build passed (`BuildProject-Log-20261123-150555.txt` for palette/chat changes; `BuildProject-Log-20261123-150710.txt` for host labels) and latest RunProject launched on iPhone 17 Pro Max (session `7869fd7a80`, PID 62933). Review color consistency and host labels across screens in both appearances.

### Distinguish host and approval colors — November 23, 2026

Owner observed that the individual-host label and Awaiting approval badge both appeared amber. Kept individual Host amber and changed Awaiting approval/Pending to blue in Feed, My Games, and group membership chips. Waitlisted is violet, while group host remains cyan, so adjacent meanings use distinct colors in both appearances. Build passed (`BuildProject-Log-20261123-150948.txt`) and RunProject launched on iPhone 17 Pro Max (session `7869fd8d80`, PID 63326).

### Capacity reduction Preview correction — November 24, 2026

The owner reported that reducing a game from four places to two with three occupied places still failed. First cause was a reference to `game_capacity_fill.party_size`, added by migration 0039, while Preview had only the base capacity-edit schema. After removing that dependency, a second save failed because the old `game_notifications` CHECK constraint does not accept the new `waitlisted`/`confirmed` kinds. The atomic batch now validates live attendance plus active reserved offers after demotion and conditionally emits those notices only when the installed schema supports them. `npm run build:dev` passed. A clean base build then omitted the uncommitted native provider sign-in implementation, so I restored the required `native-auth.ts`, provider verifier/Apple exchange helpers, and Apple revocation support in `auth.ts` alongside the capacity handler. Latest isolated feature Preview is `88c8dbbf` (`https://88c8dbbf.opencourts.pages.dev`); the stable alias `https://feature-play-together.opencourts.pages.dev` serves `/api/games` with HTTP 200. The native authorization route now reaches the expected expired-grant response (HTTP 400) rather than the disabled/not-found response. No migration or Production deployment. Until migration 0039 is installed, the capacity change can save but the new waitlisted/confirmed inbox notice is skipped. Retry sign-in and the capacity reduction on device; verify the displaced group player appears in the waitlist while the host and reserved offers remain.
### App Store readiness handoff — November 23, 2026

Owner reports item 1 (court discovery and game creation) works and has been tested. Treat the primary flow as owner-accepted; do not infer that all detailed permission, DST, retry, or account/archive-race checks were included. The next development batch is Batch 4: two-account game participation and management—join/request, withdraw/leave, host decisions, removal, attendance/capacity, then guests, waitlist/place offers, invitations, edit and recurring games. Keep notification acceptance as the final pass per owner direction. See `IOS_IMPLEMENTATION_WORKLIST.md` and `../docs/IOS_FEATURE_PARITY_CHECKLIST.md` for detailed scope.

### Declined game visibility — November 23, 2026

Owner requested that a declined game no longer appear as upcoming or actionable for the affected account. The shared All/My Games feed and Find Games API exclude games for a viewer whose join request is `rejected` or `removed`; My Games retains those records under Cancelled/history. Public discovery remains available to other accounts. `tests/games.test.ts` covers All/My Games feeds, Find Games and schedule history behavior.

### Top navigation capsule spacing — November 23, 2026

Added balanced horizontal inset to the leading Play Together and Courts navigation labels so their text and symbols do not sit close to the capsule edge. Verify the toolbar appearance in light/dark mode and on compact-width devices.

### My Games history filter visibility — November 23, 2026

The native My Games screen already requested the `cancelled` schedule view, but its five filters were in a horizontal scroll row; on iPhone, History was offscreen after Upcoming, Requests and Waitlisted. Replaced that row with a visible three-column grid and renamed the user-facing filter to History. The website My Games filter uses the same History label. This view includes host-cancelled games, declined/expired requests, removals and games the player left. Build and visual acceptance remain to be recorded.
### Standalone capacity and host approval — November 23, 2026

Owner clarified participation and guest rules. Standalone public/unlisted games: capacity increases leave pending join requests pending until the host individually approves players. If capacity is reduced below attendance, the latest confirmed player(s) are moved to pending host approval and notified; a later capacity increase still does not auto-approve them. Group games: increasing capacity automatically confirms eligible active-member waitlist entries in original request-time order, only up to available places; no confirmation toggle is required, and stale pending game-join requests are excluded. If reducing capacity moves out more attendance than the capacity reduction requires, earlier existing waitlist requests receive the available place first; newly displaced members are added at the back of the waitlist and notified. They receive a second notice if later confirmed. Reserved offers remain protected. In group games the Owner, Co-owners, and Organizers can add their own guests without approval when space is available, and can approve/reject another member's guest requests. Open-game hosts can add their own guests without approval; insufficient capacity returns a clear no-space message. Guest-decision permission does not grant organizers broader game edit/cancel/remove rights.

Website parity check: `src/GameSettings.tsx` uses the same `/games/:id/edit-preview` and `/games/:id/edit` endpoints and server policy as native iOS, so clients share these capacity/approval rules. Website preview now identifies affected players, shows group waitlist promotions, explains pending standalone approval, and allows capacity decreases below current attendance when the eligible players will be moved. Updated `public/play-together-help.html`, `public/terms.html`, and `public/privacy.html` to replace obsolete policy wording and explain the current rules. These changes are local only; no Preview deployment or device acceptance has occurred.

Native participation now decodes a dedicated `canManageGuests` permission, so an assigned group Organizer who is not the game Organizer sees and can decide guest requests without receiving pending join approvals or wider game-management controls. Game details now fetch the existing chat unread count and show a compact unread badge beside “Open conversation”; this uses the same room route for standalone game chats and group series chats and refreshes when chat closes. Opening chat retains the existing visible-message read behavior.

Local validation for the prior native slice: Xcode BuildProject succeeded at `BuildProject-Log-20261123-160306.txt`. Website/functions `npm run build` succeeds. `tests/game-chat.test.ts` + `tests/groups.test.ts` pass 256/256, including capacity-reduction demotions, FIFO refill, notifications and preview/version guards. Full suite currently passes 725/732; seven unrelated failures remain in native provider/auth, court-grouping expectations and geocode expectations (see current `npm test` output). No Preview deployment or device acceptance has occurred. Still verify standalone host approval on two accounts; group FIFO fill and role-scoped guest decisions; own guest additions and no-space feedback; unread indicator for standalone and series chats, clearing after reading; then deploy to Preview and perform device acceptance.


## Guest request authorization and full-capacity recovery — November 23, 2026

Current permission contract: in group games, group Owner, Co-owner and Organizer can see and approve/reject pending guest requests; those same roles can add their own guests directly without approval when they have confirmed their playing place and enough capacity is available. Other approved group members can request guest places. In standalone games, only the game host can directly add guests or approve/reject guest requests. Direct guest additions do not go through approval. Guest decision permission does not grant broader game edit/cancel/remove powers.

`NativeGameParticipation.swift` shows a pending-request count on Guest places to authorized managers. If a request approval fails because the game is full, an alert says the request remains pending and directs someone with game-capacity permission to increase capacity. A group Organizer without game-management permission is directed to ask a group Owner or Co-owner. If an authorized owner/manager’s direct guest addition fails for capacity, an alert says no guests were added and directs someone with capacity permission to increase capacity; a group Organizer without game-management permission is directed to ask a group Owner or Co-owner. These capacity-error paths preserve the disclosure and scroll position; they avoid clearing and reloading the participation subtree before presenting the alert. Backend batch updates remain atomic, so a failed approval does not partially add guests or mark the request approved.

Backend role checks are deployed to the existing feature Preview branch, deployment `f6939c04` (`https://feature-play-together.opencourts.pages.dev`). No migration was needed; production was not deployed or changed. Xcode BuildProject passed after the native alert/focus fix (`BuildProject-Log-20261123-234525.txt`). The owner’s screenshot confirmed the count badge and pending request but showed the previous inline capacity error; therefore the latest alert presentation and scroll preservation still require installation and physical-device acceptance. Two-account verification of group-role and standalone-host boundaries remains open. Help, Privacy and Terms were updated to reflect the same access and capacity rules. See `IOS_IMPLEMENTATION_WORKLIST.md` and `../docs/IOS_FEATURE_PARITY_CHECKLIST.md`.
## Additional iOS Preview notification accounts — November 24, 2026

Owner requested native notification access for `bigdataanalalytica@gmail` and
`howitech101@gmail`. Development D1 resolved the active matching accounts as
`Big Data Analalytica` (`aa1ad2d4-e948-4a5e-9af5-e846facf6681`, stored Google
identity `bigdataanalytica@gmail.com`) and `How Tech`
(`44c2b9bd-23e2-49b8-9e6c-e452952f4e60`). Both IDs were added to the exact
`NATIVE_PUSH_ALLOWED_PLAYER_IDS` list on Preview Pages and the dedicated APNs
sender, retaining `sam test`. Pages deployment `49729ffc` is active on the stable
feature alias. Sender version `59ba2c83-32f9-44ea-90fd-9be8528a4af9` is live;
its APNs secret binding and sandbox gates remain present. Preview readiness
remains true; browser push is false and Production is unchanged. Each account
must opt in on its own iPhone and register it. No push was sent; actual device
registration, receipt and tap remain unverified for both.

## Capacity-demotion notice and request timestamps — November 24, 2026

The owner reports that a player demoted after reducing game capacity appeared under Join requests but received no notice. The backend inserts a `waitlisted` game notification only when the installed `game_notifications` schema accepts that kind. Preview D1 had migrations `0036_members_only_group_games.sql` and `0039_game_capacity_notifications.sql` pending; thus the move succeeded while its inbox notice was skipped. Both migrations are now applied to development/Preview D1 (`opencourts-dev`, database `cae4849c-3e99-4945-9d70-bef7b48707ce`), and the migration ledger reports no pending migrations. The notification-kind constraint and `push_event_game_notifications` trigger were verified remotely. No Production change was made. Push alerts additionally require an opted-in, registered device with iOS notifications authorized. The fix is deployed to the feature Preview alias as `c27ca0df`; the already-missed event was not backfilled, so verify the next capacity demotion end-to-end.

Host join-request and guest-request endpoints now return each pending request's `created_at` as `requestedAt`; native and website host rows show the localized date and time below the requester. Capacity-demoted standalone players receive a fresh request timestamp at the moment they are moved into pending approval, so the displayed time reflects when the host needs to review them. Xcode BuildProject and `npm run build:dev` passed. Physical-device display and two-account notification acceptance remain pending.

Follow-up for request approval retries and queue timestamps: the participation availability endpoint now reports authoritative available places for standalone as well as group games, preventing the standalone host UI from relying on stale game-card capacity. Approve is idempotent for an already-completed approval but now returns a conflict if the request is no longer pending or its update did not apply. Native approve/reject keeps the request sections visible while permission/preflight and the server action run, preserving the host's context. Waitlist rows now return `requestedAt` and display “Requested [date and time]” in native iOS; the backend and UI build passed. Latest Preview deployment is `05bf7a71` at `https://feature-play-together.opencourts.pages.dev`; Production is unchanged. Xcode BuildProject passed (`BuildProject-Log-20261124-092948.txt`) and `npm run build:dev` passed. Retest approval after capacity is restored, plus timestamp display/order in standalone and group waitlists and join requests, on device/two accounts.

Group-capacity behavior audit (November 24): verified in `game-edit.ts` and `group-game-access.ts`. A capacity decrease calculates the number of places to release including active reserved offers, orders confirmed non-host parties newest-first by `joined_at`, then atomically removes the displaced player from attendance and inserts them into `game_waitlist` with a new request time. Each displaced player receives a `game_notifications` row of kind `waitlisted`; migration 0039's trigger creates the inbox/push event, and the APNs template says “A capacity change moved you out of a confirmed place.” Active group membership is required for waitlist eligibility and event visibility. Owners and Co-owners can manage group games; an Organizer can manage the game they organize. Preview has migration 0039 applied, so its notification schema supports this event. This verifies the implementation path; two-account device confirmation of actual notice delivery after a group capacity reduction remains open. Push delivery still depends on device registration, category preferences, and iOS notification permission.

### Feed game-card host attribution — November 24, 2026

Feed game cards now show the game organizer's avatar inside the attribution chip. Standalone games read “Hosted by [organizer name]”; group games read “By [group name]” with the organizer's avatar. The feed DTO now includes the organizer ID needed to load the photo through the existing authenticated, game-scoped media permission check; users without permission to view that photo see the existing initials fallback. Xcode BuildProject passed (`BuildProject-Log-20261124-094037.txt`) and `npm run build:dev` passed. Preview `1a7d4e00` is live at the stable feature alias; Production unchanged.

Owner's device screenshot showed that the chip avatar overflowed its badge because `NativeAccountAvatarBadge` retained a hard-coded 30-point internal size despite its smaller caller size. The badge now takes the requested size and scales its initials accordingly. Latest Xcode BuildProject passed (`BuildProject-Log-20261124-094559.txt`); no backend change or redeployment was needed. Device visual review remains pending.

## Notification status endpoint and preference persistence — November 24, 2026

The iPhone status check returned HTTP 403 with `Please refresh and try again.` This is the API's CSRF rejection. The app requests `GET push/native/settings`, which must return before CSRF checks; Preview was executing the older generic push handler. Deployed the corrected feature Preview route as `5f868e73` at the stable feature alias. No iOS reinstall is needed for this server-side fix.

No timed/background code resets account-level `notification_preferences.push_enabled`; only explicit preference changes write it to false. However, APNs registrations are tied to an iOS auth session. Sessions expire after seven days; logout/revocation deletes the registration, as does APNs invalid-token feedback. Delivery can therefore stop and the device registration disappear while the account preference stays enabled. The latest iPhone screenshot also shows OS permission `Not requested`, so this phone has not completed permission and APNs token registration. Keep account opt-in, OS permission and device registration as distinct states. Next product decision: define the intended session/device lifetime and behavior after reauthentication. No account preference changed and no notification was sent during this investigation.

## Series-chat unread badge and outgoing label contrast — November 24, 2026

Group-details Series chat now emphasizes unread messages with a filled chat icon, red unread dot, semibold title, and a high-contrast badge showing the unread message count. VoiceOver announces the count. In chat, the outgoing message author label “You” now uses white text to remain legible on the dark green outgoing bubble in light mode. Xcode build and device visual review are pending after the latest contrast correction; unread clearing also needs device confirmation.

The combined unread-badge and light-mode contrast changes now build successfully (`BuildProject-Log-20261124-094954.txt`).

## Chat sender avatar size — November 24, 2026

Reduced incoming-message avatars from the default 40 points to 24 points and passed the size into the avatar badge itself, preventing its internal view from overflowing. Xcode BuildProject passed (`BuildProject-Log-20261124-095308.txt`). Confirm the updated scale on device.

## Unread chat and discussion indicators — November 24, 2026

Applied unread chat emphasis to the group Series chat row and standalone game conversation entry: filled chat icon with red dot, semibold entry text, unread-count capsule, and adaptive badge text (black on lime in dark mode; white on lime in light mode). Unread chat notifications in the inbox now also carry a “NEW CHAT MESSAGE” capsule. Group Discussions now shows a red dot when the signed-in member has unread `discussion_post` announcements for that group; selecting Discussions marks those announcement notification IDs read through the existing `games/notifications/read` route. The existing total discussion count remains separate. Inbox-status fetch failure is non-blocking and does not prevent group details/discussions from loading. Xcode BuildProject passed (`BuildProject-Log-20261124-100645.txt`). Physical-device light/dark appearance, discussion dot/read clearing, chat unread clearing, and notification availability remain to be verified.

Chat avatar screenshot follow-up (November 24): reduced incoming sender avatars from 24 pt to 20 pt. Xcode BuildProject passed (`BuildProject-Log-20261124-101154.txt`). Confirm the visual balance on the owner's iPhone.

## Owner acceptance update — November 24, 2026

The owner reports that everything in the current iOS validation round works fine. This accepts the previously pending device checks for unread chat/discussion indicators and read clearing, 20 pt chat avatars, capacity/waitlist behavior and notification flows as owner-tested. Treat this as owner-reported acceptance; no new automated test run or separate instrumented two-account verification was performed in this update. No further development item was reported as blocking this slice.

## App Store Inbox mockup captures — November 24, 2026

Created polished Inbox mockup captures on the iPhone 18 Pro and iPad Pro 13-inch (M5) simulators using the existing `--app-store-screenshots` launch argument and local sample game/group data. The capture initially exposed a real presentation issue: Inbox still requested `games/notifications` from the Preview service and displayed “Game service is unavailable.” To make the mockup deterministic, a temporary screenshot-only Inbox notification fixture was added; screenshot mode also exposed Inbox while signed out and hid its explanatory footer. After capture, those temporary changes were removed from `NativeNotifications.swift`, `ScreenshotMockContent.swift` and `PlayTogetherView.swift`. The mockup code is not part of the current source. The existing screenshot-mode framework and its launch argument predate this Inbox-specific cleanup and remain in the project; confirm their Release behavior before archiving.
Created polished Inbox mockup captures on the iPhone 18 Pro and iPad Pro 13-inch (M5) simulators using the existing `--app-store-screenshots` launch argument and local sample game/group data. The capture initially exposed a real presentation issue: Inbox still requested `games/notifications` from the Preview service and displayed “Game service is unavailable.” To make the mockup deterministic, a temporary screenshot-only Inbox notification fixture was added; screenshot mode also exposed Inbox while signed out and hid its explanatory footer. After capture, those temporary changes were removed from `NativeNotifications.swift`, `ScreenshotMockContent.swift` and `PlayTogetherView.swift`. The remaining screenshot fixture framework is enclosed by `#if DEBUG` and excluded from Release compilation.

Captured artifacts from the Xcode device-interaction session:

- iPhone 18 Pro Inbox: `/var/folders/f9/zp9bxcn162s728_11yqvm6d00000gn/T/ActionArtifacts/1CC82DB5-4338-4F21-93C5-12A8315EEC18/DeviceInteractionSynthesize/Final Inbox Screenshot-13_47_32_903-screenshot.png`
- iPad Pro 13-inch (M5) Inbox: `/var/folders/f9/zp9bxcn162s728_11yqvm6d00000gn/T/ActionArtifacts/1CC82DB5-4338-4F21-93C5-12A8315EEC18/DeviceInteractionSynthesize/iPad Inbox Screenshot-13_49_56_541-screenshot.png`

These are simulator presentation mockups using sample data, not captures of live user notifications. The Inbox service failure was subsequently reproduced and fixed as recorded in “Inbox 503 root cause and Preview fix” below. App Store release remains blocked by the signing, privacy, production configuration and TestFlight gates below.

## Inbox 503 root cause and Preview fix — November 24, 2026

Reproduced the failure on a normal signed-in iPhone 18 Pro simulator run with no screenshot launch arguments. `GET /api/games/notifications` returned HTTP 503; the DEBUG API origin was the feature Preview alias. Cloudflare Worker logs traced it to D1 rejecting the chat-unread SQL assembled by `chatInbox`: `near ")": syntax error at offset 3766`. A new capacity-demotion chat-access `OR` clause in `chatAccessSql` had already closed its parenthesized branch, while the old closing-parenthesis sequence remained. The generated SQL had one extra close parenthesis, so the whole notifications aggregate failed even when the player had no unread chats.

Removed the redundant closing parenthesis in `functions/lib/game-chat.ts`. Also clear the prior Inbox error at the start of `load()` in `ios-app/NativeNotifications.swift`, so a retry shows its loading state without a stale error card. The generated chat-inbox SQL now passes SQLite syntax parsing; `npx tsc -p functions/tsconfig.json --noEmit` and full `npm run build:dev` passed. Xcode BuildProject passed at `BuildProject-Log-20261124-141532.txt`.

Published code-only to existing feature Preview as `6b0d828a-3e8b-4565-a6c8-57dab2fd25d9` (`https://6b0d828a.opencourts.pages.dev`), now served by `https://feature-play-together.opencourts.pages.dev`. Remote `opencourts-dev` migration status reported no pending migrations. Wrangler logs after publication show authenticated `GET /api/games/notifications` returning `Ok` repeatedly, with no D1 syntax exception. Normal-launch iPhone 18 Pro simulator verification then loaded all four current notifications (4 unread) with no error and no screenshot launch arguments. Evidence: `/var/folders/f9/zp9bxcn162s728_11yqvm6d00000gn/T/ActionArtifacts/E693ECCA-0C13-4DC3-B23B-69B22D9502A1/DeviceInteractionSynthesize/Verify Preview Inbox Fix-14_18_19_177-screenshot.png`, with matching hierarchy/logs. No read actions or destination opens were performed. Production, production data/configuration, credentials, migrations and App Store signing were not changed. App Store readiness remains subject to the independent release gates below.
# Capacity demotion preserves chat access — November 24, 2026

Capacity reductions remove the former confirmed-player row, which previously triggered the same chat exclusion used for a voluntary departure. Added migration `0040_capacity_chat_access.sql` and a capacity-demotion grant written atomically with the move. Standalone game chat, its participant list and message notifications now recognize the grant; group series chat treats it as attendance so maintenance does not age the player out. Explicit leave, reject or host removal clears the grant; existing active-group-membership and block checks still apply. Migration 0040 also backfills existing `waitlisted` notices. Functions TypeScript check passed. Production needs migration 0040 before deploying this code; no test suite or remote environment was changed.

## Production-readiness work started — November 24, 2026

Production support for native provider sign-in and APNs is now present in local server code behind new default-off flags `NATIVE_AUTH_PRODUCTION_ENABLED` and `NATIVE_PUSH_PRODUCTION_ENABLED`. APNs production additionally requires `APNS_ENVIRONMENT=production`, the app topic, `NATIVE_PUSH_PRODUCTION_READY=true`, the sender gate and a production community configuration; the provider switches to Apple's production APNs host. Sandbox tester restrictions remain. Swift now takes APNs environment/topic from the capability response instead of hardcoding sandbox. Backend TypeScript check and Xcode BuildProject passed (`BuildProject-Log-20261124-102853.txt`). No tests, production secrets, configuration, migrations or deployments were changed.

This is not release-ready yet. Current Xcode target settings report `CODE_SIGN_IDENTITY=Apple Development`; no signed Release archive has been validated with an App Store distribution profile. Xcode derives the APS environment from the selected provisioning profile, so inspect the signed archive's effective entitlement rather than treating the source value as final. Production still needs the reviewed native-auth/APNs configuration and server migrations/deployment; no Production change is authorized by this local review. `PrivacyInfo.xcprivacy` now lists collected data and includes precise location because the app sends GPS coordinates for discovery; reconcile all manifest entries with actual collection and App Store Connect answers. Next: create and inspect a signed Release archive with the intended distribution profile, settle production service rollout, finish privacy/export/store metadata, capture final screenshots from that candidate and complete staged TestFlight acceptance.

## Release candidate review — November 24, 2026

Added `NSLocationWhenInUseUsageDescription` because `OpenCourtsStore` requests foreground location and uses its coordinates in court/game discovery requests. Updated `PrivacyInfo.xcprivacy` to declare `NSPrivacyCollectedDataTypePreciseLocation` as well as coarse location. A Release compile exposed an unconditional reference to the Debug-only `ScreenshotMockContent` helper in `CommunityAPI`; moved sanitization behind `#if DEBUG` and left Release using the original response bytes. Release simulator build and generic-device unsigned archive passed with code signing disabled. The Release compiler warning for the unused `selectedID` binding in `NativeCreateGame` was also removed. No signed App Store archive, upload or Production operation was performed.

The previous iPhone/iPad Inbox captures were temporary Xcode artifacts and used local sample content. Copies now live at `AppStoreScreenshots/Drafts/inbox-iphone-18-pro-sample-content.png` and `AppStoreScreenshots/Drafts/inbox-ipad-pro-13-sample-content.png`; the accompanying README marks them as drafts, not final store screenshots. Release source excludes screenshot fixtures and response sanitization under `#if DEBUG`. Final screenshots still need to come from the reviewed Release candidate.

### Production-readiness re-audit — November 24, 2026

Fixed four regressions during the release review: native game-invite search referenced an unavailable SQL alias; capacity edits could demote attendance based on stale occupancy; public game results exposed organizer IDs; and court venue grouping combined courts with different surface/lighting. Capacity updates now fail atomically if occupancy changed after review, public results omit organizer IDs while authenticated Play Together feed retains them, and grouping respects court attributes. Test fixtures were brought up to date for migration 0038 and explicit APNs sandbox readiness.

Verification: `npm test` passed 733/733 (34 files), `npm run build:dev` passed, and Xcode BuildProject passed (`BuildProject-Log-20261124-150103.txt`). Screenshot fixture code remains Debug-only and the shared scheme has no screenshot launch argument. This does not constitute signed distribution archive verification.

Still blocked from submission: current signing resolves to Apple Development; no App Store distribution profile/archive has been verified, and the checked-in APNs entitlement says development. Production auth/APNs configuration and migrations are not deployed. Privacy answers, age/export compliance, store metadata, full-app final screenshots and TestFlight/device acceptance remain open. Production was not changed.

## Preview chat-access deployment and release readiness review — November 24, 2026

The owner clarified that a player who was confirmed and is moved to the waitlist
by a capacity reduction should retain game/series chat access and count as having
participated; only an explicit host removal, rejection or the player's own leave
should revoke that access. The standalone and group-series checks use a persistent
capacity-demotion grant. Migration `0040_capacity_chat_access.sql` backfills
existing `waitlisted` notices. It was applied only to isolated Preview D1
`opencourts-dev` (`cae4849c-3e99-4945-9d70-bef7b48707ce`) after recording Time
Travel bookmark `000000d6-00000bf9-0000512d-b3738af917d955c26bdc740d9de42789`.
The migration ledger reports no pending changes. Pages Preview deployment
`9784ab6d` is live at `https://feature-play-together.opencourts.pages.dev`;
`GET /api/games` returned HTTP 200. Production was not deployed or changed.
Retest capacity demotion, retained standalone/series chat access, explicit host
removal, and new message delivery with two accounts before closing acceptance.

The current iOS build succeeds (`BuildProject-Log-20261124-103500.txt`). Fixed
the Swift concurrency warning by making the presentation hint independent of
the MainActor extension; replaced deprecated `Locale.isoRegionCodes` with
`Locale.Region.isoRegions`; and added a launch-screen initial view controller.
The next warning-filtered build has no compiler/storyboard warnings. The Issue
Navigator still shows a stale storyboard warning from its earlier result and a
fresh generic “Update to recommended settings” configuration warning. Did not
apply suggested project-wide settings automatically because that may affect
deployment, signing or compiler behavior; review the individual Xcode changes.

The app is **not ready to submit to the App Store**. `PrivacyInfo.xcprivacy` now
declares name, email, coarse and precise location, messages, photos/videos, user
ID, device ID and other user content. Complete the source/SDK privacy inventory
and reconcile those entries with the Privacy Policy and App Store Connect
privacy answers. Release build settings report Apple Development with automatic
signing; no signed App Store distribution archive or effective archived APS
entitlement has been verified. Production native-auth and APNs gates remain
default-off/unverified; no Production secret/configuration was changed. Finish
distribution signing/archive validation, production service readiness, privacy
and store metadata/export answers, final screenshots and TestFlight acceptance
before submission. No App Store Connect upload or Production deployment was
performed.

## Feature graphic refresh — November 24, 2026

Updated `AppStoreAssets/OpenCourts-iOS-feature-graphic.png` to show the app's actual saved Courts/Map, Find Games and Groups screenshots. The screen panels are composited from `AppStoreScreenshots/iPad/01-courts-map-reference.png`, `02-find-games-reference.png` and `03-groups-reference.png`; no interface screens were generated or redrawn. The graphic remains 1920×823 and keeps the OpenCourts brand lockup. These source captures contain demonstration content, so treat the composite as promotional artwork and review the content before submission.

## Isolated iOS Production sign-in gate — November 24, 2026

Added a dedicated `NATIVE_AUTH_PRODUCTION_ENABLED` path for exact Production-origin native provider challenge/exchange requests and native bearer account actions (`/api/auth/me`, logout and logout-all). It requires `AUTH_ORIGIN=https://opencourts.us`, Pages branch `main`, `PLAY_TOGETHER_ENVIRONMENT=production`, the dedicated flag and the Production database binding. This path does not require or modify `PLAY_TOGETHER_ENABLED` / `PLAY_TOGETHER_PRODUCTION_ENABLED`; web authentication and community routes continue through their existing shared gates. No existing environment variables, secrets, Production database, provider credentials or hosted deployments were changed.

Validation: `tests/native-auth.test.ts` passed 15/15, including a new case proving the native Production challenge works with only the native flag while website `/api/auth/me` remains 404. Backend TypeScript check and `git diff --check` passed. This is a **local code change only**, not live activation. Before Production login can work, deploy this isolated handler change without replacing unrelated website assets/routes, add the new non-secret `NATIVE_AUTH_PRODUCTION_ENABLED=true` Production variable (preserving all existing variables), apply only the required native-provider schema (`0035_native_provider_challenges.sql` and `0038_native_provider_linking.sql`) through an approved migration procedure that does not apply unrelated pending migrations, and verify Google/Apple provider credentials and a real native sign-in. The existing D1 migration runner would apply all pending migrations after 0033, including unrelated website/community changes, so do not run it as-is for this narrow rollout. General Play Together APIs remain governed by their existing Production gates.

Rollout preflight after owner authorized continuing (November 24, 2026): read-only Wrangler inspection confirmed the active Pages Production deployment is `f182d62b` from `main` source `45a9bf8`; the local iOS feature branch is `39d56e4` based on `22c0e9f` and differs from `main` by 144 files. Production D1 `opencourts-courts` has migrations through `0033`; Wrangler lists `0034`–`0040` pending. The standard D1 migration command would therefore also apply unrelated `0036`, `0037`, `0039`, and `0040`; it was not run. No safe Pages Functions-only deployment mechanism or reviewed selective migration ledger procedure was established in this pass, so no deployment, D1 write, new Production variable, existing variable change, or secret operation was performed. The isolated source change is ready for a narrow release artifact based on current Production source; do not deploy the feature branch wholesale. Website authentication and current Production remain unchanged.

### Native Production sign-in rollout completed — November 24, 2026

The native-only sign-in rollout is now live. Built from the active Production `main` source (`45a9bf8`) in an isolated scratch checkout and backported only the native-auth handler plus native provider verification/linking modules. Cloudflare Pages deployment `51a0f14b-1c69-4db2-af8d-3e0ece6cc833` is Production on `main`; no feature-branch website changes or static assets were included. Added only the non-secret Production flag `NATIVE_AUTH_PRODUCTION_ENABLED=true`; all existing environment variables and secrets were left unchanged. Applied only native-auth D1 migrations `0034_native_auth_development.sql`, `0035_native_provider_challenges.sql`, and `0038_native_provider_linking.sql`; Wrangler recorded all three as applied. No unrelated migrations were run.

Website authentication remains on the existing cookie-based path and its existing gates. Native bearer-session access is isolated behind the new flag and exact Production origin/branch/environment checks. The account identity is shared when the user signs in with the same verified Google or Apple provider identity; matching email by itself does not merge identities. Safe live checks confirmed the new deployment is Production, `/api/auth/me` responds without a session, and the provider challenge route does not resolve on GET. No synthetic Production challenge, provider exchange, account mutation, or provider secret inspection was performed. Production Apple/Google configuration values were not changed; a real device sign-in remains the final acceptance check and requires valid existing provider credentials.

Verification on the isolated Production-source candidate: focused `tests/native-auth.test.ts` passed 15/15; `tsc -p functions/tsconfig.json --noEmit` and `tsc -b` passed; `CF_PAGES_BRANCH=main npm run build:pages` passed, including Production policy/deletion-page and bundled map-worker checks. The build reports Vite's existing large-chunk advisory. New iOS build can use the existing Production API base URL; the owner plans a clean archive and App Store upload. App Store distribution signing, archived `aps-environment=production`, privacy/store metadata, final full-app screenshots, and TestFlight/device acceptance remain separate release gates.

This completed rollout supersedes the earlier local-only/preflight status above. Production website auth settings and existing secrets remain unchanged.

## iOS app icon unread badge and closed-app APNs — November 24, 2026

The app now mirrors the Inbox unread count to the iOS icon after successful inbox refreshes, on the app's active refresh, and after read actions. It clears the badge on sign-out/account change and serializes updates to prevent stale writes. Notification Settings exposes the iOS badge permission and links to iPhone Settings. The count follows the existing Inbox scope: unread, visible items among the newest 100.

The APNs payload includes `aps.badge` with that same newest-100 unread count (0–100; zero clears the badge). Inbox assembly is shared between the Inbox API and APNs delivery. Badge-count failure does not block an otherwise authorized alert. Builds recorded in the implementation history passed; physical-device acceptance remains outstanding.

### Current Production state

- Production D1 `opencourts-courts` has only the selectively applied `0037_native_push_registration.sql` migration for this feature; the `native_push_devices` table and session-revocation trigger were verified. Pending `0036`, `0039`, and `0040` were not applied.
- Production Pages deployment `e85c53b4-52cf-40d6-8029-4bfe296a25c4` (`main`, source `45a9bf8`) includes native-push routing. Its `NATIVE_PUSH_PRODUCTION_ENABLED` gate is absent/default-off, so registration is unavailable. An unauthenticated 401 check did not verify authenticated registration.
- Isolated Worker `opencourts-apns-production` has the `APNS_PRIVATE_KEY` secret and `APNS_KEY_ID` / `APNS_TEAM_ID` variables. A temporary preflight imported the key and signed a JWT; that code was removed. Normal Worker version `34c3a3b3-4d25-41bc-a527-f179daa8eda4` is deployed.
- Worker gates `NATIVE_PUSH_PRODUCTION_ENABLED`, `NATIVE_PUSH_PRODUCTION_READY`, and `APNS_SENDER_ENABLED` are all false. The preflight did not contact Apple APNs; no Production APNs notification has been sent. Closed-app badges are not live.
- The existing `opencourts-push-production` browser Web Push Worker, its VAPID secret, website authentication settings, and existing Production secrets were not changed by this rollout.

### Remaining operator steps

1. Check the exact App Store/TestFlight archive has distribution entitlement `aps-environment=production` and bundle topic `us.opencourts.ios`. Install on a physical iPhone, allow Notifications and Badges in iOS Settings, sign in, and opt in.
2. For registration-only acceptance, set only Production Pages `NATIVE_PUSH_PRODUCTION_ENABLED=true`. Keep the isolated Worker gates false. Verify authenticated registration from the app and `/api/push/native/settings` returns `available=true`, `deliveryAvailable=false`, with the current device registered. Do not treat an unauthenticated 401 as this check.
3. Before sending, review the APNs Worker code and its D1 queries against the deployed Production schema, including its waitlist refresh. Pending migrations `0036`, `0039`, and `0040` are not automatically required; apply only a specifically reviewed dependency, in isolation. Do not batch-apply unrelated migrations.
4. The signing preflight does not prove Apple accepts the key/team pairing. Validate with a controlled, explicitly authorized TestFlight device/provider request. Before enabling the scheduled sender, review pending APNs delivery rows: once enabled, it may send all eligible queued rows, not only a test notification.
5. After registration, schema, and provider checks pass, deliberately enable Pages `NATIVE_PUSH_PRODUCTION_ENABLED=true` and Worker `NATIVE_PUSH_PRODUCTION_ENABLED=true`, `NATIVE_PUSH_PRODUCTION_READY=true`, `APNS_SENDER_ENABLED=true`. Keep APNs private credentials only on the isolated sender Worker. Do not modify browser Web Push, website auth, or existing Production secrets.
6. On a physical TestFlight device, verify an authorized event updates the badge with the unread count while backgrounded and force-closed; verify read/clear behavior and that sign-out/session revocation prevents further delivery. Inspect APNs responses and delivery records.

Rollback by disabling Worker `APNS_SENDER_ENABLED` and `NATIVE_PUSH_PRODUCTION_READY` first. Disable the Pages registration gate as well if new registrations must stop. No production gate, migration, or secret was changed by this documentation update.


## App Review and moderation policy handoff — November 25, 2026

Privacy and Terms pages disclose automated screening for game/series chat and group discussions, OpenAI primary and Cloudflare Workers AI fallback processing, provider retention caveats, rejection behavior, and possible false positives. The updated pages first appeared on Preview deployment `54ab899e-4d31-471a-a440-33a94372d556`; Production rollout is recorded below.

Before App Review, verify the policy URL/version and App Privacy answers in App Store Connect account for data sent to moderation providers. Give reviewers a dedicated account or dependable access instructions and seed game/chat content in App Review Information. Do not provide personal Google or Apple credentials.

The isolated candidate build passed. The policy-page Playwright test could not launch Chromium in the current macOS sandbox; direct HTTP checks were used after deployment. Authenticated provider/fallback/quota/fail-closed checks remain open. The backend/policy work itself does not require a new binary, but the native HTTP 422 retry-state fix requires a new iOS build for released users.


## Native discussion moderation rejection fix — November 25, 2026

Owner screenshot showed the New discussion composer retaining a 422 moderation rejection as an ambiguous “submission may already have been posted” retry. In `ios-app/NativeDiscussionComposer.swift`, HTTP 422 now clears the session retry attempt, restores the original title/body into the editable form, keeps composer access enabled, and displays the server's red rejection message. Other failures remain in the existing uncertain-retry flow. Xcode BuildProject passed (`BuildProject-Log-20261125-082444.txt`); install a fresh build and verify a rejected new post and reply both become editable with the red explanation and are absent from the discussion; this client-only fix requires a new binary for App Store users.

## Moderation Production rollout — November 25, 2026

Production Pages deployment `bf955783` (`https://bf955783.opencourts.pages.dev`, branch `main`) deployed the moderation-only server/policy artifact. D1 migration `0041_content_moderation.sql` was applied alone to `opencourts-courts`; at that time, 0036, 0039 and 0040 were pending and untouched. Those three migrations were later applied on November 26 as recorded in “Production migration root-cause correction.” Production `OPENAI_API_KEY` was verified encrypted/present; its value and all existing secrets were left unchanged. Production Privacy/Terms returned HTTP 200 with the new disclosure. Verification on the isolated production-baseline candidate passed 77 game-chat/discussion tests, 8 moderation tests, and both development and release builds; provider responses were mocked. Authenticated live Production/provider/fallback/quota checks remain to be done. This backend/policy release does not require a new binary, but the native 422 retry UX change does.

APNs remains disabled and separate. Production native registration/sender gates were not changed by the moderation rollout; no APNs notification was sent. The current release checklist records the remaining APNs enablement sequence.

## Production moderation availability follow-up — November 26, 2026

The owner reports a message-moderation-unavailable error. Read-only Cloudflare inspection found that current Production Pages deployment `7709c1b0` (branch `main`, source commit `3e69963`) is newer than the moderation rollout `bf955783` and is based on code that does not contain `functions/lib/content-moderation.ts` or import `moderateUserContent` from the game-chat handler. The moderation implementation is present on the separate release/feature history (`740daa1` / `101d96b`). This is a Production deployment drift: the latest main-based deployment replaced the moderation-enabled artifact with one that omits the moderation gate. The current deployment therefore cannot be assumed to enforce the moderation behavior documented above.

Production secret inventory was checked by name only: encrypted `OPENAI_API_KEY` is present. Its value was not read or changed. Presence does not establish that the key is valid, funded, or reachable. The exact 503 text in the moderation implementation is emitted only when the text/provider/quota path fails closed, but the latest main-based deployed source lacks that implementation; without an authenticated request trace, this report cannot yet be tied to a specific provider failure. No live message was submitted and no user data was touched.

Historical next action from November 26, superseded by the moderation restoration below, native session repair, and November 27 AI binding repair recorded at the top of this handover. Authenticated Production send/reject/fallback acceptance is still pending.

## Moderation restoration and fallback — November 26, 2026

Restored the moderation middleware on an isolated candidate based on current Production source `3e69963`; no unrelated feature-branch backend changes or front-end application changes were included. The candidate screens standalone/series game-chat sends and group-discussion post/comment/edit writes before persistence. D1 migration `0041_content_moderation.sql` was already applied in Production, so no migration was rerun. The moderation-only Production Pages deployment was `d3b6d6d3-fb0a-4b06-b16e-9c2ce48d0458`; it was followed by native auth/session deployment `e7516465` and then the AI binding repair `6cb8a410` (current Production). Production Privacy and Terms disclose automated provider screening and fallback processing.

Correction to the original inspection: I initially misread the root-level `[ai]` entry as a Production binding. The downloaded Pages configuration had `[ai]` for Preview but no `[env.production.ai]`; Pages bindings are environment-specific ([Cloudflare Pages bindings documentation](https://developers.cloudflare.com/pages/functions/bindings/)). This left Production without the Workers AI fallback even though Preview had it. Read-only Production quota aggregation for November 27 showed OpenAI reservations but no Workers AI reservations, consistent with the missing fallback; those counts are not attributable to a particular user or message. Added `[env.production.ai] binding = "AI"` to the downloaded Pages config and deployed Production `6cb8a410-a8ad-4054-8942-9fe7a66fcdf5`. Downloading the Pages config again confirmed both the root Preview `[ai]` and `[env.production.ai]` entries. The fallback remains OpenAI first, then Cloudflare Workers AI (`@cf/meta/llama-guard-3-8b`) when OpenAI errors or its reservation is unavailable. The OpenAI secret value was not read or changed; no other secret, migration, account, or message record was changed.

Candidate `npm run build:release` passed, including TypeScript compilation and Pages production artifact checks. Wrangler compiled the Functions bundle and deployed the Production artifact; the deployment list confirms `6cb8a410` is latest and the public homepage returns HTTP 200. No authenticated message was submitted, so live OpenAI success, forced Workers AI fallback, classifier response, quota exhaustion, and fail-closed persistence/push checks remain unverified. A sanitized server trace during the next owner send attempt can verify the provider/fallback path without exposing content. The iOS address-suggestion geocoder fallback remains a separate local binary change and requires a new iOS/TestFlight build; this backend deployment does not deliver that client change.

## Production native sign-in routing repair — November 25, 2026

Production Pages had advanced to source `3e69963`, which no longer dispatched `/api/auth/native/*` before the shared web-session check. Consequently signed-out native Apple and Google challenge requests incorrectly returned `401 Please sign in again.` The latest Production-baseline artifact was rebuilt with only the native-auth modules/routing backported. Cloudflare Pages deployment `673eae0f` (`https://673eae0f.opencourts.pages.dev`, branch `main`) completed successfully. Live POST challenge checks to `https://opencourts.us/api/auth/native/provider/challenge` returned HTTP 200 for both Apple and Google and issued short-lived challenges. No provider exchange, account mutation, credential update, or schema migration was performed. The Apple signing key was not changed; it is only used later during token exchange, after the challenge step.

The normal cookie-backed web session guard remains intact. Native bearer sessions still require the dedicated Production gate and exact Production origin/branch/environment checks. Do not delete the shared session guard: it continues protecting website account operations. This repair restores challenge routing but does not prove a complete sign-in; final acceptance still requires attempting Apple sign-in in the live iOS app with the existing Production Apple credentials.

## Native sign-in session trace and iOS refresh-race mitigation — November 25, 2026

The owner reported that Google sign-in briefly displayed the profile, then returned to the signed-out account screen while retaining the selected 18+ control. A privacy-filtered Production request trace showed native provider challenge HTTP 200, provider exchange HTTP 200, and `GET /api/auth/me` HTTP 200. A temporary diagnostic on `/api/auth/me` additionally logged only token-format validity and whether the request matched an active iOS database session; the owner's retry reported `tokenFormatValid=true` and `sessionFound=true`. No bearer token, email, account identifier, or request body was logged by this diagnostic. Diagnostic code was deployed in Production Pages deployment `ba15bc34-4b0f-4b8a-8e2e-a76b7541ce4a` (`https://ba15bc34.opencourts.pages.dev`, branch `main`). This demonstrates backend acceptance for that attempt, but does not by itself prove why the iOS view returned to sign-in. Remove the temporary diagnostic from the next Production-baseline server artifact after client diagnosis; it changes no auth decision or web-auth behavior.

Added an iOS-only refresh-generation guard in `ios-app/NativeAccount.swift`: starting Apple/Google authorization invalidates older refresh results, lifecycle refreshes are skipped during provider authorization, and the provider callback is still allowed to perform its post-exchange refresh. This is a targeted race mitigation based on the observed backend success and UI transition; it was not reproduced as the definitive cause before the owner later confirmed successful sign-in on the installed build (see pre-release check below). Xcode BuildProject passed with the combined iOS changes (`BuildProject-Log-20261125-172543.txt`). A new App Store/TestFlight binary is required to deliver the fix; web sign-in, web credentials and provider keys were not changed.

## Native App Store review prompt eligibility — November 25, 2026

The prior native eligibility threshold was two value uses, and merely switching to Weather or Dry Courts incremented the counter. The existing prompt check ran after the app returned to the foreground, which could make the system review request feel premature. Changed the native counter to a fresh `opencourts.review-value-uses.v2` key and raised eligibility to five qualifying uses; tab navigation no longer counts. Explicit Directions actions continue to count. Successful Play Together game participation actions, game creation, group creation/edit saves and chat sends now contribute to the same counter. Failed actions and tab browsing do not count.

The existing app-wide `requestReview` call and once-per-app-version guard remain in `ios-app/ContentView.swift`. Eligibility is checked on foreground return, so qualifying Play Together activity can lead to a prompt while Play Together is open after a subsequent foreground transition; StoreKit and iOS retain control over whether the system actually displays a review sheet. Xcode BuildProject passed with the combined iOS changes (`BuildProject-Log-20261125-172543.txt`). This is source/build verification only; no runtime prompt was forced or observed, and an App Store/TestFlight release is required for the live app. No web review prompt was changed.

## Pre-release iOS simulator and owner-device check — November 25, 2026

Installed and launched the current workspace build on an iPhone 17 simulator (iOS 27.2). The Map loaded; Play Together opened; Feed, Find Games, My Games, Groups and Players displayed their expected signed-out or populated states; and the Account screen showed the 18+ gate with provider actions locked until selected. No simulator sign-in was attempted and no account data was changed. The review sheet was not observed; StoreKit controls its display and it was not forced. This simulator pass verifies launch/navigation and visible gates, not authenticated game actions or review eligibility at runtime.

The simulator's Account legal links resolved to `feature-play-together.opencourts.pages.dev`, which is the expected DEBUG API origin. `NativeCommunityAPI.origin` selects `https://opencourts.us` for Release builds; verify the Release/archive configuration when preparing the App Store candidate. The owner reports installing the current iOS version on their physical iPhone and successfully signing in. This is owner-reported real-device acceptance of sign-in; no Xcode device log or independently captured session trace accompanied the report. The backend request trace in the preceding entry separately showed that the native session was accepted. Web authentication was not changed.

Follow-up attempt to interact directly with the attached phone: Xcode's run-destination list showed `iPhone 17 Pro Max` (iOS 27.0.1) as the active device, but both device-interaction session APIs rejected it and returned only simulators as eligible targets. No install, device interaction, or change to the phone was performed in this attempt. Physical-device sign-in acceptance remains based on the owner's report above.

## TestFlight Production sign-in retry trace — November 26, 2026

After the owner reported the same sign-in bounce in TestFlight, checked the latest Production Pages deployment (`ba15bc34-4b0f-4b8a-8e2e-a76b7541ce4a`) with a live tail filtered to native auth routes and reduced to method, path, HTTP status, and the two boolean `/me` diagnostic fields. During the owner's retry, Production returned HTTP 200 for native provider challenge, provider exchange, and `GET /api/auth/me`; the `/me` diagnostic reported `tokenFormatValid=true` and `sessionFound=true`. Additional native challenge requests also returned 200. No 401, 5xx, or logout request appeared during the captured retry. The tail was stopped after the owner said the attempt was done; request bodies, authorization headers, IP addresses, and account identifiers were not collected.

The Production `/me` route builds its response from the active session's player row, so this trace shows that Production accepted the TestFlight bearer session and returned a successful account lookup. It does not record the response body or prove what SwiftUI displayed; the TestFlight sign-in bounce remains unresolved and investigation should focus on the Release client's credential/state transition after `/me`. No Production auth decision, provider key, account or schema was changed during this trace. The temporary boolean-only server diagnostic remains for follow-up and should be removed in the next Production-baseline server artifact.

### Follow-up TestFlight Production sign-in retry — November 26, 2026

A second live retry was observed through the sanitized Production tail. The sequence again returned HTTP 200 for native provider challenge, provider exchange, and `GET /api/auth/me`. The `/me` diagnostic again reported `tokenFormatValid=true` and `sessionFound=true`. A subsequent provider challenge was also received. No 401 or 5xx was observed in this trace. This reinforces that Production accepted the native auth exchange and found the issued session; the remaining failure appears after this successful server check, likely in app-side session/profile state handling. The trace contained no account identifiers, tokens, request bodies, headers, or IP addresses.

### Production native `/me` response-shape diagnostic — November 26, 2026

Added a temporary server-only diagnostic to the existing native-auth overlay. On authenticated bearer `GET /api/auth/me`, it reports whether a player object was assembled, the sorted field names (no values), whether the six required iOS `NativePlayer` fields have their expected JSON types, the connected-provider count, and whether a CSRF token is present. Existing token/session booleans remain. It does not log account IDs, tokens, emails, IPs, profile values, request bodies or headers. No iOS/TestFlight rebuild is needed.

Deployed as Cloudflare Pages Production deployment `8337f0b9-ce3b-46b6-b14f-44905036559a` (`main`, baseline source `3e69963`) after building in an isolated scratch worktree from that Production source and overlaying only the native-auth backend modules plus this diagnostic. The production baseline website assets were rebuilt from the same source with the standard Production build settings. No provider secrets, auth decisions, D1 data/schema, or web authentication logic were changed. Build and Functions bundle compilation passed; the live signed-out `/api/auth/me` check returned HTTP 200 with Google and Apple available and the expected null player/no CSRF response. Awaiting one owner TestFlight sign-in retry while the deployment tail is active; remove this diagnostic after collecting the response-shape result.

Production retry observed on diagnostic deployment `8337f0b9-ce3b-46b6-b14f-44905036559a`: native provider challenge and exchange returned HTTP 200, followed by authenticated `GET /api/auth/me` returning HTTP 200. The new server diagnostic reported `playerReturned=true`, all six iOS profile fields present with matching JSON types, two connected-provider rows, and a CSRF token present. A later challenge request also returned HTTP 200. The sanitized tail was stopped after the observed sequence. This confirms the Production API assembled the expected signed-in response; it still cannot prove Swift decoded/applied it or identify the later client-side state change. Diagnostic remains temporary pending removal after client-side resolution.

### Production notification 401 root cause and fix — November 26, 2026

The all-API Production tail during the owner's TestFlight retry showed this sequence: provider challenge 200, provider exchange 200, authenticated `/api/auth/me` 200 with `playerReturned=true`, matching iOS field types, one connected provider, and CSRF token present; then `GET /api/media/player/:id` 404 and `GET /api/games/notifications` 401. The 404 was expected for an account with no visible photo. The 401 was the session-loss trigger: `NativeCommunityAPI.request` clears the keychain credential on any authenticated 401.

Root cause: the game participation/notification route called `session(request, db, origin)` without passing its environment. The session checker therefore could not see the enabled Production native-auth gate and treated the valid iOS bearer session as unauthorized. Updated this route to pass `env`; cookie-based web sessions still follow the same logic. Added a regression test that exercises Production bearer auth through `/api/games/notifications`. `tests/native-auth.test.ts` passed 16/16; Functions TypeScript compilation and `git diff --check` passed.

Deployed the fix with the isolated Production baseline/native-auth overlay as Pages Production deployment `81c60054-e969-4068-b45f-a8da9b0fd279` (`main`, baseline `3e69963`). No iOS/TestFlight rebuild, credentials, database data/schema, provider settings, or web-auth logic changed. Keep the safe shape diagnostic for one post-fix retry, then remove temporary auth diagnostics once sign-in is confirmed.

### Follow-up native push settings 401 and Production registration test enablement — November 26, 2026

The next Production retry showed `GET /api/push/native/settings` returning 401 after `/api/auth/me` succeeded. `functions/lib/push.ts` was also calling `session(request, db, origin)` without the environment needed to validate the native Production bearer gate. Updated it to pass `env`, preserving the shared web-session behavior. Copied the existing native-push handler into the isolated Production-baseline overlay so the existing route remains available. Build, the native-auth and push suites (92 tests total), Functions TypeScript compilation, and `git diff --check` passed.

Deployed this session-check correction as Pages Production deployment `1a06cb8d-7a74-4657-8447-92cf5deccdec` (`main`, baseline `3e69963`); static assets were already present and no website files were changed. Enabled the Production Pages native-push registration gate and set the APNs environment/topic to `production` / `us.opencourts.ios`, allowing TestFlight device registration checks. The isolated APNs sender's `NATIVE_PUSH_PRODUCTION_ENABLED`, `NATIVE_PUSH_PRODUCTION_READY`, and `APNS_SENDER_ENABLED` gates remain false, so no live notification delivery is enabled. Existing APNs/auth provider private keys were not changed. Awaiting a TestFlight retry and sanitized trace confirming `/api/push/native/settings` and subsequent authenticated requests no longer return 401; this registration enablement does not yet verify delivery to Apple's APNs service.

The post-fix retry on `1a06cb8d` confirmed `GET /api/push/native/settings` and `/api/games/notifications` both returned 200, then exposed another 401 at authenticated `GET /api/players`. Updated the Players handler to pass `env` to `session()` and deployed it as Production deployment `26982f6e-d1d7-46a0-9b39-56963917cc6a`, still using the same `3e69963` baseline and isolated native overlay. The next retry returned 200 for `/api/players`, `/api/push/native/settings`, `/api/games/notifications`, game feeds, and `/api/games/mine`, but later returned 401 for `/api/groups/mine`. The Groups handler also lacked the environment; it now passes `env` and was deployed as `437af257-a370-45f7-9da9-46b58b7e0199`. Functions TypeScript compilation and `git diff --check` passed after this change.

On `437af257`, further live retries returned 200 for provider exchange, `/api/auth/me`, `/api/players`, `/api/push/native/settings`, `/api/players/blocks`, `/api/games/mine`, `/api/games`, `/api/games/feed`, and `/api/groups/mine`; no 401 appeared in the latest authenticated request sequences. Several `/api/media/player/:id` responses were 404 for the account's missing photo. `/api/games/notifications` returned 503 more than once; these availability errors do not clear the iOS credential, but need a separate investigation. The trace showed `/api/auth/logout` 200 interleaved with repeated provider attempts, so owner confirmation is still needed to distinguish intentional retries/sign-out from an automatic return to the sign-in view. APNs settings returned 200, but no device-token registration POST or APNs delivery was observed. Keep the safe `/me` diagnostic temporarily until the owner confirms the session stays active; sender delivery remains gated off.

The owner then confirmed the TestFlight session stays signed in, but player and own-profile images are missing. The native image fetch sends the bearer credential, but `handleMedia` was calling `session(request, db, origin)` without `env`; the native Production session was therefore treated as absent by player-photo permission checks and returned 404. Updated both the media visibility and image routes to pass `env`. Deployed as Production deployment `01011718-e555-4ed6-a087-24cdb25f767f` from the same `3e69963` baseline/native overlay, with no website assets changed. Native-auth tests, Functions TypeScript compilation, and `git diff --check` passed. Awaiting an owner refresh and sanitized image-request status check. The existing repeated `/api/games/notifications` 503 remains a separate availability issue; APNs registration settings are enabled but delivery remains off.

## iOS feature audit validation pass — November 26, 2026

Used `docs/IOS_FEATURE_PARITY_CHECKLIST.md` to scope the audit across courts/maps/weather, public discovery, native auth/profile/photos, player search/invitations, games/participation/series/chat, groups/membership/discussions, notifications/APNs, safety and release gates. The repository-wide Vitest run passed **739 tests in 34 files**. Coverage includes backend contracts for native auth, game participation and invitations, group request approval/rejection and role permissions, group discussions, photos/media, courts/geocoding/international catalogs, notification inbox/push, and safety. The Xcode `ios-app` scheme built successfully with `buildForTesting` on the current workspace (iOS 27.2 SDK). `RunAllTests` found **zero Xcode test cases** in the active test plan, so the Swift app has no native XCTest/XCUI suite to exercise these flows automatically.

Group membership review is implemented in `NativeGroupRequests.swift`: it loads `/api/groups/:id/requests` and posts `approve` or `reject` with `playerId` and the request timestamp. The backend has focused Owner/Co-owner/Organizer/legacy Admin permission and stale-request tests; these passed in the full Vitest run. The current Production overlay corrected the Groups handler's native-session environment handoff, which could otherwise make authenticated review calls fail. That proves source/build/test behavior, not that the installed TestFlight binary exposes the screen or that the account has an eligible manager role. Production migration `0036_members_only_group_games.sql` remains pending, so do not treat the production group-game access policy as fully rolled out.

Current confidence and remaining evidence: the earlier sanitized Production tail established 200 responses for the main auth/profile/feed/group routes after the route handoff fixes; the latest relevant media-image refresh, game invitation call, group request list/decision, and notification 503 have not yet been captured after deployment `1a5fddd0-80e0-429e-9c1e-cf43bdde49b4`. Earlier Production checks returned successful suggestions/geocoding and international court results. No live authenticated mutation was performed for this audit. No TestFlight device session or account credentials were available to independently replay the reported group decision. Therefore this pass is **not** a claim that every Production feature is accepted. The outstanding Production 503 and missing-image symptom need sanitized live status evidence; use the request trace without headers, bodies, IDs or account data. APNs registration is enabled, while the sender remains disabled.

Audit artifacts: full backend test command `npm test` (739/739); Xcode `BuildProject(buildForTesting: true)` passed, log `BuildProject-Log-20261126-183532.txt`; `RunAllTests` returned 0 tests. Keep this entry current after each follow-up check or fix.

### Expanded Production smoke and chat/decision coverage — November 26, 2026

The owner expanded the requested audit to chat, approvals/denials, and other potentially missed features. Re-reviewed checklist sections 1–14 and the full automated suite, including `tests/game-chat.test.ts`, `tests/group-discussions.test.ts`, `tests/groups.test.ts`, `tests/games.test.ts`, `tests/player-invitations.test.ts`, `tests/direct-guests.spec.ts`, `tests/game-waitlist.spec.ts`, and push/notification tests. The full suite result remains 739/739. Existing tests cover game-chat read/send/access and moderation, group-discussion read/write/access, membership request listing plus approve/reject role guards, game join request decisions, guest decisions, invitation privacy/permissions, waitlist transitions, and notification contracts. This confirms backend behavior under test fixtures; it does not exercise the TestFlight UI or Production's private account data.

Read-only unauthenticated Production smoke checks on November 26 returned: `/api/auth/me` 200 (signed-out response), `/api/groups` 200, US `/api/suggest` 200 with five suggestions, `/api/geocode` 200, and US `/api/courts` 200. No signed-in mutations were made. These public checks cannot establish that authenticated chats, membership/game decisions, invitation delivery, image objects, or the notification inbox work for the owner's account. A fresh sanitized authenticated trace remains necessary for those specific symptoms. Previous international routing verification (London geocode and 54 London-area courts) is recorded in the preceding history; the current smoke run did not repeat that international query.

The membership-decision client source passes the timestamp to the backend, and the current workspace compiles. Since the active Xcode test plan is empty, and there is no live TestFlight device session to independently interact with, UI visibility and tap-to-decision acceptance remain unverified. Do not mark all features complete until a sanitized trace or device run verifies the affected authenticated flows and the persistent notification/image issues are resolved.

Follow-up validation: `npm run build` passed, including web TypeScript, Functions TypeScript, and Vite production bundle generation. Vite emitted only the existing MapLibre chunk-size advisory. A source audit of `functions/lib` found no remaining `session(request, db, origin)` calls without the Production environment argument. `git diff --check` passed. No code changes were needed from this audit step.

## Production address suggestions and group request decisions — November 26, 2026

Investigated the owner's report that Create Game did not show address suggestions and group membership requests could not be accepted/rejected. Live Production initially returned HTTP 200 with **zero suggestions** for valid ZIP `22030`, while `/api/geocode?q=22030` returned a Fairfax County, Virginia result. This confirmed that the endpoint was reachable but its deployed autocomplete implementation was behind the tested iOS client contract: Production's old route defaulted to US and ignored the native `preferred_country` parameter. Added a native ZIP fallback in `ios-app/OpenCourtsAPI.swift` so a valid US ZIP remains selectable when autocomplete has no rows; this is iOS-only source and needs a new binary if the installed build does not already contain it.

The group approval mismatch is also confirmed in the deployed Production baseline. `/api/groups/:id/requests` did not include `updatedAt`; the current native `NativeGroupRequestsView` intentionally disables Approve/Reject when that timestamp is missing and displays a service-update message. The older Production handler also excluded Organizers from viewing/deciding requests, while the tested product policy allows an active Organizer to approve/reject membership requests only. Updated the isolated Production-baseline `groups.ts` overlay to return request timestamps and enforce the existing atomic stale-request guard, with Organizer authority limited to approve/reject. No D1 migration was required for these request-row fields, and no database was modified.

Updated the isolated Production-baseline suggestion handler to honor `preferred_country` sent by native iOS and to preserve the existing website default country behavior for requests without that parameter. For empty US ZIP autocomplete results, it falls back to the existing geocoder and returns one selectable ZIP result. Deployed both backend changes as Pages Production deployment `7709c1b0-4c03-4322-b7ec-8c40ac742062` (`main`, source baseline `3e69963`). Cloudflare reported **0 files uploaded (75 already present)**; only the Functions bundle changed, with no website static asset, authentication-provider key, database, or APNs sender change.

Post-deploy live checks against `https://opencourts.us` returned ZIP `22030` suggestions (HTTP 200), and `London` with `preferred_country=gb` returned GB suggestions (HTTP 200). A first burst of US queries briefly returned HTTP 503 from the upstream autocomplete provider; direct provider checks and subsequent Production retries returned HTTP 200. Keep this upstream intermittency noted. `npm test` passed 739/739, the iOS Xcode build passed (`BuildProject-Log-20261126-191048.txt`), the isolated Production Pages build/Functions bundle passed, and `git diff --check` passed.

Production's unauthenticated smoke checks do not verify the owner's private group request list or a signed decision. The live group endpoint change is deployed and covered by local request/role/conflict tests, but a private authenticated decision was not made during this audit. If the installed TestFlight build lacks the Membership Requests screen (which is new in current local Swift source), it still needs a new iOS binary; if the screen is present, refresh the request list and the backend now supplies the timestamp needed to enable its actions. No user's request was approved or rejected by the audit.

Device-interaction follow-up on iPhone 17 / iOS 27.2 simulator: Play Together → Find Games, typing “New York” displayed five selectable suggestion rows within about two seconds. The app was signed out, so the authenticated Create Game address field was not reachable; this is not Create Game/TestFlight acceptance. Simulator session was closed without creating a game or changing data.

### Game invite versus group membership access — November 26, 2026

Reviewed the native invitation copy and backend handlers after a report that an invited player could not request to join. For a group game, the app explicitly invites approved group members only; an invitation does not grant group membership. Backend group-game access gates viewing and participation, and `/api/games/:id/join` only creates join requests for public or unlisted games. A recipient who is not already an approved member must first request group membership and wait for an authorized group manager to approve it, then reopen the game and follow its current participation flow. This is an intentional access rule, not evidence of a Production outage. For public or unlisted games, join requests remain available under the game's join policy.

The screenshot attachment could not be opened from its temporary Photos path in this session, so the exact error string and affected game visibility are not confirmed. No join or membership records were created or changed during this review. The earlier Production group-approval handler correction is deployed (see the Production group request deployment entry above); authenticated acceptance of this exact invitation scenario remains unverified. If the recipient is an approved group member or the game is public/unlisted and still sees an error, collect the exact text, game visibility, and whether group membership is active or pending, then trace the corresponding authenticated request.

### Standalone invited-player join blocked by missing display name — November 26, 2026

Owner clarified that this is a standalone game invitation and supplied the exact error: “Complete your display name in Account first.” Refreshed the current workspace before attempting any action. The message is thrown by the authenticated `POST /api/games/:id/join` handler when the invitee's signed-in player record has an empty/whitespace `display_name`; the check occurs before the normal join-request write. The game invitation itself can be delivered to a player whose profile lacks a display name, so receipt of the invite does not mean their profile is complete. This message identifies a profile prerequisite, not a Production session/auth failure. The native Account screen exposes a Display name field and profile save action.

No account, join request, or game record was changed, and no sign-in or mutation was attempted in this check. I have not inspected the invitee's private Production profile record, so cannot say whether the name is empty in that account without its authorized user viewing Account. The invitee should add/save a display name in Account, then reopen the invitation/game and request to join. No app rebuild or server deployment is indicated by this code path. If the display name is already saved and the same message persists, then investigate whether the account is signed into a different identity/session than the invite recipient. The separate group membership approval fix remains a different issue.

Follow-up clarification: owner says the invitee has a name. OAuth account creation in `functions/lib/auth.ts` inserts a new `players` row without setting `display_name`; the provider's Google/Apple name is not automatically imported into the OpenCourts profile. Therefore a name on the Google/Apple account, an older development profile, or a different linked identity does not establish that the Production OpenCourts `display_name` for the session used to join is populated. A successfully saved nonblank OpenCourts profile should make the error impossible for that same Production identity/session, because the join handler reads that player's current row. Most likely next distinctions are Production OpenCourts profile vs provider/development profile, or the invitee accepting under a different provider identity/account than the one whose profile was completed. No private profile values or identifiers were inspected; exact account/session match remains unverified.

### Production profile and invitation verification for Adam Patel — November 26, 2026

At the owner's request, performed read-only queries against the Production D1 database `opencourts-courts` (56c414b7-aca5-429b-acfa-b9e8e87b052b). Exact normalized OpenCourts display name resolves to one active profile row; it has a nonblank `Adam Patel` display name. The row has one Google identity and one unrevoked, unexpired session at query time. The same player row is the recipient on a scheduled public standalone game with approval-based joining. There is no join-request row for that player/game. Queries selected only profile name/metadata, provider kind/count, session count, game visibility/status/join policy and request state; no email, provider subject, session token, or request payload was queried. No rows were written or changed.

This disproves the earlier guess that Adam's Production profile itself is blank. Under the current Production handler, the exact error is returned only when the `/join` request's authenticated `actor.display_name` is blank. Since the invited Adam profile is populated and there is no join request record, the error-producing request most likely authenticated as another player/session (for example a different provider-linked OpenCourts identity) or reached a different environment/database than the invitation. The deployment history currently lists `7709c1b0-4c03-4322-b7ec-8c40ac742062` as latest Production. The specific runtime actor for the failed request cannot be identified from D1 state alone; no session token was accessed. The next evidence needed is the invitee's `/api/auth/me` player name on the exact app session used to open the invite, or a sanitized request trace correlating that `/join` call to the same profile, without collecting credentials.

Owner reports Adam submitted the request successfully through the website after the app error. Rechecked the Production D1 invitation state read-only: the invitee's join request is now `pending` for the invited standalone public game. This confirms the Production game configuration, invite record and server-side approval workflow accept Adam's request through the web session; it also leaves the earlier app error attributable to an app request/session identity or environment mismatch, since the invited Production profile has a nonblank name. The native app calls `POST /api/games/{gameID}/join` via `NativeCommunityAPI` and Release uses `https://opencourts.us`, but this workspace has no credential or request trace tying the failing bearer token to Adam's player row. No further Production changes were made. The app should refresh the game state and show “Awaiting host approval” if it is signed into the same Adam profile; if it does not, that discrepancy would confirm the app session resolves to another profile.

### Native-versus-web session check for the standalone join failure — November 26, 2026

After the owner confirmed Adam's website request succeeded, queried Production `auth_sessions` read-only by Adam Patel's exact OpenCourts profile. It has two active `web` sessions and zero active `ios` sessions (and no inactive iOS session rows for this profile). This is the key discrepancy: the website's approved request is associated with Adam's invited player row, but the native client must authenticate as `client_type='ios'`. The native join error is thrown only when the actor loaded from the iOS bearer session has an empty `display_name`. Combined with Adam's nonblank Production profile and zero iOS sessions, the app error indicates that its join request was not authenticated as Adam's invited Production player; it resolved another valid blank-name player/session (or, less likely, a different environment). The DB does not store the actor ID on a failed join, so the other player cannot be identified retrospectively. No session tokens, provider subjects, or emails were queried; no rows changed.

The website request is now pending on the intended invited player row. To prevent a duplicate account, use the app's Account screen to confirm the signed-in OpenCourts player identity and sign in with the same Google identity Adam used on the website. If native sign-in creates a separate profile, link the provider while authenticated to the existing account, or complete that separate OpenCourts profile; do not assume the web cookie transfers to the native app. A sanitized live trace on the next app attempt would be required to prove which actor was used, because there is no failure audit record and this investigation did not collect credentials.

### Owner notification inbox visibility and service error — November 26, 2026

Owner reports the app no longer shows inbox notifications and displays a “service is not available” error. The native inbox requests authenticated `GET /api/games/notifications`; its view clears the visible list when that request throws, then displays the localized server/API error. The Production inbox is assembled from game, group, guest, discussion, announcement, chat, invitation, waitlist, and schedule records. Read-only Production counts matched the owner's known sign-in email to one account and found one game notification plus four group notifications, so notification rows remain in Production. That account currently has active iOS and web sessions. No notification rows were read, changed, or deleted. A signed-out unauthenticated GET to the public Production endpoint returned the expected 401; this does not diagnose the authenticated app failure.

A sanitized Production error tail was started for the latest deployment, but no authenticated inbox or join request arrived while it was active. The app source propagates server error text; its outer Games handler maps unexpected inbox/database exceptions to `Game service is unavailable. Please try again.` The phrase reported by the owner is not an exact string in the current iOS source. Without the exact screen text or an authenticated request status during the error, it is not yet possible to distinguish a route/runtime 503 from a stale/different native account response. Next check: capture only method, normalized route, and HTTP status for the app's `/api/games/notifications` and `/api/auth/me` calls; never log headers, identifiers, or response profile values.

Further Production notification eligibility check: the owner's known Production account has one scheduled public-game notification (unread) and four active private-group membership-request notifications (three unread, one read). All four group request notifications satisfy the inbox's active owner/admin/co-owner/organizer visibility condition. This means at least five notification records should appear in the app's Active filter (with four unread), assuming the authenticated inbox API response is successfully decoded and rendered. Combined with 21 active iOS sessions on the owner account, stored notification data and an existing native session are present. The user's “service is not available” error is therefore consistent with an API request or response-decoding failure; it is not explained by missing, read, archived, or unauthorized notification rows. No authenticated app HTTP status has yet been observed, so the failing layer remains unconfirmed. APNs delivery readiness does not gate this in-app inbox.


### Production-versus-Test root-cause audit — November 26, 2026

The owner clarified that the same iOS app worked against Test and fails against the Production environment. Compared the Release API origin, the intended Production D1 target, and the live remote migration ledgers without changing any remote state. The Release iOS code uses `https://opencourts.us`; only Debug can select the Test/Preview origin. Production's migration config binds `COURTS_DB` to `opencourts-courts` (ID `56c414b7-aca5-429b-acfa-b9e8e87b052b`), while Test uses the separate `opencourts-dev` DB (ID `cae4849c-3e99-4945-9d70-bef7b48707ce`). This confirms the app source selects the Production API in Release and the two environments are distinct; it is not an iOS Release URL accidentally aimed at Test.

Read-only remote D1 migration-ledger comparison found Test has migrations `0001`–`0041`, while Production has `0001`–`0035`, `0037`, `0038`, and `0041`. Production is missing `0036_members_only_group_games.sql`, `0039_game_capacity_notifications.sql`, and `0040_capacity_chat_access.sql`. Schema inspection confirmed the live Production `game_notifications` CHECK constraint still excludes `waitlisted` and `confirmed`; `game_capacity_fill` lacks `party_size`; `game_chat_capacity_access` does not exist. Test has all three expected schema changes. Production also still has the pre-0036 group-request notification triggers, which omit Organizers.

This is confirmed backend Production/Test drift. The clearest direct explanation for the notification “service unavailable” and empty inbox is migration 0040: current Production inbox code aggregates chat notifications, whose query references `game_chat_capacity_access`. Because the view `game_chat_context` exists, the chat schema readiness guard passes; the following SQL fails on the absent table, causing the whole `GET /api/games/notifications` aggregation to reject. The Games handler maps that exception to HTTP 503 / “Game service is unavailable. Please try again.” Native `NativeNotificationsView` clears its displayed list when the request fails. This matches the user's symptom and accounts for why Production can contain eligible notification rows yet the app displays none. Migration 0040 is therefore a required Production schema dependency for the currently deployed notification/chat code.

Migration 0039 is a separate confirmed gap affecting capacity-change notices and party-size capacity calculations; it is not the direct cause of all inbox reads. Migration 0036 tightens group-game participant access and updates group-request notification triggers to include Organizers. Its missing trigger update can prevent an Organizer from receiving a group-request notification, but it does not itself implement the approve/reject handler. The current Production Functions overlay has the request timestamp response and Organizer approve/reject policy; there was no authenticated request trace or live decision attempt in this read-only audit, so the exact reason the reported membership action failed remains unconfirmed. A request screen reached from a missing notification may also be obscured by the 0040 inbox failure.

Adam Patel's display-name error is a distinct identity/session mismatch, not explained by these three schema migrations. The already-recorded Production read confirms Adam's invited Production player row has a nonblank display name and the website request was accepted as that player. The previous session query found no active iOS session for that player, while the app uses an iOS bearer session. The join handler emits that exact error only when the player resolved from the request's authenticated session has a blank display name. Therefore the failing app session did not resolve to Adam's invited Production profile (or used another backend identity); failed join requests do not preserve actor identity, so the other account cannot be inferred retrospectively. No bearer credential was accessed.

Safety boundary: all Production checks in this audit were read-only SELECT/schema/deployment/secret-name inspection. No migration, API mutation, membership decision, notification read, account change, deployment, or secret change was made. Applying the missing migrations would write Production schema and was intentionally not done under the owner's explicit instruction not to write into the live system. Before any future migration rollout, review the exact 0036/0039/0040 SQL against current Production data and make a verified backup; do not run a blanket migration command. For final confirmation of the fixed behavior, a later approved rollout should apply only the reviewed missing migrations, then perform a sanitized authenticated inbox GET and manager request-list/decision check. The app binary does not need a rebuild for the identified backend schema mismatch.

Evidence source files: `ios-app/ios-app/NativeAccount.swift` (Release origin), `release/wrangler.production-migrations.json` (Production binding), `development/wrangler.push-dev.json` (Test binding), migrations 0036/0039/0040, `functions/lib/notification-inbox.ts`, `functions/lib/game-chat.ts`, `functions/lib/series-chat.ts`, and `functions/lib/games.ts`. Cloudflare Pages lists `7709c1b0-4c03-4322-b7ec-8c40ac742062` as latest Production deployment at audit time. Production secret inventory lists encrypted Apple/Google/provider and APNs keys; values were not exposed or changed, and there is no evidence these symptoms are caused by a provider key.


### Production migration repair completed — November 26, 2026

Following the read-only comparison above, the owner authorized fixing the Production issue and specified that secrets must not be changed. Wrangler's remote migration preflight listed exactly three pending files on `opencourts-courts`: `0036_members_only_group_games.sql`, `0039_game_capacity_notifications.sql`, and `0040_capacity_chat_access.sql`. Reviewed each SQL migration and the live pre-change schema. Before migration, Production had one `game_notifications` row and eight `group_notifications` rows; `game_capacity_fill` was empty. Wrangler migration apply completed all three successfully and reported its migration backup capture. No other migration was applied.

Post-migration checks show no migrations pending. Production now has the missing `game_chat_capacity_access` table, `game_capacity_fill.party_size`, the extended game-notification kinds, and updated group request triggers including Organizers. Existing notification counts remain one game row and eight group rows. The capacity-chat backfill correctly created zero rows because Production had no earlier `waitlisted` game notification. The live unauthenticated inbox GET returns HTTP 401 as expected; this confirms the endpoint is reachable with auth enforced, but does not exercise the authenticated inbox query. A signed-in device check is still needed to confirm notifications render and group requests can be listed/decided. No membership decision or other user data/API mutation was made.

No Apple/Google/APNs or other secret values/settings were changed or read. No Pages deployment or iOS rebuild was performed; the fix was a D1 schema rollout. The separate Adam Patel symptom remains an iOS account/session identity mismatch: his intended Production profile is populated and the website request succeeded, while the previously observed iOS session was not attached to that player. Do not merge identities without correlating the actual app account. Evidence: preflight `wrangler d1 migrations list` listed only 0036/0039/0040; postflight listed none; postflight schema/count SELECTs succeeded; `https://opencourts.us/api/games/notifications` returned expected unauthenticated HTTP 401.
### Follow-up: Adam’s app join error and Production address autocomplete — November 26, 2026

The owner reports Adam Patel still receives “Complete your display name in Account first” from the app. A fresh read-only Production identity/session count still finds exactly one active player with normalized display name Adam Patel, linked to Google; that profile has two active web sessions and zero active iOS sessions at query time. No email, provider subject, token, or other account data was queried. The join handler emits this error only when the player loaded from the authenticated join request has an empty display name. Therefore the app request is not resolving to Adam’s populated Production Google profile. This remains a separate identity/session issue; migration 0036/0039/0040 cannot change the join actor. Do not merge or rename accounts based on a display name. Need the app Account screen’s displayed player name and Connected account provider to distinguish a different native identity from unexpected session resolution; no sign-out, link, profile edit, or join attempt was performed by this audit.

For address suggestions, read-only Production requests showed an intermittent upstream failure: one /api/suggest?q=New%20York&preferred_country=us returned HTTP 503, while a subsequent New York retry returned five rows; Washington DC, San Francisco, London and ZIP 22030 also returned suggestions on retry. /api/geocode returned a location for New York and ZIP 22030. The deployed suggestions route uses Photon and returns 503 when both preferred-country and general Photon lookups fail. This confirms a transient autocomplete-provider failure can leave the native view empty even while the separate geocoder works.

Added an iOS-only fallback in OpenCourtsAPI.suggestions: if autocomplete fails or returns no rows, the app asks the existing geocoder for a selectable location, preserving explicit/preferred country routing. The website/backend route was not changed. Xcode BuildProject succeeded (BuildProject-Log-20261126-200454.txt). This source change is not in the user's installed TestFlight binary; a new iOS build/TestFlight release is required for the fallback to reach the phone. No app or Production account data was changed by this code edit; no secrets were changed. The unauthenticated Production inbox remains 401 by design, so authenticated notification and group decision device acceptance is still pending.

### Production native-session regression — November 26, 2026

The owner reported that chat still returned “Please sign in again” and that native sign-in had regressed after the moderation fix. Root cause: the moderation deployment was built from Production baseline `3e69963`, which omitted native auth dispatch and bearer-session handling. That artifact could no longer complete native challenge routing and, even with an iOS bearer token, the shared `session()` helper could not distinguish/accept the native session. Any authenticated feature routed through that helper—including chat—could reject the app session. This was introduced by my deployment choice; the previous moderation-only rollout record above is superseded on auth state.

I rebuilt from the same Production baseline with both the moderation implementation and native auth restored. I audited all `session()` calls under `functions/lib`; the game, series, sharing, chat, participation, group, invitation, discussion, media, player, push/notification, and auth paths now pass the environment containing the Production native-auth gate. Deployment `e7516465-36de-4a75-b9d7-19463e1fd701` on `main` restored those paths; it was followed by deployment `6cb8a410`, which added the missing Production AI binding. The release build and Functions TypeScript compilation passed. Production Google and Apple native challenge requests each returned HTTP 200. Read-only signed-out `/api/auth/me` and `/api/games/feed` checks returned expected HTTP 200 responses. No secret value or D1 migration was changed.

The authenticated `/me` bearer-session path and chat UI still need the owner’s app session for end-to-end confirmation. I did not send a Production chat message or trigger moderation/fallback during this repair. Retry sign-in, open chat, and tell me whether the error is gone; if it persists, capture the approximate time so I can inspect sanitized Production route statuses. The chat send/moderation live acceptance remains pending.

### Follow-up: chat remains failing after the AI binding repair — November 27, 2026

The owner reports Preview chat works but Production chat still returns the same error after deployment `6cb8a410` added the missing Workers AI binding; a later Pages deployment `7b2a4b4b` retained it. The prior Test/Preview fix is documented above: it removed one redundant closing parenthesis from `chatAccessSql`, repairing malformed D1 SQL used by both unread inbox aggregation and chat access checks. The current local `functions/lib/game-chat.ts` retains that corrected five-close form; an older Production-candidate baseline (`5a7708c`) had the extra close, so ensure every release candidate includes the local corrected helper. The latest sanitized tail captured the owner's POST to `/api/games/REDACTED/chat` returning HTTP 503, while subsequent authenticated chat GETs and `/api/games/notifications` returned HTTP 200. This narrows the failure to message submission/moderation rather than sign-in or inbox availability, but does not distinguish malformed send SQL from fail-closed moderation.

A read-only Production moderation-usage aggregate after the failed send showed OpenAI reservations and Workers AI fallback reservations in the same recent windows (27 OpenAI requests/3,537 units and 10 Workers AI requests/10 units in the observed daily window). These totals are global, not attributable to this owner. They are consistent with OpenAI failures or quota exhaustion followed by fallback attempts, but do not prove the OpenAI key is invalid; a 503 can also result from D1 send SQL. A safe local diagnostic improvement now maps an HTTP status embedded in the OpenAI error to `http_401`, `http_429`, etc. Existing Production logs showed no matching provider-category warning, so that diagnostic change has not yet been validated live. The `OPENAI_API_KEY` secret exists by name only; its value was not read, changed, or rotated. Do not rotate it based on current evidence. No Production message was sent by the agent. The AI binding is present, but authenticated provider/fallback acceptance remains open.

Pre-binding-fix read-only aggregate of Production `content_moderation_usage` showed 15 OpenAI reservations / 1,965 units and no Workers AI reservations. This aggregate is not attributable to the owner and does not diagnose the latest failure. No rows were edited or deleted.

### Superseded Git/deployment note

This older release section is superseded. Production Pages Git deployment is
disabled, and the website is now static-only. Do not follow the historical
Git-push or emergency Pages-overlay instructions above. For website, API,
Preview, Production, and rollback steps, use the single current
[deployment workflow](../docs/DEPLOYMENT_WORKFLOW.md); for native iOS archive
and App Store steps, use the current iOS-specific sections of this handover.
Never stage unrelated work or include website/backend files in an iOS-only
release.


### Production chat moderation failure traced — November 27, 2026

The owner retried chat and still saw the same error. Sanitized Production trace captured successful authenticated chat GET, failing authenticated chat POST (503), OpenAI moderation failure `http_401`, then Workers AI fallback failure `request_failed`; the route surfaced `auth_503`. Moderation is called before message persistence, so the failed send did not save. This identifies a Production provider/configuration failure rather than iOS authentication or the previous chat-access SQL issue. The encrypted `OPENAI_API_KEY` value was not read or changed; Production rejects it with 401. The Workers AI binding/model are configured, but the previous safe logger hid its internal error code. Deployed numeric error-code extraction in `12da9c44`; the owner retried and the sanitized trace again showed OpenAI `http_401`, Workers AI `request_failed`, and chat `503`, without a fallback code. Added allowlisted error type/name/status/code fields (no freeform messages) and deployed as Production Pages `d50e8ea3-538e-4ce9-93db-d1212c9b1d92` (source `5a7708c`); build passed. This remains diagnostic only. The owner retried on `d50e8ea3`; Production again returned OpenAI `http_401`, Workers AI `request_failed`, and chat `503`. After correcting the local sanitizer, the captured safe fallback metadata was `errorType=object`, `errorName=AiError`, with no status/code. The owner replaced the Production OpenAI key. Cloudflare Pages needs a deployment after secret updates; redeployed the same verified artifact as `6b5363b5-e4c1-48ce-ba29-32691f18c07a` to activate the replacement. The key value was not read or changed by the agent. Owner retried on `6b5363b5`; sanitized trace shows authenticated chat GET 200 and send POST 503. OpenAI still returns `http_401` after the owner replaced the key; Workers AI fallback returns `AiError` without a safe status/code. Redeploy consumed the Production secret scope but did not resolve moderation. No code or secret changed in this step. Do not log message content, provider error text, identity, tokens, or keys; do not rotate secrets.


### Preview comparison for chat moderation — November 27, 2026

The Preview notes do not show a previously verified live moderation-provider fix. The documented Preview chat issue was malformed `chatAccessSql` from one extra closing parenthesis; that affected chat access/unread SQL and is already corrected in the Production artifact. Preview moderation suites exercised fallback and fail-closed behavior with mocked provider responses, and Preview smoke checks exercised only `/api/auth/me` and `/api/games`; they did not make an authenticated live moderation call. The AI binding was present in Preview and was subsequently added explicitly to Production, but the current Production trace proves its fallback call still fails. Therefore the old SQL fix and AI-binding addition do not resolve the current moderation 503. Production has now deployed sanitized Workers AI internal-code logging as `12da9c44`; the next owner-triggered send is needed to see whether fallback is blocked by an account/quota/model request error.


### Preview/Production credential claim — November 27, 2026

The owner says Preview works and believes credentials match. Read-only `wrangler pages secret list` confirms `OPENAI_API_KEY` exists in both named environments, but does not expose or compare encrypted values. Cloudflare Pages secrets are environment-scoped; matching names do not prove matching values. Production's actual request returns OpenAI HTTP 401. Preview success does not establish that its OpenAI primary succeeded; it may have used the Workers AI fallback. Earlier Preview tests mocked provider calls and did not establish live provider health. Both Preview and Production have the Workers AI binding configured; Production's fallback call is independently failing. No secret values were read or changed. Capture the new safe fallback fields after Production deployment `d50e8ea3`; credential owner can independently verify value parity if needed.


### Production OpenAI key replaced by owner — November 27, 2026

The owner replaced the Production `OPENAI_API_KEY` after the captured `http_401`. Cloudflare Pages requires secrets to be set before the deployment that consumes them, so I redeployed the same already-built/reviewed Production artifact with no source/config changes. Latest deployment `6b5363b5-e4c1-48ce-ba29-32691f18c07a` is Production on `main`, source `5a7708c`. The secret value was neither read nor changed by the agent. A new authenticated chat retry is the acceptance check; live sanitized tail is attached to this deployment.


### Post-key-replacement chat retry — November 27, 2026

The owner retried after deployment `6b5363b5-e4c1-48ce-ba29-32691f18c07a`. Live sanitized trace now confirms `GET /api/games/:id/chat` 200, `POST /api/games/:id/chat` 503, OpenAI moderation `http_401`, Workers AI fallback `{errorType: object, errorName: AiError}` with no status/code, and chat route `auth_503`. The replacement Production secret was consumed by the redeployed build but the OpenAI endpoint continues rejecting it. Do not ask the owner to paste the key; credential owner should verify key validity and moderation endpoint access in the authorized OpenAI/Cloudflare UI. Workers AI fallback remains a distinct unresolved Production failure. No message was saved by this attempt because moderation occurs before persistence.


### Diagnostic assessment before a fix — November 27, 2026

No code, secret, or deployment changes were made during this assessment. Current evidence from Production deployment `6b5363b5`:
- Authenticated `/api/auth/me`, chat GET, and notification GET succeed (HTTP 200), which rules out a general iOS session/auth failure for this send.
- Chat POST returns 503 during moderation, which runs before message persistence.
- OpenAI moderation returns HTTP 401 even after the owner replaced the Production key and the current artifact was redeployed. The replacement value was not read or inspected. The Production environment secret exists by name, but its validity/scope remains unverified.
- The Workers AI binding and `@cf/meta/llama-guard-3-8b` request shape are configured. The captured failure is `AiError` with no safe status/code. Cloudflare documents multiple possible AI error classes (request/model, account/plan, quota/capacity), so the name alone is not enough to choose a fix. Preview's prior automated fallback checks mocked provider calls; no live Preview provider trace is documented.

Conclusion: confirmed backend moderation-provider failure; exact cause is not yet established. Next diagnostic should extract only a finite, safe category from the Cloudflare `AiError` message/cause (never log the raw message or chat text), while the credential owner verifies the Production API key's validity and moderation endpoint access in the authorized dashboard. Do not change the moderation policy, fail-open the send, or modify secrets until those causes are distinguished. Cloudflare reference: [Workers AI error codes](https://developers.cloudflare.com/workers-ai/platform/errors/).


### Clarifying the OpenAI 401 — November 27, 2026

The OpenAI `401` does not by itself prove the key string is wrong. OpenAI documents several 401 categories: invalid/incorrect key, requesting-organization or project mismatch, endpoint permissions, and IP allowlist rejection. Because the owner reports the same key works in Preview, an environment-dependent IP allowlist or organization/project context is a plausible explanation; Preview success could also have used Cloudflare fallback instead of OpenAI. The current Production code records only the HTTP status and discards the OpenAI error category, so the precise 401 cause is not yet known. Next read-only diagnostic: parse only an allowlisted `error.type`/`error.code` from the OpenAI JSON error response and log a fixed category; never log response message, key, or request body. Reference: [OpenAI API error codes](https://developers.openai.com/api/docs/guides/error-codes).

### Read-only environment comparison — November 26, 2026

Current Wrangler inventory: Production `6b5363b5-e4c1-48ce-ba29-32691f18c07a` (`main`, source `5a7708c`) and newest Preview `5adbb02a-b0e3-4f5d-9c8c-a6c258a50aae` (`feature/play-together`, source `89ad527`) are different revisions. Both environments list an encrypted `OPENAI_API_KEY`; this does not establish equal values or prove Preview exercised OpenAI rather than fallback. A filtered tail is waiting on the current Production deployment for a fresh moderation event. This inspection was read-only; no code, settings, secrets, or deployments were changed.

The owner sent a chat message while the filtered Production tail was active. At 2026-11-27 03:16 UTC, `POST /api/games/:id/chat` returned 503. Sanitized logs show OpenAI `http_401`, then Workers AI `request_failed` with `AiError` and no internal status/code, followed by route reason `auth_503`. This confirms the error persists after the Production key replacement and redeploy but does not yet identify the provider-specific cause. No request content or credentials were captured in this handover. Next step is safe, allowlisted provider error categorization before selecting a fix.

### Safe moderation diagnostics deployed — November 26, 2026

Owner approved a diagnostics-only backend rollout. Built from Production source `5a7708c` in isolated `/private/tmp/opencourts-prod-diag`; only `functions/lib/content-moderation.ts` was overlaid with allowlisted provider diagnostics. Production configuration came from Wrangler's read-only Pages download and was validated before the successful deploy. Deployment `03b6ffed-47b3-43dd-972b-976962147500` is Production on `main`; it preserves Production bindings, including AI. Build and Functions TypeScript compilation passed. No secrets, D1 data, or chat content were read or changed by the agent. The filtered Production tail is active and ready; owner should send one ordinary chat message and report “sent” so the safe provider categories can be read.

### Native sign-in regression after diagnostic deployment — November 26, 2026

The owner clarified that iOS sign-in worked before the latest diagnostic deployment and then began returning “Please sign in again.” Deployment `03b6ffed` was assembled from bare baseline `5a7708c` with moderation diagnostics but without the documented native-auth overlay. The missing overlay includes `/api/auth/native/*`, bearer-session handling, and environment-aware session calls throughout native feature routes. Its omission is a credible cause and was a deployment assembly error on my part.

Restored that native-auth/session overlay in the isolated Production artifact, retaining moderation diagnostics and Production `AI` binding. `npm run build:release` passed, including Functions TypeScript compilation. Deployed as Pages Production `85946c10-a44c-4271-aa53-cd60e6f65679` (`main`, source label `5a7708c`). Read-only signed-out `GET /api/auth/me` returned HTTP 200 with Google and Apple available. No secrets, database schema/data, or web auth behavior changed. Owner confirmation of one iOS sign-in retry is pending; pause authenticated feature checks until it succeeds. The chat moderation provider failures remain a separate unresolved issue.

### Chat failure persists after auth overlay restore — November 26, 2026

The owner reports that the chat message attempt still showed the same error. The previous assistant reply incorrectly called it sent; that was not confirmed. The attempt occurred before a filtered tail was attached to restored deployment `85946c10`, and Wrangler Pages deployment tail provides live events rather than historical retrieval, so that attempt's provider diagnostics are unavailable. A new filtered live tail is attached to deployment `85946c10` for safe `Content moderation` events. Do not mark chat as fixed; obtain the next fresh attempt's trace and visible result before selecting a provider or message-persistence fix.

### Owner retry trace — Production chat moderation, November 26, 2026

Captured the owner's retry on Pages Production `85946c10-a44c-4271-aa53-cd60e6f65679`. Native authenticated chat POST reached the handler, then moderation failed: OpenAI returned HTTP 401 categorized `invalid_credential`; Workers AI fallback returned `AiError` categorized `request_failed` with no safe status/code; chat returned 503 (`auth_503`). `moderateUserContent` executes before persistence, so this attempt did not save the message. Sign-in/session routing reached the authenticated route and is not the cause of this chat error. The OpenAI credential/configuration needs owner-side verification without sharing the key; the Workers AI fallback remains a separate unresolved provider failure. The filtered live tail was stopped after capturing the retry.

### Owner rotated OpenAI key — November 26, 2026

The owner replaced Production `OPENAI_API_KEY`. Redeployed the reviewed artifact to load the new Production secret while retaining native-auth restoration, safe moderation diagnostics, Production D1/R2/service bindings and AI binding. Deployment `88050c2b-2512-4c6b-99ed-9b7a89119581` is Production on `main`, source label `5a7708c`. The agent did not read or change the secret value. A filtered `Content moderation` tail is active on this deployment; the next owner chat retry will show whether OpenAI accepts the replacement key and whether Workers AI fallback succeeds.

### Chat recovered after Production OpenAI key replacement — November 26, 2026

The owner confirmed the same chat message sent successfully after replacing Production `OPENAI_API_KEY` and deploying `88050c2b-2512-4c6b-99ed-9b7a89119581`. The previous deployment's trace showed OpenAI HTTP 401 with safe category `invalid_credential`; the successful user retry after the replacement strongly identifies the old Production key as the cause. The tail filtered only provider error logs, so it did not independently emit a success/provider selection event. Owner confirmation establishes user-visible recovery. Workers AI fallback was not separately verified. No iOS rebuild or additional key change is indicated.

### Temporary direct Workers AI probe — November 26, 2026

The user asked to test Workers AI fallback separately. Added a temporary production-only `GET /api/moderation-ai-check` diagnostic route in the isolated artifact. It requires a valid session for a player in the existing Production `MODERATOR_PLAYER_IDS` list, calls the exact configured Llama Guard model with a fixed harmless probe, accepts no user content, makes no D1 writes, and returns only the classification or allowlisted safe provider metadata. This preserves the OpenAI chat path and avoids sending a real chat message. Build passed; deployment `4b93f91f-2752-4608-9e87-c307eb435375` is live. Read-only unauthenticated endpoint check returned 401, confirming no model invocation without moderator auth. Owner should open `https://opencourts.us/api/moderation-ai-check` in a browser signed into the moderator account and report the JSON result. Remove the diagnostic route after one result.

The first direct probe returned `{ok:false,category:"request_failed",errorName:"AiError"}` without status/code. Current Cloudflare docs list `@cf/meta/llama-guard-3-8b` as available and document specific error codes ([model](https://developers.cloudflare.com/workers-ai/models/llama-guard-3-8b/), [errors](https://developers.cloudflare.com/workers-ai/platform/errors/)); Production config has the `AI` binding. Enhanced the temporary moderator-only probe to report only allowlisted error field names and booleans for cause/request-ID presence; any status/code/description is parsed locally to a fixed category, with raw text and identifier values discarded. Build passed; updated probe deployment is `6002fcad-f811-4eae-a7d6-ba66ef637921`. Root cause remains undetermined until this second probe returns its safe shape. Remove the temporary endpoint after that result.

The second direct Workers AI probe returned `{ok:false,category:"request_failed",errorName:"AiError",errorFields:["message","name"]}`. The runtime exposes no structured status, internal code, cause, or request ID. This confirms failure inside the Production AI binding call on the fixed harmless probe but does not identify whether it is an account/plan/access issue or a Cloudflare runtime/upstream routing issue. The model remains listed as available in Cloudflare's catalog; consult the [Workers AI error catalog](https://developers.cloudflare.com/workers-ai/platform/errors/) for known codes, none of which were surfaced here. Removed the temporary moderator-only route and redeployed clean Production artifact `35941fae-39d1-4527-af6b-8ba21d2b134a`; an unauthenticated live request now returns 404. No secrets or chat data changed. OpenAI key replacement restored user-visible chat; Workers AI fallback remains unverified/failing and requires Cloudflare account-side diagnostics or support.

### Production Workers AI fallback schema — November 26, 2026

The issue was isolated to the backend moderation fallback, not iOS request/auth behavior. `@cf/meta/llama-guard-3-8b` accepts `user` and `assistant` roles; the old fallback sent a `system` role and a direct Cloudflare call with that format returned HTTP 400 / code 5006. The Production artifact now sends one user-role message with classification instructions and delimited submitted text. Deployment: `https://f7a69bb9.opencourts.pages.dev` (Production `main`). A temporary authenticated moderator-only fixed-prompt probe is live at `https://opencourts.us/api/moderation-ai-check`; it performs no D1 writes and accepts no user content. Unauthenticated request returns 401. Owner verification of the authenticated probe is pending; remove the route and redeploy after obtaining the result. No secrets changed.

Owner returned `{"ok":true,"decision":"safe"}`. This verifies the Production AI binding accepts the corrected request. Removed the probe route and helper, retained the corrected fallback, and redeployed clean Production at `https://6819d3ff.opencourts.pages.dev`. The probe path returns 404. No secrets changed. The primary OpenAI path currently works per owner; fallback readiness is verified without forcing a production chat failure.

### App Store Build 8 ZIP suggestion follow-up — November 27, 2026

The owner confirmed international courts are visible in the App Store Build 8 app. The remaining reported issue is ZIP autocomplete: entering `22033` shows no address suggestion. Read-only Production checks showed `/api/suggest?q=22033&preferred_country=us&v=10` returning HTTP 200 with an empty `suggestions` array, while `/api/geocode?q=22033&scope=global&country=us&v=8` resolves it to Fairfax County, Virginia (38.8755013, -77.3850505). The geocoder works; autocomplete omits this valid ZIP.

The current iOS source in `OpenCourtsAPI.swift` calls `/api/geocode` when autocomplete returns no suggestions and converts its result into a selectable “ZIP code” row. The prior release handover records this client fallback as requiring a new iOS binary, so App Store Build 8 does not contain it. A new iOS build containing the existing source change is needed for `22033` to appear in the app. No Production configuration, secrets, backend, website, or Android behavior was changed for this check; Production verification was read-only.

### Separate game-reminder inbox entries prepared — November 27, 2026

Per owner request, prepared one inbox record for each 24-hour and 3-hour game reminder. Both entries target the game and are included for every active confirmed participant (including the host when listed as a participant), independent of push preference; lock-screen delivery retains the existing push opt-in/permission/registration requirements. Added migration `0042_game_reminder_inbox.sql`, scheduler persistence, inbox query/read handling, and web/iOS display text. Existing push event creation and delivery are unchanged.

Xcode BuildProject and `npm run build` passed; Vite emitted its existing MapLibre chunk-size advisory. No tests were run. This is local-only and not deployed. Production rollout must apply migration 0042 before deploying the updated scheduler Worker, deploy the inbox API/web bundle, and refresh both Production push Worker versions so APNs badges use the same inbox. A new iOS binary is required for reminder-specific wording. No Production database, Worker, Pages deployment, or secret was changed during this implementation step.

### Discoverable player activity recency prepared — November 27, 2026

The owner wants people using Find Players to identify players who have used OpenCourts recently, on both the website/Android TWA and iOS. Local implementation adds `players.last_active_at` via migration `0043_player_last_active.sql`; authenticated sessions update it at most once per five minutes. The Find Players API returns only a coarse status, never the timestamp: active recently (within an hour), active today (within 24 hours), active yesterday (within 48 hours), active this week (within seven days), last active over a week ago, or activity not recorded yet. Only discoverable profiles appear in results. Both account settings explain that enabling discovery shares approximate activity recency with signed-in players.

Xcode BuildProject and `npm run build` passed; the existing MapLibre bundle-size advisory remains. No tests were run. This is local-only and not deployed. Existing users have no historical last-active record; their status becomes available after their next authenticated API use. Production rollout requires applying migration 0043 before deploying the API/web bundle. The iOS app needs a new binary for its Find Players label. No Production data, deployment or secrets were changed for this work.

### Compact game invitee rows — November 28, 2026

Updated `NativeGameInvitations.swift` so each invitee's name and Invite action share a row; the location pin, general location, and activity badge share the next row. This reduces vertical gaps and improves the number of visible players on phones. Owner confirmed the previous activity display worked; this is a presentation-only follow-up. Website/API/Worker/database unchanged. Local only; not committed or released.

### Production rollout started — November 27, 2026

Applied Production migrations 0042 (per-participant 24-hour/3-hour reminder inbox records) and 0043 (nullable player activity timestamp). The ledger is clear; read-only schema checks confirmed the table and column. No existing player/game/notification rows were inspected or modified, and no secrets were read or changed. An isolated candidate based on Production baseline `5a7708c` with existing Production overlays and only these features passed `npm run build:release`. Pages and sender Worker deployments remain pending. A new signed iOS binary is required for the reminder-specific inbox wording.

**Live rollout complete:** Production Pages/API/site is deployment `388d237a-baf1-4b0b-9d1d-01d60d790141` (source `5a7708c`). The reminder scheduler is Worker version `cff7613f-0e31-4e55-837b-07c47635f612`; the APNs badge sender is `5ef2710b-2c8c-48a4-92cc-c198d0f35e67`. Existing minute schedules and gates are preserved; both Worker releases used `--keep-vars`. Secret names remain present and their values were not read or changed. Public site returned 200; unauthenticated player search and inbox APIs returned expected 401s. No synthetic user data was created. Owner-authenticated label rendering, actual reminder receipt, and native inbox display still require client/physical-device confirmation. Build/upload a new signed iOS binary before expecting reminder wording in the installed app.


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

## Compact shared toolbar spacing — December 12, 2026

On compact horizontal size classes, `CommunityToolbar` reduces the gap between the create (`+`) and Courts actions and the horizontal padding around the Courts label. The map icon and visible “Courts” text remain present, with the same navigation action. Regular-width layouts keep their prior spacing. This toolbar is shared across the Play Together community screens, including Feed, Find Games, Groups, My Games, and Players.

The change is included in code commit `f81b30704549d84b242b6ac9d6b0ce840024e4d1` on release branch `feature/ios-contextual-badges-20261212` for version 2.0.9 (build 16); it changes no API, authorization, or version/build setting. The updated source was built and visually checked on the iPhone simulator from the canonical checkout; the screenshot showed “Courts” and the pickleball paddle fully visible without overlap: `/var/folders/f9/zp9bxcn162s728_11yqvm6d00000gn/T/ActionArtifacts/3DF62A48-7058-4154-81C3-A4E24E5C7FF1/DeviceInteractionSynthesize/Verify Compact Play Together Toolbar-18_52_30_505-screenshot.png`.

## Courts toolbar accessibility preservation — December 12, 2026

Branch `fix/ios-courts-accessibility-20261212`, based on published native branch
`feature/ios-contextual-badges-20261212` at
`9f005763105a8dbe8a38e1334b25ee9ef1e74eec`, preserves the remaining local
Courts button accessibility label. No other native source/version changes are
needed: those already match the published candidate. Xcode BuildProject passed
on the canonical source December 12 (17.804 seconds, no errors); all seven
compared Swift files match this candidate. Spoken VoiceOver and signed archive
acceptance were not run. Initial preservation push confirmed as `903eb9e`; this change is being consolidated into the single release branch.
No App Store upload, deployment, migration or release is part of this task.

## Single iOS release entry point — December 12, 2026

Build and archive **only `feature/ios-contextual-badges-20261212`** for
version **2.0.9 (16)**. This release contains the request badge, member totals,
Owner crown, Courts accessibility label and updated agent/deployment handoffs.
No patches from documentation, archive or recovery branches are needed to build.
The canonical Xcode checkout remains on its preserved older branch and must not
be mistaken for this release candidate. Use a clean checkout of the named release
branch; do not switch the canonical checkout or apply its mixed changes.

Marketing assets and historical recovery notes are preserved separately on
`archive/ios-assets-recovery-20261212`; they are not app source dependencies.
Current app-source comparison and Xcode build passed as recorded above; signing,
Organizer archive/validation, physical VoiceOver and App Store Connect upload
remain separate acceptance steps. No upload/submission or live release was made.

Push verification December 12: remote `feature/ios-contextual-badges-20261212`
confirmed at `e03f75b0e4328de13998897aaf99d3f9229e1d9f`; archive remote confirmed
at `bca2dbfb895bf1e680b392224ec3509696aaf2ee`. This follow-up records those
confirmed pushes; no app upload or live deployment acceptance is claimed.
