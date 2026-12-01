# Backend performance investigation — December 1, 2026

**Later implementation checkpoint:** the owner authorized fixes after this
investigation. All four local steps and their measured cost/compatibility limits
are recorded in [the implementation handoff](IOS_BACKEND_PERFORMANCE_IMPLEMENTATION.md).
The baseline/proposal record below describes the state at investigation time;
the later Production API release is recorded in the implementation handoff and
current deployment architecture.

## Scope and result

Owner requested investigation and a handoff before backend implementation. This
continuation changes documentation and adds a reproducible local research test.
It does not change native/API implementation, contact real providers/accounts,
deploy, or migrate a remote database. Deployment architecture/workflow remain
the authority for any later release. Production is explicitly unauthorized.

The strongest newly reproduced opportunity is unnecessary waitlist maintenance
inside Inbox reads. The map has a separate, source-confirmed request fan-out.
Moderation remains a possible long-tail delay; real provider timings are unknown.
These opportunities affect particular screens, not every operation in the app.

| Priority | Candidate | Evidence | Expected benefit; confidence boundary |
| --- | --- | --- | --- |
| 1 | Bound waitlist maintenance to necessary work | Actual production helpers in local SQLite: empty Inbox performs 314 statements with 100 unrelated group waitlists, including 300 no-op writes | Less DB work for Inbox and APNs badges; no live latency measured |
| 2 | Map-ready My Games projection | Schedule lacks coordinates; native loader fetches every game's detail with concurrency two | Remove N detail requests while preserving pages/access; no candidate implementation benchmark yet |
| 3 | Dedicated lightweight badge/unread projection | Inbox assembles ten categories and APNs reuses the same full list | Less projection/payload work; must retain exact visible newest-100 semantics |
| 4 | Moderation diagnostics and bounded failure handling | Sequential providers each use a 5,500 ms timeout; local budget-count reproduction | Potential lower tail latency during provider trouble; no evidence to change healthy-path policy yet |

## Reproducible evidence

From the monorepo parent, run:

```sh
npm test -- ios-app/PerformanceTests/BackendPerformanceInvestigation.test.ts
```

Three tests pass. The harness applies checked-in migrations only to `:memory:`
SQLite, seeds synthetic players/group/games, and calls actual production helpers.
Every fetch in the moderation test is replaced; Workers AI is an inert local fake.
No server, credential adapter or real key is needed. JSON summaries are written
to `/private/tmp/opencourts-backend-investigation.json` and
`/private/tmp/opencourts-moderation-investigation.json`. Rerun to recreate them;
temporary artifacts are not durable handoff dependencies.

| Group games waitlisted by another player | Actor waitlist entries | Returned Inbox items | Inbox SQL executions | No-op write executions | Own waitlisted-list SQL executions |
| --- | --- | --- | --- | --- | --- |
| 0 | 0 | 0 | 14 | 0 | 2 |
| 10 | 0 | 0 | 44 | 30 | 2 |
| 100 | 0 | 0 | 314 | 300 | 2 |

Games are future scheduled private-group doubles, full with one participant and
three guests; all three synthetic players are active group members. There are
no notification rows. These are executed SQL statement counts, not D1 billed
rows, network round trips, remote limits or measured milliseconds. Do not infer
a percentage speedup from them. Schema readiness probes are included in totals.

Local `EXPLAIN QUERY PLAN` for the current waitlist selector uses
`group_memberships_player`, `games_group_start_idx`, the game_waitlist primary
key index, and a temporary B-tree for DISTINCT. This is **not evidence of a
missing index**. It supports reducing unnecessary selected work before adding
indexes. No production distributions/statistics or D1 plans were inspected.

## 1. Waitlist maintenance: first implementation candidate

Sources: `../functions/lib/game-waitlist.ts` (`waitlistNotifications`,
`refreshWaitlist`, `waitlistState`, `myWaitlistedGames`) and
`../functions/lib/game-participation.ts` (GET participation).

`waitlistNotifications` selects up to 100 distinct games from waitlists in the
actor's active groups. Its selector does not constrain `w.player_id` to the
actor, nor restrict selected games to future scheduled games. For every selected
game it serially deletes invalid entries, expires offers, and attempts promotion.
Even a full, unchanged game executes three writes. Final notification projection
then returns only the actor's eligible, unexpired offers. That final SELECT has
no LIMIT; maintenance's LIMIT 100 does not cap the final projection.

An available game with one waiting player executed four writes: delete 0,
expire 0, promote 1, stopping promotion probe 0. Promotion loops at most 128
times and atomically counts participants, guests and live offers. Those guards
are essential to capacity correctness.

Source review also found two refresh cycles in a group participation GET:
`refreshWaitlist` runs before reading space, and `waitlistState` refreshes again.
For an unchanged full game that implies six maintenance writes; the complete
HTTP route count was not measured by this harness. The first refresh currently
precedes available-place calculation, so simply deleting it or moving it later
could return inconsistent availability. Concurrent changes between reads must
also be considered before removing the second refresh.

Proposed design to review:

1. Separate maintenance ownership from response projection. Establish whether
   actor-scoped maintenance is sufficient or group-wide refresh currently acts as
   an intentional scheduler. A narrower selector is promising but not proven
   behavior-equivalent: refreshing an actor's game must still fairly promote
   earlier eligible players and expire reservations before computing offers.
2. Arrange participation's availability and waitlist projection around one
   deliberately placed refresh, with explicit consistency semantics. Keep
   atomic mutation eligibility/capacity checks as the final authority.
3. If maintenance moves to mutation/scheduled work, document expiry freshness,
   missed-job recovery and notification delivery before changing the read path.
   Do not cache away maintenance or blindly parallelize D1 writes.

Required validation: zero/one/100 actor entries; unrelated waitlists; more than
100 candidate games; stable selection; expired offers; empty/full/freed capacity;
guests; rejected/removed/blocked players; removed membership; deleted groups;
cancelled/past games; two concurrent accept/promote requests; expiry at boundary;
queue fairness; APNs badge/alert behavior. Compare resulting offers and visibility,
not just statement counts. A selector/refactor may need no migration; any proposed
new index or scheduler needs separate architecture and migration review.

## 2. My Games map: remove detail-request fan-out

Sources: `../functions/lib/my-games.ts`, `../functions/lib/games.ts`
(`projection`, `gameDto`, `getGame`), `ios-app/NativeGamesMap.swift`
(`NativeGamesMapLoader.schedule`). The schedule returns 50 rows/page and a
keyset cursor, but no court coordinates. The native loader traverses pages and
fetches each game's detail with at most two concurrent detail requests.

For N distinct games across P schedule pages, the current contract needs P+N
requests. At 100 games on two full pages this is 102 requests. A complete
map-ready projection could reduce that to the same two page requests, provided
the additive response contains every field the native map needs. This is request
arithmetic from source, not a measured 100-game navigation result. Previous native
fixture evidence (six games/two pages) is recorded in the existing findings;
concurrency two already improved that fixture, so do not compare to serial code.

Review an opt-in map projection or separate versioned endpoint that reuses
authoritative access/category/DTO logic. Preserve older clients, exact scopes,
ordering, cursors, cancelled/past/request sections, unlisted/group access,
rejection/reinvitation and fresh detail authorization when opening a game. The
waitlisted schedule is a separate maintenance-bearing path (100-row cap and no
cursor), not interchangeable with ordinary schedule pagination. Decide explicitly
between a compact map DTO/native decoder and full game DTO projection; adding
coordinates alone may not satisfy the existing CommunityGame decoder.

Before implementation, enumerate decoder-required fields and build response
equivalence fixtures for public/unlisted/group and all schedule categories.
Measure 0/1/50/51/100 games, repeated IDs, access revocation, malformed cursors,
bytes, SQL executions/rows, and map-ready time. Avoid a new cache of private data.

## 3. Inbox / unread: preserve badge semantics

Sources: `../functions/lib/notification-inbox.ts`,
`../functions/lib/apns-delivery.ts`, category helpers, `NativeNotifications.swift`.
Ten category projections run sequentially, then concatenate/sort and retain the
newest 100. APNs calls this same full Inbox to calculate its badge per delivery.
Native unread excludes archived entries and requires a null readAt.

A dedicated badge projection can omit names, titles and other display fields,
but must select the same accessible newest-100 set **before** counting unread.
Counting all unread history or counting unread first changes the current badge.
Retain archive rules, membership/block/sharing checks, stale request handling,
reminder validity, ID tie ordering and read semantics. Do not suppress alerts
because badge calculation fails. Resolve waitlist read-side writes first; merely
overlapping the ten current helpers is not a safe generic optimization.

Build a mixed-category oracle against current Inbox results, including ties,
101+ notifications, archived unread invitations, revoked access and expired
offers. Measure projected rows/bytes and APNs queries per delivery. No evidence
yet supports a new index, materialized unread counter or blanket schema cache.

## 4. Moderation: measure providers before tuning

Sources: `../functions/lib/content-moderation.ts`, `../functions/lib/game-chat.ts`.
Actual moderation helper with fake providers executed four reservation writes on
primary success: actor minute/day plus provider day/minute. Primary unavailable
then fallback success executes seven, as does both unavailable: fallback adds
day/minute and neuron-budget reservations. Tests verify one primary call and zero
or one fallback call, and that both unavailable rejects with 503. They do not
measure provider/network latency, content classification or cancellation timing.

Primary fetch uses `AbortSignal.timeout(5500)`; fallback's `AI.run` is raced
against another 5,500 ms timer. They are sequential. Both consuming their full
budgets can add roughly 11 seconds plus database/other overhead. This is a
configured timeout envelope, not observed normal latency or a strict route-wide
deadline. Fallback's Promise race does not cancel underlying provider work.

First add/review sanitized phase timing and aggregate failure categories for
schema/access, quota reservations, primary, fallback, persistence and response.
Do not log text, tokens or keys. Compare provider p50/p95/p99, fallback frequency,
timeouts and quota exhaustion on an explicitly authorized isolated environment.
Only then consider a shorter primary budget or bounded unhealthy-provider
backoff. Keep moderation fail-closed, budget enforcement and retry idempotency.
Speculative parallel provider calls increase cost and complicate safety; they
are not recommended on this evidence. No local-regex approval shortcut.

Existing send deduplication precedes moderation for an already saved matching
client ID/body, so that retry already avoids another moderation call. Preserve
this ordering, current authorization and explicit uncertain-send handling.

## Next agent

## December 1, 2026 implementation and Preview checkpoint

The documented local backend performance candidate is implemented and deployed
to the isolated Preview API Worker (`c7e76fd8-af63-4f8e-82d3-46bfff80193e`;
rollback `561597dc-5d1b-424b-96ad-b9ee02f1c7c0`). Current local verification:
`npm run typecheck:api` passed; the focused seven-file backend suite passed
282/282; Preview D1 reports no pending migrations. The deployment is isolated
from the dirty mixed worktree. See `../docs/FRONTEND_BACKEND_SEPARATION_LOG.md`
and `../docs/WEB_BACKEND_PERFORMANCE_COMPATIBILITY.md` for exact deployment
and route-check evidence.

Remaining before considering a Production API release: validate authenticated
waitlist expiry/offers/capacity/concurrency; notification count/read/archive
semantics; additive map responses against actual Preview rows; chat retries and
moderation errors/provider behavior; old website and installed-app defaults;
and live APNs/provider behavior where test accounts and delivery setup permit.
Local synthetic runs do not prove D1 races, delivery or provider latency. Use
confirmed Preview QA accounts/recipients only. Production API release and any
database operation require their own explicit authorization. Physical Release
measurements and the separately documented accessibility/device acceptance
also remain open for the native app.

## December 1, 2026 Production API release update

The former Preview checkpoint above was superseded after the owner confirmed
the Preview flows and authorized the separate Production API release. Production
now runs API commit `38c0eef` as Worker version
`ca83b2f3-02a1-407c-a382-bf9894984683`; rollback to
`ee2870d7-5dc6-4a0e-bef0-3dad29b6cfa3` while keeping the route attached if
needed. `npm run typecheck:api` passed and the focused seven-file suite passed
282/282. Production D1 had no pending migrations; none was applied. Read-only
post-release checks confirmed `/api/auth/me` and public `/api/courts` return
200, while signed-out protected Players and Inbox routes return 401. No
authenticated Production actions, live D1 concurrency, provider/APNs delivery
or device behavior were tested in this release check. Website assets were
released separately; no native app/store release occurred.
