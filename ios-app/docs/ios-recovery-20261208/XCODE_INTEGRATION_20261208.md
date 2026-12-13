# Canonical Xcode integration record — Dec 8, 2026

## Starting state and recovery point

- Canonical checkout: `/Users/bigdataanalalytica/Documents/OpenCourts/ios-app`
- Branch: `feature/ios-performance-reconciled-20261201`
- Base HEAD: `147dbc9478fb64b3388f0ddc320525d71565771e`
- Before transfer, staged and unstaged tracked diffs were empty; the only untracked canonical path was `mobile-search-preview.png`.
- Exact baseline status, branch, HEAD, empty patch files, and a byte-identical copy/hash of `mobile-search-preview.png` are preserved at `/Users/bigdataanalalytica/Library/Developer/Xcode/OpenCourtsRecovery/20261208/canonical-before-xcode-integration/`.
- The recovered iOS overlay patch is preserved as `recovery-native-overlay.patch` in that backup. Original recovery branch/worktree remains at `/private/var/tmp/opencourts-ios-recovery-20261208`, branch `recovery/dual-sport-ios-20261208`, based on the same HEAD.

## Integrated scope

Applied the iOS-only recovered source changes to the canonical checkout so it opens and builds from the existing Xcode project. Added recovery handoff documents and the sport validation harness. The harness lives under `docs/ios-recovery-20261208/swift-validation/`, outside the app's Xcode-synced source folder. Its `NativeSport.swift` fixture is byte-identical to the app's source (SHA-256 `1002d2ade1ef7c84e21fcd1bde385a8355faaf4d34adc952d079cdc8675d0485`). The app source includes dual-sport selection and preferences, tennis/pickleball discovery and profile markers, sport-specific game UI, general-area-only location validation and inline error visibility, and the recovered court/weather and game/group/schedule changes. No website, Worker/API, database, migrations, secrets, or entitlements were changed in this integration.

No branch switch, stash, staging, commit, or push occurred. The pre-existing `mobile-search-preview.png` remains unmodified with the exact original SHA-256 recorded in the baseline folder.

## Verification results

- Xcode `BuildProject`, scheme `ios-app`, canonical workspace: **succeeded** (Dec 8, 2026). Build log: `/var/folders/f9/zp9bxcn162s728_11yqvm6d00000gn/T/ActionArtifacts/F31AA88A-9508-4530-8EBD-875B3785DA07/BuildProject/BuildProject-Log-20261208-145102.txt`; target SDK was `iphoneos`, Debug configuration. This is a device build, not proof of device installation.
- `swift test --package-path docs/ios-recovery-20261208/swift-validation`: **6 tests passed**, including independent sport defaults, Tennis/Pickleball selection, membership/account contracts, explicit group context, shared counts/environment, and street-address rejection. The harness source copy matches the app source hash above.
- `git diff --check`: passed after source overlay.
- Simulator UI: passed on `OpenCourts Dual Sport Local Review`, iOS 27.2. Pickleball was active on launch; the selector showed Tennis and Pickleball; selecting Pickleball left the app running. No account/profile/game mutation was made. Evidence paths and runtime warning notes are in `CURRENT_HANDOFF.md`.
- Physical iPhone 17 Pro Max: not verified. Xcode's cached destinations list showed the phone, but Device Interaction could only target simulators; `devicectl` timed out waiting for CoreDeviceService. No phone install or launch is claimed.

## Local build artifacts

- Signed Debug device app (build 13, Preview API): `/Users/bigdataanalalytica/Library/Developer/Xcode/OpenCourtsRecovery/20261208/address-candidate-prepared/canonical-debug-iphoneos-build13.app`; bundle `us.opencourts.ios`, version `2.0.6 (13)`, executable SHA-256 `7ee0dbba85741535778e041ac427662e48cac8ee3936f9a807496e00f4eca54d`; `codesign --verify --deep --strict` passed.
- Release archive: `/Users/bigdataanalalytica/Library/Developer/Xcode/OpenCourtsRecovery/20261208/address-candidate-prepared/OpenCourts-ios-release-20261208.xcarchive`; archive succeeded from the canonical checkout, version `2.0.6 (13)`, bundle `us.opencourts.ios`; `codesign --verify --deep --strict` passed. It is signed with `Apple Development: Sarmat Khattak (BH5RKWTQUK)` and the local development provisioning profile. The local keychain has no Apple Distribution identity, so this is **not an App Store distribution archive** and no IPA export, upload, TestFlight submission, or App Store submission was performed. Release configuration uses Production endpoints; use the Debug Preview app for QA.
- App Store screenshot agent prompt: `APP_STORE_SCREENSHOTS_AGENT_PROMPT.md`, updated to point at the canonical source and current artifacts. Capture still requires synthetic/demo data and must not create Production account/game/group writes.

## Current worktree state

All recovered source changes remain uncommitted and unstaged on `feature/ios-performance-reconciled-20261201`; `mobile-search-preview.png` remains untracked and unchanged. Review path-scoped diffs before any future staging/commit. Native publishing remains a separate release gate; website/API/database release history is not native release authorization.

## Sport icon contrast follow-up — Dec 8, 2026

Reviewed every native `NativeSportIcon` usage. The four court badges (detail panel, map preview, court row, and detail hero) now pass `Brand.green` through the icon's explicit tint parameter on their lime circle. Simulator review confirmed dark, legible glyphs in light and dark appearance for both tennis and pickleball. The Feed sport selector and Find Games title icons were legible; Feed/My Games content rows were sign-in gated and were not inspected. Other sport icons on ordinary surfaces retain the shared appearance-aware color; the white sport symbol on the dark game-map marker remains deliberate. Xcode `BuildProject` succeeded after the change (log: `/var/folders/f9/zp9bxcn162s728_11yqvm6d00000gn/T/ActionArtifacts/F31AA88A-9508-4530-8EBD-875B3785DA07/BuildProject/BuildProject-Log-20261208-150446.txt`).

Contrast evidence is preserved under `/Users/bigdataanalalytica/Library/Developer/Xcode/OpenCourtsRecovery/20261208/device-evidence/icon-contrast/` (`court-details-light.png`, `court-details-dark.png`, `court-map-dark.png`, `pickleball-details-light.png`).

Rebuilt Release archive: `/Users/bigdataanalalytica/Library/Developer/Xcode/OpenCourtsRecovery/20261208/address-candidate-prepared/OpenCourts-ios-release-20261208-iconfix.xcarchive`; copied bundle `canonical-release-iphoneos-build13-iconfix.app`, SHA-256 executable `a67bb82f1f78cc56a0e7307bbc5e718e7573d73511e9666517ef7ab104becf69`, codesign verification passed. A fresh Debug `iphoneos` build also succeeded and is copied as `canonical-debug-iphoneos-build13-iconfix.app`, executable SHA-256 `eaf0d4d91fdb3a75545bdcf352aef02103f4b1c5f54eb07925ed01242a615405`; codesign verification passed. Both are Apple Development signed; no Apple Distribution identity is installed, so no App Store export/upload is available from this Mac.

The latest status inspection shows separate screenshot work under `MarketingAssets/`, absent from the preserved starting-state inventory: `DesignSources/RenderArtwork.swift` and `Documentation/README.md` are staged; `RenderArtwork.swift` also has unstaged edits; and `ContactSheets/`, `CreativeAssets/`, `Final/`, `RawScreenshots/`, `SafeAreaPreviews/`, and `Scripts/` are untracked. This work was not inspected, edited, staged, or committed as part of this iOS change.
