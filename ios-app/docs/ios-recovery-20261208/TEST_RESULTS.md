> Current next-agent entry point: [CURRENT_HANDOFF.md](CURRENT_HANDOFF.md). Source, installed app and durable backup locations are recorded there. Older entries below are chronological evidence.

# Validation

Simulator xcodebuild stages1,2,3,4: BUILD SUCCEEDED in isolated recovery project with existing Google packages. Logs `/private/var/tmp/opencourts-recovery-build-20261208.log`, stage2/3/4 logs same parent. Swift Testing `swift test --disable-sandbox --package-path ios-app`:5/5 PASS, repeated after final sport helper changes. Log `/private/var/tmp/opencourts-recovery-swift-tests-final.log`. Tests cover defaults/persistence, account-wide query contracts, explicit target context, shared count/environment semantics, independent preference decoding.

First signed phone build FAILED: legacy-series alert inserted in wrong nested review scope; fixed scope/state before final build. Final phone build pending at this checkpoint; never count failed build as pass. No phone installed at this checkpoint. `git diff --check` PASS. No remote API/DB writes/deployment.


## Signed build and installation checkpoint
Final signed phone xcodebuild BUILD SUCCEEDED, log `/private/var/tmp/opencourts-recovery-phone-build-final.log`. codesign deep strict PASS. Executable SHA256 `f7661b6252f623fa8f8072aa4af2ee8a7216c695c7089d5bb97d3af397cadb3b`. Installed successfully on iPhone17ProMax00008150-000A1819149A401C, bundleus.opencourts.ios, no uninstall/account-container reset. Launch result recorded separately. Native-only local reconstruction, no commits/push/deploy/Production change.

Persistent recovery package: `/Users/bigdataanalalytica/Library/Developer/Xcode/OpenCourtsRecovery/20261208`. Contains full changed/new source archive, binary tracked patch, restore instructions, copied documentation, build identity and signed ios-app.app. Source archive23files byte-verified against working files before final doc update; refresh follows this checkpoint. Signed copied app codesign verification PASS. Never rely exclusively on /private/var/tmp source/build. User should retain/copy this backup in their normal backup system. No private account data or secrets included.

Phone UI, real login, court/map visual, recurring extension/cancel/DST, permissions, notification/APNs and accessibility acceptance remain unrun in this reconstruction. Do not treat build/install as full regression or Production readiness. Exact old December6 source/artifact was not recovered; this is a new implementation of the recorded contracts.

Physical launch SUCCEEDED via devicectl after successful install. No screen/private account inspection.

Menu/leading-game icon signed build BUILD SUCCEEDED; strict codesign PASS. Logs /private/var/tmp/opencourts-recovery-leading-icons-build.log. Native Menu now receives direct Image asset; My Games decodes actual sport with omitted tennis fallback and shows icon before title. No physical UI visual verification yet.

Latest icon follow-up install and launch both SUCCEEDED on approved phone; executable SHA256 2b1aa6443893f1924b4c38340e9c8bc0e8e29d84d645445e8d58c70c18eaac0a. Menu/game icon visual owner acceptance pending.

## Game-map contrast correction
Shared NativeGamesMap GameMapMarkerView (Feed/My Games/discovery) now explicitly supplies white tint to shared sport icon and fixed sRGB(.07,.25,.20) circle fill. NativeSportIcon accepts optional tint overriding adaptive list sport palette. White/fill computed contrast11.66:1 in both themes. Verdict: PASS for known icon/fill colors; material text bubbles/map surroundings NEEDS VERIFICATION under actual rendering. Full app accessibility compliance not asserted. Build /private/var/tmp/opencourts-recovery-map-contrast-build.log BUILD SUCCEEDED; strict codesign/diff check PASS. Physical light/dark visual acceptance pending; owner screenshots established prior defect, no account data queried. No website/API/Production changes.

Court-map paddle markers and lighting legend: signed phone build BUILD SUCCEEDED, strict codesign and diff check PASS. Owner visual acceptance pending. Source/archive and signed app updated.

Schedule-review friendly label and singular grammar build BUILD SUCCEEDED; diff check PASS. Only NativeModernSchedule source changed for this correction, no backend or schedule plan behavior change. Physical visual acceptance pending.

## Loading audit candidate — December 8
- Device Debug build: PASSED (`/private/var/tmp/opencourts-recovery-loading-build.log`). Initial sandbox build could not access package dependencies; retry with cached-package access succeeded.
- Swift package: 5/5 passed (`/private/var/tmp/opencourts-recovery-loading-tests.log`); these cover sport contracts, not concurrency.
- git diff --check: passed. No behavioral/latency measurement claimed. See LOADING_AUDIT.md for source findings and required acceptance.
- Strict codesign verification passed. Installed on iPhone 17 Pro Max; automatic launch blocked by locked device. Open manually after unlocking. Installed container: /private/var/containers/Bundle/Application/A8D6794B-DD44-43CA-BAB9-EF4570A95985/ios-app.app/.

## Sequential audit — final December 8 result
- Native account/session/map/chat/action tests: 81/81 passed; schedule: 12/12; court loading: 7/7 after updating obsolete test cache key.
- Combined local functional/backend: 425/425 passed, six files. Exact API/web/test sources and expectation corrections: SEQUENTIAL_AUDIT.md. Earlier failed setup/obsolete-expectation logs retained; no API production code edited.
- Device Debug build, strict codesign and git diff --check passed.
- Installed AND launched on iPhone 17 Pro Max. Container: /private/var/containers/Bundle/Application/ED69469C-44C5-4E22-99D9-13D0774CB273/ios-app.app/.
- Current build adds pinned-session/stale-generation attendance guards and concurrent feed/groups pull-to-refresh. The previous installed loading build was confirmed much better by the user; new changes have no new physical latency measurement.
- No website/API/database/Production deployment. Existing canonical checkout/stashes/index preserved. New test worktree retained for reproducibility; never deploy it.

## Address/international continuation
See ADDRESS_INTERNATIONAL_HANDOFF.md for uninstalled candidate changes, fresh public Preview failures, 61 local passing tests, exact source/build paths and next steps. Do not claim international hosted acceptance.

Address candidate device Debug build PASSED: /private/var/tmp/opencourts-address-candidate-build-20261208.log. git diff --check passed. Candidate has NOT been installed; native transport/rendered UI validation remains pending.

### Address Preview follow-up — December 8
- Read-only Preview GET for London suggestions returned HTTP 200 `suggestions: []` with `CF-Cache-Status: HIT`, age 252 seconds. Treat this as cached evidence only.
- Cache-bypass query variants for suggest, geocode, courts, and weather returned Cloudflare HTTP 403 plain text `error code: 1010`, not Worker JSON. This narrows the reproduced 403 to an edge/client policy response but does not identify the exact rule.
- Earlier uncached evidence still reports international London/Tokyo weather and London tennis success, with London pickleball 503. The 503 upstream cause remains unknown.
- No candidate install, source edit, deployment, or account/private data access occurred. Device transport tests and rendered group-location UI acceptance remain incomplete. Details: ADDRESS_INTERNATIONAL_HANDOFF.md.
- Recovery `swift test --disable-sandbox --package-path ios-app`: 5/5 passed. Suite covers sport selection/persistence, membership/account contracts, explicit group context, shared counts/environment, and discovery defaults. It does not test address suggestions or network transport. Xcode's active workspace has one app target and does not point at the recovery worktree; browser lookup could not access the Preview API URLs. Candidate remains uninstalled.
- Isolated recovery simulator `xcodebuild` did not reach compilation: CoreSimulatorService connection failed and Swift package resolution returned `sandbox-exec: sandbox_apply: Operation not permitted`. Command targeted `/private/var/tmp/opencourts-ios-recovery-20261208/ios-app/ios-app.xcodeproj`, simulator `OpenCourts Dual Sport Local Review`, separate DerivedData `/private/var/tmp/opencourts-address-simulator-derived-20261208`. No elevated retry or install was performed.
- After the owner authorized retry, the same isolated recovery simulator build succeeded with approved elevated command execution. A simulator interaction session was opened for simulator UUID `03A1B506-A26E-4D32-B311-07A79A2AB333` and closed without installing or interacting; Xcode's tool requires a device-interaction subagent, and no subagent delegation is authorized by current instructions. The physical device was not targeted. Mobile Safari user agent plus `Cache-Control: no-cache` still returned an empty suggestion body with Cloudflare cache HIT (age ~872 seconds), so no fresh Worker response was obtained.
