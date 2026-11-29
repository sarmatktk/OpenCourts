# Mobile website games map

## Local implementation — November 29, 2026

The phone layout (up to 700 CSS pixels wide) now has a floating map button on
Find Games, Feed, and My Games. My Games exposes it only for Upcoming, Requests
and Waitlisted; Past and History remain list-only. Group-detail feeds do not get
an additional launcher. Desktop layouts retain their existing presentation.

The shared modal uses the existing MapLibre/OpenStreetMap stack and loads its map
code on demand. It provides neighborhood framing, Show all, zoom controls,
coordinate-grouped tennis markers, attendance/capacity or Full labels, and game
counts for shared locations. Selecting a marker opens dated game links and
participation badges using the existing website status colors. A labeled court
selector supports keyboard access and remains useful if map tiles fail.

Find Games uses its applied search parameters. Feed uses All/My Groups/My Games
and future start dates. My Games loads the selected schedule tab and fetches the
existing game-detail endpoint for each unique result because schedules omit
coordinates. The map follows every supplied cursor, deduplicates game IDs,
rejects repeated cursors, and reports invalid-coordinate counts. Errors show a
retry state instead of silently displaying partial results. The existing My Games
waitlist endpoint's 100-game limit still applies; the client does not bypass it.

Account identity is checked before and after the result load. Dismissal aborts
requests and releases map resources. Hiding the document or moving to a desktop
viewport closes the sheet; reopening fetches fresh results. Native dialog focus
containment, Escape dismissal, focus restoration, body scroll locking and safe
area padding are included. Individual participation lookups fall back to the
original game status if unavailable. My Games uses schedule-provided statuses.

## Files

- `src/MobileGamesMap.tsx`: phone launcher and lazy sheet presentation.
- `src/GamesMapDialog.tsx`: map lifecycle, controls and selected-court game list.
- `src/games-map-data.ts`: pagination, schedule enrichment, grouping and statuses.
- `src/games-map.css`: scoped responsive sheet and marker styles.
- `src/PlayTogether.tsx`, `src/PersonalFeed.tsx`, `src/MyGames.tsx`: entry points.

## Validation

- `npx vitest run tests/games-map-data.test.ts`: 6 tests passed. Covers pagination,
  deduplication, applied filters, repeated cursors, later-page failures, signed-out
  Feed, upcoming filtering, schedule detail/status loading, account changes,
  cancellation, invalid coordinates, grouping and availability labels.
- `npx playwright test tests/mobile-games-map.spec.ts --workers=1 --reporter=line`:
  4 browser tests passed using mocked API data. Covers markers, game navigation,
  focus restoration, Feed/My Games sources, no Past/History launcher, desktop
  hiding, a 320-pixel dark layout and failed-request retry.
- Light/dark phone screenshots reviewed locally. Evidence is in
  `/private/tmp/opencourts-mobile-games-map.png` and
  `/private/tmp/opencourts-mobile-games-map-dark.png` (temporary, not committed).
- `npm run build:frontend:preview`: passed. Vite retains the existing large
  MapLibre chunk advisory. The map dialog is a separate lazy-loaded chunk.
- `git diff --check`: passed.

Physical-phone Safari/Android and live Preview account acceptance remain open.
Automated browser checks used fixtures, not live participant mutations.

## Release boundary

Preview published through the automatic feature-branch pipeline on November 29,
2026, after explicit owner authorization. Website-only commit: `01a5ff5`.
Verified the stable alias serves `index-B38uTMYq.js` and
`GamesMapDialog-BJYYacXB.js`; `/api/auth/me` returns HTTP 200.
Test URL: https://feature-play-together.opencourts.pages.dev/play-together#search
Production was not deployed at that Preview stage; see the completed release below.
No backend, API handler, schema, secrets, Worker configuration or native source
was changed for this website task. Existing iOS work in the checkout was preserved.
Follow [deployment architecture](DEPLOYMENT_ARCHITECTURE.md) and
[deployment workflow](DEPLOYMENT_WORKFLOW.md) for feature-branch Preview review
and any separately authorized static-only Production release. No Worker or
migration release is needed for this feature.

## Mobile card density follow-up — November 29, 2026

Find Games uses a wrapping title/date row, tighter metadata and a smaller visual
View game link with a 44px touch target. My Games uses 12px vertical card padding
and 8px gaps. These styles apply only at phone widths (700px and below); long
names remain readable. Preview build and four existing map browser checks passed;
short/long Find Games titles and My Games were also checked with local screenshots.

Feed received the same phone-only density pass: removed card top/bottom padding,
removed the footer's 10px top margin, tightened text/date-section spacing, and
allowed the attendance/footer row to wrap on narrow screens. Preview build and
browser checks passed; compact Feed screenshot reviewed locally. The Find Games
and My Games update (`ddfc5ef`) was verified live on the Preview alias.

Owner review follow-up: reduced phone gaps between game cards to 8px, the search
form bottom margin to 12px, and the results heading bottom margin to 12px. Removed
the heading's extra top margin. Feed compacting (`ec9211f`) verified on Preview.

## Production release preparation — November 29, 2026

Owner accepted Preview and authorized Production. The four website-only commits
were cherry-picked into clean `main` as `c306099`, `4efecce`, `f287098`, `3fb5d25`
and pushed. Production artifact build, six data tests and four browser tests
passed. Artifact contains no `functions/` or `_worker.js`. The guarded deploy
stopped at the active-Worker authentication check because Wrangler was signed
out; no Production deployment occurred during that attempt. Browser OAuth was
started; publication and live verification remain pending authentication.

Native work is separately committed/pushed on `feature/play-together` as
`475763b` (version 2.0.4/build 11, Xcode build passed). Native source is not included
in this Pages release and no App Store submission was performed by the agent.

### 2026-11-29 — Production mobile game maps and compact cards

- Owner accepted Preview and authorized Production. Cherry-picked only the four
  website commits into clean `main`; no native/API/migration changes were merged.
- `npm run build:frontend:release`, six map data tests and four browser tests
  passed. Verified no Functions or Worker entry point in `dist-frontend`.
- After owner completed Wrangler login, the guarded asset script verified the
  active Production API Worker and API health, then published Pages deployment
  `402e69ea-987f-4ba1-8f4d-2de66d2306de` from `main` commit `7d8cae7`.
- Live Find Games, Feed and My Games serve `index-DvHkacEH.js` and
  `index-DWzTH1BK.css`; lazy map module `GamesMapDialog-BoBGB2jB.js` returns 200.
  Live CSS matches the built artifact; `/api/auth/me` returns HTTP 200.
- No Worker, database, secrets or native app release occurred. Prior static
  deployment `ce04c2af.opencourts.pages.dev` remains the website rollback point.
- Native source/docs separately pushed as `475763b` on `feature/play-together`,
  version 2.0.4/build 11; Xcode build passed. No App Store upload was performed.
