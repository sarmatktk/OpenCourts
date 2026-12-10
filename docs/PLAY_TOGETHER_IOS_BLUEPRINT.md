# Play Together: native iOS implementation blueprint

> **Status note — December 9, 2026:** This blueprint contains historical
> planning text and is not the current release/deployment status. The native
> app's live App Store version is 2.0.7; version 2.0.8 (15) was submitted to
> Apple for review after restarting Xcode resolved its authentication error.
> The current website is live in
> Production. For current native status see [IOS_APP_HANDOVER.md](../ios-app/IOS_APP_HANDOVER.md);
> for current release boundaries and instructions see
> [DEPLOYMENT_ARCHITECTURE.md](DEPLOYMENT_ARCHITECTURE.md) and
> [DEPLOYMENT_WORKFLOW.md](DEPLOYMENT_WORKFLOW.md).

## Group-game policy decision — November 21, 2026

User clarification supersedes historical public-group event exceptions (including migration 0022 and the November 18 public-event rollout notes): **all group games are members-only, in both public and private groups**. Public visibility exposes the limited group preview, never its games. A player requests group membership first; an active Owner, Co-owner or Organizer approves the request; only then can that approved active member view/join group games, subject to capacity and existing lifecycle rules. Pending, rejected, removed and signed-out players have no group-game access. Game-host approval, invitations and shared URLs cannot substitute for membership approval. Standalone public/unlisted games retain their separate host-approval rules. Organizers approve/reject membership requests but do not gain group metadata, role-assignment, archive or other managers' game powers. Legacy Admin compatibility remains existing behavior.

Implementation/deployment status in this older note is superseded. Migration `0036_members_only_group_games.sql` and associated server changes have since been deployed; the current Production migration ledger was checked December 9 and reported no pending migrations. Native group membership approval, request/leave and approved-member game navigation are implemented. Preserve the dated rollout history below as evidence; consult the current deployment documents before any new release.

Historical baseline verified November 18, 2026; Preview release 31bafac6, database migrations through 0023 on live Preview. Host queue and Waitlisted schedule APIs were published to Preview at that checkpoint. This is a dated handoff; native authentication has since been implemented. Latest release entries supersede older decisions in the chronological documents.

## Historical upgrade handover - November 21, 2026

The November 18 baseline below is historical, not a complete description of the current production product. Production now includes migrations through 0033. Use the newest entries in PLAY_TOGETHER_HANDOFF.md, PLAY_TOGETHER_TEST_RESULTS.md and qa-evidence/production-launch-status.json for release state; older pending/Preview entries describe their date only. Database migrations are server deployment work, never client work.

Include these newer areas in iOS upgrade planning:

- Member-only group discussions: posts, replies, likes, author role labels, discussion counts and three-dot content menus. Staff posts notify eligible other members through existing notification preferences. See GROUP_DISCUSSIONS.md and the current backend for authorization and payload contracts.
- Game and group-series chat: dialog presentation, compact messages, avatars, unread indicators, latest-message scrolling and membership system messages. Preserve the implemented access, retention, inactivity and administrator exceptions; confirm exact contracts against the current chat implementation rather than the historical rules below.
- Shared profile avatars across Players, games and groups use one explicit photo-sharing choice. A saved photo is required before enabling it; removal disables sharing. Server authorization and blocking still apply. The earlier account-private-only media description below is superseded.
- Updated attendance/guest and capacity controls, including organizer attendance independent of game continuation, privileged guest handling and separate guest approval. Use current server rules and tests rather than implementing eligibility in the client alone.
- Compact Players listing: avatar/name with Invite to game, location pin, responsive wrapping, and Block/Report under the three-dot menu. Preserve accessible labels and equivalent native menus.
- Current adult-only account eligibility, privacy/terms, account deletion with recent authentication, safety reporting and site moderation. Use the live policy copy and current account APIs.
- Push delivery and notification preferences: consult NOTIFICATION_ARCHITECTURE.md and current sender/access checks. Existing web-push success does not establish native APNs support. Native authentication and native push integration must be verified independently for the iOS implementation.

This was an upgrade scope/index, not a claim that native iOS was implemented or tested at that time. The native authentication warning below has since been superseded by the implemented native sign-in flow; use the current iOS handover and source for its status. Production web UI improvements do not automatically update an existing native iOS app.

## Read these first

- PLAY_TOGETHER.md: product decisions and development history.
- PLAY_TOGETHER_HANDOFF.md: current release, environment isolation and next tasks.
- PLAY_TOGETHER_TEST_RESULTS.md: test coverage, evidence and outstanding device checks.
- This file: current shared behavior and native integration gaps.
- functions/db/migrations/: authoritative incremental schema; never run from the iOS app.

## Shared account and source of truth

React/TypeScript/Vite web UI, Cloudflare Pages Functions APIs, D1 records and R2 media are already implemented. Native Swift screens should reuse the same backend/account IDs, not create an independent membership database. Google and Apple are the only identity providers. Explicitly linking a second provider while authenticated associates it with the same player; matching emails/names alone never merges accounts. Provider email is private account information, not public profile data.

At the November 21 baseline, website authentication used browser OAuth plus seven-day HttpOnly cookie sessions, server-hashed tokens, Origin validation and CSRF tokens for writes. The native app later implemented its own supported sign-in flow; consult current source and the iOS handover for native details. Website API semantics described here remain a dated reference.

**Historical warning, superseded:** this November 21 text described native authentication as unimplemented. Native authentication has since been implemented; do not use the old milestone as current status. Preserve its security guidance: never use a copied web cookie or weaken Origin/CSRF rules. Consult the current iOS handover and authentication source for the supported native flow.

Preview: https://feature-play-together.opencourts.pages.dev. Never point native development writes at OpenCourts.us or production D1. Preview resources and production resources are separate. Unique numbered deployment URLs are unsuitable for OAuth.

## Native screens and navigation

Use Feed as the signed-in community landing screen; provide Find Games, My Games, Groups and Players, plus Notifications and Account. Preserve a clear Courts destination and a return to Play Together. Match existing OpenCourts colors, typography, interaction hierarchy and system light/dark preference; translate web interactions into accessible Swift controls. No duplicate picker layers. Confirmation actions must stay visible on small screens. Photo framing should preview the final circular avatar.

## Shared product rules

| Area | November 21 baseline (historical) |
| --- | --- |
| Game visibility | Public discovery; unlisted authorized invitation access; group-event visibility follows current parent group: public events visible to everyone, private events restricted to approved members. |
| Group discovery | Both public/private groups have limited discoverable previews. All group games require approved membership; only standalone public games appear in public discovery. Member lists and other members-only content stay restricted in both group types. No hidden groups. |
| Roles | One permanent primary Owner, at most one active Co-owner and one Organizer. Only Owner assigns roles; others are Members. Co-owner manages group; Organizer creates/manages own games. Legacy Admin compatibility remains in existing records. |
| Role loss | Upcoming games of a departing/demoted Organizer transfer to primary Owner through server lifecycle rules. |
| Joining | Approved group members join directly when space is available. Nonmembers must first obtain group membership approval. Public/unlisted standalone games require game-host approval. Event approval never creates group membership. Host already occupies one place and cannot self-invite/join. |
| Capacity | Singles/doubles is per-court format; 1-16 courts planned, total attendance up to 128. Defaults 2 or 4 players per court; extra rotation allowed. Includes host and approved guests. Never a court reservation. |
| Guests | Confirmed participant can add/request up to three guest places. Group Owner/Co-owner/Organizer can directly add their own and decide other group members' requests; standalone host alone decides. Requests do not reserve capacity; full-capacity approval remains pending. Guests gain no group membership/private content/chat access. |
| Cancellation | Players withdraw requests or leave confirmed games, optionally giving host a private reason; places/guests released and host notified. Host cancels the game. |
| Invitations | Ten distinct player invitees per game, no reserved capacity; self, blocked and unavailable accounts excluded. Direct unlisted access is recipient-specific, revocable and expires within seven days or at start. Shared links are not addressed to a named recipient and can be forwarded. |
| Recurring schedules | Current creation accepts a 1–26-week rolling window with multiple selected weekdays at one court-local time/duration; the server generates and previews actual dates. Users can explicitly extend the same series, adopt eligible legacy series, and manage/reschedule/cancel occurrences with review. Stopped weekdays stay excluded from extensions; no automatic extension or player auto-enrollment. The legacy `repeatWeeks` 1–12 contract remains supported for older clients. See the [native schedule handoff](../ios-app/IOS_RECURRING_CONTINUATION_HANDOFF.md) for current boundaries and acceptance status. |
| Waitlist | Group games only; signup order with deterministic tie-breaker. One-player offers reserve capacity for two hours or until start. Accept or leave. Expired offers advance on game/inbox refresh; no scheduled worker. Guests are not queued and follow the role-based approval policy above. |
| Notifications | In-app polling only; no push/email delivery. Recheck authorization before showing private content. |
| Player search | Opt-in discovery; city/name and ZIP-to-general-area matching. Not precise-distance matching; results are paginated/capped and exclude blocked/ineligible people. |
| Media | Profile photo currently account-private; group cover explicitly public even for private groups. Server resizes/processes images; do not infer public avatar access. |
| Pricing | First release free. No payments/subscription entitlement enforcement implemented. Future iOS purchases use Apple systems, with server-verified shared entitlements and restoration designed later. |

Never reproduce these authorization rules solely in Swift. Server responses and permissions are authoritative. Clear cached private content on logout, membership removal or access-denied responses.

## API map: existing web contracts

All paths below start with /api/. Consult implementation/types and tests for full payload fields, pagination, error codes and permissions; this is an endpoint map, not a versioned OpenAPI contract.

| Capability | Endpoints/source |
| --- | --- |
| Auth/profile | auth/me; auth/google/start and callback; auth/apple/start and callback; auth/logout, auth/logout-all. functions/lib/auth.ts |
| Games | GET/POST games; GET games/:id; GET games/feed; GET games/mine. functions/lib/games.ts, my-games.ts; src/game-api.ts |
| Court selection | GET games/courts; signed court selection token or validated manualCourt snapshot on game creation. functions/lib/games.ts |
| Attendance | GET games/:id/participation; POST join, leave; host approve/reject/remove/edit/cancel; GET participants/requests/cancellations. functions/lib/game-participation.ts |
| Guests | GET games/:id/guests; POST request-guests/cancel-guests/approve-guests/reject-guests. functions/lib/game-guests.ts |
| Waitlist | POST games/:id/join-waitlist, leave-waitlist, accept-waitlist. GET participation returns own waitlist status/position/expiry and availablePlaces. GET games/mine?view=waitlisted returns own eligible waiting/offered games (up to 100) with waitlistStatus, position and offerExpiresAt. GET games/:id/waitlist is host/authorized-manager-only and returns up to 200 queue entries with displayName, status and expiresAt. functions/lib/game-waitlist.ts |
| Notifications | GET games/notifications; POST games/notifications/read. Prefixes distinguish game/group/guest/player-invite/waitlist entries. functions/lib/game-participation.ts |
| Player invites | GET players/game-invitees?gameId=...&q=...; POST players/invite-game with gameId/playerId. Invitee results may include coarse `activityStatus` (`recent`, `today`, `yesterday`, `week`, `older`, `unknown`) for the website/native picker badge; never expose exact activity timestamps. Player-search picker uses GET players/invitable-games?playerId=... |
| Unlisted access | games/:id/share-links, revoke-link; games/invitation-accept. functions/lib/game-sharing.ts |
| Groups | GET/POST groups; GET groups/mine, groups/:id, members/requests; request/approve/reject/remove/role/leave/edit/archive actions. functions/lib/groups.ts |
| Group invitations | groups/:id/invitations, revoke-invitation; groups/invitation-preview, invitation-accept. functions/lib/group-invitations.ts |
| Discovery/safety | players search/blocks/block/unblock/report and authorized report review. functions/lib/players.ts |
| Images | Review functions/lib/media.ts and src/PhotoUpload.tsx for upload/replace/remove and access rules before designing a Swift uploader. |

### Game creation additions

`courtCount` is planned court count; `capacity` is total attendance; optional legacy `repeatWeeks` is 1–12 (default 1). The modern schedule request carries a server-validated rule with a 1–26-week count and selected weekdays; the server owns date generation, preview binding, horizon and DST validation. Include an idempotency `requestId`, format, selected location token or manualCourt, future local date/time, IANA timeZone, durationMinutes, skillPreference, notes and required acknowledgements. Group creation requires authorized groupId. Single-game and older-client requests remain compatible.

The native implementation is restored in the active Xcode checkout and builds
and launches in the selected iPhone simulator. Live create/extend/adopt/manage
requests, accessibility and device acceptance remain open; this source status
does not indicate an API/database/site deployment or App Store release.

Response game includes courtCount, total capacity, and nullable seriesId/seriesWeek/seriesWeeks. Times in game responses are ISO timestamps; waitlist/notification dates use epoch milliseconds. Swift decoding must distinguish them. First occurrence ID identifies a weekly series; each occurrence still has a separate game ID. Show the individual date in invitation and attendance UI.

## Persistence and integrity

Player/auth identity/session tables hold platform-independent account identity. Group memberships and assigned roles are authoritative in D1. Games, participants, join requests, guest requests, invitation links/access and player invitations are separate records. Migration 0019 preserves legacy per-match capacity internally; APIs expose effective total attendance. Migration 0020 adds series fields. Migration 0021 adds waitlist and reservation triggers. Do not infer effective capacity from the legacy games.capacity column in a native client.

Capacity and guest/offer reservations are enforced transactionally in D1. Pending approval/invitations do not reserve places; active waitlist offers do. A full/expired response must update UI rather than silently claiming success. Retries must reuse requestId for game creation; do not retry non-idempotent operations without checking current state.

## Native development checklist and remaining gaps

1. Approve and implement native authentication transport, provider configuration and identity association first.
2. Produce a versioned API contract/Swift Codable models from current handlers and regression fixtures; no generated Swift client/OpenAPI specification exists yet.
3. Build account/profile, feed/discovery and navigation using isolated Preview APIs.
4. Add game creation, weekly occurrences, attendance/guests, groups/roles, invitations and waitlist with the same server rules.
5. Test two-account flows, access removal, blocked players, capacity races, DST, expired invitations/offers, network retries and empty/error states on real devices.
6. Add universal/deep links with authorization revalidation. Associated domains and native routing are not implemented by the web work.
7. Push delivery, background waitlist advancement and paid entitlements need separate implementation. Do not advertise them as available.

Account-deletion copy now correctly requires archiving owned groups; ownership transfer is disabled. Legacy Admin cleanup and pre-existing duplicate role audit remain separate operational checks.

Keep this blueprint updated whenever shared behavior changes, alongside the handoff and test results. Current code/tests override stale chronological entries; changes in approved product rules should be reconciled explicitly, not guessed by an iOS implementer.

## Time entry follow-up (published in 03fdacfb)

Web calendar now uses explicit hour/minute fields and AM/PM buttons instead of nested time dropdowns, after a physical-device selection report. Parent form stores 24-hour local HH:mm after Apply. Preserve equivalent persistence in Swift; submit startLocal plus IANA timeZone and rely on backend future/DST validation. Native UI may use a standard Swift date/time picker; the web widget is not an API requirement.

## Latest approved group visibility decision (published in 03fdacfb, November 18)

Historical, superseded by the November 21 policy above: Group picker labels are Public and Private. Public-group events were publicly viewable, including anonymous discovery/details/All feed. My Groups filter still means actual memberships. Private-group events require current approved membership across feed/search/details/notifications. Other group content and member lists remain restricted in either case. Group event API retains visibility="group" and adds groupVisibility="public" or "private"; do not equate group kind with private access. Participation returns isGroupMember and viewer-specific joinPolicy: instant for approved members, approval for outsiders to public events. Waitlists remain approved-member-only. Public-group hosts can invite outsiders under existing per-event invitation limits.

Migration 0022 updates database participation guard to permit a nonmember only through host approval of a pending public-group event request. Changing Public to Private removes outsider requests and future attendance; API visibility checks immediately hide event content. Shared public group URLs must not bypass later privacy changes. These changes are published on Preview after approved development migration 0022. No native authentication change.

## Series management blueprint (published in 31bafac6, schema 0023)

GET /api/games/:id/series returns authorized occurrences (dates, status, version, individual exception, confirmed places/capacity). Single games use the same schedule screen. POST .../series/preview takes operation=reschedule|cancel, scope=single|future, preserveExceptions boolean and startLocal for rescheduling. Response lists affected oldStart/newStart in epoch milliseconds, skipped dates/reasons and planHash. POST .../series/apply sends the same input plus planHash and a fresh requestId UUID, reused for network retries. Every save rebuilds the plan, checks versions/permissions and applies all targets transactionally. A 409 requires a fresh preview, not an automatic overwrite. Native screens must present the affected dates before applying.

Future rescheduling applies the selected local calendar-day shift and wall time to future series weeks, using each occurrence's existing IANA zone/duration; DST/future/180-day validation applies to every target. Single-date edits set series_exception; future edits preserve exceptions by default except the explicitly selected anchor. Past/started/cancelled dates remain unchanged. Cancellation should set preserveExceptions=false for Cancel remaining series. Records/player IDs/invitations/requests/waitlists are not recreated. Active offer deadlines can shorten to an earlier new start but are never extended by rescheduling.

Schema 0023 adds series_exception, transactional change/target audit records and schedule-change notifications. POST apply uses server-validated cookie/CSRF transport currently; no native token endpoint exists. New notification kind schedule_changed includes oldStart, newStart and timeZone; read IDs use schedule: prefix. Cancellation notifies existing participants/pending requests and affected invited/waitlisted players. Current access restrictions still apply to notification responses. No push/email guarantee.

## Future email notification milestone - deferred November 18

Email notifications are roadmap-only and require separate implementation approval. The future shared backend should deliver the same notification categories across web, Android and iOS, with server-managed recipient preferences and authorized deep links. Swift should not send transactional emails or maintain a separate delivery queue. Existing in-app notifications remain available; email and native push are not implemented by this milestone. See the future email milestone in PLAY_TOGETHER.md for scope, privacy, tester isolation and rollout requirements.

## November 19 - Read-only group game rosters (local)

Approved group members can view confirmed players (including guest counts), the group-game waitlist and player cancellations. GET games/:id/participants, /waitlist and /cancellations allow current approved members as well as authorized managers. Member cancellation responses expose displayName/cancelledAt only, never private cancellation reasons. Pending join requests and all management writes remain restricted to authorized organizers/managers. Public-group nonmembers do not gain roster access; removed private-group members receive 404. No schema changes.

UI includes compact read-only lists for members, with no remove/approve/edit controls. Validation: all 35 group backend tests passed, including private-reason exclusion, forbidden management and revoked membership. Development build passed. Not published to Preview yet; physical-device visual review remains pending.


## November 19 - Current cancellations reflect rejoining and guest withdrawals (local)

Cancellation roster excludes players currently confirmed again; historical game_cancellations records remain stored. Guest cancellation notifications supply separately labelled sponsor name/guest-count/time rows; latest cancellation per sponsor is shown, hidden while a replacement guest request is pending or approved. Guest-only cancellation does not label the sponsor cancelled. Member responses omit private reasons; existing organizer-only reason access unchanged. No schema changes. All 36 group tests and development build passed. Not deployed; includes pending guest touch-button work for next Preview. Native clients should use optional kind (player/guests) and guestCount in cancellation rows, defaulting older responses to player.


## Shared notifications foundation (November 19, local only)

Read [NOTIFICATION_ARCHITECTURE.md](NOTIFICATION_ARCHITECTURE.md). Migration0024 reserves event/channel/device delivery state for Web Push, APNs and future email. Only Web Push registration/sending is implemented locally. APNs requires approved native authentication, token/topic/environment registration, an APNs adapter and invalid-token cleanup. Never send APNs tokens to the web subscription endpoint. Native push, email and native auth remain unimplemented; remote schema is still0023 until explicit migration approval.

## Notification targets and contextual opt-in

Version1 push payload now carries target {type:game|group,id:UUID}. Swift should resolve only supported entity types through its own navigation and shared authorized APIs; never open arbitrary payload URLs. Old/invalid/unavailable targets fall back to the native inbox. Opt-in prompt follows successful join/waitlist/create, never blocks it, respects denied/enabled state and remembers Not now for30days. APNs adapter remains unimplemented.
> November 19 web contract follow-up (no native iOS app is being shipped): organizer
> attendance is independent of management in group/public/unlisted games. Existing
> POST games/:id/leave releases the organizer's place without cancelling the game;
> POST .../join reclaims a place directly, subject to capacity/reserved waitlist places.
> Participation adds isGameOrganizer (actual organizer), separate from isOrganizer
> (management capability). Game DTO adds organizerPlaying. Organizers not playing
> remain in My Games and retain management; attendance changes affect one occurrence.



November22 native series continuation: NativeSeriesManagement.swift now uses the existing bearer/CSRF transport for authorized GET series, explicit read-only POST preview, and planHash/request-ID POST apply. The earlier cookie-only/no-native-endpoint statement is historical for the current checkout. Native occurrence/date/capacity/exception rows, single/future reschedule/cancel, changed/skipped review, explicit keep/confirm and original-actor exact-body ambiguous retries are implemented locally. Full627 backend checks, Swift date/payload fixtures and light/dark network-free row previews pass. No live schedule preview/apply or physical installation; managed-game runtime, races/accessibility/device acceptance remains pending. See latest iOS handover/worklist for exact evidence and batch8 photo continuation.

### Native game invite rows — compact phone layout (November 28, 2026)

Invitee rows now keep the player name and Invite action on one line, with a location pin, general location, and activity badge together beneath the name. This reduces vertical whitespace so more players fit on screen. iOS-only presentation change; API behavior, website, backend, and database are unchanged.
