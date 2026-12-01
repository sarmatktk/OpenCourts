# Website compatibility with backend performance changes

December 1, 2026. Owner requested website validation before considering Production.
Local review/testing only; no remote resource, real account, deployment, migration,
commit or push is authorized by this check. Follow deployment architecture/workflow
for separate API, website, APNs and native release units.

## Review and progress

Latest December 1 follow-up: expanded local website suite passes **12 checks**,
including actual auth-handler logout/revocation, stale bell rejection, outage
recovery and synthetic actor-switch privacy. Hosted Preview reachability passes,
but it still serves the previous frontend; candidate publication and real-account
acceptance remain pending. See the current checkpoint in the report linked below.

Follow-up bell/Inbox loading investigation: [findings and measurements](WEB_INBOX_PERFORMANCE_INVESTIGATION.md).
The follow-up website fix now shares overlapping account/Inbox reads, uses one
polling owner and adds lifecycle/mutation guards. Nine local browser checks pass;
shared sign-in actions use native wording and site theme styles. Players, Inbox
and My Games now reuse the same Players recovery layout. Phone light/dark, focus
and Account navigation checks pass. No API/native
change or deployment is part of this website follow-up. See the report for counts,
remaining serial latency and remote acceptance limits.

- Website `MyGames.tsx` requests ordinary schedule pages and reads `isOrganizer`
  as a boolean/truthy value; waitlisted `false` is compatible with previous `0`.
- `games-map-data.ts` still requests default schedule pages then authorized detail
  calls. The new `include=map` projection is optional, so the existing web loader
  does not require simultaneous frontend deployment. It does not yet benefit from
  the native map request reduction; adopting that is a separate optimization.
- `HostNotifications.tsx` and `NotificationBell.tsx` request full default Inbox.
  Neither opts into `projection=badge`; titles/names/actions remain present.
- `GameParticipation.tsx` consumes the unchanged offer/position/availability shape.
- `GameChat.tsx` uses the same state/read/send routes, stable client IDs and
  acknowledgement/error shapes. Moderation coalescing changes no wire contract.
- Fixed the legacy games test fixture to apply all checked-in migrations in its
  in-memory database, including the activity column required by current auth.
  Explicit historical migration test still builds its own historical schema.
  Games and website map-loader suites now pass **64 tests** (58 + 6), replacing
  the earlier 56 fixture failures. No production schema/data change was needed.
- Preview frontend artifact build passed. Existing Vite large-chunk warnings remain;
  no API/type error. Log: `/private/tmp/opencourts-web-compat-build.log`.

## Browser/API bridge

`tests/support/web-backend-compatibility.ts` seeds synthetic players/sessions, public
and group games, and an in-memory waitlist. Browser API requests execute the current
auth/game/group handlers locally. All external assets/analytics/tiles are aborted;
media returns 404 and moderation uses an inert Workers AI fake. No real provider,
push sender, credentials or remote database is used. Unrelated page controls have
explicit inert fixtures; they are outside this compatibility claim.

`tests/web-backend-compatibility.spec.ts` bundles that helper with esbuild before
loading it, so imported catalog JSON is bundled as in a Worker rather than requiring
Node JSON import attributes. The transient bundle is under ignored node_modules/.tmp
and removed after the suite. No application entry point or deployment config changes.

Five browser checks against the actual candidate handlers **pass**: waitlist
offer/accept and My Games reload on phone/desktop, full Inbox metadata/read actions,
chat acknowledgement/moderation rejection/unavailability (draft retained, no extra
saved message) and the existing My Games map path.
Log: `/private/tmp/opencourts-web-real-api-browser.log`.

Combined games/map/research/chat/discussion/push/moderation unit run: **279 passed**
across seven files; API typecheck passed. Logs:
`/private/tmp/opencourts-web-compat-all-unit.log` and
`/private/tmp/opencourts-web-compat-api-typecheck.log`.

Broader existing browser regressions: **13 passed / 9 failed** across waitlist,
chat and mobile map specs. All nine failures use mocked responses, so they do not
execute the candidate handlers: four light-mode chat contrast assertions report
1.287 instead of >=3, four dark chat checks need absent `.wrangler/qa-audit/axe.min.js`,
and one analytics check expects an unconfigured GA dataLayer entry. Do not weaken
assertions, change screenshots or call those suites green. Log:
`/private/tmp/opencourts-web-regression-browser.log`.

The recorded Production website source is c421441 in deployment architecture.
Current HEAD is 50cd802; only `src/GamePlayerInvites.tsx` and `src/button-system.css`
differ from that revision under src. All directly affected schedule/map/Inbox/chat
consumers are identical. An isolated static build of recorded c421441 also passed
all **five** handler-backed browser checks, including no uncaught page errors.
This tests the recorded Production source with currently installed dependencies,
not the exact live artifact or live API. It required no website/source changes.
Logs: `/private/tmp/opencourts-recorded-web-build.log` and
`/private/tmp/opencourts-recorded-web-browser.log`.

Additional existing Inbox/schedule browser coverage found two stale test locators:
the bell's accessible name is `Notifications, N unread`, not `Open notifications`.
The history tab is `History`, not `Cancelled`. Updated those test selectors to
match current labels; no UI behavior or assertion was removed. The initial run
had 8 passes and these 3 selector timeouts (the tab check runs in both themes).
All 11 additional cases pass after the selector corrections, as detailed below.

## Final compatibility assessment

No website/API contract break was found in the tested flows. **No website
application source change is required for these backend changes.** Default wire
formats remain usable by existing clients; native-only optimizations are opt-in.
The tests intentionally retain default web requests instead of silently changing
the website to consume new optional fields, so this checks backward compatibility.

The corrected Inbox/schedule browser selection now passes **11/11**, including
requests/withdrawal, organizer decisions/cancellation, bell unread counts, requester
and host/group-admin Inbox actions, bounded notification pagination/unread filters,
and schedule sections in light/dark. Final log:
`/private/tmp/opencourts-web-inbox-schedule-browser-final.log`.

Reproduce current-source checks from repository root:

```sh
npm run build:frontend:preview
npm run typecheck:api
npm test -- tests/games.test.ts tests/games-map-data.test.ts ios-app/PerformanceTests/BackendPerformanceInvestigation.test.ts tests/game-chat.test.ts tests/group-discussions.test.ts tests/push.test.ts tests/moderation.test.ts
npx playwright test tests/web-backend-compatibility.spec.ts --workers=1
```

Chromium initially could not launch in the macOS sandbox (`bootstrap_check_in`
permission denial); browser runs passed using the approved execution exception.
No browser security assertion was disabled to bypass an application failure.
Playwright starts/stops its local web server. Its handler bridge aborts all external
requests. Browser checks are Chromium (including mobile viewports), not actual
Safari/iPhone or multi-Worker D1 concurrency. No real provider timing or live
APNs/Web Push delivery is implied. The nine broader browser failures above are
still open; this is not a full-repository/all-browser green claim.

Before Production: separately authorize isolated Preview API validation using the
existing website and current app, verify D1 waitlist races/expiry and provider/error
paths, then follow the guarded service-specific release workflow. The local static
snapshot uses the **recorded** Production source revision with installed dependencies;
we did not query or change the live website/API. No remote database or release took place.

December 1 current-worktree revalidation: API typecheck passed; the seven-file
focused backend set passed **279/279**; Preview artifact build passed with the
existing large-chunk advisory; and `tests/web-backend-compatibility.spec.ts`
passed **12/12** locally in Chromium using synthetic data and actual local
handlers. The restricted-sandbox browser attempt failed before test execution;
the successful rerun used browser execution permission. The latency probe saw
one account GET plus one Inbox GET for navigation, focus and focus burst and
27,409 uncompressed Inbox bytes each, with 1,022 ms first-visible readiness in
this one synthetic run. This is not hosted Preview or live latency evidence.
The Preview website still serves the old frontend; frontend-only publication
authorization remains pending. No API Worker, website, database, or native
release occurred.

## December 1, 2026 chat composer UX follow-up

The website chat composer in `src/GameChat.tsx` and `src/play-together.css` now
uses a single rounded input surface with an inline send action. The draft grows
from one line to a capped height while typing, then scrolls internally; its
footer remains anchored as the message list yields space, including when the
mobile keyboard reduces the visual viewport. Focus treatment, character count,
disabled send state, and reduced-motion-aware sending feedback are styled as
part of the composer. Message transport, retry/idempotency, API contracts and
native iOS source are unchanged.

Verification: `npm run build:frontend:preview` passed (TypeScript and Vite build)
and prepared the isolated local Preview artifact. Vite retained its existing
large-chunk advisory. No browser/device interaction was performed for this UX
change before the owner requested a visual preview. A local Chromium capture
with synthetic in-memory participants was visually reviewed at 390-point width
with a draft entered; the temporary local server was stopped afterwards.
`/private/tmp/opencourts-chat-composer-preview.png` shows the phone layout and
`/private/tmp/opencourts-chat-composer-keyboard-preview.png` shows the reduced
height layout. The latter sets the dialog's keyboard state and reduced viewport
in page CSS; it does not display or verify a real software keyboard. Hosted
Preview at desktop and phone widths and actual device keyboard behavior remain
open before publication. This is local frontend work only; no API/backend,
native app, deployment, commit or push occurred.

## December 1, 2026 chat closure notice follow-up

The website now appends an iOS-matching system notice to game chat when the
loaded game status is `cancelled`, or when the existing chat `closesAt` time
passes 24 hours after game end. The closure notice appears in the message log
with the added/removed participant system rows. Other read-only states (for
example, a missing display name) keep the generic read-only label. This uses the
existing GameDetails status and chat response timestamp; no API or database
contract changed.

`npm run build:frontend:preview` passed after this change (TypeScript and Vite);
the existing large-chunk advisory remains. I did not run browser tests or
hosted/device validation for the closure states. Validate cancellation and
24-hour closure in Preview after the separate frontend publication approval.
No API/backend/native release or remote change occurred.

## December 1, 2026 groups and discussions request audit

Reviewed the website group list, group detail, member search, membership
approval, invitations, group event feed, and discussion list/thread paths and
their current API handlers. Group search and member search are submitted
explicitly (no request per keystroke); pagination is explicit. Creating,
approving/rejecting, role changes, invitation management, and discussion
mutations each use their necessary write endpoint and refresh affected server
state afterwards. The Groups list and group detail endpoints already return
summary fields used by their cards; membership gated member/request data is
only fetched after the group detail response establishes access and role.

Two avoidable refresh costs were corrected in website source. Group detail used
to poll every 30 seconds even on the Discussions tab, sequentially issuing
`auth/me`, group detail, members, and (for approvers) requests reads. It now
loads account and group detail concurrently, then loads permitted member and
approval data concurrently. The periodic timer is removed; it refreshes on
initial entry and window focus/return, with successful/failed group actions
still refreshing the affected state. Discussions also used a 30-second timer.
On an open thread, each poll could refetch the current 50 replies and additional
older reply pages needed to restore the already loaded thread. That timer is
removed; discussions load on entry/thread selection, window focus/return, and
after a discussion action. This reduces idle polling and keeps explicit refresh
after writes. Fresh changes from other members may now appear when the user
returns to the tab or triggers an action, rather than within 30 seconds.

The adjacent group event feed has further request costs that were not changed
in this website-only pass: it reads account state and feed data separately,
then requests participant details per displayed group/organizer game for the
avatar strip. Group cover and player avatar images are also separate media
requests. Replacing participant fan-out with a bounded batch/projection or
removing the avatar-only participant reads is a follow-up candidate; it needs
compatibility review because those names are visible feed content. The optional
My Games map projection investigation remains separate. No API contract,
database, Worker, native app, credentials, or remote deployment was changed.

Verification: `npm run build:frontend:preview` passed on December 1, 2026
(TypeScript and Vite build, 1,659 modules); the existing MapLibre/large-chunk
advisory remains. This is compile/build evidence, not measured hosted Preview
request counts, live D1 cost, multi-user freshness, or real-device evidence.
Next: after the separately pending feature Preview publication authorization,
verify the actual asset identity and use confirmed QA accounts to inspect group
entry, discussion thread/replies, approval actions, focus/return refresh and
network recovery while recording request counts. Evaluate the group feed
participant fan-out as an isolated follow-up before changing its API shape.

## December 1, 2026 waitlist and group game refresh audit follow-up

The website's My Games waitlisted view and group game `HostWaitlist` panel also
polled every 30 seconds. Both GET routes can advance/expire waitlist offers, so
polling could repeatedly run maintenance while a player or organizer simply
left the page open. Removed the `HostWaitlist` timer and disabled the My Games
timer specifically for the waitlisted tab. Both still read on entry and window
focus/return; waitlist mutations still reload the list. Other My Games tabs keep
their existing 30-second refresh because request and game status can change
while open. Waitlist copy now states the new refresh timing.

The API's waitlist maintenance optimization is shared across clients: the local
backend candidate bounds maintenance to the actor's relevant queues, and the
participation read calls its state/maintenance path once. The website uses those
same routes, so its database-work reduction requires that separately reviewed
Preview API candidate. The website and backend have not been deployed. The
host waitlist GET remains a separate read because it returns the full ordered
queue, while participation returns only the current viewer's state. On a game
detail action, the page still reloads participation, related lists and game
details so permissions, capacity and displayed state are current; reducing
those reads further needs response-contract work and race/capacity validation.

Verification: `npm run build:frontend:preview` passed on December 1, 2026
(TypeScript and Vite, 1,659 modules); existing large-chunk advisory remains.
This pass did not measure browser request counts or live D1 work. Preview QA
should verify offer expiry/promotion, accept/leave actions, and host/member list
visibility with confirmed QA accounts, and compare route counts while a page is
idle. No tests, backend edits, database changes, deployments, or publication
were performed for this follow-up.

## December 1, 2026 mobile website map loading follow-up

The map dialog was already lazy-loaded: MapLibre and map data are not requested
until a user opens the mobile map, and closing the dialog removes the map and
aborts its current map-data request. Kept that behavior. Found that My Games map
ignored the API's optional `include=map` projection and performed P schedule
reads followed by N serial game-detail reads. It now requests `include=map`,
validates exact per-page ID coverage and uniqueness, and uses the schedule's
fresh status metadata with the projected map DTO. If an older API omits
`mapGames`, the website preserves the legacy details fallback but overlaps at
most two reads at a time. Missing/malformed projections fail closed instead of
rendering incomplete map results. This is compatible with the local additive
API candidate; a currently hosted old API will use the bounded fallback.

The iOS map showed a synthetic 100 ms page/400 ms detail chain falling from
0.920 to 0.513 seconds for two Upcoming games, 2.662 to 1.835 seconds for six
Requests games, and 2.670 to 1.846 seconds for six Waitlisted games, with the
same P+N request count. Those are iOS controlled-fixture figures, not website
measurements. Projection-capable API support can remove the N map-detail reads
for website My Games when that API candidate is deployed. Legacy API fallback
still sends those reads, now with concurrency capped at two.

When a court is selected in the Feed map, the Feed response already contains
joined, organizer, and request status. The map now uses those fields instead
of issuing one participation request per game. This means the map may not show
a waitlist offer/status on a Feed card; My Games shows waitlist status from its
schedule response, and opening a game remains authoritative. Search map rows
retain per-game participation reads because the public search response has no
viewer-specific state. The separate map request still walks every page before
showing all results, and the initial/final account reads remain to detect
account changes during loading. No incomplete-page display, new cache lifetime,
or client-side reuse of stale game availability was added.

Verification: `npm run build:frontend:preview` passed December 1, 2026
(TypeScript and Vite; MapLibre remains in its lazy map bundle; existing large
chunk advisory remains). Focused map-loader plus backend projection checks
passed **21 tests**, with 22 unrelated tests skipped by the `-t map` filter.
The focused local Playwright check passed **1/1**: at a 390×844 viewport it
opened the My Games map, showed the synthetic game, observed the `include=map`
request and confirmed no per-game detail request. The first sandbox browser
attempt failed before test execution with macOS `bootstrap_check_in` permission
denied; the rerun with browser execution permission passed. Unit coverage checks
the old-API fallback and incomplete-projection rejection. Preview live and
network timing validation remain open: verify waitlisted metadata, account
switch, cancel/retry and Feed status cards. The backend/API candidate and website
are not published; no deployment occurred.

## December 1, 2026 website image loading follow-up

Compared the iOS photo work with website avatar and group-cover paths. Native
work deliberately limits coalescing to identical in-flight, authorized owner
photo reads; it does not retain private photo responses or add a cache lifetime.
The website already uses `loading="lazy"` and `decoding="async"` for player
avatars, but each avatar's focus listener changed its URL with a refresh query.
Because player media responses are private/no-store, returning to a tab could
start another network image read for every mounted avatar. The account avatar
also used a timestamp URL and cleared/reloaded its image on every focus.

Website avatars now keep their current URL on focus while still checking
`auth/me` for account changes. Photo change events carry the changed media kind
and ID, so only that player's avatar URLs are refreshed. Visibility changes use
the same targeted invalidation. Group cover events now refresh only the matching
cover; cover URLs continue to use the existing version redirect/public cache
contract. No media API, cache header, authorization, or private response
retention changed. This does not coalesce private image requests across separate
avatar components or page remounts; those remain uncached to preserve freshness
and privacy.

Verification: `npm run build:frontend:preview` passed on December 1, 2026
(TypeScript and Vite, 1,659 modules); the existing large-chunk advisory remains.
No browser request-count/byte trace or actual upload/visibility interaction was
run, so fewer focus-triggered image reads are supported by source inspection,
not measured network savings. Check own/other-player visibility, photo edits,
group-cover replacement, account switching and focus/return in authorized
Preview QA before publication. No API/backend, database, native source, or
deployment change occurred.

December 1 local browser verification follow-up: ran
`npx playwright test tests/player-photos.spec.ts tests/photo-sharing-required.spec.ts --workers=1`
with Chromium execution permission. The six authorized-photo/private-initials
cases at 320, 390 and 1440 px in light/dark reached and passed their image
visibility and initials assertions, then failed because the optional local
`.wrangler/qa-audit/axe.min.js` file is absent. The photo-sharing cases fail
before upload/visibility actions because their checkbox locator still expects
the old accessible name “Share my photo”; the current control says “Share your
photo in Players, games and groups.” The old cross-tab visibility test also
fails: it changes server state and dispatches `focus`, then expects every
avatar to reload. The optimization intentionally removed focus-driven image
reloads, so this test does not verify the new targeted `opencourts-photo-changed`
event path. No passing request-count trace or direct upload/replacement/remove
browser verification was obtained. A separate focused group-media handler test
returns 503 while its fixture's group creation returns 503, before exercising
cache assertions; this is a test fixture/setup failure, not evidence about the
website image path. Thus the image-load optimization is not fully browser
verified yet. Update/replace the stale tests and run them with the optional axe
asset available, then measure image requests across focus and targeted photo or
cover changes in authorized Preview QA. No application source was changed by
this verification.

## December 1, 2026 image verification completion

This result supersedes the earlier incomplete local image run above. Updated
only stale test fixtures/expectations: complete PlayerAccount profile data, the
current photo-sharing accessible name, current schema migrations in the group
media fixture, and the intended targeted image refresh behavior. Added browser
request-count coverage for focus and matching-player invalidation, plus a Feed
group-cover test proving another group's cover is not refreshed. Private-media
response assertions remain intact.

Final local results: `npx playwright test tests/player-photos.spec.ts
tests/photo-sharing-required.spec.ts --workers=1` passed **13/13**. Coverage
includes authorized image/private initials at 320, 390 and 1440 px in both
themes; mocked upload, share, remove and “photo removed elsewhere” flows;
unchanged player avatar request counts after focus; only the matching player
avatar reloading after a player-photo event; and only the matching Feed group
cover reloading after a group-cover event. The focused in-memory group media
handler test passed **1/1**, checking private player `no-store`, public group
cover caching and cover-version redirects. `npm run build:frontend:preview`
passed (1,659 modules; existing large-chunk advisory remains), and `git diff
--check` passed. Tests used synthetic image bytes and mocked browser API
responses; they do not validate real R2/CDN delivery, upload processing or live
provider/account behavior. Hosted Preview identity and real-account QA remain
pending, as does the separate frontend publication approval. No site/API was
published, and no application source changed in this verification follow-up.
