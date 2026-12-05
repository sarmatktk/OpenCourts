# Shared-time schedules: revised version 1 API contract

December 5, 2026. Rolling 26-week scope. API implementation is deployed to
Production in Worker version `8c8a44e6-f1b8-4f37-98d0-4a34355d4989` from commit
`d3c2cbc`; migrations 0045–0048 are applied. The owner confirmed authenticated
Preview testing before release. Post-deployment logged-out checks confirm the
capabilities endpoint still requires authentication. API contract and route
details remain below; the full rollout and recovery record is in the handover.
This replaces the unshipped 52-week proposal.
See the [specification](RECURRING_SCHEDULE_SPEC.md),
[worklist](RECURRING_SCHEDULE_WORKLIST.md) and [handover](RECURRING_SCHEDULE_HANDOVER.md).

## Local HTTP checkpoint (current)

`game-schedule-http.ts` implements the specified create preview/confirm and
extension preview/apply on localhost **only**, requiring
`RECURRING_SCHEDULE_LOCAL_TEST=true` plus local request and configured origins.
No Worker config enables it. Capabilities are authenticated/private/no-store
and always disabled, including during local tests. No client should discover or
offer these incomplete flows yet. Later paragraphs describing reserved/unimplemented
routes are the original planned hosted contract; this checkpoint supersedes their
status for local testing only.

Create preview uses `?afterOrdinal=0`; later pages carry the same `planHash` in
the body. Extension preview accepts numeric `afterOrdinal` in the body (batch
position, not lifetime ordinal), also bound to `planHash` after page one. Apply
rejects a page position and writes the entire extension. Both revalidate the
window separately from the stable actor/input/defaults/date hash. Submitted date
lists and client series snapshots are never accepted. Saved defaults are loaded
from metadata and validated using the existing game validation rules/court snapshot.

Modern create preserves the existing first-game response plus nullable `series`:
`{id,version,totalOccurrences,weeks,weekdays,coverageEndLocalDate}`. A one-date
rule remains a standalone game, no header/mapping/shared-room conversion.
Extension responds `{ok,seriesId,version,added,gameIds,coverageEndLocalDate}`.
Operation records support exact request reconciliation after revision/time changes;
changed-body or changed-confirmation reuse conflicts. Access/session is checked
again before replaying private results. Legacy adoption uses its separate explicit
review/confirmation flow below.

An authenticated local create is one bounded D1 batch (548 statements at 182
dates); extension shares the occurrence writer, CASes the series and writes the
operation plus all new games/mappings/host rows in one batch. Security/rate/stale
failures force constraints rather than succeeding with zero writes. Creation
counts up to 10 root submissions per minute; extension caps 10 operations per
actor per minute. Hosted quotas/CPU/latency still require isolated Preview evidence.
Current saved organizer identity is retained when a group coowner extends; a
guarded organizer-departure transfer changes root and all linked games together.
Current legacy management cannot order new NULL-week identities safely: it
returns 409 for metadata-backed series. New cancellation has its own guarded
local endpoint below; general management/read replacement and hosted acceptance remain open.

Reviewed adoption is implemented locally as described below. No API release,
remote migration, web/native UI or notification-delivery acceptance
is implied. Current local evidence/limitations and exact overlays are in the handover.

## Local reviewed legacy adoption (step 5 complete)

`POST /api/games/:id/series/adopt/preview` and `/apply` share the same localhost
switch/auth/Origin/CSRF gates. Body: UUID `requestId`, UUID `templateGameId` from
the same series, `acknowledgeOriginalSchedule:true`, optional minute-resolution
`originalStartLocal`. Apply additionally requires the preview's `planHash`.
Unknown fields, foreign defaults and malformed rules are rejected. Client-provided
game lists, source versions, lifetime counters or authoritative series state are
not accepted. Server loads/validates all source games and current permissions.

The source must contain its complete 2–12 legacy weekly positions, one organizer,
visibility/group/time zone, future active games and unexpired period coverage.
With no explicit original rule, every non-exception row must imply the same first
local date/time when offset by its saved week. No evidence or inconsistent evidence
returns a review-required conflict. The organizer can explicitly supply and review
the original first date/time when dates have moved; preview labels that source
`reviewer-supplied`, rather than implying database-proven historical timestamps.
Original dates are reconstructed from that reviewed first date and server-owned
week labels, resolved for DST validity, and displayed beside current dates/statuses.
This confirmation records original identities; it does not move any saved game.

Preview includes `kind:'legacy-adoption'`, series/version, evidence source,
origin/shared time/zone/day, covered weeks/exclusive end, selected saved defaults,
all original-versus-current occurrence identities and `planHash`. Apply returns
`{ok,seriesId,version:1,adopted,coverageEndLocalDate}` and creates only header,
mappings and an `adopt` operation. Existing IDs, labels, attendance, notes,
invitations, exceptions, cancellations, chat/read/mute history stay intact.
All source rows and permissions are compared inside the same atomic D1 batch;
edits, deletions, additional rows, revoked authority or late failures abort it.
Exact replay remains available after subsequent extensions; changed input conflicts.

The unapplied 0045 candidate additionally rejects schedule/version changes to
adopted legacy rows at the database boundary. This blocks old requests authorized
before adoption. Existing handlers also detect metadata-backed legacy identities
and return 409 until step 6 supplies revision-aware management. Step 6 must replace
the temporary database freeze with its reviewed guarded write protocol; do not
simply remove the protection. Original legacy DB labels remain unchanged; accurate
current lifetime totals/read summaries after extension are also step 6 work.

Standalone promotion is explicitly unavailable (409 with explanation) to preserve
existing chat. Incomplete, ended and expired series require a separate repair or
restart design; adoption never silently restarts, fills gaps or creates dates.
Client rendering of review/unavailable states remains part of steps 7–8.

## Structured selection overflow (website review continuation)

Cancellation and rescheduling retain HTTP 409 and existing human-readable error
text, and now additionally return `{code:'schedule_selection_too_large',limit:512}`
when the complete candidate selection exceeds the confirmation cap. This code
is specific to overflow; other revision/permission/availability conflicts must
not be classified as oversized. No partial write occurs. Clients explicitly
reload revision/date pages, choose a supported later anchor or smaller scope,
and obtain a fresh preview. Each operation requires separate confirmation;
earlier games remain unchanged and cancellation pattern consequences are shown.
The new class is API-owned; no schema or hosted capability change accompanies it.

## Local cancellation checkpoint (step 6A, gate still open)

`POST /api/games/:id/series/cancel/preview` and `/apply` accept
`{scope:'single'|'weekday'|'future',expectedVersion,requestId}`; apply also requires
`planHash`. Scope must be a string, version a safe positive integer, request ID a
UUID; unknown fields and client target lists are rejected. Both use the explicit
localhost switch, current session/Origin/CSRF and management authority. Preview
actions remain read-only regardless of route letter case or supplied planHash.

Server loads original anchor identity/current metadata, selects future scheduled
targets in original ordinal order, and binds actor/request/root/targets/skipped
counts and next pattern to the confirmation hash. A weekday scope matches original
weekday from the anchor ordinal, including moved exceptions. A future scope uses
original ordering even if an exception's actual date crosses another game.
Single cancellation leaves the pattern unchanged. Weekday removes that day;
removing the final day closes extension. Future cancellation closes it. A pattern
stop/close can be confirmed with zero eligible games; a true no-op conflicts.
Past/started/cancelled and unauthorized targets are skipped with counts/reasons.

Preview returns series/anchor/scope, expected/next revisions, `affected` with actual
ISO starts/ends, zone, game version, exception and original ordinal/day/date;
`affectedCount`, `skippedCounts`, `includesExceptions:true`, next `pattern`, and
`planHash`. Apply returns `{ok,seriesId,version,anchorId,fromOrdinal,originalWeekday,
changed,pattern}`. Replays reconcile before rejecting a newly passed date or old
revision, while rechecking current access. Changed scope/hash reuse conflicts.

Cancellation uses one D1 batch: actual-actor notification context, root CAS,
operation audit, transient session-bound management context, immutable versioned
targets, triggered game cancellations/notifications and context cleanup. Target
guards recheck current root revision, original scope, session/permissions, future
time and game version. A failed target/authority check rolls back everything.
The database freeze now protects all metadata-backed schedule/version writes and
admits matching audited cancellation targets and the guarded group archival described below. Old edit paths stay blocked.

Local limits: 10 cancellation operations per actor/minute; at most 512 eligible
candidate games in one confirmation. Read 513 to detect overflow and reject the
whole selection, never truncate or close the pattern on overflow. This does not
limit stored lifetime history. A 182-date cancellation uses 188 batch statements;
512 targets use 518. Both pass local D1 with rollback/replay checks. The oversized
recovery UX, hosted performance and general lifetime read pagination remain open.

Group archival now uses the existing owner-only group endpoint with an atomic
BEFORE trigger: close/revise all group roots, append system `group_archive` audit,
cancel actual future games under transient root/operation/group context, then
clean context. The legacy AFTER trigger remains for standalone/unadopted games.
The endpoint returns 409 if its current owner/session check updates zero rows.
This lifecycle operation does not use the schedule cancellation preview/cap.
Local 182-game workerd archival, rollback and retry pass; hosted fanout/latency
remains unaccepted. Current combined tests: 702.

Organizer departure now transfers the root and all linked modern/adopted group
games to the primary owner, advancing revisions without changing dates/status/IDs.
Internal request keys are namespaced to avoid cross-organizer UUID collisions.
Account deletion transfers non-owned group series before existing privacy cleanup;
active group owners must archive first. Archived-group deletion removes its modern
roots/games. Both deletion statements recheck session/recent-auth/ownership and
zero-row deletion returns 409. Transfer uses a validated transient context and
system `owner_transfer` audit; existing group permissions remain authoritative.
Local web/native bearer and 182-game runtime transfer/deletion rollback checks pass.
Rescheduling, accurate lifetime summaries/old-client fallback and
reminder delivery also remain step 6 work. Capabilities stay disabled; no actual
client UI or hosted acceptance follows from these local checks.

## Local single-game rescheduling checkpoint (step 6D1)

Localhost-only POST `/:gameId/series/reschedule/preview` and `/apply` accept
`{scope:'single',startLocal,expectedVersion,requestId}`; apply additionally requires
`planHash`. The start uses the game's saved court zone; elapsed duration is
preserved. Extra duration/zone/list fields and weekday/future scopes reject.
Preview returns one `affected` row with old/new epoch-millisecond starts/ends,
original ordinal/weekday/date, game version and exception state; `repeatPattern`
explicitly states that the captured time/weekdays/status remain unchanged.

Strict future, inclusive 26 court-local week horizon, DST gap/overlap, no-op,
past/cancelled-target and same-series scheduled-start collision checks apply.
Apply rechecks versions and authority in an atomic seven-statement notification
batch, stores an immutable target/audit, marks an exception and advances revisions.
Ten reschedules per actor/minute; retry reconciles the same stored result with
current access checks. Actual-actor notices retain existing recipient deduplication
and self suppression. No physical delivery is claimed.

An extension preview rejects dates occupied by a moved exception; a database
INSERT guard also rejects collision races without partial extension writes.
Bulk behavior is specified below. Capabilities stay disabled.

## Local weekday/future rescheduling (step 6D2)

The same preview/apply routes also accept `scope:'weekday'|'future'` and optional
boolean `preserveExceptions` (default true). Single scope remains supported.
Select original ordinals >= anchor, additionally matching original weekday for
weekday scope. Preserve non-anchor individual exceptions unless explicitly
included. The anchor must be upcoming/scheduled and always participates.

Shift each selected actual local date by the actual anchor's requested day offset
and use the requested clock time, retaining elapsed duration. Validate every new
start against future/26-week/DST constraints. Skip counts include cancelled,
past/started, preserved exceptions, unchanged starts and not-managed candidates.
The captured repeat defaults remain unchanged and are explicit in preview.
Bulk moves reset individual exception flags to zero; preserved exceptions retain
flags and dates. Original identities and attendance/history remain intact.

At most 512 candidates, with whole-selection overflow rejection. Preview binds
scope, exception choice, complete target snapshots/new times, skip counts and
unchanged repeat defaults. Apply stages all immutable targets, validates final
occupancy/completeness, updates the set in one guarded phase and verifies completion
before context cleanup. Vacated old slots are valid; duplicate final starts and
collisions with unaffected games reject atomically. Ten reschedules across all
scopes per actor/minute. Retry rechecks current access and reconciles the same audit.

680 combined checks, both typechecks and local workerd D1 bulk rollback/retry pass,
including a 182-game move. Lifetime reads, reminders and hosted fanout/performance/
selection-limit UX remain open; capabilities stay disabled.

## Local lifetime management reads (step 6E1)

GET `/:gameId/series/schedule` is localhost-gated and requires current management
access to a mapped series anchor. Query is `filter=all|upcoming` (default all) and
optional `cursor`. Fixed page size 20; original-ordinal seek pagination returns
`nextCursor` or null. All visible retained occurrences can be traversed, including
past/cancelled games and weeks beyond 52. Current authority and rejected-viewer
rules filter both records and counts; a series URL or cursor grants no access.

Response: series ID/version/filter/asOf/pageSize, `summary`, `games`, `nextCursor`
and `compatibility:{legacyManagementAvailable:false,labels:'original-lifetime-position'}`.
Summary includes saved original court-local rule and lifetime coverage, accessible
stored/scheduled/cancelled/upcoming/past-or-started/exception counts and retained
first/last original dates. Each game includes actual ISO starts/ends/local time,
current status/version/exception/player count including guests/capacity/editability,
and `original:{ordinal,week,weekday,localDate}`. Original labels never use retained
legacy week columns. Counts span accessible retained history regardless of filter.

Cursor is a signed HS256 15-minute page position bound to actor/origin/anchor/
series/revision/filter/asOf/last ordinal. Wrong scope/tampering/expiry is 400;
changed root revision is 409 and requires a fresh first page. Session, visibility
and manager role are rechecked per page and after loading. Upcoming uses captured
asOf; attendance/editability remain current. This does not freeze all mutable
state. Unknown/duplicate query fields reject; responses are no-store/read-only.

Pre-0045 or unadopted series return 409 for this route. Old legacy reads remain
available for unadopted series; old metadata-backed management remains blocked.
General detail/feed/schedule/map DTO and old-client rendering acceptance remain
next. 702 combined tests and local workerd D1 546-row/28-page traversal pass;
capabilities remain disabled. Full-history aggregate scan cost and hosted latency
remain acceptance gates.

## Scheduling body and compatibility

Keep existing game fields and requestId. New recurring requests replace the
legacy repeatWeeks field with:

```json
{
  "startLocal": "2027-01-05T18:00",
  "timeZone": "America/New_York",
  "durationMinutes": 120,
  "schedule": {"version": 1, "frequency": "weekly", "weeks": 26, "weekdays": [2, 3]}
}
```

This is the scheduling slice, not a complete authorized create request. The route
also validates title, court selection, visibility/group, format/capacity, policy,
notes, acknowledgements, session, Origin/CSRF and permissions. Never accept a
client-generated date list or client-supplied authoritative series state.

Version/frequency are strict. Weeks: integer 1–26. Weekdays: 1–7 distinct ISO
integers (Monday=1, Sunday=7); reject duplicates and normalize valid order. Reject
unknown nested fields, null/malformed schedules and mixed schedule/repeatWeeks.
Named IANA zones only for new rules; shared duration retains existing limits.
JSON input limits remain 8,192 bytes, using the existing readJson boundary.

Legacy omission/null repeatWeeks still defaults to one game; legacy integers
1–12 retain their existing per-date 180-day checks. No current HTTP create route
has been changed to accept schedule, and old records are never trimmed by this
revision. New-series legacy week labels remain null, with accurate additive
occurrence metadata. Native/old-client decoding and legacy-series adoption into
extension metadata remain later tests, not established by these helpers.

## Rolling window and pure plan

planGameSchedule(body, capturedServerNow) is deterministic, immutable and has no
actors, database IDs or writes. New dates must be future by instant and at or
before a civil cutoff 182 calendar days from captured now in the court zone,
preserving local seconds/milliseconds. gameScheduleWindow exposes that cutoff.
Do not replace it with 4,368 UTC hours; elapsed duration varies across DST.
Selected starts still resolve uniquely even if the cutoff itself falls in a
clock-change gap/overlap. No silent truncation or partial result.

The plan contains mode, startLocal/timeZone/durationMinutes, normalized rule,
weeks/weekdays, totalOccurrences/isSeries, horizonLocal, coverageEndLocalDate
(exclusive period end), and all occurrences (maximum 182 NEW rows). Each row has
ordinal, week, originalWeekday, startLocal and startsAt/endsAt epoch milliseconds.
New creation ordinals begin at one. A rule yielding one date remains standalone
for participation/chat; later promotion needs explicit migration/identity design.

The unbounded resolveGameLocalStart remains wrapped by the unchanged legacy
gameStart future/180-day policy. Do not use that low-level resolver as validation
for a write or bypass the new rolling-window check.

## Capability and preview (specified HTTP integration)

Reserved GET /api/games/scheduling-capabilities must use existing feature/session
gates and private/no-store responses. gameSchedulingCapabilities() defaults to:

```json
{
  "version": 1,
  "weekly": {
    "enabled": false, "scheduleVersions": [], "maxWeeks": 26,
    "maxOccurrences": 182, "weekdayNumbering": "iso-8601",
    "horizon": "rolling-court-local-weeks"
  },
  "extension": {"enabled": false},
  "weekdayStop": {"enabled": false},
  "preview": {"enabled": false, "pageSize": 20}
}
```

Only a fully ready integration may explicitly request true: all enabled flags
become true and supported versions becomes [1]. No caller/route does so yet.
Clients require a fresh valid version-1 response with matching horizon/numbering,
26/182 supported bounds, page size 20 and enabled flags for the offered action.
Absent/malformed/disabled/404/unreachable capability means unavailable repeats;
retain the draft, never silently downgrade to old repeats or one game. Current
legacy standalone creation may continue using its existing route.

Reserved POST /api/games/schedule-preview?afterOrdinal=0 accepts the full game
body/requestId, verifies it without writes, and adds an actor/game-bound planHash
to the pure gameSchedulePreviewPage result. The projection contains first/last,
count/rule/window/coverage, at most 20 ISO-date occurrence DTOs and
nextAfterOrdinal (null when complete). The numeric helper accepts 0 through
batchCount-1; HTTP parsing must reject empty/fractional/coerced/invalid positions.
Bind every page to the same authorized normalized plan; an ordinal is not a token.

Future POST /api/games accepts the original body plus planHash, revalidates all
inputs/permissions, and saves all dates or none. Successful responses preserve
the existing first-game response and add accurate series summary metadata. These
routes, hash generation, atomic writes and deduplication are not implemented yet.

Confirmation identity must exclude transient captured-now/horizon display fields:
the cutoff advances between preview and confirm even when dates stay unchanged.
Hash normalized rules, authorized game data, stable revisions/coverage and dates;
revalidate against the fresh cutoff separately. Hashing the entire plan including
horizonLocal would incorrectly invalidate every otherwise unchanged confirmation.

## Extension contract and pure helper

Reserved POST /api/games/:id/series/extend/preview and /apply use:

```json
{"additionalWeeks": 13, "expectedVersion": 7, "requestId": "a UUID"}
```

Apply also carries planHash. Never receive weekdays, coverage, defaults, lifetime
counters or a series snapshot from the client as authoritative. Load them under
current access rules and compare the submitted revision before preview/apply.

Implemented planSeriesExtension(state, additionalWeeks, capturedNow) receives a
trusted server snapshot with seriesId, version/status, originLocalDate, saved
startTime/timeZone/durationMinutes, active weekdays, coveredWeeks,
coverageEndLocalDate and lifetime lastOrdinal. Validate period alignment and safe
integers. Begin at saved coverage, not the last non-cancelled game. Reject closed,
empty-day, invalid or expired coverage; do not invent a restart or backfill dates.

The immutable result contains expectedVersion/nextVersion, batch (a creation-
shaped local-position plan), continued lifetime occurrences, new coveredWeeks and
lastOrdinal. Its batch coverageEndLocalDate is the proposed new boundary. New
rows may have ordinals above 182 and week numbers above 26. Count/batch limit is
182, not a lifetime limit. Preview should show only additions and unchanged
existing games/players/chat, with the current rolling cutoff and active pattern.

Extension pagination uses batch positions, distinct from lifetime ordinals:
project the batch page and map rows to the corresponding continued identities.
Do not compare a lifetime ordinal to batchCount or use it as a pagination offset.
The eventual HTTP adapter must implement/test that projection; the pure helper
returns both representations so this distinction is explicit.

Hash/bind preview to actor, revision, saved defaults/pattern/coverage, original
request identity, requested weeks and resulting dates. Revalidate/atomically
advance coverage/revision and insert all new occurrences/host rows/audit. A second
extension from the same revision must conflict unless it is the same committed
request being reconciled. No version check/write is performed by the pure helper.

## Persistent weekday stop and cancellation contract

Use the management preview/apply flow with scope=single, weekday or future and
operation=cancel. The server resolves an authorized anchor's original metadata.
Single cancels one occurrence, without changing extension defaults. Weekday
cancels eligible original-weekday occurrences from that ordinal and removes that
weekday from the future pattern. Future cancellation closes extension for the
series. Stopping its final weekday also closes it. No permanent record deletion.

Implemented planSeriesWeekdayStop(state, storedAnchor) produces only the pattern
delta: seriesId, expectedVersion/nextVersion, fromOrdinal/originalWeekday, sorted
remaining weekdays and next status. It does not select affected games, check
actor permissions or cancel anything. Actual target selection, exceptions,
notifications, audit and atomic persistence are step 6 work. Do not present a
pure delta as a completed cancellation or proof of concurrency safety.

Keep history/IDs and skip past/started/already-cancelled/unauthorized dates with
reasons. Bind the cancellation preview to both targets and pattern change.
Cancel targets and save the new pattern/revision in one atomic operation, racing
against extension at the same revision. A moved Tuesday uses its original weekday,
not its current Friday date. Closed patterns cannot be restored by an extension.

## Validation, retries and later gates

GameScheduleError is an AuthError subclass with status=400, stable code, message,
and optional startLocal/timeZone/horizonLocal. Keep existing error-string JSON
and add only safe structured fields. Codes: invalid_schedule, invalid_weeks,
invalid_weekdays, invalid_start, invalid_time_zone, invalid_duration,
start_in_past, outside_schedule_window, nonexistent_local_time,
ambiguous_local_time, invalid_series_state, series_closed, weekday_not_active.
Actual route permission/version failures retain existing 401/403/404/409 behavior.
A bad server snapshot should not be exposed as arbitrary internal details.

Create/extend/cancel must preserve exact-body request IDs and reconcile previously
committed results before rejecting a retry due solely to a newly passed date or
advanced revision. Compare original normalized payload/actor/hash, while enforcing
current access before exposing private results. Store sufficient audit to reconcile
against the original request rather than rebuilding a hash from changed state.
This requires integration tests; the current helpers do not implement it.

Legacy group/standalone chat, participation, request-size/throttling, independent
workers and secrets stay within existing boundaries. Migration must preserve
stable IDs/FKs/triggers and support lifetime history, covered periods and revision
serialization. Old series lacking trustworthy original metadata require reviewed
adoption; never infer all defaults from a last individually changed game.

See the handover for revised tests/source hashes. Planning tests do not establish
D1 atomicity/concurrency/limits, client decoding/UI, hosted/device acceptance or
notification delivery. No new endpoint/capability is available until those gates
are implemented and verified in the required order.

## General read compatibility checkpoint (6E2, local only)

Metadata-backed detail/feed/discovery/map responses supply original `seriesWeek` and lifetime `seriesWeeks`, retaining old stored columns. Additive `schedule` includes version/root revision, immutable original position/date, coverage and exception with `management: new-flow-required`. No metadata tables means the old projection. Discovery default is 184 elapsed days with metadata schema, otherwise 181; explicit date filters are unchanged. Waitlisted personal schedules now return 50 rows and a chronological continuation cursor rather than silently truncating at 100. Map batches must fit 99 IDs plus actor. See the latest handover for 705 passing checks and remaining client/hosted acceptance; capabilities stay disabled.
