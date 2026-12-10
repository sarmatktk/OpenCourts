# iOS implementation worklist

Current step-by-step plans and status: [implementation tracker](IOS_PERFORMANCE_IMPLEMENTATION_TRACKER.md).

## Current release candidate — December 9, 2026

Live App Store version: 2.0.7. Native candidate 2.0.8 (15) was submitted to
Apple for review after restarting Xcode resolved the App Store Connect
authentication error. Build and
simulator launch pass; visual acceptance, TestFlight and physical-device checks
remain open. See [IOS_APP_HANDOVER.md](IOS_APP_HANDOVER.md) and the
[release checklist](../docs/PLAY_TOGETHER_RELEASE_CHECKLIST.md).

## Group details and Series chat presentation — December 9, 2026

Group details places visibility beside the name and arranges skill, activity,
and membership/role labels in a trailing row beneath the location. Discover
group cards show visibility and the signed-in viewer's role/status; the client
loads every `/groups/mine?scope=all` cursor page to include memberships beyond
the 100-row page size. Group and game ellipsis menus include share/report and
appropriate leave/Stop playing actions. Attendees can report other players
through the shared report form. The report and membership features use existing
API routes; no Worker deployment or database migration was made.

The December 5 group card arrangement below is superseded. Series chat keeps
its accent header icon, tinted message tiles, title hierarchy and trailing
navigation chevron. Chat access, unread state/counts, game selection and
navigation behavior are unchanged.

## Native recurring-schedule restoration — December 4, 2026

The iOS app now contains the previously implemented 26-week recurring flows:
multi-weekday creation and review, extension, legacy adoption, and modern
schedule management. Source was restored from the preserved
`feature/ios-website-parity-20261204` worktree into the active checkout without
switching branches. Xcode build and simulator launch pass. Live schedule writes,
transport/recovery scenarios, VoiceOver/Dynamic Type and physical-device
acceptance remain open; no API/database/site deployment or store release was
performed. See [IOS_RECURRING_CONTINUATION_HANDOFF.md](IOS_RECURRING_CONTINUATION_HANDOFF.md).

## Performance analysis and plan — November 30, 2026

- [x] Review launch, community, maps, private content and image loading sequentially.
- [x] Record controlled simulator request baselines and measurement gaps.
- [x] Produce the [prioritized performance plan](IOS_PERFORMANCE_FINDINGS_AND_PLAN.md).
- [x] Owner authorized improvements; Stage 1 court-first native loading implemented locally.
- [x] Seven loading checks and targeted simulator/error/light/dark checks pass.
- [x] Stage 2A selected-tab discovery loading; public simulator checks and final build pass.
- [x] Stage 2B same-session account refresh coalescing; 15 synthetic checks and native build pass.
- [ ] Stage 2B real sign-in/biometric/session and physical-device acceptance.
- [x] Stage 2C shared Inbox/badge reads and coordinated polling implemented; 35 account/notification synthetic checks pass, including session-pinned read batches and uncertainty fixes.
- [x] Stage 2C synthetic signed-in Inbox lifecycle, light/dark, read-one/bulk uncertainty, hide interruption, expired history and access-revocation runtime gates.
- [x] Stage 3 bounded My Games map detail scheduling; 47 focused checks, native build and synthetic signed-in before/after/guard checks pass.
- [x] Stage 4 cover preparation, owner-avatar in-flight sharing and session guards; 57 checks, normal build and scoped light/dark simulator checks pass. Owner accepted; broader live/device acceptance stays open.
- [x] Stage 5A group-request pending feedback/session guards: matched baseline/candidate and scoped simulator gates pass.
- [ ] Stage 5A game action candidate: row progress, pinned requests and validated readiness; simulator checks in progress.
- [x] Owner confirms photo uploading is working (November 30); other media safety/performance checks remain open.
- [ ] Stage 5C group discussion loading: measure first visible posts, duplicate requests, pagination, refresh and foreground behavior; preserve membership/access and private-content clearing.
- [ ] Physical/real-account auth, biometric and APNs acceptance remains separate.
- [ ] Stage 2A signed-in/private Feed and autocomplete runtime acceptance.
- [ ] Complete physical-device, signed-in, frame/CPU/memory baseline and regressions.

[Per-step findings and status](IOS_PERFORMANCE_ANALYSIS_HANDOFF.md). Native stages 1, 2A, 2B, 2C and 3
source changed locally; no release changed. Real-device speedup acceptance remains open.

## Game reminder correction — November 30, 2026

**IOS-REMINDERS-2026-11-30:** Production scheduler `237f8e5b-aeb2-42b6-b1f7-11528d09ddaa` now generates
reminders. Source `e7ec1ba4408ca1985e63743e753deecd5a345a2f` preserves the existing sender/maintenance behavior;
Preview, downloaded-bundle and natural minute-cron checks passed. All variables,
resources and secret names were preserved. API/APNs/website/native releases and
schema were untouched. Tests: 106/106 pass; API/Functions typechecks pass.

- [x] Attribute missing generator in deployed scheduler; read Production guides.
- [x] Commit, inspect and validate isolated scheduler; release Preview then Production.
- [x] Verify downloaded executables, live crons and unchanged settings/bindings.
- [x] Publish the [26-kind notification catalog](../docs/NOTIFICATION_CATALOG.md).
- [ ] Confirm profile/game for the requested one-off test; record provider and receipt.
- [ ] Verify natural reminders for both lead times, Inbox, receipt and authorized tap.

[Full issue log and rollback](../docs/IOS_GAME_REMINDER_INVESTIGATION.md).
No native implementation/rebuild is needed solely for this scheduler fix.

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

> **Chronological native implementation worklist, not a deployment procedure.**
> Deployment and Production statements below describe their dated work items.
> For current website/API architecture and releases, follow the repository
> [`AGENTS.md`](../AGENTS.md) and
> [`DEPLOYMENT_WORKFLOW.md`](../docs/DEPLOYMENT_WORKFLOW.md). For current
> native build/store state, use [`IOS_APP_HANDOVER.md`](IOS_APP_HANDOVER.md).

## Game capacity, waitlist and guest rules — November 23, 2026

Owner clarified participation and guest rules. Standalone public/unlisted games: capacity increases leave pending join requests pending until the host individually approves players. If capacity is reduced below attendance, the latest confirmed player(s) are moved to pending host approval and notified; a later increase still requires individual host approval. Group games: capacity decreases move the latest confirmed player(s) to the back of the group waitlist. If that frees places, earlier existing waitlist requests fill them first in request-time order; eligible active members auto-confirm without a toggle, but pending game-join requests are excluded. Newly displaced members are notified and receive another notice if later confirmed. Reserved offers remain protected. In group games, only the group Owner, Co-owners, and Organizers can add their own guests without approval when space is available; any of those roles can approve or reject other members' guest requests. For standalone games, only the game host can directly add guests or approve/reject guest requests. A full-capacity failure adds no guests; approval requests remain pending. Guest-decision permission does not grant broader game edit/cancel/remove authority.

The “Open conversation” action now displays the unread count from its chat room, for both standalone and group series chats; it refreshes after returning from chat. Existing in-chat read tracking clears visible messages. Website uses the same game edit endpoints and server policy as native iOS; its capacity preview explains the rules and lists affected players and group promotions. The Help, Terms and Privacy pages now describe current capacity, approval, FIFO waitlist and notice behavior, replacing obsolete auto-approval wording. Website/functions build and Xcode BuildProject passed; the latest native build log is `BuildProject-Log-20261123-162747.txt`. All four focused game/group/push backend suites pass (389/389). The full repository suite passes 725/732, with seven failures in native provider/auth, court-grouping expectations and geocode expectations outside this policy slice. The role-scoped guest API is deployed to the feature Preview (deployment f6939c04); production is unchanged. The latest native pending-count and capacity-alert changes are build-verified but still need physical-device acceptance.

**Declined participation visibility:** when a host rejects a standalone join request (or removes a player), that game is excluded from the affected player's All/My Games feeds and Find Games results. It remains in My Games → Cancelled/history for context. Other players can still discover the public game. This follows the fact that a rejected/removed request cannot be submitted again for that same game.

**Navigation capsule spacing:** the Play Together and Courts leading toolbar buttons now include equal horizontal inset around their icon/label content. Review in both appearances and on narrow devices.

**My Games history:** the Cancelled filter existed in the API and native view list but was offscreen in the horizontally scrolling filter row. Replaced it with an always-visible three-column filter grid and labeled the filter “History”; website uses the same label. Build and visual acceptance remain open.

## Current next development step — November 23, 2026

**Owner acceptance:** the owner reports that item 1 from the App Store readiness list (court discovery and game creation) works and has been tested. Record this as owner-reported acceptance of the primary flow. The owner did not enumerate each technical edge case, so keep the detailed G01–G04 gates in `../docs/IOS_FEATURE_PARITY_CHECKLIST.md` open until individually verified; do not imply those were all covered.

**Current: Batch 4 — game participation and management.** Core rules are implemented locally; targeted backend tests pass. Continue two-account end-to-end acceptance of joining/requesting, withdrawing/leaving, host approval/rejection, removal, attendance/capacity, guests, waitlist/place offers, invitations, and recurring-game lifecycle. Include the new standalone-versus-series chat unread indicator. Verify navigation and updated state on both accounts. Consult the detailed checklist before changing APIs.

The court work already implemented includes country-aware international discovery, country-prioritized address suggestions, facility grouping with aggregate court counts, three-day court caching (weather remains uncached), and current signed-selection-proof refresh. Build and functions compilation passed as recorded below; the owner has now reported testing item 1 successfully. Keep notification-specific acceptance last, per owner direction. It still includes permission-prompt suppression, group/waitlist/discussion surfaces, 24-hour/3-hour reminders and tap routing, opt-out/reschedule/departure behavior, and physical-device permission/receipt.

**Immediate next actions:** install the current native build and verify on-device that the pending guest count stays visible, approval and direct-add capacity failures show alerts without moving/collapsing the screen, and requests remain pending. Use two accounts to verify group Owner/Co-owner/Organizer guest permissions and standalone host-only decisions. The role-scoped guest API is already on feature Preview; production is unchanged. Continue remaining guest, invitation, edit and recurrence scenarios. Preserve detailed court edge-case checks; keep full notification acceptance last.

**November 24 follow-up:** pending join requests and guest requests include request date/time in API responses and native/website host UI. Capacity-demoted standalone requests get a fresh timestamp. Preview D1 migrations 0036 and 0039 have now been applied, the schema and push-event trigger verified, and the code deployed to `https://feature-play-together.opencourts.pages.dev` as `c27ca0df`; Production is unchanged. The missed prior notice was not backfilled. Retry a capacity reduction with two accounts and confirm the displaced player receives an in-app notice; verify APNs separately because it requires iOS permission and device registration.

## Stability priority — November 22, 2026

Owner paused feature work after Edit Game returned to the main map and other actions opened unexpected screens. Simulator baseline reproduced Play Together → My Games → Saturday game → Edit game: editor flashed, then Map appeared; process stayed running. Treat as navigation/presentation failure, not a crash. Targeted changes retain NavigationLink source rows and presenting game/group state when covered by child screens; in-flight work is invalidated, while account changes and scene privacy clearing remain. My Games/My Groups retain explicit account-change clearing. The first lifecycle-only build still reproduced the collapse. Presentation ownership was then moved from transient AppHeader toolbar content to stable ContentView; toolbar buttons now use bindings. That build passed but both Edit and Invite still collapsed to Map in a freshly built simulator binary. Host dialogs were then consolidated into a single NativeGameHostAction item sheet on the parent game-detail List, capturing game/version independently of participation reloads. Edit stayed open and Cancel returned to the correct game in the simulator after this move. Owner then confirmed cancel/other game-detail actions shared the failure. All participation confirmation dialogs and the leave-place sheet were also moved to the parent List; the leave form now owns its draft/busy/error state, with existing guarded mutation callbacks. Account/scene changes clear parent presentations. Owner also requested predictable dialog placement. Destructive confirmations now use centered system alerts with action-specific labels; game tools/leave use explicit large sheets. Build passed (19:18:37). Simulator acceptance passed: Edit/Cancel, Invite/Done, Schedule/Done, centered Cancel Game alert/safe Cancel, Stop Playing/Keep my place, Courts→Map→reopen Play Together, and Account. No saves, invites, destructive confirmations or other server mutations were performed. Physical-device retest, actual edit/decision outcomes, scrolling refresh continuity, other routes and accessibility remain open. Do not mark the wider stability audit complete.

Owner separately confirmed **game request notifications work on the real iPhone**. Group request receipt/tap had already been confirmed. This confirms delivery only; remaining navigation, request decision and lifecycle acceptance stays open.


Latest verified push status (November22): real iPhone17 Pro Max registered under confirmed sam test; corrected hosted sandbox diagnostic received Apple200. Dedicated sender/Preview opt-in active for that tester only. Owner confirmed physical alert receipt; tap and event-queue acceptance still pending; see newest execution log below. Production and existing auth secrets unchanged.

## Group-game policy decision — November 21, 2026

User clarification supersedes historical public-group event exceptions (including migration 0022 and the November 18 public-event rollout notes): **all group games are members-only, in both public and private groups**. Public visibility exposes the limited group preview, never its games. A player requests group membership first; an active Owner, Co-owner or Organizer approves the request; only then can that approved active member view/join group games, subject to capacity and existing lifecycle rules. Pending, rejected, removed and signed-out players have no group-game access. Game-host approval, invitations and shared URLs cannot substitute for membership approval. Standalone public/unlisted games retain their separate host-approval rules. Organizers approve/reject membership requests but do not gain group metadata, role-assignment, archive or other managers' game powers. Legacy Admin compatibility remains existing behavior.

Local implementation: membership checks in details, discovery/feed, participation, chat, invitations, inbox and push delivery; migration `0036_members_only_group_games.sql` restores the database participant guard and includes Organizers in membership-request notifications. At the November 21, 2026 checkpoint, this migration and server changes had not yet been applied remotely. That dated status was superseded by later Production rollout records; the December 9 migration-ledger check reported no pending Production migrations. Review existing outsider attendance/requests for a separate explicit migration decision before rollout; this migration does not silently delete historic attendance. Native group membership approval UI is now implemented locally with a timestamp conflict guard (latest continuation); check the current deployment handoff for backend rollout and acceptance status. Native request/leave and approved-member game navigation exist.

Prepared November 21, 2026 from the iOS blueprint, parity checklist, handovers and current Swift source. This is an ordered planning list, not a claim of full implementation or acceptance. The detailed item IDs and rules remain in `../docs/IOS_FEATURE_PARITY_CHECKLIST.md`; current server handlers and newer handoff entries override historical notes.

**Status key:** Available = present in source, but not necessarily fully tested. Partial = some screens or actions exist. Not built = no complete native implementation found. Verification is separate from implementation.

## Existing foundation

- **Courts and weather — Available:** map/list, location search, filters, directions, weather, US radar and international forecast paths. Audit daylight planning, refresh/freshness and partial failures against the site without regressing the existing app (C01–C16).
- **Community navigation and discovery — Partial:** full-screen Play Together, Courts return, shared account, Feed, Find Games, My Games, Groups and Players; public discovery/search, filters, details, pagination, sharing and directions exist. Read-only iPhone 18 Pro acceptance passed the primary Feed, games, groups, players, profile, account, inbox, notification-settings and game-detail destinations/back paths. Membership revocation also passed for an isolated non-owner Preview member: after leaving Reston Tennis, the group disappeared from Feed/My Groups and private member-only routes were unavailable. A stale game-card check was not possible because the group had no upcoming events. Owner confirms Feed works on their phone (D01–D12, M01).
- **Native identity — Partial:** native Google and Apple sign-in, adult confirmation, Keychain session and sign-out exist. Owner confirms Apple/Google provider linking resolves to the same player in isolated Preview and confirms Face ID enable/disable, background-return unlock and passcode fallback. Native provider linking is implemented in the iOS app and deployed with migration 0038 to isolated `feature-play-together` Preview. Optional Face ID/Touch ID session lock remains opt-in. Verify remaining expired/revoked-session, sign-out/switching and recent-auth recovery cases; production native access is not established (A01–A11).
- **Profile and players — Partial:** profile editing, discovery opt-in, player search, invite picker, block/report and blocked list exist. Photos and the complete invite lifecycle are not finished (P01–P09, L01–L06).
- **My Games and groups — Partial:** game schedule filters and waitlist offer actions, group search/previews, My Groups and membership request/leave exist. These do not yet constitute full game or group management (M02–M05, R01–R12).


### Recent Players and toolbar polish — November 22, 2026

Players rows now open profiles from a chevron-free identity button; Invite is a text-only pill, with Invite and safety actions remaining separate. Find Games and My Games use single-line principal titles with tighter scaling to fit current leading/trailing controls. BuildProject passed in 4.919 seconds (`ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-232624.txt`). Physical-device title readability, profile navigation and independent row tap targets remain to be verified. No tests or backend mutations.

Groups tab My Groups and Invitations shortcuts now use explicit buttons and navigation destinations, so they keep their routes without the crowded disclosure chevrons. BuildProject passed in 4.695 seconds (`ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-232728.txt`). Confirm both destinations on-device; no tests or backend mutations.

The Groups discovery panel now uses a compact bordered search field with an integrated search icon, plus green text/icon shortcuts separated by fine dividers instead of oversized tinted capsules. BuildProject passed in 4.741 seconds (`ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-233000.txt`). Verify appearance and touch targets on-device; no backend changes or tests.

Group details Member details action and metadata rows now use 44-point minimum heights with zero vertical row insets; the extra Create group game vertical padding is removed. BuildProject passed in 4.833 seconds (`ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-233257.txt`). Verify row density/taps at normal and large text sizes on-device; no backend changes or tests.

Group search results now position the Private/Public chip immediately beside the group name and keep the disclosure at the far edge; long names can scale to fit. BuildProject passed in 4.794 seconds (`ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-233354.txt`). Verify long-name wrapping/legibility on-device; no backend changes or tests.

Public group detail now presents cover, title/visibility, location, description, member details, sharing and access note as one compact card; the nav title uses the group name. Bottom scroll content reserves the floating dock height, fixing inaccessible final text. BuildProject passed in 8.962 seconds (`ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-233733.txt`). Verify visual hierarchy, scrolling and actions on-device; no backend changes or tests.

Membership and Share are now separate direct List rows to prevent their tap targets from overlapping; the owner screenshot showed the expected Group members screen. Group member search uses a trailing magnifier in the bordered field, and member rows use 44-point minimum height without vertical insets. BuildProject passed in 4.439 seconds (`ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-234134.txt`). Check search and compact row layout on-device; no backend changes or tests.

## Ordered implementation batches

1. **Account and reliable identity — acceptance partly confirmed.** Owner confirms Apple/Google provider linking resolves to the same player in isolated Preview, and Face ID enable/disable, background-return unlock and passcode fallback work. Continue with session expiry, sign-out everywhere, account switching, adult eligibility, recent authentication and account deletion/owned-group restrictions (A01–A11, P01–P02, P07–P09). Production native access is not established.
2. **Personal Feed and navigation — primary acceptance passed.** Your Groups content/links and All/My Groups/My Games filters are implemented; the rail excludes pending and archived groups. Read-only iPhone 18 Pro acceptance passed Feed, Find Games, My Games, Groups, group detail/Discussions, Players/profile, Account, Inbox/notification settings and opening a game from Inbox, including back paths. Membership revocation passed for the isolated non-owner Preview member; the group dropped from Feed/My Groups after leaving and private member-only routes were unavailable on re-entry. A stale game-card check remains unverified because the group had no upcoming games. Owner confirms Feed works on their phone (D11–D12, M01–M04).
3. **Create and discover games — Partial local implementation.** The native form supports signed/manual court selection, public/unlisted/group visibility, court time zone, duration, capacity, repeats and exact-body retries. Group suggestions use current groups/mine active Owner/Co-owner/Organizer memberships, refresh before new submissions, and send groupId/instant join policy; final authorization remains server-side. Xcode build, eight native membership fixtures and the existing games/groups suite (103/103) pass; the subsequent native-bearer acceptance expansion passes 125 games/groups/native-auth checks. Finish authenticated creation for public/private groups, permission/archive/account-change races, ambiguous retries and DST acceptance; Live simulator lookup now returns Fairfax court rows; invalid-place errors display beside the controls and input edits clear old results. Signed discovery uses a 45-second request timeout. Center-row court selection and its visible/accessibility selected state now pass simulator checks; editing the query clears selection. Games never reserve a court (G01–G04).
4. **Join and manage games.** Add joining/requesting, withdraw/leave with optional private reason, participants, host approval/rejection/removal, attendance and organizer controls, edits, cancellation, capacity and refresh. Follow server-authorized rules for public and private group events (G05–G08, G10, G13).
5. **Guests, waitlists and invitations.** Add guest request/cancel and independent approval, eligible direct guest controls, waitlist join/queue/offers/accept/leave, game invitations and eligible-player picker, recipient inbox and request flow, unlisted/share links, revocation, expiration and capacity errors (G09, G11–G12, G14–G15, L03–L05).
6. **Groups and group management — Partial local.** Create/edit public or private groups and their member/public descriptions, location and skill; cover photos; member directory and requests; owner/co-owner/organizer roles and permissions; invites, group games, archive and privacy transitions. Private member content must clear when access changes (R01–R12).
7. **Recurring games.** Historical baseline: create 2–12 weekly occurrences; show each date and status; support single/future reschedule or cancellation with a server preview, exceptions, conflict recovery and stable request IDs. The current native implementation is documented in the December 4 handoff below; attendance and invitations remain per occurrence (S01–S06).
8. **Profile photos and shared avatars.** Native image selection, crop preview, upload/replace/remove, initials fallback and authorized avatar display in Players, games, groups and chat. Replace the shared top account icon in Courts and Play Together with the signed-in player’s authorized profile photo; use an initials/person fallback, refresh after photo edits, and clear it on sign-out/account changes or revoked access. One explicit photo-sharing choice applies across these contexts; sharing requires a saved photo and removal disables sharing (P03–P06, R03, L02).
9. **Game and group-series chat.** Authorized rooms, chronological messages and avatars, reliable latest/earlier scrolling, keyboard-safe composer, unread/read state, mute, retries, system messages and reporting. Follow server access, inactivity and retention rules (H01–H08).
10. **Group discussions.** Members-only discussions tab/count, posts and one level of replies, editing/deletion and conflict handling, likes, following, role labels, moderation, locking and reporting. Respect current membership and notification permissions (T01–T11).
11. **Notifications and links.** In-app inbox, unread/read-all, preferences, event types, access-aware destinations and native deep/universal links. Then add native APNs registration and delivery integration, permission handling, closed-app receipt and routing; existing web push does not supply native APNs (N01–N09).
12. **Safety, moderation and policy.** Complete reporting for all relevant content, authorized moderator workflows and evidence handling; account suspension and privacy/terms/help behavior; clear private data after block, removal, archive or sign-out (Q01–Q08).
13. **Courts and weather parity audit.** Compare daylight/solar planning, court context, refresh/freshness, partial failures and international time zones with the website. Preserve working US and international behavior (C14–C15).
14. **Acceptance and release readiness.** Test each batch as implemented, then verify end-to-end: simulator sizes, light/dark, Dynamic Type, VoiceOver and touch targets; isolated two-account access, blocking, capacity and DST/race cases; physical iPhone sign-in, photos, chat and APNs. Record exact evidence and remaining gaps (V01–V14).

## Implementation rules

- Use the existing native SwiftUI app and the shared backend/account identity; do not create a separate community database or use a web wrapper.
- Development writes and acceptance use isolated Preview/test accounts, not production data. Do not change production resources, secrets, signing, bundle ID or store settings without explicit authorization.
- Backend permissions and capacity are authoritative. Recheck access and clear private cached content on logout, blocking, removal, archive or access failure.
- Keep layouts compact, icons and selected states consistent with the existing app, and controls accessible; do not add nonfunctional placeholder actions.
- Build and verify each batch, update the existing detailed parity checklist/handover with actual evidence, and do not mark an item complete solely because a screen builds.

## Primary references

- `../docs/IOS_FEATURE_PARITY_CHECKLIST.md` — detailed requirements and acceptance IDs.
- `../docs/IOS_UPGRADE_HANDOVER.md` and `../README_MAC_XCODE_CONTINUE.md` — implementation context, environment and safeguards; some chronological claims are superseded by later entries.
- `../docs/PLAY_TOGETHER_IOS_BLUEPRINT.md` and `../docs/PLAY_TOGETHER_HANDOFF.md` — product rules, native architecture and current handoff.
- `../docs/GROUP_DISCUSSIONS.md`, `../docs/GAME_CHAT.md`, `../docs/NOTIFICATION_ARCHITECTURE.md` — detailed discussions, chat and notification behavior.
- `../docs/PLAY_TOGETHER_TEST_RESULTS.md`, `../docs/PLAY_TOGETHER_RELEASE_CHECKLIST.md`, `../ios-app/README.md` — verification history, release requirements and existing app context.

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

Local G09 implementation is now in `ios-app/NativeGameParticipation.swift`: confirmed participants select 1–3 guests; ordinary players submit a pending request, while the server's `canAddGuestsDirectly` flag controls direct guest additions for eligible roles. The UI shows requested versus confirmed counts, allows confirmed-guest cancellation or pending-request withdrawal with explicit confirmation, and preserves the player's own place. For group games, the Owner, Co-owners and Organizers see and can approve/reject pending guest requests; for standalone games, only the host can do so. Pending requests are surfaced both on the collapsed Guest places disclosure and beside Number of guests. A full-capacity response to a direct add shows an alert and confirms that no guests were added; a failed approval keeps the request pending and explains how to increase capacity. Guest controls close with the game. Guest data clears on reload/errors/account/scene changes and is filtered by the latest participation permissions. Mutations use existing bearer/CSRF transport, refresh roster/game/guest state and are never automatically retried after an ambiguous response. Device acceptance for the new badge placement and full-capacity alerts remains pending.

Rules come from `docs/play-together-participation.md` (Member-brought guests), current `game-guests.ts` and `GameGuests.tsx`: guests are counted places attached to a confirmed player's attendance; they gain no account/group membership/private-content access and no guest identity is collected. Pending requests reserve no capacity. Approved guests and active waitlist offers count against available places; approval is whole-party atomic. Leaving releases the player and attached guests. Native UI does not infer direct-add permissions from role names.

Native bearer regression covers duplicate request handling, unauthorized approval denial, whole-party capacity rejection with pending state intact, independent cancellation, approve/reject, durable guest approval notification events, Organizer direct additions and membership-revocation denial. No live game mutations or migration were made in the original guest slice. The role-scoped guest-request API was subsequently deployed to feature Preview only; production is unchanged. APNs remains a separate pending implementation; these actions reuse existing durable server notification events.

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

At the November 22 checkpoint, the next batch was recurring-game occurrence
management (S02–S05). That plan has since been implemented locally and expanded
to the 26-week, multi-weekday flows recorded in the December 4 continuation
handoff. Live transport, accessibility and device acceptance remain open.


## Native recurring schedule management — November 22, 2026

Implemented NativeSeriesManagement.swift, linked from current manager Host/Group game management → Manage schedule for an upcoming game. The existing game-series endpoint supports a standalone game or an authorized series; no new endpoint/schema was added. Verified current functions/lib/game-series.ts, src/ManageSeries.tsx, game-time.ts contracts and the series section of PLAY_TOGETHER_IOS_BLUEPRINT.md. The old cookie-only/native-endpoint warning is historical for the current checkout: existing native bearer/CSRF transport works in the added local cases, without a separate schedule endpoint. Remote rollout/acceptance remains separate.

The native sheet lists authorized dates with court-zone time, confirmed places/effective capacity, cancelled/past status, individual exceptions and visible/accessibility selection. It offers single/future date/time changes or cancellation. Future rescheduling preserves individual exceptions by default; cancellation sends preserveExceptions=false. The selected occurrence's IANA zone is used for DatePicker and Gregorian/POSIX startLocal encoding. Missing/invalid zones block date changes rather than silently using the phone zone. Server validation remains authoritative for DST folds/gaps, every target's 180-day window and duration/spacing.

Preview is explicit and read-only for the schedule. The review lists every affected old/new date and server-provided skipped date/reason before an explicit Confirm reschedule/Confirm cancellation; Keep schedule discards the preview. A frozen apply body includes the reviewed input, planHash and one UUID. Uncertain transport/response failures preserve only that exact retry body/anchor/original actor in memory, not visible old plan rows. Retry same confirmation reuses it; Check current schedule reloads current authorized dates before ending the retry. Account/scene/disappearance clears visible schedule/review state and stale generations cannot restore it. Original-player guards prevent another account using the body; nothing retries automatically. A definitive 4xx other than408 discards the old confirmation and requires refresh/new preview. A 409 never overwrites automatically. Leaving an uncertain confirmation warns to check My Games. Acknowledgements validate ok=true, including idempotent replies with no changed count. Occurrence IDs, attendance and invitations are never recreated by the client.

Validation: Xcode BuildProject passed; full local backend suite627/627 across33 files passed (175 group checks). Fifteen added native-bearer cases cover public/private group listings and exact retry, ISO list versus millisecond plan dates, read-only preview, stable occurrence/attendance records after reschedule, future exception preservation and cancellation, Owner/Co-owner/Organizer/legacy Admin/Member scope, Organizer per-occurrence filtering/skips, version/role/archive changes after preview, CSRF/original actor/request-ID protection, a later occurrence's DST gap, and standalone public/unlisted schedule use. Backend TypeScript and git diff --check passed. RunCodeSnippet passed ISO/fractional dates, millisecond plan decoding, both DST-fold instants producing the same wall string for server rejection, invalid-zone rejection, stable retry bytes/request ID, cancellation omission/preserve flag, skipped-date decoding and idempotent acknowledgement fixtures.

UI evidence is NETWORK-FREE PREVIEW FIXTURES, not live schedule acceptance. SwiftUI #Preview fixtures use the actual occurrence/review row components; the iPhone18Pro simulator UUID B0DF137B-1CF1-4D65-B682-3C70FC66192F rendered selected/upcoming/exception/cancelled/capacity states and changed/skipped dates. Light and dark schedule reviews had no clipping/overlap. Root visually reviewed occurrence states and dark review. Evidence directory: `/var/folders/f9/zp9bxcn162s728_11yqvm6d00000gn/T/ActionArtifacts/F5E9F9D8-B7BD-479B-BB80-F59B532C6672/RenderPreview/`; files `Schedule review - 2026-11-22 at 8.44.43 AM.png`, `Occurrence states - 2026-11-22 at 8.44.52 AM.png`, `Schedule review - 2026-11-22 at 8.44.59 AM.png` (actual filenames contain a narrow no-break space before AM). These fixtures are development previews only, not fake application/backend records. Main initial destination selector used platformName iOS Simulator and produced a matching warning but selected the correct known simulator; subsequent identifier-only renders matched. Current account has no upcoming managed game, so full native selection/form/preview/confirm/retry navigation and permission/lifecycle races remain unverified. No live series preview/apply requests, schedule/member/account changes or phone installs occurred. Explicit simulator session ended.

Device safeguard for continuation: the user selected a physical iPhone17ProMax in Xcode and configured their development team; the device build subsequently succeeded. Do not assume the current destination is a simulator. DeviceInteractionInstallAndRun describes using the current target, so it was deliberately not invoked for this slice. Preview renders used the explicit known simulator identifier; phone selection/signing were left unchanged. Use explicit simulator-only verification and do not install work-in-progress builds on the phone without a clear user request. BuildProject only builds.

This November 22 checkpoint is historical. The December 4 handoff records the current 1–26-week, multi-weekday native implementation and its build/launch evidence. Live schedule creation, full failure/recovery acceptance, accessibility and physical-device verification remain open. S06's independent attendance/invitation/guest/waitlist acceptance stays open. No deployment, migration, production change, credentials or signing changes were made by this slice.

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


## Current simulator photo-flow verification — November 22, 2026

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


## Chat composer continuation — November 22, 2026

Batch9/H05 now Partial local: fresh-access send and stable exact retry, unified normalized UTF-16/control validation and compact accessibility-aware composer. Final Xcode build, nine Swift boundary fixtures plus retry payload checks, and two targeted backend retry/rate cases pass. Explicit simulator runtime room is read-only; keyboard/Send, writable-room send/lost-response/access races remain pending. Dark/AX3 preview render timed out. See IOS_APP_HANDOVER.md for evidence and next steps. No backend/remote mutations or deployment in this continuation.


## Chat composer layout acceptance continuation — November 22, 2026

Actual composer verified through temporary network-free simulator harness: eight-line draft scrolls within three visible lines; Send and147/2,000 counter visible in portrait/landscape. Harness removed from source afterward. Hardware keyboard mode prevented onscreen-keyboard occlusion acceptance; live writable-room send/retry, empty-draft UI and accessibility/device acceptance remain open. Full645/645 backend suite and final normal-source Xcode build pass. H05 remains Partial. Next independent implementation is H04 read/unread cursor and mute/unmute; preserve writable-room acceptance gate. See latest IOS_APP_HANDOVER.md for exact evidence and limitations. User requires documents/checklist and next-task statement after each completed task.


## Native read/unread and chat mute — November 22, 2026

Batch9/H04 Partial local: visible-end read cursor, unread preservation while browsing earlier messages, shared-series mute/unmute, fresh access checks and explicit recovery implemented. Full648/648 backend checks, typed-payload Swift fixtures and Xcode build pass. Populated unread/mute mutations, cancellation/access races, inbox integration and accessibility/device acceptance remain open. H03/H05 acceptance gates carry forward. Next implementation is H08 message reporting; then notifications/inbox integration. See IOS_APP_HANDOVER.md for contracts and evidence.

H04 simulator layout review: mute guidance, collapsed/expanded privacy, Latest, Refresh and Done pass in existing own-only read-only room. No unread badge or preference mutation acceptance; session ended. Existing offscreen Past-filter discoverability logged for later UX work. Evidence in latest handover. Next remains H08 message reporting.


## Native message reporting — November 22, 2026

Batch9/H08 Partial local: eligible-message ellipsis, fresh authorized report sheet, five categories,1,000-unit validation, explicit confirmation, server acknowledgement and uncertain/rejected outcome recovery implemented. Four native-bearer cases and full652/652 backend checks, native model fixtures and final Xcode build pass. Network-free simulator form/picker/counter/confirmation/Keep editing pass; no real report submitted. Populated menu/sheet/submission, live access/rate/evidence races, accessibility/device/keyboard acceptance remain open. All earlier chat/photo/server-rollout acceptance gates carry forward. Next ordered task is batch10/T01–T03 members-only discussion list/count and post/reply reader. Notifications/inbox/H04 integration follows in batch11. See latest IOS_APP_HANDOVER.md for evidence and continuation details.


## Members-only discussions reader — November 22, 2026

Batch10/T01–T04/T10 Partial local: separate Group details/Discussions controls with viewer-visible count; authorized post list/fulltext thread, staff labels/avatars/time, latest50 chronological replies and20-post cursor pages, fresh retained-page rebuild and access clearing. Full655 backend checks, Swift model/pagination fixtures and final Xcode build pass. Simulator verifies existing real empty group/count/refresh/section switching; dark/AX3 component preview reviewed. Populated thread/back/pagination/access-race and full accessibility/device acceptance remain open. No discussion mutations or deployment. Next: new-discussion/reply composers (T03/T05), fresh member/lock checks and exact request recovery, then own edit/delete conflicts. See latest IOS_APP_HANDOVER.md for exact evidence and carried gates.


## Discussion and reply composers — November 22, 2026

T03/T05 Partial local: optional120-unit post title,4,000-unit post/2,000-unit reply text, safe title generation, fresh membership/thread-lock checks, explicit draft discard and immutable clientId/request retry. Session-only pending store survives scene/sheet recreation while group remains mounted and clears on actor change/confirmed discard; not persistent across group destruction/app termination. Full658 backend suite, native payload/Unicode/retry fixtures and final Xcode build pass. Actual simulator new-post draft/Keep editing/discard checked without posting; dark/AX3 reply component preview reviewed. Live publication/uncertain retry/lifecycle/access/keyboard/device acceptance remains open. Next: own post/reply edit/delete with versions and conflict recovery; then likes/follow/privileged controls/reporting. Exact evidence/carry-forward gates in IOS_APP_HANDOVER.md.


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

## Current agent continuation — November 22, 2026

Read the current checklist and handover through their latest entries. The immediate next action is physical iPhone 17 Pro Max acceptance of the installed game-detail stability build: repeat Edit/Cancel, Invite/Done, Schedule/Done, centered Cancel Game alert and safe cancel, Stop Playing/Keep my place, Courts→Map→reopen Play Together, and Account. Record only owner-observed outcomes; no server mutations are needed for this retest. The latest handover explicitly gates further feature work on this retest, so do not start another feature batch or mark the broader stability/release audit complete yet.

After stability acceptance, continue the open targeted notification checks: owner-confirmed outcome for the real queued GAME request and its tap destination; test launch from terminated state, notification handling while an editor is presented, current-account/session/membership loss, opt-out/removal, and accessibility. Separately, the deployed membership-decision compatibility needs owner refresh and an owner-chosen approve/reject result. Keep N05–N09 Partial until their full acceptance criteria pass.

Once the stability gate is cleared, resume the ordered implementation batches above. Batch 1 (account and reliable identity) is first in the product backlog; select its next concrete unverified checklist item and record evidence before claiming completion. Preserve the isolated Preview/sam test scope, current group-game policy, production protections and standing owner instructions.

## Follow-up continuation attempt — November 22, 2026

Owner asked to resume development before advancing beyond the current issue. Attempted to open the stability retest on the physical iPhone 17 Pro Max through Xcode Device Interaction; the workspace session rejected that target and offered simulators only. A simulator workspace session was available, but the device-interaction workflow requires a delegated operator for UI events; delegation is unavailable in this session. Therefore no physical retest or new UI acceptance is claimed, and no feature or remote changes were made.

Next action remains the physical game-detail retest listed above. Once the owner can perform or enable that retest, record outcomes. Then resume account/reliable-identity work: A02/A03 are provider/account-association acceptance checks requiring real provider use, while A06 explicit provider linking is the next clearly unimplemented account feature. Do not merge identities by email/name; keep the isolated Preview and production safeguards.

## Community scroll content clear of floating dock — November 22, 2026

Owner reported Feed copy (including “Games do not reserve courts”) and similar rows in other views being difficult to bring above the floating tab button; scrolling reached a point where content slid back under the dock. Root cause: the custom dock is inset outside nested TabView/NavigationStack content, and several nested scroll views do not reliably inherit that safe-area inset. The measured `communityDockHeight` was already applied manually to Group Membership, game detail and other screens, but missing from the main CommunityExplore list and the My Games, My Groups and Players lists.

Added `.contentMargins(.bottom, communityDockHeight, for: .scrollContent)` to those four list roots and passed the existing measured environment value into each view. This leaves the dock in place while giving scroll content a real ending point above it, so final rows and explanatory copy can be fully scrolled clear. No API or data behavior changed. Xcode `BuildProject` passed November 22, 2026 (5.085 seconds), log `ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-210627.txt`. Device scrolling has not yet been visually retested; verify the Feed disclaimer and last rows on Feed, Find Games, My Games, My Groups and Players, including a smaller phone and Dynamic Type. Other dock-backed screens already using the measured margin remain unchanged.

## Phone map screen layout refinement — November 22, 2026

Owner shared an iPhone 18 Pro screenshot showing the map too small within the available screen, detached court-count/location and filter controls, and excess blank space around the map. Updated `ios-app/ContentView.swift`: phone map mode now lays out in the available app height instead of inside a vertical ScrollView with a fixed 520-point map; the map frame uses the measured area above bottom navigation. Court count and location are grouped in a floating material card on the map beside Refresh and Filters actions. The legend sits below that card, and map edges retain a restrained rounded treatment. Refresh remains directly available after removing the outer map scroll view. The Courts list layout and expanded Duo map default height remain unchanged.

Xcode BuildProject passed November 22, 2026 (4.226 seconds), log `ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-211218.txt`. Visual acceptance has not yet been captured. Verify on iPhone 18 Pro and a smaller phone that the map fills the usable area without clipping the dock, the top card/legend do not hide important map content, Filters and Refresh remain easy to tap, and selected-court preview still clears the bottom navigation. Also check light/dark and larger text; adjust if labels wrap or the floating card obscures too much map.

## Navigation actions labeled and separated — November 22, 2026

The owner found the unlabeled people icon beside the account photo on the map ambiguous. Updated `ios-app/ContentView.swift`: the map header now presents a filled, labeled “Play Together” action and a visually independent account-photo button. Updated `ios-app/PlayTogetherView.swift` to give the return-to-Courts action a clear map icon and “Courts” label on the leading side; Inbox and Account remain separate trailing controls. This creates a clearer destination/action hierarchy and keeps account access distinct on both screens. Xcode BuildProject passed in 4.744 seconds; log `ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-211816.txt`. No UI screenshot/interaction was captured. Visually verify toolbar fit, title balance, and accessible tap targets on iPhone 18 Pro and a smaller phone, including larger text. This does not clear the separate physical game-detail stability retest gate.

### Toolbar label and color correction — November 22, 2026

Owner shared a live iPhone 18 Pro screenshot: the new Play Together control rendered as a dark filled, icon-only segment inside the system toolbar glass, so it remained unclear and visually heavier than Feed controls. SwiftUI toolbars default labels to icon-only in some contexts. Explicitly set `.labelStyle(.titleAndIcon)` for both Play Together and Courts actions, and changed the map action from the dark filled capsule to the app’s green accent treatment so it matches the other toolbar controls. BuildProject passed in 5.157 seconds; log `ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-212147.txt`. Confirm on device that titles remain visible and color now feels consistent; no screenshot of this revised build yet.

### Toolbar navigation text made explicit — November 22, 2026

To prevent SwiftUI toolbar label adaptation from hiding the destination names, replaced `Label` controls with explicit `HStack` icon-and-`Text` labels for Play Together on the Courts map and Courts on Play Together. Text is single-line and fixed-size within each control; the controls use the standard green accent, without a separate filled CTA. BuildProject passed (5.333 seconds), log `ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-214817.txt`. Confirm on device that both labels remain visible without crowding the title or profile controls; compilation alone does not verify toolbar rendering.

### Notifications available from Courts — November 22, 2026

Added the signed-in notification bell to the Courts navigation bar, matching Play Together. The labeled Play Together switch is now leading; Inbox and Account are trailing, consistent with the Play Together header’s Courts / Inbox / Account hierarchy. Lifted `NativeNotificationSummary` to `ContentView` and shared it with PlayTogetherView so the inbox badge has one account-scoped source of truth. While Courts is active, the app refreshes unread count on entry and every 30 seconds; the existing Play Together refresh loop runs while that cover is presented. Account changes, sign-out and leaving the active scene clear the summary. Signed-out users do not see the bell. BuildProject passed (7.397 seconds), log `ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-215715.txt`. Device verification of unread badge refresh, inbox navigation and toolbar fit remains pending.

## Inbox spacing and dock overlap — November 22, 2026

Owner-provided iPhone screenshots showed the notification settings taking too much vertical space and the persistent Play Together dock covering notification cards. Condensed the Inbox controls into two rows and changed the Play Together Inbox entry to a full-screen presentation with Done, so cards and notification destinations are not under the dock. Updated `ios-app/NativeNotifications.swift` and `ios-app/PlayTogetherView.swift`; no notification actions or server data were changed. Xcode BuildProject passed in 4.535 seconds (`ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-220508.txt`); visual/device acceptance remains pending. See `IOS_APP_HANDOVER.md` for the exact verification checklist. N01 stays Partial. Immediate next action remains the physical game-detail stability retest; after that, resume Batch 1 account/reliable-identity work per the ordered list.

### Notification card second polish — November 22, 2026

Compacted each notification to a sender/unread/time header, message and game/group context, plus one shared destination/read action row. Reorganized Inbox controls into Settings/filter and unread/bulk-read-with-guidance rows. Full accessibility label, 44-point action row, read confirmation and chat-specific read behavior remain. Xcode BuildProject passed in 4.381 seconds (`ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-221035.txt`). Simulator/device visual, Dynamic Type and VoiceOver acceptance remain pending; see handover for specifics. N01 remains Partial.

### Notification divider spacing follow-up — November 22, 2026

The latest owner screenshot showed excessive vertical gaps around the divider before card actions. Changed each notification from two List rows to a single grouped row/card with an explicit divider and controlled 8-point stack spacing. Xcode BuildProject passed in 4.574 seconds (`ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-221344.txt`). Recheck visual spacing and scrolling on-device; N01 remains Partial. Details in `IOS_APP_HANDOVER.md`.

## Group discussions layout refinement — November 22, 2026

Based on owner screenshots, the Discussions list now shows only the group name in its opening card; the redundant membership explanation is removed. Replaced the large New discussion card with a toolbar plus action beside Refresh. The composer now shows only the group name (no “Posting to” label), places the title count inline, starts the post field at 3 lines (growing through 7), shortens helper copy, and uses compact Form section spacing. Validation, limits, access checks and retry semantics are unchanged. BuildProject passed in 4.412 seconds (`ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-221745.txt`). Device/simulator visual, keyboard, Dynamic Type and VoiceOver acceptance pending. See handover.

### Discussion whitespace follow-up — November 22, 2026

Moved the group name into the discussion screen’s navigation title and removed its extra card. The new-post composer now has a top-right “Post” action instead of a bottom button card, zero Form top scroll margin, compact section spacing, inline title count and a larger 6–12-line body editor. Existing validation and submission callback are preserved; reply/edit forms are unchanged. BuildProject passed in 4.598 seconds (`ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-222644.txt`). Visual, keyboard, VoiceOver and Dynamic Type acceptance remain pending; details in the handover.

## Group detail spacing and hierarchy — November 22, 2026

Based on owner screenshots, moved the loaded group name into the inline navigation title; condensed cover/location/public copy and visibility/membership/role into one summary card; converted role-sensitive member tools plus description/skill into one compact card with controlled rows/dividers; and reduced section spacing. Kept permission gates, destinations, archive/leave confirmations and measured dock margin. Changed `ios-app/NativeCommunityLists.swift`. Xcode BuildProject passed in 4.292 seconds (`ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-223250.txt`). Device visual, touch, Dynamic Type and dock-clearance acceptance remain pending; see handover.

## Discussion thread spacing follow-up — November 22, 2026

Tightened the discussion detail after owner screenshots: post and reply content now group reactions/actions into controlled stacks; Like and Follow share one compact row; lock and reply actions share a section; dock scroll clearance gains 24 points. Changed `ios-app/NativeGroupDiscussions.swift` and `ios-app/NativeDiscussionReactions.swift`. Xcode BuildProject passed in 4.823 seconds (`ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-223550.txt`). No discussion mutations or test runs. Device/visual acceptance remains pending for dock clearance, empty/populated/locked states, smaller phones, Dynamic Type and VoiceOver; see handover. Parity status remains Partial.

## Group detail action routing follow-up — November 22, 2026

Replaced the single custom List cell containing all group actions with direct native Section rows, each owning its own NavigationLink or Button target. This addresses the report that tapping Membership requests and other rows opened Edit group; native tap routing has not yet been confirmed on device. Group name and visibility/membership/role chips now share a `ViewThatFits` summary line with a narrow-width fallback. BuildProject passed in 4.495 seconds (`ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-223939.txt`). Device verification required for every action route and summary wrapping; see handover. No group mutations or tests performed.

## Discussion detail hierarchy polish — November 22, 2026

Moved Write a reply directly under post text and before Like/Follow; moved the ellipsis to the author line; added authorized Lock/Unlock to that menu; removed the standalone lock/reply action card and applied compact List section spacing. Reply opens the existing composer sheet and existing mutation/authorization flows are unchanged. Changed `ios-app/NativeGroupDiscussions.swift` and `ios-app/NativeDiscussionEditor.swift`. BuildProject passed in 4.589 seconds (`ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-224257.txt`). No server mutations or tests. Visual and tap acceptance remains pending; see handover. Parity remains Partial.

## Feed layout spacing follow-up — November 22, 2026

Compacted the Feed’s Your groups area by moving Find into the header beside See all, shrinking group tiles, and removing internal row separators/excess insets. Moved the court-reservation note into the Upcoming games heading instead of a standalone card. Changed `ios-app/PlayTogetherView.swift`; destinations and filters are unchanged. BuildProject passed in 4.976 seconds (`ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-224508.txt`). Device layout/tap acceptance pending; see handover. No server mutations or test runs.

### Feed group header chevron cleanup — November 22, 2026

Removed the manually drawn chevron from the “See all” NavigationLink in the Your groups header. The native disclosure indicator remains, preventing the duplicate `› ›` shown in the owner’s screenshot. Find and See all actions keep their existing destinations. BuildProject passed in 4.747 seconds (`ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-230457.txt`). Device spacing/tap acceptance pending; no backend mutations or tests.

### Remove redundant Feed Find action — November 22, 2026

Removed the Feed’s Find control from the Your groups header because the Groups tab already has a dedicated Find groups flow. See all and group shortcut destinations remain intact. Track the owner’s requested Groups screen organization as separate follow-up work. BuildProject passed in 4.843 seconds (`ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-230645.txt`). Confirm Feed header and Groups search on-device; no backend mutations or tests.

### Groups, My Games and Players density pass — November 22, 2026

Groups: consolidated discovery controls into one compact search/action panel; My Groups and Invitations are adjacent shortcuts. Group result title/privacy are inline; location and approval note share a metadata line and descriptions are capped at two lines. My Games: set List section spacing to zero and reduced the filter row inset to close the gap above the first game; waitlist actions remain within each game section. Players: reduced vertical stack spacing and row insets, preserving 44-point avatar and action targets and the existing action handlers. BuildProject passed in 4.728 seconds (`ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-231228.txt`). Verify visual hierarchy, destinations, filter transitions, and tap targets on-device at normal and large text sizes; no backend mutations or tests.

### Inbox confirmation and return navigation — November 22, 2026

Changed mark-all confirmation to a standard alert with a concise explanation. The action still marks only the captured unread non-chat IDs in the loaded set; later updates and chat notifications remain excluded. Added a visible Back control to the Inbox presented from Play Together, returning to the tab underneath; navigation-link and push-entry behavior remain intact. BuildProject passed in 4.489 seconds (`ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-231538.txt`). Verify confirmation/Cancel/read flows and dismissal on-device; no tests or backend mutations during implementation.

### Inbox top spacing — November 22, 2026

Set `NativeNotificationsView` scroll content top margin to zero to bring the first settings/filter card closer to the navigation bar. BuildProject passed in 4.768 seconds (`ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-231718.txt`). Verify status/nav-bar clearance on-device; notification content/actions unchanged.

### Player discovery Invite label and detail profile — November 22, 2026

Changed the player action from an unlabeled envelope icon to a labeled Invite pill. Tapping the profile information now pushes a detail view containing the complete returned bio, general location and skill; list bio previews remain one line. The profile is built from the current authenticated discovery result fields; no API or privacy contract changed. Invite/block/report remain independent controls. BuildProject passed in 5.679 seconds (`ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-232118.txt`). Verify navigation and long text behavior on-device; no tests/backend changes.

### My Games toolbar title — November 22, 2026

Added a custom principal title that scales and tightens on one line so My Games is not truncated between the Courts button and trailing notifications/account/invitation actions. Existing controls remain. BuildProject passed in 4.773 seconds (`ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-232246.txt`). Verify legibility across device widths and accessibility text sizes.

## Discussion list and inline reply polish — November 22, 2026

Moved the list-card overflow menu to the author line, removed its separate menu row and Section wrapper, and set the List top margin to zero. Write a reply now expands an inline composer under the post rather than presenting a sheet. Inline mode reuses existing access revalidation, validation, pending request identity/retry protections, and send handling; successful submission refreshes the thread. New-discussion and recovery sheets remain. Follow is per discussion post, with delivery governed by Groups notification preferences. Changed `ios-app/NativeGroupDiscussions.swift` and `ios-app/NativeDiscussionComposer.swift`. BuildProject passed in 5.184 seconds (`ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-225129.txt`). No backend mutations or tests. Device, keyboard, accessibility and dock acceptance remains pending; see handover.

### Discussion surface balance — November 22, 2026

Kept distinct system card surfaces for the thread post and replies after owner noted that removing them would make posts blend into the background. Reduced row insets remain; the inline reply editor has no outer card, its input field uses a restrained tint, and its minimum/maximum text height is now 4–8 lines. BuildProject passed in 4.517 seconds (`ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-225638.txt`). Visual/keyboard acceptance remains pending.

### Discussion list white-canvas refinement — November 22, 2026

Replaced the continuous rounded surface with a white discussion-list canvas and fine native separators. The detail thread keeps its separated post/reply surfaces. Suppressed only titles that exactly equal the body-derived auto-title, fixing the duplicate bold/body text visible in the owner’s screenshot. BuildProject passed in 5.411 seconds (`ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-230031.txt`). Device visual acceptance pending; no content mutations.

### Plain-list discussion surface correction — November 22, 2026

The previous white-canvas change still inherited grouped List rows. Set discussions to `.listStyle(.plain)`, white scroll background, and native separators for rows, removing card-style rounding. BuildProject passed in 5.020 seconds (`ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-230226.txt`). Device visual confirmation remains pending.
My Games toolbar follow-up (November 22, 2026): corrected the shortcut distinction—the game-invitations envelope is hidden on My Games while the Inbox bell and profile remain. Shared top toolbars now group controls more tightly; the create (+) action precedes Courts, and My Games/Find Games use centered inline navigation titles. BuildProject passed (4.920 seconds; log `ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-234911.txt`). Physical-device spacing/title confirmation pending.

Play Together Courts now resets the underlying Courts screen to Map and clears selected-court/details/search state before dismissing. The create (+) action is first in the shared leading toolbar group. BuildProject passed (6.189 seconds; log `ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261122-235236.txt`). On-device return behavior remains to verify.
Profile editor polish (November 23, 2026): Bio now starts at four lines and grows to eight before scrolling; General location is marked with a pin icon. BuildProject passed in 5.785 seconds. Visual acceptance pending; no tests or backend changes.

Account and photo screens (November 23, 2026): Added a player identity row and clearer sections/actions on Account. Both Account and Your photo Forms now reserve bottom scroll clearance for the floating dock. BuildProject passed in 6.239 seconds. Confirm last-row visibility and account styling on-device; no tests or backend changes.

Court location autocomplete (November 23, 2026): In addition to the main Courts search sheet and split-screen panel, Create Game now suggests places in both its nearby-court location field and manual address field. Selected suggestions carry resolved coordinates into lookup/creation. Native country inference uses ISO region names/codes; `/api/suggest` now searches globally when no country filter is supplied. Xcode BuildProject passed in 4.549 seconds. Verify international suggestions with the deployed endpoint and on-device; no tests or deployment performed.

Community location autocomplete (November 23, 2026): Added suggestions to Groups name/location, Find Games city/area, and Players city/area/ZIP. Find Games uses selected coordinates and fills the chosen label, Players submits the suggestion’s general area, and Groups searches by the selected area text. BuildProject passed in 4.642 seconds. Verify flows and international result quality against the deployed endpoint; no tests or deployment.

**To do — deploy global place suggestions:** Deploy the `/api/suggest` change in `functions/api/suggest.ts` so requests without a country filter search globally, then verify international city/area and postal-code suggestions in Courts, Create Game, Groups, Find Games and Players against the live endpoint. This backend change is currently local and is not live yet.

### Signed-out Feed, My Games and Players prompts — November 23, 2026

Replaced the generic signed-out `ContentUnavailableView` in My Games and Players with a centered branded sign-in card, feature-specific explanations, and a clear “Sign in or create account” action. Feed now uses the same card to explain the benefits of signing in while leaving public browsing available. Changed `ios-app/PlayTogetherView.swift`. Xcode BuildProject passed in 25.475 seconds (`ActionArtifacts/369F2DB9-4AC4-4F42-8D0A-E71AEBFA507E/BuildProject/BuildProject-Log-20261123-082742.txt`). Visual and navigation acceptance on-device, including signed-in regression and accessibility sizing, remains pending; no backend changes or tests.

### Signed-in Feed membership rail parity — November 23, 2026

Reviewed the signed-in Feed rail, group links and All / My Groups / My Games filters against the website and current API contract. Updated the rail to show only active memberships in active groups, excluding pending requests and archived groups as the website does. Filter selection reloads the matching server filter and clears prior results; group destinations revalidate membership on open. Updated `IOS_FEATURE_PARITY_CHECKLIST.md` (D11 implemented locally; M01 remains Partial). Xcode BuildProject passed in 1.381 seconds (`ActionArtifacts/54B3F7AA-16A9-40F9-A184-2FE08A9CCC9E/BuildProject/BuildProject-Log-20261123-090417.txt`). Installed and launched on the iPhone 18 Pro simulator. Simulator acceptance confirmed the signed-in Your groups rail, selection of All / My Groups / My Games, Saturday game results in All and My Games, the empty upcoming-games state in My Groups, opening Reston Tennis group details, and Feed back navigation. No visual or functional issue observed. Membership revocation was not exercised because it changes server-side test data; physical-device, revocation and broader destination acceptance remain open. No backend changes or tests.

### Native provider linking — Preview deployment — November 23, 2026

Added signed-in Account UI for connecting a missing Google or Apple identity to the current player. Native challenges bind to the authenticated iOS player and exact recent session; challenge creation requires CSRF and session age under 15 minutes, and provider exchange revalidates that same session. Verified issuer/subject identity is used; email is never used to merge accounts. Linking rejects an identity owned by another player or a provider slot already occupied. Migration `0038_native_provider_linking.sql` and the matching route are deployed to the isolated Preview; production remains unchanged.

Xcode BuildProject passed in 4.549 seconds (`ActionArtifacts/54B3F7AA-16A9-40F9-A184-2FE08A9CCC9E/BuildProject/BuildProject-Log-20261123-092423.txt`), and `npx tsc -p functions/tsconfig.json --noEmit` passed. No tests or provider/account mutations were run. Simulator review confirmed Google connected, readable linking guidance, and a single inline Apple error with a retry action. A smoke check against the stable Preview alias returned the new route's expected 401 for an unauthenticated link challenge. Next: install/build the iOS app with this UI and test linking plus conflict/session cases with isolated accounts. Migration history shows only 0036 pending; it was intentionally left untouched. Keep production unchanged.

Owner authorized Preview deployment and completed Wrangler device authorization. Although `whoami` hung in the Xcode execution environment, deployment from the authenticated Terminal succeeded. Migration 0038 was applied and registered on `opencourts-dev`; 0036 remains the only pending migration. Pages deployment completed at `https://0493ece2.opencourts.pages.dev`, with stable alias `https://feature-play-together.opencourts.pages.dev`; an unauthenticated challenge smoke check returned the new route's expected 401. Production was not changed. See the Preview deployment record and next acceptance steps in `IOS_APP_HANDOVER.md`.

Owner's Preview test clarified the canonical account: retain the existing Google player. The prior Apple player was deleted, then standalone Apple sign-in created a new Apple-only player instead of linking Apple to Google. Next acceptance attempt must not use standalone Apple sign-in: if the newly created Apple player has no data to retain, delete it, sign in to the retained Google player, and use Account → Sign-in Methods → Connect Apple. Stop if the new player has data to preserve or if linking reports an ownership conflict; perform account-level reconciliation rather than email-based merging. Neither the Apple-to-Google link nor shared-player sign-in is confirmed yet. No production change.

Simulator flow: owner signed into the canonical Google account; Sign-in Methods shows Google connected. Connect Apple reaches the saved Apple Account sheet, but Sign In returns to the Apple Account password prompt. Owner reports entering the password, but two bounded retries did not complete authentication; no app-level error appeared and Apple remains unlinked. Agent did not enter credentials or mutate accounts. Owner should finish Apple Account sign-in/verification in simulator Settings (including any extra verification) and retry Connect Apple. See handover.

### Apple authorization failure follow-up — November 23, 2026

Owner reports Apple sign-in fails for fresh accounts too. Simulator logs identify a system callback failure before OpenCourts receives Apple credentials (`AKAuthenticationError -7034`; `com.apple.AuthenticationServices.AuthorizationError 1000`). Generic Apple callback errors could fall through and render the raw `cancelled` string; `ios-app/NativeAccount.swift` now maps generic Apple authorization/cancellation callbacks to contextual messages. Session refresh cancellation also preserves the current account/provider state. BuildProject passed in 5.647 seconds (`ActionArtifacts/89296836-1F09-405C-9096-1A6C8975B98D/BuildProject/BuildProject-Log-20261123-105037.txt`). Simulator Google session remained connected on a prior build; another inspection found that session stale for linking, so Apple auth was not started. Next: install latest build and verify launch/session persistence; ensure Apple Account is verified and freshly authenticate Google before retrying link; test standalone Apple sign-in separately with a controlled account. Capture exact domain/code if Apple still fails. No account/provider mutation or deployment occurred; do not claim provider linking works, and keep production unchanged.

### Biometric lock interaction with provider authorization — November 23, 2026

Owner reports physical-device Apple sign-in fails verification and an app Face ID prompt appears during Apple linking while already signed in through Google. Source review found `ContentView` called `account.lockSession()` on all non-active phases. A transient `.inactive` phase during system provider authorization could therefore lock/invalidate the session required by the callback and cause the app biometric overlay to appear. Updated lifecycle handling to lock only on `.background`; added an in-flight provider-authorization guard for Apple and Google. Apple `ScenePhase` docs distinguish `.inactive` (foreground but not receiving events) from `.background` (not visible). BuildProject passed in 8.111 seconds (`ActionArtifacts/89296836-1F09-405C-9096-1A6C8975B98D/BuildProject/BuildProject-Log-20261123-105413.txt`). Next: install on the real phone; with biometric lock enabled verify Apple callback and same-player result, then repeat with it disabled only if needed to isolate. Latest simulator view showed Google and Apple connected on `sam test` but did not exercise sign-in. No account changes, tests, or deployment.

Physical iPhone verification attempt: the Xcode destination list showed iPhone 17 Pro Max, but DeviceInteractionStartWorkspaceSession rejected it and returned only simulators as eligible. Latest lifecycle fix therefore remains build-verified only, not installed or verified on the physical phone. No provider auth/account changes occurred.

### Apple token verification diagnosis — November 23, 2026

Owner confirms both providers display connected on the Google player, then signing out and signing in with Apple alone still returns “Sign-in could not be verified.” Source tracing found this exact Preview message is emitted by the server's `verifyNativeProviderToken` rejection handler, before session/ownership checks; this differs from an app biometric-lock failure (`Please sign in again`). Same-player linking appears established; standalone Apple login remains unverified. Added safe diagnostics in `functions/lib/native-auth.ts` that record only provider, JOSE error code and failed claim name (no token, nonce, subject, or user data). TypeScript check passed (`npx tsc -p ../functions/tsconfig.json --noEmit`). Diagnostic change has not been deployed. Next: deploy to the existing isolated Preview, reproduce Apple-only login, inspect verifier reason, fix token validation and retest same-player identity. iOS biometric lifecycle fix is build-verified only; physical iPhone was not selectable through the current device provider. Production unchanged.

### Preview verifier diagnostics deployment — November 23, 2026

Deployed `functions/lib/native-auth.ts` safe token-verifier diagnostics to the isolated Pages Preview using `npm run build:pages` and `npx wrangler pages deploy dist --project-name opencourts --branch feature/play-together --commit-dirty=true`. Deployment `https://0c997621.opencourts.pages.dev`; alias `https://feature-play-together.opencourts.pages.dev`. Build completed; Vite emitted its existing >500 kB MapLibre chunk advisory. Production unchanged. Wrangler tail is active for `Native provider ID token rejected`; after owner retries standalone Apple login, inspect only the verifier code/claim category and correct the cause. The iOS lifecycle build has not been installed on the physical phone because it is not selectable through Xcode DeviceInteraction. No account changes.

### Distinguish local Apple callback failure — November 23, 2026

Owner retried Apple-only sign-in after the safe Preview diagnostic deployment and still saw the verification error. The live filtered tail had no matching verifier event; distinguish a local credential/state guard from server rejection by changing only the local Apple callback error copy to “Apple didn't return a complete sign-in response. Please try again.” BuildProject passed in 5.610 seconds (`ActionArtifacts/89296836-1F09-405C-9096-1A6C8975B98D/BuildProject/BuildProject-Log-20261123-110725.txt`). This iOS build is not on the physical phone. Next install on device and retry once: distinct local message indicates the callback guard; unchanged server verification message should yield the diagnostic log category when the live Preview tail is attached. No account changes.

Physical iPhone update: DeviceInteraction still cannot inspect the screen, but Xcode destination switching plus RunProject succeeded on iPhone 17 Pro Max and installed/launched the latest callback-diagnostic build (log `ActionArtifacts/89296836-1F09-405C-9096-1A6C8975B98D/RunProject/RunProject-Log-20261123-110759.txt`). No account/auth interactions were made. Next owner retry should report exact error copy; distinguish local credential guard from server verification and inspect the filtered Preview tail accordingly.

### Apple callback guard narrowed — November 23, 2026

Owner reports the diagnostic build displayed “Apple didn't return a complete sign-in response,” confirming a local callback guard failure before the Preview verifier. Replaced the single generic guard with distinct outcomes for unexpected credential type, missing challenge, state mismatch, missing identity token and missing authorization code. BuildProject passed in 5.429 seconds (`ActionArtifacts/89296836-1F09-405C-9096-1A6C8975B98D/BuildProject/BuildProject-Log-20261123-111038.txt`). Next install this newer build on physical iPhone and retry once to identify the exact guard. No token/nonce values are logged; no account changes.

Latest fine-grained Apple callback diagnostics were installed/launched on physical iPhone 17 Pro Max via Xcode RunProject (no build errors; PID 78988; log `ActionArtifacts/89296836-1F09-405C-9096-1A6C8975B98D/RunProject/RunProject-Log-20261123-111051.txt`). No account/auth interaction. Next owner retry should reveal the precise local guard condition.

**Next — Apple callback challenge retention:** Owner observed “Apple sign in expired before it could be verified,” identifying the local missing-challenge branch before server verification. Retain the challenge captured when the Apple sheet is presented; skip challenge refresh while provider authorization is active, including scene reactivation. Build passed and the fix is installed on the physical iPhone 17 Pro Max. Owner acceptance is pending one retry on that build. If Apple-only login still fails after the callback proceeds, inspect the isolated Preview verifier diagnostic and confirm login resolves to the existing Google player. Do not create/delete accounts or deploy to production.

Follow-up: owner tested the first challenge-retention build and still saw “Apple sign-in request is no longer available.” The callback challenge is now held on `NativeAccountStore` for the whole external authorization, with the callback reading this stored value first. Build passed and the revision is installed on the physical iPhone. Retry once; capture exact result. If the app advances past the missing-challenge guard, inspect Preview verifier logs and verify same-player Apple-only login. No account changes; production unchanged.

**Current next step — instrument the missing Apple challenge:** Owner still saw the local `.appleChallengeMissing` message after challenge retention moved to `NativeAccountStore`. Added temporary boolean-only console diagnostics at Apple request and callback (do not log IDs, nonce, tokens, or identity). Latest build passes and is installed on physical iPhone 17 Pro Max. Owner retry once, then inspect Xcode console `[AppleAuth]` messages; remove temporary logs after isolating the loss point. Do not alter account/provider data or production.

**Current next step — verify challenge-gated Apple button:** Latest investigation found the signed-out screen still instantiated `SignInWithAppleButton` while `appleChallenge` was optional, using disabled state to block launch. It now renders the Apple button only in the non-nil challenge branch and captures a non-optional challenge for request/callback; otherwise it shows loading, adult confirmation, or retry. Removed temporary console prints because Xcode did not capture them. Build passed (`BuildProject-Log-20261123-112333.txt`) and installed on physical iPhone 17 Pro Max (`RunProject-Log-20261123-112341.txt`). Owner can retry once on this build. If the old missing-challenge copy still appears, next add reliable OSLog diagnostics or replace SignInWithAppleButton with an explicit ASAuthorizationController flow. No account/provider mutation; production unchanged.

### Native identity and Face ID follow-up — November 23, 2026

Owner confirms Apple sign-in works on the physical iPhone after challenge-gating the signed-out Apple button. The challenge is non-optional for the button/request/callback; build and phone install passed. Face ID source review confirms `.background` is the only automatic lock trigger; `.inactive` from provider UI is ignored. Returning to `.active` with a stored session and enabled biometric unlock calls `.deviceOwnerAuthentication`, which permits passcode fallback; canceled authentication leaves the lock overlay visible. Fixed the background-during-provider edge case by deferring the lock until provider completion. Build passed (`BuildProject-Log-20261123-113915.txt`). Simulator visual/timing acceptance is in progress; physical Face ID acceptance remains open. After account acceptance, next numbered batch is **2: Personal Feed and navigation**, starting with membership-revocation and wider destination-navigation verification. Isolated Apple/Google two-account linking acceptance remains in batch 1.

Simulator Face ID review was attempted on iPhone 17, but it opened an existing Google authorization sheet; no signed-in test session was available to reach Account → Security or check biometric timing. No credentials were entered or account changed. Closing the auth sheet made DeviceInteraction report `Crashed` without an app termination signature, so this is inconclusive and is not a Face ID acceptance failure. Use an authorized signed-in Preview test session or physical device to verify: one enrollment prompt when enabling, one prompt on background→active, device passcode fallback, no prompt during Apple/Google authorization, and deferred lock if provider authorization backgrounds the app. Then complete isolated two-account provider-link acceptance. **Next numbered batch after batch 1:** batch 2, Personal Feed and navigation (membership revocation and wider destination routes).

### Batch 2 navigation acceptance — November 23, 2026

Read-only iPhone 18 Pro simulator review on signed-in `sam test` passed Feed, Find Games, My Games, Reston Tennis group details, Discussions list/detail, Players search/profile, Account, Inbox, notification settings, and opening a game from Inbox. The Account screen displayed Google and Apple connected. Relevant back paths returned Discussion → group, profile → Players, and game → Inbox → Players. App stayed running. No joining/leaving, requests, invitations, edits, decisions, deletion, provider auth, or account changes occurred. Evidence screenshots and matching hierarchy files are in `/var/folders/f9/zp9bxcn162s728_11yqvm6d00000gn/T/ActionArtifacts/E553A279-C0CE-4B7D-AA77-8105ADD69F80/DeviceInteractionSynthesize/` with prefix `Batch 2 Navigation Acceptance-`. Membership-revocation remains open because this signed-in test account is a group Owner and reproducing lost membership would require changing server-side data. A discussion post's stored text starts `he “Following”…`; the accessibility label matches, indicating test content rather than layout clipping. No code changes or server writes.

**Next:** Complete membership-revocation acceptance using a non-owner isolated test account and explicitly safe server-side test data. Verify stale group/feed rows, navigation into a revoked group, and member-only discussion/game access fail closed and recover after refresh. Do not alter production account or membership data.

### Membership-revocation prerequisite and inbox badge polish — November 23, 2026

The owner signed the iPhone 18 Pro simulator into non-owner Preview account `sam ktk`. Read-only inspection found no active group memberships; Feed and My Groups are empty. The only discovered group, Reston Tennis, is private and requires approval, so its games, members and discussions are unavailable. No membership request or other mutation was made. Membership-revocation acceptance remains open until a non-owner Preview account has an active membership in an isolated test group.

Fixed the Map/Play Together inbox badge in `ios-app/NativeNotifications.swift`: always render the plain bell symbol (avoids a second SF Symbols badge mark) and remove the outward/upward offset from the numeric badge. The count stays attached to the 44-point toolbar icon. Xcode BuildProject passed (`BuildProject-Log-20261123-120032.txt`). Read-only iPhone 18 Pro simulator verification with one unread notification showed a single green `1` at the bell's upper-right, without avatar overlap. Evidence: `/var/folders/f9/zp9bxcn162s728_11yqvm6d00000gn/T/ActionArtifacts/E553A279-C0CE-4B7D-AA77-8105ADD69F80/DeviceInteractionSynthesize/Verify Inbox Badge Layout-12_00_53_457-screenshot.png` and matching hierarchy. No notifications were opened/marked read, no settings changed, and no backend/account data was modified.

Next: continue membership-revocation acceptance after the simulator is signed into a non-owner Preview account with an active test-group membership. Then verify the badge at other toolbar sizes and appearance settings as part of visual polish.

### Active-member revocation acceptance — November 23, 2026

On iPhone 18 Pro simulator, signed-in non-owner Preview account `sam ktk` had an active Member membership in private Reston Tennis. Before revocation, its Feed Your groups rail showed Reston Tennis, My Groups listed membership, group details showed `Private · Active · Member`, the member directory showed the owner and two members, and Discussions showed two owner posts. The owner authorized a Preview-only revocation check; the member account confirmed Leave group.

After the response, group details changed to Left / Request membership. Feed Your groups, Feed → My Groups and Groups → My Groups no longer listed the group; navigation away and back preserved the empty membership state. Reopening Reston Tennis from discovery showed only Membership & member details and Share group, plus copy that approval is required for games, members and discussions. No membership request, rejoin, notification change, or other account/data action followed. The member is now left from this Preview group. Screenshots and matching hierarchies are under `/var/folders/f9/zp9bxcn162s728_11yqvm6d00000gn/T/ActionArtifacts/E553A279-C0CE-4B7D-AA77-8105ADD69F80/DeviceInteractionSynthesize/` with prefix `Test Active Group Revocation-`; useful captures include `12_06_05_889` (membership rail before), `12_07_40_119` (empty Feed rail after), `12_08_35_520` (revoked private-group preview), and `12_09_20_054` (empty My Groups after re-navigation).

No upcoming Reston Tennis group events existed before leaving, so stale game-card navigation/revocation could not be tested. Batch 2 membership revocation passes for group lists, group detail re-entry, member directory and Discussions visibility; keep stale game-card revocation open. Next numbered batch is **3: Create and discover games**; preserve its existing acceptance gates for public/private group creation, permissions, account/archive races, ambiguous retries and DST.

### Confirmation presentation and Inbox navigation polish — November 23, 2026

Replaced all remaining SwiftUI `confirmationDialog` presentations with centered alerts so destructive actions no longer appear as row-anchored popover bubbles. Covered group membership approval/rejection, leaving/withdrawing, removing members, role changes, blocking players, invitation revocation, photo removal, push registration removal, uncertain game submission exit, and draft/visibility confirmations. Added explicit cancel actions and shortened the member removal warning while retaining its consequences. Combined multiple confirmations on Group Editor, Group Membership and Notification Settings into one state-driven alert per screen.

In `NativeNotificationsView`, changed Settings and Open group/game/chat/discussion from `NavigationLink` to buttons with explicit destinations, preserving navigation and removing disclosure arrows. Consolidated the iPhone push enable/status flow into Notification Settings alongside account-wide categories; removed stale copy that said the app could not register this iPhone. Existing per-device registrations remain manageable on the same screen. Xcode BuildProject passed (`BuildProject-Log-20261123-122238.txt`). Inbox Settings and arrowless layout passed simulator review; other destination tap paths remain to be checked. No backend or account data changed.

Notification prompt follow-up: the app has an explicit iOS notification permission/APNs registration flow in Notification Settings. It does not currently show an in-context prompt after a user joins a game or group. Consider a dismissible, non-blocking opt-in nudge after a successful game/group action; never gate membership/game registration on notification permission. Keep this separate from system permission prompting and use the native permission prompt only after a user chooses Enable.

Simulator follow-up: iPhone 18 Pro visual review confirmed the Inbox Settings destination remains open after navigation; the former immediate pop was caused by shared `clear()` resetting navigation state on view disappearance. Navigation state now clears only on account change. Inbox Settings rendered without arrows, with the device permission action and account preferences together. Open group and other destination tap paths still need simulator acceptance. Evidence is in the same ActionArtifacts session under `Verify Inbox Navigation Fix-12_27_11_981-screenshot.png` and `Verify Inbox Navigation Fix-12_27_00_500-screenshot.png`. No notification state was changed.

### Compact game details — November 23, 2026

`NativeGameParticipation.swift` keeps the game summary, key actions and participation state near the top of the detail screen. Players, waitlist, join requests, guest places and host controls are collapsed into count-labeled disclosure sections. The summary combines date, court, host/places, format, skill, series, notes, sharing/directions and conversation into a compact card; the attendance and non-reservation disclosures follow participation. Xcode BuildProject passed (`ActionArtifacts/486622A5-3202-4939-AF4E-39AEBFACD9E8/BuildProject/BuildProject-Log-20261123-123150.txt`).

On iPhone 18 Pro simulator, the full summary and primary actions fit in one card. After a short scroll, the host action, participant sections/counts and host controls were visible, so reaching the lower content no longer requires scrolling through expanded player/request lists. The floating tab bar initially overlaps the Join requests row at the initial position; a short scroll reveals it. Guest places currently has no count label. Evidence: `DeviceInteractionSynthesize/Verify Compact Game Details-12_32_24_036-*` and final scrolled screenshot `Verify Compact Game Details-12_33_05_192-screenshot.png` in the same ActionArtifacts session. Read-only review only; no game, membership or notification data changed. Keep compact game detail and the existing DST/permission/race acceptance gates in batch 3 open until broader acceptance.

### Chat composer refinement — November 23, 2026

The shared `NativeChatComposer` used by both game and series chat now starts with a taller two-line field, grows as the user types, and uses a circular arrow-only send control with an accessible “Send message” label. The inline group-discussion reply composer now follows the same visual pattern and uses “Post reply” for assistive technology. Main discussion creation/editing keeps its form submit action because it is a longer-form post workflow. Xcode BuildProject passed (`ActionArtifacts/486622A5-3202-4939-AF4E-39AEBFACD9E8/BuildProject/BuildProject-Log-20261123-123704.txt`). Simulator visual acceptance is pending. No chat or discussion was sent and no server data changed.

Owner feedback on the first pass: the arrow button was too large and detached from the field. Follow-up moved the 40-point arrow inside the rounded composer, reduced the initial field to one line with vertical growth while typing, and dims the arrow while sending is unavailable. Applied to game/series chat and inline discussion replies. BuildProject passed (`ActionArtifacts/486622A5-3202-4939-AF4E-39AEBFACD9E8/BuildProject/BuildProject-Log-20261123-124028.txt`). Simulator visual acceptance remains pending; no message or reply was sent.

### Apple provider visibility before age confirmation — November 23, 2026

On the signed-out Account screen, Apple sign-in previously rendered only after the 18+ toggle was enabled, unlike Google which remained visible but disabled. Apple’s official button now stays visible in the provider list and remains disabled until age confirmation and a fresh server challenge are available. Challenge creation and authorization remain gated; the age confirmation requirement is unchanged. Xcode BuildProject passed (`ActionArtifacts/486622A5-3202-4939-AF4E-39AEBFACD9E8/BuildProject/BuildProject-Log-20261123-124252.txt`). Simulator visual acceptance is pending. No sign-in attempt, account change, or backend write occurred.

### Game start push reminders — November 23, 2026

The scheduled push worker now queues generic 24-hour and 3-hour reminders for
confirmed game participants, including the host, only when the game was created
more than the corresponding lead time before start. The minute scheduler has a
30-minute catch-up window; no reminder is queued outside that window. Events use
the existing Games preference/device fanout and game destination. Rescheduled
games and players who are no longer participants are suppressed at delivery by
revalidating the original start time and current attendance. No schema change.

Validation: focused push/APNs-worker/games/groups regression **363/363 passed**;
`npm run build` passed (with the existing Vite large-chunk advisory); Xcode
BuildProject passed at `BuildProject-Log-20261123-125909.txt`. These are local
checks only: no Preview/production deploy, live game write, physical push or
receipt was performed. Native APNs readiness remains subject to its existing
registration/delivery gates, so do not claim actual iPhone delivery.

Next: complete authorized Preview/device acceptance for APNs reminders,
including opt-in, 24-hour/3-hour timing, tap routing, opt-out, cancellation,
reschedule and participant departure. Then consider the previously noted,
dismissible post-join notification opt-in nudge; never gate game participation
on permission. Keep batch 3 DST, permission, retry and account/archive race
acceptance gates open.

Read-only iPhone 18 Pro simulator check also passed Inbox → Notification Settings
navigation (no arrow or immediate bounce), Open group navigation, account/device
notification controls, compact game detail, and the game chat's circular up-arrow
composer. No settings/game/group data changed and no message was sent. Series-chat
composer was not available through a safe route and remains unverified. Group
details opened to its approval-required notice; protected member content was not
accessed. Evidence/hierarchies are under
`/var/folders/f9/zp9bxcn162s728_11yqvm6d00000gn/T/ActionArtifacts/486622A5-3202-4939-AF4E-39AEBFACD9E8/DeviceInteractionSynthesize/`.

### Requested sandbox test notification — November 23, 2026

Owner authorized test notifications for the `sarmatktk` account. Read-only
development D1 lookup resolved the existing sandbox allowlisted account to
active player `sam test` (`a291c59c-5497-4d94-b353-2a75e0348b92`); Games push
preference is enabled. Current device inventory has one Web Push registration
and no APNs/native iPhone registration. No test notification was sent because the
intended iPhone has no current APNs target; do not silently send to a different
browser. Ask the owner to open the intended Preview app's Notification Settings
→ This iPhone, enable/allow notifications and confirm registration; then send
one generic sandbox test using the existing guarded procedure. Production was
not queried or modified.

Owner then confirmed This iPhone was enabled. A fresh read-only check found
exactly one eligible APNs sandbox registration for the same allowlisted account,
with active iOS session and push consent. Sent one generic destination-free
notification through the existing one-shot guarded sandbox diagnostic. Apple
returned HTTP 200 (`accepted`, no provider code). The temporary endpoint was
removed, original sender restored, and public diagnostic endpoints disabled.
This establishes Apple provider acceptance only; owner-visible phone receipt/tap
is still pending. No game/group event or account data changed; production was
not queried or changed.

Owner observed the diagnostic push open Inbox with “You have an OpenCourts
update.” This was expected: it was a generic delivery diagnostic with no target,
not a scheduled game reminder. Updated the local 24-hour and 3-hour APNs/Web Push
templates to “Reminder: Your game starts in about 24 hours/3 hours.” Actual
reminder payloads carry the game UUID and route to game details. These source
copy changes are not deployed; the notification just observed cannot confirm the
reminder wording or game destination. No second push was sent.
## Contextual notification opt-in — November 23, 2026

Owner asked for the opt-in prompt anywhere a player enters an action/state that can lead to useful notifications, including game requests. Shared `NativeNotificationOptInNudge` now appears for confirmed game participation, pending game requests, and pending group membership requests. It uses one per-account dismissal across these contexts and contextual copy. This avoids a modal or repeated nag after every message/action while still covering the important follow-up paths.

Eligibility requires sandbox native push delivery and the relevant Games or Groups account category. A complete opt-in (account push on, category on, iPhone permission granted, current APNs registration) suppresses the prompt. Explicitly disabled categories remain respected. The user’s explicit tap invokes the existing permission/registration flow; denied permission opens iPhone Settings. Joining and requesting remain independent. No preference, game or server state changed and no deployment occurred.

BuildProject passed after the shared implementation at `ActionArtifacts/486622A5-3202-4939-AF4E-39AEBFACD9E8/BuildProject/BuildProject-Log-20261123-133457.txt`. The initial joined-game UI was read-only reviewed on iPhone 18 Pro; a second current-build install should verify pending game/group request paths and already-enabled suppression. No controls were tapped. Next: complete that simulator review; then existing Preview reminder timing/opt-out/tap and physical permission/receipt acceptance. No tests run.
### Expanded opt-in contexts — November 23, 2026

The shared prompt also appears for active game waitlists and in the host’s group membership request screen, where enabling Groups helps owners/managers receive future request updates. Latest Xcode BuildProject passed at `ActionArtifacts/486622A5-3202-4939-AF4E-39AEBFACD9E8/BuildProject/BuildProject-Log-20261123-133553.txt`. Reinstall/read-only simulator review of all supported contexts remains pending; no prompt action or data change.
The joined-game and pending game-request prompts are confirmed on iPhone 18 Pro; the shared nudge also appears in game chat without clipping (13:39:54/13:40:05 screenshots). No prompt action or message send occurred. The simulator account has Games/account push enabled but iPhone permission remains Not requested, so fully enabled suppression is not verified. Waitlist, group discussions, and group-request-manager placements need direct visual acceptance. The latest source compiles at 13:41:12.
The shared nudge now also covers game/series chat and group discussions, where players may want alerts for later replies or activity. BuildProject passed at 13:39:13. The view reloads its account-level dismissal state when presented again. Latest install review is needed for chat/discussion layout; joined and pending-game-request states were already confirmed on the preceding build. Account/category and current-iPhone readiness gates and one-account dismissal are shared across contexts.


### Preview retest: country-ranked suggestions and venue grouping — November 23, 2026

Preview branch `feature/play-together` updated (deployment `d9b854f3`). ZIP 22033 live smoke response now ranks Fairfax, Virginia first; Ukraine and Italy remain later alternatives. Preview Create Game server now groups same-venue court features before signing selections. Build/deploy succeeded; production untouched. Still needs owner-on-phone confirmation: ZIP suggestions on the current build and one Chantilly High School row in Create Game. The court selection endpoint requires an authenticated account, so that UI response was not independently fetched during deployment.


### Follow-up: stale iOS cache invalidation — November 23, 2026

Owner still saw the old ZIP ordering and Chantilly entries after the Preview API deployment. Found that the iOS app still requested suggestions with `v=9` through `URLSession.shared` and Create Game reused a three-day per-account venue cache. Bumped the suggestion request to `v=10`, set its request cache policy to `reloadIgnoringLocalCacheData`, and versioned the Create Game cache key to `v2` so prior venue rows cannot be reused by this build. The Xcode build succeeded (`BuildProject-Log-20261123-143325.txt`), and `RunProject` installed/launched the current build on the connected iPhone 17 Pro Max (session `78845e9f80`, PID 81148). Device interaction capture was unavailable for that physical target, so the updated ZIP ranking and venue list still need owner visual confirmation.

Interpretation note: one consolidated `Chantilly High School` row with subtitle `6 courts` is the intended result; six separate Chantilly rows indicate grouping is still failing. The live unauthenticated court catalog has six individually mapped court records at that school; Create Game must present one selectable venue and preserve its court count.


### Feed group cover tiles — November 23, 2026

Updated Feed → Your groups carousel to retain its compact horizontal-card layout while adding a group cover thumbnail on the left and group name/location text on the right, following the supplied reference. Existing public group cover endpoint and `NativePublicGroupCover` loader are reused; groups without a published image display a branded people-icon fallback. Pending membership status remains visible. Xcode BuildProject passed (`BuildProject-Log-20261123-143911.txt`), and `RunProject` installed/launched it on the connected iPhone 17 Pro Max (session `788757e280`, PID 81245). Visual confirmation of the updated card remains with owner.

### Feed game row polish — November 23, 2026

- Added up to three attendee avatars and a going count to upcoming game rows, with a generic group icon fallback when participant details are not available.
- Added a compact group cover thumbnail for group games.
- Removed event disclosure arrows while retaining full-row navigation to event details.
- Increased dark-mode contrast for the Feed notification bell and unread badge; light appearance is unchanged.
- Build passed (`BuildProject-Log-20261123-145149.txt`) and current app launched on iPhone 17 Pro Max (`RunProject-Log-20261123-145202.txt`, PID 60214). Device visual confirmation is still needed.

### Upcoming game card compact layout — November 23, 2026

Game cards now combine status with date, venue with optional distance, and places/format with attendee avatars and the going count. Statuses use distinct tinted colors (brand accent for Organizing, green for Going, orange for Awaiting approval, red for Cancelled). Build passed (`BuildProject-Log-20261123-145313.txt`); app launched on iPhone 17 Pro Max (PID 60493). Verify card density and color contrast on device.
- Follow-up: game status chip colors now adapt explicitly to light and dark appearance for readability. Latest build passed (`BuildProject-Log-20261123-145406.txt`) and app launched on iPhone 17 Pro Max (PID 60619); verify both appearances visually.

### Group detail badge contrast — November 23, 2026

Group visibility, membership status, and role badges now use distinct appearance-aware colors (including Private, Active, and Owner). Build passed (`BuildProject-Log-20261123-145614.txt`) and app launched on iPhone 17 Pro Max (PID 60948). Review badge contrast in light and dark mode.

### Event-card chevron follow-up — November 23, 2026

Replaced List `NavigationLink` event rows with full-card buttons and explicit destinations, since plain button styling left the disclosure chevron visible. Feed upcoming games and group upcoming-game rows retain tap-to-open details. Build passed (`BuildProject-Log-20261123-145913.txt`); app launched on iPhone 17 Pro Max (PID 61375). Verify on device.

### My Games status colors — November 23, 2026

Added distinct light/dark-aware status chips on My Games cards for Organizing, Going, Awaiting approval, Waitlisted, Place offered, and Cancelled. Pending requests now display the user-facing “Awaiting approval” label. Build passed (`BuildProject-Log-20261123-150010.txt`); app launched on iPhone 17 Pro Max (PID 61622). Verify appearance on device.

### Group visibility color consistency — November 23, 2026

Private and Public badges now use the shared adaptive brand accent across group detail, discovery, and public summaries. Status and role colors remain distinct. Build passed (`BuildProject-Log-20261123-150145.txt`); app launched on iPhone 17 Pro Max (PID 61901).

### Shared group-category palette and chat badges — November 23, 2026

Added a shared appearance-aware palette and applied it to visibility, membership status, and role labels across group details/discovery, My Groups, member lists, discussions, and chat audiences. Normal game chat shows a Host badge for the organizer; series chat shows Owner, Co-owner, Organizer, Member, or Participant badges. Build passed (`BuildProject-Log-20261123-150555.txt`); app launched on iPhone 17 Pro Max (PID 62604). Review the same role/category colors across screens and light/dark appearances.

### Shared category colors and event host identity — November 23, 2026

- Reused a shared light/dark palette for visibility, membership status, and roles across group discovery/detail, My Groups, member lists, discussion roles, and chat audience.
- Game chats label the organizer Host; series chats show Owner, Co-owner, Organizer, Member, or Participant role badges.
- Upcoming game cards now distinguish individual hosts (amber person label) from group hosts (cyan group label).
- Build passed (`BuildProject-Log-20261123-150710.txt`); app launched on iPhone 17 Pro Max (PID 62933). Verify on device in both appearances.

### Host versus approval color distinction — November 23, 2026

Changed Awaiting approval/Pending from amber to blue across game cards, My Games, and group chips; individual Host stays amber, group host cyan, and Waitlisted violet. Build passed (`BuildProject-Log-20261123-150948.txt`); app launched on iPhone 17 Pro Max (PID 63326). Verify colors on device in light and dark modes.

### Guest-request visibility and capacity recovery — November 23, 2026

Owner policy: for group games, group Owner, Co-owner and Organizer can directly add their own guests without approval when the player has confirmed their place and capacity permits; these roles can also approve/reject other members’ guest requests. For standalone games, only the game host can add guests directly or decide guest requests. Other players submit requests; requests do not reserve places. Guest decision authority does not grant broader game editing/removal permissions.

The native Guest places disclosure now shows a pending count for authorized managers. Capacity errors on approval explain that the request remains pending and that capacity must be increased. A direct-add capacity error explains that nothing was added. Both capacity failure paths preserve the participation section and its scroll position instead of clearing/reloading it before the alert. The server remains authoritative and its whole-party capacity update is atomic.

The scoped backend role checks are deployed to feature Preview deployment `f6939c04` at `https://feature-play-together.opencourts.pages.dev`; production is unchanged and no migration was needed. Xcode BuildProject passed after the alert/focus correction (`BuildProject-Log-20261123-234525.txt`). The owner’s device screenshot showed the pending badge and inline no-space error before the latest alert correction; do not mark alert behavior device-accepted until it is installed and retested.

The Help, Privacy and Terms copy now states the group-role versus standalone-host permissions and explains that full capacity leaves requests pending. Two-account role/approval tests, alert presentation and screen-focus device acceptance remain open.

### Capacity reduction retry — November 24, 2026

Owner retry exposed a second Preview schema mismatch: the installed notification CHECK constraint does not accept `waitlisted`/`confirmed`. The atomic handler now validates live occupancy after demotion and emits those notices only if the installed schema supports them. A clean base deployment also omitted the uncommitted native provider sign-in implementation; restored its backend files alongside the capacity correction. Latest isolated Preview `88c8dbbf` is live at the feature alias. API check confirms native auth is enabled (the authorize route returns the expected expired-grant response, not 404). Build passed; no migration or Production deployment. Until migration 0039 is installed, the edit can save but the new capacity-change inbox notice is skipped. **Next device acceptance:** retry native sign-in and four-place doubles with three occupied, reducing to two/singles; verify newest non-host party moves to waitlist and save succeeds. Keep both acceptance items open until owner confirms.

### Approval retry and waitlist request times — November 24, 2026

Fixed standalone availability reads to return the server-authoritative available-place count (group games continue reserving active waitlist offers). Approve now distinguishes already-approved requests from stale/non-pending requests and only reports success when the request update applied. Native request sections remain visible during approve/reject work to avoid losing focus. Standalone and group waitlist APIs now include each player's original `requestedAt`; native queue entries show the localized request date/time, complementing the existing join-request and guest-request timestamps. `npm run build:dev` and Xcode BuildProject passed; Preview deployment `05bf7a71` is live on the stable feature alias, Production unchanged. **Device follow-up:** retry approving the demoted player after increasing capacity, and confirm timestamps/time ordering in both standalone and group waitlists and join-request lists with two accounts.

### Group capacity demotion verification — November 24, 2026

Code review confirms a group capacity decrease moves the newest non-host confirmed player parties to `game_waitlist`, keeping active reserved offers covered in the capacity calculation. The demotion and capacity edit share one atomic batch. Each displaced player gets a `waitlisted` game notification; migration 0039 creates the in-app/push event, and APNs has a matching user-facing template. Owner/Co-owner can manage group games; Organizer can edit the game they organize. Preview has migration 0039 applied. This is implementation verified; still do a two-account device check for queue movement and actual notice visibility/delivery. iOS push receipt additionally requires registration, enabled preferences, and OS permission.

### Feed game-card host attribution — November 24, 2026

Added the organizer avatar to the existing attribution chip. Standalone cards say “Hosted by [name]”; group cards keep “By [group name]” and show the person who organized/created the game. The feed API now returns organizer ID, while avatar retrieval continues through the authenticated media endpoint and existing permission checks. BuildProject and `npm run build:dev` passed. Confirm visual layout, avatar fallback and photo visibility on device; Production unchanged.

Device screenshot revealed the avatar badge exceeded the requested chip size due to an internal fixed frame. Corrected `NativeAccountAvatarBadge` to honor its size parameter; initials scale with it. Xcode BuildProject passed (`BuildProject-Log-20261124-094559.txt`). Recheck chip fit on device.
### Additional iOS Preview notification accounts — November 24, 2026

At the owner's request, added active `How Tech`
(`44c2b9bd-23e2-49b8-9e6c-e452952f4e60`) and `Big Data Analalytica`
(`aa1ad2d4-e948-4a5e-9af5-e846facf6681`, stored Google identity
`bigdataanalytica@gmail.com`) to the exact native APNs sandbox tester allowlist,
retaining `sam test`. Updated the dedicated sender and Preview Pages
`NATIVE_PUSH_ALLOWED_PLAYER_IDS` lists to match. Preview readiness remains true;
browser push remains disabled. Sender version
`59ba2c83-32f9-44ea-90fd-9be8528a4af9` and Preview deployment `49729ffc` are
active at the existing feature alias. Production configuration is unchanged.
Each account still must enable notifications and register its own iPhone. No
notification was sent and no device permission or registration was changed;
physical opt-in/receipt for these two accounts remains unverified.

### Notification status endpoint and preference persistence — November 24, 2026

The iPhone status check returned HTTP 403, `Please refresh and try again.` That exact response is the API CSRF rejection. The app sends `GET push/native/settings`; local routing returns the status response before CSRF checks, but Preview was executing the older generic push handler. Deployed the corrected feature Preview route (`5f868e73`, stable feature alias); no iOS reinstall is needed for the server fix. Separately investigated the report that notifications turn off: no timed/background path writes `push_enabled=0`; only explicit preference changes do. Native APNs registrations are session-bound, and iOS sessions expire after seven days. Logout/revocation removes the registration, as does APNs invalid-token feedback. Therefore delivery/device registration may disappear while account opt-in remains enabled. The screenshot also reports OS permission `Not requested`, so that phone hasn't completed permission and token registration. Follow up by deciding session/device lifetime and presenting preference, iOS permission, and APNs registration as separate statuses. No account preference was changed and no notification was sent.

### Series-chat unread badge and outgoing label contrast — November 24, 2026

Made unread series-chat activity in group details more prominent with a filled chat icon, red dot, semibold title, high-contrast unread-count badge, and VoiceOver count label. Corrected the outgoing “You” author label to white so it contrasts with the dark green message bubble in light mode. Build after the contrast change is pending; verify badge visibility, unread clearing, and light-mode chat contrast on device.

Xcode BuildProject passed after both UI changes (`BuildProject-Log-20261124-094954.txt`). Device visual acceptance remains open.

### Chat sender avatar size — November 24, 2026

Reduced chat sender avatars to 24 points and ensured the avatar badge uses that requested size. Xcode BuildProject passed (`BuildProject-Log-20261124-095308.txt`); confirm final chat-row alignment on device.

### Unread badges for chats and group discussions — November 24, 2026

Unified unread affordances for native group Series chat, standalone game conversation, and unread chat notifications in the inbox. Count text adapts for light/dark appearance. Added a red unread dot to the group Discussions selector when group-scoped `discussion_post` announcement notifications are unread; selecting Discussions marks the fetched announcement IDs read via the existing notification read endpoint. Failed unread-status lookup is non-blocking. Xcode BuildProject passed (`BuildProject-Log-20261124-100645.txt`). No tests run. **Owner/device acceptance pending:** check light and dark badge contrast, ensure standalone/group unread count clears after reading, and verify Discussions dot appears for a new post and clears when entering Discussions. No backend, Preview or Production changes.

Avatar size follow-up: reduced incoming chat sender avatars from 24 pt to 20 pt after owner review. Xcode BuildProject passed (`BuildProject-Log-20261124-101154.txt`). Device visual acceptance pending.

### Owner acceptance update — November 24, 2026

Owner reports that everything works fine. Close the outstanding owner device retest items from this validation round (chat avatar scale, light/dark unread indicator contrast and clearing, capacity/waitlist behavior, and notifications) as owner-reported accepted. No additional automated tests or independent instrumented two-account run was performed for this status update.
# Chat access after capacity changes

- [x] Preserve standalone and group chat access when capacity reduction moves a confirmed player to the waitlist/approval queue.
- [x] Keep explicit leave, reject and host removal as revocation paths; group chat still requires active group membership.
- [x] Functions TypeScript check passes.
- [ ] Apply migration `0040_capacity_chat_access.sql` and verify the flow on Preview with two accounts before release.

## App Store production readiness — November 24, 2026

- [x] Add local default-off production gates for native provider sign-in and APNs, with production APNs host/environment support; backend type check and Xcode build pass.
- [ ] Set up and inspect App Store distribution signing in Xcode. Release build settings currently report Apple Development and automatic signing with no explicit profile; verify the signed archive uses the intended App Store profile and effective production APS entitlement.
- [ ] Review production API/provider/APNs configuration and required migrations/deployments without changing production until explicitly authorized.
- [x] Add the missing `NSLocationWhenInUseUsageDescription`; GPS coordinates are sent to court/game discovery services, so add `NSPrivacyCollectedDataTypePreciseLocation` alongside coarse location.
- [ ] Audit all `PrivacyInfo.xcprivacy` entries, App Store privacy answers, age rating, export compliance and store metadata. The manifest is populated; it is not a substitute for the App Store Connect disclosure.
- [ ] Produce a signed Release archive and complete staged TestFlight/device acceptance before submission.

Release review follow-up (November 24): Debug BuildProject passed but a Release build failed because `CommunityAPI.swift` referenced `ScreenshotMockContent`, which is compiled only under `#if DEBUG`. The Release path now uses the received response directly; the sanitizer remains Debug-only. Code-signing-disabled Release simulator build and generic-device unsigned archive pass; the archive's generated Info.plist contains the new location purpose string and its privacy manifest validates. Scanning the Release executable found no sample fixture names or `--app-store-screenshots` argument. Neither artifact is an App Store signed archive. BuildProject passed after the fix (`BuildProject-Log-20261124-143509.txt`); plist lint and staged/unstaged diff checks pass. Final captures with live/approved content remain outstanding; sample Inbox captures are preserved under `AppStoreScreenshots/Drafts/` and are not submission assets. Remaining external gates: production native auth/API/migration rollout, actual provider/role/device acceptance, distribution signing, privacy and App Store Connect metadata, and TestFlight.

## App Store screenshot mockup record — November 24, 2026

- [x] Captured Inbox mockups on iPhone 18 Pro and iPad Pro 13-inch (M5) simulators using `--app-store-screenshots` and local sample game/group data.
- [x] Added then removed a temporary screenshot-only Inbox fixture, signed-out Inbox entry and footer suppression; these Inbox-specific mockup changes are absent from the current source.
- [x] Source and Release executable review confirms screenshot fixtures are `#if DEBUG`-only and no screenshot launch argument/sample marker is present in the Release executable. This was an unsigned Release build review, not a signed distribution archive review.
- [ ] Capture final store screenshots from the exact Release candidate after service behavior and store metadata are settled.
- [x] Fix and verify the signed-in Inbox Preview 503: corrected the extra closing parenthesis in the chat-unread SQL composed by `chatAccessSql`; code-only Preview deployment `6b0d828a` is live and Wrangler logs show authenticated Inbox requests return `Ok`. Normal-launch iPhone 18 Pro simulator showed 4 unread notifications and no service error. Clear stale Inbox errors when refresh starts. `npx tsc -p functions/tsconfig.json --noEmit`, `npm run build:dev`, SQLite syntax parsing and Xcode BuildProject pass. Screenshot: `/var/folders/f9/zp9bxcn162s728_11yqvm6d00000gn/T/ActionArtifacts/E693ECCA-0C13-4DC3-B23C-69B22D9502A1/DeviceInteractionSynthesize/Verify Preview Inbox Fix-14_18_19_177-screenshot.png`.

Artifacts: `/var/folders/f9/zp9bxcn162s728_11yqvm6d00000gn/T/ActionArtifacts/1CC82DB5-4338-4F21-93C5-12A8315EEC18/DeviceInteractionSynthesize/Final Inbox Screenshot-13_47_32_903-screenshot.png` and `/var/folders/f9/zp9bxcn162s728_11yqvm6d00000gn/T/ActionArtifacts/1CC82DB5-4338-4F21-93C5-12A8315EEC18/DeviceInteractionSynthesize/iPad Inbox Screenshot-13_49_56_541-screenshot.png`. These contain local sample content, not live notifications. Their capture does not close the Inbox service or App Store release gates.

## Production-readiness re-audit — November 24, 2026

Fixed four release-relevant regressions found during the audit: native game-invite search had an out-of-scope SQL alias; capacity edits could recalculate demotions after a concurrent guest-count change and mutate attendance beyond the reviewed plan; public game discovery exposed organizer IDs; venue grouping merged nearby courts with different surfaces or lighting. Capacity edits now reject stale occupancy atomically, public discovery omits organizer IDs, and authenticated Play Together feed retains IDs for its existing avatar flow. Updated local test fixtures for provider-link migration 0038 and the explicit APNs sandbox-ready gate; the old-series-chat test now applies subsequent migrations after exercising the 0028 room conversion. Court-suggestion tests now cover the current global-search/country-preference behavior.

Verification: `npm test` passed 733/733 across 34 files; `npm run build:dev` passed; Xcode BuildProject passed (`BuildProject-Log-20261124-150103.txt`). Screenshot fixture code is inside `#if DEBUG`; the shared scheme has no screenshot launch argument. Run is restored to Release and TestAction to Debug. This build is not a signed distribution archive.

**Still not cleared for App Store submission:** target signing evaluates to Apple Development with automatic signing; no App Store distribution profile or signed archive has been verified, and the checked-in entitlement currently declares APNs development. Production backend native-auth/APNs flags and migrations are not deployed; Production remains unchanged. Privacy manifest versus App Store privacy answers, age/export answers, store metadata, final full-app screenshots, and TestFlight/device acceptance remain open. The latest backend handover records migration 0040 on isolated Preview, not Production. Keep this feature branch separate from `main` until those checks are complete.

### Feature graphic refreshed with actual app screens — November 24, 2026

- [x] Updated `AppStoreAssets/OpenCourts-iOS-feature-graphic.png` with the saved actual Courts/Map, Find Games and Groups screenshots; retained its 1920×823 dimensions and brand styling.
- [ ] Review demonstration data visible in the source captures before using the graphic in store marketing.

### Isolated Production native sign-in gate — November 24, 2026

- [x] Add a separate non-secret `NATIVE_AUTH_PRODUCTION_ENABLED` code gate for native provider challenge/exchange and bearer account-session operations. Requires exact `https://opencourts.us`, `AUTH_ORIGIN` match, `CF_PAGES_BRANCH=main`, `PLAY_TOGETHER_ENVIRONMENT=production`, and a Production DB binding.
- [x] Keep website cookie-based auth and community routes behind existing `PLAY_TOGETHER_ENABLED` and `PLAY_TOGETHER_PRODUCTION_ENABLED` gates; no existing variables, secrets, remote settings, provider credentials, database or deployments changed.
- [x] Focused native-auth suite passed 15/15; backend TypeScript and `git diff --check` passed.
- [ ] Deploy the isolated native auth code without changing website assets/routes.
- [ ] Add only the new Production variable `NATIVE_AUTH_PRODUCTION_ENABLED=true`, preserving all current variables and secrets.
- [ ] Apply only native provider schema migrations 0035 and 0038 via a reviewed selective procedure; do not run the standard D1 migration runner while migrations 0034 and 0036–0040 are pending, because that would include unrelated schema changes.
- [ ] Verify production provider credentials/configuration and complete real Google and Apple native sign-in checks.

Native sign-in code preparation is local only. Until the three external rollout items above complete, Production login remains unavailable. Full Play Together API functionality remains under its existing shared Production gates.

**Rollout preflight — November 24, 2026:** read-only Cloudflare/Wrangler checks found current Production deployment `f182d62b` from `main` (`45a9bf8`); the iOS feature branch differs from `main` by 144 files. Production D1 is applied through `0033`, with `0034`–`0040` pending. Standard migration apply was not run because it would include unrelated website/community schema migrations. No Pages deployment path limited to the auth function and no selective migration-ledger procedure has been validated. Therefore no new Production variable was added and no existing variables, secrets, database rows/schema, deployment or website auth were changed. **Next:** prepare a reviewed minimal artifact from the exact Production source plus only the native-auth handler change; establish a safe additive schema procedure for `0035`/`0038`; then add only `NATIVE_AUTH_PRODUCTION_ENABLED=true` and perform provider/device acceptance. Do not publish the feature branch wholesale or run the standard migration apply for this task.

### Native Production sign-in rollout completed — November 24, 2026

- [x] Built from the active Production `main` source and deployed native-auth-only Pages candidate as Production deployment `51a0f14b-1c69-4db2-af8d-3e0ece6cc833` (`main`, source `45a9bf8`); no feature-branch website code/assets included.
- [x] Added only `NATIVE_AUTH_PRODUCTION_ENABLED=true` as a new non-secret Production variable. Existing flags, variables and secrets were not changed.
- [x] Applied only native-auth D1 migrations 0034, 0035 and 0038; the Production migration ledger records all three applied. No unrelated community/capacity migrations were run.
- [x] Focused native-auth tests pass 15/15; backend type check, project TypeScript build and `CF_PAGES_BRANCH=main npm run build:pages` pass.
- [x] Confirmed the live Pages deployment is Production on `main` and the unauthenticated `/api/auth/me` route responds. The website cookie-auth route and gates remain unchanged.
- [ ] Owner/device acceptance: complete Google and Apple sign-in on a clean iOS Release build using the same provider identity as the website account; verify account profile and logout. Same verified provider issuer+subject maps to the same OpenCourts account; matching email alone does not merge provider identities. This requires valid existing provider credentials; their secret values were not inspected or changed.
- [ ] Keep App Store gates separate: signed distribution archive with production APS entitlement, privacy/store metadata, final screenshots, and TestFlight/device acceptance.

The earlier notes that Production auth was unchanged/local-only are historical and superseded by this completed rollout. Production website authentication settings and existing secrets remain untouched.

### iOS app icon unread badge and closed-app APNs — November 24, 2026

- [x] Mirror the Inbox unread count to the app icon after successful refreshes and read actions; clear it on sign-out/account change and serialize updates.
- [x] Expose badge permission in Notification Settings with a link to iPhone Settings.
- [x] Include the visibility-filtered unread count from the newest 100 Inbox items in APNs `aps.badge` (0–100; zero clears); reuse the Inbox assembly and allow alert delivery if count calculation fails.
- [x] Deploy native-push Pages routing as `e85c53b4-52cf-40d6-8029-4bfe296a25c4` (`main`, source `45a9bf8`) and isolated APNs Worker `opencourts-apns-production`, normal version `34c3a3b3-4d25-41bc-a527-f179daa8eda4`.
- [x] Apply only Production migration `0037_native_push_registration.sql`; verify its ledger entry, `native_push_devices`, and revocation trigger. Leave unrelated migrations unapplied.
- [x] Configure the APNs Worker private-key secret and key/team ID variables. Temporary preflight successfully imported the key and signed a JWT, then was removed.
- [x] Preserve existing `opencourts-push-production` Web Push, VAPID credentials, website auth settings, and existing Production secrets.

**Current state:** closed-app APNs badges are not live. Production Pages `NATIVE_PUSH_PRODUCTION_ENABLED` is absent/default-off. APNs Worker `NATIVE_PUSH_PRODUCTION_ENABLED`, `NATIVE_PUSH_PRODUCTION_READY`, and `APNS_SENDER_ENABLED` are false. The signing preflight did not contact Apple APNs, and no Production notification has been sent. An unauthenticated 401 did not verify authenticated registration. Pending migrations `0036`, `0039`, and `0040` remain unapplied.

#### Remaining operator sequence

- [ ] Verify the exact App Store/TestFlight archive has distribution `aps-environment=production` and topic `us.opencourts.ios`; install on a physical iPhone, allow Notifications and Badges, sign in, and opt in.
- [ ] For registration-only acceptance, set only Production Pages `NATIVE_PUSH_PRODUCTION_ENABLED=true`; keep all three APNs Worker gates false. Verify authenticated app registration and `/api/push/native/settings` returns `available=true`, `deliveryAvailable=false`, with the current device registered.
- [ ] Review the APNs Worker's D1 query/schema dependencies against Production `main`, including its waitlist refresh. Do not assume pending `0036`, `0039`, or `0040` are required; apply only individually reviewed dependencies through an isolated migration directory.
- [ ] Validate Apple key/team acceptance with a controlled, explicitly authorized TestFlight device/provider request. A JWT signing preflight is insufficient. Review pending eligible APNs delivery rows before enabling the scheduled sender because it can dispatch all eligible queued rows.
- [ ] After checks pass, deliberately set Pages `NATIVE_PUSH_PRODUCTION_ENABLED=true` and Worker `NATIVE_PUSH_PRODUCTION_ENABLED=true`, `NATIVE_PUSH_PRODUCTION_READY=true`, `APNS_SENDER_ENABLED=true`. Keep the private key only on the isolated APNs Worker.
- [ ] Verify alert and exact unread badge while backgrounded and force-closed, read/clear behavior, session revocation, APNs response codes, and delivery records on a physical TestFlight device.
- [ ] Roll back by disabling Worker `APNS_SENDER_ENABLED` and `NATIVE_PUSH_PRODUCTION_READY` first; turn off the Pages registration gate too if registration must stop. Leave browser Web Push/VAPID and website auth untouched.

No gate, migration, or secret was changed by this documentation update.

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


### Stage5B complete locally — November30,20:59

Finalcandidate:69/69focused Swift Testing checks pass and59/59existing backendchat tests pass. Simulator pendingSending→validatedSent→authoritativehistory works; rapidtap1POST;422retainseditabletext; lost503ack+explicitretry keepidenticalclientId/body andone savedmessage; malformedack neverconfirms; history503 clears privatecontent without resend;403 clears andexplicitrefresh recovers. Close during15sPOST and Home during15sPOST each allow only alreadydispatchedwrite andzeroobsoleteackfollowupGET; foreground conservative explicitretry uses sameid. No automaticwrites.

Closure24-hour/cancelled notices rendercorrectly light/dark, cancellationpriority confirmed, activechat removesnotice. Finalpreflightread-only scenario20:58:26blocksPOSTwith onlymainerror/noattempt;20:58:38freshclosednotice hasnoredfooter;20:58:46activechat restorescomposer withoutstalenotice/error. Genericreadonlydoesnotinventcancellation; seriesdeadlineisnot24-hourrule. These are native displaynotices, no persistedservermessage.

Normal NativeAccount restoredexactly SHA256f205bcbc069265a75249e269bc705caa90b3379910828aaa2dc53e3ab15ba644; BuildProject5.546s/zeroerrors, BuildProject-Log-20261130-205925.txt. Fixtureadapterreapplied onlyfor nextStage5C UI baseline.69testlog `/private/tmp/opencourts-stage5b-checks-final.log`; conversationrawlog `/private/tmp/opencourts-conversations-ui/requests.jsonl`. Match claim limitedtopreflightpayload/noaddedrequests forsendablechat; moderationlatencyunchanged. Broaderliveprovider/account/device acceptance remainsopen. Stage5C startsbaseline now. No remotechange/commit/push/release.


## December 1 final continuation checkpoint

The concise current record is [IOS_PERFORMANCE_CURRENT_HANDOFF.md](IOS_PERFORMANCE_CURRENT_HANDOFF.md). Stages 5A–5C are complete locally, including owner-requested closure notices and compact replies. Initial discussion avatar requests fell from 51 to 5 in the matched synthetic entry window. A lazy-row Like reappearance regression was reproduced and fixed. Final normal source build passes in 6.601 seconds with zero errors (BuildProject-Log-20261201-074121.txt); 79 focused and 7 court Swift checks pass; existing chat/discussion backend checks passed 59/37 locally. NativeAccount is restored exactly to f205bcbc069265a75249e269bc705caa90b3379910828aaa2dc53e3ab15ba644.

A final unit-tested guard prevents one cancelled occurrence from implying that shared series chat is closed; no explanatory game lookup is added for series. That specific UI edge case is not yet reinstalled/retested. Maximum accessibility text testing was interrupted after preferences changed, so cleanup must be confirmed separately. Spoken VoiceOver, real accounts/providers/privacy rules, physical profiling and an unclassified process exit during text-size changes remain open. Do not turn local completion into a claim of full acceptance. No commit, push, remote change or release occurred.


## December 1 final continuation checkpoint

The concise current record is [IOS_PERFORMANCE_CURRENT_HANDOFF.md](IOS_PERFORMANCE_CURRENT_HANDOFF.md). Stages 5A–5C are complete locally, including owner-requested closure notices and compact replies. Initial discussion avatar requests fell from 51 to 5 in the matched synthetic entry window. A lazy-row Like reappearance regression was reproduced and fixed. Final normal source build passes in 6.601 seconds with zero errors (BuildProject-Log-20261201-074121.txt); 79 focused and 7 court Swift checks pass; existing chat/discussion backend checks passed 59/37 locally. NativeAccount is restored exactly to f205bcbc069265a75249e269bc705caa90b3379910828aaa2dc53e3ab15ba644.

A final unit-tested guard prevents one cancelled occurrence from implying that shared series chat is closed; no explanatory game lookup is added for series. That specific UI edge case is not yet reinstalled/retested. Maximum accessibility text testing was interrupted after preferences changed, so cleanup must be confirmed separately. Spoken VoiceOver, real accounts/providers/privacy rules, physical profiling and an unclassified process exit during text-size changes remain open. Do not turn local completion into a claim of full acceptance. No commit, push, remote change or release occurred.
