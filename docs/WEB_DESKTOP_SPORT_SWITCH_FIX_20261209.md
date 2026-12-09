# Desktop Safari sport switch fix — December 9, 2026

## Scope and release state

- Website-only fix on `preview/web-desktop-sport-switch-20261209`.
- Preview base: `14241e82c141065c6acd4385af88f2668e50a2dd`, the fetched
  `origin/feature/play-together` revision.
- The canonical checkout and its pre-existing iOS work were left untouched.
- No API, Worker, database, native app, permission, or data changes.
- Preview build passed; commit and hosted acceptance are pending.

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
- Live-site Chromium test: both selector options were present; Pickleball to
  Tennis updated the stored sport and reloaded successfully.
- A local static Vite preview cannot validate sport selection because it does
  not execute the Pages API bridge; it returned the expected unavailable
  response when no API was connected.
- Actual Safari verification is pending. Playwright WebKit could not launch in
  this environment, and the Safari application is unavailable here. The
  Chromium result does not establish Safari acceptance.
- `git diff --check`: passed.

## Preview review

Follow `docs/DEPLOYMENT_WORKFLOW.md`: push the reviewed website-only commit to
`feature/play-together` and confirm Cloudflare deployed the exact commit.
Review the sport switch in Safari at
`https://feature-play-together.opencourts.pages.dev/`; check the Preview API
bridge at `/api/auth/me`. Production release requires separate authorization.
