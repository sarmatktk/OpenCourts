> Current next-agent entry point: [CURRENT_HANDOFF.md](CURRENT_HANDOFF.md). Source, installed app and durable backup locations are recorded there. Older entries below are chronological evidence.

# iOS source recovery — December 8, 2026

## Status
Recovery audit completed. No phone installation, app deletion, data reset, remote deployment or account-data inspection performed. Do not install canonical147dbc9 as the completed dual-sport app.

Canonical checkout is feature/ios-performance-reconciled-20261201 at147dbc9478fb64b3388f0ddc320525d71565771e. Staged and unstaged tracked files empty; existing untracked ios-app/mobile-search-preview.png preserved. All existing worktree registrations/stashes preserved.

New recovery worktree /private/var/tmp/opencourts-ios-recovery-20261208, branch recovery/dual-sport-ios-20261208, base147dbc9478fb64b3388f0ddc320525d71565771e. Attempt to create Documents/OpenCourts-Recovery was denied by macOS even with elevated execution. No existing product worktree modified. /private/var/tmp is a recovery workspace, not a guaranteed backup: retain durable reviewed source/patch externally before future cleanup.

## Findings
December6 /private/tmp product worktrees, docs and signed artifacts are absent. Native branches still reference147dbc9; latest native work was uncommitted. Unreachable Git objects contain no NativeSport or CommunityModels.swift source. Existing stashes are older and untouched. Scoped searches of Documents/Desktop/Downloads and Xcode directories found no CommunityModels.swift/NativeTargetSportContext.swift or dual-sport source patch/archive. tmutil listlocalsnapshots / returned no local snapshots. No private session logs, credentials, account data or messages inspected.

Two surviving Xcode physical Debug products are dated December6 19:46 and20:25, before final22:09 build. Neither is the approved final artifact. Do not reinstall as latest. devicectl file-copy help supports data/group/temp/crash domains, not installed application bundle recovery. No app container read attempted.

Last known final artifact executable SHA25676e8d4c9db2779a15ecb58a5f744b6428d48db78357b03f2f3112016cff437fc, prior path /private/tmp/opencourts-my-groups-phone-derived-20261206/Build/Products/Debug-iphoneos/ios-app.app. Previous install/launch succeeded December6 on iPhone17ProMax00008150-000A1819149A401C, bundleus.opencourts.ios. Current installed state not assumed or read.

## Missing source scope
Native base147dbc9 plus changes to Models.swift/OpenCourtsAPI.swift/OpenCourtsStore.swift and native AppDesign,CommunityAPI,ContentView,NativeAccount,NativeCommunityLists,NativeCreateGame,NativeGameParticipation,NativeGamesMap,NativeGroupEditor,NativeModernSchedule,NativeNotifications,NativePushRouting,NativeScheduleModels,NativeSeriesContinuation,NativeSeriesManagement,PlayTogetherView. New CommunityModels.swift,NativeTargetSportContext.swift,PickleballPaddle asset,Package.swift,SportTests. Must preserve independent sport consent, sport-bound proofs/cursors/templates, wrong-sport rejection and account/session stale-response guards; Debug must use isolated Preview origin/session service. Never restore Preview credentials by copying account data.

Final incremental changes: combined account My Groups scope=all with cursor before/next; sport-query helper excludes all-sport scope; create picker remains sport-filtered; personal feed group shortcut mixed; detail icon follows group name; consistent tennis ball/filter paddle and adaptive colors; occurrence edit backend compatibility; cancellation acknowledgment feedback and modern schedule routing.

## Safe continuation
Recover a saved source folder/patch or exact approved signed app matching above hash from owner backup if available. A source restoration must be reviewed in isolated worktree, build/test verified and preserved durably. Exact signed app can satisfy reinstall after signature/provisioning validation but does not recover maintainable source. Otherwise treat as full native reimplementation with explicit parity acceptance, never claim old source plus small patches is equivalent. Existing phone app/data preserved until verified candidate exists.

Website/API source is committed and remains recoverable: web e3471eed9456ba8eb70ab096e912e99782e69abd, API bc66a07b1a2659258db32b71ae74c7c4e1689d67. Last recorded Preview Pages bfada6e7-ceb1-41b0-96b4-f236d18f4699, API53ee0ef5-321c-4a5f-9b48-b30961ee2fcc. These are historical December6 evidence, not a fresh hosted verification. Stable review URL https://feature-play-together.opencourts.pages.dev . No Production authorization or changes.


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

## Sequential loading audit follow-up
See [SEQUENTIAL_AUDIT.md](SEQUENTIAL_AUDIT.md) and CURRENT_HANDOFF.md for the five checked items, preserved behavior, narrow fixes and current verification. No web/API/schema release.

## Address/international continuation
See ADDRESS_INTERNATIONAL_HANDOFF.md for uninstalled candidate changes, fresh public Preview failures, 61 local passing tests, exact source/build paths and next steps. Do not claim international hosted acceptance.
