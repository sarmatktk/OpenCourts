> Current next-agent entry point: [CURRENT_HANDOFF.md](CURRENT_HANDOFF.md). Source, installed app and durable backup locations are recorded there. Older entries below are chronological evidence.

# Reconstruction progress

Source: /private/var/tmp/opencourts-ios-recovery-20261208, recovery/dual-sport-ios-20261208; base147dbc9. Canonical preserved.

Stage1 local code added: shared sport model/preference model/selector/icon, additive game/group decoding, dual-sport request capability and discovery query context. Stage2 local: sport selection draft and explicit creation payload, account-wide My Groups pagination, shared group detail/list/feed icons. No tests/builds run yet; changes not safe to install. Existing Preview origin/session-isolated storage preserved.

Still required: compile/fix, profile preferences, court/weather/source semantics, target-context checks, schedule/notification/cancellation parity and synthetic tests. No deploy/phone change.

Stages2–4 simulator builds PASS;5SwiftTests PASS. Profile/court/cache/schedule feedback reconstructed. Initial signed-phone build found alert scope error; fixed, final build running. Persistent backup directory successfully created under Library/Developer/Xcode after Documents/Shared writes denied. Source/archive preparation follows final validation.


## Signed build and installation checkpoint
Final signed phone xcodebuild BUILD SUCCEEDED, log `/private/var/tmp/opencourts-recovery-phone-build-final.log`. codesign deep strict PASS. Executable SHA256 `f7661b6252f623fa8f8072aa4af2ee8a7216c695c7089d5bb97d3af397cadb3b`. Installed successfully on iPhone17ProMax00008150-000A1819149A401C, bundleus.opencourts.ios, no uninstall/account-container reset. Launch result recorded separately. Native-only local reconstruction, no commits/push/deploy/Production change.

Persistent recovery package: `/Users/bigdataanalalytica/Library/Developer/Xcode/OpenCourtsRecovery/20261208`. Contains full changed/new source archive, binary tracked patch, restore instructions, copied documentation, build identity and signed ios-app.app. Source archive23files byte-verified against working files before final doc update; refresh follows this checkpoint. Signed copied app codesign verification PASS. Never rely exclusively on /private/var/tmp source/build. User should retain/copy this backup in their normal backup system. No private account data or secrets included.

Phone UI, real login, court/map visual, recurring extension/cancel/DST, permissions, notification/APNs and accessibility acceptance remain unrun in this reconstruction. Do not treat build/install as full regression or Production readiness. Exact old December6 source/artifact was not recovered; this is a new implementation of the recorded contracts.

## Native menu paddle icon
Owner screenshot showed Tennis menu icon visible, Pickleball missing. Custom nested SwiftUI drawing is not represented by native Menu. Added shared template SVG asset PickleballPaddle.imageset; menu Label now directly contains Image asset, and shared NativeSportIcon uses same image. No sport state/API change. Phone build running; visual phone menu acceptance pending.

My Games icon follow-up: NativeScheduledGame now decodes optional stored sport (legacy omission tennis) and row title has trailing shared icon. Applies all existing My Games tabs, account-wide query unchanged. Menu direct asset fix and My Games row change built together; final build/install outcomes follow. No API/website changes.

Owner clarified game sport icons must precede title consistently. My Games rows now use leading actual-sport icon (all tabs); game detail likewise leading; feed already leading. Group names retain trailing icon per earlier product requirement. No data/API change. Shared paddle asset/direct native Menu Image retained. Final build/install follows.

## Game-map contrast correction
Shared NativeGamesMap GameMapMarkerView (Feed/My Games/discovery) now explicitly supplies white tint to shared sport icon and fixed sRGB(.07,.25,.20) circle fill. NativeSportIcon accepts optional tint overriding adaptive list sport palette. White/fill computed contrast11.66:1 in both themes. Verdict: PASS for known icon/fill colors; material text bubbles/map surroundings NEEDS VERIFICATION under actual rendering. Full app accessibility compliance not asserted. Build /private/var/tmp/opencourts-recovery-map-contrast-build.log BUILD SUCCEEDED; strict codesign/diff check PASS. Physical light/dark visual acceptance pending; owner screenshots established prior defect, no account data queried. No website/API/Production changes.

Court finding map: ExploreMapView now observes selected sport and uses shared PickleballPaddle image Marker for pickleball; tennis retains original system tennisball.fill marker. MapLegendRow observes same selection and uses shared paddle for Lighted/Unlighted/Unknown, retaining Center pin and all existing lighting colors. Map identity includes sport to prevent retained wrong-sport annotations. No API/data change. Phone build running, owner visual acceptance pending.

Schedule-review label clarification: owner meant raw API keys, not map labels; no additional map-name/count edits made. Replaced alreadyCancelled/notManaged/pastOrStarted/individualExceptionPreserved/unchanged keys with explicit human-readable labels in NativeModernSchedule review. Unknown future keys use Other unchanged games (no raw internals). Counts and schedule actions unchanged. Singular affected count now1game. Build/install results follow.

## Participation loading follow-up
Independent authorized reads now run concurrently; initial duplicate detail read removed. Final permission recheck and session/lifecycle guards preserved. Post-mutation detail refresh retained. No API/web/schema changes.

## Sequential loading audit follow-up
See [SEQUENTIAL_AUDIT.md](SEQUENTIAL_AUDIT.md) and CURRENT_HANDOFF.md for the five checked items, preserved behavior, narrow fixes and current verification. No web/API/schema release.

## Address/international continuation
See ADDRESS_INTERNATIONAL_HANDOFF.md for uninstalled candidate changes, fresh public Preview failures, 61 local passing tests, exact source/build paths and next steps. Do not claim international hosted acceptance.

## Dec 8 latest handoff update

Website stable Preview revisions and hosted assets are recorded in CURRENT_HANDOFF.md and ADDRESS_INTERNATIONAL_HANDOFF.md. Next immediate action after the owner's Mac restart/readiness message: verify iPhone 17 Pro Max ECID `00008150-000A1819149A401C`, install and launch signed build 13 at the candidate path in CURRENT_HANDOFF.md, and record confirmed results. No install has yet been confirmed. International live API acceptance remains open; prior tennis/weather successes and suggestion/403/pickleball-503 failures remain historical evidence.

## Post-restart install retry — Dec 8

Mac restart did not clear CoreDevice discovery failure. Candidate verified as `us.opencourts.ios` 2.0.6 (13), Team D8Z42UUJXX, executable SHA-256 `b4679273fba52fb41b8d296a1ddfdf0be80f1db88848f7619b003786487f3b5c`. Xcode run-destination listing shows the phone, but `devicectl` timed out and Xcode workspace install session rejected it, listing simulators only. No install/launch occurred. Full evidence is in CURRENT_HANDOFF.md.

## Profile validation visibility — Dec 8

Moved NativeProfileEditor save errors beneath general-location suggestions and used ScrollViewReader to bring the row into view when validation fails. Existing validation and payload/permissions are unchanged. `git diff --check` and isolated Xcode Debug device build passed. Fresh candidate hash/path are in CURRENT_HANDOFF.md. No device install/visual acceptance yet.
