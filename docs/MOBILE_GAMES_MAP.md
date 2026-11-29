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

Local source and Preview artifact only; no commit, push or deployment performed.
No backend, API handler, schema, secrets, Worker configuration or native source
was changed for this website task. Existing iOS work in the checkout was preserved.
Follow [deployment architecture](DEPLOYMENT_ARCHITECTURE.md) and
[deployment workflow](DEPLOYMENT_WORKFLOW.md) for feature-branch Preview review
and any separately authorized static-only Production release. No Worker or
migration release is needed for this feature.
