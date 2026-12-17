## Verified hosted website Preview — December 17, 2026

Website source commit `b4c48bf30140615c4ec26edbba9bac23e76712aa` was pushed to
`feature/play-together`. Stable Preview URL:
https://feature-play-together.opencourts.pages.dev. Read-only hosted checks on
December 17 returned HTTP 200 for Help, Privacy, About, Support and Contact;
the expected missing-page route returned 404, `/api/auth/me` returned HTTP 200
signed out, and Help includes `X-Robots-Tag: noindex, nofollow`. The served
`pages.css` SHA-256 is
`c43210489b9500c80abecc44a477d513dbd6e153c9a36ea9aa86f1f1af942e9e`, matching
the local source. Wrangler's read-only deployment-list request did not return,
so the Pages deployment ID and Cloudflare build-stage result were unavailable;
the stable alias content verifies the new page and CSS are serving. Production
Pages and the API Worker/database were not changed. Local visual browser review
and deployed website/API source parity remain open.

This December 17 record supersedes the December 4 Preview website record below
for the active website source. The December 4 record remains historical
evidence, including its Preview API observations.

## Historical hosted website Preview — December 4, 2026

Published website source `10aae9f8e307fae034cd1d002b4691cb7aefbb24` plus build-format correction `3d7a44c339b9e02955bdccc39c84a549f59f1d5b` to `feature/play-together`. Automatic Pages deployment `fa3d737a-3b9a-42ce-98d6-44609237f9c0` succeeded. Stable review URL: https://feature-play-together.opencourts.pages.dev . Prior working Preview rollback point: `471ebe3d5a7d5c991a2fa1ca6a64b62703b84527`, deployment `dcdc2873-b7d7-48ea-a961-2e65b5905c83`.

Verified stable Preview: five community/account routes serve the new artifact; shortened creation copy is present; `/api/auth/me` returns HTTP 200 signed out with Google/Apple providers enabled. JavaScript `index-C0OAY8Dx.js` SHA-256 `889379e4a1a8ac3de542f529e97e08198ce8a75b8cd88d3e7c697a0f56e70c49`; CSS `index-DOExHu6p.css` SHA-256 `829b65f300813b2b373f64c85adee84a7e0b24983eb3e48e62bcf80ff31a66f2`. Both match the locally verified artifact. Noindex header retained. `/api/games/scheduling-capabilities` returns 404 on the unchanged hosted API; frontend compatibility fallback applies. New recurring capability and member-count API support are not released by this website push. Real authenticated/OAuth acceptance and VoiceOver are still pending.

The first automatic attempt `202d2c61-10ce-4f3c-b7af-6cc6f82e5557` failed before publication because deprecated Wrangler `--outfile` emitted multipart data. Corrected to advanced-mode module directory `--outdir dist/_worker.js`; successful automatic build packages only the forwarding bridge, with no D1/domain handlers. No Worker, database, scheduler, secret, native or Production release was performed. Continue iOS in a dedicated product worktree, preserving the canonical checkout. Historical local-only checkpoints below are superseded by this website-only publication.

# OpenCourts deployment architecture

**Reviewed December 17, 2026.** The Production snapshot below is dated December
1; the latest verified Preview website state is recorded above. For the full
migration decisions and dated evidence, see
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
  Active website source commit `b4c48bf30140615c4ec26edbba9bac23e76712aa`
  was pushed to `feature/play-together` and verified at the stable alias on
  December 17 (see the hosted Preview record above). The Pages deployment ID
  was unavailable from Wrangler's read-only deployment-list request. The
  Preview API candidate remains the Worker version:
  Worker version `c7e76fd8-af63-4f8e-82d3-46bfff80193e`, deployed December 1
  from an isolated temporary worktree based on `50cd802`; Preview rollback
  target `561597dc-5d1b-424b-96ad-b9ee02f1c7c0`. Preview API uses the isolated
  `opencourts-dev` database; no migration was pending or applied. The Worker
  candidate is deployed but authenticated flow acceptance remains open.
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
- API Worker active version: `ca83b2f3-02a1-407c-a382-bf9894984683`, deployed
  December 1 from committed API-only revision `38c0eef` on
  `release/performance-api-20261201`. It includes bounded waitlist maintenance,
  schedule/map and badge projections, and identical in-flight moderation
  coalescing. No D1 migration, secret, binding or route change. Previous API
  rollback: `ee2870d7-5dc6-4a0e-bef0-3dad29b6cfa3` (leave its route attached).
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

## Stable Preview website update — December 8, 2026

The stable Preview alias `https://feature-play-together.opencourts.pages.dev`
now serves the website-only game management and sport-mark updates from source
commit `c24c8a6` on `feature/play-together`. Verified routes return HTTP 200 with
`X-Robots-Tag: noindex, nofollow`; served assets are `index-hTaaCKdT.js` and
`index-V_HyRUBk.css`. The hosted JavaScript contains the series extension limit,
visible organizer roster, and close-panel updates. Production Pages, API Worker,
database and native source were not changed by this website deployment.
