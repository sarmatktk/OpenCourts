# Current scope: rolling 26-week schedules and extensions

December 4, 2026. Owner revision after the original step 3 checkpoint. This
document supersedes the earlier 52-week, six-calendar-month and deferred
weekday-removal assumptions in this feature's spec, UX, contract and prototype.
The original 118 passing tests remain historical evidence for the former scope.
The spec, design/prototype and backend helpers were revised; the feature has
since been deployed to Production. This scope note records requirements, while
the current source identities, deployment state and verification are in the
[handover](RECURRING_SCHEDULE_HANDOVER.md).

## Confirmed direction

- Use **weeks**, consistently: up to **26 weeks ahead**, with one shared court,
  start time and duration on multiple selected weekdays. Do not describe the
  limit as six calendar months.
- The limit is rolling from the current preview/confirmation time, not 26 weeks
  after an arbitrarily distant chosen start date. Starting later leaves less
  scheduling room. Validate every proposed date; do not silently truncate a
  requested number of weeks or shift dates to make it fit.
- Use court-local calendar weeks (seven calendar days), preserving wall time
  across DST. Freeze the precise cutoff comparison and boundary examples during
  reopened step 1; test them in step 3. Both clients must use server preview dates.
- A series may continue beyond 26 total lifetime weeks through deliberate
  extensions, while no newly scheduled date exceeds the rolling 26-week horizon.
  Past records do not count toward that forward window.
- Creation copy: **“Schedule up to 26 weeks ahead. You can extend this series
  later.”** Preview shows actual first/last dates and count, not just a week label.
- Preserve existing games/history and legacy compatibility. Do not retroactively
  delete, trim or cancel existing records to enforce the new policy.

## Extend the same series

- Authorized organizer selects additional weeks, reviews only the new dates and
  confirms. If they do not fit the current forward window, explain the maximum
  eligible end date and let the user choose fewer weeks or extend later.
- Retain series identity, existing game IDs, attendance, invitations, requests,
  guests, waitlists and the existing shared-series conversation where applicable.
- Use saved series defaults and currently active repeat weekdays, not the last
  game's individual reschedule/cancellation exception.
- Persist the covered schedule-period boundary independently from the last active
  game. Cancelling the last occurrence must not make extension recreate it or
  overlap a previously covered period. Keep the existing rolling-week alignment.
- Never recreate cancelled dates or re-add a stopped weekday. No automatic
  extension; no duplicate dates after concurrent extensions or a lost response.
- Lifetime occurrence ordinals/history may grow beyond 182. The maximum newly
  generated batch can be 26 * 7 = 182 dates; this is not a lifetime record limit.
  Indexing, pagination, version checks and migrations must support that distinction.
- An ended/all-days-stopped series cannot be extended without an explicit future
  restart/add-weekday design. Do not silently invent an active weekday or restore
  a cancelled entire series. Restart/add-weekday behavior remains deferred.

## Cancel a weekday and keep the others

For a Monday/Tuesday/Wednesday 10 AM series, select a Tuesday and offer:

1. Cancel this game only: one exception; later Tuesdays and extensions stay active.
2. Cancel this and following Tuesday games: cancel future original-Tuesday
   occurrences in scope **and stop Tuesday in subsequent extensions**. Keep
   Monday/Wednesday, past games and their participants/history intact.
3. Cancel this and all following games: close the remaining schedule with clear
   review of all affected dates; extension must not undo that decision.

Weekday identity comes from the original rule, including a Tuesday individually
moved to Friday. Show actual affected dates, skipped past/started games, exception
treatment and the future-pattern change before confirmation. Recheck current
permissions/versions. Persist the pattern change and occurrence cancellations
atomically so a concurrent extension cannot create more Tuesdays.

Label the operation Cancel games/Stop Tuesday games, rather than irreversible
deletion. Remove cancelled dates from active listings while retaining history,
audit and required participant notifications. Physical record deletion and its
privacy/retention consequences are outside this feature.

## Reopened gates and added tests

- Step 1: retain baseline results, revise horizon/cutoff, extension-period and
  weekday-stop semantics with dated examples. The specification is not frozen
  for this new scope until these boundaries are resolved.
- Step 2: update creation copy/26-week controls, add Extend series review and
  weekday-stop confirmation, revise prototype fixtures and rerun design checks.
- Step 3: revise current 52/364 capability/generator policy, reject 27 weeks and
  every out-of-window date, test exact cutoff/DST/later-start limits and define
  extension/cancellation contracts. Retest before migration work.
- Step 4: persist active weekday rules, covered-period boundary and stable
  lifetime identity/ordinals, plus extension/change audit and concurrency guards.
  Inspect preservation/old-client implications before choosing a migration.
- Step 5: creation and extension each require preview, fresh authorization,
  atomic writes, stable request identity and exact-body retry reconciliation.
- Step 6: test one-date cancellation versus weekday stop versus whole-future
  cancellation; stopped weekdays stay absent in extensions. Test extension
  racing weekday stop, concurrent extension, cancelled last date, zero remaining
  weekdays, stale preview, duplicate submit and horizon changing before confirm.
- Steps 7–10: implement/test matching web/iOS extension and stop-weekday flows;
  cross-client verification and owner acceptance remain required.

The revised specification freezes the civil cutoff and covered-period semantics.
The prototype and pure API planner now use 26/182 bounds, with extension and
weekday-stop planning. Read the latest handover for verification and remaining
limitations. New routes, persistence and atomic cancellation are still pending;
capabilities remain disabled. Migration can begin only after revised steps 1–3
verification is recorded; do not treat the old 52-week results as that evidence.
