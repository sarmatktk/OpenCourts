## Current release status — December 1, 2026

This handoff records the local implementation evidence below; its original
“no deployment” statements describe the state when those checks were run. The
reviewed Worker candidate was subsequently deployed to Production as version
`ca83b2f3-02a1-407c-a382-bf9894984683`, source `38c0eef` on
`release/performance-api-20261201`. No D1 migration, secret, binding, route,
Pages asset, APNs/reminder Worker, or native binary was part of that API release.
The rollback target is Worker version `ee2870d7-5dc6-4a0e-bef0-3dad29b6cfa3`;
keep the API route attached for a code rollback. Production live D1/provider/APNs
and old-client acceptance remains limited to the separately recorded smoke checks.

# Backend performance implementation — December 1, 2026

## Current status and boundaries

Subsequent website check: [compatibility report](../docs/WEB_BACKEND_PERFORMANCE_COMPATIBILITY.md).
Current frontend and recorded Production source c421441 each passed five local
handler-backed browser checks. Combined API/web checks now pass 279 tests; fixing
the legacy games fixture's migration list resolves its old 56 failures (58/58
games tests pass). This supersedes that specific historical limitation below.
No website application source change or remote release was required. Other
browser test limitations and remaining live acceptance are recorded in the report.

Owner authorized fixing the four investigated areas one by one, emphasizing speed
and lower cost. All four implementation steps were complete at the original local
checkpoint; no deployment, remote migration, real provider experiment, store
upload, commit or push had occurred at that time. API, APNs sender and native
releases remain separate. There is no schema migration, new index, scheduled job
or new binding. Existing dirty/staged work was preserved during implementation.

The [investigation](IOS_BACKEND_PERFORMANCE_INVESTIGATION.md) retains the original
baseline and design constraints. This document supersedes its proposal-only status.

| Step | Implemented change | Measured local evidence |
| --- | --- | --- |
| 1: waitlists | Inbox refreshes only the recipient's waiting/offered future-game queues; participation refreshes once before offer state/availability | Empty Inbox with 100 unrelated group waitlists: 314 → 14 SQL executions; 300 → 0 no-op maintenance writes |
| 2: map | Additive `games/mine?include=map` supplies `mapGames`; native loader consumes it and retains legacy fallback | 100 games: two map page responses, four domain SQL executions; native projected-page test makes zero detail requests |
| 3: badge | Compact projection reuses all ten category queries; APNs uses compact count | Mixed 100-item result: 34,143 → 8,498 JSON bytes, same visible IDs/read/archive values and unread count; same 14 domain SQL executions |
| 4: moderation | Coalesce only identical concurrent classification; optional sanitized provider timing | Two concurrent identical attempts: primary calls 2 → 1, reservation writes 8 → 6; with fallback, each provider 2 → 1 and writes 14 → 9 |

Counts/bytes are synthetic local evidence, not remote D1 billed rows or device
milliseconds. The map's four executions are the domain helper's two queries/page;
HTTP authentication/activity work is additional. Baseline request arithmetic was
two schedule pages plus 100 details (102); the new contract permits two requests.
Production now runs the reviewed Worker candidate above; local synthetic counts
remain evidence of code-path work, not live D1 billed-row or user-latency results.

## Step 1: waitlist maintenance

Changed `functions/lib/game-waitlist.ts` and participation GET. The selector now
uses actor ID, waiting/offered state, active membership, scheduled future game and
stable start/id ordering, capped at 100 candidate games. Each selected queue still
processes every player in original priority order. Atomic eligibility, expiry,
capacity/guest/live-offer guards and final acceptance triggers are unchanged.

Existing Web Push/APNs background drains independently advance other waitlists
with their rotating cursors. An unrelated Inbox view no longer advances somebody
else's queue. Removed/archived/past entries may await those existing maintenance
paths or an authorized game operation for cleanup; final visibility still excludes
invalid offers. Do not rely on unrelated recipients opening Inbox as a scheduler.

Participation calls `waitlistState` once (which refreshes), before availability and
other reads. This removes the second refresh; it does not promise a transaction
snapshot across all reads. Final mutation guards still resolve concurrent changes.
The 100-own-game maintenance cap remains; unusually large actor queues require
background progress. No wider pagination/scheduler contract was introduced.

Regression coverage includes 100 unrelated queues plus an actor queue, earlier
player priority, freed capacity, invalid offers, reserved-place guards and the
actual participation route. True multi-Worker/D1 concurrency remains Preview QA.

## Step 2: map contract and compatibility

Shared game projection/DTO moved unchanged to `functions/lib/game-projection.ts`.
`schedule-map.ts` fetches one bounded set of details for each selected schedule
page and freshly checks visibility, membership, active host/actor and rejection/
reinvitation. A missing/revoked detail fails the entire load as the previous native
detail path did. Schedule scope, order and cursors remain authoritative. Map DTOs
omit notes and organizer private IDs; opening a game still requests fresh detail.

Both ordinary and waitlisted schedules support `include=map`; the latter retains
its maintenance and 100-row/no-cursor contract. Waitlisted `isOrganizer` is now a
JSON boolean `false`, matching the native decoder and ordinary schedule response
(previous SQL integer 0 could fail native decoding).

`NativeSchedulePage.mapGames` is optional. Native requests the additive projection,
checks exact page ID coverage/duplicates, restores schedule order and uses no
detail calls when present. Absence means an older server: use the existing two-
concurrent-details fallback. A malformed projection is an error, not a silent
extra request chain. Session pinning, cancellation and cursor guards remain.
Backend and native can ship independently; old clients retain the default shape.

Tests cover 100-game pagination, empty categories, all schedule views, invalid
cursors, waitlisted metadata, DTO equivalence for public/own-unlisted games,
reinvitation and revoked access. Swift tests cover projected ordering/deduplication,
malformed projection and all existing fallback/lifetime cases.

## Step 3: smaller badge projection

`notification-projection.ts` wraps each category's existing SELECT with a compact
outer projection (`id`, `kind`, `createdAt`, `readAt`, plus invitation status where
needed). Inner joins, filters, per-category limits, tie ordering and final merged
newest-100 selection are retained. SQLite may omit unused display expressions;
the proven saving is returned fields/bytes, not a measured reduction in billed
rows or SQL executions. No generic parallelization of write-bearing helpers.

`notificationBadgeCount` counts after the same merge and excludes archived items.
APNs uses it; badge failure still does not suppress an authorized alert. API callers
may request `projection=badge`; default Inbox remains complete. The app continues
to share its full Inbox/badge read, preserving the existing one-request coalescing.
Switching native badge reads independently could duplicate database queries when
Inbox opens during a badge refresh, so that was deliberately not adopted.

The APNs sender bundles these shared helpers independently of the API Worker.
An API deployment alone does not activate the sender's compact badge calculation;
that sender needs its own reviewed, authorized release and delivery checks. No
sender/scheduler configuration, credential or cron setting was changed here.

Tests compare mixed categories with timestamp ties, 220+ source rows, archived
unread invitations, top-100 truncation and membership removal. Existing chat,
discussion and push suites exercise the other authorization/delivery paths.

## Step 4: moderation cost and instrumentation

Every attempt still reserves actor minute/day quotas and runs the local rejection
check. Identical concurrent text for the same actor, DB and environment shares
only the in-progress provider chain and its provider-budget reservations. Different
content/actor/environment/configuration does not share work. A matching saved
client ID/body already bypasses repeat moderation at the existing route level;
that idempotency and final authorized write behavior are unchanged.

Keys are SHA-256 digests; no submitted text/credential is logged or persisted as
a cache key. Flights are removed on success/rejection/failure, with at most 32
tracked flights per DB/environment. At capacity requests classify independently;
there is no new queue or rejection. Configuration is captured, and credential/
AI-binding changes cannot inherit an old flight. Each consumer still gets a
verdict; no completed verdict cache, auto resend or shared write is introduced.
Unique sends incur a small hash/bookkeeping cost; savings apply to overlapping
identical attempts within the same isolate, not normal distinct messages or
separate Workers. No distributed cache or extra D1 write was added.

Optional `CONTENT_MODERATION_TIMING_ENABLED=true` logs provider, safe/unsafe/error
outcome and durationMs only. Default is off with no timing log or persistent metric
write. Enabling it remotely requires separately authorized configuration work.
Provider models, sequential fallback, quotas, fail-closed behavior and 5,500 ms
timeouts remain. Roughly 11 seconds of sequential timeout budget can still occur;
provider latency needs real evidence before tuning or paying for parallel calls.

Tests cover primary/fallback/shared rejection/shared unavailability; later attempts
classify again; actor limits still reject excess attempts; actors/content/envs and
rotated credentials/bindings remain isolated; diagnostics contain no sensitive data.

## Verification and next-agent acceptance

| Check | Result |
| --- | --- |
| Research/regression harness plus chat, discussions, push and moderation | 215 tests passed across five files; `/private/tmp/opencourts-final-backend-performance.log` |
| Native account/map/chat/discussion harness | 81 tests passed; `/private/tmp/opencourts-step4-native.log` |
| API typecheck | Passed; `/private/tmp/opencourts-final-api-typecheck.log` |
| Normal Xcode build | Passed, 6.313 seconds, zero errors; `BuildProject-Log-20261201-080959.txt` |
| Scope whitespace check | Passed |

Run backend tests from monorepo root:

```sh
npm test -- ios-app/PerformanceTests/BackendPerformanceInvestigation.test.ts tests/game-chat.test.ts tests/group-discussions.test.ts tests/push.test.ts tests/moderation.test.ts
npm run typecheck:api
```

Run native harness from ios-app: `zsh PerformanceTests/run-account.sh`; use Xcode
BuildProject for the normal app. NativeAccount retains its restored SHA-256
`f205bcbc069265a75249e269bc705caa90b3379910828aaa2dc53e3ab15ba644`.
No credential adapter, UI fixture server or simulator preference change was used.

Historical suite limitations before the website check: `tests/games.test.ts` reported 56 failures/2 passes
with both candidate and original HEAD API modules loaded through a temporary
Vitest loader. Its fixture's migration list omits 0043 while current session reads
write `players.last_active_at`; do not report that old suite as passing. Historical
baseline: `/private/tmp/opencourts-games-baseline.log`. The broader invitation run
had 38 passes and one timeout in signed-in player discovery; the timed-out path is
outside this change. It was not masked by increasing its timeout. Together these
mean this is not a full-repository green claim.

Remaining: separately authorized isolated Preview API validation; installed native
map UI against both additive and legacy contracts; real D1 race/expiry and APNs
badge/delivery checks; provider timings before deadline tuning; physical Release
latency/CPU/memory/energy and the earlier accessibility/live-account acceptance.
Review API/APNs/native diffs as separate release units. No Production action is approved.

## December 1, 2026 current-candidate revalidation

From the monorepo root, `npm run typecheck:api` passed and the focused command
`npm test -- tests/games.test.ts tests/games-map-data.test.ts
ios-app/PerformanceTests/BackendPerformanceInvestigation.test.ts
tests/game-chat.test.ts tests/group-discussions.test.ts tests/push.test.ts
tests/moderation.test.ts` passed **279 tests across seven files** (1.98 seconds
reported by Vitest). The Preview frontend artifact also built successfully;
Vite emitted the existing large-chunk advisory. These local checks execute no
remote Worker/D1/provider and authorize no release. Actual Preview Worker
validation, old-client behavior against that Worker, live race/provider/APNs
behavior and separate Production authorization remain required.

## December 1, 2026 Preview API update

The API candidate has now been deployed to Preview Worker version
`c7e76fd8-af63-4f8e-82d3-46bfff80193e`, with rollback target
`561597dc-5d1b-424b-96ad-b9ee02f1c7c0`. It was isolated in a temporary detached
worktree; the mixed source worktree remains uncommitted and unchanged by the
deployment. Revalidation passed `npm run typecheck:api` and the focused seven
backend files at **282/282**. Preview D1 reported no pending migrations.
Read-only hosted `/api/auth/me` and public `/api/courts` checks returned HTTP 200.

This is a Preview deployment checkpoint, not complete acceptance. Authenticated
waitlist races/expiry/capacity, notification badge and archive semantics, map
projection values on real Preview rows, moderation/retry/provider behavior,
APNs delivery, and existing installed-client behavior still need the Preview
scenarios documented in `WEB_BACKEND_PERFORMANCE_COMPATIBILITY.md`. No
Production API or database operation occurred; Production API authorization is
still required separately after those checks.

## December 1, 2026 Production API release

This Preview-only checkpoint was superseded by the owner-authorized Production
release. The 15-file Worker candidate is committed as `38c0eef` on
`release/performance-api-20261201`; the active Production Worker version is
`ca83b2f3-02a1-407c-a382-bf9894984683`. The preceding known-good version and
rollback target is `ee2870d7-5dc6-4a0e-bef0-3dad29b6cfa3`. Production D1 had no
pending migrations; none was applied. Post-release signed-out auth and public
courts checks returned HTTP 200, while protected Players and Inbox routes
returned the expected HTTP 401. Existing routes, bindings and secrets were
preserved. Authenticated live writes, multi-Worker races, APNs/provider delivery
and device acceptance were not established by these smoke checks.
