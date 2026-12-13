# Instructions for coding agents

Before changing, building, or deploying OpenCourts, read
[`docs/DEPLOYMENT_ARCHITECTURE.md`](docs/DEPLOYMENT_ARCHITECTURE.md) and
[`docs/DEPLOYMENT_WORKFLOW.md`](docs/DEPLOYMENT_WORKFLOW.md). They are the
current source of truth for the frontend/API boundary and release procedures.
Use [`docs/FRONTEND_BACKEND_SEPARATION_LOG.md`](docs/FRONTEND_BACKEND_SEPARATION_LOG.md)
for migration decisions, resource boundaries, and rollback history. Dated QA,
rollout, and feature logs are evidence, not current deployment instructions.

## Start-of-task checklist

1. Record the checkout path, exact branch and `HEAD`. Report staged, unstaged,
   and untracked paths separately; preserve the owner's checkout and index.
2. Read the architecture and workflow linked above, then the separation log
   and relevant product handoff below before changing, building, or deploying.
3. Identify the owner: website, API/Worker, database, iOS, or Android. Keep each
   product's source and release separate, using the worktree rules below.

## Documentation map

| Area | Existing authority and handoff |
| --- | --- |
| Current deployment status | [Deployment architecture](docs/DEPLOYMENT_ARCHITECTURE.md): authoritative current Preview/Production snapshot, deployment IDs and environment boundaries. |
| Website | [Deployment workflow](docs/DEPLOYMENT_WORKFLOW.md): release/rollback procedures; [Play Together handoff](docs/PLAY_TOGETHER_HANDOFF.md): feature scope and acceptance, with dated snapshots retained as history. |
| API/Worker | [Deployment architecture](docs/DEPLOYMENT_ARCHITECTURE.md) and [deployment workflow](docs/DEPLOYMENT_WORKFLOW.md); [separation log](docs/FRONTEND_BACKEND_SEPARATION_LOG.md): source correlation, migration decisions and dated release evidence. |
| Database | [Deployment workflow](docs/DEPLOYMENT_WORKFLOW.md#api-migration-and-other-backend-changes): migration authorization, backup and environment checks; architecture records current applied state, separation log retains migration evidence. |
| iOS | [iOS app handover](ios-app/IOS_APP_HANDOVER.md): current source/branch and native release status; [current performance handoff](ios-app/IOS_PERFORMANCE_CURRENT_HANDOFF.md): verification and remaining acceptance. |
| Android | [Android build/store handoff](android-app/README.md): wrapper identity, release status and store gates; [device acceptance](docs/ANDROID_DEVICE_ACCEPTANCE.md): acceptance evidence. |
| Incidents | [Production issue handover](docs/PRODUCTION_ISSUE_HANDOVER.md): incident/recovery state, with deployment identity resolved against the architecture snapshot. |

Keep commands and product-specific procedures in these existing documents;
link to them rather than adding parallel guides or copying release steps here.

## Current status and historical evidence

- Documentation updates are required for every feature addition, upgrade, UI
  change, bug fix or behavior change across the website, backend/API, database,
  iOS app and Android TWA. Update the relevant existing handoff as part of the
  same task, even when the work is local-only or has not been deployed. Record
  what changed, its source branch/revision, verification and remaining work.
- Every authorized Git push must be accompanied by an update to the relevant
  existing handoff covering the exact branch and pushed commit IDs. Prepare the
  feature documentation before pushing; after the push, record its confirmed
  outcome and any resulting Preview deployment/verification status before
  reporting completion. Record failed or skipped publication truthfully. Do not
  push additional documentation commits without authorization; if publication
  is not authorized, leave the update local and report that limitation.
- After each authorized deployment or native upload/submission/release, update
  the existing authoritative deployment or platform handoff with the verified
  identifiers and outcome. Documentation is part of completion, not optional
  follow-up. These requirements do not authorize a push, deployment, migration,
  store upload or release, and do not change any product/release boundary.
- Maintain current branch/source revisions, release and acceptance status in the
  relevant existing product handoff. Keep current hosted deployment status in
  the architecture handoff; native submission/store status belongs in the native
  handoff. A local branch tip or successful build does not prove deployment.
- Label dated QA, rollout and feature records as historical evidence. Preserve
  their results and limitations; their “pending,” “not deployed,” or “current”
  wording describes that checkpoint, not today's status or authorization.
- Before finishing, search affected handoffs and linked status records for
  “pending,” “not deployed,” and “current.” Resolve contradictions against
  verified evidence, add explicit supersession links to stale snapshots, and
  update any existing handoff made inaccurate by the task. Do not mark open
  acceptance passed or infer a source revision when correlation is unknown.
- Record exact branch names, commit IDs, deployment/version IDs, verification
  results and remaining limitations in the relevant existing handoff. Include
  environment, verification date and stash/recovery IDs when applicable;
  distinguish local checks from hosted Preview/Production and device acceptance.

## Change scope and release boundaries

- **Website-only:** change web source/assets. Do not edit `backend/`, API
  handlers, migrations, Worker configuration, secrets, or native app projects.
  Preview is reviewed on the feature Pages branch. Production Pages is
  static-only and can be published only through the guarded workflow in
  `docs/DEPLOYMENT_WORKFLOW.md` from a clean `main` checkout after review.
- **API/backend:** change Worker code/config separately from web/native code.
  Typecheck with `npm run typecheck:api`; deploy to the isolated Preview Worker
  first using the documented Preview process. Production Worker deployment is a
  separate live API release and requires explicit authorization. Never run the
  Production Worker command for a frontend-only request.
- **Database:** inspect and document whether a change needs a schema/data
  migration. Preview and Production use different databases. A database
  migration is a separate operation from either Pages or Worker deployment;
  do not apply one without explicit authorization and an appropriate backup /
  recovery plan.
- **Secrets and bindings:** use the Cloudflare dashboard or approved secret
  tooling. Never print secret values, commit credentials, or copy Production
  values into Preview. Preserve the Apple token-encryption key unless a reviewed
  key-rotation plan explicitly accounts for stored tokens.
- **iOS/Android:** website and Worker releases do not build or publish native
  apps. Keep native source and store releases out of web-only changes; handle
  wrapper/app changes through their platform-specific handoffs.
- **Git:** inspect the existing worktree before changes. Do not stage, discard,
  commit, or push unrelated user work. Never use the monorepo root as the
  Wrangler working directory for a static-only Production Pages release.

## Shared checkout and worktree hygiene

- Treat the canonical checkout and its Git index as user-owned state. Before
  work, record the current branch and `HEAD`, then inspect staged changes,
  unstaged changes, and untracked files separately. Do not call the tree
  “dirty” without explaining which paths and states are present.
- Do not switch, checkout, pull into, reset, clean, rebase, or otherwise rewrite
  the canonical checkout to make branch work convenient. Do not stash the
  user's changes, apply/pop/drop an existing stash, or remove/move an existing
  worktree as a shortcut. Use a separate worktree based on the correct reviewed
  branch/commit for website, API, iOS, and integration work. Keep the user's
  original index and checkout in place.
- If the user explicitly asks to change the canonical checkout, first preserve
  its exact staged, unstaged, and untracked state and explain the plan. Keep all
  existing stashes. Verify the resulting checkout and recovery point before
  reporting completion. Never apply a mixed cross-boundary stash wholesale onto
  a release branch.
- Assign each source change to its owning product branch: Pages source/assets,
  Worker/API source, database migrations, and native app source are separate.
  Put cross-boundary compatibility tests on a clearly named test branch or
  disposable integration worktree; record the exact frontend and API revisions
  under test. Do not treat a combined test checkout as a deployable release.
- Before staging or committing, review path-scoped diffs and compare against
  the intended branch. Stage explicit paths only. Keep commits narrow, and do
  not push a test or documentation branch unless the user authorized publishing
  that branch.
- Temporary worktrees must use a clearly named path. Remove only worktrees
  created for the current task, only after recording results and confirming
  they contain no user work. Do not delete pre-existing worktrees.
- Record branch names, commit IDs, stash/recovery IDs, exact verification
  results, and remaining limitations in the relevant handoff. A successful
  local integration test does not establish hosted Preview or Production
  acceptance.

If an older document conflicts with the current architecture or workflow,
follow the two current documents linked above and update the stale document's
status/link when appropriate. Do not silently treat a dated deployment record
as authorization for a new Production change.
