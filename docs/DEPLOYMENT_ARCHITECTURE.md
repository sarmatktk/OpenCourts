# OpenCourts deployment architecture

**Current as of December 12, 2026.** This is the short operational handoff for
agents and maintainers. For the full migration decisions and dated evidence, see
the [frontend/backend separation log](FRONTEND_BACKEND_SEPARATION_LOG.md). The
[deployment workflow](DEPLOYMENT_WORKFLOW.md) contains the guarded website
release steps.

## System boundary

OpenCourts is a monorepo, not a submodule. The source is kept together, while
Cloudflare deploys the website and API as separate products:

- **Website:** Cloudflare Pages project `opencourts`, served at
  `https://opencourts.us`. Production Pages receives only a static frontend
  artifact; it does not package or deploy root `functions/`. The current
  release procedure builds that artifact into `dist-frontend/`.
- **API:** Cloudflare Worker `opencourts-api-production` handles
  `https://opencourts.us/api/*`. The Worker has its own Wrangler config,
  deployment command, bindings, secrets, and rollback point. Web and native iOS
  clients keep the same origin and `/api/...` paths.
- **Preview:** the stable Pages branch alias
  `https://feature-play-together.opencourts.pages.dev` publishes a separate
  `dist-preview/` artifact. Its one Pages middleware file forwards `/api/*` to
  `opencourts-api-preview`, which uses the isolated `opencourts-dev` D1 database
  and development media resources. Do not point Preview at Production data.
  On December 12, the alias served Preview source branch `feature/play-together`
  commit `81598182fa12d7b1a4dda506eb2cd95f4f4678cb`, including the group role
  roster and confirmation-dialog changes. The served assets were
  `index-CWQsAloa.js` (SHA-256
  `ac93252059e553b03590de3a4d8c00f23c517c68c574512fab41d00ed090a26b`) and
  `index-C5wzIDvb.css` (SHA-256
  `8eb81530138de1a9066fa1dce3ea6f001683da3dd5dafad128bc5e6067908d73`). The
  group route and unauthenticated Preview API health route returned HTTP 200.
  Preview contains a broader feature-branch history; only the three reviewed
  group-role UI commits were selected for Production.
- **Android:** the TWA displays the website, so website asset changes appear
  after refresh/reopen. Native wrapper changes still need their own signed
  Android release.
- **iOS:** the native app is a separate Xcode project and store release. It
  calls the same Production API origin; website releases do not rebuild or
  replace the iOS app.

The Worker adapter in `backend/api-worker.ts` dispatches to the existing
handlers and shared domain modules under `functions/api/` and `functions/lib/`.
Those modules remain in the monorepo for shared implementation and local Pages
development. The Production boundary is created by the separate Worker
deployment and static-only Pages artifact, not by deleting or duplicating the
shared handler code.

## Current Production snapshot

- Static Pages deployment: `39627ead-53e2-4223-a707-a4f698524f01`
  (`https://39627ead.opencourts.pages.dev`), built from clean `main` commit
  `454d4d1` through the guarded static-only workflow on December 11, 2026. It
  adds compact desktop group/feed/player/game layouts, consistent right-aligned
  game links, ended/pending status labels, the condensed expandable Play score
  explanation, and the new-account-today analytics indicator. The JavaScript
  asset is `index-DjgtqZYy.js` (SHA-256
  `d3665433042e3be21b3c41bb634cc9812422eb1479642d65f52a586dcf03f517`); CSS is
  `index-CGrxcOgY.css` (SHA-256
  `d49ffaf85f626364bc9d5e9cb74251c1e1c3888c76eb0179af951619e9b18db1`). The
  immediate Pages rollback target is
  `6488c4b5-0c07-4f8a-94cf-0c9c54a66fb3` (source `f41376b`).

  The December 12 group-role UI candidate is pushed to `main`; its focused
  source commits are `b9dbe64`, `17b9a30`, and `b0275c2` (documentation
  candidate commit `da126f3`). This is not a Pages deployment: the guarded
  release attempt stopped at Wrangler authentication. The local Wrangler OAuth
  session had expired; the interactive browser login was launched, but this
  execution could not complete its browser callback. No new Pages deployment
  was created. `opencourts.us` continued serving the above Production assets
  and `GET /api/auth/me` returned HTTP 200. No Worker, database, secret, or
  authorization changes were made. Resume by completing `npx wrangler login`
  in the release environment, verifying `npx wrangler whoami`, then rebuilding
  from the current clean `main` and running the documented
  `deploy:pages:assets` command. A Cloudflare token is only needed for a
  non-interactive/automated environment and must be supplied through approved
  secret handling; it must never be copied into chat or documentation.
- API Worker active version: `02527dd8-1ae3-40fe-af44-094bb4ce8da2`, deployed
  from API-only commit `6423590` on
  `release/api-groups-all-production-aligned-20261209`, based on the previously
  active Production source `1b166ea`. It adds account-wide
  `groups/mine?scope=all` while retaining the existing court-catalog API code.
  No D1 migration, data, secret, binding, or route change was made. The previous
  known-good Worker rollback target is `bad147f2-b6de-4762-9c4e-a519398de253`;
  leave the API route attached.
- API Worker route: `opencourts.us/api/*`; `workers_dev` is disabled.
- Production D1 database `opencourts-courts`
  (`56c414b7-aca5-429b-acfa-b9e8e87b052b`) has migrations 0045–0050 applied;
  read-only verification reports no pending migrations and confirms the
  schedule and dual-sport tables. Migration 0049 backfilled tennis/pickleball
  links without changing existing players, games, or groups. A private
  pre-migration export is at
  `/private/tmp/opencourts-production-preflight-20261208.sql` (SHA-256
  `74b7fe70051206820518dee82e6cdf94fd6cd9926363aa87b02b2bfcbbb276f6`).
- Cloudflare's current `opencourts` Pages configuration has automatic
  Production deployments disabled and Preview branch deployments enabled for
  all branches. A Git push to `main` may be recorded as a skipped deployment;
  it does not build or publish Production. The latest website release was the
  guarded manual static asset deployment above.
- Production and Preview API Worker environments use distinct D1, R2, media
  processor, and feature configuration. Secrets are stored in Cloudflare only;
  never commit or print their values.
- The monthly U.S. court catalog refresh is a separate GitHub Actions D1 data
  workflow. It updates tennis and pickleball venue links in the Production
  catalog, after read-only schema and complete-source checks. It does not
  migrate D1 or change player profile visibility, game, or group sport settings.
  See [court catalog refresh handoff](COURT_CATALOG_REFRESH_HANDOFF.md).
- Player discovery location searches use the center of a validated general
  U.S. city or ZIP area. Results are limited to 25 miles and ordered by
  approximate center-to-center distance. The API does not return coordinates or
  a distance, and profile street-address input is not geocoded.
- A discoverable profile must include a general location. The website shows an
  inline validation message and the API enforces the same rule for all clients;
  the native app source is separate and is not changed by website releases.

The Player search migration, recurring schedule release, and separate
Preview/Production Worker releases are tracked in the separation log. Migration
0044 only adds coordinate columns and an index; it does not geocode profile
locations. During the Production rollout, five eligible discoverable profiles
were backfilled from their saved general locations. After the owner confirmed
the remaining county-level and city-level general areas, all seven had
coordinates. Future profile saves populate coordinates. The existing scheduler,
APNs/push sender, media processor and other independent Workers remain separate
deployments; changing website assets does not release those services.

## Canonical procedure

There is one current website/API release and rollback procedure:
[`DEPLOYMENT_WORKFLOW.md`](DEPLOYMENT_WORKFLOW.md). Follow it for Preview and
Production website assets, API Worker changes, database migrations, secrets,
validation, and rollback. This document records the architecture and current
environment snapshot; it is not a second procedure. The
[`AGENTS.md`](../AGENTS.md) rules apply to coding agents. Older dated commands
in product/QA histories are not deploy instructions.

## Deployment document index

- [Deployment workflow](DEPLOYMENT_WORKFLOW.md): routine frontend release and
  Preview/Production workflow.
- [Frontend/backend separation log](FRONTEND_BACKEND_SEPARATION_LOG.md):
  migration decisions, bindings/secret inventory, deployment IDs, smoke checks,
  and dated work log.
- [Production rollout history](PRODUCTION_ROLLOUT.md): chronological release
  and acceptance record; old entries are historical.
- [Android TWA build and store guide](../android-app/README.md) and
  [iOS app handover](../ios-app/IOS_APP_HANDOVER.md): native wrapper
  build/store instructions and device acceptance.
- [Production owner setup](PRODUCTION_OWNER_SETUP.md) and
  [launch readiness](PRODUCTION_LAUNCH_READINESS.md): setup and launch evidence
  archives; use the current workflow above for present-day deployment steps.
- [Production issue handover](PRODUCTION_ISSUE_HANDOVER.md): current incidents
  and recovery state.
- [Security audit](SECURITY_AUDIT_2026-12-05.md) and [security release plan](SECURITY_PRODUCTION_RELEASE_PLAN_2026-12-05.md): findings, staged changes, deployments, verification and remaining risks.

Historical rollout and issue entries should be retained as evidence. They are
not additional live deployment procedures; update the current snapshot at the
top of the relevant handoff when a release changes it.
