# Recurring scheduling migration candidate

**Current status — December 5, 2026:** Preview
`opencourts-dev` (`cae4849c-3e99-4945-9d70-bef7b48707ce`) had migrations
0045–0048 recorded before the Production rollout. Production D1
`opencourts-courts` (`56c414b7-aca5-429b-acfa-b9e8e87b052b`) now also has
0045–0048 applied; Wrangler reports no pending migrations, and read-only checks
confirm the schedule tables and triggers. A fresh private pre-migration export
was captured at
`/private/tmp/opencourts-production-schedule-backup-20261205-final.sql`
(SHA-256 `90eadc0190760a2440ee5f82f3b31f3f6a073b4810e4d0332ffde2b708934b9d`).
The owner confirmed authenticated Preview testing before Production. See the
[December 5 release log](SCHEDULE_PRODUCTION_RELEASE_LOG_2026-12-05.md).

The sections below retain the December 4 candidate review and local recovery
evidence; statements that the migration is unapplied are historical. Follow
[deployment architecture](DEPLOYMENT_ARCHITECTURE.md) and
[deployment workflow](DEPLOYMENT_WORKFLOW.md) for all remote operations.

## Candidate and boundaries

Migration `functions/db/migrations/0045_recurring_schedule_metadata.sql` is
uncommitted on `feature/recurring-schedule-migration-20261204`, based on reviewed
API commit `38c0eefe1c23d3c746a77575fb2c124e32d6db13`, in
`/private/tmp/opencourts-recurring-schedule-migration-20261204`.
The accompanying test is `tests/recurring-schedule-migration.test.ts`.
Current SQL SHA-256:
`e512cd71067e1524fea7e8bffd13e8201c615d127ed99b2e53a14a383cfa7687`.
This supersedes the earlier step 4/5 draft checksums; review this revised candidate
for the applied migration record. No applied migration was edited.
Do not deploy this worktree as a combined API release. Recheck migration numbering
against the reviewed API branch before integration; 0044 is the local predecessor.

The migration creates eight tables, indexes and guards, and intentionally replaces
`transfer_group_games_before_player_delete` with a combined modern/legacy trigger. It contains no
backfill, alteration/rebuild of games, or update/delete of existing records.
Existing game IDs, series IDs, 1–12 labels and their unique index remain intact.
New occurrences retain `games.series_id` and use NULL `series_week/series_weeks`;
the new mapping provides accurate lifetime labels without changing old limits.

| Object | Purpose |
| --- | --- |
| `game_schedule_series` | Version, captured original defaults, active weekday bitmask, exclusive covered-through local date, lifetime counters and active/closed state |
| `game_schedule_occurrences` | Game FK and immutable original ordinal/week/ISO weekday/local date, independent of current start or cancellation |
| `game_schedule_operations` | Actor/request uniqueness, input/plan hashes, consumed revision and stored replay result |
| `game_schedule_management_context` | Transient operation/session authority, plus stage/apply phase for atomic bulk rescheduling; removed within the batch |
| `game_schedule_reschedule_targets` | Immutable time/version targets; single apply is immediate, bulk targets stage before final occupancy/completeness checks and one guarded UPDATE |
| `game_schedule_transfer_context` | Synchronous parent-mutation root/game owner transfer with audit; validates current primary owner and cleans itself |
| `game_schedule_archive_context` | Transient root/operation/group authority within the BEFORE group-archive trigger; removed before the statement completes |
| `game_schedule_cancel_targets` | Immutable operation/game/version audit; guarded insertion applies cancellation |
| `game_schedule_adopted_legacy_write_guard` | Protects modern/adopted schedule/version changes; admits matching revision-bound cancellation targets and rejects old writes |

Weekday bit 0 is Monday, bit 6 Sunday. Removing a weekday is monotonic;
closing cannot reopen. Metadata updates consume exactly one revision, cannot
shrink coverage/counters, and cannot change original time/defaults. Updating an
individual game does not change those defaults. Changing recurrence time/rules
beyond removing weekdays needs a separately designed flow, not silent mutation.
Counters have no 182-row lifetime limit. Covered weeks are bounded by SQLite's
representable calendar (and a conservative integer bound), not a 26-week lifetime
policy. Each operation's 26-week/182-date and rolling horizon limits remain
server responsibilities. SQL cannot validate IANA zones or template business
rules; the route must validate a versioned template and all dates.

Mapping insertion checks the existing game belongs to the same organizer/series,
original weekday/week/date alignment, coverage and ordinal bounds. Unique indexes
prevent duplicate ordinal/date within a series. Legacy week labels, when present,
must match the original mapped week. Original identity cannot be updated.
Deleting an occurrence for existing account/lifecycle cleanup removes only its
mapping, not the series header. Non-owner group organizer deletion first transfers
modern group roots and all linked games to the active primary owner. Public owned
series still cascade. Actor deletion removes actor-owned operation rows under the
existing FK policy; the surviving-owner transfer audit remains. Archived group
deletion removes its modern roots/games. Product cancellation retains history.

## Existing-series adoption and chat

No legacy series is automatically adopted by the migration. An explicit future
adoption flow must preview and confirm its original rule, coverage and complete
identity mapping under current authorization/version checks, in one atomic write.
Keep existing series IDs, legacy labels and chat rooms unchanged. The schema can
store reviewed adoption without rewriting game labels; a preservation test proves
that behavior. Unmoved rows and legacy week labels can provide evidence; moved
rows' current timestamps cannot prove their original date. If original identity
cannot be established from trustworthy history or explicit user review, return
an actionable unsupported/adoption-review state rather than inventing dates.
Step 5 now implements/tests the explicit localhost-only HTTP review/adoption flow;
see the [contract](RECURRING_SCHEDULE_API_CONTRACT.md). Original timestamps supplied
by the reviewer are labeled as reviewer-supplied. Source rows and authority are
compared inside the atomic batch. Client UI and hosted acceptance are still later
gates; the schema alone does not enable extension.

One-date repeat selections stay standalone. Promotion of an existing standalone
game is not implemented: assigning a group series ID changes existing shared-chat
routing. Preserve its current room until a separately tested promotion design
can retain conversation/access/read/mute history. Make extension availability
explicit in the client. This limitation is still a later product acceptance item.

Existing dependent behavior was inspected in migrations 0020–0044: shared group
chat routes by series ID; participation, invitations, requests, waitlists,
notifications, moderation holds and audit targets reference existing IDs. Their
tables/views and triggers except the reviewed player-delete replacement are
preserved. Existing group membership/organizer guards
remain authoritative; metadata possession does not grant permission.

## Required atomic route protocol (steps 5–6)

1. Check request replay by actor/request ID; compare canonical request hash and
   return the stored authorized result, or reject changed-body reuse.
2. Authorize current actor/session/group and validate the exact preview/plan,
   horizon, limits and versioned template. Hash stable plan fields, not the clock.
3. In one verified D1 atomic batch, CAS the root revision and apply games,
   immutable mappings, operation/result and notification changes. Abort on a
   stale root/target version or revoked authority; never accept zero CAS rows.
4. Reconcile uncertain outcomes using the same request ID. Unique operation
   keys prevent duplicate writes but do not implement replay responses by themselves.

The SQL revision guard is structural, not an authorization system. It does not
force every game update to consume a header revision or audit record. All legacy
and modern management routes must share the guarded write protocol before new
series are enabled. Step 6A replaces the simple freeze with session/revision/scope/
version-guarded cancellation targets for both modern and adopted rows. Context
checks the anchor identity, current actor/session/group authority, next revision,
stopped weekday bit and closed status. Each target rechecks future time, current
game version/authority and original scope, then updates only cancellation status,
version, exception marker and update time. Existing notification/chat triggers run
inside the same actual-actor notification batch. Both contexts are removed before
commit; rollback removes their changes as well. No session hash is retained by a
successful API operation. Old reschedule/edit paths remain blocked.

Step 6B adds a BEFORE group archive trigger that closes/revises every saved group
root, appends a system `group_archive` audit and cancels future scheduled games
under a short-lived root/group/operation context. The existing AFTER archive
trigger remains unchanged for standalone/unadopted games. Migration itself neither
replaces old triggers nor changes existing rows. Root-only past series also close.
The game guard admits only exact in-trigger cancellation/version/time changes.

Step 6C adds synchronous owner transfer from membership departure and player
deletion. Root and all linked games move together, consuming revisions while
preserving dates/status/identity. Internal game request keys are namespaced by
series/game to avoid cross-organizer submission collisions. The legacy future-only
transfer remains for non-metadata games. A primary owner must remain active with
active membership; an unsafe transfer aborts the parent mutation. The replaced
player-delete trigger makes ordering deterministic. No runtime trigger bypass is
used by these acceptance tests. A group-delete guard removes modern group roots
and games during archived-group cleanup, avoiding inaccessible orphan series.

Step 6D1 adds guarded single-game rescheduling and an index on
`games(series_id,status,starts_at)`. Management context now also authorizes a
`reschedule_single` audit and one immutable reschedule target. A metadata-series
INSERT guard prevents duplicate scheduled starts during extension; existing
records are not backfilled or deduplicated. API validates the court-local horizon
and DST; SQL rechecks target eligibility, duration, identity, operation times,
versions/authority and collision. The repeat template remains unchanged.

Step 6D2 extends management context with a stage/apply phase and admits audited
weekday/future reschedule kinds. Targets validate original scope, exception choice,
exact operation result times, versions and current authority. The phase transition
requires the complete reviewed set, unique final starts and no unaffected-date
collision, then updates targets together. Cleanup verifies all writes happened and
final occupancy is unique. This allows valid vacated-slot moves without weakening
old-write protection or silently accepting ignored writes. No data backfill occurs.

Current verification: 680 combined tests, both typechecks and local workerd D1
archival/transfer/account-deletion/single/bulk-rescheduling rollback/retry pass. Preservation explicitly
allows only that one reviewed trigger replacement and restores the original
backup exactly. Hosted concurrency/fanout and lifetime reads/reminders
remain later gates; capabilities stay disabled.

Step 6E1 adds read-only management summaries/20-row original-order pages using
these existing tables/indexes. No SQL/schema candidate changes in that slice;
current migration hash above remains valid. Current combined verification is
702 tests plus both typechecks and local D1 read traversal/stale-cursor rejection.
General client projections and hosted scan/latency acceptance remain pending.

## Verification and recovery

Local command from the migration worktree:

```sh
npm test -- tests/recurring-schedule-migration.test.ts tests/game-chat.test.ts --reporter=dot
```

The original draft passed 66 checks (7 migration + 59 chat); that log remains
historical evidence at `/private/tmp/opencourts-recurring-migration-checks.log`.
The revised candidate passes 8 migration + 59 chat checks within the current
561-check combined suite; evidence:
`/private/tmp/opencourts-recurring-cancellation-integration-checks.log`.
Local Cloudflare D1 also verifies cancellation of 182 and 512 targets, complete
rollback/replay, stopped-day exclusion, stale extension rejection and clean
contexts. Evidence: `/private/tmp/opencourts-recurring-cancellation-workerd-checks.log`.
The 546-row lifetime fixture is synthetic setup for confirmation limits, not an
API creation bypass. New-date batches remain capped at 182.
Focused tests apply every actual migration through 0044, seed populated singles,
12-week series, moved/cancelled games, private-group shared chat, guest attendance,
requests, invitations, waitlist, messages/reads/mutes, held reports and a schedule
notification. Every old table's rows and every old schema object's SQL are equal
after 0045. Integrity/FK checks pass. Existing chat regressions execute with 0045.
Tests also cover the stale legacy write/adoption race, lifetime ordinal 183,
original identity after moves/cancellation,
bad mappings, reviewed legacy labels, revision/pattern guards, stale CAS, unique
operation keys, injected rollback and account cleanup.

A synthetic SQLite `VACUUM INTO` backup is restored and compared to the complete
pre-migration snapshot, with integrity/FK checks. Test-created backup files are
removed afterward. This proves local SQLite recovery, not a hosted D1 restore.

Before any remote migration, separately obtain database-operation authorization,
confirm the exact environment/binding/schema and migration list, capture an
approved backup/recovery point, and review the SQL/checksum with that authorization.
Recorded binding identities to VERIFY (not live-queried here): Preview
`opencourts-dev` / `cae4849c-3e99-4945-9d70-bef7b48707ce`; Production
`opencourts-courts` / `56c414b7-aca5-429b-acfa-b9e8e87b052b`.
Rehearse approved export/restore procedures on isolated Preview before Production;
do not copy Production data/secrets to Preview. After application, verify migration
ledger, integrity, row counts, known fixture behavior and capability state.

Code rollback should leave these unused additive tables in place and keep
capabilities disabled. Once new-format games exist, an older API that assumes
1–12 labels or fixed list bounds is not a safe rollback target. First disable
new scheduling, retain a compatible read/manage API, and reconcile affected writes.
Do not drop metadata or restore an old database over subsequent user writes as
a routine rollback. A database restore requires its own reviewed recovery plan.

No remote database command, backup, schema inspection, deployment or publish has
been performed. Hosted acceptance and client implementation remain pending.
