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

Production Pages publication and post-deploy asset checks are recorded here
after the guarded release completes. Pages publication does not change the
already-deployed API Worker, D1 schema/catalog data, or native applications.

## Follow-up: pickleball court map marker contrast — December 8, 2026

- Website-only follow-up on branch `fix/pickleball-court-marker-contrast-20261208`,
  based on reviewed Pages source `9da9ee6`.
- Increased the pickleball map marker size and gave its paddle artwork a dark
  badge, white rim, and dark outlines so it remains legible on light and dark
  map tiles and for unknown-lighting courts. Tennis marker rendering is unchanged.
- No API, database, deployment configuration, or native app files changed.
- `npm ci` completed with zero reported vulnerabilities. `npx tsc -b` and
  `VITE_PLAY_TOGETHER=true npx vite build --outDir
  /private/tmp/opencourts-pickleball-marker-build-20261208` passed. Vite emitted
  the existing large MapLibre chunk advisory.
- The documented `npm run build:frontend:preview` script is absent from this
  branch's `package.json`; the direct compile/build above created a local
  frontend artifact outside the repository.
- Pages Preview deployment `fbc8072d-118f-4ed7-9609-c24770bf79a4` completed for
  source `b28a5fd` and is Active at
  `https://fbc8072d.opencourts.pages.dev`. The page and its built JavaScript
  returned HTTP 200; the served bundle contains the updated marker outline and
  pickleball sizing code.
- Initial Preview review reported that tapping Pickleball did not switch sports
  in Safari. Removed pointer-down cancellation from the menu options; existing
  focus containment and outside-click handling still dismiss the menu.
- The Safari interaction fix passed the same TypeScript and Vite compile. Pages
  Preview deployment `db58d075-0e9f-434c-ac05-c115b632bf60` completed for source
  `7d1323d` and is Active at `https://db58d075.opencourts.pages.dev`. Its page and
  built JavaScript returned HTTP 200.
- Production has not been changed. Visual review of both map appearances remains
  outstanding.
