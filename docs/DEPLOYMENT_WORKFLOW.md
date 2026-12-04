# Deployment workflow

Cloudflare Pages project `opencourts` serves the web frontend. API traffic is
served separately by `opencourts-api-production` on `opencourts.us/api/*`.
Do not deploy the API with Pages. Worker releases use
`npx wrangler deploy --env production --config backend/wrangler.jsonc` and have
their own readiness and rollback process in
the [deployment architecture handoff](DEPLOYMENT_ARCHITECTURE.md) and
[separation log](FRONTEND_BACKEND_SEPARATION_LOG.md).

## Production frontend asset release

The supported manual Production release builds only Vite frontend assets and
deploys with the generated artifact directory as Wrangler's working directory.
Wrangler looks for Pages Functions in its working directory; using
`dist-frontend` ensures it cannot discover the repository-root `functions/`
directory. The deploy script rejects a Functions/Worker entry point in the
artifact, requires a clean Git tree on `main`, confirms an active API Worker,
and requires a successful read-only API health request. The API Worker route is
checked during the separate Worker release from its Wrangler config.

1. Work on a feature branch and keep the release scope frontend-only. Before
   committing, inspect the diff and exclude backend, migration, secret/config,
   and native-app changes. Do not merge/push to `main` or deploy Production
   without the owner's explicit authorization.
2. Push the feature branch only when authorized. The configured Pages Preview
   branch build publishes the Preview website automatically. The December 4 website
   Preview build emits `dist` with an advanced-mode `_worker.js` containing only
   the Preview API bridge; repository API handlers are excluded. Check its
   deployment and review the changed flows on
   `https://feature-play-together.opencourts.pages.dev`.
3. For a local Preview-artifact review, run
   `npm run build:frontend:preview`; this builds `dist-preview/` and adds only
   the Preview middleware bridge. It does not publish the artifact. Do not run
   `wrangler pages deploy` from the repository root.
4. Only after Preview review and explicit Production authorization, merge the
   reviewed frontend-only commit to `main`.
5. In the clean `main` checkout, run `npm run build:frontend:release` and
   review the candidate under `dist-frontend/`.
6. Run `ALLOW_PRODUCTION_PAGES_ASSET_DEPLOY=opencourts.us npm run deploy:pages:assets`.
7. Confirm the new Pages deployment serves the changed pages and that
   `https://opencourts.us/api/auth/me` remains healthy.

The deploy command refuses feature branches, dirty checkouts, missing API
health, and a missing active Worker. It does not run automatically on push. Cloudflare automatic Production
branch deployments are disabled for `opencourts`; Preview branch deployments
remain enabled. Do not use the old Git-triggered `build:pages` flow as the
Production asset release. Production Pages is static-only and the API Worker
owns `/api/*`. Removing the Worker route by itself will **not** restore API
service because the active Pages artifact contains no Functions. For a full
API rollback, first restore a reviewed Pages deployment that includes the
legacy Functions, then remove the Worker route so Pages can serve those
Functions. Alternatively, roll back the Worker version while leaving its route
attached. See [the current architecture and rollback record](DEPLOYMENT_ARCHITECTURE.md).

Preview uses a separate `dist-preview/` artifact with noindex headers, the
development Android association, and only the existing
`functions/api/_middleware.ts` API bridge. Its Pages service binding routes
`/api/*` to `opencourts-api-preview`; that Worker uses isolated Preview data.
Do not use the Production asset deploy script for Preview. Do not publish a
manual Pages Preview artifact unless the automatic Preview path is unavailable
and the owner has authorized the deployment.

For the complete website-only sequence, follow the numbered procedure above.
Do not interpret the automatic Preview publication as Production approval.

### Automatic hosted website Preview (December 4, 2026)

Use a separate website release worktree based on the reviewed `feature/play-together`
revision. Overlay only reviewed website assets/source, frontend build scripts,
focused tests and relevant documentation. Inspect the path-scoped diff before
committing. Do not include candidate Worker handlers, configuration, migrations,
secrets or native source. With owner authorization, push the reviewed commit using
`git push origin HEAD:feature/play-together`; no force push is needed. Cloudflare
runs `npm run build:pages` and publishes `dist` to the stable Preview alias.

For a local check run `CF_PAGES_BRANCH=feature/play-together npm run build:pages`.
The Preview branch builds `dist-preview`, copies static assets into `dist`, and
compiles only `dist-preview/functions` into the advanced-mode module directory
`dist/_worker.js/`. This prevents automatic Pages discovery from publishing the
repository's API handlers. Use Wrangler's `--outdir`, not deprecated `--outfile`:
current Wrangler can emit multipart upload data for `--outfile`, which the hosted
builder cannot execute as JavaScript. Do not manually upload from the monorepo root.

Verify Cloudflare reports the exact pushed commit and successful deploy stage.
Then check the stable alias, HTML/asset hashes, noindex headers, community routes,
and `/api/auth/me`. A successful unauthenticated response does not establish real
OAuth or authenticated game/group acceptance. Document unavailable API features
rather than enabling or deploying backend work as part of the website release.
API Worker and migration publication remain separate authorized operations below.

### API, migration, and other backend changes

1. Identify whether the change affects `backend/`, shared API modules under
   `functions/`, Worker bindings/secrets, D1 schema/data, the media processor,
   scheduled push Workers, or iOS API contracts. Keep the API code release
   separate from web assets and native app releases.
2. Review the exact diff and `git status`. Run `npm run typecheck:api` for API
   changes. Never stage unrelated user changes.
3. Deploy a reviewed API Worker change to Preview with
   `npx wrangler deploy --env preview --config backend/wrangler.jsonc`, only
   after confirming the Preview resources and explicit authorization for the
   remote Preview change. Verify the affected routes through the stable Preview
   site; Preview Worker and Pages publishing are separate operations.
4. Before any D1 migration, inspect pending migrations and target database
   identity. Preview and Production use different databases. Back up and review
   the exact migration. Apply it only with explicit authorization; never apply
   all pending migrations blindly.
   Both D1 bindings in `backend/wrangler.jsonc` point `migrations_dir` at the
   canonical `functions/db/migrations/` directory. Always verify the exact
   environment name and database ID in that config before running a remote
   command. For Preview, inspect the pending list with
   `npx wrangler d1 migrations list opencourts-dev --remote --env preview --config backend/wrangler.jsonc`.
   For Production, first create a private, current export outside the repository
   (for example, under `/private/tmp` with owner-only permissions), then inspect
   pending migrations with
   `npx wrangler d1 migrations list opencourts-courts --remote --env production --config backend/wrangler.jsonc`.
   Review the full pending list. `migrations apply` applies **all** pending
   migrations, so stop if anything other than the explicitly approved
   migration is pending. Apply only when the approved migration is the sole
   pending migration, using the matching database name and environment in
   `npx wrangler d1 migrations apply <database-name> --remote --env <preview|production> --config backend/wrangler.jsonc`.
   Confirm the result with another read-only migration list. Never infer that a
   Preview migration is approved for Production, and never treat a historical
   backup as a current backup.
5. A Production API Worker release, Production migration, secret/binding change,
   media/push Worker release, or native app release each needs its own explicit
   Production authorization. After authorization, use only the relevant
   service's documented release path and verify that service independently.
   For Worker releases, deploy only a reviewed, committed API source revision
   with `npx wrangler deploy --env production --config backend/wrangler.jsonc`.
   Keep API and migration commits out of the Pages-only `main` release branch;
   the Worker deployment command packages the Worker adapter and its imports,
   not Pages assets. Do not merge the feature branch wholesale to publish the
   website.
6. For API rollback, restore the previous known-good Worker version while
   leaving its route attached. Do not remove the route unless a reviewed Pages
   deployment containing the legacy API Functions has first been restored.
   Never roll back D1/R2 data as part of a code rollback.

A Pages release does not migrate a database or redeploy any Worker. Existing
environment secrets are managed in Cloudflare; never commit, print, or
overwrite their values as part of routine code deployment.

Never commit `.wrangler`, credentials, private signing material, local databases,
uploaded photos, generated builds or raw test logs. Preserve real QA history;
do not update screenshots merely to conceal test failures.

Website changes appear in the Android TWA after refresh/reopen. Native wrapper
changes require a signed bundle for the existing `us.opencourts.app` and existing
upload key. Google Play uploads require explicit owner approval.

## Historical release record — November 20, 2026

The initial Play Together Production releases were manual deployments from the
feature working tree. This record describes the synchronization at that time;
it is not part of the current procedure above.
