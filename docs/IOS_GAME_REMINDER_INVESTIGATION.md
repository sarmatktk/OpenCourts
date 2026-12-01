# iOS game reminders investigation and issue log

**Issue:** IOS-REMINDERS-2026-11-30

**Opened / last updated:** November 30, 2026

**Status:** Correction deployed and live cron verified; natural reminder receipt and requested test acceptance pending.

**Owner request:** Initially investigate only; subsequently authorized the careful scheduler fix/release, required Production-document review, requested one missed-reminder test and the full notification list.

## Correction deployed — November 30, 2026

- Production scheduler: **`237f8e5b-aeb2-42b6-b1f7-11528d09ddaa`** at 100%, from clean committed
  source `e7ec1ba4408ca1985e63743e753deecd5a345a2f`. Preview scheduler: `4f7d7a23-7791-4eff-a232-c0d257bed42f`.
- The explicit entry is `functions/reminder-scheduler-worker.ts`. It preserves
  Production's existing Web Push/cleanup handler and adds only reminder
  generation. Shared emitted code audit: **126 existing declarations identical**.
  The original unified entry and the separate APNs sender are unchanged.
- The guarded release command builds once, executes that bundle against isolated
  in-memory fixtures, then uploads the exact verified bundle with `--no-bundle`.
  Its live mode refuses a dirty checkout and requires the Production release
  environment guard. Configs contain **no vars or secret uploads**, use
  `keep_vars`, and retain the existing cron, compatibility dates and resources.
- **106/106 focused tests pass**, API/Functions typechecks pass, original broken
  artifact fails the new artifact regression check, and both downloaded live
  Preview/Production bundles pass it. Natural minute crons returned `ok` with
  zero exceptions in both environments. Preview/Production metadata comparisons
  confirm all variables, binding targets and secret names unchanged.
- Post-release Production code SHA-256:
  `6e2fdb0a8222c977382ccc755a2cafb29719be8b1269e9424b32c9a5e3085449`.
  Private copy: `/private/tmp/opencourts-reminder-release-_8buaxak/after-production/`.
- API remains `144cc518-b575-497b-8f1a-447df4916b32`; APNs remains
  `5ef2710b-2c8c-48a4-92cc-c198d0f35e67`. Website/native app/media processor
  were not released. No migration, secret/setting edit, synthetic game or test
  notification was performed. Only normal existing cron maintenance runs.
- Website and signed-out auth health return 200; native settings returns expected
  401 signed out. Python's default HTTP client returned 403 before release;
  equivalent Node checks with a normal user agent passed before and afterward.
  That client difference was not treated as an application outage.
- Read-only D1 at November 30 17:10:35 UTC showed cleanup heartbeat age
  12 seconds, zero currently due 3-hour pairs, and zero reminder Inbox rows.
  Zero rows at that moment are expected: the missed 24-hour window is closed
  and the next real 3-hour window is still ahead. This is not a claim that a
  naturally due reminder has already been generated or received.
- No late 24-hour reminder was replayed. The real upcoming 3-hour window remains
  November 30, **5:56–6:26 p.m. America/New_York**. Full physical receipt is still
  unverified and must not be inferred from a healthy cron or an offline fixture.
- Requested test remains pending exact profile/game confirmation; the owner has
  authorized one test, not a broadcast. See the complete
  [26-kind notification catalog](NOTIFICATION_CATALOG.md).
- No Git push or merge to `main` was performed. Source is committed; documentation
  updates remain reviewable in the main working tree.

Rollback, only if the scheduler release regresses existing behavior: restore
`cff7613f-0e31-4e55-837b-07c47635f612` on `opencourts-push-production`, preserving
settings and data. This intentionally disables reminder generation again but
restores the prior sender/cleanup implementation. Never restore D1/R2 or change
API/Pages routing for this scheduler rollback. The current procedure and guarded
commands are in [DEPLOYMENT_WORKFLOW.md](DEPLOYMENT_WORKFLOW.md).

## Implementation and Preview checkpoint — November 30, 2026 (historical)

Owner authorized the scheduler fix (“do it but be careful and not break anything
else”), then requested the Production guides be read before any Production
release. Reviewed current architecture/workflow and the full Production rollout,
owner setup/readiness archives, incident records and separation log; historical
Pages/all-migrations commands do not override the current separate release path.

- Source-only commit `e7ec1ba4408ca1985e63743e753deecd5a345a2f` adds an explicit
  scheduler entry, variable-free Preview/Production configs and a guarded release
  command. Existing unified `push-worker.ts` is unchanged. All 126 shared
  declarations in the emitted candidate are byte-identical to Production; only
  reminder generation and the scheduler entry are added.
- Focused tests now **106/106 pass** after correcting the two stale exact-response
  expectations to include existing disabled/schema reason fields. API and
  Functions TypeScript checks pass. The new artifact check runs both lead times,
  Inbox/deduplication, APNs fanout, short-notice exclusion and gates without any
  network sends; it rejects the old deployed artifact.
- Preview scheduler `4f7d7a23-7791-4eff-a232-c0d257bed42f` is deployed from a clean
  detached checkout of that commit. Downloaded live code passes the artifact
  check. A natural minute invocation returned `ok`, zero exceptions. All Preview
  variables, binding targets and secret names match the pre-release metadata.
- Production is not yet changed at this checkpoint. Rollback version is
  `cff7613f-0e31-4e55-837b-07c47635f612`. The reviewed candidate preserves the
  minute cron, compatibility date, D1/R2 resources and all live settings using
  `keep_vars` with no variable definitions or secret uploads.
- Owner additionally requested one test of the missed reminder and the complete
  notification list. Requested exact profile/game before targeting a test; no
  test sent yet. This is separate from releasing normal scheduling. A test must
  not imply that the game is still 24 hours away or notify unrelated players.

## Confirmed root cause before correction

**The active Production scheduler artifact does not call the reminder generator.**
The deployed `opencourts-push-production` handler only calls `drainPush` and
cleanup. It never calls `enqueueGameReminders`, and its executable bundle has
no `game_reminder_notifications` reference. The local scheduler does contain
that call. This is a deployed-code mismatch, despite the active deployment's
“Add game reminder inbox records” annotation and earlier rollout documentation.
The precise build/checkout process that produced the wrong artifact is unknown.

Cloudflare authentication was restored on the owner's continuation. Read-only
live checks then confirmed the omission, healthy minute cron execution, correct
Production database binding, zero reminder Inbox rows and an upcoming game whose
24-hour reminders were missed for two confirmed participants. The separate APNs
sender only drains queued events, so it cannot generate the missing reminders.
This is a shared scheduler defect affecting all reminder transports, not an
iOS-only template or APNs-key failure.

Current iPhone registration is active in Production with account Push and Games
enabled. Session expiry, late-registration no-replay, foreground suppression
and the separate >500-pair Inbox issue remain real behaviors/risks, but they are
not the primary explanation for missing generation. The specific game originally
reported and installed app version have not been supplied; live evidence
independently establishes the deployed scheduler defect. No source, runtime
configuration, database row, secret or deployed artifact was changed.

## Documentation and release context

Reviewed the repository Markdown inventory, current deployment architecture and
workflow, separation history, notification architecture/behavior and APNs rollout
records, Production incident/known-issue records, and relevant native handover,
worklist, parity/release/testing histories. Broader product/feature documents
were surveyed for related behavior; this is not a claim of a new full product
acceptance audit. Historical release commands are not current authorization.

- [Deployment architecture](DEPLOYMENT_ARCHITECTURE.md) and
  [workflow](DEPLOYMENT_WORKFLOW.md) remain the release authorities.
- November 27 records identify scheduler `cff7613f-0e31-4e55-837b-07c47635f612`
  and APNs sender `5ef2710b-2c8c-48a4-92cc-c198d0f35e67`, with migration 0042
  applied. These versions were verified active at 100% during the read-only continuation.
- A normal Production APNs notification was owner-confirmed after the earlier
  private-key placement correction. Real 24-hour/3-hour receipt remained open.
- The latest native handoff records source version 2.0.4/build 11. The actual
  installed App Store/TestFlight build is unknown for this incident. Native
  reminder Inbox wording requires a binary containing that code; server APNs
  alert wording comes from the sender and does not require a native copy change.
- The tracked worktree was clean before investigation; HEAD was `bbaee1d`.

## Trace of the current source

1. [push-worker.ts](../functions/push-worker.ts) runs the shared minute scheduler.
   It calls `enqueueGameReminders`, then Web Push draining, then APNs draining,
   with cleanup in `finally`. The separate
   [apns-worker.ts](../functions/apns-worker.ts) only drains APNs; it does not
   generate reminders. A healthy APNs Worker alone cannot create missing events.
2. [game-reminders.ts](../functions/lib/game-reminders.ts) writes generic
   `notification_events` and separate `game_reminder_notifications` Inbox rows.
   It selects scheduled games, active players and current `game_participants`.
3. Migration [0024](../functions/db/migrations/0024_notification_delivery.sql)
   fans out each newly inserted event to eligible devices existing at that
   moment, with account Push and Games enabled and an unexpired session.
4. [apns-delivery.ts](../functions/lib/apns-delivery.ts) drains only existing
   APNs delivery rows. It rechecks session, device, preferences, environment,
   topic and current game access/attendance/start identity before sending.
5. [apns-provider.ts](../functions/lib/apns-provider.ts) contains both reminder
   messages, an alert payload with sound/badge, and separate per-event collapse
   identifiers. The two lead times are not intentionally collapsed together.
6. Native source recognizes both reminder kinds in
   [NativeNotifications.swift](../ios-app/ios-app/NativeNotifications.swift) and
   [NativePushRouting.swift](../ios-app/ios-app/NativePushRouting.swift).
   No local timer-based reminder scheduling was found in project Swift sources.

## Findings and confidence

| Finding | Evidence and effect | Incident attribution |
| --- | --- | --- |
| Seven-day session/registration lifetime | Provider exchange in `functions/lib/native-auth.ts` creates seven-day iOS sessions. `cleanupNativePushDevices` deletes devices for expired/revoked/non-iOS sessions, cascading queued deliveries. Explicit revocation also has a database trigger. Account push preference can remain enabled. | Confirmed source behavior; affected phone/session unverified. |
| New sign-in requires explicit device enablement | `NativePushCoordinator.refreshStatus` only refreshes tokens for a saved receipt matching the actor, current session fingerprint and server device list. It returns before token refresh if any is missing. The backend forbids a new-session `consent=false` registration. OS permission and account opt-in alone are insufficient. | Confirmed source behavior and documented design; plausible cause after reauthentication, not proven here. |
| No replay when a phone registers later | The fanout trigger runs on event insertion only. Event deduplication prevents another insert on subsequent cron ticks; native registration creates no delivery for existing events. | Reproduced locally: one event and Inbox row, zero deliveries after subsequent device registration and another scheduler tick. This is existing no-replay policy, not automatically a defect to remove. |
| Strict reminder eligibility | For lead L, the scheduler requires `created_at < starts_at - L` and runs during `[starts_at - L, starts_at - L + 30 minutes)`. Current confirmed attendance is required; pending requests, invitations, waitlist, guests without their own participant row and a host who released their place are not included. | Confirmed query behavior; affected game creation/attendance times unknown. A game created exactly at the threshold is excluded. |
| Missed windows have no recovery | Scheduler outages or queue starvation beyond 30 minutes omit the reminder entirely. A participant joining within the remaining window can qualify, but joining after it does not create a catch-up reminder. | Confirmed source behavior; no live cron health evidence. |
| Foreground alerts deliberately silenced | `NativePushAppDelegate.willPresent` calls `completionHandler([])` for every push. Apple documents empty presentation options as silent foreground handling. | Confirmed source behavior; explains absent foreground presentation only, not absent Inbox rows or background alerts. |
| Inbox history is not durable evidence of absence | `notificationInbox` hides reminders after game start, schedule change, departure or access loss; only the newest 100 combined entries are returned. Event expiry cleanup deletes events and their delivery rows at game start. | Confirmed source behavior; inspect stored reminder rows and timely telemetry rather than only today's visible Inbox. |
| Inbox batch starvation at 500 due pairs | Event insert excludes already queued recipients; Inbox insert does not exclude existing reminder rows before `ORDER BY ... LIMIT 500`. Repeated ticks select the same first 500 rows and ignore conflicts instead of progressing. | Reproduced locally with 501 due game/recipient pairs for one kind: event counts 500 then 501, Inbox stays 500. Separate shared-backend defect; real volume unknown and not established as this incident's cause. |
| Production scheduler omits generation | Downloaded active scheduler executable and its source map show a scheduled handler with `drainPush` and cleanup only, unlike local source. A live minute event returned `ok` with no exceptions, and D1 has zero reminder Inbox rows. | Confirmed Production cause of missing reminder generation. The separate APNs sender cannot compensate. |

Apple reference: [foreground notification presentation](https://developer.apple.com/documentation/usernotifications/unusernotificationcenterdelegate/usernotificationcenter(_:willpresent:withcompletionhandler:)).
Checked through Xcode DocumentationSearch on November 30.

## Validation performed

- Ran the existing `tests/push.test.ts`, `tests/push-worker.test.ts` and
  `tests/apns-provider.test.ts`: **105 passed, 1 failed, 106 total**.
- Failure: `push.test.ts:135`, “keeps native registration disabled by default,
  scoped to sandbox and schema-ready development only.” Its exact-object
  expectation omits existing `unavailableReason` and
  `deliveryUnavailableReason` response fields. This is a pre-existing test
  expectation mismatch on unchanged source, not evidence of reminder failure.
  Do not describe this run as fully passing. Existing timing/deduplication/
  departure/reschedule and provider-template tests passed.
- Executed the unchanged `enqueueGameReminders` function, transpiled in memory,
  against in-memory SQLite with all repository migrations for the two scenarios
  below. No repository test/helper files or live data were created.

| Local scenario | Observed result |
| --- | --- |
| Eligible game due 10 minutes ago; enqueue without a device; add opted-in active iOS device; enqueue again one minute later | `events=1`, `inbox=1`, `deliveries=0` |
| 501 scheduled public games with one confirmed active participant each, all due 10 minutes ago; enqueue at t and t+1 minute | New events `500`, then `1`; total events `501`, Inbox rows `500` |

The second scenario uses many games rather than exceeding a game's capacity;
it demonstrates the SQL limit problem, not real Production traffic volume.
Synthetic fixtures/signing keys from existing tests are local only. No request
was sent to Apple, no device permission was requested and no notification sent.
No Xcode build was needed for a documentation-only investigation.

## Initial live-access failure — superseded by authenticated continuation

Read-only `wrangler deployments list` was attempted using each sender's
Production config. Both exited with the noninteractive authentication error
requiring Cloudflare credentials. No new login flow, token provisioning,
secret inspection, deployment, remote database query or remote mutation followed during that initial checkpoint. Authentication and read-only checks later succeeded as recorded below.
Do not infer current gate values from checked-in example configs: the push
example intentionally has `PUSH_ENABLED=false`, while historical release
records say live settings were preserved with `--keep-vars`.

## Authenticated Production evidence — November 30, 2026

The owner said “ok continue.” Wrangler device sign-in completed successfully;
all subsequent Cloudflare investigation operations were read-only. No temporary
login code, access token or secret value is retained in this issue log.

| Check | Live result |
| --- | --- |
| Scheduler deployment | `cff7613f-0e31-4e55-837b-07c47635f612`, 100%, deployed November 27 at 14:20:41 UTC; annotation claims reminder Inbox support. |
| APNs deployment | `5ef2710b-2c8c-48a4-92cc-c198d0f35e67`, 100%, deployed November 27 at 14:20:53 UTC. |
| Resource identity | Both bind `COURTS_DB` to Production `56c414b7-aca5-429b-acfa-b9e8e87b052b`. Relevant Production community gates are true. Scheduler `PUSH_ENABLED=true`, `PUSH_ENVIRONMENT=production`. APNs enable/readiness gates are true, environment `production`, topic `us.opencourts.ios`. Secret values were neither printed nor changed. |
| Cron configuration | Both live downloaded configs specify `* * * * *`. A scheduler tail observed a natural scheduled invocation with outcome `ok`, that cron, and no exceptions. No event was invoked artificially. |
| Cleanup heartbeat | At 16:44:18 UTC, latest cleanup heartbeat was 16:43:23 UTC, age 55 seconds. A healthy cleanup heartbeat does not prove reminder generation. |
| Schema / persisted reminders | All four relevant event/delivery/native-device/reminder tables exist. `game_reminder_notifications` contains **zero rows**; no current `game_reminders` event rows. |
| Eligible upcoming game | Starts December 1 at 01:56 UTC (November 30, 8:56 p.m. America/New_York), created about 96.98 hours ahead; both current participants joined November 27, before the due window. Its two 24-hour Inbox rows are missing. No names, titles, player/game UUIDs or location were output. |
| Relevant windows | 24-hour due November 30 01:56 UTC, window ended 02:26 UTC (November 29, 8:56–9:26 p.m. Eastern). Next 3-hour due November 30 22:56 UTC, window ends 23:26 UTC (November 30, 5:56–6:26 p.m. Eastern). At inspection that 3-hour window had not occurred. |
| Current iPhone eligibility | One Production APNs registration, correct topic, active session through December 6 02:43:55 UTC, Push and Games enabled, refreshed November 30 16:33:19 UTC. This is current backend eligibility, not proof of historical state or OS presentation permission. |
| Other delivery evidence | Retained delivery rows included one APNs `sent` and one Web Push `sent`, both without error. They do not demonstrate reminder delivery; expired events/deliveries are cleaned up. |

Downloaded the active Worker content/config through Wrangler's read-only
`init --from-dash ... --no-delegate-c3` download path into an owner-only temporary
directory outside Git. This downloads existing code; it does not initialize or
release a remote Worker. Local installed Wrangler code was inspected first to
confirm that command path performs reads and local writes only.

Private artifact evidence:

- Directory: `/private/tmp/opencourts-reminder-live-1kzjbv_g/` (temporary; may be
  removed by the OS; do not commit the downloaded configs or raw artifacts).
- Scheduler `src/push-worker.js`: 58,357 bytes; SHA-256
  `d7aae43b063862274833c04668364ef1894e5cd36dabe0d14919f57900e5e052`.
- APNs `src/apns-worker.js`: 88,845 bytes; SHA-256
  `b555092ed3f3d26fb8c82a27f864298d7a3702906169603074c8481dbdeeba49`.
- Scheduler executable has no `enqueueGameReminders` symbol/call and no
  `game_reminder_notifications` table reference. Its source map's original
  `functions/push-worker.ts` also omits the generator call. The source map
  contains the shared reminder module because delivery validation imports the
  lead-time helper; that does **not** establish generation in executable code.
- The deployed APNs artifact contains both reminder alert templates and the
  Inbox table query, but its scheduled handler only calls `drainAPNs` as designed.

The critical deployed scheduler handler is effectively:

```ts
try {
  await drainPush(env.COURTS_DB, env);
} finally {
  await cleanupChat(env.COURTS_DB);
  await cleanupDiscussions(env.COURTS_DB);
  await cleanupModerationUsage(env.COURTS_DB);
  // Existing conditional media cleanup follows.
}
```

No `enqueueGameReminders` precedes draining. A deployment label/version is
therefore insufficient acceptance evidence; verify the actual bundle and a
natural eligible event. The earlier “rollout complete” records describe release
metadata and must not be read as proof that scheduling was actually present.

## Solution plan for the next agent

### Confirmed primary remediation plan

1. Prepare an isolated **scheduler-only** candidate using the verified local
   reminder-generation implementation. Its scheduled entry must call
   `enqueueGameReminders(env.COURTS_DB)` before delivery draining. Audit the
   imported closure against the current Production artifact so this does not
   accidentally release unrelated API/native changes. Determine how the wrong
   handler entered the November 27 artifact before trusting its build path.
2. Build/dry-run and inspect the emitted executable, not merely source or source
   maps: confirm the entry call and both event/Inbox INSERT paths survived
   bundling. Run focused reminder tests and backend typecheck; record the known
   stale capability expectation separately. Exercise the isolated Preview
   scheduler/device path through a separately authorized Preview release.
3. Preserve live `PUSH_ENABLED=true`, existing cron, Production D1/R2 bindings
   and secrets. The checked-in push example is disabled and is not a ready-to-run
   Production release configuration. A separate explicit authorization is
   required before deploying the corrected Production scheduler. No API, Pages,
   APNs sender, iOS rebuild or schema migration is required solely to restore
   this missing scheduling call, subject to the dependency audit above.
4. Verify the downloaded post-release handler and natural cron, generated event
   and Inbox rows, APNs fanout/provider acceptance and physical receipt/tap for
   a naturally eligible game. Record both lead times independently. The
   upcoming 3-hour window above is an acceptance opportunity only if a reviewed,
   explicitly authorized release is completed beforehand; this investigation
   does not perform that release.
5. Do not replay the missed 24-hour reminder at the wrong lead time. Keep the
   existing catch-up/expiry rules unless a separate product change is agreed.
   Track the >500 Inbox defect and optional registration/foreground improvements
   separately from restoring generation. Add a generation-specific heartbeat
   and deployment-artifact check to prevent this false-positive rollout status.

The original diagnostic checklist below is retained for game-specific correlation
and post-fix delivery acceptance; authentication and primary attribution are now
complete. It is not a request to repeat the superseded access blocker.

### 1. Establish the failing stage before changing code

- Obtain the affected game UUID privately, start time/time zone, app version,
  current confirmed attendance and whether both Inbox rows and phone alerts
  were missing. Ask whether other recent pushes arrived, the phone was in the
  foreground, and there was a recent sign-out or reauthentication.
- Restore authenticated Cloudflare read access through approved tooling. Check
  active source versions, minute cron configuration and execution/errors for
  both Workers, correct Production D1 binding, and migration 0042. Inspect only
  relevant configuration metadata; never print APNs/VAPID keys or tokens.
- For that game, read only creation/start/status and scoped attendance and
  reminder counts/timestamps. Calculate the two UTC due windows and correlate
  participant eligibility and scheduler execution. An empty visible Inbox after
  start does not establish that reminders were never generated.
- Check scoped event/delivery counts by kind/channel/status/attempts/error and
  the device/session/preference eligibility at generation and send time. Avoid
  selecting device endpoints, token/installation hashes, session tokens or
  unrelated user data. If event rows already expired, record the historical
  evidence gap instead of inferring zero sends.
- On the intended iPhone, inspect Account → Notification settings: OS permission,
  account Push, Games, and “This iPhone is registered.” Capture server
  `available`/`deliveryAvailable` and current-session registration status safely.
  For provider-accepted sends without receipt, inspect notification settings,
  Focus/Scheduled Summary and foreground state. APNs acceptance is not receipt.

### 2. Implement only the evidence-supported remedy, in a separate task

- If registration is missing/expired: first restore it through the existing
  explicit Enable action. Proposed product improvement: make registration loss
  clear after reauthentication and surface a recoverable enable action even
  when account push and OS permission remain on. Define session/device lifetime
  intentionally; do not bypass revocation, auto-consent, lengthen all sessions
  or automatically replay old notifications as an incidental fix.
- If reminders were never generated despite eligibility: repair the demonstrated
  cron/config/source failure in the scheduler deployment. Add privacy-safe
  last-success/failure and generated-count monitoring so future missed windows
  are diagnosable. Review error isolation between independent scheduler work.
- Track the reproduced 500-row Inbox defect separately: exclude existing unique
  reminder keys before applying the batch limit, with a focused >500 regression.
  Review backlog capacity for both event and Inbox paths. No schema migration
  appears necessary for that query correction; verify before implementation.
- If the complaint is foreground-only: agree on foreground presentation policy
  before changing the intentional suppression. Preserve authorization and
  editing/navigation behavior. A client change needs a signed native release.
- If the game was ineligible under the current rules: explain the precise rule;
  any late-join, outage catch-up or timing-policy change needs an explicit product
  decision and expiry/access/duplicate safeguards.

### 3. Validate and release through the correct boundaries

- Add meaningful tests for the selected remedy: session-expiry/re-enable,
  fanout timing/no stale replay, both lead-time boundaries, cancellation,
  reschedule, departure, category opt-out and >500 progression as applicable.
  Correct the stale capability-response expectation in its own reviewed scope.
- Run appropriate notification tests and API typecheck for backend changes;
  use Xcode BuildProject for native changes. Complete isolated Preview/device
  acceptance before a separately authorized Production scheduler/sender/API
  release. No database migration is currently proposed.
- Confirm both actual lead times with an eligible controlled Preview game and
  registered iPhone: separate Inbox entries, background/closed-app receipt,
  tap to authorized game, and no stale sends after cancellation/leave/reschedule.
  Use natural eligible Production activity for final confirmation; synthetic
  Production notifications, replay or test-game creation are not authorized.
- Keep release evidence and device receipt separate. Close only after each
  reported symptom has evidence; update this log and linked handoffs.

## Issue tracking checklist

- [x] Trace source, historical deployments and prior APNs incident.
- [x] Record local checks, known behaviors and distinct reproduced defect.
- [x] Create issue log and link current native/notification/incident handoffs.
- [ ] Identify affected game, installed build and Inbox versus alert symptom.
- [x] Obtain authenticated read-only Production scheduler/delivery evidence.
- [x] Attribute primary cause: deployed scheduler omits reminder generation.
- [x] Review and authorize the isolated scheduler remedy with the owner.
- [x] Implement/test separately; record source revision and release boundaries.
- [ ] Verify real 24-hour and 3-hour Inbox, receipt and tap behavior.

## Activity log

| Date | Action | Result / next step |
| --- | --- | --- |
| 2026-11-30 | Investigation requested; inspected clean worktree and deployment/notification/native records | Code and runtime unchanged. |
| 2026-11-30 | Traced scheduling, fanout, APNs eligibility, Inbox and native lifecycle | Session/new-sign-in gap and strict timing/presentation policies documented as candidates. |
| 2026-11-30 | Attempted read-only sender deployment listings | Authentication unavailable; no live findings claimed. |
| 2026-11-30 | Ran 106 existing focused tests and two in-memory reproductions | 105 pass/1 stale expectation failure; late-registration no-replay and Inbox batch starvation reproduced. |
| 2026-11-30 | Documentation handoff | At this initial checkpoint, root cause remained open; authenticated checks were next. |
| 2026-11-30 | Owner continued; device OAuth completed; read-only deployment, D1, live tail and artifact inspection | Confirmed missing generator in active scheduler, despite healthy cron and reminder-labelled release. No deployment or data/settings mutation. |
| 2026-11-30 | Reconciled issue/handoff status with live evidence | Scheduler-only correction proposed; upcoming 3-hour window recorded, missed 24-hour reminder will not be replayed. |
| 2026-11-30 | Owner authorized careful correction and required Production guides review | Current guide and Production rollout/readiness/setup/incident/separation records reviewed; committed isolated source e7ec1ba. |
| 2026-11-30 | Preview then Production verified-bundle release | Versions and preservation checks recorded above; live cron succeeds; physical reminder acceptance remains open. |
| 2026-11-30 | Owner requested one missed-reminder test and notification list | 26-kind catalog created; test target confirmation pending; no test sent. |
