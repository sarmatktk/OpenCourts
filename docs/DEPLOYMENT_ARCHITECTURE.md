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
  Current Preview branch tip: `feature/play-together` commit
  `471ebe3d5a7d5c991a2fa1ca6a64b62703b84527`, with active Pages deployment
  `dcdc2873-b7d7-48ea-a961-2e65b5905c83`. Stable Preview serves JS
  `index-DfkLQpE1.js` (SHA-256
  `772e175d162d3056eb3ce2f27d636ee0c7c80c4d033b221ae02aa7b679d848b8`) and CSS
  `index-D6TlQqcy.css` (SHA-256
  `75a8261bdd371fbb47c8e9ca50b5854a51da8ae163559ecb2e59e571ffa81cfd`). The
  deployment-specific hostname returned 404 during verification while Wrangler
  marked it active; the stable alias and its assets returned HTTP 200. Current
  Preview API Worker version `4fe79533-2534-4dd3-9656-570b377d3436`, deployed
  December 12 from isolated source worktree branch
  `api/preview-member-count-20261212` at source commit
  `8c29b7388c7171e98ddb15938eb118bf815cb120` (based on
  `a0e8e95e911ebbaeaf7ca5acfe4ceab735f895ae`); the branch is pushed to `origin`. It restores the existing approved,
  active member aggregate in group previews; no schema migration, permission
  change, or Production deployment was made. Preview `GET /api/groups?q=tennis`
  returned one group with `memberCount: 4`. Authenticated lifecycle acceptance
  remains open.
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

- Static Pages deployment: `48801f7c-5588-406f-9541-0697f441a47e`
  (`https://48801f7c.opencourts.pages.dev`), built from clean `main` commit
  `6cb5905` on December 1, 2026 through the guarded static-only workflow. It
  adds compact mobile court search spacing to the reviewed website.
  Immediate Pages rollback target: `03cfb16d-f35c-468d-89bb-676fb62123de`.
- API Worker active version (read-only Wrangler check, December 12):
  `02527dd8-1ae3-40fe-af44-094bb4ce8da2` (created December 9 at 15:37 UTC).
  Wrangler's version listing did not identify its source Git revision, so do not
  attribute it to a source commit without a release record. A read-only group
  listing check on December 12 confirmed Production returns `memberCount`.
  After the Preview fix, a fresh read-only Production request
  `GET /api/groups?q=tennis` returned two groups with `memberCount` values 7
  and 3. The current iOS Release build uses this Production API contract, so
  this badge fix does not require a Production Worker or database change.
  The Worker route remains
  `opencourts.us/api/*`. `wrangler d1 migrations list --remote --env production`
  reported no pending migrations for `opencourts-courts`. The iOS group role
  badge, sharing, and reporting UI reviewed December 9 use existing API routes;
  no Worker deployment or database migration was made for those native changes.
  The previously recorded December 1 Worker and rollback versions are retained
  in the separation log as historical deployment evidence.
- API Worker route: `opencourts.us/api/*`; `workers_dev` is disabled.
- Reminder scheduler: `opencourts-push-production` version
  `237f8e5b-aeb2-42b6-b1f7-11528d09ddaa`, source `e7ec1ba`. Preview scheduler:
  `4f7d7a23-7791-4eff-a232-c0d257bed42f`. The verified executable restores the
  missing generation call; existing Web Push/maintenance code, live settings,
  bindings and minute cron are preserved. APNs sender remains
  `5ef2710b-2c8c-48a4-92cc-c198d0f35e67`. No website/API/native/schema release
  accompanied this correction. See the [issue/release log](IOS_GAME_REMINDER_INVESTIGATION.md)
  and the guarded scheduler section in [the workflow](DEPLOYMENT_WORKFLOW.md).
  Physical receipt of natural reminders remains pending.
- Production D1 migration `0044_player_location_coordinates.sql` is applied to
  `opencourts-courts` (`56c414b7-aca5-429b-acfa-b9e8e87b052b`). A private
  pre-migration export was saved outside the repository.
- Cloudflare's current `opencourts` Pages configuration has automatic
  Production deployments disabled and Preview branch deployments enabled for
  all branches. A Git push to `main` may be recorded as a skipped deployment;
  it does not build or publish Production. The latest website release was the
  guarded manual static asset deployment above.
- Production and Preview API Worker environments use distinct D1, R2, media
  processor, and feature configuration. Secrets are stored in Cloudflare only;
  never commit or print their values.
- Player discovery location searches use the center of a validated general
  U.S. city or ZIP area. Results are limited to 25 miles and ordered by
  approximate center-to-center distance. The API does not return coordinates or
  a distance, and profile street-address input is not geocoded.
- A discoverable profile must include a general location. The website shows an
  inline validation message and the API enforces the same rule for all clients;
  the native app source is separate and is not changed by website releases.

The Player search migration and separate Preview/Production Worker releases are
tracked in the separation log. Migration 0044 only adds coordinate columns and
an index; it does not geocode profile locations. During the Production rollout,
five eligible discoverable profiles were backfilled from their saved general
locations. After the owner confirmed the remaining county-level and city-level
general areas, all seven had coordinates. Future profile saves populate
coordinates. The existing scheduler, APNs/push sender, media
processor and other independent Workers remain separate deployments; changing
website assets does not release those services.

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
- [Site moderator access SOP](MODERATOR_ACCESS_SOP.md): add/remove moderators,
  account/email lookup queries, environment checks and access verification.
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

Historical rollout and issue entries should be retained as evidence. They are
not additional live deployment procedures; update the current snapshot at the
top of the relevant handoff when a release changes it.
