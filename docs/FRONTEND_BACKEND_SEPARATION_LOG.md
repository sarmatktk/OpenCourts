# Frontend and backend deployment separation log

## December 11, 2026 — Desktop layouts and consistent game actions Production release

- Released the Preview-reviewed website-only commit `454d4d1` from a clean
  `main` clone through the guarded static Pages workflow. Deployment
  `39627ead-53e2-4223-a707-a4f698524f01` is active; the immediate Pages rollback
  target is `6488c4b5-0c07-4f8a-94cf-0c9c54a66fb3` (source `f41376b`).
- `npm ci` and `npm run build:frontend:release` passed. The release guard
  verified `main`, a clean checkout, a static-only `dist-frontend/` artifact,
  an active Production API Worker and healthy `/api/auth/me`. Production home,
  Play Together, game, Players, My Games and API auth routes returned HTTP 200.
  Live JS/CSS hashes exactly match the local release artifact and are recorded
  in `DEPLOYMENT_ARCHITECTURE.md`.
- This release contains the compact desktop layouts, consistent game-link
  placement and size, ended/pending game statuses, shorter expandable Play
  score explanation, and the Analytics new-account-today indicator. No Worker,
  API source/config, D1 migration/data, secret, binding, native app, or landing
  page change was published. The Production API version and route are unchanged.
- The existing MapLibre large-chunk advisory remains. No browser automation was
  run for this release.


## December 11, 2026 — Mobile group/game website Production release

- The owner authorized Production for the reviewed website refinements. Only
  the affected frontend components/styles and related UI checks were released
  from clean `main` commit `f41376b`; deployment
  `6488c4b5-0c07-4f8a-94cf-0c9c54a66fb3` is active. The immediate Pages rollback
  target is `7955f7a5-ecd5-4e09-8f07-c3cb4838513d` (source `760858b`).
- `npm run build:frontend:release` and the guarded Pages asset deploy passed.
  Live home, groups, My Games, notifications, group SPA, and `/api/auth/me`
  returned HTTP 200. Served JS/CSS hashes are recorded in
  `DEPLOYMENT_ARCHITECTURE.md`.
- Vitest reported 473 passing and 7 unrelated failures in court grouping,
  court catalog reconciliation, and court browser-cache services. Playwright
  could not start Chromium because macOS denied Mach-port bootstrap (1100);
  no browser cases ran. Existing MapLibre chunk-size advisory remains.
- No Worker/API, D1 migration/data, secret, binding, native app, landing page, or
  SEO change was included. Production API resources and routes are unchanged.

## December 9, 2026 — My Groups roles and Safari selector Production release

- The owner authorized Production publication and allowed the API Worker to be
  updated. The API and Pages releases were kept separate. The shared iOS
  checkout, native source, and App Store release were untouched.
- Production API source was aligned to the documented active Worker source
  `1b166ea` before final deployment. API commit `6423590` on
  `release/api-groups-all-production-aligned-20261209` changes only
  `functions/lib/groups.ts` and `tests/dual-sport-api.test.ts`. It supports
  signed-in account-wide membership reads with the existing Pickleball
  capability gate and pagination; the legacy no-scope route keeps its prior
  sport behavior. No permission rules, membership data, schema, D1 rows,
  secrets, bindings, or Worker routes changed.
- `npm run typecheck:api` passed; `tests/dual-sport-api.test.ts` passed 14/14;
  `git diff --check` passed. The Production dry run resolved the existing
  Production D1, R2, media processor, and AI bindings. The final Worker version
  is `02527dd8-1ae3-40fe-af44-094bb4ce8da2`; previous known-good rollback is
  `bad147f2-b6de-4762-9c4e-a519398de253`, with the route retained.
- Source-alignment correction: version `c681a561-8dce-472c-a5a3-7ce182bc84b8`
  was briefly deployed from API commit `c70dc14` on
  `release/api-groups-all-production-20261209`, based on `50e22ac`. It was
  replaced by the Production-source-aligned API commit `6423590` before the
  website publication. The documented prior source `1b166ea` includes the
  court-catalog API change; the final candidate preserves it. No court lookup
  was made while the interim version was active, and no database or user-data
  writes were performed.
- After the final Worker deployment, read-only checks returned HTTP 200 from
  `/api/auth/me` with Tennis and Pickleball support, HTTP 200 from public
  Pickleball group search, and HTTP 200 with 74 Pickleball court results for a
  Northern Virginia catalog lookup. Signed-out `groups/mine?scope=all` returned
  the expected HTTP 401. An authenticated Production membership read was not
  available in this session.
- Website-only commits `557fce9`, `c59ba31`, and `665bf39` were pushed to clean
  `main`. They contain the Safari sport-selector fix and the reviewed compact
  group cards and role labels. `npm ci` and `npm run build:frontend:release`
  passed. The resulting static-only Pages deployment is
  `5460c0bc-c506-4364-911c-9fb541425a74`; rollback target is the prior
  deployment `57920fcf-0578-4e2d-885f-6f055fc6b3b7`. The served JavaScript
  matches the local artifact SHA-256
  `a16d284b0d25346fe5abf233174c11861926e14693863869ea8d4e9f6bc646a8`.
- `npm test -- tests/groups.test.ts` passed 46/46. The 17-case
  `tests/groups.spec.ts` Playwright run could not launch Chromium because the
  macOS sandbox denied `MachPortRendezvous`; no test body ran. This is recorded
  as an environment limitation, not a passing browser run. The build retains
  the existing MapLibre chunk-size advisory.
- Production `/`, `/play-together/groups`, and `/play-together/my-groups`
  returned HTTP 200 with the expected bundle; `/api/auth/me` returned HTTP 200
  after both deployments. No Production database migration, Pages Functions,
  native-app change, or store release accompanied this work.

## December 8, 2026 — pickleball map marker Production follow-up

- Promoted only three reviewed frontend files from the stable Preview branch:
  `src/App.tsx`, `src/SportSelector.tsx`, and `src/court-ball-artwork.ts`. The
  map uses a shaded perforated pickleball marker at the tennis marker size, and
  the sport selector allows Safari pointer taps to complete. No API Worker,
  database, or native app source changed.
- Clean `main` commit `28e1361` passed `npm run build:frontend:release`; the
  existing MapLibre large-chunk advisory remains. The built app bundle is
  `index-DwQA7mWv.js` and exactly matches the reviewed stable Preview bundle
  (SHA-256 `c0c0a7b4fc9cb24701fb563901fe712922f3ec253fe8f068430c14f0116062e3`).
  The static artifact contains no `functions/` or `_worker.js`.
- The guarded static-only deployment is
  `57920fcf-0578-4e2d-885f-6f055fc6b3b7`
  (`https://57920fcf.opencourts.pages.dev`); rollback target is the preceding
  Production deployment `a91ce83e-5555-42bb-b60d-d7ec9a327538`.
- Live Production homepage and `/api/auth/me` returned HTTP 200. The active
  app bundle contains the perforated pickleball marker and is byte-identical
  to the reviewed Preview JavaScript. No API, D1, secrets, or Worker were
  changed or redeployed.

## December 8, 2026 — Production legacy player-location correction

- At the owner's request, corrected one active, discoverable legacy row in
  Production D1 `opencourts-courts`
  (`56c414b7-aca5-429b-acfa-b9e8e87b052b`) whose saved general-location field
  contained a street address. Replaced the field with ZIP-only text and saved
  coordinates returned by the Production geocoder for that ZIP, so ZIP-based
  distance searches continue to include the profile. Before correction the
  coordinate columns were both `NULL`; afterward they contain the ZIP-level
  general-area center, not street-level coordinates. Account status,
  discoverability, and all other profile fields were left unchanged. No schema,
  API/Worker, website, or native-app code was changed or deployed.
- Created a current private pre-change export at
  `/private/tmp/opencourts-production-before-location-redaction-20261208.sql`
  with mode `0600`, outside the repository. The export contains personal data;
  do not copy, commit, or share it.
- A guarded update matched exactly one row and changed exactly one row. A
  read-only verification confirmed the street-level text is absent, the
  general-location value is ZIP-only, the account remains active/discoverable,
  and generalized ZIP-center coordinates are stored.

## December 8, 2026 — pickleball homepage SEO and social preview

- Published frontend-only commit `05ca83f` on `main`. The homepage title,
  description, Open Graph/X metadata, and WebSite/WebApplication structured
  data now describe both tennis and pickleball. The approved combined-sport
  image is available as `public/social-preview-pickleball.png` (1200×630).
- The clean `main` checkout passed `npm ci` (zero reported vulnerabilities)
  and `npm run build:frontend:release`. The build retained the existing
  MapLibre large-chunk advisory. Artifact review found no `functions/` or
  `_worker.js`; its social image SHA-256 is
  `cf8944a7dbb2f2b7fd6a1bb04234a9d63b2442dd6f8dde69914c343398da0177`.
- The documented guarded static-only deploy completed as Pages deployment
  `a91ce83e-5555-42bb-b60d-d7ec9a327538`
  (`https://a91ce83e.opencourts.pages.dev`). Previous Production deployment
  `ede6ad2d-cff8-499f-ab29-552ae0109075` is the rollback target.
- Live `https://opencourts.us/` returned HTTP 200 with dual-sport title, image
  metadata, and structured data. The social image returned HTTP 200 with the
  expected SHA-256. Read-only Production `/api/auth/me` returned HTTP 200.
  No Worker/API, D1, backend handler, or native app source was changed or
  deployed by this website release.

## December 8, 2026 — dual-sport website Production release

- Promoted the Preview-reviewed website source from `feature/play-together`
  (`f8b7aba`) as frontend-only commit `9da9ee6` on `main`. The release commit
  changes `src/` and its release record only; it includes no Worker/API source,
  D1 migration/data, native source, binding or secret change.
- Built from a fresh clean `main` clone with `npm ci` and
  `npm run build:frontend:release`. TypeScript and Vite passed. The generated
  `dist-frontend/` contains no `functions/` or `_worker.js`. The existing
  MapLibre chunk-size advisory remains.
- The guarded command
  `ALLOW_PRODUCTION_PAGES_ASSET_DEPLOY=opencourts.us npm run deploy:pages:assets`
  completed. Wrangler lists Production Pages deployment
  `ede6ad2d-cff8-499f-ab29-552ae0109075` at
  `https://ede6ad2d.opencourts.pages.dev`; rollback target is
  `8a6326b0-116c-4ca6-9863-f413db87aa58`.
- The dashboard's Git-triggered row for `9da9ee6` showed “skipped” because
  automatic Production deployments are paused. The separate guarded Wrangler
  upload is the active Production deployment. The live homepage and
  `/play-together/players` return HTTP 200 and serve `index-VwBHip1c.js` and
  `index-V_HyRUBk.css`. The live JavaScript SHA-256
  `3ecf7933976b5d07281f448fa436dd6c61de4920ca76a6ff94fa04cea80d81ac` matches
  the reviewed Preview bundle and contains the pickleball UI.
- Production `/api/auth/me` returned HTTP 200. The public pickleball court query
  near Washington, DC returned HTTP 200 with five results. No API Worker, D1,
  native app, or court-catalog data was changed during this Pages release.

## December 5, 2026 — CSP Report-Only Production tuning

- Promoted the Preview-reviewed static Pages header change as commit
  `5dc9b12cc507ce83a446a268351574ba5934cbc6` on `main`. Cloudflare Pages
  deployment `8a6326b0-116c-4ca6-9863-f413db87aa58` is active; the immediate
  rollback target is deployment `956f6b3e-a73b-499e-987c-f694512e5b5d`.
- The guarded static-only build and deploy succeeded. Live Production returned
  HTTP 200 for `/`, `/play-together/`, `/account`, `/privacy`, `/terms`, and
  `/api/auth/me`; `/account.html` redirects 308 to `/account`. The homepage
  serves the tuned CSP Report-Only header, X-Frame-Options DENY, compatible
  COOP, canonical ACAO, HSTS `max-age=2592000`, nosniff and strict-origin
  Referrer-Policy.
- The Production API Worker stayed on version
  `eadedc1e-0866-4b4e-ab87-f4105ef8595b`. No API, database, secrets/bindings,
  or native app changes were part of this Pages release. CSP remains
  Report-Only; no reporting collector is configured and enforcement remains
  future work.

## December 5, 2026 — recurring schedule Production release

- Owner confirmed authenticated testing of the hosted Preview schedule flows and
  authorized the Production release. The Pages, API Worker and D1 changes were
  deployed separately; the iOS native source remains a separate published Git
  branch and was not built or submitted to an app store as part of this web/API
  release.
- **Database:** Fresh private export was captured before migration at
  `/private/tmp/opencourts-production-schedule-backup-20261205-final.sql`
  (mode `0600`, 97,587,504 bytes, SHA-256
  `90eadc0190760a2440ee5f82f3b31f3f6a073b4810e4d0332ffde2b708934b9d`). On
  Production D1 `opencourts-courts`
  (`56c414b7-aca5-429b-acfa-b9e8e87b052b`), only migrations 0045–0048 were
  pending; all four were applied successfully. Follow-up read-only checks
  report no pending migrations and confirm the schedule tables and triggers.
- **API:** API-only commit `d3c2cbc` enables the Production schedule feature
  flag; `npm run typecheck:api` passed. Worker `opencourts-api-production`
  version `8c8a44e6-f1b8-4f37-98d0-4a34355d4989` is active on
  `opencourts.us/api/*`. Previous version `ca83b2f3-02a1-407c-a382-bf9894984683`
  is the code rollback target. Post-deploy `/api/auth/me` returned 200 and
  scheduling capabilities returned 401 while signed out, confirming the
  authenticated route remains protected.
- **Website:** Reviewed frontend-only commit `f883d85` was merged into `main`
  as `aa10343`. Clean `main` production build and preparation passed. Guarded
  static-only Pages deployment `6a32c785-17a1-4c98-ae37-82342013dde0` is
  active at `https://opencourts.us`; prior deployment
  `48801f7c-5588-406f-9541-0697f441a47e` is the Pages rollback target. Both
  `https://opencourts.us/` and the deployment-specific hostname return 200.
  Served JS `index-DGOqheNY.js` SHA-256 is
  `68f083e4a4369533ac9d2b529f7bf9a41f6ab52ee89addb72ea049e10bd04a37`; it
  contains the 26-week and group series-chat UI. The artifact contains no Pages
  Functions or Worker entry point.
- `npm ci` and `npm run build:frontend:release` passed. The build emitted the
  existing large-chunk advisory; npm reported four dependency advisories (3
  high, 1 critical), and no dependency changes or auto-fixes were made. The
  canonical shared checkout was not switched or modified. Detailed commands,
  hashes and step outcomes are recorded in
  `SCHEDULE_PRODUCTION_RELEASE_LOG_2026-12-05.md`.

**Started:** November 27, 2026
**Owner request:** Make frontend releases unable to replace or regress the Production API, document each step, and use a sustainable engineering approach.
**Status — complete:** Dedicated API Workers are active in Preview and Production, Production `opencourts.us/api/*` routes to `opencourts-api-production`, and the current Production Pages artifact is static-only. Frontend and API deployments have separate build/deploy paths. Production Pages automatic Git deployments are disabled; Preview Git deployments remain enabled. No D1 schema/data migration was part of this separation. The owner confirmed Apple and Google sign-in work on the Production website and native iOS app after the Apple private-key PEM correction. Preview's server-side Apple flow starts, but its full provider callback was not separately confirmed.

For the concise current architecture, safe future release steps and rollback
procedure, read [DEPLOYMENT_ARCHITECTURE.md](DEPLOYMENT_ARCHITECTURE.md).
This file retains the full dated investigation and migration activity log.

## Intended architecture

Keep one Git repository (a monorepo), not a Git submodule. The web UI and API share types, validation, and domain code; a submodule would add version pinning and synchronization work without isolating Cloudflare deployments.

Create an independently deployed Cloudflare Worker for the API and route `https://opencourts.us/api/*` to it. Keep Pages responsible for web assets. The browser and native app continue using the existing `opencourts.us` origin and `/api/...` paths, so the separation does not introduce a second API hostname, cross-origin cookies, or a CORS/auth redesign. Backend Worker releases and frontend Pages releases will have separate build/deploy commands and rollback points.

Production Pages is now static-only. The API Worker imports the existing API
handlers and shared domain logic from `functions/`; these are source modules,
not Production Pages deployment output. The Preview artifact includes only the
small Pages middleware bridge to its isolated API Worker. Keep the shared
handler modules until they are deliberately extracted into a backend package;
deleting them would currently break the Worker adapter and local Pages
development. The release boundary is already enforced at deployment time.

## Why a submodule is not the plan

A submodule separates source history, but Cloudflare Pages would still package the checked-out `functions/` directory with each Pages deployment. It would not create an independent backend deployment or protect Production routes. A dedicated Worker and explicit `/api/*` routing create the actual runtime and release boundary.

## Inventory completed

- Pages project: `opencourts`; production hostname: `opencourts.us`.
- Shared API handlers live in the repository-root `functions/api/` tree. They are imported by the dedicated Worker and used for local Pages development; the Production static artifact excludes them.
- API path handlers are mostly thin wrappers around reusable functions in `functions/lib/`. This makes a Worker adapter feasible without copying business logic into another codebase.
- The Worker must retain the exact public origin `https://opencourts.us`, because auth and native-auth gates validate the request origin and production environment flags. Keeping `/api/*` on the same hostname is a hard compatibility requirement.
- Existing Production Pages bindings include D1 `COURTS_DB`, R2 `PLAY_TOGETHER_MEDIA`, service binding `PLAY_TOGETHER_IMAGE_PROCESSOR`, and Workers AI `AI`. The downloaded Pages config was written under `/private/tmp/opencourts-production-config-audit/`; it is an audit snapshot only and was not copied into the repo.
- Production Pages reports encrypted secrets by name only: `APNS_PRIVATE_KEY`, `APPLE_PRIVATE_KEY`, `APPLE_TOKEN_ENCRYPTION_KEY`, `AUTH_RATE_LIMIT_SECRET`, `GEOAPIFY_API_KEY`, `GOOGLE_CLIENT_SECRET`, `OPENAI_API_KEY`, and `WEATHERAPI_KEY`. Cloudflare does not reveal their stored values. The API Worker declares the seven API secrets it consumes; `APNS_PRIVATE_KEY` belongs to the separate APNs sender and is not copied into the API Worker. The user confirmed the seven API secret values in the local JSON file are shared with Production; the APNs signing key is separate. Those seven values were securely provisioned to the Worker, and only secret names were verified afterward. Preserve the exact existing Production `APPLE_TOKEN_ENCRYPTION_KEY` to keep already-encrypted tokens readable.
- The Pages Preview environment reports five API secret names: `APPLE_PRIVATE_KEY`, `APPLE_TOKEN_ENCRYPTION_KEY`, `AUTH_RATE_LIMIT_SECRET`, `GOOGLE_CLIENT_SECRET`, and `OPENAI_API_KEY`; Pages secrets do not automatically transfer to a Worker. The Preview Worker was separately provisioned with all seven required secret names through the secure Wrangler secret-file flow. Secret values were not read or printed during the audit.
- The Pages environment also carries runtime flags and identifiers that are not Cloudflare resource bindings or secrets. They must be explicitly inventoried and reproduced in the Worker environment; copying only D1/R2/service/AI bindings would leave production auth and feature gates disabled or inconsistent. Wrangler's `keep_vars` only preserves variables already set on that Worker; it does not copy Pages variables.
- Production API variable map (copy the current Production Pages values into the Worker without changing their values; these are non-secret variables unless marked otherwise):
  - Required for API identity/auth and feature gates: `AUTH_ORIGIN=https://opencourts.us`, `CF_PAGES_BRANCH=main` (set explicitly because this Worker is not a Pages Function), `PLAY_TOGETHER_ENABLED`, `PLAY_TOGETHER_ENVIRONMENT=production`, `PLAY_TOGETHER_PRODUCTION_ENABLED`, `NATIVE_AUTH_PRODUCTION_ENABLED`, and `MODERATOR_PLAYER_IDS`.
  - Provider identifiers: `GOOGLE_CLIENT_ID`, `APPLE_CLIENT_ID`, `APPLE_TEAM_ID`, and `APPLE_KEY_ID`.
  - API features: `MEDIA_UPLOADS_ENABLED`, `APNS_ENVIRONMENT`, `APNS_TOPIC`, `NATIVE_PUSH_PRODUCTION_ENABLED`, `NATIVE_PUSH_PRODUCTION_READY`, `PUSH_ENABLED`, `PUSH_ENVIRONMENT`, and `PUSH_VAPID_PUBLIC_KEY`.
  - The current Pages Production inventory also contains `APNS_TEAM_ID`, `APNS_KEY_ID`, `PUSH_VAPID_SUBJECT`, and other push metadata. They may be mirrored as non-secret parity values, but are not consumed by the API request handlers dispatched by `backend/api-worker.ts`. Do not invent values for variables absent from the current Production Pages environment.
  - The Worker must receive seven secrets from the current Production Pages secrets, entered through Cloudflare's secure secret interface: `APPLE_PRIVATE_KEY`, `APPLE_TOKEN_ENCRYPTION_KEY`, `AUTH_RATE_LIMIT_SECRET`, `GOOGLE_CLIENT_SECRET`, `GEOAPIFY_API_KEY`, `OPENAI_API_KEY`, and `WEATHERAPI_KEY`. Source each from Production Pages, not Preview. In particular, preserve the exact existing Production `APPLE_TOKEN_ENCRYPTION_KEY`; changing it can make existing encrypted Apple tokens unreadable.
  - Do **not** copy `APNS_PRIVATE_KEY` into this API Worker. The API routes register/manage device tokens; the APNs signing key is consumed by the separate sender path. The Worker needs APNs environment/topic flags for registration, but it does not need the APNs private key.
  - `PUSH_VAPID_PRIVATE_KEY` is also not in the Production Pages secret inventory and is not needed by the request handlers in this adapter; delivery credentials remain with the delivery service.
- `functions/api/_middleware.ts` contains the Preview bridge. It forwards only `/api/*` requests whose request origin and `AUTH_ORIGIN` both match the stable feature Preview origin, whose Preview enable flag is `true`, and whose Pages branch is not `main`. A missing service binding returns a non-cacheable 503 instead of silently using Pages handlers. Production traffic is now handled by the separately routed API Worker.
- API runtime variable inventory from source usage: `APNS_ENVIRONMENT`, `APNS_TOPIC`, `APPLE_CLIENT_ID`, `APPLE_KEY_ID`, `APPLE_TEAM_ID`, `AUTH_ORIGIN`, `CF_PAGES_BRANCH`, `GOOGLE_CLIENT_ID`, `MEDIA_UPLOADS_ENABLED`, `MODERATOR_PLAYER_IDS`, `NATIVE_AUTH_DEVELOPMENT_ENABLED`, `NATIVE_AUTH_PRODUCTION_ENABLED`, `NATIVE_PUSH_ALLOWED_PLAYER_IDS`, `NATIVE_PUSH_DEVELOPMENT_ENABLED`, `NATIVE_PUSH_PRODUCTION_ENABLED`, `NATIVE_PUSH_PRODUCTION_READY`, `NATIVE_PUSH_SANDBOX_READY`, `OPENAI_MODERATION_DAILY_LIMIT`, `PLAY_TOGETHER_ENABLED`, `PLAY_TOGETHER_ENVIRONMENT`, `PLAY_TOGETHER_PRODUCTION_ENABLED`, `PUSH_ENABLED`, `PUSH_ENVIRONMENT`, and `WORKERS_AI_MODERATION_DAILY_LIMIT`. The API also needs bindings and seven encrypted secrets listed above. APNs/VAPID private signing keys remain on the dedicated sender Worker, not this API Worker.
- Existing local changes are extensive and user-owned. They are being preserved; no reset, checkout, staging, or commit operation is part of this work.

## Planned migration sequence

1. **Record current state and design** — this document and the Production issue handover. Read-only inspection only.
2. **Build and deploy an API Worker adapter** — **done:** `backend/api-worker.ts` dispatches all existing API handler paths while preserving request URL, cookies, headers, body, `waitUntil` behavior, environment gates, and error handling. `backend/wrangler.jsonc` declares separate Preview/Production environments; the latest Production Worker version is `bf43e899-04ff-4ac0-b9ff-836003957db4`. No credentials or secret values are in Git.
3. **Prepare isolated Preview** — bind only Preview resources and Preview secrets, deploy under a Worker Preview hostname, and verify representative public endpoints and signed-out auth behavior. Do not use Production accounts or mutate real user data. **Done for initial Preview:** Worker deployed with `workers_dev:false`; the Pages Preview bridge points to it; read-only `/api/auth/me` and `/api/courts` both returned 200 through the stable Preview alias. Broader auth and feature validation remains open.
4. **Prepare Production Worker without routing traffic** — **completed as a historical pre-cutover stage:** Production D1/R2/service/AI bindings, runtime variables and seven API secrets were provisioned. `APNS_PRIVATE_KEY` was excluded because it belongs to the independent APNs sender. Wrangler dry-run resolved the Production bindings. The Worker was initially deployed with no public target before the route cutover.
5. **Record the cutover baseline** — **completed:** the prior Pages deployment and signed-out API health were recorded, then the API route and rollback dependencies were reviewed before cutover. No API data writes or schema changes were part of this step.
6. **Switch the full `/api/*` route in one Worker deploy** — **done 2026-11-27** after readiness checks and explicit Production cutover approval. Worker version `42ade6ea-c34d-434f-9377-bf27d453929e` first attached `opencourts.us/api/*`; the later Apple key secret correction deployed active version `bf43e899-04ff-4ac0-b9ff-836003957db4`. Owner confirmed Apple and Google sign-in work on the Production website and native iOS app. No D1 schema/data changes were made.
7. **Make Pages frontend-only operationally** — **done.** `build:frontend:release` builds production assets without compiling or packaging Pages Functions. `deploy:pages:assets` runs Wrangler from the isolated `dist-frontend` directory, checks for a clean `main` checkout, validates the configured/active API Worker plus read-only API health, and requires an explicit Production authorization environment variable. Cloudflare automatic Production branch deployments are disabled; Preview builds remain enabled.
8. **Publish the requested frontend files** — **done:** the reviewed frontend and landing-page changes were published as static assets in Production Pages deployment `7c50b3e0-8925-4a09-8c19-13ce8cbf09b2`. The release contains no backend, Functions, Worker, or native app code.
9. **Retire duplicate Production Pages deployment path** — **done:** automatic Production Pages branch deployment is disabled, the guarded Pages release builds and deploys static assets from `dist-frontend/`, and current Production Pages contains no API handlers. Preserve the shared handler modules because the API Worker imports them and local development uses them. A future refactor may move these modules under `backend/` with a compatibility layer, but it is not required for deployment isolation and is not part of this migration.

## Safety and rollback rules

- Never run `wrangler pages deploy` from the mixed monorepo as a supposed frontend-only publish while root `functions/` is present.
- Never copy secrets into config files, logs, docs, shell history, Git, or chat. Populate Worker secrets through Cloudflare's secure secret interface; verify only names and availability.
- Do not route Production traffic before the Worker bindings, variables, secrets, compatibility date, and environment gates match the last known-good Pages Production deployment.
- Record the active Pages deployment and current route configuration before each switch. Rollback means restoring the previous `/api/*` routing target first; do not alter databases or migrations as part of a code rollback.
- Current rollback: first restore the previous known-good API Worker version while retaining its route. To return traffic to Pages Functions, first restore a reviewed Pages deployment containing those Functions, then remove the Worker route and reconcile the Wrangler config. The current Production Pages artifact is static-only, so removing the route alone would leave `/api/*` without a handler. Do not roll back or modify D1/R2 data.
- No D1 schema/data migration is required for this deployment-boundary change.
- The Production Worker is configured with `workers_dev: false`. Its only public target is `opencourts.us/api/*`; there is no standalone public `workers.dev` endpoint that can bypass the normal same-origin routing path.

## Activity log

### 2026-12-05 — Play Together frontend copy and status polish

- Preserved the canonical iOS checkout and its user-owned staged/unstaged
  changes. Prepared the website release in the isolated clone
  `/private/tmp/opencourts-frontend-copy-production-20261205`.
- Starting point was `origin/main` `a82782eb258e6e2a8172964e45c2bcb6b1fd92b4`,
  which already contains the recurring schedule release. Reviewed the scoped
  frontend diff; commit `875bd3df3492e533631bf246586415029755dd34`
  (`Polish Play Together page copy and statuses`) changes only eight `src/*.tsx`
  files. No API, Worker, D1, security-header, or native-app source was included.
- `npm run build:frontend:release` succeeded and produced `dist-frontend/`.
  The artifact contains 78 files and no Functions, backend, or Worker entry
  point. `git diff --check origin/main...HEAD` passed. The existing MapLibre
  large-chunk warning remains. `npm ci` reported four existing dependency
  advisories (3 high, 1 critical); no dependency changes or auto-fixes were
  made as security updates were explicitly deferred.
- Fast-forwarded the isolated `main` to the reviewed commit and pushed
  `875bd3d` to `origin/main`. The guarded command
  `ALLOW_PRODUCTION_PAGES_ASSET_DEPLOY=opencourts.us npm run deploy:pages:assets`
  completed successfully. Production Pages deployment is
  `aa4c6e78-8b2a-4add-ba95-ce2bf775545a`
  (`https://aa4c6e78.opencourts.pages.dev`). The previous active deployment
  was `6a32c785-17a1-4c98-ae37-82342013dde0`.
- Post-deploy HTTP checks returned 200 for `/`, `/play-together`,
  `/play-together/groups`, `/play-together/my-games`,
  `/play-together/players`, `/play-together/create`,
  `/play-together/manage-series`, and `/api/auth/me` (JSON). Production HSTS,
  `nosniff`, and Referrer-Policy response headers were unchanged. The security
  audit fixes remain deferred and were not deployed.

### 2026-11-27 — initial read-only discovery

- Confirmed the active branch is `feature/play-together`, HEAD `99f03f6`. The working tree contains many unrelated user changes; all were preserved.
- Read `docs/DEPLOYMENT_WORKFLOW.md`, `docs/PRODUCTION_ROLLOUT.md`, and `docs/PRODUCTION_ISSUE_HANDOVER.md` for existing release boundaries and known native-auth failure mode.
- Downloaded the Pages project configuration to a temporary directory using Wrangler's experimental `pages download config`; extracted only binding metadata and variable/secret names. No secret values were inspected.
- Confirmed root Pages Functions are route wrappers over shared `functions/lib` logic and found eight Production secret names. This proves the new Worker needs secure secret setup before traffic can move.
- No application source, Worker, Cloudflare route, Pages setting, secret, database, or Production resource was changed in this phase.

### 2026-11-27 — Worker adapter and dry-run validation

- Added `backend/api-worker.ts`, a thin adapter that forwards the existing 14 API paths to their current handlers. It retains the incoming `Request` (including query, headers, cookies, and body), exposes the existing runtime `waitUntil`/`passThroughOnException` methods, and does not duplicate business logic.
- Added `backend/wrangler.jsonc` with separate Worker names and D1/R2/service/AI bindings for Preview and Production. Production declares `workers_dev: false` and the exact `opencourts.us/api/*` route; Preview remains isolated on its own Worker name. The route is not attached until deployment. The config contains no secret values, and Production resource IDs are copied from the read-only Pages configuration audit.
- Generated `backend/worker-configuration.d.ts` from Wrangler config using `--include-runtime=false`, so binding and secret names stay in sync without importing a second, conflicting runtime type library. Added `backend/tsconfig.json` and the `npm run typecheck:api` command for a strict isolated type-check of the Worker and imported API graph.
- Ran Wrangler `deploy --dry-run` against the Production Worker environment. Wrangler bundled 1,541.94 KiB (218.60 KiB gzip) and resolved the declared D1, R2, service, and AI bindings. Dry-run did not upload or deploy a Worker.
- `npm run typecheck:api` passes. Wrangler's generated binding types check passes with `--include-runtime=false`. The existing Functions type-check also passes. These checks establish type/config consistency, not behavioral equivalence.
- `git diff --check` passed for the separation files. No test suite was added or run.
- Queried Preview secret *names only*. Pages Preview lacks `GEOAPIFY_API_KEY` and `WEATHERAPI_KEY` compared with the Worker’s declared secret set, so Preview parity is not ready. Secret values were never read or printed.
- Added the Preview middleware at `functions/api/_middleware.ts`. It uses the `API_WORKER_PREVIEW` service binding and `API_WORKER_PREVIEW_ENABLED=true` Pages Preview variable. The strict Pages Functions type-check and API Worker type-check both pass. Pages Preview settings have not been changed; the service binding and flag still need to be configured before the bridge can activate.
- Ran `npx wrangler deploy --dry-run --env preview --config backend/wrangler.jsonc`. Wrangler bundled the adapter and resolved only the Preview D1 (`opencourts-dev`), R2 (`opencourts-media-dev`), image-processor service (`opencourts-media-processor-dev`), and AI bindings. Dry-run did not upload or deploy a Worker. `git diff --check` passed for the separation files.
- No Worker deployment, route change, Pages setting, DNS change, secret write, database operation, or Production deployment occurred.

### 2026-11-27 — Preview configuration follow-up

- Downloaded the Pages project configuration to `/private/tmp/opencourts-preview-config-audit/wrangler.toml` and inspected Preview metadata only. The default Pages environment uses the stable feature alias, `PLAY_TOGETHER_ENABLED=true`, and development media/auth/push flags. No secret values were inspected or printed.
- Confirmed the `opencourts-api-preview` Worker does not exist yet. The Pages Preview secret-name inventory has five API secrets; `GEOAPIFY_API_KEY` and `WEATHERAPI_KEY` are absent. Existing secret values cannot be retrieved for transfer, and no local secret file is present.
- Added the non-secret Preview auth/feature/runtime gates to `backend/wrangler.jsonc`. No secrets or Production settings were modified.
- The Preview Worker cannot be safely deployed or bound yet: its seven API secrets must be entered in the Worker Preview environment first, and the Pages Preview deployment must include the middleware before the binding/flag can be activated. No Worker, Pages deployment, service binding, secret, database, or Production resource was changed.
- Attempted `npx wrangler deploy --env preview --config backend/wrangler.jsonc` after the dry run. Wrangler rejected deployment before creating the Worker because all seven `secrets.required` values must be supplied through `--secrets-file` on the first deployment. No Worker was created and no resource was changed.
- After the user rotated the credentials previously visible in screenshots, validated `/Users/bigdataanalalytica/Desktop/opencourts-preview-secrets.json` without printing its values. The Apple private key contained literal line breaks, so normalized them as JSON escapes and rewrote the file with mode `0600`; all seven required keys are now present. Deployed `opencourts-api-preview` with `npx wrangler deploy --env preview --config backend/wrangler.jsonc --secrets-file ...`. Cloudflare returned version `465cdf2b-507a-4f83-be33-e9502b16fc18`; only the development D1/R2/service/AI bindings and Preview vars were attached. `workers_dev` is disabled and the Preview Pages service binding is not configured, so this deploy did not expose a public endpoint or route traffic. Confirmed version status with `wrangler deployments status`.
- Published the API bridge to Pages **Preview only**. To keep the large dirty working tree out of the upload, created an isolated temporary staging tree from committed baseline `99f03f6`, copied in only `functions/api/_middleware.ts`, and added `API_WORKER_PREVIEW_ENABLED=true` plus the `API_WORKER_PREVIEW` service binding to a temporary copy of the downloaded Pages config. Built with the repository's `npm run build:dev` flow and deployed branch `feature/play-together` as `d8bfe17c`; alias remains `https://feature-play-together.opencourts.pages.dev`. Downloaded Preview settings afterward and confirmed the service binding targets `opencourts-api-preview`, while the `env.production` section still has only its existing production bindings. Read-only `GET /api/auth/me` and `GET /api/courts` through the Preview alias both returned HTTP 200. No Production Pages deployment, Worker route, database operation, or Production setting was changed.
- Began the read-only Production parity audit after user acceptance of Preview. The live Pages Production environment has these 21 non-secret variable names: `APNS_ENVIRONMENT`, `APNS_KEY_ID`, `APNS_TEAM_ID`, `APNS_TOPIC`, `APPLE_CLIENT_ID`, `APPLE_KEY_ID`, `APPLE_TEAM_ID`, `AUTH_ORIGIN`, `GOOGLE_CLIENT_ID`, `MEDIA_UPLOADS_ENABLED`, `MODERATOR_PLAYER_IDS`, `NATIVE_AUTH_PRODUCTION_ENABLED`, `NATIVE_PUSH_PRODUCTION_ENABLED`, `NATIVE_PUSH_PRODUCTION_READY`, `PLAY_TOGETHER_ENABLED`, `PLAY_TOGETHER_ENVIRONMENT`, `PLAY_TOGETHER_PRODUCTION_ENABLED`, `PUSH_ENABLED`, `PUSH_ENVIRONMENT`, `PUSH_VAPID_PUBLIC_KEY`, and `PUSH_VAPID_SUBJECT`. Pages has eight Production secret names; seven match the API Worker requirements (`APPLE_PRIVATE_KEY`, `APPLE_TOKEN_ENCRYPTION_KEY`, `AUTH_RATE_LIMIT_SECRET`, `GEOAPIFY_API_KEY`, `GOOGLE_CLIENT_SECRET`, `OPENAI_API_KEY`, `WEATHERAPI_KEY`). `APNS_PRIVATE_KEY` is the eighth and belongs to the separate APNs sender, not this API Worker. The API Worker's `env.production` currently has **zero vars**, so runtime parity is not ready. Production bindings match by name (`COURTS_DB`, `PLAY_TOGETHER_MEDIA`, `PLAY_TOGETHER_IMAGE_PROCESSOR`, `AI`), but bind to the Production resources. Secret values were not read. No Production setting/resource was changed.
- Completed the Production Worker parity map by tracing the 14 routes dispatched by `backend/api-worker.ts` into their handlers. Documented which Pages variables are required to preserve API auth/feature behavior, which push values are unused by these request handlers, and the seven secrets to source from Production Pages. Confirmed `CF_PAGES_BRANCH=main` must be set explicitly in the Worker because it is a Pages-provided variable used by production auth gates. The Production APNs signing key is not used by this API request path and remains with the separate sender. No secret values were read or copied.
- Documented the first-cutover fallback: remove the API Worker route so the existing Pages Functions resume `/api/*`; a Worker code rollback alone would leave the route on the Worker. The canonical Wrangler config must then be reconciled before any later deploy. The fallback and parity map are documented only; no Production route, Worker, secret, binding, Pages setting, or deployment was changed.
- Provisioned the Production API Worker without traffic routing. Copied the 21 non-secret values from the read-only Production Pages snapshot into `backend/wrangler.jsonc` and explicitly set `CF_PAGES_BRANCH=main` for auth-gate parity. Removed the Production route from the config and kept `workers_dev:false`; the first deploy therefore had no target. Based on the user's confirmation that the API secret values match, used `/Users/bigdataanalalytica/Desktop/opencourts-preview-secrets.json` to set the seven API secrets. Before deployment, validated required names and the encryption key's 64-hex format without printing values; the file permissions were `0600`. Cloudflare deployment `04878a81-fdfb-47ae-ab55-ff0e19e9a867` succeeded for `opencourts-api-production`; Wrangler reported `No targets deployed`. A subsequent secret-name query showed all seven expected names and no APNs private key. A Production dry-run resolved the intended D1, R2, image processor, and AI bindings. No Production Pages route, DNS, Pages setting, database, or API traffic was changed. Stored Production secret values are not readable through this audit, so equality with Pages relies on the user's confirmation.
- Captured the pre-cutover baseline: Wrangler lists Pages Production deployment `03e7d71e-d7a7-4f60-afb9-8407180cab4f` as the latest Production deployment on `main`; live `GET https://opencourts.us/api/auth/me` returned HTTP 200. Confirmed Worker deployment `04878a81-fdfb-47ae-ab55-ff0e19e9a867` is active with no targets. A first courts probe used bounding-box parameters instead of the handler's required `lat`/`lon`, so it returned HTTP 400 before data access and is not a valid health check; no repeat request was made. No route or traffic setting changed.

## Open work

- The deployment boundary is operational: Production `/api/*` is routed to `opencourts-api-production`; Preview `/api/*` is bridged to `opencourts-api-preview`; Production website publishes use a guarded static-only artifact. Do not treat this as a submodule or separate repository: the frontend and Worker source remain in one repository but have distinct build/deploy paths.
- Preview artifact isolation is published and the API bridge is live. Preview Apple and Google readiness is enabled; a full interactive OAuth redirect/callback and native-device sign-in acceptance remain open after the Apple key repair.
- Legacy backend handlers still exist in the Pages Functions source tree. Remove or retire those duplicates in a separately reviewed cleanup after confirming route coverage and rollback. Until then, keep the Worker route active.
- Rollback must be coordinated: the current Production Pages deployment is static-only and cannot serve as the API fallback. To roll back the Worker route, first restore a known Pages deployment/artifact containing the previous Functions, then remove the Worker route; rolling back only the Worker version or removing its route without restoring that Pages artifact is not a complete rollback.
- Production frontend publishes require the documented manual asset-only command; Git pushes to `main` do not trigger a Production Pages deployment. Preview Pages builds still trigger from Git. No database schema migration is part of this separation work.

### 2026-11-27 — Production API route cutover

- Added the `opencourts.us/api/*` route to the Production environment in `backend/wrangler.jsonc`; the Production Worker remains `workers_dev:false` and uses the already-provisioned Production D1/R2/service/AI bindings and seven secrets.
- `npx wrangler deploy --dry-run --env production --config backend/wrangler.jsonc` resolved the expected Production bindings and variables without errors.
- Deployed `opencourts-api-production` with `npx wrangler deploy --env production --config backend/wrangler.jsonc`. Cloudflare attached `opencourts.us/api/*` and returned version `42ade6ea-c34d-434f-9377-bf27d453929e`.
- Read-only live smoke checks returned HTTP 200: `GET /api/auth/me` (signed-out session behavior), `GET /api/courts?lat=38.85&lon=-77.3`, and `GET /` (Pages frontend).
- No Pages deployment, frontend asset, Pages Function, DNS record, secret, D1 schema/data, or R2 object was changed. No backend business logic changed as part of the route cutover; this activates the previously deployed Worker adapter.
- Rollback point: remove only the Worker route in Cloudflare Dashboard (`Workers & Pages` → `opencourts-api-production` → `Settings` → `Domains & Routes`) to return `/api/*` to the still-deployed Pages Functions, then reconcile the Wrangler config before the next Worker deploy.

### 2026-11-27 — asset-only Production Pages release path

- Added `build:frontend` and `build:frontend:release`. This uses the app TypeScript project and Vite only; it does not run `tsc -p functions/tsconfig.json`. Production route/SEO preparation accepts the dedicated `dist-frontend` output.
- Added `deploy:pages:assets`. It only allows `main`, requires a clean checkout and `ALLOW_PRODUCTION_PAGES_ASSET_DEPLOY=opencourts.us`, confirms the canonical Production route and an active Worker deployment, and requires HTTP 200 from the read-only `/api/auth/me` health check. It rejects an artifact containing `functions/` or `_worker.js` and runs Wrangler with `dist-frontend` as its working directory so the repository-root Functions cannot be discovered.
- Added `dist-frontend/` to `.gitignore` and documented the release/rollback process in `docs/DEPLOYMENT_WORKFLOW.md`.
- Verified `npm run build:frontend:release` completes. The artifact contains the frontend and production route/SEO pages; inspection confirmed no `functions/` directory or `_worker.js`. `node --check scripts/deploy-pages-assets.mjs` and `git diff --check` passed for the workflow files.
- At the end of the asset-only tooling phase, no Pages deployment or Cloudflare dashboard change had yet been made. Preview remains on its existing branch workflow because its API bridge currently depends on `functions/api/_middleware.ts`; the Production build setting was disabled in the subsequent activity entry below.

### 2026-11-27 — disable automatic Production Pages builds

- Read the Cloudflare Pages project `opencourts` settings through the Cloudflare API. Before the update, the Git source was GitHub, Production branch was `main`, automatic Production deployments were enabled, and Preview deployments were enabled for all branches.
- Disabled only `source.config.production_deployments_enabled` through the Pages project update API. Kept the source connection, Production branch, and Preview deployment policy unchanged.
- Read the project back after the update: `production_deployments_enabled=false`, `preview_deployment_setting=all`, Production branch `main`.
- No Pages deployment, Worker route, DNS, secret, database or source repository setting was changed. Future Production website releases now use the guarded manual asset-only command; Preview remains Git-triggered.

### 2026-11-28 — verify Cloudflare Pages deployment behavior and release

- Read the current `opencourts` Pages project configuration from Cloudflare. `production_deployments_enabled=false`, `preview_deployment_setting=all`, and the Production branch is `main`.
- The GitHub push event for frontend release commit `990b91bf` was recorded by Cloudflare as skipped with reason `production_deployments_disabled`. It did not run a Production Pages build. This corrects the earlier conversational description that the Git push triggered a Production Pages build.
- Published the reviewed static-only `dist-release/` artifact to Pages deployment `7690e4c6-cf49-425a-8247-a0c08b20c5f0`. Verified the landing page, sitemap entry, and chat CSS are live; Production `/api/auth/me` returned HTTP 200 afterward. No API Worker, route, backend source, database, secret, DNS, or Cloudflare deployment setting changed in this release.
- Current website procedure remains [`DEPLOYMENT_WORKFLOW.md`](DEPLOYMENT_WORKFLOW.md). Production Git deployments are disabled; Preview Git deployments remain enabled. Do not infer that a push to `main` publishes Production.

### 2026-11-27 — isolated Preview artifact build

- Added `build:frontend:preview` to produce `dist-preview/` independently from the Production-only `dist-frontend/` artifact. The Preview artifact receives the development route aliases, noindex headers, and development Android app association.
- Added `scripts/prepare-preview-pages.mjs` to copy only `functions/api/_middleware.ts` into the Preview artifact. This preserves the Pages service-binding bridge to `opencourts-api-preview`; no API Worker source, backend handler tree, or Production binding is copied.
- Updated `prepare-dev-pages.mjs` to accept only its known development output directories, and ignored `dist-preview/` in Git.
- Verified the Preview frontend build succeeds and `wrangler pages functions build dist-preview/functions --project-directory dist-preview` compiles the middleware. Confirmed the generated artifact has the expected Preview middleware, `X-Robots-Tag: noindex, nofollow`, and development Android association. `git diff --check` passed.
- This is a local build verification only. No Preview or Production Pages deployment, API Worker deployment, binding, database, DNS, secret, or Git push was performed. Hosted Preview acceptance remains the next release step after the artifact is reviewed and published intentionally.

### 2026-11-27 — publish isolated Preview artifact

- Before publishing, confirmed `opencourts-api-preview` had an active deployment and the current Preview signed-out auth endpoint returned HTTP 200. Confirmed the artifact contained `functions/api/_middleware.ts` and no Advanced Mode `_worker.js` entrypoint.
- Published only `dist-preview/` to Pages project `opencourts`, branch `feature/play-together`, using `wrangler pages deploy dist-preview --project-name opencourts --branch feature/play-together --commit-dirty`. Pages deployment ID: `bb4beb67-cc28-4d86-bc72-ad26f7fb0a60`; immutable URL: `https://bb4beb67.opencourts.pages.dev`; stable Preview alias: `https://feature-play-together.opencourts.pages.dev`.
- The repository had 57 changed/untracked status entries. Wrangler was explicitly told the commit was dirty; its deployment list displays source `99f03f6`. This upload therefore includes the complete current Preview artifact and is not represented as a clean, reviewed Git commit. No Git push or commit was made.
- Post-deploy read-only checks: Preview homepage HTTP 200 with noindex; `/play-together/players.html` canonicalized with HTTP 308 to `/play-together/players`, which returned HTTP 200 and noindex; Preview `/api/auth/me` HTTP 200; Preview `/api/courts?lat=38.85&lon=-77.3` HTTP 200. Wrangler listed the new deployment as Preview on `feature/play-together`.
- Production `/` and `/api/auth/me` both returned HTTP 200 after the Preview upload. No Production Pages deployment, API Worker deployment, database, DNS, secret, or binding was changed. `git diff --check` passed.
- Manual signed-in account flows and on-device visual review remain for the owner to check at the Preview alias. Production frontend release is still separate and requires a clean, reviewed `main` commit.

### 2026-11-27 — prepare Production asset candidate after Preview acceptance

- After the owner confirmed the deployed Preview looks good, ran `npm run build:frontend:release` from the current `feature/play-together` working tree. TypeScript/Vite build completed and the Production route/SEO, policy identity/canonical, and bundled map-worker checks passed.
- Inspected `dist-frontend/`: 77 files; no `functions/` directory, no `_worker.js`, no Preview `noindex` header, and no development Android app association. This is the static-only Production candidate corresponding to the same current frontend source used for Preview.
- The Vite build emitted its existing large-chunk advisory for the MapLibre chunk; build completed successfully. `git diff --check` passed.
- No commit, push, or Production deployment was performed. The checkout remains on `feature/play-together` with 57 changed/untracked status entries; the guarded Production deploy requires a clean checkout on `main`. The candidate must be reviewed and promoted through that clean, committed path before publishing.

### 2026-11-27 — frontend-only Production release

- Created frontend release commit `587ad40920bc40443b58b52b4e7608d359ec5777` on top of `origin/main` `3e6996300c42243aa249fc8bbea7d80ec6c89db2`. It includes the new player landing page, button-system CSS, related website UI/copy updates, and the three earlier frontend commits. The commit contains no `backend/`, `functions/`, `ios-app/`, Android, or Worker configuration files. Pushed this commit to `main`; the original `feature/play-together` checkout and its dirty changes were left untouched.
- Built and inspected a 61-entry production static artifact. It contains no `functions/`, `_worker.js`, backend, or native app entry. Production `GET /api/auth/me` returned 200 with Google and Apple providers ready; the API Worker remained on version `42ade6ea-c34d-434f-9377-bf27d453929e`.
- **Deployment correction recorded:** the first Wrangler invocation used the monorepo as its working directory and reported that it uploaded a Pages Functions bundle (deployment `7503a039-3246-4cd5-99bc-bd825b8096b4`). This was not the intended frontend-only upload. Immediately issued a second deployment with Wrangler's working directory set to the isolated static artifact directory. The resulting deployment `7c50b3e0-8925-4a09-8c19-13ce8cbf09b2` uploaded assets and `_headers` only; Wrangler reported no Functions bundle. This is the current Production deployment. The Pages Functions bundle from the first deployment is not active. Do not use the monorepo root as Wrangler's working directory for a static-only release.
- Post-deploy Production checks returned HTTP 200 for `/`, `/find-tennis-players`, `/best-time-to-play-tennis`, `/privacy`, `/terms`, `/delete-account`, `/sitemap.xml`, and `/api/auth/me`. Google and Apple readiness remain true. No API Worker deploy, database migration/write, secret/binding change, or iOS release occurred.
- Candidate Preview `https://874cb460.opencourts.pages.dev` serves the home and player landing routes with expected `noindex` headers. Its `/api/*` routes are not bridged. The stable Preview alias returns HTTP 200 from `/api/auth/me`, but currently reports both Google and Apple providers unavailable, so its sign-in buttons are disabled. Production sign-in readiness is unaffected; Preview OAuth client identifiers still need to be configured on `opencourts-api-preview` before signed-in Preview acceptance.

### 2026-11-27 — Preview web sign-in readiness

- Owner supplied Apple Key ID `PL878X442V` and Team ID `D8Z42UUJXX`; these match the existing Production Apple identifiers. Added the existing Apple web client ID and Google OAuth client ID to `env.preview.vars` alongside those Apple IDs. No secret values were read, printed, or changed.
- Confirmed `opencourts-api-preview` already had the required seven secret names configured (Apple private key/encryption key, auth rate-limit secret, Google client secret, Geoapify, OpenAI, and WeatherAPI); values remain hidden.
- Deployed only `opencourts-api-preview` with `npx wrangler deploy --env preview`. New Worker version: `7ee5f54c-d777-4a22-9e34-1b796d5d8c0d`. It retains the isolated `opencourts-dev` D1, development media bucket, image processor, and Preview variables. No Production Worker, Pages deployment, database migration/data, or iOS source/build was changed.
- Read-only `GET https://feature-play-together.opencourts.pages.dev/api/auth/me` returned HTTP 200 and now reports Google and Apple providers ready. This enables the Preview sign-in options. The owner still needs to complete an interactive provider login to confirm the OAuth provider consoles accept the Preview callback URLs; provider readiness alone does not prove that final redirect/callback round trip.

### 2026-11-27 — repair Apple sign-in PEM secret

- Owner reported the same Apple sign-in error on Production and Preview. Inspected the owner-provided local JSON without printing or logging secret values. It was valid JSON, but the `APPLE_PRIVATE_KEY` opening PEM delimiter had four leading hyphens (`----BEGIN...`) instead of the required five. The closing delimiter and key material were intact. Corrected only that delimiter in the local credentials JSON and restricted its file mode to owner read/write.
- Parsed the corrected key locally with Node's crypto key parser; it is a valid EC P-256 private key with the complete PEM delimiters. Updated only the `APPLE_PRIVATE_KEY` secret on `opencourts-api-preview` and `opencourts-api-production`, piping the validated value directly to Wrangler without displaying it. No Apple APNs key, other secret, provider ID, or backend source code was changed.
- Wrangler's secret-change deployments are active: Preview version `5f302d75-c677-4499-994c-c03d6406222c`; Production version `bf43e899-04ff-4ac0-b9ff-836003957db4`. Each Worker retains its existing environment bindings; no D1 migration or data change occurred.
- Verified `POST /api/auth/apple/start` returns HTTP 200 on both `https://feature-play-together.opencourts.pages.dev` and `https://opencourts.us`, which exercises Apple client-secret signing with the corrected key. `/api/auth/me` continues to report Apple ready. This verifies server-side Apple flow startup; full browser redirect/provider callback and device sign-in still require owner interaction.

### 2026-11-27 — migration acceptance and documentation handoff

- The owner confirmed Apple and Google sign-in work on the Production website and native iOS app, closing the Production/native authentication acceptance follow-up. Preview Apple flow startup was previously verified, but its complete external provider callback remains unconfirmed.
- Ran `npm run typecheck:api`; it passed. Ran read-only API route checks against Production and the stable Preview alias. Both environments returned matching behavior: public auth/courts/suggestion/geocode/weather endpoints were available; signed-out player/discussion/push routes returned expected 401s. No invitations, notifications, chats, accounts, or other user records were written.
- Kept shared `functions/api` and `functions/lib` source because the API Worker imports these handlers and local development uses them. Production Pages receives no Functions. This documents source reuse without coupling frontend deployment to backend deployment.

### 2026-11-28 — Preview player search by nearby general area

- Implemented location-based Player discovery in the API Worker. A U.S. city or ZIP search resolves to a general area center; discoverable profiles with saved centers within 25 miles are sorted nearest first. The API response does not expose coordinates or distance. Profile street-address input is rejected for coordinate resolution; existing profiles without a valid general-area center remain unlocated.
- Added D1 migration `0044_player_location_coordinates.sql` and configured only the Preview D1 binding's `migrations_dir` to the canonical `functions/db/migrations/` directory. Reviewed the Preview target identity and pending list; migration 0044 was the sole pending migration. Created a pre-migration Preview D1 export, then applied only migration 0044 to `opencourts-dev` (`cae4849c-3e99-4945-9d70-bef7b48707ce`). Production D1 was not changed.
- Updated profile writes to resolve and store city/ZIP centers when safe. Existing active, discoverable Preview profiles were backfilled only when their saved location resolved to a recognized general-area result. One profile was eligible and updated; unresolvable locations were left without coordinates. No email, street address, or coordinates were included in output or API responses.
- Ran `npm run typecheck:api` and `git diff --check` successfully. Deployed only `opencourts-api-preview`; its current active Worker version after the follow-up validation change is `fac95971-899f-4706-ad4e-2603efb84296`. The first deploy exposed stale geocoder cache records without the new area-type metadata, so the geocoder cache key was versioned and Preview API redeployed before the single backfill. Read-only Preview geocoder checks return general-area results for both ZIP `22033` and “Fairfax, Virginia.”
- No Pages asset, frontend, Production Worker, Production D1, secret, binding, DNS setting, iOS source, or native release was changed. Preview API source remains an uncommitted backend-only change pending review and commit; the Preview deployment used the current working tree.

### 2026-11-28 — Require a general location for player discovery

- Updated the website profile form so enabling “Allow my profile to appear in player discovery” makes General location required. The form displays an inline explanation next to the field and uses native required-field validation to block an empty save. Updated the profile intro to explain the conditional requirement.
- Added the matching API validation to `/api/auth/me` so clients cannot save a discoverable profile without a location. The API message states that a general location is required. This rule applies to all clients; no iOS source was modified.
- This follow-up is scoped to the same feature Preview release. Production, backend data beyond the previously recorded Preview migration/backfill, secrets, and native app builds remain untouched.

### 2026-11-28 — Fix dark-mode lime action foregrounds in Production

- Corrected the shared dark-mode action tokens so lime primary buttons use dark-green text in their default, hover, and pressed states. This includes profile Save, Find players, Find games, and other shared primary actions. Light-mode colors are unchanged.
- Built and published the static-only Production Pages artifact from frontend commit `a808889` as deployment `106ef601.opencourts.pages.dev`. Live `/interactions.css` returned HTTP 200 and contained the dark-mode lime background and dark foreground tokens. Production `/api/auth/me` remained HTTP 200.
- No API Worker, backend source, database, secrets, DNS, or iOS source/build was changed.

### 2026-11-28 — Ensure browsers receive the updated interaction stylesheet

- Follow-up investigation found Production's custom domain continued to return the old four-hour cache policy for `/interactions.css`, even after the static Pages `_headers` rule was updated. Added a version query to the stylesheet link in the no-cache HTML and an explicit `_headers` rule for future revalidation.
- Published static-only Pages deployment `c0e61bbe.opencourts.pages.dev` with the header rule, then `532adad9.opencourts.pages.dev` with the versioned stylesheet URL. Verified the live homepage serves `/interactions.css?v=2026-11-28-dark-actions`, the stylesheet returns HTTP 200 and contains the dark foreground tokens, and `/api/auth/me` remains HTTP 200.
- No API Worker, backend source, database, secrets, DNS, or iOS source/build was changed.

### 2026-11-28 — Dark mode lime hover button contrast

- Audited shared application actions and landing/information page calls to action. In dark mode, bright lime hover backgrounds now use a dark green foreground. The shared rules cover primary actions such as Find players and Invite to game, while explicit landing and support page overrides use the same foreground treatment.
- Light mode hover colors remain unchanged. Built the Preview-only website artifact and deployed it to the Pages branch alias `https://feature-play-together.opencourts.pages.dev` (deployment `8e7a68c2.opencourts.pages.dev`). The API Worker was already active at version `fac95971-899f-4706-ad4e-2603efb84296`; this styling deploy did not redeploy the API.
- Confirmed the Preview player page, Find games page, shared interaction CSS, landing CSS, and `/api/auth/me` return HTTP 200; the served CSS contains the dark lime hover foreground rules. No Production deployment, database change, secret change, or iOS source was changed for this styling fix.

### 2026-11-28 — Production player discovery and profile validation release

- Reviewed the Production deployment workflow before release. Verified the Production D1 identity (`opencourts-courts`, `56c414b7-aca5-429b-acfa-b9e8e87b052b`) and confirmed migration 0044 was the only pending migration. Created a fresh, owner-only Production D1 export at `/private/tmp/opencourts-production-before-player-proximity.sql` (outside Git), then applied `0044_player_location_coordinates.sql`. A subsequent migration listing reported no pending migrations.
- Backfilled coordinates only for active profiles already opted into discovery and with a saved general location that resolved to a validated U.S. city/ZIP area. Five profiles were updated initially; two could not be safely resolved and were left unchanged. After the owner confirmed county-level and city-level general areas for those profiles, both were backfilled, for seven total; no eligible discoverable profiles remain without coordinates. The temporary SQL file from the initial backfill was removed after execution. No names, emails, street addresses, or coordinates were written to logs.
- Deployed the reviewed API commit `6c056d1` to the existing Production Worker `opencourts-api-production`; active version is `23ff7457-ffaf-40cf-bffc-cb09f797b89b`. The production route and existing bindings remain in place. Read-only checks returned HTTP 200 from `/api/auth/me` and the expected signed-out HTTP 401 from `/api/players`. No secret, DNS, or iOS source/build changed.
- Isolated the website changes in commit `854e669` and cherry-picked only those seven frontend files into the Pages release worktree as `8ac2b6a`; no backend, D1 migration, or native files entered the Pages commit. This includes conditional general-location validation and shared dark-mode lime-hover contrast fixes.
- Updated this workflow and architecture handoff to reflect the Production migration state and to clarify that `wrangler migrations apply` applies every pending migration.
- Built the committed Pages release with `npm run build:frontend:release`. Restored a static-only guarded Production build/deploy path on `main`; the deploy script rejects dirty/non-main releases, requires explicit environment authorization, checks the active Production API Worker plus read-only API health, and deploys only the `dist-frontend/` artifact. No Pages Functions or Worker entry point was present in the artifact.
- Published Production Pages deployment `45f9f93c-b584-4d50-9530-fb4fcba3199b` from main commit `35256dc` (`https://45f9f93c.opencourts.pages.dev`). Confirmed HTTP 200 for `/`, `/play-together/players`, `/sitemap.xml`, and `/api/auth/me` after deployment. API Worker stayed at version `23ff7457-ffaf-40cf-bffc-cb09f797b89b`; no iOS source or native app release was included.


### 2026-11-29 — Production button hover parity

- Compared the live and Preview `interactions.css` responses. Production had dark-mode primary actions set to lime at rest, while Preview used the shared green default and lime hover palette. Removed only the three dark-mode default/pressed lime overrides from `public/interactions.css`; hover remains lime with dark text.
- Built from the clean static release checkout on `main` at frontend commit `6a25726` using `npm run build:frontend:release`. Verified `dist-frontend/` contains no Functions or Worker entry point, then deployed with the guarded `ALLOW_PRODUCTION_PAGES_ASSET_DEPLOY=opencourts.us npm run deploy:pages:assets` command. Production Pages deployment: `https://12f586ac.opencourts.pages.dev`.
- Post-deploy checks: live `interactions.css` returns the green default and lime hover variables; `/`, `/play-together/players`, and `/api/auth/me` return HTTP 200. The deploy guard confirmed an active Production API Worker before publishing; Worker code/version, database, secrets, and iOS source/build were not deployed or changed.


### 2026-11-29 — Production website invite activity layout

- Promoted the reviewed website-only commits `a15aa92` and `d7ebd0d` to `main`. They render eligible player activity badges in the game invite picker and place the badge under the player name on phone layouts. The same release retains green default primary actions with lime hover treatment.
- Built the clean static release artifact and deployed through the guarded Pages asset workflow as `https://c1093cbc.opencourts.pages.dev`. The artifact contains no Pages Functions or Worker entry point. Production home and Players pages returned HTTP 200 after deployment; `/api/auth/me` returned HTTP 200.
- No Worker, database, secrets, iOS sources, or app build were deployed. The Production `players/game-invitees` API has not yet received the `activityStatus` response update, so this website UI release alone does not provide activity data in that picker. A Production Worker release remains a separate deployment decision.


### 2026-11-29 — Production game-invitee activity and proximity API

- Deployed only committed API source `3acb30d` to the existing `opencourts-api-production` Worker using `npx wrangler deploy --env production --config backend/wrangler.jsonc`. The new active Worker version is `144cc518-b575-497b-8f1a-447df4916b32`; route remains `opencourts.us/api/*`.
- The shared `/api/players/game-invitees` response now includes coarse `activityStatus` categories and uses the same validated city/ZIP center, 25-mile radius, and nearest-first ordering as player discovery. This API serves both the website and iOS app. It returns no exact activity timestamp, coordinates, or distance. No D1 migration, binding, secret, Pages, or native app release was included.
- `npm run typecheck:api` passed before deployment. Post-deploy `/api/auth/me` returned HTTP 200; unauthenticated `/api/players` and `/api/players/game-invitees` returned the expected HTTP 401. Wrangler confirmed the new active Production version.
- The iOS UI changes remain a separate native source/build release. The Worker is now ready to provide the shared data contract to both clients; the app must include the native UI changes for activity badges and nearby search to appear there.

### 2026-11-28 — Production game invite location suggestions and hover contrast

- Updated the website's game invite player search to use the existing shared city/ZIP autocomplete component, matching player discovery and profile location input. Selecting a suggestion fills the general-area label for the existing invite search; player-name searches remain supported.
- Made the foreground explicitly black for dark-mode lime hover states on shared primary website actions, matching the Preview treatment.
- Built and deployed only the static frontend artifact from main commit `3df3688` as Pages deployment `https://3abff4ec.opencourts.pages.dev` using the guarded asset deployment workflow. Verified the deployed application CSS contains the black hover foreground and the JavaScript bundle contains the location suggestion UI. `/`, `/play-together/game`, and `/api/auth/me` returned HTTP 200.
- No API Worker, backend source, database, secrets, iOS source/build, or native release was changed. The active Production API Worker remains `144cc518-b575-497b-8f1a-447df4916b32`.

### 2026-11-28 — Restore green resting buttons in dark mode

- Corrected the website primary-action tokens after the prior hover-contrast release left dark-mode buttons lime at rest. Dark-mode primary buttons now use the same green resting background and white resting text as Preview; hover changes the background to lime and the text to black.
- Built and deployed the static-only Pages artifact from main commit `7b8d2db` as `https://ce04c2af.opencourts.pages.dev`. Verified the live compiled CSS contains the green resting token, lime hover token, and black hover foreground. `/`, `/play-together/game`, and `/api/auth/me` returned HTTP 200.
- No Worker, API source, database, secrets, iOS source/build, or native release changed.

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


### 2026-12-12 — Group role UI Production candidate; Pages publish not completed

- Isolated only the website Owner crown/role colors/confirmation-dialog changes from the broader `feature/play-together` branch. The focused source commits are `b9dbe64`, `17b9a30`, and `b0275c2`; current candidate main commit before this handoff update was `da126f3`. Source scope is `src/GroupDetails.tsx`, `src/play-together.css`, and `src/FocusedConfirmation.tsx`; no Worker, API handler, migration, or authorization change.
- Preview served `feature/play-together` commit `81598182fa12d7b1a4dda506eb2cd95f4f4678cb`, assets `index-CWQsAloa.js` and `index-C5wzIDvb.css`; the group route and unauthenticated API health returned HTTP 200.
- `npm ci` and `npm run build:frontend:release` passed; the static-only candidate was `index-BvNmhULq.js` and `index-C5wzIDvb.css`, with no Functions/Worker entry point.
- The first guarded Production attempt stopped at the read-only Wrangler deployment-status check because the saved local Wrangler OAuth session had expired; it uploaded no Pages assets. After the owner completed `npx wrangler login`, `npx wrangler whoami` succeeded and the guarded deployment completed from clean `main` at `22bfb25`. Production Pages deployment: `d176989a-5a56-493c-8f7b-5731ba071f53` (`https://d176989a.opencourts.pages.dev`).
- Post-deploy verification: `https://opencourts.us/`, `/play-together/groups`, and `/api/auth/me` each returned HTTP 200. The live HTML references `index-BvNmhULq.js` (SHA-256 `58056753df2f6d39b721975018fdd6ca74341fa3cbeb48e620f3e28a97aca05c`) and `index-C5wzIDvb.css` (SHA-256 `8eb81530138de1a9066fa1dce3ea6f001683da3dd5dafad128bc5e6067908d73`). No Worker, API handler, migration, database, secret, or authorization change was made. Wrangler login is local tooling state; Production API deployment does not refresh it. See `DEPLOYMENT_WORKFLOW.md` for the preflight and recovery procedure. Do not use the Sites plugin or alter the API Worker for this static-only release.
