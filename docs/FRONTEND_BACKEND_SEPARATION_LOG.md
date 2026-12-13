# Frontend and backend deployment separation log

**Started:** November 27, 2026
**Owner request:** Make frontend releases unable to replace or regress the Production API, document each step, and use a sustainable engineering approach.
**Status — complete:** Dedicated API Workers are active in Preview and Production, Production `opencourts.us/api/*` routes to `opencourts-api-production`, and the current Production Pages artifact is static-only. Frontend and API deployments have separate build/deploy paths. Production Pages automatic Git deployments are disabled; Preview Git deployments remain enabled. No D1 schema/data migration was part of this separation. The owner confirmed Apple and Google sign-in work on the Production website and native iOS app after the Apple private-key PEM correction. Preview's server-side Apple flow starts, but its full provider callback was not separately confirmed.

For the concise current architecture, safe future release steps and rollback
procedure, read [DEPLOYMENT_ARCHITECTURE.md](DEPLOYMENT_ARCHITECTURE.md).
This file retains the full dated investigation and migration activity log.
The dated native boundary check, migration sequence and activity entries below
are historical evidence, including their “current,” “pending” and “not deployed”
claims. For current deployment identities use the architecture snapshot; for
current native branch/build/submission status use the [iOS handover](../ios-app/IOS_APP_HANDOVER.md).
The workflow, not historical commands in this log, governs new releases.

## Native iOS release boundary check — December 9, 2026

The current iOS work adds group membership/role labels in Discover, group and
game share/report actions, attendee reporting, and group/game action placement.
These are native client changes using existing `/api/groups/mine` and
`/api/players/report` routes. No API handler, Worker configuration, binding,
secret, route, or database schema was changed for this work. A read-only
Wrangler check found Production Worker version
`02527dd8-1ae3-40fe-af44-094bb4ce8da2`; the remote Production D1 migration
ledger reported no pending migrations. Wrangler did not provide a verified Git
source revision for that deployed version, so this entry records the deployment
identifier without claiming source-to-binary correlation. No Production API
deployment or migration was performed or authorized by this iOS task.

The owner subsequently confirmed a local Xcode Organizer archive for iOS
2.0.8 (15). Organizer initially reported App Store Connect authentication and
team-access errors; restarting Xcode resolved them. The owner confirms 2.0.8
(15) was submitted to Apple for review. Version 2.0.7 remains live until Apple
approves and releases the new build. This is unrelated to API deployment. The
website's current production version is live; this native release work did not
change website or Worker source.

The Discover membership badge was initially missing because the public
`/api/groups` response does not include the signed-in viewer's role. The native
client now overlays matching membership data from the existing authenticated
`/api/groups/mine?scope=all` response, following its cursor pages so the
endpoint's 100-row page size does not omit later memberships. This is a
client-side composition fix; no public endpoint or API contract change was
made. Xcode BuildProject passed after the fix. Simulator installation/launch
was reported, but visual badge acceptance and signed archive/TestFlight
acceptance remain open.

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
2. **Build and deploy an API Worker adapter** — **done:** `backend/api-worker.ts` dispatches all existing API handler paths while preserving request URL, cookies, headers, body, `waitUntil` behavior, environment gates, and error handling. `backend/wrangler.jsonc` declares separate Preview/Production environments; the Production Worker version at that migration checkpoint was `bf43e899-04ff-4ac0-b9ff-836003957db4`. No credentials or secret values are in Git.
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

### 2026-11-28 — Native game invitation nearby-player search (Preview API deployed; Production pending)

- The native Players tab already submits city/ZIP searches to `/api/players`, which resolves a general-area center and ranks nearby discoverable profiles first. Updated the native game invitation picker to offer the same city/ZIP suggestion flow before searching.
- Updated the native profile editor to use the shared city/ZIP suggestion service for General location. When discovery is enabled, saving now requires a non-empty location selected from suggestions and shows an inline explanation if the location is missing or unconfirmed. Existing saved locations remain accepted unless edited.
- The conditional public-court-access confirmation was initially moved to the top of the native game-planning section. After owner feedback, it remains at the bottom; its visibility now uses the selected court row's access status immediately while the follow-up court lookup is in progress. The Create game action is also enabled once the form is otherwise complete and a court row is selected; tapping it shows the creating state while the fresh court-selection token resolves, then submits only after token verification.
- Fixed ZIP autocomplete selection resolving through a county/city label instead of the ZIP center. Player search now extracts a ZIP from a full suggestion label and uses the exact ZIP center, matching searches where the ZIP is entered alone.
- Updated the API Worker `players/game-invitees` handler to use the same validated general-area center, 25-mile radius, and nearest-first ordering when a city/ZIP search resolves. Name-only and unresolved text searches retain the existing text-match behavior. The endpoint still returns no precise coordinates or distances; invitation eligibility and invitation mutation behavior are unchanged. No schema or data migration is needed.
- Added the same approximate activity category returned by player discovery to eligible `players/game-invitees` results. The website game-invitation picker and native Players list/game-invitation picker each render matching activity-color badges in their own UI source. The API response adds only a coarse status (`recent`, `today`, `yesterday`, `week`, or `older`/`unknown`); exact timestamps remain private. No schema or data migration is needed.
- `npm run typecheck:api`, the Xcode project build, and `git diff --check` passed. The API source is isolated in backend-only commit `3acb30d`; the Preview Worker was deployed separately as version `59579f0c-5b61-4fd5-aada-15945f048fc6`, while the website UI was pushed in frontend-only commit `a49141d`. No D1 change, secret/binding change, iOS source deployment, or Production release was performed. Production requires its separate explicit release procedure.
- Reinstalled the current iOS build on the iPhone simulator and opened the scheduled game's invite picker. Existing rows had no activity category because the app targets `https://opencourts.us`, whose deployed API has not received the local additive `activityStatus` response change. A ZIP search normalized to Fairfax and returned no rows, also consistent with the nearest-area Worker changes still being local. No deployment was made during this verification.

### 2026-11-28 — Website game-invite activity badges to Preview

- Committed only `src/GamePlayerInvites.tsx` as `a49141d` and pushed `feature/play-together`; the configured Pages Preview branch published the website change. Confirmed the Preview homepage returned HTTP 200 and the served JavaScript includes the activity badge labels.
- No API Worker, D1, backend, iOS source, or App Store change was included in this Preview push. The local API `activityStatus` addition is not deployed, so the website UI can be previewed but the badges require the API response field to appear for live invitee results.
- Preview URL: `https://feature-play-together.opencourts.pages.dev`. The iOS source/build check is tracked separately; this website-only Preview release does not update the app.

### 2026-11-28 — Preview API activity status for game invitees

- After the owner authorized the separate Preview API release, deployed backend-only commit `3acb30d` to `opencourts-api-preview`, version `59579f0c-5b61-4fd5-aada-15945f048fc6`. Wrangler confirmed the isolated `opencourts-dev` database and development media resources; no migrations or secrets/binding changes were made.
- Read-only Preview smoke check: `GET /api/auth/me` returned HTTP 200 with the signed-out account payload. The authenticated game-invitee response could not be inspected from the CLI because it requires the owner's Preview session. Refresh the Preview site and reopen the invite picker to confirm live badges.
- Production Worker, Production database, iOS app, and App Store release were not changed. The backend commit is local and has not been pushed to Git; it is a backend-only commit and remains separate from the already-pushed website commit.

### 2026-11-28 — Mobile website invite activity badge layout

- Adjusted only the website game-invite picker layout for phone widths: player name is on the first line and location/activity metadata sits below it, with the Invite control kept aligned at the row edge. Desktop layout is unchanged. The native iOS invite row already stacks name, location, and activity badge vertically, so no iOS source change was needed.
- This is a frontend-only adjustment. No API, database, iOS source, or Production change is included.

### 2026-11-28 — Native invite row spacing

- Tightened the iOS game invitee row: name and Invite action share a line, and a location pin, general location, and activity badge share the following line. This follows owner feedback to show more players per phone screen.
- Native iOS presentation only. No web, API Worker, database, or production deployment change.

### 2026-11-28 — iOS App Store candidate status and API release reconciliation

- Current iOS source baseline is `a296bc2` on `feature/play-together`; its remote branch is synchronized to that commit. The working tree contains four native Swift files, Xcode project version metadata (`2.0.3`, build `10`), and related documentation changes. It contains no pending website, API Worker, Functions, or database source change.
- The iOS project builds and launches on the iPhone 17 simulator; the owner reports the feature flows work. This is not a signed archive or App Store upload. Native source must be committed to Git separately and released as a signed iOS binary; no Pages or Worker deployment is needed for these UI changes.
- Reconciles the earlier November 28 Preview-only checkpoint: backend commit `3acb30d` is now present on `origin/feature/play-together`, and the additive `activityStatus` API response is active in Production Worker version `144cc518-b575-497b-8f1a-447df4916b32`. No schema migration was required. The current native UI changes do not require another backend deployment.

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

### 2026-11-30 — Reminder scheduler artifact mismatch confirmed (read-only)

- Owner requested investigation only, then authorized continuing the live checks.
  Cloudflare authentication was restored. No deployment, database/config change,
  secret rotation or synthetic notification was performed.
- Active scheduler version remains `cff7613f-0e31-4e55-837b-07c47635f612` and APNs
  version `5ef2710b-2c8c-48a4-92cc-c198d0f35e67`, each at 100%. Both retain their
  Production database and minute crons; enabled gates were checked by allowlisted
  metadata. A natural scheduler invocation returned `ok` with no exceptions.
- Downloaded active scheduler code outside Git: its scheduled handler only drains
  Web Push and runs cleanup, omitting `enqueueGameReminders`, contrary to the
  reminder-labelled deployment and local source. Reminder Inbox rows total zero;
  two eligible upcoming-game 24-hour entries are missing. APNs has the reminder
  templates but only drains existing events. The producing build/checkout error
  is not yet attributed.
- [IOS-REMINDERS-2026-11-30](IOS_GAME_REMINDER_INVESTIGATION.md) records artifact
  hashes, live D1/cron evidence and an isolated scheduler-only remediation plan.
  A correction is a separately reviewed/authorized scheduler release, not a
  website/native/API/schema release. Do not replay the missed 24-hour reminder
  outside its window or treat release annotations as executable-code proof.

### 2026-11-30 — Authorized isolated reminder scheduler correction

- Owner authorized the fix, required Production-document review, and requested
  one missed-reminder test plus a notification catalog. Current workflow and
  Production rollout/readiness/setup/incident/separation records were reviewed;
  older Pages/all-migrations commands were treated as historical.
- Source commit `e7ec1ba4408ca1985e63743e753deecd5a345a2f` adds an explicit
  scheduler entry and guarded artifact-verifying release path. All 126 existing
  compiled declarations match the old Production executable exactly; only the
  generator and entry are added. 106/106 focused tests and API/Functions
  typechecks pass; the artifact test rejects the broken old bundle.
- Deployed Preview scheduler `4f7d7a23-7791-4eff-a232-c0d257bed42f`, then after
  downloaded-artifact, natural-cron and preservation checks, Production scheduler
  `237f8e5b-aeb2-42b6-b1f7-11528d09ddaa`, from a clean detached checkout of that
  commit. Both natural minute crons returned `ok`, zero exceptions. Both live
  downloaded executables passed the offline artifact check.
- Before/after metadata confirms all variables, binding targets and secret names
  preserved. Configs define no variables and retain `keep_vars`; no secret values
  were read/changed/uploaded. Production cron/date/D1/R2 and private endpoints
  remain unchanged. API stays `144cc518-b575-497b-8f1a-447df4916b32`; APNs stays
  `5ef2710b-2c8c-48a4-92cc-c198d0f35e67`. Site/auth health 200, signed-out native
  push settings 401. No Pages, native, API, APNs or media-processor release,
  migration, fixture game or Git push/merge occurred.
- Full evidence, bundle hashes, rollback and pending physical receipt are in
  [IOS-REMINDERS-2026-11-30](IOS_GAME_REMINDER_INVESTIGATION.md). The missed
  24-hour reminder was not replayed. The requested one-off test awaits exact
  profile/game confirmation. [All 26 supported notification types](NOTIFICATION_CATALOG.md)
  are now documented. Do not confuse deployment/cron acceptance with actual
  24-hour/3-hour phone receipt.


### 2026-11-30 — Moderator analytics Preview and authorized Production release

- Owner reviewed Preview and explicitly requested Production using the documented
  workflow. Preview API `561597dc-5d1b-424b-96ad-b9ee02f1c7c0` and Pages
  `ef77ee59-bba1-4010-b0e7-d5111eb1a831` served separate releases.
- API-only commit `aff144d` adds moderator-authorized aggregate account counts,
  registrations and recent activity. Reuses existing `players.last_active_at`;
  no new tracking writes, tables, migrations, polling or scheduled processes.
  Emails and account identifiers are not returned. Today uses UTC; other windows
  roll from the query time. Existing accounts only; activity is approximate.
- Clean detached API checkout passed API typecheck and all nine moderation tests.
  Clean main checkout cherry-picked only website commit `50cd802` as `c421441`;
  no API/migration/native commits were merged. Production frontend build and all
  four light/dark mobile/desktop analytics browser checks passed.
- Verified Production D1 identity and existing activity column using one read-only
  aggregate: 18 registered accounts, eight with an activity timestamp at release
  check time, 18 rows read, zero writes. No migration or data copy was performed.
- Separately deployed Production API revision `aff144d` through canonical
  `backend/wrangler.jsonc`: version `ee2870d7-5dc6-4a0e-bef0-3dad29b6cfa3`.
  All binding metadata, plain variables and secret names matched before/after;
  no secret values were printed or changed. Existing Production API route retained.
- Pushed frontend-only main commit `c421441`, built `dist-frontend`, and published
  via `ALLOW_PRODUCTION_PAGES_ASSET_DEPLOY=opencourts.us npm run deploy:pages:assets`
  from clean main. Guard verified active API, health and static-only artifact.
  Pages release: `https://3ee8a86b.opencourts.pages.dev`.
- Live `opencourts.us` player page returns 200; analytics JavaScript and theme CSS
  match the built artifact by SHA-256. `/api/auth/me` returns 200 and signed-out
  analytics returns 401.
- Rollback targets: Pages `402e69ea-987f-4ba1-8f4d-2de66d2306de`; API
  `144cc518-b575-497b-8f1a-447df4916b32` with route retained. No scheduler,
  APNs, media processor, native app or store release. Authenticated live moderator
  acceptance requires the owner's session; no user was impersonated.

### 2026-12-01 — Website performance and interaction Preview

- Owner requested a full-site Preview for review before considering Production.
  Isolated the reviewed website source/tests and compatibility handoff in a
  temporary detached worktree based on `50cd802`; the dirty iOS and API worktree
  was not staged or included. Frontend-only commit `fd85531` was pushed to
  `feature/play-together`.
- The automatic branch deployment produced `31579d72`, which served the new
  static asset but returned `{"error":"Not found."}` for `/api/auth/me` because
  the Preview API bridge is bound to the stable branch hostname. The stable
  alias still served the prior asset. Following the workflow's authorized
  fallback for an unusable automatic Preview, deployed the isolated
  `dist-preview` artifact from its own directory, including only the existing
  `functions/api/_middleware.ts` bridge. Active Pages deployment:
  `45f04849-3925-46e0-9af2-9df5168fb369`; alias:
  `https://feature-play-together.opencourts.pages.dev`.
- Verified stable alias serves HTTP 200 and `assets/index-Cg1CaqRI.js`; Feed and
  Account routes return HTTP 200; read-only `/api/auth/me` returns HTTP 200
  through the Preview Worker with no signed-in player. Preview providers report
  enabled, but actual Google/Apple sign-in remains unverified. Local candidate
  checks: frontend Preview build passed; image browser suite 13/13; focused
  in-memory group/player media handler check 1/1; `git diff --check` passed.
- No API Worker, database, Production Pages, native app, store release,
  credentials or Production data changed. The local auto-deploy URL is not the
  review link because it does not carry the stable-host API bridge. Test with
  confirmed Preview accounts/recipients only. Production Pages/API authorization
  remains separate and pending.

### 2026-12-01 — Backend performance candidate deployed to Preview API

- Followed the API-only release procedure in `DEPLOYMENT_WORKFLOW.md`. The
  candidate consists of the reviewed changes in 15 `functions/lib` files,
  including actor-bounded waitlist maintenance, optional map/schedule
  projections, badge-only notification projection, and concurrent identical
  moderation-call coalescing. Existing full response shapes remain the default;
  the new projections are opt-in. No `backend/` config/adapter, API route,
  migration, secret, native source or website asset was included.
- Preserved the mixed dirty worktree. Copied only the 15 API source files into a
  temporary detached worktree based on `50cd802` at
  `/private/tmp/opencourts-api-preview-candidate`; the deployment did not stage,
  commit or push repository changes. `npm run typecheck:api` passed. The focused
  seven-file suite passed **282/282**. Preview D1 migration listing reported
  “No migrations to apply.”
- Before deployment, Preview Worker active/rollback version was
  `561597dc-5d1b-424b-96ad-b9ee02f1c7c0`. Deployed with the canonical command
  `npx wrangler deploy --env preview --config backend/wrangler.jsonc` from the
  isolated candidate. Cloudflare returned active version
  `c7e76fd8-af63-4f8e-82d3-46bfff80193e`; bindings were `opencourts-dev`,
  `opencourts-media-dev`, `opencourts-media-processor-dev`, and Preview AI.
  No secrets were read or changed. Roll back Worker code to the prior version
  while retaining the existing Preview route/binding.
- Post-deploy read-only checks through
  `https://feature-play-together.opencourts.pages.dev`: `/api/auth/me` returned
  HTTP 200 with signed-out player `null` and Google/Apple provider flags true;
  `/api/courts?lat=38.9072&lon=-77.0369` returned HTTP 200. The latter exercises
  the public court route and external Overpass fallback, not the new projections.
- **Preview API acceptance is incomplete.** No confirmed Preview QA account was
  used, so waitlist expiry/offers/capacity/concurrency, Inbox read/archive/count
  semantics, map projections with real Preview rows, chat moderation/retries,
  and provider/APNs behavior were not exercised remotely. Local focused tests
  are not live D1/provider/device acceptance. Do not authorize Production API
  deployment based on this checkpoint alone. Next: run the documented Preview
  scenarios with confirmed Preview accounts and record route/database/provider
  observations; separately verify old installed app and website consumers.
- Production API and Production D1 were not changed. Production authorization
  remains a separate step after Preview acceptance and exact candidate review.

### 2026-12-01 — Mobile guest-count selected-state Preview fix

- From the owner’s iPhone screenshots, traced the selected guest-count fill to a
  cascade conflict: the shared `.app .pt-page .pt-secondary:not(:disabled):hover`
  rule had greater specificity than `.pt-guest-count button[aria-pressed=true]`.
  On touch Safari, the tapped button may retain hover styling, obscuring which
  guest count is selected. Increased the guest selector specificity so the
  selected fill also wins while hovered and disabled the browser tap highlight
  on these count buttons. React count state, request payload and API are unchanged.
- Added light/dark touch browser assertions that exactly one button is
  `aria-pressed=true`, its accessible name matches the selected count, and its
  computed fill matches the theme primary color after selecting 1, 2 and 3.
  The two new appearance checks and two existing touch request/cancel checks
  passed (**4/4**) in Chromium. `npm run build:frontend:preview` passed (1,659
  modules; existing large-chunk advisory). `git diff --check` passed.
- Isolated only `src/play-together.css` and `tests/games.spec.ts` in a detached
  worktree based on `fd85531`; website-only commit `1f61afd` was pushed to
  `feature/play-together`. Preview builds created Pages deployments
  `37fdee49-ceb0-4aed-b6fd-0e50adb436ff` (manual fallback) and
  `68047f7f-7506-48da-86b5-1c7b37e9202f` (branch build), both source `1f61afd`.
  Stable alias `https://feature-play-together.opencourts.pages.dev` serves
  `assets/index-B9y5eIVR.css`; fetched CSS contains the selected+hover override.
  The game route returns HTTP 200 and signed-out `/api/auth/me` remains HTTP 200.
- Preview only. No API, database, Production Pages, Production Worker, native
  app, credentials or unrelated worktree changes were included.
- Follow-up refinement: prevent a touch device's retained hover state from
  tinting the now-unselected button as well. The strengthened iPhone-emulated
  test asserts `(hover: none)`, one primary-colored selected button, and neutral
  secondary fills for both unselected counts across 1→3→2→1 in light/dark.
  All four touch checks passed again; the isolated Preview build passed. Final
  website-only commit `5252f74` is active in Pages deployment
  `db2ec86d-8ff6-447f-a538-fd7ca4a5fd40` (stylesheet
  `index-Ds2DKeWZ.css`); matching manual deployment
  `3702d55e-e617-402b-a17d-55a2a9a96fb5`. Stable alias serves the expected CSS,
  game route HTTP 200 and signed-out `/api/auth/me` HTTP 200. Physical iPhone
  Safari confirmation remains open.

### 2026-12-01 — Website and API performance Production release

- Owner authorized the website and API releases as separate operations. The
  dirty `feature/play-together` checkout was preserved. The website candidate
  was isolated on clean `main` at `c421441`; only the reviewed Preview commits
  (`fd85531`, `1f61afd`, `5252f74`) were cherry-picked. Resulting frontend-only
  main commit: `3176cc9`.
- On the clean `main` checkout, `npm run build:frontend:release` passed
  (1,659 modules). The artifact had 79 files, no `functions/` or `_worker.js`,
  no Preview noindex header, and the expected production route/SEO pages. The
  existing MapLibre large-chunk advisory remains. Focused game/map and group
  unit tests passed **112/112**; touch guest-count request/cancel and selected
  fill tests passed **4/4** in light/dark. The documented 12-test handler-backed
  browser compatibility suite passed **12/12** locally with synthetic data;
  it does not establish live Production account acceptance.
- Published only `dist-frontend/` through
  `ALLOW_PRODUCTION_PAGES_ASSET_DEPLOY=opencourts.us npm run deploy:pages:assets`.
  Active Pages deployment is `03cfb16d-f35c-468d-89bb-676fb62123de`, source
  `3176cc9`, at `https://03cfb16d.opencourts.pages.dev`. Previous active Pages
  deployment and rollback target: `3ee8a86b-7c28-49e6-85b8-935e6c7cb1b0`.
  Served JS `index-zh_KX-yp.js` and CSS `index-CM2Iubv0.css` SHA-256 hashes
  matched the built artifact (`3be6c844…9dcea` and `56607820…d5344`).
- Isolated the API release to the 15 reviewed `functions/lib` files in commit
  `38c0eef`, pushed to `release/performance-api-20261201`; no API source was
  merged into Pages-only `main`. `npm run typecheck:api` passed, the focused
  seven-file backend suite passed **282/282**, and Production D1 reported no
  pending migrations. No migration was applied.
- Deployed with
  `npx wrangler deploy --env production --config backend/wrangler.jsonc`.
  Worker `opencourts-api-production` is active at version
  `ca83b2f3-02a1-407c-a382-bf9894984683`; the existing `/api/*` route, D1/R2/
  service/AI bindings, variables, secrets, and separate push/APNs Workers remain
  unchanged. Prior Worker version and rollback target:
  `ee2870d7-5dc6-4a0e-bef0-3dad29b6cfa3`.
- Post-release checks: `/`, `/play-together/my-games`,
  `/play-together/notifications`, `/privacy`, and `/terms` returned HTTP 200;
  `/api/auth/me` and public `/api/courts` returned 200; signed-out `/api/players`
  and `/api/games/notifications` returned the expected 401. Wrangler confirmed
  both the Pages deployment and Worker version are active.
- No Production D1, R2, DNS, secret, binding, scheduler, APNs sender, iOS/Android
  source, or store release changed. Production smoke checks were read-only.
  Local synthetic tests and owner-confirmed Preview flows do not establish live
  multi-Worker D1 race behavior, provider delivery, or physical-device visual
  acceptance. Monitor latency/errors and perform scoped authenticated Production
  acceptance using confirmed owner/QA accounts. Roll back Worker code to
  `ee2870d7-5dc6-4a0e-bef0-3dad29b6cfa3` or restore Pages deployment
  `3ee8a86b-7c28-49e6-85b8-935e6c7cb1b0` if required; keep API routing attached.

### 2026-12-01 — Compact mobile court search Preview

- Reduced mobile vertical space between the court search field and results,
  tightened the “Courts near” header and filter row, and made court cards more
  compact while retaining the court name, distance, amenities, and visible
  labels. Website-only CSS change; no API, native, or Production asset change.
- Refreshed the existing Preview branch from the reviewed Production website
  baseline `3176cc9` in an isolated worktree, retained its Preview API bridge,
  and pushed Preview source commit `2f070fa` to `feature/play-together`. Active
  Pages Preview deployment: `6c3366a5-0ff9-4d83-a8e6-9213afd19bec` at
  `https://feature-play-together.opencourts.pages.dev`.
- `CF_PAGES_BRANCH=feature/play-together npm run build:pages` passed (1,659
  modules). The existing MapLibre chunk-size advisory remains. Served CSS
  `assets/index-D6TlQqcy.css` returned HTTP 200 and SHA-256
  `75a8261bdd371fbb47c8e9ca50b5854a51da8ae163559ecb2e59e571ffa81cfd`, matching
  the local build and containing the compact intro/card rules. The Preview
  homepage returned HTTP 200 with `X-Robots-Tag: noindex, nofollow`; Preview
  `/api/auth/me` returned HTTP 200 with private/no-store caching.
- Production remains at Pages deployment `03cfb16d-f35c-468d-89bb-676fb62123de`;
  no Production deployment or API Worker change was made. Next: owner review of
  the mobile court list, including small screens and light/dark appearance.

### 2026-12-01 — Compact mobile court search Production release

- After Preview review and explicit owner authorization, promoted only the
  reviewed CSS change from Preview to clean `main` as commit `6cb5905`. No
  Preview middleware, API Worker, database, secrets, bindings, or native source
  entered the Production candidate.
- `npm run build:frontend:release` passed (1,659 modules); the existing
  MapLibre chunk-size advisory remains. The static artifact contained 78 files,
  no Functions/Worker entry point, and no Preview noindex header. The guarded
  `ALLOW_PRODUCTION_PAGES_ASSET_DEPLOY=opencourts.us npm run deploy:pages:assets`
  command deployed Pages version `48801f7c-5588-406f-9541-0697f441a47e` from
  `main`. Immediate Pages rollback target: prior deployment
  `03cfb16d-f35c-468d-89bb-676fb62123de`.
- Production `/` and `/play-together/my-games` returned HTTP 200 and served
  `assets/index-D6TlQqcy.css`, SHA-256
  `75a8261bdd371fbb47c8e9ca50b5854a51da8ae163559ecb2e59e571ffa81cfd`, matching
  Preview and the local build. Production `/api/auth/me` returned HTTP 200 with
  private/no-store caching. The API Worker remains active at
  `ca83b2f3-02a1-407c-a382-bf9894984683`; no API deployment occurred.


### 2026-12-01 — iOS source integrated into Preview branch

- Fast-forwarded the reviewed iOS source branch into `feature/play-together` at
  `471ebe3d5a7d5c991a2fa1ca6a64b62703b84527`. Native implementation commit:
  `ec6f0d792d20a9a6fe4d6914c9c5840f53b32e11`. The integration diff was limited
  to `ios-app/` and the iOS feature parity checklist; no website source, API
  Worker, migration, or secret changed.
- Wrangler listed active Preview deployment
  `dcdc2873-b7d7-48ea-a961-2e65b5905c83` from source `471ebe3`. Stable Preview
  homepage, JS `index-DfkLQpE1.js`, CSS `index-D6TlQqcy.css`, and
  `/api/auth/me` all returned HTTP 200. JS SHA-256:
  `772e175d162d3056eb3ce2f27d636ee0c7c80c4d033b221ae02aa7b679d848b8`; CSS
  SHA-256: `75a8261bdd371fbb47c8e9ca50b5854a51da8ae163559ecb2e59e571ffa81cfd`.
  The deployment-specific `dcdc2873.opencourts.pages.dev` hostname returned
  Cloudflare's “Deployment Not Found” HTTP 404 despite the active status. The
  stable alias and assets are reachable; investigate the immutable-hostname
  discrepancy separately if that URL is needed.
- No Production Pages/API release, native archive, TestFlight upload, App Store
  submission, or physical-device acceptance occurred. At this checkpoint the
  original local checkout remained on `feature/play-together` at its older base
  with changes preserved. The later December 1 entries record that work's safety
  stash and the subsequent canonical Xcode branch switch.

### 2026-12-01 — iOS source reconciled separately from Preview website branch

- Reviewed `DEPLOYMENT_ARCHITECTURE.md` and `DEPLOYMENT_WORKFLOW.md` before
  reconciling. Those documents define the website artifact, API Worker, database,
  and native app as separate release products. In particular, the API adapter and
  shared handler modules under `backend/` and `functions/` remain API source; a
  Pages-only merge must not be treated as an API release or native-app base.
- Compared the remote Preview branch with the original Xcode base `50cd802`.
  Its ancestor merge `783fbf5` from static website main removes the API Worker
  config/adapter, shared API modules/migrations, and many native source files.
  This branch remains suitable for its website Preview role, but should not be
  pulled wholesale into the Xcode checkout or used as the API release source.
- Built a separate local iOS branch `feature/ios-performance-reconciled-20261201`
  from `50cd802`, carrying only reviewed iOS performance commit `ec6f0d7` and
  iOS docs/tests. Reconciled commit: `aba25e5fdf369b8191d954e339766b1a0c2046db`.
  Documentation update commit: `2a2ab2d`. The branch is published to
  `origin/feature/ios-performance-reconciled-20261201`; no Preview or Production
  website/API deployment followed.
  The original worktree remains on `50cd802` with 111 staged/unstaged/untracked
  paths intact; safety stash `0c3c069f85e723d40ec06acb95b02b7e088a1c27` remains
  available. No website or API source, migration, secret, or deployment changed.
- Verification: Xcode generic iOS Simulator build completed with `BUILD
  SUCCEEDED` using the command and isolated DerivedData path recorded in
  `IOS_PERFORMANCE_CURRENT_HANDOFF.md`. The sandbox initially blocked access to
  Swift package caches; retry with package-cache access resolved eight existing
  packages and compiled successfully. `zsh ios-app/PerformanceTests/run-account.sh`
  passed 81/81 focused Swift Testing checks; `zsh
  ios-app/PerformanceTests/run.sh` passed 7/7 court-loading checks. These use
  synthetic fixtures. No simulator runtime, signed archive, TestFlight, App
  Store, or device acceptance was run; no API or website tests were needed for
  this iOS-only source change.
- Next: review and retain the dedicated iOS branch. Keep the original local
  web/API edits separate and reconcile their ownership before moving the original
  checkout. Do not publish or deploy from this local reconciliation branch.

### 2026-12-01 — verify isolated web/API candidates and preserve Xcode checkout

- Rechecked the original `/Users/bigdataanalalytica/Documents/OpenCourts`
  checkout: branch `feature/play-together`, base `50cd802fc5c52be3ceb140ae85e09b9ca7e518a9`,
  with 111 staged, unstaged, or untracked paths. No files were staged, reset,
  discarded, or moved. The complete safety snapshot
  `0c3c069f85e723d40ec06acb95b02b7e088a1c27` remains in the stash list.
- Confirmed the separate API candidate worktree
  `/private/tmp/opencourts-perf-api-production` is clean at
  `38c0eefe1c23d3c746a77575fb2c124e32d6db13` on
  `release/performance-api-20261201`. All 15 changed `functions/lib/` files
  compare byte-for-byte with the preserved checkout, including both projection
  modules. This confirms file identity only; it does not replace the API
  typecheck/test evidence or live acceptance recorded in the API handoff.
- Confirmed the separate website release worktree
  `/private/tmp/opencourts-perf-web-production` is clean at
  `3176cc9b9bece758f01c7e0752776a5f812f5dd8` on
  `release/performance-web-20261201`. The original checkout's changed website
  source and tests mostly match the published `origin/feature/play-together`
  Preview source; `src/button-system.css`, `tests/games.test.ts`,
  `tests/groups.test.ts`, and `tests/support/web-backend-compatibility.ts`
  differ and need to remain in the preserved original changes until their
  specific ownership is reviewed. The release worktree is one commit behind
  `origin/main`; do not assume it is the complete Preview branch or merge it
  wholesale.
- The clean Xcode checkout remains available at
  `/Users/bigdataanalalytica/Documents/OpenCourts-ios-performance-20261201`
  on `feature/ios-performance-reconciled-20261201` at
  `f1d624014a9cfc9aabd3f0183af8e06ca0f9067d`. It is separate from both the
  Preview website and API Worker release candidates. The original checkout was
  intentionally left untouched so its staged and unstaged user state remains
  recoverable; no checkout switch, deployment, or additional test run occurred.
- Next: review the four differing website/test files and remaining docs against
  the established Preview and API branches. Keep the original checkout intact
  until every remaining change has a named branch/worktree and verified owner.

### 2026-12-01 — place compatibility tests on a test-only branch

- Reviewed the four files that differed from the Preview branch. The app-scoped
  action alias addition in the original `src/button-system.css` is already
  present in `origin/feature/play-together`; other theme values on that remote
  branch are separate existing changes. No new website source patch needed to
  be transferred for this file.
- The migration fixture changes in `tests/games.test.ts` and
  `tests/groups.test.ts`, the synthetic handler bridge, browser compatibility
  suite, and compatibility report are API-contract tests/docs. Kept them away
  from the Worker release revision by creating local branch
  `test/web-api-compatibility-20261201` from API commit `38c0eef`. Corrected the
  ZIP/city synthetic response to include its current administrative-area fields
  and seeded general-area coordinates required by the radius query.
- On that branch, `npm run typecheck:api` passed. The focused games/groups
  handler tests passed **258/258** after the fixture correction. An initial
  browser attempt against the API checkout's older frontend passed 4 checks and
  failed 8 UI checks; it was not treated as candidate acceptance. Re-ran in
  disposable `/private/tmp/opencourts-full-integration-20261201`, combining API
  revision `38c0eef` with the original checkout's current website source. The
  synthetic Chromium suite passed **12/12** in 13.8 seconds. For 100 synthetic
  notifications, entry, focus and focus burst each made one account GET and one
  Inbox GET (27,409 response bytes); first-visible readiness was 1,011.1 ms in
  this controlled-latency run. Exact details are in
  `docs/WEB_BACKEND_PERFORMANCE_COMPATIBILITY.md` on the test branch.
- The API release branch remains at deployed source commit `38c0eef`; the test
  branch is local and has not been pushed. No Preview/Production service, D1,
  provider or account data was changed. The original mixed checkout and its
  stash remain intact. The API-only and full-stack test reports use synthetic
  local data and do not establish authenticated hosted acceptance.
- Reconciled the remaining project handoffs into this documentation branch:
  app testing, iOS parity, reminder investigation, known issues, notification
  architecture/catalog, Play Together, moderator access, Production issue/owner/
  rollout, and website Inbox performance. The website/API compatibility report
  remains with the test-only branch. These are documentation changes; no website,
  API, migration, or native source was copied from the original mixed checkout.
- The original checkout still has 111 changed paths and retains its pre-sync
  safety stash. Before switching its branch, verify that a fresh stash preserves
  the current index/worktree trees and all untracked files; retain the earlier
  safety stash until the switched Xcode project is verified.

### 2026-12-01 — switch canonical Xcode checkout after preservation

- Captured the original mixed checkout with `git stash push -u` before the
  switch. New recovery stash:
  `32ffd8ebad4fecae6ddfff8d6c072039356ffcc9`
  (`Preserve mixed work before Xcode branch switch 2026-12-01`). Its saved
  summary contains 118 paths, including the staged/index tree, unstaged tracked
  changes and all previously untracked files. The earlier safety snapshot
  `0c3c069f85e723d40ec06acb95b02b7e088a1c27` remains in the stash list; neither
  stash was dropped or applied.
- Removed the clean temporary iOS sibling worktree after verifying its branch
  was pushed. Switched the canonical monorepo checkout at
  `/Users/bigdataanalalytica/Documents/OpenCourts` to
  `feature/ios-performance-reconciled-20261201`, commit
  `80ffb7abb96832c9ac4142f127585211dc22c23f`, tracking the same remote commit.
  `git status --short --branch` is clean. The original `feature/play-together`
  branch and its `50cd802` base remain available; its working changes are
  recoverable from the new stash.
- Built the project through Xcode after switching the canonical checkout:
  **success**, 9.372 seconds, zero errors. Log:
  `/var/folders/f9/zp9bxcn162s728_11yqvm6d00000gn/T/ActionArtifacts/6A5B4004-CB9D-4D33-9081-BAC4507F4BF9/BuildProject/BuildProject-Log-20261201-135446.txt`.
- API source remains on deployed API revision `38c0eef`; synthetic compatibility
  checks are on local-only test branch `test/web-api-compatibility-20261201`
  at `9bb1e199f3722c39ef6b5cbeb586bc55e3ef595f`. The 12/12 browser result used
  a disposable full-stack overlay and did not publish any service. No Preview or
  Production deployment, migration, account/provider action, or native store
  release occurred.
- Use the canonical checkout for Xcode work. Continue website work from the
  appropriate feature/Preview checkout and API work from the dedicated API
  candidate. Keep the new and earlier recovery stashes until the owner confirms
  they are no longer needed; never apply the entire mixed stash onto a release
  branch without reclassifying its paths.

### 2026-12-01 — future-agent shared-checkout rule

- The owner requested a durable instruction after this branch synchronization.
  This run saved the mixed checkout in a new stash and switched the canonical
  checkout after moving work into separate branches. The staged, unstaged, and
  untracked state remains recoverable, and the Xcode build passed, but future
  agents should not repeat that workflow as a convenience.
- Default procedure: leave the owner's canonical checkout, index, stash list,
  and existing worktrees untouched. Inspect staged, unstaged, and untracked
  paths separately; create a named worktree from the correct branch for each
  website, API, native, or integration task. Do not stash/switch/pull/reset the
  shared checkout, or remove a pre-existing worktree. Change the canonical
  checkout only when the owner explicitly asks; preserve and verify every
  recovery point first.
- Keep Pages, API Worker, migrations, and native releases isolated. Place
  cross-boundary tests in a test-only branch or disposable integration
  worktree, record the exact source revisions, and never deploy from that
  combined checkout. Stage explicit paths and publish a branch only with owner
  authorization. These rules are now in `AGENTS.md` and
  `DEPLOYMENT_WORKFLOW.md`.
- Current recovery points remain `32ffd8ebad4fecae6ddfff8d6c072039356ffcc9`
  (mixed work before branch switch) and
  `0c3c069f85e723d40ec06acb95b02b7e088a1c27` (earlier safety snapshot). Do not
  drop or apply them wholesale. The API compatibility branch
  `test/web-api-compatibility-20261201` is local-only at
  `9bb1e199f3722c39ef6b5cbeb586bc55e3ef595f`; it was not pushed or deployed.

### 2026-12-12 — iOS Debug group-member-count regression investigation

- Owner reports that an earlier iOS Debug run showed group member totals, while
  the current Debug build does not. The shared Xcode scheme selects Debug for
  Run and has no `OPENCOURTS_NATIVE_API_ORIGIN` override. `NativeCommunityAPI.origin`
  has defaulted Debug to `https://feature-play-together.opencourts.pages.dev`
  since November 21; Release uses `https://opencourts.us`.
- Read-only `npx wrangler deployments status --env preview` found active Preview
  Worker `1ed65ff3-084d-4e05-ac33-fe41369b3077`, created 2026-12-09 23:28 UTC.
  `npx wrangler versions list --env preview` lists uploads from Dec 5–9; version
  metadata reports `Source: Unknown`. The prior documented Preview Worker
  `c7e76fd8-af63-4f8e-82d3-46bfff80193e` was from Dec 1. The current Production
  Worker is `02527dd8-1ae3-40fe-af44-094bb4ce8da2`, created Dec 9 15:37 UTC; its
  metadata also reports unknown source.
- Read-only public `GET /api/groups?q=tennis` on Dec 12 returned one Preview group
  without `memberCount`; Production returned two groups with `memberCount` values
  7 and 3. The existing aggregate implementation is in API commit `4dd16bb`
  (`feature/dual-sport-api-20261206`) and later release-aligned source commit
  `6423590` (`release/api-groups-all-production-aligned-20261209`). The current
  Preview response does not match that implementation's contract.
- This confirms the current Debug Preview response is missing the field and
  Production returns it. A Preview/API regression is the leading explanation
  for the difference from the owner's earlier Debug run, but the specific
  deployment that changed behavior cannot be established: the earlier working
  Debug origin/version was not recorded, and Wrangler cannot correlate the
  currently deployed Preview Worker to a source commit. The API origin source
  has not changed in the current iOS history since Nov 21.
- On Dec 12 the owner authorized a Preview API fix. A separate clean worktree
  at `/private/tmp/opencourts-api-preview-member-count-20261212` was created on
  local branch `api/preview-member-count-20261212`, based on
  `a0e8e95e911ebbaeaf7ca5acfe4ceab735f895ae`. Only the existing scalar count
  projection was restored in `functions/lib/groups.ts`; tests cover public and
  private previews, `/mine`, detail, approved/active player filtering, absence
  of member identities, and count reduction after leaving. Test setup was
  aligned with existing code by including migration `0043_player_last_active.sql`
  and marking the test environment as Preview. No production source, migration,
  authorization rule, request handler, or iOS file was changed.
- Verification: `npm run typecheck:api` passed; `git diff --check` passed; focused
  count tests passed 2/2. The full `tests/groups.test.ts` run had 194 passing and
  8 unrelated existing failures (notification cleanup, ZIP/city search,
  waitlist, series management and standalone participation notification).
- Preview deployment command `npx wrangler deploy --env preview --config
  backend/wrangler.jsonc` succeeded. New Worker version is
  `4fe79533-2534-4dd3-9656-570b377d3436`. Read-only public verification of
  `GET /api/groups?q=tennis` returned one group, one `memberCount` field, and
  value `4`. No D1 migration was pending or applied. Production was not changed.
- Debug continues to call the same Preview origin. The owner should reload the
  Debug app to fetch the new payload; member totals should now appear where the
  existing iOS cards display non-nil `memberCount`. The earlier working Worker
  version is still unknown. API source is committed as
  `8c29b7388c7171e98ddb15938eb118bf815cb120` and pushed to
  `origin/api/preview-member-count-20261212`. It has not been merged into a
  deployment/release branch.


### 2026-12-12 — Production member-count compatibility recheck for iOS release

- After the Preview Worker fix, a fresh read-only Production request to
  `https://opencourts.us/api/groups?q=tennis` returned two groups; both include
  `memberCount`, with observed values 7 and 3. The earlier live iOS screenshot
  also showed these totals. No Production request was mutated and no Production
  Worker, Pages deployment, database, or configuration was changed.
- Current iOS Release source points at `https://opencourts.us` and its group
  model/cards already decode and render `memberCount`. The 2.0.9 (16) candidate on
  `feature/ios-contextual-badges-20261212` (source commit
  `25e7ddc1aca0086831a54109848aab86ae68c7bc`) therefore uses a field already
  returned by the live Production API; a Production backend change is not
  required for this client-side release.
- The iOS branch was pushed to `origin/feature/ios-contextual-badges-20261212`.
  The owner will handle App Store submission. No archive, upload, submission,
  or release was performed by this task. This compatibility check is limited to
  the public group-list response and does not claim a new TestFlight or device
  run of build 16.

### 2026-12-12 — Agent instructions and documentation maintenance

- Documentation-only candidate: `docs/agent-handoff-rules-20261212`, based on
  `a0e8e95e911ebbaeaf7ca5acfe4ceab735f895ae`. Adds the task checklist,
  authority map, mandatory feature/push handoff updates and history labels.
  Preserves all existing release and authorization safeguards.
- Isolated task edits from pre-existing canonical changes; no native/API/web
  source, database, secrets or deployment configuration entered this change.
  Canonical checkout/index and existing worktrees remain in place.
- Verification: task-scoped diff reviewed, added link targets checked and
  `git diff --check` passed. No application build required for documentation.
- Owner-authorized push succeeded; remote branch tip verified as
  `8b775e5f1d0df115c4a6d4455c9cde727ce68e1c`. This follow-up records that confirmed push.
  This branch is documentation for review, not a deployable release or a fresh
  live status audit. Other product branches have not received these instructions.
  Automatic branch Preview publishing may run; its result is not yet verified.

### 2026-12-12 — Organized preservation and single native release branch

- Owner authorized preserving remaining work and requested one iOS build branch.
  `feature/ios-contextual-badges-20261212` is the sole 2.0.9 (16) build/archive
  entry point. Native source was already published at `9f005763105a8dbe8a38e1334b25ee9ef1e74eec`;
  remaining Courts accessibility label preserved at `903eb9e` and consolidated
  with the current documentation here. No cross-branch patch is needed to build.
- Archive branch `archive/ios-assets-recovery-20261212` preserves 114 assets,
  renderers, historical notes and Swift validation fixture; excludes generated
  `.build` and raw diagnostic text. Final PNG validator passed; text credential
  pattern scan passed. Recovery notes are historical, not release instructions.
- Xcode BuildProject passed in 17.804 seconds with no errors on matching native
  source. Diff whitespace checks passed after removing one fixture EOF blank.
  Canonical checkout, index, stashes and pre-existing worktrees preserved.
- No Production deployment, migration, native archive or store upload. Automatic
  branch Preview outcomes are unverified and do not establish release acceptance.
  Push outcome and exact commit will be recorded after remote confirmation.

Push verification December 12: remote `feature/ios-contextual-badges-20261212`
confirmed at `e03f75b0e4328de13998897aaf99d3f9229e1d9f`; archive remote confirmed
at `bca2dbfb895bf1e680b392224ec3509696aaf2ee`. This follow-up records those
confirmed pushes; no app upload or live deployment acceptance is claimed.
