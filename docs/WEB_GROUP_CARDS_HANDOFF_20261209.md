# My Groups cards and all-sport memberships — December 9, 2026

## Scope and state

- Website-only candidate on `fix/web-group-card-roles-20261209`.
- Base revision: `009fcde` on `origin/feature/play-together`.
- Changes are limited to `src/Groups.tsx` and `src/play-together.css`.
- Canonical checkout and other worktrees were left untouched.
- No API Worker, database, permissions, group membership, or native app changes.
- Source commit `bce808d` was pushed to `feature/play-together` with owner
  authorization. Pages Preview deployment
  `00a18035-6869-4965-8c8a-284b1a32b5f4` completed and is active.

## Findings

- The hosted Preview Pages source requests `groups/mine?scope=all` on the My
  Groups route. `src/sport.ts` intentionally does not add the selected sport to
  that request. The website therefore asks for all memberships.
- In API source commit `4dd16bb` (dual-sport API), the `groups/mine` handler
  still filters by the requested/default sport and does not special-case
  `scope=all`. When the request omits `sport`, that handler defaults to Tennis.
  This is a likely explanation for Tennis-only results if that API revision is
  the one serving Preview.
- Later API commit `bc66a07` adds explicit account-wide `scope=all` behavior
  with capability checks and pagination. It exists on a separate local API
  branch; no evidence gathered here establishes which API Worker revision is
  currently active for Preview. The hosted authenticated response was not
  available to inspect, so the deployment match remains unverified.
- Confirming or deploying the API correction is separate API work and needs
  explicit authorization. No Worker or database work was performed.

## Website candidate

- Moves Owner, Co-owner, Member, Organizer, Legacy Admin, Awaiting approval and
  Archived labels from the bottom of each My Groups card into the badge row.
- Gives role and status badges distinct, text-labeled colors with dark-mode
  variants. Visibility, sport and membership data are unchanged.
- Tightens the space between the title and location rows for a more compact
  card on phone and desktop layouts.

## Validation and release

- `npm run build:frontend:release`: passed (1,676 modules transformed). The
  existing MapLibre chunk-size advisory remains.
- `git diff --check`: passed.
- The stable Preview alias returned HTTP 200 for `/`,
  `/play-together/my-groups`, and `/api/auth/me`. The hosted JavaScript bundle
  SHA-256 matches the local Preview build:
  `78aa8abe1cb44ac727bcef6d1587f114dd56f1ecb576c58a8b3031bdd219ab6c`.
- This confirms the Preview assets are deployed; authenticated group-data and
  visual review on the hosted Preview remain with the owner.
- Any API Worker change remains a separate release requiring separate explicit
  authorization.
