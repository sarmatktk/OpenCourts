# OpenCourts App Store artwork

Prepared 2026-12-08 from the current iOS app and existing OpenCourts brand assets. The app helps local tennis and pickleball players find nearby courts and community games. The sets lead with court discovery, court details, and finding a game, followed by location search, map, and court-list screens.

## Deliverables

- `Final/iPhone/en-US/`: eight portrait screenshots, in numbered display order, 1206 × 2622 px.
- `Final/iPhone/Pickleball/en-US/`: two additional screenshots showing the actual Pickleball sport mode and its nearby map/list.
- `Final/iPad/en-US/`: three portrait iPad screenshots, in display order, 2064 × 2752 px. They use a separate iPad composition and real iPad layouts.
- `Final/iPhone/Community/` and `Final/iPad/Community/`: Tennis Groups and Tennis/Pickleball Players screens for both device categories. The Players screens show the app's actual sign-in gate because player listings require authentication.
- `Final/OtherSupportedDevices/iPhone-Duo/Outer/en-US/` and `.../Inner/en-US/`: four portrait screenshots for each Duo display, at 1398 × 2034 and 2007 × 2853 px.
- `CreativeAssets/Header/`: 3840 × 1646 px Product Page Header.
- `CreativeAssets/SearchResults/`: Search Results versions at 3840 × 2560 and 1920 × 1280 px.
- `CreativeAssets/Universal/`: 5244 × 2950 px universal creative artwork.
- `RawScreenshots/`: untouched existing images and captures from this task.
- `DesignSources/RenderArtwork.swift` and `DesignSources/RenderCommunityAndDuo.swift`: editable AppKit renderers; read actual app screenshots and the approved OpenCourts logo.
- `SafeAreaPreviews/`: review-only copies with safe-area rectangles. Do not upload these.
- `ContactSheets/`: screenshot sequences, community and Duo device sets, and creative-assets review sheets.

The files are PNG, RGB, embedded sRGB, and have no alpha channel. All final screenshots use the Apple 1206 × 2622 iPhone and 2064 × 2752 13-inch iPad portrait sizes. No landscape composition is included because the app is presented in portrait.

The tennis/multisport iPhone sequence has eight images and the separate Pickleball-mode sequence has two. The iPad sequence has three core images plus separate Tennis Groups and Tennis/Pickleball Players community comps. Duo has four images for each outer and inner display. All screenshot comps use the larger OpenCourts logo and wordmark requested during review.

The Product Page Header and Search Results artwork now call out Tennis and Pickleball together and show captured Tennis Groups and Pickleball court screens. The existing legacy feature graphic in `RawScreenshots/Existing/Legacy/OpenCourts-iOS-feature-graphic.png` informed the brand and product-showcase framing.

## Capture and fidelity notes

The app was run in iPhone 17 and 13-inch iPad simulators with its existing DEBUG `--app-store-screenshots` fixture. It displays consistent fictional local sample content, including the sample player Jordan Lee; there was no login and no customer/personal data was used. No production data or database was changed. The public court list, court detail, game feed, iPad split view, and groups list were captured. English is the only shipped interface localization found in the project, so only `en-US` is prepared.

The device-interaction capture tool returned iPhone images at 402 × 874 and iPad images at 1032 × 1376. The artwork composes these at the expected store dimensions; the current-capture device UI is therefore upscaled. Duo captures were returned at 466 × 678 and exclude a separate high-resolution native simulator export; the app view was cropped from the captured frame and enlarged to Apple’s Duo sizes. A direct `simctl` capture failed because CoreSimulatorService disconnected. For maximum source sharpness, replace these with full-pixel simulator exports when the simulator service is available, then rerun the renderer.

The additional Pickleball sequence was captured by switching the visible in-app sport selector to Pickleball. It includes the map and nearby court list only. The fixture returns venues with tennis-oriented names/details in Pickleball mode, so these slides avoid claiming that a named venue or its surface is pickleball-exclusive. Pickleball Players shows the actual sign-in gate, which states that signing in is required to find players, view profiles, and invite them to games. Pickleball Groups currently returns Tennis-only group rows and is preserved as a diagnostic raw capture, not presented as a Pickleball group list. A Pickleball game feed was not reachable from the captured flow and is not shown. Confirm court and group data quality with the iOS team before treating those sample results as representative.

The game detail flow crashed during capture and is not represented. The iPad group detail displayed “Cover unavailable” and required membership/sign-in, so that screen is not represented; the public group list is used instead. The transient Dry Courts screen was empty and excluded. These issues should be reviewed by the iOS development team before future store capture.

The capture findings are also listed in [`Capture-Issues.md`](Capture-Issues.md) for the iOS team.

No login account or credential was supplied or found in the repository. The synthetic DEBUG fixture provides public demo content without signing in, so no account was created or accessed.

The supplied repository instructions require `docs/DEPLOYMENT_ARCHITECTURE.md`, `docs/DEPLOYMENT_WORKFLOW.md`, and `docs/FRONTEND_BACKEND_SEPARATION_LOG.md` to be read before changes/builds. At the original capture checkpoint those files were reported absent from the task checkout; in this monorepo they are available under repository-root `docs/`. Work was limited to this marketing-assets directory; no app source, backend, website, database, deployment configuration, or store submission was changed.

## Apple requirements checked

Checked against Apple’s official references on 2026-12-08:

- [Screenshot specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/): at most 10 screenshots per supported size; use current iPhone and 13-inch iPad size classes, with no transparency. These exports use current portrait sizes.
- [Creative asset specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/creative-assets-specifications/): Header 3840 × 1646 with safe area 1646 × 661 at (1097, 493); Search Results up to 3840 × 2560 with safe area 2168 × 1030 at (836, 765); Universal 5244 × 2950 with safe area 1402 × 962 at (1921, 660). Essential artwork is inside those regions. Preview files mark each safe area in red; final exports contain no guides.
- [App Store asset best practices](https://developer.apple.com/app-store/asset-best-practices/) and [Review Guidelines](https://developer.apple.com/app-store/review/guidelines/): artwork depicts current product features and real app UI, using fictional sample account content.

Apple’s current specifications say iPhone Duo screenshot sizes become required in April 2027 for apps submitted using the iOS 27.1 SDK. These Duo outer and inner sets are included now because they were specifically requested. Recheck Apple’s latest requirements before submission.

## Rebuild and validate

From the `ios-app/` directory run:

```sh
MarketingAssets/AppStore/Scripts/render.sh
```

The renderer overwrites final comps, safe-area previews, and contact sheets from the raw inputs. The validator checks each final PNG’s expected dimensions, no-alpha RGB encoding, and embedded sRGB profile. It does not certify screenshot legibility at every store crop or replace final human review.

## Git preservation — December 12, 2026

Preservation branch: `archive/ios-assets-recovery-20261212`, based on
`a0e8e95e911ebbaeaf7ca5acfe4ceab735f895ae`. Stores marketing PNG deliverables,
source captures, renderers, recovery notes and the small Swift validation
package. Generated `.build` contents and raw hierarchy/log text are excluded.
These are historical assets and notes, not current release acceptance or a
recovered app source tree. The native release source remains on
`feature/ios-contextual-badges-20261212`; current release details belong in
`ios-app/IOS_APP_HANDOVER.md`. Push authorized; remote confirmation follows.
No store upload or deployment was requested.

Push verification December 12: remote `feature/ios-contextual-badges-20261212`
confirmed at `e03f75b0e4328de13998897aaf99d3f9229e1d9f`; archive remote confirmed
at `bca2dbfb895bf1e680b392224ec3509696aaf2ee`. This follow-up records those
confirmed pushes; no app upload or live deployment acceptance is claimed.
