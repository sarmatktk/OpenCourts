# OpenCourts deployment architecture

**Current as of December 5, 2026.** This is the short operational handoff for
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

- Static Pages deployment: `8a6326b0-116c-4ca6-9863-f413db87aa58`, built from
  clean `main` commit `5dc9b12` through the guarded static-only workflow on
  December 5, 2026. It adds the observed Google Fonts and Cloudflare Analytics
  origins to the CSP Report-Only policy. The previous active Pages deployment
  is `956f6b3e-a73b-499e-987c-f694512e5b5d` (source `6eff7c2`).
- API Worker active version: `8c8a44e6-f1b8-4f37-98d0-4a34355d4989`, deployed
  from API-only commit `d3c2cbc` on
  `release/recurring-schedule-api-20261205`. The recurring schedule production
  flag is enabled. The previous active Worker version, `ca83b2f3-02a1-407c-a382-bf9894984683`,
  is the code rollback target; leave the API route attached.
- API Worker route: `opencourts.us/api/*`; `workers_dev` is disabled.
- Production D1 database `opencourts-courts`
  (`56c414b7-aca5-429b-acfa-b9e8e87b052b`) has migrations 0045–0048 applied;
  read-only verification reports no pending migrations and confirms the
  schedule tables/triggers. A current private pre-migration export is at
  `/private/tmp/opencourts-production-schedule-backup-20261205-final.sql`
  (SHA-256 `90eadc0190760a2440ee5f82f3b31f3f6a073b4810e4d0332ffde2b708934b9d`).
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
