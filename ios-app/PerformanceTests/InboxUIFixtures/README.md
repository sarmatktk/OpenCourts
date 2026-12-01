# Isolated Inbox UI checks

These fixtures support interactive testing of the real SwiftUI Inbox on an iPhone
simulator. They are test tools, not an app launch mode shipped in normal source.
No real account, notification, authentication provider or remote API is needed.

1. Read the deployment architecture/workflow and inspect the worktree. Keep the
   source being tested stable until restoration completes.
2. Run `python3 PerformanceTests/InboxUIFixtures/server.py`. It listens only on
   `127.0.0.1:8787`. Config, notification state and request logs live under
   `/private/tmp/opencourts-inbox-ui/`; remove/reset that synthetic state when
   starting a fresh scenario. Do not use real payloads or credentials.
3. Run `python3 PerformanceTests/InboxUIFixtures/harness.py apply`. It backs up
   NativeAccount.swift and temporarily replaces only the credential-store boundary.
   Anchor assertions and SHA256 checks prevent partial application or restoration
   over changed source. This must be restored even if testing fails.
4. Build/install with Xcode device-interaction tools on a simulator, passing
   `OPENCOURTS_NATIVE_API_ORIGIN=http://127.0.0.1:8787` and
   `OPENCOURTS_INBOX_UI_FIXTURE=1`. The adapter additionally requires Debug,
   simulator and a loopback origin. Use per-launch arguments
   `-OpenCourts.biometricSessionUnlock NO` to avoid touching biometric preferences.
   `/api/push/native/settings` intentionally returns503, preventing push installation
   Keychain reads or registration. Do not enable push or use real sign-in flows.
5. Capture UI hierarchy/screenshots and request timestamps for each scenario.
   Wait through the full30-second interval when checking polling ownership. Use
   the current hierarchy's hit points for interaction. Distinguish initial entry,
   explicit refresh, timer, navigation return and foreground requests.
6. Stop the app/session, restore with
   `python3 PerformanceTests/InboxUIFixtures/harness.py restore`, then build the
   normal app again. A hash mismatch must be investigated; never overwrite other
   edits to force restoration. Stop the fixture server and restore the original
   destination/appearance. Keep raw logs/screenshots outside the repository.

The fixture config controls `get_status`, `fail_id`, `detail_status` and `delay`.
Notification state can be reset between scenarios; use atomic file replacement
for external config/state updates. Read POSTs change only these local JSON rows.
The harness backup/state lives under `/private/tmp/opencourts-inbox-ui-harness/`.

Check root/community/Inbox ownership; pushed settings and revoked destinations;
background/re-entry; single-read confirmation; bulk partial failure without replay;
chat exclusion; GET failure and explicit retry; active/unread/history filters; and
light/dark layouts. Record results in IOS_PERFORMANCE_IMPLEMENTATION_TRACKER.md
and IOS_PERFORMANCE_ANALYSIS_HANDOFF.md. Fixture success cannot establish real
Keychain/biometric/provider behavior, APNs delivery or physical-device performance.
