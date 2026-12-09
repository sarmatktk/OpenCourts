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
- The owner reported that the sport switch works in Safari on the hosted
  Preview. Playwright WebKit could not launch in this environment, so there is
  no additional automated WebKit result.
- `git diff --check`: passed.

## Preview review and Production release

The owner reviewed the fix on the stable Preview site and reported that the
sport switch works in Safari. The fix was included in the clean-main Production
website release at commit `557fce9` (rolled forward with the group-card website
commits to `665bf39`). Production Pages deployment
`5460c0bc-c506-4364-911c-9fb541425a74` serves
`assets/index-CQCWURNo.js`, SHA-256
`a16d284b0d25346fe5abf233174c11861926e14693863869ea8d4e9f6bc646a8`. The
immediate website rollback target is `57920fcf-0578-4e2d-885f-6f055fc6b3b7`.
Production `/` and both Groups routes returned HTTP 200 with this bundle. The
17-case Playwright groups run could not start Chromium because the macOS
sandbox denied `MachPortRendezvous`; this does not change the owner's hosted
Safari confirmation.
