# Dual-sport website Production release

## Reviewed source and scope

- Website source reviewed on stable Preview branch `feature/play-together` at
  `f8b7aba` (`Record game management preview verification`).
- Production candidate is based on `main` after catalog workflow commit
  `5ebd9b7` and contains only the reviewed `src/` changes plus this release
  record. No Worker/API source, D1 migration/data, iOS/Android source, or Pages
  deployment configuration changed in this frontend release.
- The candidate adds the tennis/pickleball selector, sport-aware court and game
  discovery, shared sport icon treatment, and the previously Preview-reviewed
  player/profile and game-management website updates.

## Pre-release verification — December 8, 2026

- `npm ci` completed with no reported vulnerabilities.
- `npm run build:frontend:release` passed TypeScript and Vite production builds
  and generated `dist-frontend/` through `prepare-production-pages.mjs`.
- The built JavaScript asset has SHA-256
  `3ecf7933976b5d07281f448fa436dd6c61de4920ca76a6ff94fa04cea80d81ac`, matching
  the JavaScript asset served by stable Preview. The bundle includes the
  pickleball UI.
- Artifact inspection found no `functions/` directory or `_worker.js`, keeping
  the Pages upload static-only.
- Production `GET /api/auth/me` returned HTTP 200. The read-only
  `GET /api/courts?lat=38.9072&lon=-77.0369&sport=pickleball` returned HTTP 200
  and five court records, confirming the live Worker can serve the sport the
  frontend requests.
- The existing MapLibre bundle-size advisory remains; it did not fail the build.

## Deployment evidence

### Pickleball homepage SEO and social preview asset

- Production source is a separate frontend-only follow-up to the dual-sport
  release above. It updates the homepage title, description, Open Graph, X card,
  and structured data to mention both sports, and publishes the approved
  1200×630 `public/social-preview-pickleball.png` image. The source commit is
  `05ca83f`; guarded static-only Pages deployment
  `a91ce83e-5555-42bb-b60d-d7ec9a327538` is active at
  `https://a91ce83e.opencourts.pages.dev`. The prior deployment
  `ede6ad2d-cff8-499f-ab29-552ae0109075` is the rollback target. Live `/`
  returned HTTP 200 with the dual-sport title, social image metadata, and
  pickleball structured data. The image returned HTTP 200 and SHA-256
  `cf8944a7dbb2f2b7fd6a1bb04234a9d63b2442dd6f8dde69914c343398da0177`.
  Production `/api/auth/me` remained HTTP 200.
- No API Worker, database, native app, deployment configuration, or secrets
  are part of this website follow-up.

- Guarded static-only Pages deployment completed from clean `main` commit
  `9da9ee6`: deployment `ede6ad2d-cff8-499f-ab29-552ae0109075`, immutable URL
  `https://ede6ad2d.opencourts.pages.dev`. Prior active Production deployment
  `8a6326b0-116c-4ca6-9863-f413db87aa58` is the rollback target.
- The Cloudflare dashboard row for automatic Git deployment of commit `9da9ee6`
  was skipped because automatic Production deployments are paused. The
  independent guarded Wrangler asset upload succeeded and appears separately
  in Pages deployment history as a Production deployment.
- After publication, `/` and `/play-together/players` both served the new
  `index-VwBHip1c.js` and `index-V_HyRUBk.css` assets. The live JS SHA-256
  matches the reviewed Preview bundle. Production `/api/auth/me` returned HTTP
  200; the pickleball court endpoint returned HTTP 200 with five Washington,
  DC area results.
- Pages publication did not change the already-deployed API Worker, D1
  schema/catalog data, or native applications.

### Pickleball map marker and Safari sport selector follow-up

- Promote only the reviewed Preview changes in `src/App.tsx`,
  `src/SportSelector.tsx`, and `src/court-ball-artwork.ts`: the pickleball map
  now uses a shaded perforated-ball marker at the tennis marker size, and the
  sport selector no longer cancels pointer-down on Safari menu choices.
- Preview was reviewed on the stable `feature/play-together` alias; the update
  was visible with pickleball selected. This is a frontend-only release. No API
  Worker, database, native app, or secret changes are included.
- Production source commit `28e1361` deployed through the guarded static-only
  workflow as Pages deployment `57920fcf-0578-4e2d-885f-6f055fc6b3b7`, at
  `https://57920fcf.opencourts.pages.dev`. Previous Production deployment
  `a91ce83e-5555-42bb-b60d-d7ec9a327538` is the rollback target.
- Production homepage and `/api/auth/me` returned HTTP 200. Its active app
  bundle `/assets/index-DwQA7mWv.js` matches the reviewed Preview asset
  (`SHA-256 c0c0a7b4fc9cb24701fb563901fe712922f3ec253fe8f068430c14f0116062e3`)
  and contains the perforated pickleball marker. The live bundle preserves the
  tennis marker and includes the Safari selector fix. No API Worker or D1
  changes were part of this release.

### My Groups roles and compact group cards — December 9 follow-up

- The Safari pointer-handling fix above was included with the reviewed group
  card changes in Production website commits `557fce9`, `c59ba31`, and
  `665bf39`. Pages deployment `5460c0bc-c506-4364-911c-9fb541425a74` is active;
  its immediate rollback target is `57920fcf-0578-4e2d-885f-6f055fc6b3b7`.
- My Groups cards now place the Owner/Co-owner/Member and status badges beside
  the visibility badge, use distinct colors for roles, and reduce excess space
  between the group name and location. Find groups shows role labels only for
  active or pending memberships returned for the signed-in owner.
- The separate API Worker release adds account-wide `groups/mine?scope=all` on
  top of the documented Production API source. Worker version
  `02527dd8-1ae3-40fe-af44-094bb4ce8da2` is active; no database/schema,
  permission, membership, secret, or binding changes were made.
- The Production JavaScript bundle `index-CQCWURNo.js` matches the reviewed
  Preview asset (SHA-256
  `a16d284b0d25346fe5abf233174c11861926e14693863869ea8d4e9f6bc646a8`). The
  production build, API tests, group tests, page routes, and read-only API
  checks are recorded in the [group-card handoff](WEB_GROUP_CARDS_HANDOFF_20261209.md).
