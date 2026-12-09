# My Groups cards and all-sport memberships — December 9, 2026

## Scope and state

- Website-only candidate on `fix/web-group-card-roles-20261209`.
- Base revision: `009fcde` on `origin/feature/play-together`.
- Website changes are limited to `src/Groups.tsx` and `src/play-together.css`.
- Canonical checkout and other worktrees were left untouched.
- API code was changed and deployed separately in backend-only commit `92fba96`;
  no database, permission, membership, or native app change was made.
- Source commit `bce808d` was pushed to `feature/play-together` with owner
  authorization. Pages Preview deployment
  `00a18035-6869-4965-8c8a-284b1a32b5f4` completed and is active.
- The follow-up Find groups role-label change is website commit `39e4ed4`,
  published as Preview deployment `29804656-1fd3-463b-8db2-787ad2398769`.

## Findings

- The hosted Preview Pages source requests `groups/mine?scope=all` on the My
  Groups route. `src/sport.ts` intentionally does not add the selected sport to
  that request. The website therefore asks for all memberships.
- The Preview API's previous `groups/mine` handler filtered by the requested or
  default sport and ignored `scope=all`, which defaults to Tennis.
- API commit `92fba96` now handles the explicit `scope=all` request with the
  existing Pickleball capability check, own-membership filtering, and combined
  pagination. The no-scope legacy route still defaults to Tennis. Preview
  Worker version `d0acd3cf-8c6b-4f25-8d88-a519f1f0fb6b` is active at 100%.
- Production remains on Worker version
  `bad147f2-b6de-4762-9c4e-a519398de253`. Public Pickleball group search
  returned zero Production rows and one Preview row. Since the databases are
  separate, this supports a Preview-only manifestation but does not establish
  the signed-in Production account's memberships.

## Website candidate

- Moves Owner, Co-owner, Member, Organizer, Legacy Admin, Awaiting approval and
  Archived labels from the bottom of each My Groups card into the badge row.
- Gives role and status badges distinct, text-labeled colors with dark-mode
  variants. Visibility, sport and membership data are unchanged.
- Tightens the space between the title and location rows for a more compact
  card on phone and desktop layouts.
- The owner-tag screenshot is from Find groups. That route now makes a separate
  `groups/mine?scope=all` request and displays role labels only for matching
  active or pending memberships. The matching API revision is deployed
  separately, so this request can now return Pickleball memberships as well as
  Tennis ones.

## Validation and release

- `npm run build:pages`: passed (1,676 modules transformed). The existing
  MapLibre chunk-size advisory remains.
- `npm run typecheck:api` passed; all 14 `tests/dual-sport-api.test.ts` tests
  passed with a 15-second timeout. The initial default-timeout run had one
  unrelated existing test hit five seconds.
- `git diff --check`: passed.
- Preview `/api/auth/me` and public Pickleball group search returned HTTP 200
  after the Worker deployment. Authenticated membership results and the visual
  role-tag check still require the owner's signed-in Preview session.
- The stable Preview Pages alias serves bundle
  `assets/index-CQCWURNo.js`, SHA-256
  `a16d284b0d25346fe5abf233174c11861926e14693863869ea8d4e9f6bc646a8`, matching
  the local Preview build. `/`, Find groups, My Groups, and both public API
  checks returned HTTP 200.
