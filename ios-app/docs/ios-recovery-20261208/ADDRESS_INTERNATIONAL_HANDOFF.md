# Current continuation — address suggestions and international data, December 8

User asked to check autocomplete across the app and international courts/weather, then asked to save everything and provide a next-agent prompt. Resume this task before claiming Production readiness.

## Exact current state

Source: /private/var/tmp/opencourts-ios-recovery-20261208, branch recovery/dual-sport-ios-20261208, HEAD/base 147dbc9478fb64b3388f0ddc320525d71565771e plus UNCOMMITTED reconstructed source. Nothing committed/pushed. Canonical checkout/index and stashes untouched.

Durable archive, patch, docs, manifests and installed signed app: /Users/bigdataanalalytica/Library/Developer/Xcode/OpenCourtsRecovery/20261208. Current archive includes address candidate changes, which are NOT installed. The top-level ios-app.app remains the installed sequential-loading-audit build. BUILD_ID.txt distinguishes both. A full snapshot before this address task is at sibling 20261208-before-address-audit. Do not confuse source archive with installed build source; the snapshot preserves that exact prior overlay.

Installed app: us.opencourts.ios on iPhone 17 Pro Max 00008150-000A1819149A401C; sequential audit build installed and launched. Installed build output: /private/var/tmp/opencourts-recovery-phone-derived-20261208/Build/Products/Debug-iphoneos/ios-app.app. New address candidate builds into a SEPARATE /private/var/tmp/opencourts-address-candidate-derived-20261208/Build/Products/Debug-iphoneos/ios-app.app. Build result is in TEST_RESULTS.md. Do not install old Dec 6 builds.

## Address audit and candidate changes

Existing suggestions found in court search sheets, Find Games location, group discovery, player search/profile, game invitations and both searched/manual game-creation locations. Group create/edit general location lacked suggestions.

Uninstalled candidate changes:
- NativeGroupEditor.swift NativeGroupPublicFields: focused, active, enabled, 350 ms debounced autocomplete with query/cancellation guards. Select generalLocationLabel only; never expose a private street address as group location. Retain free text during outages and 120-character limit. Requires rendered UI acceptance.
- OpenCourtsStore.submitSearch and NativeCreateGame.searchCourts/locateManual retain current place.countryCode when resolving typed searches. Explicit country inference still takes precedence.
- OpenCourtsAPI.suggestions: cancellation must propagate, not launch geocode fallback. Added cancellation guards around transport.
- OpenCourtsAPI: injectable internal baseURL/session initializer for upcoming controlled native transport tests; defaults preserve shared URLSession and Debug Preview / Release Production origins.

No API/backend, website, migrations, secrets or remote configuration changed. Do not publish combined sources. Native functionality and permission/privacy behavior must remain intact.

## Fresh public Preview probes — unresolved issues

Origin: https://feature-play-together.opencourts.pages.dev . No auth/account/private data used; six public checks, plus two geocode fallbacks.

| Check | Observed result |
| --- | --- |
| /api/suggest London, United Kingdom country=gb v=10 | 200, zero suggestions |
| /api/suggest Tokyo, Japan country=jp v=10 | 200, zero suggestions |
| /api/geocode same queries scope=global country=gb/jp v=8 | 403 for both |
| /api/weather London provider=met | 200, 72 periods, Europe/London, WeatherAPI |
| /api/weather Tokyo provider=met | 200, 72 periods, Asia/Tokyo, WeatherAPI |
| /api/courts central London country=gb sport=tennis | 200, 54 elements, Geoapify, not stale |
| /api/courts central London country=gb sport=pickleball | 503 |

These results establish failures at the public Preview surface, not their cause. Determine whether geocode 403 is application validation, provider denial, access/WAF or test-client behavior before changing code. Do not print secrets or credentials. Native fallback cannot be declared working from empty autocomplete alone. Pickleball uses a different court-provider path than international tennis; investigate isolated API Preview if needed, with separate branch and release authorization. User has NOT authorized a new API release or Production operation in this task.

Results saved as audit/opencourts-international-public-preview-20261208.json and audit/opencourts-international-geocode-fallback-20261208.json in durable recovery.

## Tests and next steps

61/61 local API/web geocode/international tests passed across six files; log opencourts-address-international-api-final-20261208.log. Initial court-catalog test run needed an empty .wrangler directory in the new disposable test worktree, then passed; no credentials created. Tests use fake providers/local data and do not prove hosted success.

Test-only worktree: /private/var/tmp/opencourts-dual-sport-audit-20261208, branch test/dual-sport-audit-20261208: API bc66a07b1a2659258db32b71ae74c7c4e1689d67 + src overlay e3471eed9456ba8eb70ab096e912e99782e69abd. Never deploy it. Canonical node_modules is referenced via symlink; no dependency install changed canonical files.

Next: finish native transport tests for suggestion success/empty/error/cancellation, preferred-country/global params, international weather provider and sport-specific court requests; render group create/edit suggestions and all existing address fields with synthetic fixtures; diagnose the hosted failures separately; rerun native regression/build after any fixes. Then install verified candidate only if appropriate, update BUILD_ID/checksums/source archive and current handoff. No latest candidate install has occurred.

Previous audit: 425 functional/backend + 100 native tests passed; user confirmed prior participation loading much better. See SEQUENTIAL_AUDIT.md; these prior passes do not cover the new address candidate changes.

Candidate verification at save: device Debug BUILD SUCCEEDED; diff whitespace check passed. Signed candidate saved separately under durable address-candidate/ios-app.app, NOT installed.

## December 8 continuation — public edge diagnosis

Read-only follow-up from the recovery source checkout (`recovery/dual-sport-ios-20261208`, base `147dbc9478fb64b3388f0ddc320525d71565771e`) reproduced mixed behavior from the stable Preview alias:

- A plain GET to the London suggestion route returned HTTP 200 with `{"suggestions":[]}` and `CF-Cache-Status: HIT`, `Age: 252`. This is an aged cached response and does not establish current handler output.
- Query variants used to bypass that cache, for suggestions, geocoding, tennis/pickleball courts, and weather, returned HTTP 403 with plain-text `error code: 1010`, Cloudflare headers, and no Worker JSON response. This is consistent with a Cloudflare edge/client policy denial; it does not identify the specific rule or client classification. Do not attribute these 403s to application validation or the geocoding provider.
- The prior fresh checks remain useful evidence: London/Tokyo weather and London tennis succeeded; pickleball returned 503. The 503 is an application/Worker-shaped response from the prior probe, but its upstream cause is not known from the saved evidence. Avoid further cache-busting probes from this client until Preview edge access is checked through an approved browser/Cloudflare diagnostic path.
- Source inspection confirms `functions/api/geocode.ts` returns 503 for caught provider failures and backend API dispatch routes `/api/geocode` and `/api/suggest` to the expected handlers. The 1010 response bypasses those JSON error paths.

The native candidate remains uninstalled. Code inspection confirms existing autocomplete call sites remain in place, group creation/edit has a debounced suggestion field that saves only `generalLocationLabel` (never the private street-address field), and typed court searches carry the selected place's country preference. The candidate's injectable `OpenCourtsAPI` transport is present, but no controlled URLProtocol transport test target or synthetic rendered UI acceptance was completed in this continuation. Do not claim native transport/UI acceptance. Do not install over the known-good sequential-audit app until these checks and hosted Preview acceptance are completed.

No source, Worker, website, database, secret, binding, or installed app changed in this continuation. Canonical checkout remains at `147dbc9478fb64b3388f0ddc320525d71565771e`; its only untracked path is the pre-existing `mobile-search-preview.png`. The separate iOS recovery worktree remains on `recovery/dual-sport-ios-20261208` with its existing uncommitted reconstruction overlay. The separate combined test worktree remains test-only and must not be deployed.

Follow-up requested by owner: Xcode's active workspace lists only the `ios-app` application target, and its active project is not the separate recovery worktree. No native unit/UI test target is configured there. The documentation lookup/browser tool also could not access the Preview API URLs (returned “URL is not accessible via this tool”), so there is no approved browser result to clear the edge-policy question. `swift test --disable-sandbox --package-path ios-app` in the recovery worktree passed 5/5 SportRecovery tests; these cover sport/account/group-context/default contracts only and do not exercise suggestions or networking. The candidate was not installed. Remaining concrete steps: have Preview edge access checked in an authorized Cloudflare/browser session; add/run a controlled URLProtocol transport test target in the recovery Xcode project; render and exercise group creation/edit suggestions on an isolated simulator with synthetic data; then repeat international suggestions/geocode/weather and sport-specific courts from that approved client.

Additional isolated simulator attempt: ran `xcodebuild` against the recovery worktree's `ios-app/ios-app.xcodeproj`, scheme `ios-app`, Debug, destination `OpenCourts Dual Sport Local Review`, separate DerivedData `/private/var/tmp/opencourts-address-simulator-derived-20261208`. It stopped before compiling source: CoreSimulatorService connection became invalid, then Swift package resolution returned `sandbox-exec: sandbox_apply: Operation not permitted`. No elevated retry, install, or changes to the active Xcode workspace were made. The recovered project has only the app target; the existing Swift package suite is not an address transport or UI test suite.

Owner's subsequent “do it” authorized retrying that exact isolated build. With approved elevated command execution, the same recovery project/scheme/destination and separate DerivedData built successfully (`** BUILD SUCCEEDED **`). An Xcode simulator interaction session was then opened for simulator `03A1B506-A26E-4D32-B311-07A79A2AB333` and closed without installation or interaction: the tool requires all interaction to be performed by a device-interaction subagent, while current collaboration instructions prohibit spawning subagents unless explicitly requested. The physical iPhone was never targeted. A further Preview suggestion GET with a mobile Safari user agent and `Cache-Control: no-cache` still returned the same empty response with Cloudflare `CF-Cache-Status: HIT` and age about 872 seconds. This remains cached evidence; no Worker response was freshly observed.

Owner then repeated the request, authorizing delegated device interaction. The device-interaction agent recovered the session using its session key, captured SpringBoard hierarchy/screenshot, and attempted to install and launch the candidate on the isolated simulator only. CoreSimulatorService again failed with “connection refused” / “Unable to locate device set”; app remained `NotRun`. The agent closed the session. No physical device was used and no app was installed. Address suggestion UI acceptance remains outstanding pending a functioning simulator service.

## December 8 iOS profile-location privacy follow-up

Read-only inspection found that profile autocomplete normally saved `generalLocationLabel`, but the native geocoding fallback used `display_name` as its title when no general label was decoded. The profile editor also allowed a street-form value to be saved while both discovery toggles were off. Group create/edit accepted arbitrary general-location text, despite the UI instruction to use a general area. These paths submit `generalLocation` to the API; they do not submit the selected court/game address field.

The uninstalled iOS recovery candidate now decodes the geocoder's `general_label`, derives suggestion labels only from a coarse area when a street-form title is detected, filters unsafe labels from profile/group suggestions, and blocks common numbered-street/unit forms in profile and group general-location saves. User-facing validation directs replacement with a city/general area. Court and manual game-location address fields remain available for their intended event-location use. A focused Swift Testing case covers the screenshot-like numbered-terrace pattern using synthetic data, an apartment, a city/state, and a ZIP code.

Verification: `swift test --disable-sandbox --package-path ios-app` passed 6/6. Isolated Xcode Debug Simulator build passed with `** BUILD SUCCEEDED **` using DerivedData `/private/var/tmp/opencourts-ios-address-privacy-derived-20261208`; the default sandbox first blocked package resolution, then the authorized retry succeeded. No app was installed. The phone still has the earlier sequential-audit app; the previously saved address candidate also predates this privacy follow-up. Rebuild/repackage the candidate before any future installation review.

This is a client-side mitigation, not server enforcement. The API's current profile PATCH handler stores the submitted `generalLocation` string; the separate API privacy candidate must be reviewed and deployed through its own Preview authorization path before treating legacy or other-client data as protected. The street-form check is a defensive heuristic, so server-side normalization remains necessary. No API, website, database, or Production change was made.

Recovery packaging note: updated source archive and tracked-source patch are staged at `/private/tmp/reconstructed-native-source-location-privacy.tar.gz` and `/private/tmp/native-tracked-changes-location-privacy.patch`. Attempts to copy these into the durable recovery directory blocked; the previously archived files and checksums remain unchanged. Copy the staged files and refresh checksums before another agent restores from that archive.

## December 8 continuation — visible profile action and physical phone unavailable

Website Preview commit `0bc9de1aefba36df37b47eb7de5f9f9e60cc8fd6` on `feature/web-player-profile-navigation-20261208` styles “View profile” as a high-contrast green button. Preview build/typecheck and `git diff --check` passed; branch push succeeded; Cloudflare Pages check `810c1053-2235-4d95-8c3b-9e977280fd4f` completed successfully. The branch URL `https://feature-web-player-profile-n.opencourts.pages.dev/play-together/players` returned HTTP 200 and serves updated CSS asset `assets/index-BbX2bDiH.css`. The stable alias and Production remain unchanged.

Owner explicitly requested installing the address candidate on their phone. Exact signed candidate: build 13 (`us.opencourts.ios`) at `/private/var/tmp/opencourts-address-candidate-derived-20261208/Build/Products/Debug-iphoneos/ios-app.app`; executable SHA-256 `1bb1bae629a98ff6f74dd003bb7764cb6a269bf3e26789aa8d89720f124e1223`. Source review confirms profile PATCH rejects street-address-shaped values and sends only `generalLocation`; group creation rejects street addresses and suggestion selection writes only `generalLocationLabel`. Xcode discovery listed simulators only; `xcrun devicectl list devices --timeout 10` timed out for physical iPhone ECID `00008150-000A1819149A401C`. No install, launch, or app-data change occurred. Do not claim installed or use a different build/simulator. Transport tests, rendered address-form UI acceptance, and fresh international Preview API acceptance remain unresolved.

### Physical-phone install retry

Owner asked for another install attempt. The exact signed build 13 candidate identity and executable hash matched the prior handoff. Xcode could not select the physical iPhone 17 Pro Max (`00008150-000A1819149A401C`) and returned only simulators; `devicectl list devices --timeout 25` failed because CoreDeviceService did not initialize. No install/launch or app data change occurred. Retry after the phone is connected, unlocked, and trusted by this Mac.

### December 8 privacy follow-up

The website-only privacy fix is now committed/pushed as `a0f140ac01e3ca9a65f31be9f1cfab1a6d1b4fd7` on `feature/web-player-profile-navigation-20261208`. Preview build and typecheck passed; the hosted branch bundle `assets/index-CvrxUNd3.js` includes the new selection-before-save guard and copy that excludes street addresses. Chromium E2E was attempted but macOS denied browser startup, so no browser-level form acceptance is claimed. Website Preview does not update the Worker.

Separate API candidate branch `fix/api-player-location-privacy-20261208` is based on `50cd802fc5c52be3ceb140ae85e09b9ca7e518a9`. It validates submitted profile locations with the coarse public-location helper and returns sanitized values from `/api/auth/me`; existing player discovery and invitee projections also sanitize. No migration is required. `npm run typecheck:api` passed. The focused public-location unit file passed; auth integration tests returned HTTP 503 across many pre-existing cases in this local harness, including the newly added endpoint checks, and need diagnosis before acceptance. No Preview or Production Worker deploy occurred.

With the phone said to be connected, a destination-specific Xcode build completed, but `devicectl list devices --timeout 12` still timed out initializing CoreDeviceService. An `xcodebuild install` reported success while staging products only; it did not prove physical-device installation. The build 13 candidate remains uninstalled. No app data was changed.

### Website Preview follow-up — Dec 8, 12:02 PM ET

The stable Preview branch is `feature/play-together`. The earlier hosted bundle `assets/index-CvrxUNd3.js` was confirmed to show the new discovery UI, and the owner's 12:01 screenshot confirmed typed `Fairfax` was falsely rejected. Website-only commit `a7edc10` (pushed to `feature/play-together`) now allows typed city/area/ZIP strings, still rejects common street-address patterns in the account form, and updates the help/error copy. It also removes the redundant “View profile” CTA: the display name alone is a button that opens the profile, with hover underline removed. Preview build and diff whitespace check passed. At the first check after push, stable Preview still served the preceding bundle; confirm Pages propagation and inspect its hosted JS before claiming the fix is available. No Worker/API, database, native, or Production changes were made.

## Latest continuation status — Dec 8, 2026

### Website stable Preview update

The stable Preview branch is `feature/play-together`; its worktree is `/private/var/tmp/opencourts-player-profile-stable-preview-20261208`. Website runtime commits `75e99ed` and `c24c8a6`, plus documentation commit `f8b7aba138fb8c057414fdc6e41d53cc5d2abd49`, are pushed. Hosted Preview at `https://feature-play-together.opencourts.pages.dev` returned HTTP 200 and served `index-VwBHip1c.js` and `index-V_HyRUBk.css`. The current Preview includes player-name profile navigation, no redundant profile CTA or hover underline, sport identity icons, game-title sport icon, and management/series layout refinements. This is not a Production release and contains no Worker/API or database deployment.

### iPhone install after restart

Candidate: `/private/var/tmp/opencourts-player-icons-device-derived-20261208/Build/Products/Debug-iphoneos/ios-app.app`; `us.opencourts.ios`, version `2.0.6` build `13`, Team ID `D8Z42UUJXX`, executable SHA-256 `b4679273fba52fb41b8d296a1ddfdf0be80f1db88848f7619b003786487f3b5c`. Target: iPhone 17 Pro Max ECID `00008150-000A1819149A401C`. Previous device installs failed at CoreDeviceService discovery timeout; the candidate remains uninstalled unless a later verified install record is added. After Mac restart and owner confirmation, rediscover the exact device and install/launch this candidate; record device visibility, install and launch result. Do not interpret Xcode staging as a successful install.

### International address/weather/courts results and open work

Preserve earlier findings as historical: international tennis and weather checks worked; London pickleball courts returned 503; international suggestion Preview calls were empty when served from cache, and a cache-busting geocode attempt returned 403/Cloudflare 1010. No fresh international acceptance is established by the current website Preview verification. Continue diagnosis in isolated Preview, keep website/API/database/iOS operations separate, and do not deploy Worker or migrate databases without their separate authorization and recovery plan.

### Post-restart phone retry — Dec 8, 2026

After owner-confirmed Mac restart, the candidate's bundle/version/build/signature/hash were rechecked and matched the current handoff. Xcode's run-destination list showed a physical iPhone 17 Pro Max, but CoreDeviceService timed out on `devicectl list devices` and direct install. Xcode's workspace device-interaction session rejected ECID `00008150-000A1819149A401C` (“Cannot select specified device”) and listed simulators only. `xcdevice list` also reported CoreSimulatorService connection refused. No installation or launch occurred. The blocker persists after the restart; keep international/API work separate and resume the install when the physical device becomes selectable by the install service.

### Additional install retry — Dec 8, 2026

Owner asked for another attempt. CoreDevice timed out again; Xcode's workspace session rejected the target ECID and exposed simulators only. `system_profiler SPUSBDataType` showed no connected iPhone/Apple Mobile Device entry, so the Xcode phone destination may be stale. No install/launch occurred. Reconnect and unlock/trust the phone, then rediscover before retrying the signed candidate documented above.

### Retry after phone reconnect — Dec 8, 2026

CoreDevice still timed out. Xcode's display name “iPhone 17 Pro Max” resolved to simulator UUID `11908A32-5B67-4F1A-BBC8-72C58F25911A`; targeting physical ECID `00008150-000A1819149A401C` was rejected. No install/launch was performed. USB enumeration did not show the phone. Reconfirm a data-capable cable/port and trust pairing, then require fresh ECID discovery before installing the documented signed candidate.

### Retry after Xcode remove/reconnect request — Dec 8, 2026

After the requested remove/reconnect step, `devicectl` still timed out at CoreDeviceService and the Xcode workspace session rejected the physical ECID, listing simulators only. No installation or launch occurred; candidate remains untouched.

### Latest device check — Dec 8, 2026

USB enumeration still showed no connected iPhone; `devicectl` timed out. Xcode may list a stale physical destination, while its device window has no unpairable entry and session targeting the ECID has failed. No install/launch occurred; candidate remains untouched.

### Retry after pairing instructions — Dec 8, 2026

CoreDevice timed out again; Xcode's destination list shows the phone label, but its install session rejects physical ECID `00008150-000A1819149A401C` (simulators only). No install or launch occurred.

### Latest retry and Device Hub note — Dec 8, 2026

CoreDevice timed out again and Xcode rejected the physical ECID; no install/launch occurred. Xcode 27's pairing UI is Device Hub (run-destination menu > Manage Devices… or Xcode > Open Developer Tool > Device Hub). See Apple's current guide: https://developer.apple.com/documentation/Xcode/managing-your-simulated-and-physical-devices-in-device-hub .

### Latest Device Hub retry — Dec 8, 2026

CoreDevice timed out again; Xcode rejected the physical ECID in its workspace session (simulators only). No install/launch occurred.

### Latest direct install retry — Dec 8, 2026

Xcode's destination list still shows iPhone 17 Pro Max, but `devicectl` list and direct install to physical ECID `00008150-000A1819149A401C` both timed out waiting for CoreDeviceService. No installation/launch occurred.

### Fresh clean build — Dec 8, 2026

Isolated recovery project clean build succeeded after SwiftPM sandbox denial on the first attempt and approved elevated retry. Command used `xcodebuild -project ios-app/ios-app.xcodeproj -scheme ios-app -configuration Debug -sdk iphoneos -derivedDataPath /private/var/tmp/opencourts-ios-clean-build-20261208 clean build`. Signed artifact: `/private/var/tmp/opencourts-ios-clean-build-20261208/Build/Products/Debug-iphoneos/ios-app.app`, `us.opencourts.ios` 2.0.6 (13), Team `D8Z42UUJXX`, executable SHA-256 `1450dd13157ffcc22eee3528e1a2df8b64285b56052150a597d23deced5133ec`. Build only; no device install/launch.

### iOS install attempt after visible profile validation update — Dec 8, 2026

Tried direct installation of the fresh device build to physical iPhone ECID `00008150-000A1819149A401C`. `xcrun devicectl device install app` failed before device communication with `Timed out waiting for CoreDeviceService to fully initialize`. No install or launch occurred. The signed build 13 candidate remains at `/private/var/tmp/opencourts-ios-clean-build-20261208/Build/Products/Debug-iphoneos/ios-app.app` (SHA-256 executable `7c94defd1cecbc18af2320cd890986d71670fea69d030ae690c2913e1663b48f`).

### International Preview verification and pickleball catalog finding — Dec 8, 2026

Read-only extended Preview health check passed courts and weather for all 14 international cities (28/28 checks). London returned 54 tennis courts and 72 future weather periods. International geocoding resolved London to Greater London, England; address suggestions returned HTTP 200 but zero results for London, Paris, and Tokyo. London pickleball query returned two OSM records tagged for pickleball; tennis query returned 54 records. The endpoint response does not establish D1 fallback behavior by itself.

The monthly GitHub workflow `.github/workflows/refresh-court-catalog.yml` refreshes U.S. regions only and filters/imports tennis into `tennis_courts`. It does not populate pickleball D1 data. Existing importer's removal calculation means a pickleball-only feed must not be run through it as-is. Implement any pickleball D1 catalog/fallback as a separately reviewed API/data change with sport-aware import and query semantics. No workflow, source, D1, Preview deployment, or Production change was made during this check.

### Pickleball D1 catalog/fallback follow-up — Dec 8, 2026

Prepared API/data candidate branch `feature/pickleball-court-refresh-20261208` at `/private/var/tmp/opencourts-pickleball-catalog-refresh-20261208`, based on dual-sport API candidate `4dd16bb4bf6abd5cc12dd753f887b8419cd36d7a`. Sport-aware API logic in that candidate queries D1 for the selected sport and falls back to Overpass when D1 is missing, unavailable, or empty; international tennis retains its broader bundled/D1/Geoapify/Overpass chain, while international pickleball uses D1/Overpass. The monthly refresh change includes US tennis and pickleball across all five regions, hash/completeness reconciliation, 25% overall change and 2% deletion limits, and a read-only schema gate for `court_sports`. It does not apply the required schema migration. `npm run typecheck:api`, changed-script syntax checks, and `git diff --check` passed. No tests, D1 operation, deployment, commit, or push occurred. Migration chain 0045–0049 and both environment migrations remain separate review items.

Pickleball court refresh resilience follow-up: API unexpected international failures now return a bounded retryable 503 instead of escaping the Pages handler. International persistent-cache writes are best-effort, so a KV outage does not turn successful court results into an error. Website and iOS court-search callers already catch lookup errors and keep their screens open; iOS retains cached results. API typecheck, changed script syntax checks, and diff whitespace check passed. No native/device, Preview, migration, D1, Production, commit, or push action was performed.

Production readiness sequencing update: reviewed the pickleball court API/catalog branch; it remains uncommitted/unpushed and depends on broader dual-sport API candidate revision `4dd16bb` with migration chain 0045–0049. Read-only Preview migration listing could not authenticate because this process has no `CLOUDFLARE_API_TOKEN`. No secret values were read, no migration was applied, and both databases' current statuses remain unverified. Resume with owner-authenticated Wrangler access, Preview first.

Credential setup clarification: GitHub Actions repository secrets supply the monthly workflow's `CLOUDFLARE_API_TOKEN` and account ID, but are not injected into this local Xcode command process. Cloudflare Worker runtime secrets are distinct from Wrangler CLI authentication. Read-only `wrangler whoami` reports the saved local OAuth login expired and unable to refresh non-interactively. No token values were read, copied, printed, or requested. Retry the Preview migration list from the owner-authenticated normal Terminal Wrangler session described in the recovery docs.

Owner-requested auth retry: `npx wrangler whoami` still reports expired saved OAuth and inability to refresh in this non-interactive shell. Read-only Preview migration listing did not execute because `whoami` failed first. `wrangler login` could not start interactively because PTY allocation is denied in this execution environment. GitHub Action secrets are separate and are not present in this process. No credential values were accessed and no remote mutation occurred.

Read-only migration status Dec 8: Preview `opencourts-dev` is applied through 0050 with `court_sports` present; Wrangler reports no unapplied migrations. Production `opencourts-courts` is applied through 0048 and only 0049 is pending; `court_sports` is absent. Current private Production export: `/private/tmp/opencourts-production-preflight-20261208.sql`, mode 0600, SHA-256 `74b7fe70051206820518dee82e6cdf94fd6cd9926363aa87b02b2bfcbbb276f6`. Candidate source omits 0050 even though Preview has it; the migration file is on separate branch `fix/dual-sport-occurrence-settings-api` commit `3e3104a`. No migration or deployment occurred. Align API/migration source before Preview verification or Production migration.

Correction after aligning to Preview source: read-only Production migration listing from `feature/pickleball-court-refresh-aligned-20261208` shows both 0049 and 0050 pending. The earlier 0049-only output was from a stale checkout missing 0050 and is not release-authoritative. No migration was applied; Production remains applied through 0048 with `court_sports` absent.

Preview court/fallback gate: D1 contains 103 tennis and 3 pickleball catalog rows; stable Preview API returned sport-matched HTTP 200 rows for both at Washington, DC coordinates. On aligned branch `feature/pickleball-court-refresh-aligned-20261208` (base 3e3104a, includes migration 0050), `npm run typecheck:api` passed and focused court catalog + dual-sport tests passed 24/24, including both-sport D1 empty/error fallback and 503 handling when both D1 and Overpass fail. Five-region synthetic manifest/import dry-run passed without remote writes; workflow YAML/Node syntax and `git diff --check` passed. Workflow guards Production run to `main` and performs read-only schema checks. No Preview Worker deployment/migration or Production migration/write occurred.

## Canonical Xcode integration update — Dec 8, 2026

The recovered native source is now integrated into the canonical Xcode checkout at `/Users/bigdataanalalytica/Documents/OpenCourts/ios-app`, branch `feature/ios-performance-reconciled-20261201`, base HEAD `147dbc9478fb64b3388f0ddc320525d71565771e`. The exact pre-transfer canonical state and overlay patch are backed up under `/Users/bigdataanalalytica/Library/Developer/Xcode/OpenCourtsRecovery/20261208/canonical-before-xcode-integration/`. Xcode Debug device build and custom simulator UI verification succeeded; the standalone sport/privacy harness passed 6/6. Physical iPhone install remains unverified because CoreDevice timed out and Xcode Device Interaction exposed simulator targets only. A locally signed Release archive exists, but only Apple Development signing is installed, so it is not an App Store distribution archive. See `XCODE_INTEGRATION_20261208.md` and `CURRENT_HANDOFF.md` for exact verification/artifact details.

Native visual consistency follow-up: all four court sport badges now apply the same explicit dark `Brand.green` tint on their lime circle for both sports. Simulator review confirmed both sports in light and dark appearances; the map marker remains intentionally white on dark green. The updated Release archive is available under the recovery `address-candidate-prepared/` folder and is Apple Development signed. Details and screenshots are in `XCODE_INTEGRATION_20261208.md` and `CURRENT_HANDOFF.md`.
