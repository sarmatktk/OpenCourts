# iOS source Git handoff — December 8, 2026

## Published branch

- Branch: `feature/ios-dual-sport-20261208`
- Source commit: `7e97ca5` (`Add dual-sport iOS source and handoff`)
- Base: `feature/ios-performance-reconciled-20261201` at
  `147dbc9478fb64b3388f0ddc320525d71565771e`
- This branch carries the recovered native dual-sport and related iOS changes
  as a separate Git line. It does not deploy the website, API Worker, or
  database, and it is not an App Store submission.
- The source includes tennis/pickleball selection, court and profile sport
  behavior, general-area location privacy and validation, game/group/schedule
  UI updates, the Pickleball paddle asset, and app version `2.0.7 (14)`.
- The Xcode integration and recovery documents record the earlier BuildProject,
  simulator, signing, and device verification details. The physical iPhone
  install and App Store distribution signing remain unverified.

## Excluded local artifacts

- `ios-app/MarketingAssets/` remains separate from this native source push. It
  contains the App Store screenshot and creative package and can be published
  in a distinct assets commit after its own review.
- `ios-app/docs/ios-recovery-20261208/swift-validation/.build/` is local
  generated output and is excluded.
- The untracked `ios-app/mobile-search-preview.png` and repository-root social
  image are preserved in the original checkout and excluded.

No API Worker, backend handler, database migration/data, secret, or website
source is included in this iOS branch.
