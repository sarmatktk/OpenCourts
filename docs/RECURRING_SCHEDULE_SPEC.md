# Shared-time weekly schedules: revised implementation specification

December 4, 2026. Current scope: rolling 26-week forward window, same-series
extensions and persistent weekday stops. Supersedes the initial 52-week design.
See the [scope update](RECURRING_SCHEDULE_SCOPE_UPDATE.md),
[worklist](RECURRING_SCHEDULE_WORKLIST.md) and [handover](RECURRING_SCHEDULE_HANDOVER.md).
Implementation/results for this revision are recorded separately in the
[handover](RECURRING_SCHEDULE_HANDOVER.md). Production deployment completed
December 5, 2026; see the release checkpoint there.

## Creation and rolling horizon

1. Repeat weekly accepts integer weeks 1–26 and 1–7 distinct ISO weekdays
   (Monday=1, Sunday=7). Reject duplicates, strings and unknown rule fields.
   Normalize valid weekday order for hashing. Preserve One game and legacy APIs.
2. Weeks are seven local calendar days beginning on the inclusive selected lower
   bound, not partial Monday–Sunday calendar weeks. Generate selected days in
   [lowerBound, lowerBound + 7 * weeks days). Count is weeks * selectedDayCount;
   at most 182 NEW dates per operation. Never silently truncate or skip a date.
3. Capture server now once per preview/confirmation. Convert it to the court's
   local civil date/time including seconds/milliseconds. Add 182 calendar days
   to that civil value, preserving wall-clock time: this is the inclusive cutoff.
   Compare each selected local start against that cutoff. This is not a fixed
   4,368-hour UTC duration; DST can change the elapsed difference by an hour.
4. The cutoff is a civil comparison boundary, not a game to resolve. If its wall
   time happens to be skipped/ambiguous during DST, it still bounds civil starts;
   every actual selected game must independently resolve to exactly one instant.
5. Every selected start must be strictly future by instant and no later than the
   civil cutoff. An input beginning later may need fewer weeks. Return the cutoff
   and an actionable error; do not shorten the requested schedule automatically.
   A start exactly at the cutoff minute is allowed. One minute later is rejected.
6. The lower-bound date cannot precede today's court-local date. If it is not a
   selected weekday, the first game is the next selected day in its first period.
   A selected time earlier today is an error; do not skip it to keep creating.
7. All selected dates initially share court, title, zone, local time, elapsed
   duration, format/capacity and policy. Preserve existing duration/capacity
   constraints and independent participation. Original order, week and weekday
   identity remain stable after individual edits.
8. Resolve each selected wall time in the court's named IANA zone. Reject the
   whole plan on any DST gap/overlap, naming the affected date/time and zone.
   Do not resolve an unselected lower-bound day as if it were a game.
9. Legacy requests without schedule keep repeatWeeks 1–12 and all starts within
   180 days, preserving existing clients. New weekly creation/edit/extension uses
   the rolling 26-week policy. Existing records are not retroactively trimmed.
10. A repeating choice producing one date has standalone participation/chat
    semantics. Saving it must not fabricate a shared-series chat. Any later
    promotion to an extendable series requires an explicit compatible identity
    design during migration; do not assume it is already possible.

## Dated examples

Unless stated otherwise, captured now is Jan 5, 2027 at midnight in the court
zone. Horizon: July 6, 2027 at midnight in that same zone.

| Lower bound | Selected days | Weeks | Result |
| --- | --- | --- | --- |
| Jan 5, 2027, 6 PM | Tue, Wed | 26 | 52 games, Jan 5 through June 30 |
| Jan 5, 2027, 6 PM | Every day | 26 | 182 games, Jan 5 through July 5 |
| Jan 19, 2027, 6 PM | Tue, Wed | 26 | Reject; final dates exceed the horizon |
| Jan 19, 2027, 6 PM | Tue, Wed | 24 | 48 games, Jan 19 through June 30 |
| Jan 7, 2027, 6 PM | Tue, Wed | 1 | Jan 12 and Jan 13, not Jan 7 |
| July 6, 2027, midnight | Tue | 1 | One game exactly at cutoff; allowed |
| July 6, 2027, 00:01 | Tue | 1 | Reject; after cutoff |

For New York, captured Jan 5 at noon gives a July 6 noon civil cutoff. It is
4,367 elapsed hours later because of spring DST. For captured July 1 noon,
December 30 noon is 4,369 elapsed hours later because of fall DST. Both are
exactly 26 local calendar weeks. Test both; do not infer the cutoff from UTC hours.

## Extension semantics

- Extend a currently active series explicitly, preserving its identity and all
  existing game IDs, attendance, invitations, guests, queues and conversations.
- Use a server-loaded series snapshot: revision, active weekdays, saved shared
  time/duration/zone, original local date, covered week count, covered-through
  exclusive local date and lifetime last ordinal. Do not accept this state from
  a client as authoritative.
- An extension requests 1–26 additional whole periods, beginning exactly at the
  saved covered-through date. Preserve the original week alignment. Recompute
  all new dates under the current rolling cutoff; reject if any date fails.
- Covered-through means the end of ALL previously covered periods, including
  cancelled/skipped days. Never derive it from the last currently active game.
  This prevents extension from recreating a cancelled last occurrence.
- Review shows added count/dates, horizon, pattern and unchanged existing games.
  Show “You can extend this series later” and a no-room explanation when needed.
- New ordinals continue after the lifetime last ordinal, and week numbers continue
  after covered weeks. Lifetime values can exceed 182/26; only new batches are
  capped. Preserve cancelled/history ordinals; never reuse them.
- A covered period already in the past is not silently advanced or backfilled.
  Reject extension with instructions to review a new starting period. Restart/
  gap recovery remains outside the first release; the UI must state this limit.
- Explicitly closed or zero-active-weekday series cannot extend. The absence of
  participants does not imply closure. No automatic extension or weekday restore.

## Cancellation and management

- One game only creates a cancellation/reschedule exception. It does not stop its
  weekday or change future extension defaults.
- This and following original-weekday games targets future eligible occurrences
  with original ordinal >= anchor and matching original weekday. A Tuesday moved
  to Friday still belongs to Tuesday; preview shows actual dates plus origin.
- Cancelling that weekday ALSO removes it from the active repeat pattern used by
  extensions. Persist the pattern change and cancellations atomically at the
  same series revision. Review explicitly says future extensions exclude it.
- Cancelling this and all following games closes the series to future extension.
  If stopping the last active weekday leaves none, close it as well. Do not
  infer remaining weekdays from which active game rows happen to remain.
- Past/started/already-cancelled and unauthorized dates are skipped with reasons;
  retain history and participation records. Cancellation is not physical deletion.
- Group organizer departure transfers a modern/adopted root and all linked games
  to the primary owner together. Original identities, dates, statuses and shared
  history remain intact; cancelled/past games also retain consistent ownership.
  Account deletion keeps existing author/privacy cleanup and transfers non-owned
  group series first. Primary owners must archive active groups before deletion;
  deleting an archived group removes its modern series records.
- Rescheduling retains IDs/attendance and elapsed durations. Single/future/
  original-weekday scopes use stable original identity, with preserved non-anchor
  exceptions by default. All NEW rescheduled targets in new series must pass the
  same rolling cutoff; existing far-out records are not automatically changed.
- Bulk rescheduling applies an actual-anchor-relative local day shift and the
  requested clock time to selected existing games. Non-anchor individual exceptions
  are preserved by default; explicitly including them resets their individual
  exception markers with the rest of the bulk batch. Original mappings remain.
  The saved repeat defaults for later extensions do not change; confirmation must
  state this and show actual/original/new dates. The 512-candidate selection limit
  rejects overflow wholly; every final target must independently fit the horizon.
- Reject duplicate scheduled starts within a series after a proposed change,
  including unaffected dates. Other public games do not imply court reservations.
- Extending, stopping weekdays and closing a series share a monotonic series
  revision. Concurrent/stale plans must conflict without partial writes. Retry
  with the original request identity reconciles the original result once.

## Storage, contract and safety

Store current weekday pattern, covered period, original occurrence identity,
series revisions and change/extension audit. Do not cap lifetime rows/ordinals
at 182 or rebuild games merely to relax old nullable week fields. Preserve old
IDs, foreign keys, indexes, triggers, privacy and old-client reads.

Keep 8,192-byte JSON input limits, existing creation throttling/authorization and
CSRF/native-session checks. The server generates dates. Bind preview to actor,
full validated game fields, pattern/revision, coverage and dates; revalidate at
confirmation. Do not hash the transient captured clock/cutoff into plan identity;
revalidate it separately so normal clock movement does not invalidate an unchanged
preview. Do not advertise readiness until routes, migration and atomic
create/extend/cancel/reconcile paths are verified together.

Raw planning helpers have no database, game IDs, actors or writes. Their pure
checks cannot establish D1 concurrency/transaction limits, notification delivery,
client UI/accessibility, legacy extension adoption or hosted acceptance. These
remain later gates, recorded accurately in the handover.
