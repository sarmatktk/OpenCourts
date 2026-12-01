# Court loading regression checks

Backend research harness (December 1): from the monorepo parent run
`npm test -- ios-app/PerformanceTests/BackendPerformanceInvestigation.test.ts`.
It executes actual Inbox/waitlist/moderation helpers against synthetic in-memory
SQLite and entirely fake providers. Now 34 regression/research cases cover
maintenance scope/priority/capacity, participation refresh, map pagination/access/
DTO equivalence, compact badge semantics and concurrent moderation/quotas/privacy.
It writes reproducible summaries to `/private/tmp/opencourts-backend-investigation.json`
and `/private/tmp/opencourts-moderation-investigation.json`. See
[implementation findings and limitations](../IOS_BACKEND_PERFORMANCE_IMPLEMENTATION.md).
This is local research, not a D1 latency benchmark or a remote migration.
Compact badge byte counts are recreated in `/private/tmp/opencourts-badge-investigation.json`.

Run `zsh PerformanceTests/run.sh` on macOS with the Xcode Swift toolchain (Swift6.2+
macOS26+). Seven Swift Testing checks exercise production loading code with a
controlled data source and a unique disposable UserDefaults suite. No HTTP requests,
credentials or Production data are used.

The script creates a temporary Swift package, links production Models/OpenCourtsAPI,
and copies OpenCourtsStore through its loading/search methods. It omits the final
iOS location-permission/delegate/directions methods because their authorization APIs
are unavailable on macOS. Loading logic is copied unchanged on each run. Release
compilation excludes screenshot mocks. Build/module caches stay under /private/tmp;
the package and isolated defaults suite are removed on completion.

These checks cover readiness, cache boundaries, cancellation, old-location results,
errors and international forecast rain. Xcode BuildProject and iOS simulator checks
remain necessary to validate the full native target and rendered UI.


Account refresh checks: run `zsh PerformanceTests/run-account.sh`. Fifty-seven Swift
Testing checks exercise production account models/coalescer/API/store with a
controlled URLProtocol and synthetic credentials. Keychain, biometrics, push and badge delivery
are inert fixtures; SwiftUI/provider UI and iOS photo decoding are excluded.
Coverage includes request sharing, cancellation, retries, session boundaries,
late 401, profile mutation and provider authorization. No real credentials or
remote service is used. Full native build and signed-in/device acceptance remain
separate requirements. Temporary packages are removed; build caches use /private/tmp.

The account script now also compiles notification DTOs and the production summary.
Twelve notification checks cover one transport for concurrent badge/Inbox reads,
no completed cache, cancellation, failure/retry, read mutation boundaries, session
and lifecycle isolation, visible Inbox polling suppression and unread consistency.
These do not render SwiftUI or verify30-second presentation handoffs, bulk-read
uncertainty UI, access revocation, actual APNs badges or signed-in navigation.

Eight additional correctness checks execute the production read batch used by
Inbox actions: sequential explicit IDs, partial failure, invalid acknowledgement,
visibility/cancellation, pinned-session changes and stale-action isolation.
The fixture captures URLProtocol POST body streams to verify exact snapshot IDs.
No real notification read state is changed.


Interactive signed-in synthetic UI checks are documented in
[InboxUIFixtures/README.md](InboxUIFixtures/README.md). They use the real iOS views
with a temporary in-memory credential adapter and loopback HTTP fixtures, restored
afterward. The November30 acceptance run covers timer ownership, background return,
read actions/uncertainty, hide interruption, archived/expired history, revoked
destinations and both appearances. It does not validate actual provider/Keychain,
APNs delivery or physical-device performance.


Ten map-loading checks now compile the production schedule DTOs, CommunityGame
models and NativeGamesMapLoader into the same harness. They verify all-page order,
ID deduplication, maximum two detail tasks, later failures, repeated cursors,
structured cancellation, invalidated view generation, wrong-detail IDs, empty pages
and preservation of schedule scope/status/past games. No elapsed-time thresholds
are used as correctness assertions. Map rendering/session transport still requires
native build and isolated simulator fixtures.

Two further transport checks verify a stale map-schedule401 cannot clear a new
actor's session and a pinned detail cannot dispatch after same-token lock/unlock.
Interactive map fixtures: [MapsUIFixtures/README.md](MapsUIFixtures/README.md).

## Stage 4 cover preparation

`MediaPreparation/CoverPreparationSnippet.swift` is an isolated Xcode runtime
measurement for repeated image construction and bounded asynchronous preparation.
See its README for context, recorded values and limits. It is separate from the
57 focused account/Inbox/map/media checks; no image/UI coverage is implied by that count.

Five media transport checks compile the production `playerPhoto` method and
redirect guard. Thumbnail conversion is an identity fixture, so these checks do
not test decoding, resizing or rendered images. They cover stale same-token
lock/unlock 401/404, actor changes, current-session 401 invalidation and fresh
repeat reads preserving gameId/auth/cache policy. No coalescing or retained cache
is implemented for photos.

Five additional owner-avatar checks verify in-flight sharing for identical
session/target/revision, no completed cache, target/revision isolation, canceled
waiter isolation, same-token session changes and explicit retry after failure.
Owner avatar coalescing does not include shared-player/game-context requests or
profile-editor downloads. The caller must pass the current account photo revision;
view request keys still reject results for obsolete revisions.

## Stage 5A action lifetime

The focused harness now runs 60 checks, including three against the production
screen-owned participation lifetime: invalidating active work, replacing active
work, and invalidating before a scheduled task starts. These verify cancellation
and context replacement; simulator fixtures separately verify row feedback,
uncertain acknowledgements and leave-sheet readiness. See
[ActionsUIFixtures/README.md](ActionsUIFixtures/README.md). No backend capacity,
real-account authorization or physical-device performance claim is implied.
