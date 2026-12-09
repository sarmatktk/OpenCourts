# Desktop Safari sport switch fix — December 9, 2026

## Scope and release state

- Website-only fix on `preview/web-desktop-sport-switch-20261209`.
- Preview base: `14241e82c141065c6acd4385af88f2668e50a2dd`, the fetched
  `origin/feature/play-together` revision.
- The canonical checkout and its pre-existing iOS work were left untouched.
- No API, Worker, database, native app, permission, or data changes.
- Website commit `f55fa3dd1e20e7fc0037366247a358e6cd1b3578` was pushed to
  `feature/play-together` with owner authorization.
- Cloudflare Pages Preview deployment `36317af6-a64a-477e-b877-06e794b359f9`
  built from source `f55fa3d` and completed successfully.

## Finding and change

The owner reports that the desktop sport selector works in Chrome but fails in
Safari when switching from Pickleball back to Tennis. A hard refresh did not
resolve it. A headless Chromium check of the live site successfully switched
Pickleball to Tennis and updated `opencourts-sport-v1` to `tennis`; this did
not reproduce Safari's behavior.

The Safari-specific `onPointerDown` default-prevention handler on sport menu
options was present in commit `7d1323d` (“Fix sport selection tap behavior in
Safari”), then removed in later selector edits in commits `0849ca4` and
`28e1361`. Restoring it prevents Safari from moving focus away from the menu
option before its click runs. This is the likely cause and the narrow fix.

The candidate restores `onPointerDown={event=>event.preventDefault()}` on the
Tennis and Pickleball menu options. Selection, storage, reload, and existing
navigation behavior are unchanged.

## Validation and limits

- `npm run build:frontend:release` passed on the source candidate
  (`20b72dec314a51eca8825a78f89e8e69319c5eac` + the one-line selector fix;
  1,676 modules transformed).
- `CF_PAGES_BRANCH=feature/play-together npm run build:pages` passed on the
  Preview worktree (1,676 modules transformed). The generated Pages Worker
  contains only the existing `/api/*` Preview forwarding middleware; no
  application API handlers were bundled.
- The hosted stable Preview alias serves the candidate JavaScript
  `index-DO3DArX3.js`; its SHA-256 matches the locally built artifact:
  `d0de833018d9be592b635c2c3490fd0c7f99f7b351a2b2be9015092915010a4a`.
- Hosted `/` and `/play-together` returned HTTP 200 with
  `X-Robots-Tag: noindex, nofollow`. `/api/auth/me` returned HTTP 200 JSON
  with both `tennis` and `pickleball` in `supportedSports`.
- Live-site Chromium test: both selector options were present; Pickleball to
  Tennis updated the stored sport and reloaded successfully.
- A local static Vite preview cannot validate sport selection because it does
  not execute the Pages API bridge; it returned the expected unavailable
  response when no API was connected.
- Owner Safari verification is pending. Playwright WebKit could not launch in
  this environment, and the Safari application is unavailable here. The
  Chromium result does not establish Safari acceptance.
- `git diff --check`: passed.

## Preview review

The Preview-only release follows `docs/DEPLOYMENT_WORKFLOW.md`. Review the
sport switch in Safari at `https://feature-play-together.opencourts.pages.dev/`.
Production release requires separate authorization.
