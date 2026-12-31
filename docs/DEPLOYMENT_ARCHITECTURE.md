# OpenCourts deployment architecture

**Current as of December 17, 2026.** This is the short operational handoff for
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
  On December 17, the alias served Preview branch source
  `80e88b701f01b97fa9721aea417cafd2fa8aadc0`, including the updated Help copy
  and shared footer stylesheet from website source commit
  `b4c48bf30140615c4ec26edbba9bac23e76712aa`. Help, Privacy, About, Support,
  Contact and `/api/auth/me` returned HTTP 200; the 404 route returned 404 and
  Help retained `noindex, nofollow`. Served `pages.css` SHA-256
  `c43210489b9500c80abecc44a477d513dbd6e153c9a36ea9aa86f1f1af942e9e`
  matched the local source. The Preview deployment ID was unavailable from the
  read-only Wrangler listing. This supersedes the December 12 Preview website
  asset snapshot; the API candidate details below remain the last verified API
  record. Preview still contains broader feature-branch history and is not a
  Production release source.
- **Website SEO editorial Preview.** Branch `feature/web-seo-audit-20261231`
  at `e6935aa461c7b54f0c8f3fb4fa729849f884d6e5` published to Pages deployment
  `f477e14a-9c26-4938-8df2-8c39722a22ba` on December 31. The
  [deployment-specific guide](https://f477e14a.opencourts.pages.dev/organize-pickleball-games)
  returned 200 with noindex and matched committed HTML. The branch alias
  and its deployment-specific auth API returned 404. The designated
  API-enabled Preview remains the stable branch above.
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

- **Current static Pages deployment:** `64b43c79-393e-43eb-a473-f72a04146be2`
  (`https://64b43c79.opencourts.pages.dev`), released December 31, 2026
  through the guarded frontend-only workflow from clean `main` at
  `dc1935f1a8b69fe8f259227c6f9e023b8190e178`. This publishes the
  [pickleball organizer guide](https://opencourts.us/organize-pickleball-games)
  and the reviewed website SEO changes. The guide matches Preview
  `cca27e69-4bd0-4acc-9390-6a8cb226ec9d` byte for byte. All 24 sitemap
  URLs returned 200 with self-canonicals, and the signed-out production
  auth endpoint returned 200. The Pages artifact's JS and CSS matched the
  live apex. No Worker, database or native release accompanied it.
  Immediate rollback target: `d1e2a2b8-2597-440a-b5cf-d9a119279ccc`
  (source `b0e171728293fb494c9675edc9416c214416cda4`). That deployment's
  sitemap matched the live apex before the update. GitHub confirmed the
  push to `main`. The separate automatic Pages build row
  `5a54cd5c-6c2b-414f-a63d-538d808e2ac2` was Idle at verification.

- Historical December 31 pre-release observation. The live apex served
  `index-DTixz6Ej.js` and `index-DBU1L8pZ.css`. The sitemap and Miami Beach
  tennis guide matched `b0e171728293fb494c9675edc9416c214416cda4` byte for
  byte, and all 24 live sitemap URLs returned 200 with self-canonicals.
  Subsequent release verification associated this snapshot with the rollback
  target recorded above. See the [SEO audit](../OPENCOURTS_SEO_AUDIT.md)
  for the original observations.

- December 28 verified Pages deployment: `43f13111-fe0a-42dd-9b8a-e88b3d0687a4`
  (`https://43f13111.opencourts.pages.dev`), published December 28, 2026
  via the guarded frontend-only workflow from clean `main` at
  `a458286ae50d36458c25106fb55ff07d3fc4abcc`. It ships the shared light and
  dark action colors, focus and contrast refinements, compact member
  management menu and shared block confirmation. Production group and
  Players routes served the new JavaScript, bundled CSS and interaction CSS
  matching the local artifact. `/api/auth/me` returned HTTP 200. Immediate
  Pages rollback target: `ec0b368b-c7fa-4918-a0ef-39dba8add5ea`.
  Preview deployment `35577b26-abc4-4233-84da-c5d2ea595c4d` from
  `feature/web-group-member-avatars` passed 21 mocked browser checks.
  Its deployment URL works and its branch alias returned HTTP 404.
  The release changed only the website frontend.

- Historical December 28 avatar release: `ec0b368b-c7fa-4918-a0ef-39dba8add5ea`
  (`https://ec0b368b.opencourts.pages.dev`), published December 28, 2026
  through the guarded static-only workflow from clean `main` at
  `9a6e38069310d2547fc138bc306c94dcaf4c50a9`. The group member list shows
  profile avatars with initials as a fallback. Its Safety menu opens in
  place and asks for confirmation before blocking a player. Production group
  routes served the new JavaScript and CSS, both byte-identical to the
  release artifact. `/api/auth/me` returned HTTP 200. The previous Pages
  deployment, `b7c6360b-c03c-40aa-82d2-9fd659b3d860`, served the previous
  live asset pair before this release. API and database deployment were
  outside the release scope.

- Historical December 17 Pages deployment: `f53ed60b-c3b7-450c-a5e3-bb1c7bfa65f9`
  (`https://f53ed60b.opencourts.pages.dev`), published through the guarded
  static-only workflow from clean `main` at `89959ad4c77cb7c9f1e13444ab9b81ca04279440`
  on December 17, 2026. It reformats Play Together Help into shorter sections
  and lists, updates its safety/access explanations, applies the shared footer
  layout across static pages, and keeps the 404 footer compact. Served
  `pages.css` SHA-256
  `c43210489b9500c80abecc44a477d513dbd6e153c9a36ea9aa86f1f1af942e9e`
  matches the local release artifact. Help, Privacy, `/api/auth/me` returned
  HTTP 200; the expected missing-page route returned HTTP 404. Immediate Pages
  rollback target: `d176989a-5a56-493c-8f7b-5731ba071f53` (source `22bfb25`).
  An earlier source-`89959ad` Pages row `5ba1cd51-db90-4b19-b44c-10852a2e3464`
  remained Idle and its deployment URL returned HTTP 404; it did not serve the
  candidate artifact. The later manual deployment served that release.
  The first guarded invocation stalled during the Wrangler preflight and did not
  replace Production. Rerunning with `CI=1` let the read-only Worker status
  check complete and the asset upload succeed. No Worker, API, database,
  secret, binding, or authorization change was made. The Git push to `main`
  alone did not publish Production; automatic Production Pages builds remain
  disabled.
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
