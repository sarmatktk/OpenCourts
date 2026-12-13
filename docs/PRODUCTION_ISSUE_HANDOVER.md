# Production issue handover

Current deployment identity is maintained in the [architecture snapshot](DEPLOYMENT_ARCHITECTURE.md).
The dated incident/release checkpoints below retain historical evidence; their
API version IDs and “pending” claims are scoped to the recorded checks. Current
native release status is in the [iOS handover](../ios-app/IOS_APP_HANDOVER.md).

## Historical game reminder correction — November 30, 2026

**IOS-REMINDERS-2026-11-30: scheduler fixed; physical receipt pending.** Production
scheduler is now `237f8e5b-aeb2-42b6-b1f7-11528d09ddaa`; Preview is `4f7d7a23-7791-4eff-a232-c0d257bed42f`, from committed source
`e7ec1ba4408ca1985e63743e753deecd5a345a2f`. The corrected entry includes reminder generation while retaining
all 126 existing compiled declarations unchanged. Downloaded live bundles pass
the artifact check, and both natural minute crons return `ok` without exceptions.
All existing variables, binding targets and secret names were preserved.

API remains `144cc518-b575-497b-8f1a-447df4916b32`; APNs remains
`5ef2710b-2c8c-48a4-92cc-c198d0f35e67`. No website/native/schema release or secret
change occurred. Health checks remain 200 (site/auth), expected 401 (signed-out
native settings). Tests: **106/106 pass**; API/Functions typechecks pass.

[Issue log](IOS_GAME_REMINDER_INVESTIGATION.md): evidence, rollback, next natural
3-hour window, and requested test awaiting profile/game confirmation. The
[notification catalog](NOTIFICATION_CATALOG.md) lists 26 kinds. Do not replay
the missed 24-hour reminder as a normal late alert. The older November 27 snapshot
below is historical and does not override this correction or the current release
procedure in [DEPLOYMENT_WORKFLOW.md](DEPLOYMENT_WORKFLOW.md).

## Historical status snapshot — November 27, 2026

- Production website is static Pages deployment
  `7c50b3e0-8925-4a09-8c19-13ce8cbf09b2`, built from frontend release commit
  `587ad40920bc40443b58b52b4e7608d359ec5777`. Production API is Worker version
  `bf43e899-04ff-4ac0-b9ff-836003957db4` on `opencourts.us/api/*`. See the
  [deployment architecture handoff](DEPLOYMENT_ARCHITECTURE.md) for the current
  separation and release process. The latest one-minute reminder scheduler
  is `cff7613f-0e31-4e55-837b-07c47635f612`; latest APNs/badge sender is
  `5ef2710b-2c8c-48a4-92cc-c198d0f35e67`. The earlier reminder-only versions
  `ea748b88` and `ffde22d4` were superseded by inbox/badge updates.
- Migrations 0042 (separate reminder inbox entries) and 0043 (nullable player
  activity timestamp) are applied in Production. They are also applied in
  Preview's isolated `opencourts-dev` database. No existing game, player, or
  notification rows were changed by those schema migrations.
- 24-hour and 3-hour reminders are scheduled for eligible confirmed
  participants. Web Push serves website/Android TWA and APNs serves iOS;
  reminders also appear as separate in-app inbox records. The owner confirmed
  a normal Production APNs notification reached the phone, but a naturally
  eligible game reminder has not yet been confirmed on each platform.
- Approximate player activity is deployed on the Production website and current
  Preview. The native iOS source is in Git; the owner reports its new build is
  in App Review (build number and exact source-to-archive mapping not recorded).
- The owner reports chat and earlier Production app issues are working. APNs
  receipt is confirmed. The last reported open iOS issue is intermittent crash
  when opening a chat notification; a client fix is in source and needs
  post-release device confirmation. Adam Patel's display-name error is marked
  owner-reported resolved; no fresh Production join request was sent.
- The Apple sign-in PEM formatting issue was corrected in the API Worker secret
  on both Preview and Production. The server-side Apple start flow returned
  HTTP 200 in each environment after the correction. The owner confirmed Apple
  and Google sign-in work on the Production website and native iOS app. A full
  Preview provider callback has not been separately confirmed.
- Current app-source baseline on Git branch `feature/play-together` is
  `3f31ee7`; its Active Preview deployment is
  `e7257af2-c59a-45ab-8b1c-d237e8207686`.
  Production remains on `main`; the Preview push did not change Production.
- Secret values were not read or changed by the agent during the latest
  deploy/push. Do not use real Production accounts for synthetic testing.

Entries below are a dated incident history. Statements in those entries that
say a fix is pending, a migration is not deployed, or an older deployment is
latest describe the state at that time and are superseded by this snapshot.

## Current Production issues

### P1 — Native chat send returns HTTP 503 (owner reports resolved)

**Status: Resolved per owner report.** Replacing the Production OpenAI key restored chat sends. Separately, the Cloudflare Workers AI fallback request was corrected to match the model's supported message-role schema; an authenticated fixed-prompt probe returned `{"ok":true,"decision":"safe"}` and the temporary diagnostic route was removed. The owner reports chat works. Do not follow the historical retry instructions below or change secrets absent fresh evidence.

Historical provider traces and deployments are retained in the dated entries below. They are not the current issue state.

### P2 — Push enabled, but no lock-screen alert

**Status: Resolved and owner-confirmed (November 27, 2026).** After the owner corrected private-key placement on the dedicated Production APNs Worker, the owner received the retried notification. The APNs-only fix version was `aac56dc5`; the current APNs/badge Worker is `5ef2710b-2c8c-48a4-92cc-c198d0f35e67`. Configured Key ID is `Q3593PGS2H`. Earlier Apple rejection codes are historical and superseded by confirmed delivery. Website Web Push and Android settings were not changed by the APNs fix.

The diagnostic details immediately below are historical and superseded by the
owner-confirmed delivery at the top of this section. They explain how the
configuration mismatch and key-placement issue were found; do not follow their
old “next action” instructions.

**What is known:** Production Pages native-push gates and sender Worker gates were enabled. Pages `7b2a4b4b`; APNs sender version `f30176b3-ce9e-4f53-860b-a43ea42a9dd4`. Production D1 has native push tables. `nativePushRegistrationEnabled` also requires exact Production origin/auth origin, production community flags, APNs environment `production`, topic `us.opencourts.ios`, and schema. `deliveryAvailable` additionally needs `NATIVE_PUSH_PRODUCTION_READY=true`. Gate values being enabled does not establish that TestFlight's authenticated `/api/push/native/settings` response is available or that the device registered. No APNs receipt is confirmed for this Production app.

The downloaded Pages config snapshot had Preview root var `APNS_ENVIRONMENT=sandbox`, while the Production override omitted `APNS_ENVIRONMENT` and `APNS_TOPIC`. Wrangler's successful Production deploy explicitly warned that `vars` do not inherit into environment overrides. This was a confirmed Production/Preview configuration mismatch: the Production handler required `APNS_ENVIRONMENT=production`, so the native push capability gate could report unavailable. Fixed by setting Production `APNS_ENVIRONMENT=production` and `APNS_TOPIC=us.opencourts.ios` in deployment `9bda4a45-1718-441f-8872-0e859035631c`, retaining the already enabled Production readiness flags. Safe availability-reason response fields and structured diagnostics were included. Unauthenticated route probe is 401 as required; the owner's authenticated settings refresh is still needed to confirm it now returns `available=true` and `deliveryAvailable=true`. This was a backend/config fix; no iOS source changes were made. The owner now confirms notification enablement is fixed.

**Root cause assessment (November 26, 2026):** Read-only comparison of `development/wrangler.apns-sandbox.json` and `release/wrangler.apns-production.json` shows both configure Team ID `D8Z42UUJXX`, Key ID `PL878X442V`, and topic `us.opencourts.ios`; Preview uses `sandbox` and `opencourts-dev`, while Production uses `production` and `opencourts-courts`. The Preview APNs sender previously received HTTP 200 and the owner confirmed a physical iPhone alert. Production's APNs endpoint rejects the current provider JWT with `BadEnvironmentKeyIdInToken`. Apple documents that newer APNs token keys can be restricted to Development or Production, while older team-scoped keys work in both environments. This strongly indicates the encrypted Production sender key is Development-scoped (or otherwise not the matching Production-capable key). Wrangler secret inventories show `APNS_PRIVATE_KEY` in both Workers but cannot compare values; no secret values were read or changed. The exact key scope/value must be checked by the credential owner in Apple Developer. Do not rotate or replace secrets until the owner has the Production-capable key ready and an explicit safe rollout is agreed.

**Next action:** The credential owner should confirm that Key ID `PL878X442V` is enabled for APNs Production (Apple Developer → Certificates, Identifiers & Profiles → Keys). If it is Development-only, create/use an APNs key that supports Production (a production-scoped team key or team-scoped key with both environments as appropriate), then explicitly authorize updating only `APNS_KEY_ID` / `APNS_PRIVATE_KEY` on the isolated Production APNs Worker. Keep Preview's sandbox setup untouched. After an authorized change, retry one genuine, unexpired iOS delivery and confirm APNs HTTP 200 plus owner receipt. Website Web Push and Android notifications remain out of scope.

Owner adds that the APNs secret key was changed and believes the Key ID is correct. This is compatible with the observed error: APNs validates the signed JWT's Key ID against its environment, and the private `.p8` must correspond to that Key ID and be authorized for Production. Verify the replacement private key's matching Key ID and environment scope in Apple Developer; do not replace anything again based only on assumption.

Owner recalls selecting “Sandbox” (or a similar development-only option) when creating the APNs key. This makes an environment-scoped key the leading root-cause explanation for the confirmed `BadEnvironmentKeyIdInToken`: the key works with Preview's sandbox endpoint but not Production. Confirm the key's scope in Apple Developer; create/use a Production-enabled APNs key and update only the isolated Production Worker after explicit authorization. No iOS app rebuild is required for a server-side APNs key-scope correction.

**Retry after rebuild (November 26, 2026):** Rebuilt the isolated APNs Worker from `/private/tmp/opencourts-apns-fix` (`npx tsc -p functions/tsconfig.json --noEmit` passed; `git diff --check` passed) and deployed Production Worker version `f49483db-0adc-4928-a026-42191b65edb0`. Requeued exactly one existing unexpired `approved` delivery for the owner's active Production iOS registration; no synthetic event or new notification was created. APNs again returned `BadEnvironmentKeyIdInToken`; the row is failed after one attempt. This confirms the rebuild/diagnostic change is healthy but cannot correct Apple's key/environment authorization. No secret was read or changed. Next step remains verifying the active private key's Production scope (or the key actually activated in Cloudflare) in Apple Developer.

**Owner supplied replacement Key ID and requested activation/retry:** Updated only Production Worker variable `APNS_KEY_ID` from `PL878X442V` to `Q3593PGS2H`; deployed isolated sender version `dcb50a35-55b7-4ff1-9066-6c1b4832d156`. Owner says they had already replaced the APNs private-key secret; agent did not read or edit its value. Requeued exactly one existing unexpired approved notification for the same active Production device. APNs now returns `InvalidProviderToken` (previously `BadEnvironmentKeyIdInToken`), and delivery is failed after one attempt; Apple did not accept it. The environment-specific rejection changed, but JWT validation still fails. Apple defines this response as an invalid provider token or unverifiable signature. Next verify that the `.p8` is the private key for Key ID `Q3593PGS2H`, that its Apple Developer Team ID matches configured `D8Z42UUJXX`, that APNs is enabled for this key, and that its topic restriction includes `us.opencourts.ios`. Do not retry until the matching pair/team/scope is confirmed. No website, Android, or Preview config was changed.

The owner then reported seeing the previous ID in Production configuration. Investigation confirmed the live Worker version `dcb50a35` has `APNS_KEY_ID=Q3593PGS2H`, but the shared checked-in `release/wrangler.apns-production.json` still had the old ID. Updated that Production config to `Q3593PGS2H` so future deploys preserve the new ID. The Preview sandbox config intentionally remains on `PL878X442V`. No additional deploy or retry was needed for this config-only correction; the live Worker already has the new ID.

**Rebuild/retry after config correction:** TypeScript compilation passed and Production APNs Worker redeployed as `233b157c-8f44-4139-839c-88283cff98bb` from the corrected Production config. Wrangler output confirmed `APNS_KEY_ID=Q3593PGS2H`. Retried exactly one existing unexpired approved notification to the active Production iOS registration. APNs returned `InvalidProviderToken` again; the delivery failed after one attempt, and Apple did not accept it. This rules out the stale checked-in Worker config as the current cause. Verify the new `.p8`/Key ID pair, Apple Team ID pairing, and APNs topic authorization before another retry. No secret value or other platform configuration changed.

**Owner corrected the private-key location; retry accepted and received:** Owner reported that the APNs private key had been placed in the wrong Worker. Rebuilt and redeployed the dedicated Production APNs Worker as `aac56dc5-fcfe-42f3-892d-1ffe3f5cdc9a` from the checked-in Production config. Wrangler confirmed `APNS_KEY_ID=Q3593PGS2H`; the private-key value was not read or modified by the agent. Requeued one existing eligible, unexpired approved notification for the active Production device. D1 recorded `sent`, one attempt, and no error, confirming APNs acceptance. The owner confirmed receiving the notification on the phone, completing the targeted Production lock-screen push verification. Preview, website Web Push, and Android settings were not changed.

**Scope constraint from owner:** This issue is iOS only. Website and Android notifications are working and must not be changed. Keep any follow-up to the dedicated iOS APNs sender/registration path; do not change browser Web Push, Android notification behavior, or shared notification preferences.

### P3 — Tapping a delivered iOS notification sometimes does not open the app

**Status:** Owner clarifies two observed outcomes: sometimes tapping opens the app to Inbox; other times the app starts to open and crashes. This is separate from APNs delivery, which is confirmed resolved above. App launch/crash is iOS app delegate/lifecycle behavior. Landing in Inbox can be the app's safe fallback if target validation fails; that path consults backend authorization/session state after launch. Treat these as two potentially distinct client and routing failures until correlated.

The initial delegate-focused assessment below was superseded by the supplied
Build 8 crash reports and the SwiftUI environment-injection diagnosis further
down. The source fix is known; release validation remains open.

**Known iOS evidence:** The handover records a real-device SIGABRT in `NativePushAppDelegate.userNotificationCenter(_:didReceive:)` when UIKit completion ran off-main. The callback was changed to explicit completion-handler form and the tap payload/completion were moved to `MainActor`; earlier Preview game/group tap checks then succeeded. It is not yet established that the currently installed App Store/TestFlight binary includes that fix or that this is the current failure's cause.

**Next:** Compare the installed App Store/TestFlight version/build with the source containing the MainActor delegate fix. For Inbox fallback, inspect the authorized-destination result for the exact notification kind under the active account/session (without logging tokens or identifiers). For a crash, inspect the latest device crash report and confirm the callback completion remains on `MainActor`. Do not alter APNs delivery configuration; maintain iOS-only scope.

**Latest reproduction (November 27):** Owner tapped a Production chat notification; app began opening and crashed before Inbox or chat. Read-only Apple App Store crash aggregation query for bundle `us.opencourts.ios` returned no signatures yet, so this immediate crash is not available there. The repo source has the earlier MainActor delegate-completion fix. Need the newest device `.ips` report to determine whether this is the same delegate crash or a later chat-route/view crash. No backend/APNs change is indicated by this symptom.

Owner confirms the crashing app is the live App Store version `2.0.1` / build `8`. The MainActor notification-delegate completion fix is present in the November 25 source commit, before the workspace was bumped to build 8, so the installed build is expected to contain it; the exact Store archive-to-commit mapping is not independently verified. Physical-device Xcode interaction could not select the attached phone through the available device session, and Apple's crash aggregation has not surfaced this immediate report. Export the crash via Xcode Window → Devices and Simulators → View Device Logs (or Organizer → Crashes) to identify whether the current crash is a recurrence in the delegate callback or a later notification destination/presentation failure.

**Resolved at source / release validation pending:** Owner provided `/Users/bigdataanalalytica/Downloads/ios-app-2026-11-27-072435.ips`, an actual App Store crash report for `us.opencourts.ios` 2.0.1/build 8. It shows main-thread `EXC_BREAKPOINT`/`SIGTRAP` during SwiftUI `EnvironmentValues` lookup and view-graph update, not a backend/APNs failure and not the historical delegate callback crash. The notification sheet did not explicitly inject `OpenCourtsStore`, while chat destination `NativeGameChatView` requires it from Environment. Added `.environment(store)` to the sheet content in `ios-app/ContentView.swift`; Xcode build passed. Crash report's app frame is unsymbolicated; physical tap after a build containing the fix is still required to confirm. Do not change APNs or backend for this crash.

Owner provided five more reports from the same Store build and binary UUID (`ios-app-2026-11-27-072744.ips`, `072551.ips`, `073651.ips`, `073839.ips`, `074726.ips`). Each reproduces the identical main-thread SwiftUI EnvironmentValues assertion. This confirms the failure is repeatable; all samples predate the local source fix. Release validation remains open until a build containing the explicit sheet store injection is tapped on device.

Owner reports one sequence reached Inbox before crashing when the game/chat destination for that conversation was tapped. `072551.ips` records ~67 seconds between process launch and crash capture, consistent with a later navigation failure; its stack exactly matches the immediate-launch reports. The existing explicit `OpenCourtsStore` injection at the notification sheet root covers both direct push destination and fallback Inbox navigation. No separate backend/APNs issue indicated; retest in a build containing the fix remains required.

### P3 — Adam Patel's standalone game join gets a false display-name prerequisite (owner reports resolved)

**Status:** The owner now reports all previous app issues are working, including this issue. Historical evidence and investigation details remain below; no fresh join request was made in this turn.

The identity-mismatch analysis below is a plausible but unconfirmed explanation,
not an established root cause. Do not modify profile names, link accounts, or
merge identities based on that analysis.

**What is known:** The join handler emits this error only when the player resolved from the request's authenticated session has an empty `display_name`. Historical read-only checks found Adam's intended player has a nonblank name and Google identity, the website request succeeded for that player, and at the time of query the player had web sessions but no active iOS session. This strongly indicates the app request is signed into a different OpenCourts player or environment, but the actor on a failed request was not persisted, so the exact mismatch is unknown. Never infer identity or merge accounts based on display name.

**Next:** Correlate the same TestFlight session's `/api/auth/me` player identity with the join request using privacy-safe, short-lived diagnostics. Return/log only a one-way stable correlation hash and whether `display_name` is empty; never log bearer tokens, email, provider subject, or full player ID. Compare native session identity against the invited player, then repair the app's session/account selection or environment routing. Do not rename, merge, or relink accounts without the owner/account holder explicitly identifying the intended account.

Current cause remains a Production identity/session mismatch rather than a differing join rule: the exact same validation path works in Preview. Read-only Production D1 now finds Adam's populated Google profile has two active web sessions and zero active iOS sessions. Across Production, four blank-name players currently have active iOS sessions, including four distinct blank-name players with a session created in the last 24 hours. These aggregate counts support the explanation that the app session is associated with a different/blank Production player, but do not prove which one is Adam's current app session. Safe Production-only logs were added to correlate `/auth/me` and failed join actor using a short one-way player tag, client type, name-presence boolean, and provider kind; no raw player ID, email, provider subject, or credential is logged. A read-only Preview query found no profile matching the exact display name, confirming that the two environments have separate player data; it does not identify Adam's Preview account. Next: compare the safe player tag from Adam's app `/auth/me` with the tag from the website session, then correct the Production account/provider linkage or session mapping based on that evidence. Do not merge identities based only on a display name.

## Resolved Production issues and solutions

| Issue | Root cause | Fix/status |
| --- | --- | --- |
| Inbox and notifications showed “service unavailable” | Production lacked migrations 0036, 0039, and 0040. In particular, chat notification aggregation referenced the missing `game_chat_capacity_access` table, aborting the full inbox query. | Applied only the reviewed missing migrations to Production; migration ledger then had no pending migrations and required schema/triggers existed. Current authenticated inbox GETs return 200; owner confirms inbox works. |
| Preview inbox 503 due malformed chat-unread SQL | `chatAccessSql` had one redundant closing parenthesis after the capacity-access branch. | Removed the extra close; Preview deployment `6b0d828a` returned successful inbox requests and displayed all four unread notifications on simulator. Ensure this exact fix is included in Production artifacts. |
| Native sign-in regressed after moderation rollout | A Production-baseline artifact omitted native auth dispatch and native bearer-session support. | Restored native auth/session plumbing across `functions/lib` and deployed `e7516465`, then added Workers AI binding in `6cb8a410`; later Production deployment `7b2a4b4b` retains those changes. Provider challenge endpoints returned 200. Do not remove env-aware session routing from future overlays. |
| Production moderation fallback could not run | Production Pages deployment lacked the Workers AI `AI` binding. | Added `[env.production.ai]` binding and deployed; currently enabled. Authenticated moderation provider/fallback acceptance remains pending under P1. |
| Production/Test schema drift for membership, capacity, and chat | Production lacked 0036/0039/0040. | Applied the three reviewed migrations; organizer trigger updates, capacity fields, and chat capacity-access table now exist. Membership decision device acceptance remains unverified. |
| Error colors differed between Preview and Production | Bundled styles had diverged. | Live asset comparison confirmed matching light/dark error colors in Preview and Production. |
| Address autocomplete intermittently failed in native app | Production Photon `/api/suggest` intermittently returned 503 while `/api/geocode` worked. | Added iOS-only geocoder fallback. This is source/build work; verify the user's installed TestFlight build includes it. Website/backend was not changed. |
| APNs was disabled in Production | Readiness/sender gates were off. | Enabled Pages native-push gates and sender Worker gates; later owner-confirmed APNs receipt is recorded in P2. |

### Latest Pages regression rolled back — November 27, 2026

The owner reported iOS sign-in stopped working after the latest Production pushes. The three newest Pages Production deployments were `38015c51-2d29-4f09-88bb-a15d7878faca` (source label `99f03f6`), `f2b9eec8-6571-4ddf-a5cb-4c113ba85beb` (no source label), and `03e7d71e-d7a4-4f60-afb9-8407180cab4f` (no source label). Cloudflare's deployment listing does not identify the operator or artifact file contents for these deployments. Their source artifacts were not retained in the local workspace, so attribution beyond the recorded labels is unverified.

Used Cloudflare Pages rollback to restore last documented good deployment `388d237a-baf1-4b0b-9d1d-01d60d790141` (`5a7708c`), which retained the native-auth overlay. Verified live Production `GET /api/auth/me` returns 200 with a signed-out player and Google/Apple available. Google and Apple `POST /api/auth/native/provider/challenge` both return 200 with challenge data. These checks created only normal short-lived provider challenge records. No new build, Git push, secret change, D1 migration, Worker deployment, or account/profile modification was made during the rollback. The three newer deployments remain available as rollback targets.
| Production native push capability reported unavailable despite gates being enabled | Pages Production `vars` are environment-scoped and did not inherit root `APNS_ENVIRONMENT=sandbox`; Production override omitted APNs environment/topic. | Explicitly set `APNS_ENVIRONMENT=production` and `APNS_TOPIC=us.opencourts.ios`; later corrected the key placement on the dedicated sender. Owner confirms enablement and a real phone receipt. Website Web Push and Android remain unchanged. |

## Other follow-ups (not currently confirmed as separate open incidents)

- Group approve/deny and in-app membership request list should be checked on the authenticated app session after the schema repair; previous backend traces did not verify a real decision.
- App Store review-prompt timing was adjusted to wait for meaningful engagement, and the prompt is intended for Play Together too. Confirm the latest iOS build contains this behavior if it recurs.
- The iOS `/api/geocode` fallback for ZIPs such as `22033` is in the current source branch. The owner reports a new iOS build is in App Review; verify the fallback on that build after release.
- Chat error styling parity was verified live; no separate styling issue is open.

## Deployment and investigation rules

1. Read `IOS_APP_HANDOVER.md` and `docs/IOS_FEATURE_PARITY_CHECKLIST.md` before editing. Inspect `git status` and preserve the existing dirty working tree; do not reset or overwrite unrelated user work.
2. Keep Web behavior unchanged for iOS-only issues unless a shared backend cause is demonstrated.
3. For Pages Production, build from the reviewed Production baseline and explicitly overlay required native auth, corrected chat SQL, moderation, and Production `AI` binding. Do not copy arbitrary dirty-tree files wholesale.
4. Treat schema migrations and Pages/Worker deployments as separate release steps. Review the exact migration and remote ledger before applying anything.
5. Use sanitized live telemetry only: method, normalized route, status, safe reason category, booleans/counts. Never log request/response bodies, credentials, secret values, raw tokens, email, or provider subjects.
6. Do not send test chat, join, membership, notification, or APNs events using real Production accounts without explicit owner-controlled action. Do not change/rotate secrets.
7. After each step, record exact files/config/deployment IDs, evidence, and remaining acceptance in this document, the iOS handover, and checklist.
8. Push to Git only as a documented, reviewed separate step; a Production deployment from an emergency overlay is not equivalent to a Git commit or push.


### Chat failure follow-up — November 27, 2026

The owner confirmed the same chat error remained. Sanitized live trace: authenticated `GET /api/games/:id/chat` succeeded; authenticated `POST /api/games/:id/chat` returned 503; `Content moderation provider failed` reported OpenAI `http_401`, then Workers AI `request_failed`; the handler surfaced `auth_503`. The route checks moderation before saving, so this failed request was not persisted. This proves two sequential Production moderation provider failures. OpenAI's configured Production credential is being rejected with 401; its secret value was not read or changed. Workers AI binding/model are present, but the fallback exception needs an internal code to distinguish account/quota, request validation, and platform errors.

Deployed numeric error-code extraction in `12da9c44`. The owner retried against that version and it again returned OpenAI `http_401`, Workers AI `request_failed`, and chat `503`; no error code was exposed by that first diagnostic. Added allowlisted error type/name/status/code fields, still excluding all freeform error text, then deployed Production Pages `d50e8ea3-538e-4ce9-93db-d1212c9b1d92` from source `5a7708c` with documented overlays. Build passed. This remains diagnostic, not a fix. The owner retried on `d50e8ea3`; the endpoint still returned 503 with OpenAI `http_401` and Workers AI `request_failed`. After correcting the local sanitizer allowlist, the captured fallback metadata was `errorType=object`, `errorName=AiError`, with no exposed status/code. The owner then replaced the Production OpenAI key. Redeployed the same verified artifact as `6b5363b5-e4c1-48ce-ba29-32691f18c07a` to activate the new secret. No secret value was read or modified by the agent. The owner reports the same error after the redeploy. Current trace shows authenticated chat reads but no POST on `6b5363b5`, so we cannot yet tell whether OpenAI accepted the replacement key; the old retry state may still be visible. A post-deployment retry request is required. No message, D1 row, or secret was changed by the agent.


### Preview comparison for chat moderation — November 27, 2026

The Preview notes do not show a previously verified live moderation-provider fix. The documented Preview chat issue was malformed `chatAccessSql` from one extra closing parenthesis; that affected chat access/unread SQL and is already corrected in the Production artifact. Preview moderation suites exercised fallback and fail-closed behavior with mocked provider responses, and Preview smoke checks exercised only `/api/auth/me` and `/api/games`; they did not make an authenticated live moderation call. The AI binding was present in Preview and was subsequently added explicitly to Production, but the current Production trace proves its fallback call still fails. Therefore the old SQL fix and AI-binding addition do not resolve the current moderation 503. Production has now deployed sanitized Workers AI internal-code logging as `12da9c44`; the next owner-triggered send is needed to see whether fallback is blocked by an account/quota/model request error.


### Environment-secret comparison — November 27, 2026

The owner reports Preview chat works and believes Preview/Production use the same credentials. Read-only Wrangler secret inventory confirms both the Production and Preview environments have a secret named `OPENAI_API_KEY`; Cloudflare returns only “Value Encrypted”, so this check does not establish that the secret values are identical. Pages secrets are environment-scoped. Production's live moderation request returned OpenAI HTTP 401, which means that request's credential was rejected; a successful Preview chat could still have used Workers AI fallback rather than OpenAI. Preview's documented automated fallback tests mocked provider calls, and no live provider success trace was found in the handover. The Wrangler configuration declares the `AI` binding for Preview and explicitly for Production, but Production fallback has now failed twice. No secret value was read, compared, changed, or rotated. Next: after deployment `d50e8ea3`, capture the safe fallback metadata; only the authorized credential owner can verify whether the two encrypted secret values are identical.


### Diagnostic assessment before a fix — November 27, 2026

No code, secret, or deployment changes were made during this assessment. Current evidence from Production deployment `6b5363b5`:
- Authenticated `/api/auth/me`, chat GET, and notification GET succeed (HTTP 200), which rules out a general iOS session/auth failure for this send.
- Chat POST returns 503 during moderation, which runs before message persistence.
- OpenAI moderation returns HTTP 401 even after the owner replaced the Production key and the current artifact was redeployed. The replacement value was not read or inspected. The Production environment secret exists by name, but its validity/scope remains unverified.
- The Workers AI binding and `@cf/meta/llama-guard-3-8b` request shape are configured. The captured failure is `AiError` with no safe status/code. Cloudflare documents multiple possible AI error classes (request/model, account/plan, quota/capacity), so the name alone is not enough to choose a fix. Preview's prior automated fallback checks mocked provider calls; no live Preview provider trace is documented.

Conclusion: confirmed backend moderation-provider failure; exact cause is not yet established. Next diagnostic should extract only a finite, safe category from the Cloudflare `AiError` message/cause (never log the raw message or chat text), while the credential owner verifies the Production API key's validity and moderation endpoint access in the authorized dashboard. Do not change the moderation policy, fail-open the send, or modify secrets until those causes are distinguished. Cloudflare reference: [Workers AI error codes](https://developers.cloudflare.com/workers-ai/platform/errors/).


### Clarifying the OpenAI 401 — November 27, 2026

The OpenAI `401` does not by itself prove the key string is wrong. OpenAI documents several 401 categories: invalid/incorrect key, requesting-organization or project mismatch, endpoint permissions, and IP allowlist rejection. Because the owner reports the same key works in Preview, an environment-dependent IP allowlist or organization/project context is a plausible explanation; Preview success could also have used Cloudflare fallback instead of OpenAI. The current Production code records only the HTTP status and discards the OpenAI error category, so the precise 401 cause is not yet known. Next read-only diagnostic: parse only an allowlisted `error.type`/`error.code` from the OpenAI JSON error response and log a fixed category; never log response message, key, or request body. Reference: [OpenAI API error codes](https://developers.openai.com/api/docs/guides/error-codes).

### Read-only environment comparison — November 26, 2026

Authenticated Wrangler read-only checks confirmed the latest Production deployment is `6b5363b5-e4c1-48ce-ba29-32691f18c07a` on `main`, source `5a7708c`; the newest Preview deployment is `5adbb02a-b0e3-4f5d-9c8c-a6c258a50aae` on `feature/play-together`, source `89ad527` (about one day old). These are distinct deployments from different source revisions, so Preview behavior alone does not establish that the current Production code path is identical. `OPENAI_API_KEY` exists by name in both environment secret inventories; values remain encrypted and were neither read nor compared. This confirms secret presence, not equality or successful provider use. A filtered live tail is attached to Production `6b5363b5` and waiting for the next chat moderation event; no code, configuration, deployment, or secret was changed during this check. Next evidence needed is a fresh authenticated chat send plus safe provider category fields; do not send a synthetic message on the owner's behalf.

The owner sent a chat message while the filtered tail was active. At 2026-11-27 03:16 UTC, `POST /api/games/:id/chat` returned 503 on Production. Sanitized provider logs show OpenAI `http_401`, followed by Workers AI `request_failed` with only `errorType=object` and `errorName=AiError`; no internal status/code was exposed. The route reported `auth_503`. This confirms the issue still reproduces after the replacement key and redeploy, but does not distinguish the OpenAI 401 category or the Workers AI failure cause. No message body, identity, token, IP, or credential is recorded here. Next meaningful step is improved safe provider error categorization (OpenAI's allowlisted error type/code and Cloudflare's numeric code/status), then one controlled retry; do not change secrets or moderation behavior based on the generic errors alone.

### Safe diagnostic rollout — November 26, 2026

Owner authorized a diagnostics-only Production change. In isolated worktree `/private/tmp/opencourts-prod-diag` based on the current Production source `5a7708c`, `functions/lib/content-moderation.ts` now parses OpenAI's structured error response only into a finite category and inspects Workers AI numeric status/code plus a finite category. The equivalent diagnostic patch is also present in the primary working tree's existing dirty `functions/lib/content-moderation.ts` for review; it is uncommitted and unpushed, and unrelated dirty files were preserved. Logs never include provider message text, submitted content, credentials, identity, or request headers. The Workers AI error message is only examined locally against fixed patterns; the raw text is discarded. The Production config was downloaded from Pages, retaining its Production D1/R2/service/vars and AI binding; no secret values were downloaded or altered. `npm run build:release` and TypeScript Functions compilation passed. First upload `01f6c6ae-a25a-44b8-b33b-7418e63c397b` succeeded while Wrangler ignored an invalid duplicate-table config; it was immediately superseded by the valid-config deployment `03b6ffed-47b3-43dd-972b-976962147500` on `main` from source `5a7708c`. The successful deployment's config parses and retains the Production `AI` binding and Production database. No tests, migrations, message sends, Git commit/push, or secret changes were made by the agent. A log tail filtered to moderation-provider logs is active on `03b6ffed`; owner should send one ordinary Production chat message and report when sent. Inspect only the safe provider fields to determine the next fix.

### Native sign-in regression after diagnostics deployment — November 26, 2026

The owner reports iOS login worked before the latest diagnostic rollout and then showed “Please sign in again.” Deployment `03b6ffed-47b3-43dd-972b-976962147500` had been built from bare baseline `5a7708c` plus moderation diagnostics, omitting the documented native-auth overlay (native challenge/exchange routes, bearer-session handling, and environment-aware session routing). That omission could regress native sign-in; this was a deployment assembly error on my part.

Restored the documented native-auth and feature session-call-site overlay into an isolated Production build while retaining moderation diagnostics and the Production `AI` binding. Release build and Functions TypeScript compilation passed. Deployed Production `85946c10-a44c-4271-aa53-cd60e6f65679` (`main`, source label `5a7708c`). Read-only live `GET /api/auth/me` returned HTTP 200 with Google and Apple available and the expected signed-out response. No secrets, database schema/data, or web auth behavior changed. Owner should retry iOS sign-in once; hold authenticated feature verification until that succeeds. Moderation provider diagnosis remains pending.

### Chat retry after restoring native auth — November 26, 2026

The owner clarified that the chat attempt still displayed the same error; the prior “message was sent” response incorrectly treated the attempt as successful. No matching moderation event was available from that earlier attempt because the filtered Wrangler tail was started afterward, and Pages deployment tail is a live stream rather than a historical query. A new filtered tail is now attached to Production deployment `85946c10-a44c-4271-aa53-cd60e6f65679`, matching `Content moderation` logs only. Do not claim chat is fixed until a fresh attempt returns success and the resulting safe provider trace is reviewed. Moderation provider failure remains open.

### Owner retry trace — Production chat moderation, November 26, 2026

Captured the owner's retry on deployment `85946c10-a44c-4271-aa53-cd60e6f65679`. Authenticated native `POST /api/games/:id/chat` reached the handler, moderation returned OpenAI HTTP 401 with safe category `invalid_credential`, Workers AI fallback failed as `AiError`/`request_failed` without a status or internal code, and the route returned 503 (`auth_503`). The moderation helper runs before persistence, so this failed request did not save the message. Do not log or request credential values. Production OpenAI credential/configuration must be rechecked by its owner; Workers AI fallback is independently unresolved. The live tail was stopped after capturing this retry.

### Owner rotated OpenAI key and redeployed — November 26, 2026

The owner replaced the Production `OPENAI_API_KEY` with a new key. Redeployed the reviewed Production artifact, preserving the restored native-auth overlay, moderation diagnostics, Production bindings, and AI binding, to consume the updated secret: deployment `88050c2b-2512-4c6b-99ed-9b7a89119581` (`main`, source label `5a7708c`). No secret value was read or changed by the agent. Build artifacts were unchanged. A filtered `Content moderation` live tail is attached to the new deployment and awaiting one owner chat retry.

### Chat recovered after Production key replacement — November 26, 2026

The owner retried chat on deployment `88050c2b` after replacing the Production OpenAI key and confirmed the message sent successfully. The preceding retry on `85946c10` had shown OpenAI HTTP 401 with category `invalid_credential`; after the new key was saved and deployment `88050c2b` consumed it, the user-visible failure stopped. This strongly identifies the previous Production OpenAI credential as the cause. The filtered tail was provider-error-only and emitted no event for the successful retry, so provider-level success was not independently logged. Owner confirmation verifies chat is operational. No further credential changes are needed; retain no key values in logs/docs.

### Temporary direct Workers AI fallback probe — November 26, 2026

To isolate the Workers AI failure without weakening the now-working OpenAI path or sending/persisting a chat message, added a temporary `GET /api/moderation-ai-check` route to the isolated Production artifact. It is available only on `https://opencourts.us`, requires an active authenticated session whose player ID is in the existing `MODERATOR_PLAYER_IDS` allowlist, and runs the existing moderation model against a fixed benign synthetic string. It accepts no user text and performs no D1 writes. The endpoint returns only a safe/unsafe decision or allowlisted provider failure metadata. Build passed. Deployed as `4b93f91f-2752-4608-9e87-c307eb435375`; unauthenticated curl returned 401 before any model invocation. To exercise the probe, the owner can open `https://opencourts.us/api/moderation-ai-check` in a browser already signed into the owner moderator account and report the JSON response. Remove this temporary route after one diagnostic result.

The first direct probe returned `{ok:false,category:"request_failed",errorName:"AiError"}`; no status/code was exposed. Cloudflare's current documentation lists `@cf/meta/llama-guard-3-8b` as an available Workers AI content-classification model and documents structured internal error codes, so the model ID is valid in the current catalog ([model](https://developers.cloudflare.com/workers-ai/models/llama-guard-3-8b/), [error catalog](https://developers.cloudflare.com/workers-ai/platform/errors/)). Production configuration has the `AI` binding. Updated the temporary moderator-only probe to report only allowlisted error property names and booleans for cause/request-ID presence, while locally inspecting status/code/description values into fixed categories; no raw error message or identifier is returned. Build passed and deployment `6002fcad-f811-4eae-a7d6-ba66ef637921` is active. One more authenticated probe is needed; then remove the endpoint. Current evidence establishes that the production binding call fails, but not whether the failure is account access, plan/quota, a Cloudflare routing error, or another runtime issue.

The second direct Workers AI probe returned `{ok:false,category:"request_failed",errorName:"AiError",errorFields:["message","name"]}`. No status, internal code, nested cause, or request ID was exposed. Thus we have isolated a failure inside the Production `env.AI.run()` call for valid configured model `@cf/meta/llama-guard-3-8b` using fixed harmless input, but cannot infer account/plan/permission versus Cloudflare runtime/upstream routing from the exposed fields. Cloudflare's public error catalog documents specific codes for common cases, but this invocation did not expose one ([Workers AI errors](https://developers.cloudflare.com/workers-ai/platform/errors/)). Removed the temporary moderator-only endpoint after the probe and deployed clean Production artifact `35941fae-39d1-4527-af6b-8ba21d2b134a`; live unauthenticated check now returns 404, confirming removal. No secrets or chat data changed. Fallback remains unresolved; do not change model or moderation behavior without a Cloudflare account-side diagnostic.

### Workers AI schema correction and Production probe — November 26, 2026

Investigation found a concrete request-format defect: the Production fallback sent `system` plus `user` messages to `@cf/meta/llama-guard-3-8b`, while the current model schema permits `user` and `assistant` roles and requires alternating messages. A Cloudflare REST call using the prior shape returned HTTP 400 / internal code 5006. Updated `workersAIModerates` in the isolated Production artifact to send one `user` message containing the fixed classification instructions and delimited submitted text. No secrets or production data were changed.

Deployed the corrected request and a temporary moderator-only fixed-prompt route, `/api/moderation-ai-check`, to Production `main`; current deployment URL is `https://f7a69bb9.opencourts.pages.dev`. The route requires the existing moderator session, accepts no user-supplied content, performs no D1 writes, and returns only decision or allowlisted numeric/error-name diagnostics. Unauthenticated live request to `https://opencourts.us/api/moderation-ai-check` returns HTTP 401. The owner should open that URL in a browser already signed in with the moderator account and send back the JSON. If it returns `{ok:true,decision:"safe"}`, the Workers AI binding succeeds with the corrected schema; then remove the temporary route and redeploy. If it returns an error, report the exact safe JSON for the next diagnosis. OpenAI key and all secrets were untouched.

Owner returned `{"ok":true,"decision":"safe"}` from the authenticated Production probe. This confirms the configured `env.AI` binding successfully invokes Llama Guard with the schema-valid request. Removed the temporary route and probe helper while retaining the corrected fallback, rebuilt, and redeployed clean Production as `https://6819d3ff.opencourts.pages.dev` on `main`. Read-only live request to the probe path returns 404, confirming removal. No secrets, user messages, or database records were changed. Fallback readiness is verified; chat was not forced through fallback because the OpenAI key currently works.

**Reminder inbox follow-up prepared November 27:** Local source now stores separate 24-hour and 3-hour inbox entries per active confirmed participant and renders them in web/iOS inboxes. Additive migration `0042_game_reminder_inbox.sql` is required; this change is not deployed. Apply the migration before the scheduler Worker update, deploy the inbox API/web bundle, and refresh both Production push Workers for consistent APNs badge counts. New iOS binary needed for native reminder copy. Existing push delivery source is unchanged; no Production data, deployment, or secrets changed during preparation.

**Find Players activity recency prepared November 27:** Local-only implementation adds approximate activity labels on web/Android TWA and iOS. It records last authenticated API use, throttled to one write per player every five minutes, and returns coarse labels only to signed-in viewers of discoverable profiles; it never returns the exact timestamp. New migration `0043_player_last_active.sql` is required before an isolated API/web deploy; iOS needs a new binary. Existing users have no historical timestamp until their next authenticated use. No Production data, migration, deployment, or secret changed.

### Production rollout started — November 27, 2026

Applied only migrations `0042_game_reminder_inbox.sql` and `0043_player_last_active.sql` to Production D1 `opencourts-courts`. The migrations are additive: a reminder inbox table and nullable player activity timestamp. Wrangler confirms no pending migrations; read-only schema checks confirm both additions. No existing player/game/notification rows were inspected or changed, and no secrets were read or changed.

Built an isolated Pages candidate from documented Production baseline `5a7708c`, retaining existing Production overlays and adding only reminder inbox/player activity behavior. `npm run build:release` passed; the existing MapLibre chunk-size advisory remains. Pages and sender Worker deployments are pending. Existing 24-hour/3-hour push delivery continues through the already deployed scheduler while inbox writes are not yet live.

**Live rollout complete (November 27, 2026):** Pages/API/site Production deployment `388d237a-baf1-4b0b-9d1d-01d60d790141` (branch `main`, source label `5a7708c`). Reminder scheduler Worker `opencourts-push-production` version `cff7613f-0e31-4e55-837b-07c47635f612`; APNs badge Worker `opencourts-apns-production` version `5ef2710b-2c8c-48a4-92cc-c198d0f35e67`. Both Workers retain the existing minute cron and were deployed with `--keep-vars`. Secret inventories still list `PUSH_VAPID_PRIVATE_KEY` and `APNS_PRIVATE_KEY`; their values were not read or changed. No production gates or user data were changed. Read-only live checks: site `200`, unauthenticated `/api/players` `401`, unauthenticated `/api/games/notifications` `401`. No synthetic game, reminder, or notification was created. User-authenticated display and the next naturally eligible reminder remain to be confirmed. Native iOS reminder wording still needs a new signed app binary.
