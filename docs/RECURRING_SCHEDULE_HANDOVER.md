## Verified hosted website Preview — December 4, 2026

Published website source `10aae9f8e307fae034cd1d002b4691cb7aefbb24` plus build-format correction `3d7a44c339b9e02955bdccc39c84a549f59f1d5b` to `feature/play-together`. Automatic Pages deployment `fa3d737a-3b9a-42ce-98d6-44609237f9c0` succeeded. Stable review URL: https://feature-play-together.opencourts.pages.dev . Prior working Preview rollback point: `471ebe3d5a7d5c991a2fa1ca6a64b62703b84527`, deployment `dcdc2873-b7d7-48ea-a961-2e65b5905c83`.

Verified stable Preview: five community/account routes serve the new artifact; shortened creation copy is present; `/api/auth/me` returns HTTP 200 signed out with Google/Apple providers enabled. JavaScript `index-C0OAY8Dx.js` SHA-256 `889379e4a1a8ac3de542f529e97e08198ce8a75b8cd88d3e7c697a0f56e70c49`; CSS `index-DOExHu6p.css` SHA-256 `829b65f300813b2b373f64c85adee84a7e0b24983eb3e48e62bcf80ff31a66f2`. Both match the locally verified artifact. Noindex header retained. `/api/games/scheduling-capabilities` returns 404 on the unchanged hosted API; frontend compatibility fallback applies. New recurring capability and member-count API support are not released by this website push. Real authenticated/OAuth acceptance and VoiceOver are still pending.

The first automatic attempt `202d2c61-10ce-4f3c-b7af-6cc6f82e5557` failed before publication because deprecated Wrangler `--outfile` emitted multipart data. Corrected to advanced-mode module directory `--outdir dist/_worker.js`; successful automatic build packages only the forwarding bridge, with no D1/domain handlers. No Worker, database, scheduler, secret, native or Production release was performed. Continue iOS in a dedicated product worktree, preserving the canonical checkout. Historical local-only checkpoints below are superseded by this website-only publication.

## Website hosted Preview publication — December 4, 2026

Owner authorized pushing the website changes to hosted Preview. Website-only candidate is prepared in `release/website-preview-20261204` at `/private/tmp/opencourts-website-hosted-preview-20261204`, based on reviewed Preview commit `471ebe3d5a7d5c991a2fa1ca6a64b62703b84527`. Only website source, frontend build preparation, focused browser checks and handoff documentation are included. Existing native/API files inherited from that base are unchanged. Canonical checkout remains on `feature/ios-performance-reconciled-20261201` at `e7ee5ae10aefc00e2ece915bdeb0a31104dee4bf`, with no staged, unstaged or untracked paths.

Latest UI includes short creation copy, compact right-aligned owner decisions, membership requests before invitations, green approval/red decline and archive controls, purple private/green public badges, teal member/attendance accents, amber host chips, and feed status above the image with one visible date. Game time uses the saved game timezone, not device timezone.

Validation: frontend TypeScript passed; 24 focused Chromium scenarios passed; automatic Preview build passed locally. The Preview build emits `dist` with an advanced-mode `_worker.js` compiled solely from the existing Preview API middleware; repository API handlers are not packaged. Production build behavior is unchanged. Raw results: `/private/tmp/opencourts-hosted-preview-checks.log` and `/private/tmp/opencourts-hosted-preview-build.log`.

This release does not publish the candidate API, run migrations, enable new hosted recurrence capabilities, change secrets, send notifications, or modify/build iOS. Member counts remain hidden if the hosted API does not supply them. Local recurrence acceptance used the separate in-memory integration server and is not hosted acceptance. Real Google/Apple login and authenticated owner flows need hosted manual acceptance; VoiceOver remains pending. Next product step is native iOS parity work after the website Preview deployment is verified. Earlier no-publication statements below are historical.

# Shared-time recurring schedules: agent handover

Updated December 4, 2026. Read this first to resume this feature.

## Feed compactness and archive follow-up — December 4, 2026

Website-only: Archive group entry/confirmation use red in both themes; keeping a
group active remains neutral. Verified the confirmation without archiving.
Feed dates remain in day headings; visible card time is time+saved game zone only.
Full-date text remains available to screen readers. An initial `sr-only` class was
scoped only to chat and therefore leaked date text visibly; added feed-scoped
clipping and a regression assertion for the actual hidden geometry/clip path.
Status badges now sit above the cover in a bounded right column, freeing the title
column. Four compact-feed browser checks pass at 320/393 light, 393 dark and
1280: organizing/pending/group/going labels, placement, no overflow, hidden date and
accessible full-date text. TypeScript/diff checks pass. Evidence:
`/private/tmp/opencourts-compact-feed-checks.log` and
`/private/tmp/opencourts-compact-feed-*.png`. Saved game/court zone is used, not
viewer-device conversion; local sample games are UTC. Live services unchanged.

## Owner request styling and visibility badges — December 4, 2026

Website-only follow-up in the existing website branch: GroupDetails places
membership requests above GroupInvitations. Shared compact request actions apply
to group membership, game join, guest requests and inbox decisions. Visible buttons
are 34px with extended vertical pointer targets; right-aligned controls retain
permissions/handlers/busy state and descriptive labels. Name initials, subtle row
dividers and pending-count badge improve scanning. At <=380px actions stay right
on a second row to preserve long names. Decline still calls the existing reject
operation. Owner subsequently requested consistent green Approve and restrained red
Decline styling for every decision pair; both themes now use explicit semantic
palettes. The four layout/keyboard checks rerun successfully after this change. Four Playwright owner-request layout tests pass (320/393 light, 393
dark, 1280): order, right alignment, long-name reflow, compact sizing, keyboard and
approval refresh. Evidence `/private/tmp/opencourts-owner-request-layout.log` and
`/private/tmp/opencourts-owner-requests-*.png`. Frontend typecheck/build and diff
checks pass. One intermediate JSX wrapper was corrected before these checks.

Find Groups/My Groups and group-detail visibility badges now show purple Private
and green Public pills with separate light/dark palettes. Both labels remain
visible, so meaning does not depend on color. Browser verified both theme palettes,
with screenshots `/private/tmp/opencourts-group-badges-light.png` and `-dark.png`.
No native/API/schema/Production change accompanies this styling.

Interactive fixture adds two synthetic pending members to an owner demo group.
Current link is stored in `/private/tmp/opencourts-owner-review-url.txt` (regenerated
on local server restart). Actual local browser verifies pending actions and
membership-before-invitation ordering. The local test server was restarted to seed
these examples; its temporary earlier data/URLs reset. Previous review-package
hashes remain historical; refresh the candidate manifest before any publication.

## Owner review adjustments — December 4, 2026

Added approved-active member counts to Find Groups/My Groups cards. API-owning
`groups.ts` now projects counts in the existing list/mine/detail queries, joining
active membership with active players; includes the owner and excludes pending,
left/removed and disabled players. Only the aggregate is exposed on private previews.
No schema migration. Website-owning `group-api.ts`, `Groups.tsx` and
`play-together.css` render singular/plural counts; older API responses omit the row
rather than show a false zero. Existing privacy expectation updated for the intended
new aggregate and two public/private count cases added. All 202 group checks,
frontend and API typechecks pass.

Shortened group-game creation introduction to “For approved group members only.”
in website-owning `CreateGame.tsx`; local browser verification passes. The live
screenshot still showed the obsolete public-group event wording; no Production
publication is authorized or performed. Current API semantics: membership in
public/private groups requires approval; only approved members can access/join
its games, and those members join automatically subject to capacity/waitlist.
Standalone public games remain organizer-approval based.

These changes are local/uncommitted on the existing owning branches and overlaid
into the interactive test preview. Earlier review-package hashes are the preceding
snapshot and must be regenerated before publishing a revised candidate. Local
server is test-only, started by user job `us.opencourts.local-review` at
`http://127.0.0.1:4187/`; `/review-login` explicitly renews its synthetic session,
including clearing its revoked timestamp after logout. Google/Apple sign-in is
unconfigured locally. This harness must never be deployed. Native/canonical source
and remote data/services remain unchanged.

## Current status and next action

**Steps 1–6 retain their local gates; website Step 7 is ready for local owner review.** The latest local review checkpoint below records 13 real-API browser assertions, 16 focused browser checks, 835 regression checks and separately packaged candidates. Manual VoiceOver, hosted enablement/Preview acceptance and native Step 8 remain pending. Nothing is deployed; capabilities remain disabled.

Website work is now in progress, uncommitted, in `/private/tmp/opencourts-recurring-schedule-web-20261204`, branch `feature/recurring-schedule-web-20261204`, HEAD/base `6cb5905d4b3c85721574b8a9c2de5459437fc7d7`. Creation, extension, explicit legacy adoption and modern management UI are implemented behind server capabilities. See the continuation checkpoint below. Step 7 is not yet accepted: real API integration, expanded rescheduling/revocation/stale/oversized recovery coverage and accessibility/layout acceptance remain. Native Step 8 has not started. Preserve these local files and every existing worktree. No remote operation is authorized.

Use the Step 6 local completion checkpoint below for current evidence. Older checkpoints and their hashes are historical. Preserve every existing worktree, index and stash.

## Website local review gate — December 4, 2026 (latest)

The four requested next actions are complete at the local automated review level: actual website/API integration, recovery checks, layout/keyboard/accessibility checks, and separate candidate packages. This is ready for owner review, not hosted or Production acceptance. Actual VoiceOver use, hosted performance/provider behavior and native Step 8 remain later acceptance work. Source capabilities remain disabled and the candidate new routes remain localhost-gated; do not imply that publishing these candidates alone enables the hosted feature.

The new test-only branch `test/recurring-website-api-review-20261204`, worktree `/private/tmp/opencourts-recurring-website-api-review-20261204`, is based on API `38c0eefe1c23d3c746a77575fb2c124e32d6db13` with the exact website base `6cb5905d4b3c85721574b8a9c2de5459437fc7d7` sources and owning API/migration/scheduler overlays. Full per-file identities are in `tests/design/website-api-source-manifest.json` and the candidate package. This mixed worktree is test-only and must never be deployed. Existing integration worktrees were retained unchanged.

The browser runs the real React website with requests dispatched to the real candidate handlers in Miniflare/workerd and isolated in-memory D1. Only synthetic account/session/clock, external geocoding and test-only capability advertisement are supplied by the harness. Actual capability responses are first verified disabled and are tested again without advertisement override. All database migrations run only in that temporary in-memory database. No external API requests or real notifications are sent.

**13 actual-API browser assertions pass:** disabled capabilities; creation of 52 server-generated dates with full pagination and a committed-but-lost response followed by duplicate-free reconciliation; lifetime management pages; single reschedule/replay; stale preview rejected after concurrent cancellation, then fresh weekday rescheduling with unchanged defaults; original-weekday cancellation includes an individually moved exception; extension retains series identity and excludes stopped Tuesday; revoked session prevents apply; a 546-target selection rejects without writes and later-anchor recovery confirms exactly 512 while preserving the earlier 34; legacy adoption separately reviews/confirms and preserves IDs; standalone conversion stays unavailable; all-future rescheduling and cancellation close the extension pattern correctly; disabled-server legacy form. Script `node tests/design/recurring-website-api.mjs`, log `/private/tmp/opencourts-recurring-website-api-review.log`, results `/private/tmp/opencourts-recurring-website-review-20261204/results.json`. Final run has zero external Worker requests, no browser script errors and clean foreign keys.

The 546-game fixture is created/extended using actual APIs, then its simultaneous-future moved-exception history is seeded in local D1 with the write guard restored before browser actions. This synthetic history is explicitly not a claim that one API operation can move elapsed games. The browser recovery itself uses the real selection and write guards.

**16 focused browser checks pass** across four spec files. Creation reviews run at 320, 393, 390 dark and 1280 pixels plus 640px with at least twice-normal flow text. Management runs at 320 light, 390 dark, 1280 light and 640px with enlarged text. Check accessible names, review/count focus, keyboard Enter/Tab, return-to-form focus, horizontal reflow and confirmation-button hit testing. Rendered text contrast in management/read/review panels meets 4.5:1 normal/3:1 large text at each profile, using canvas sRGB conversion of CSS color-mix values. This is automated semantics/contrast evidence, not an actual VoiceOver session or a whole-site accessibility certification. Screenshot paths `/private/tmp/opencourts-recurring-layout-*.png` and `/private/tmp/opencourts-recurring-create-*.png`; visually inspected 320 light management review and 390 dark dates plus enlarged creation review. Log `/private/tmp/opencourts-recurring-web-review-browser.log`.

Intermediate verification failures were resolved openly: sandbox Chromium launch required permitted outside-sandbox execution; test bridge normalized Origin header casing and stopped overriding unsuccessful capability responses; pagination tests now await each completed page; a stale-test expected cancellation count now includes its separate concurrent operation. Initial CSS contrast parsing mishandled color-mix values, corrected with browser-native color conversion. CSS body zoom distorted fixed viewport navigation, so final enlarged-text tests use explicit at-least-200% flow text and do not claim native browser zoom coverage. The first expanded regression overlay used older map fixtures; the matching reviewed website map tests now run, while the actual loader test verifies 26 calls and no per-game fanout across 182 dates.

**835 regression tests pass in 11 files**, including HTTP/planner/lifecycle/migration/chat/game/group/invitation/push/auth/map suites. Log `/private/tmp/opencourts-recurring-review-regressions.log`. All 191 HTTP checks separately pass, including structured 512-limit rejection. TypeScript frontend build, API typecheck, Functions typecheck and owner path-scoped `git diff --check` pass. Static website bundle is `/private/tmp/opencourts-recurring-review-website-bundle`; API Preview dry-run bundle is `/private/tmp/opencourts-recurring-review-api-bundle`. Dry run uploads nothing. These are separate artifacts, not an integrated deployment candidate.

Fixes on owning branches: website date-input accessible labels; management filter starts on upcoming dates with all-history option and request-generation protection; review-edit focus restoration in create/extend/adopt/manage; original lifetime labels and per-game attendance copy. API adds `ScheduleSelectionError` with additive `{code:'schedule_selection_too_large',limit:512}` only for whole-selection overflow, retaining status 409 and original error text. Website preserves that code and offers explicit reload/later-anchor/smaller-scope recovery, never automatic split writes. Schema/scheduler source did not change during this continuation. The existing reviewed website map loader already uses additive map projection; its older detail-fanout warning is obsolete for the reviewed website base.

Review package: `/private/tmp/opencourts-recurring-review-candidates-20261204/manifest.json`, four separate `website.patch`, `api.patch`, `migration.patch`, `scheduler.patch`, full source/hash manifest, build/test evidence and real browser results. Product files remain unstaged/uncommitted, without pushes. The scheduler patch is the pre-existing separate fanout fix carried as a dependency, not a new release.

| Candidate | Branch | Base | Files | Patch SHA-256 |
| --- | --- | --- | --- | --- |
| website | feature/recurring-schedule-web-20261204 | 6cb5905d4b3c85721574b8a9c2de5459437fc7d7 | 14 | 73df45b1363b0d665f6a911ee4fbcbe1441ee366bd5008f62cdb60e3f6bca9b5 |
| api | feature/recurring-schedule-api-20261204 | 38c0eefe1c23d3c746a77575fb2c124e32d6db13 | 24 | 8253c06c33d6ee4dd1c6459ec0a547b1fba1f1d70d36cdd3a5ac0ccb839b3f9a |
| migration | feature/recurring-schedule-migration-20261204 | 38c0eefe1c23d3c746a77575fb2c124e32d6db13 | 2 | 7922940f00e39bd6191dcacb247c3efba6a534e2b53bd11ca906e7a614fc1e44 |
| scheduler | fix/recurring-reminder-fanout-20261204 | e7ec1ba4408ca1985e63743e753deecd5a345a2f | 2 | fb8992577e082cd987248e63df454fdc321bb890593b330e33b7b7e2496046f1 |

Migration 0045 is unchanged and unapplied remotely; its exact checksum remains in the package and migration design. No new schema/data migration is needed for the additive error-code fix. Remote migration review must verify target identity/pending list, take a fresh private backup, apply only the authorized sole migration, then verify list/integrity. Code rollback must retain additive history/guards; do not restore data or downgrade to legacy-only management after modern series exist. Follow `DEPLOYMENT_WORKFLOW.md` and `RECURRING_SCHEDULE_MIGRATION.md`, not historical command records.

Next review boundary: owner reviews these separate diffs/evidence and remaining manual VoiceOver behavior. A hosted enablement implementation/review is still required because current new API routes are localhost-only and capabilities are false. Any future Preview API publication, database migration (with backup/recovery plan), website publication and scheduler release are separate explicitly authorized operations. Do not publish a mixed integration checkout or infer Production permission. Native Step 8 remains separate and was not requested in this continuation.

Canonical checkout is still `feature/ios-performance-reconciled-20261201` at `e7ee5ae10aefc00e2ece915bdeb0a31104dee4bf`; no staged, unstaged or untracked files. No branch switching, stash changes, commits, pushes, deployment, remote DB/secret/binding edits, notifications or native source/release changes occurred.

## Step 7 website continuation — December 4, 2026

Resumed the previous agent's four uncommitted creation files without altering the canonical checkout or existing indexes/stashes. Added `ExtendSchedule.tsx`, `AdoptSchedule.tsx`, `ModernScheduleManager.tsx` and focused extension/management browser tests; wired management in `ManageSeries.tsx`. No API, migration, scheduler or native source changed.

Creation retains server-preview-only review, all-date pagination, account checks and exact-body retry after an uncertain write. Added validation focus/description and immediate scrolling on review. The mocked date fixture now actually follows Tuesday/Wednesday for 26 weeks. Extension reads the current revision, previews additions and all date pages (correctly distinguishing page positions from lifetime ordinals), confirms the same request/hash and reconciles uncertain writes. Final-page focus moves to the count. An older-series 409 offers explicit adoption review, original-versus-current dates, selected saved defaults, optional reviewer-supplied original start and separate confirmation. Standalone/expired/incomplete unavailability is explained without silently converting/restarting anything.

Modern management reads revision-bound lifetime pages, original weeks/days and exceptions, and supplies single/original-weekday/future cancel/reschedule preview/apply payloads. Reviews show affected dates, skipped counts, cancellation pattern consequences and unchanged rescheduling defaults. Account changes and uncertain writes are guarded; reload/later-anchor/smaller-scope recovery is available without classifying every 409 as oversized. Existing legacy management remains the disabled-server fallback. Capabilities stay false in the unchanged API; these new controls are not enabled on live servers.

Verification: `npx tsc -b`, `npx vite build --outDir /private/tmp/opencourts-recurring-web-resume-dist` and `git diff --check` pass. Focused Playwright suite: eight checks across `recurring-create.spec.ts`, `recurring-extension.spec.ts`, `recurring-management.spec.ts`; browser log `/private/tmp/opencourts-recurring-web-browser-resume.log`, build log `/private/tmp/opencourts-recurring-web-resume-build.log`. Initial sandbox run could not launch Chromium (macOS bootstrap permission); permitted outside-sandbox runs succeeded. One intermediate extension assertion was ambiguous while two status regions existed; scoped the assertion to the completion message and reran. This was a test locator correction, not evidence of a failed write retry.

The eight mocked checks cover creation full pagination/mobile width/no-preview-write, exact uncertain retry, success navigation/duplicate protection, disabled capability fallback, empty-weekday/edit invalidation, account change, extension lifetime ordinal pagination/exact retry, explicit adoption review/confirm and original-weekday cancellation/pattern/retry. They do not establish actual candidate API compatibility, hosted persistence, full accessibility or broad management acceptance. The code includes rescheduling but the new management browser check exercises cancellation only.

Visual evidence: viewed creation screenshot `/private/tmp/opencourts-recurring-web-review-mobile-20261204.png`; fixed animated scroll producing a transient displaced header. Full keyboard/screen-reader/zoom/dark/mobile/wide coverage remains open, including existing fixed navigation and controls in scrolled view. Do not mark Step 7 complete on these eight mocked checks alone.

Next: expand actual website/API integration in a clearly named disposable integration worktree with exact owning-file hashes; exercise rescheduling, stale/revoked permissions, oversized rejection recovery and denied/unavailable adoption. Finish layout/keyboard/accessibility checks and the documented personal-map detail fanout/attendance wording. Then Step 8 native work in its separate worktree. Do not enable capabilities, deploy or migrate remotely from this checkpoint.

Canonical remains `feature/ios-performance-reconciled-20261201` at `e7ee5ae10aefc00e2ece915bdeb0a31104dee4bf`, no staged, unstaged or untracked paths. Website files remain unstaged/uncommitted; no stash/recovery manipulation, push, deployment, remote migration, send or native release. Documentation edits remain in the existing documentation worktree.

Current website file hashes:

| File | SHA-256 |
| --- | --- |
| src/CreateGame.tsx | c809e6795cc90aa7ce0808d9aa0572da9aaa4ba1de7d65d480f79836f5ea8e74 |
| src/WeeklyScheduleReview.tsx | 822b4e60ff03af2a1e72522d890a995bd7ae2b638a03cac9b0a42d3b2b4b5f3d |
| src/ExtendSchedule.tsx | 2d84438cc287f2eb1d5e11bb2caf6a2430f68c7cb9a9e7b7b1c2b82fba682476 |
| src/AdoptSchedule.tsx | 9e507273381cabbcd6d8d174677e73dafd3a8709d9a16ad888d78a8308eae252 |
| src/ModernScheduleManager.tsx | aa792a9a9ded7627bc788f765df4d50e0ba33eed12a57cf8875759461d008370 |
| src/ManageSeries.tsx | e86c1926bf598d97ab5cef2728f204e1a8d84b706c6afe82c65aa0c71a07b45c |
| src/play-together.css | 38f20d762362e173601d49de14c386da3439968a939ca465a3e434746bc31544 |
| tests/recurring-create.spec.ts | 87297bd40e6cef57151348f53f3d10855ec0df6533a0a60413d118e40c47fce7 |
| tests/recurring-extension.spec.ts | 4d56fb69fde207def9bef3e3f7331a342a1036a165974556913ab75483b0d4fc |
| tests/recurring-management.spec.ts | fbcd3cdcd814e647f62e9ace8642789a591fbf0fedee3ca0cda54d27370b1ccd |

## Step 6 local completion: explicit performance matrix — December 4, 2026 (latest)

`RECURRING_SCHEDULE_LOCAL_PERFORMANCE.md` defines diagnostic ceilings **before** the matrix run: 2,000 ms/local measured create or management request; response <150,000 UTF-8 bytes; <=100 bound parameters; exactly one create batch with <=3N+10 statements; management <=25 first/3 all/4 run calls with <=21 rows per all result. Original-order seek must use a series/ordinal index and no mapping scan/temporary sort. These bounds are local regression diagnostics, not hosted account/CPU/latency promises.

The runtime matrix API-creates 26-week schedules with two/four/seven weekdays (52/104/182 games), verifies exact mapping counts and management summaries, and passes every predeclared ceiling. Each management page used 16 first/one all/three activity-update run calls, 21-row lookahead and eight bind parameters maximum. Each creation used six first calls, one activity run, one atomic batch and maximum 36 bindings. The regenerated retained 546-game management measurement was also checked against the same predeclared page ceilings.

| Occurrences | Create local ms | Atomic batch statements | Management local ms | Management response bytes |
| --- | --- | --- | --- | --- |
| 52 | 29.73 | 158 | 3.77 | 8287 |
| 104 | 60.15 | 314 | 3.99 | 8292 |
| 182 | 103.00 | 548 | 9.39 | 8298 |

EXPLAIN QUERY PLAN for representative original-order mapped-game seek returns `SEARCH m USING INDEX sqlite_autoindex_game_schedule_occurrences_2 (series_id=? AND ordinal>?)` and `SEARCH g USING INDEX sqlite_autoindex_games_1 (id=?)`; no mapping scan/temp sort. This proves the representative seek access path, not complete production authorization/aggregate/trigger scan bounds. Lifetime aggregate cost and automatic archive/transfer fanout remain proportional to history; 546-game local coverage is not an unlimited platform guarantee.

Artifacts: `/private/tmp/opencourts-recurring-performance-matrix-20261204.json`, `/private/tmp/opencourts-recurring-performance-workerd.log`. Runtime command `node tests/design/recurring-schedule-workerd.mjs` exits 0 with every earlier lifecycle/rollback/race/pagination/reminder/fanout assertion, fourteen expected rollback/race-loser errors and zero outbound requests. Test-only script SHA-256 `085667f60ba0a8849eda2d148317b71533c7d13cbf255222ae2c5c2b22dbc766`; bundle `c2749082410c765ccf88035dbc45265c094f1391762584030e7970be3d315372`. Timings are single warm samples. Existing **809/809** regression tests and typechecks remain current for unchanged product code; no needless rerun occurred.

Only disposable runtime instrumentation/assertions and docs changed. All owning API/migration/scheduler files match integration byte for byte. Their branch/base identities remain as earlier checkpoints; canonical remains clean at `e7ee5ae10aefc00e2ece915bdeb0a31104dee4bf`. Prepared website branch/base/path is recorded above and remains clean. No staging, commits, pushes, deploys, migrations, real sends or capability enablement.

**Step 6 local gate is complete. Proceed to Step 7, one website slice at a time.** Carry these explicit later gates forward: structured oversized-error classification rather than parsing 409 text; website personal-map detail fanout/attendance wording; actual create/extend/adopt/cancel/reschedule recovery/accessibility in both clients; matching hosted Preview API/database/frontend revisions; hosted account/platform limits/distributed behavior and notification receipt. None is implied by this local matrix. Native implementation remains Step 8; combined cross-client acceptance and release review remain Steps 9–11. No remote operation is authorized.

## Step 6G4 lifetime fanout and reminder backlog — December 4, 2026 (historical)

**809/809 tests pass**, 11 files, 11.94 seconds, same combined command as 6G1 plus four new cases. Log `/private/tmp/opencourts-recurring-lifetime-regressions.log`. Focused HTTP/push: 272 tests pass (`/private/tmp/opencourts-recurring-lifetime-focused.log`). Only owning tests, integration fixtures/assertions and documentation changed; no product implementation/schema change. Prior successful typechecks still cover identical product code.

Two new API/SQLite cases create and explicitly extend a group series to 78 weeks/546 retained games using the real API, then seed individually moved exceptions so every actual start is upcoming simultaneously. This move history is synthetic, not a claim of a one-batch API move from elapsed dates. Archive cancels all 546/ closes revision 4; organizer demotion transfers all 546 to the group owner/ revision 4. Both preserve all IDs, immutable original mappings and 546 attendance records with clean contexts/FKs. These lifecycle actions are not silently limited to the 512-target user-confirmation cap.

Two scheduler-owned regression cases seed synthetic independent games: a 1,002-recipient reminder backlog progresses 500/500/2 over three minute ticks, with complete Inbox records and no duplicates on another tick; a partially processed backlog resumed at exactly 30 minutes queues zero more 24h reminders. The latter confirms the existing strict catch-up-window boundary, not a new bug or a guarantee of unlimited throughput. Recipients not reached before expiry may miss that reminder; later 3h eligibility is independent. Inbox/event enqueue progress is not provider draining or physical delivery.

Local workerd/D1 adds a synthetic 78-week group root with 546 upcoming games/original mappings. A real group role-change route transfers all 546 to the group owner, followed by real group archival cancelling all 546. Original mappings and attendance remain 546; root ends host-owned/closed at version 3; all transient contexts/FKs are clean. Warm single local samples: transfer 5.53 ms, archive 7.88 ms. These are observations, not thresholds, percentiles or hosted acceptance. An initial synthetic fixture had a public captured template despite group game rows and was correctly blocked by guards; correcting its template/group identity made the complete fixture coherent. No product guard was relaxed.

Runtime command exits 0: `node tests/design/recurring-schedule-workerd.mjs`; log `/private/tmp/opencourts-recurring-lifetime-workerd.log`. All earlier write/rollback/read/pagination/four forced-race/reminder-fanout checks also pass, fourteen expected rollback/race-loser errors and zero outbound requests. Bundle remains `37d11f8cb9b4f92465cacb3c00cfe163f01a3b5b2ae8e2fb458a0f4db1e07721` because only integration assertions/fixture generation changed. Latest page-measurement JSON is regenerated by each runtime run; earlier recorded timings remain historical samples.

| Current artifact | SHA-256 |
| --- | --- |
| tests/game-schedule-http.test.ts (API owner) | 311a342d5a4a79716f2832aaf0a042e2fa3976b46fb9166365ce8c0dc5d1bfbf |
| tests/push.test.ts (scheduler owner) | 3d8142fef469ac89b961406063518180ca00f423620178b77c08d14510cdb03c |
| tests/design/recurring-schedule-workerd.mjs (integration only) | f6f98b3281135a61fdb8e3b3af898f0e44fe0c8dc83fae4ee2134e9f84660540 |

All branch/HEAD/worktree identities remain as 6G1; API still has 23 changed files, migration two and scheduler two. All owner overlays verified byte-identical to integration. Canonical remains clean at `e7ee5ae10aefc00e2ece915bdeb0a31104dee4bf` on `feature/ios-performance-reconciled-20261201`. No staging, commits, pushes, remote changes or sends; capabilities remain disabled.

**Remaining Step 6 local gate:** worklist requires measurable bounds before evaluation for 52/104/maximum occurrences. Existing tests/measurements establish correctness and local samples, not that complete acceptance criterion. Inspect indexed query plans/available scan evidence, define explicit local diagnostic ceilings and rerun representative 52/104/182 plus retained history cases without claiming hosted latency. Record the outcome, then proceed to Step 7 website work in its own product branch; no remote deployment is needed to implement disabled UI. Keep hosted limits/Preview review, structured oversized-error classification, actual-client recovery/accessibility and physical notifications on their later acceptance gates. Do not keep inventing additional numbered substeps without mapping them to the existing checklist.

## Step 6G3 local page bounds and recovery design — December 4, 2026 (historical)

Only the integration runtime script and documentation changed. Owning product sources/migration remain unchanged; all 23 API, two migration and two scheduler overlays match byte for byte. Existing 805-test combined result/typechecks cover identical product revisions and were not rerun. Canonical checkout remains clean on `feature/ios-performance-reconciled-20261201` at `e7ee5ae10aefc00e2ece915bdeb0a31104dee4bf`. No staging, commits, pushes, remote operations or notifications. Capabilities remain disabled.

The test adapter wraps statements to count first/all/run/batch calls and maximum returned `all()` rows. It unwraps native statements before D1 batch execution; production code is untouched. Synthetic response headers expose only those metrics in this disposable adapter. Four warm single local request measurements pass output bounds (21-row management lookahead, 26-row feed lookahead, 51-row personal lookahead). These are local diagnostics, not latency thresholds, percentile benchmarks or bounded scan-cost proof. SQL inside first(), subqueries, aggregates and triggers can scan more rows than returned. No per-occurrence HTTP/detail fanout occurs for projected personal-map pages.

| Request/fixture | first/all/run calls | Max returned all rows | Response bytes | Local milliseconds |
| --- | --- | --- | --- | --- |
| Detail, 78-week history | 4/0/1 | 0 | 852 | 1.07 |
| Management, 546 retained games | 16/1/3 | 21 | 8351 | 3.92 |
| Group feed page | 3/1/1 | 26 | 26855 | 2.18 |
| Personal projected-map page | 2/2/1 | 51 | 46697 | 2.77 |

All measured routes use zero batches. `run` statements are existing conditional `players.last_active_at` activity updates, not schedule/audit writes. Management calls session/detail authorization repeatedly and performs three such attempted updates. Initial harness assumption that GET routes had zero run calls was corrected after inspecting those statements. Output row limits do not bound lifetime aggregate/authorization scan cost; hosted profiling remains required.

Artifact `/private/tmp/opencourts-recurring-local-bounds-20261204.json`; log `/private/tmp/opencourts-recurring-bounds-workerd.log`; command `node tests/design/recurring-schedule-workerd.mjs`, exit 0. All preceding lifecycle/rollback/read/reminder/four-race checks also pass, zero outbound requests and fourteen expected rollback/race-loser database errors. Runtime script SHA-256 `5faefd5e5a94cb86d0a27c33cfa4f74ab329d410a08ed974e6bc756ab5b857cf`; test bundle `37d11f8cb9b4f92465cacb3c00cfe163f01a3b5b2ae8e2fb458a0f4db1e07721`. The sample artifact can be regenerated and timings naturally vary.

`RECURRING_SCHEDULE_UX.md` now specifies oversized-selection recovery for both clients. Existing 512-candidate cap rejects on the 513th with no truncation; prior 546-target rejection/512-target success remain passing. Recovery explicitly reloads revision, selects supported smaller scope/original anchor and obtains a fresh preview. Later-anchor prefix retention and future-pattern stop/closure must be disclosed. Separate operations require separate reviewed confirmations and refreshes; no automatic multi-batch all-or-nothing promise. Definite rejection and unknown network outcome have different wording/retry behavior. Every 409 must not be treated as an oversized error: current responses have English strings, so structured error classification remains an implementation gate. This is design documentation, not shipped UI or accessibility acceptance.

**Step 6 remains open. Next step 6G4:** measure/stress lifetime archive/transfer fanout beyond the existing 182-game cases, reminder backlog progress/expiry within its 30-minute catch-up window, and inspect index/query plans or scan metrics where available. Determine any required API/schema/scheduler changes on their owning branches. Then document the remaining local-versus-hosted gates before starting website/iOS flows. Hosted latency/distributed consistency, physical sends, structured size-error handling and rendered/device recovery remain unaccepted. No remote action is authorized by this checkpoint.

## Step 6G2 forced-overlap schedule writes — December 4, 2026 (historical)

Only the integration-only runtime script and documentation changed. No API, scheduler, migration, native or website product source changed. Existing 805-test combined result and typechecks from 6G1 cover the same product revisions; those checks were not rerun needlessly. All 23 API, two migration and two scheduler owning files still match integration overlays byte for byte. Branches/HEADs/worktrees remain as 6G1; canonical checkout/index remain clean at `e7ee5ae10aefc00e2ece915bdeb0a31104dee4bf` on `feature/ios-performance-reconciled-20261201`.

The disposable worker adapter now has a two-request rendezvous keyed by a synthetic header, immediately before atomic D1 batch execution. Both requests must finish their preflight queries and prepare their batches before either is released. A five-second timeout fails the run if a participant never reaches the barrier. This avoids treating a sequential stale-preview test as actual overlapping writes. The gate exists only in `tests/design/recurring-schedule-workerd.mjs`, never product handlers. All race requests share the same captured synthetic clock; this does not model independent cross-region clocks/isolate concurrency.

Four new local workerd/D1 scenarios pass:

- Same request ID/plan submitted twice concurrently creates exactly one four-game series and one creation operation; a subsequent retry returns 200 with the same identity. Exactly one 201, the other may be replay 200 or conflict 409 depending on when its replay check runs.
- Two distinct confirmed extension requests from revision 1 yield one 201 and one 409, root revision 2/three covered weeks, exactly six mappings and one extension operation.
- Weekday cancellation versus future reschedule from revision 2 yields one 201/one 409 and revision 3. Rows match the complete winning plan: either all original Tuesdays cancelled or every selected start moved to 11:00. Final passing run winner: reschedule. Audit count remains three total operations, no losing operation/target records. Tests accept either valid winner; this run does not prove both orderings.
- Two distinct single moves at revision 3 yield one 201/one 409, revision 4 and exactly the winning 12:00 or 13:00 actual start. Final passing run winner: 13:00. Replaying the winning confirmation returns 200 without a fifth audit operation.

Transient management context is empty; persistent cancellation/reschedule target records match the winning operation only. Those target tables are retained audit data, not transient contexts; early harness assumptions expecting empty target tables were corrected after schema inspection. Final foreign-key check is empty. No product regression was found. Initial adapter iterations also corrected a synthetic header variable scope and duplicate local variable; the final run includes all four checks.

Run: `node tests/design/recurring-schedule-workerd.mjs`, exit 0. Log `/private/tmp/opencourts-recurring-concurrency-workerd.log`. Existing creation/adoption/lifecycle/bulk/rollback, 546-row lifetime reads, 364-row feed traversal and 501-recipient reminder checks all still pass in this run. Four additional expected race-loser database errors (one duplicate request UNIQUE, three revision guard NOT NULL failures) join ten preceding expected rollback injections; HTTP losers are checked as conflicts. Zero outbound requests. Runtime script SHA-256 `213e79b194f7578cc13eb90ed0856ed11dbd6d8d9ace0bc2c0acd4c284a1022f`; test bundle `4c8284a15d060e7818ad3c1d06177c3084e806e6df569f711b9015b432812340`. Earlier bundle/script hashes are historical.

**Step 6 stays open. Next step 6G3:** inspect/measure bounded list/management/fanout query behavior, worst-case lifetime archive/transfer operations, backlog within reminder catch-up windows and review oversized-selection recovery. Record local timing/query evidence separately from hosted latency. Additional race orderings, revocation during overlap and cross-isolate/distributed consistency remain outside these four tests. Hosted Preview acceptance, physical notifications and website/iOS rendered/device acceptance remain later gates. No commits, staging, pushes, remote migrations, deployments or sends; capabilities remain disabled. The mixed test checkout is never deployable.

## Step 6G1 reminder batch progress — December 4, 2026 (historical)

**Reproduced a real bug, then fixed locally.** With 251 games/two confirmed players each (502 due recipients), first generation produced 500 events/Inbox rows. The second generated the last two events but Inbox remained at 500. Inbox INSERT selected already-recorded early rows before LIMIT and ignored them, starving later recipients on every tick. Baseline failing evidence `/private/tmp/opencourts-recurring-fanout-before.log`: 76 passed, one failed, expected 502 Inbox rows/received 500.

Fix only `functions/lib/game-reminders.ts`: add indexed `NOT EXISTS` matching the Inbox unique key (game, recipient, captured actual start, reminder kind) before ORDER/LIMIT. Retain bounded 500-row batches, original timing/eligibility, independent event/Inbox progress and INSERT OR IGNORE uniqueness. No schema, senders, config, routes or existing token data changed. Three regression tests cover 502 recipients/repeated ticks/idempotency, rebuilding missing Inbox entries when events already exist, and overlapping invocations at the 3h window. The overlap case interleaves async calls on one SQLite adapter; it is not distributed/hosted concurrency proof.

**Scheduler ownership:** new worktree `/private/tmp/opencourts-recurring-reminder-fanout-20261204`, branch `fix/recurring-reminder-fanout-20261204`, HEAD `e7ec1ba4408ca1985e63743e753deecd5a345a2f` (reviewed scheduler release source). Two unstaged modified files: `functions/lib/game-reminders.ts`, `tests/push.test.ts`. No staged/untracked source files. Ignored node_modules symlink points to canonical dependencies. API and migration owning worktrees remain unchanged this turn (23 API files/two migration files at their prior bases). Scheduler code/tests are copied only into the disposable integration worktree, alongside existing API/migration overlays. All owning overlay files match byte for byte. Integration is not deployable; scheduler source must remain its own release. No commit/push/deploy authorized or performed.

**805/805 tests pass**, 11 files, 10.71 seconds, same combined command as 6F. Log `/private/tmp/opencourts-recurring-fanout-regressions.log`. Scheduler-owning branch focused push suites: 86/86 pass (`/private/tmp/opencourts-recurring-fanout-after.log`). Both API and Functions typechecks exit 0 in scheduler-owning and integration worktrees: `/private/tmp/opencourts-recurring-fanout-typecheck.log` and `/private/tmp/opencourts-recurring-fanout-integration-typecheck.log`. No failing checks excluded.

Local workerd/D1 runtime adds 501 synthetic standalone games with one host participant each, all due simultaneously. Three repeated generator calls produce exactly 501 matching events and Inbox entries for these fixtures. All preceding feature tests still pass; outbound requests remain zero; ten expected rollback injections remain. Log `/private/tmp/opencourts-recurring-fanout-workerd.log`. Runtime script's `reminderInboxRows:2` field describes the earlier two-lead fixture checkpoint, not its final post-stress global count; `reminderFanoutRecipients:501` / `reminderFanoutInboxComplete:true` describe the new test. Synthetic fanout does not claim these games were API-created or test arbitrary production load. Bundle SHA-256 `fab2c9e494e24420d9e635922479cfd3e93d0607d17932af318c4715c9880fe9`.

| Current artifact | SHA-256 |
| --- | --- |
| functions/lib/game-reminders.ts (scheduler owner) | d8518a9c339767538f8d7d04362d4248093ec50780055cccac7f7f5cacac252c |
| tests/push.test.ts (scheduler owner) | 2119a5b7cefc50c6b3ef3c484e58e9cd28a0008988910eb43672045793c19096 |
| tests/design/recurring-schedule-workerd.mjs (integration only) | 762959f7042f33dd287681dde79b631b484ec99967929872fc5c8870ee6058a9 |

Canonical branch/HEAD remain `feature/ios-performance-reconciled-20261201` / `e7ee5ae10aefc00e2ece915bdeb0a31104dee4bf`; its staged/unstaged/untracked state remains empty. No stashes/worktrees removed. No remote migrations, deployments or notifications; capabilities remain disabled.

**Step 6 remains open. Next step 6G2:** actual overlapping create/extend/cancel/reschedule requests and rollback/revision invariants using local workerd/D1; bounded lifetime query/fanout checks, oversized-selection recovery and reminder backlog completion within the 30-minute catch-up window. This fix prevents starvation within active windows; it does not guarantee unlimited throughput or backfill outside an elapsed timing window. Hosted concurrency/latency and physical receipt are still separate acceptance gates. Later website/iOS implementation and rendered/device acceptance remain pending. A future scheduler release requires current architecture/workflow review and explicit remote authorization; do not deploy this mixed integration checkout.

## Step 6F reminders — December 4, 2026 (historical; local eligibility gate)

No product implementation changed. Existing reminder generation keys each occurrence by game ID + actual start + reminder kind + recipient, independently of original weekday/week labels. Existing delivery eligibility rechecks actual captured start, current scheduled status/participation and visibility. Both Web Push and APNs call `eventStillVisible`; Inbox filters captured starts/status/participation too. Existing scheduler entry already calls generation. No scheduler release or new scheduler owning worktree was needed in this slice.

Five added HTTP/SQLite cases exercise API-created metadata-backed series: independent Tuesday/Wednesday confirmed attendance with 24-hour/3-hour deduplication; queued single cancellation suppressing delivery/Inbox while another weekday survives; actual single reschedule invalidating old queued start and producing a fresh event/Inbox entry for the same ID while original weekday remains Tuesday; weekday stop suppressing this/future Tuesday while Wednesday survives; and week-27 extension reminders using actual start beyond the original 26-week coverage. Tests call generation and eligibility only; no sends/providers/devices are registered. Existing push regression suite retains creation/catch-up windows, revoked attendance/privacy and sender checks.

**802/802 tests pass**, 11 files, 11.19 seconds. Command: previous nine-file combined regression command plus `tests/push.test.ts tests/push-worker.test.ts`. HTTP suite now 189 cases; 83 existing push/worker cases included. Log `/private/tmp/opencourts-recurring-reminder-regressions.log`; initial focused run 271 passing tests in `/private/tmp/opencourts-recurring-reminder-focused.log` (before the extension case). No failures excluded. No product source changed since the prior successful API/Functions typechecks.

Integration-only runtime adapter adds `/synthetic-reminders` to call generation against ephemeral D1 with the synthetic clock. This route is test-only, never deployable. It verifies one event and matching Inbox row at each 24h/3h boundary and zero additional events on repeated calls. All preceding lifecycle/read/rollback checks still pass, with zero outbound requests and ten expected rollback injections. Log `/private/tmp/opencourts-recurring-reminder-workerd.log`. Bundle SHA-256 `37b8156642e5a888ca8766d192c0311aabc56b80bdab279a45e55f0ffa7af62c` changed only because the disposable adapter now imports reminder generation. Current HTTP-test SHA-256 `a92e1bba952beef0f0acc32f85128cd42dc66955837b12da3f81cbcbc98a18a0`; runtime script `61eecbcd06ef2e3c151c3e549770ff73506d4cc9d4dafd61be7df06afdaec72a`.

Branches/HEADs/worktree paths remain as the 6E2 checkpoint. All 23 API and two migration overlays match owning worktrees byte for byte. API changes in this continuation are only `tests/game-schedule-http.test.ts`; integration runtime assertions/adapter and documentation also changed. Canonical checkout remains clean on `feature/ios-performance-reconciled-20261201` at `e7ee5ae10aefc00e2ece915bdeb0a31104dee4bf`. No staging, commits, pushes, deployments, remote migrations, native/web source changes or real notifications. Preserve all worktrees and indexes.

**Step 6 remains open. Next step 6G:** locally stress >500 simultaneous reminder recipients and repeated scheduler invocations, concurrent create/extend/cancel/reschedule and worst-case lifetime fanout/queries. Generator has a 500-row limit per kind; Inbox insertion currently selects eligible rows without excluding already-recorded notifications before LIMIT. Inspect/test progress beyond that batch before any acceptance claim. This is a code-review risk, not a reproduced failure in this slice. If reminder/scheduler implementation needs changing, use a scheduler-owning branch separate from API/native/web changes. Hosted latency/consistency and actual push receipt remain unverified. Oversized confirmation recovery, website personal-map fanout/wording and rendered/device UI acceptance remain later gates. Capabilities stay disabled; local success does not authorize remote testing or sends.

## Step 6E2 continuation: actual loaders and fallback — December 4, 2026 (historical)

**714/714 tests pass**, nine files, 10.61 seconds; HTTP suite 184, existing website map suite six. Command: same eight-file combined regression command as preceding checkpoint plus `tests/games-map-data.test.ts`. Log `/private/tmp/opencourts-recurring-client-regressions.log`; focused 190-case log `/private/tmp/opencourts-recurring-client-focused.log`. Only tests/documentation changed in this continuation; no API product implementation changed, so the preceding successful API/Functions typechecks still cover the same source.

Three new HTTP cases verify general detail/discovery/feed/personal-map DTOs on an actual pre-0045 schema; private recurring metadata exclusion for nonmembers plus personal-map revocation after membership loss; and the **unchanged actual website `loadMapGames`** against real HTTP handlers/SQLite, traversing all 182 dates for search, feed and personal schedules. Browser transport is bridged to handlers and synthetic auth/me responses. This is actual loader execution, not rendered browser acceptance. Existing web map regression cases also pass. Website My Games/Play Together loaders follow `nextCursor`; code inspection confirms no fixed lifetime cap. The tested website personal map still makes one detail call per game, unlike native projected-map loading; fix/measure this in the website step before enabling long schedules.

Xcode RunCodeSnippet ran the **unchanged `NativeGamesMapLoader.schedule`** with 182 synthetic occurrences generated from a current API game shape in four projected pages (50/50/50/32). All 182 IDs and final original week 26 survived, no detail fallback occurred. Reproducible input: `/private/tmp/opencourts-recurring-native-loader-snippet-20261204.swift`. Output: “Existing native map loader traversed 182 synthetic occurrences across four pages with no detail fallback; final original week 26 retained.” This verifies loader execution, not network/device/rendered UI. Inspected native detail text correctly uses “Series: week … of …” when labels exist. Native and website list pagination both consume server continuation cursors.

Updated integration-only runtime script traverses **364 actual group games in 15 general-feed pages** after organizer transfer and rescheduling, checks unique/exact stored IDs and original/lifetime labels on every row. All preceding D1 write/rollback/lifetime management checks remain green, ten expected rollback injections and zero outbound requests. Log `/private/tmp/opencourts-recurring-client-workerd.log`; bundle remains `9fc7fc801bef68786a5062bb0fadf580764f47e848bce0d8b23cf1c63aa47bc5` because only runtime assertions changed. Current HTTP-test SHA-256 `1cb3a24a27300ae9b89168a3e87c71fd7c9d74e64822bf69243bb7a0e1f7956c`; runtime script `d0d9e4cd4ba7901601370aeabd0393e0e3cf2ceb98386f74c86f22704df5a5f4`. Earlier hashes are historical.

All owning branches/HEADs/worktrees remain as preceding checkpoint. All 23 API files and two migration files match their integration overlays byte for byte; migration/source unchanged in this continuation except HTTP tests. No staging, commits, pushes, remote migrations or deployments. Capabilities stay disabled. Canonical checkout remains clean at `e7ee5ae10aefc00e2ece915bdeb0a31104dee4bf` on `feature/ios-performance-reconciled-20261201`.

**Step 6E2's local backend/loader gate passes; Step 6 remains open. Next step 6F:** inspect reminder generation, cancellation/rescheduling effects on queued delivery, original identity versus actual starts, independent weekday attendance and deduplication. Keep scheduler changes on a scheduler-owning branch if required. No live sends are authorized. Hosted performance/concurrency and oversized-selection recovery remain gates. Later website UI must replace “Weekly series … attendance … this week only” wording and address personal-map request fanout; later iOS/website steps must perform rendered/device acceptance. Do not interpret local loader success as hosted or complete UI acceptance.

## Step 6E2 general read compatibility — December 4, 2026 (historical; superseded by continuation)

Detail/feed/discovery/personal-map DTOs now resolve metadata-backed original week and lifetime covered-week labels from immutable mappings/root metadata. Stored legacy labels are unchanged. Additive `schedule` exposes version, root revision, original ordinal/week/weekday/date, covered weeks/end date, boolean exception and `management:'new-flow-required'`. This does not enable old management writes. No global history counts are exposed. A schema availability check retains the old projection when draft 0045 tables are absent. Indexed scalar lookups enrich returned rows without per-game HTTP calls. General read enrichment is schema-based; new write/management capabilities remain localhost-only and disabled for release.

Discovery's default window expands from 181 elapsed days to 184 when metadata tables exist, covering the final court-local day of 26 weeks across zones/DST. Explicit ranges and creation limits are unchanged. Personal waitlist formerly silently stopped at 100 games with no cursor; it now uses chronological seek pagination of 50 rows plus a lookahead. Invalid cursors reject. Map batches allow at most 99 IDs plus actor to respect D1's 100-bind limit; returned waitlist pages use at most 50. Existing waitlist maintenance still refreshes up to 100 queues on each request; query/fanout costs remain a hosted acceptance concern.

**705/705 tests pass**, eight files, 10.23 seconds, using the same combined command as 6E1. HTTP suite now has 181 cases. Three new cases traverse all 182 dates through discovery/feed/personal map including the final date; traverse 104 waitlisted group occurrences with matching authorized map data and <=100 bindings; and verify moved original labels plus adopted/extended lifetime totals without changing old columns, including native bearer detail reads. All preceding privacy/legacy/auth/lifecycle tests remain green. Logs: `/private/tmp/opencourts-recurring-compat-regressions.log`, focused logs `...-compat-focused.log` and `...-compat-new.log`. Both `npm run typecheck:api` and `npx tsc -p functions/tsconfig.json` exit 0 (`/private/tmp/opencourts-recurring-compat-typecheck.log`).

Existing local workerd/D1 lifecycle/read regression script also exits 0, outbound requests 0, same ten expected rollback injections: `/private/tmp/opencourts-recurring-compat-workerd.log`. Bundle SHA-256 `9fc7fc801bef68786a5062bb0fadf580764f47e848bce0d8b23cf1c63aa47bc5`. This rerun does not add workerd assertions for the new list pagination; those new assertions currently use the SQLite HTTP harness. The runtime script regenerated its four native response fixtures. Xcode RunCodeSnippet decoded those current actual responses using unchanged `CommunityGameDetail`, checked modern week 1 of 26, legacy/adopted labels, standalone identity, dates and capacity. Output: “Decoded four current local API responses using unchanged CommunityGameDetail; modern week 1 of 26, legacy, standalone and adopted labels passed.” Reproducible snippet: `/private/tmp/opencourts-recurring-compat-native-snippet-20261204.swift`. Earlier archived native snippet still contains its earlier payload.

Owning branches/HEADs remain unchanged: API `feature/recurring-schedule-api-20261204`, migration `feature/recurring-schedule-migration-20261204`, integration `test/recurring-schedule-write-integration-20261204`, all based on `38c0eefe1c23d3c746a77575fb2c124e32d6db13`; worktree paths are the corresponding `/private/tmp/opencourts-recurring-schedule-{api,migration,write-integration}-20261204`. API has 23 uncommitted files (11 modified, 12 untracked); all 23 plus the unchanged two migration files match integration byte for byte. Four additional modified source files beyond 6E1 are projection/map/my-games/waitlist; games and HTTP tests also changed. No staging, commits, pushes, remote migrations or deployments. Canonical checkout remains clean on `feature/ios-performance-reconciled-20261201` at `e7ee5ae10aefc00e2ece915bdeb0a31104dee4bf`. Documentation remains in `docs/recurring-schedule-worklist-20261204` at that same base. No website/native product source changed.

| Current changed artifact | SHA-256 |
| --- | --- |
| functions/lib/game-projection.ts | 280ebd123c1d96e881efa77fd8d9962dc4fa124689a3c08a683e0b49ee2b425e |
| functions/lib/games.ts | afd69b9412ffe4a70a676046075031fc9066c33315f35095cb64b92f773d721c |
| functions/lib/schedule-map.ts | 3ab8c965dd83520ddebb9d95ec89aae6db69823a430fec5c51688e862c7675dd |
| functions/lib/my-games.ts | f4c869e95ae91cb2e8f96b941e757af53a293284a366300bc75e27d3f50b18fd |
| functions/lib/game-waitlist.ts | 56a8b09670d76403406adacee690b9ac8e372357471534f5427b45628265bf49 |
| tests/game-schedule-http.test.ts | 67594c65d596c6b38f30a6382c038610dfae946b983fa8c6cde8e3133eef11d3 |

**Step 6 remains open.** Next inspect actual website/native page loaders and rendered wording (website still says “Weekly series” and attendance “this week only,” which needs the later website UI work), add explicit pre-0045/general-projection privacy regression coverage and local workerd list traversal. Decoder success is not native UI acceptance. Reminder/notification timing, hosted concurrency/performance and oversized-selection recovery are later gates. No hosted Preview or Production acceptance is claimed.

## Step 6E1 management summaries and pagination — December 4, 2026 (historical)

New localhost-only **GET `/:gameId/series/schedule`** provides accurate retained lifetime summaries and original-order management pages for metadata-backed series. `filter=all` is default; `filter=upcoming` includes scheduled games after the captured request time. Fixed page size is 20, reading 21 to determine continuation. Unknown/duplicate parameters, malformed/empty/tampered/expired cursors and unsupported methods reject. No client-provided offset, ordinal, revision or time cutoff is trusted.

A signed 15-minute HS256 cursor binds issuer/origin, current actor, anchor, series ID, root revision, filter, captured `asOf` and last original ordinal. It uses `AUTH_RATE_LIMIT_SECRET` with a domain-separated key; only loopback has a development fallback. The route remains behind the localhost gate. A cursor is a page position, not an authorization token. Each request rechecks session/detail visibility/current manager permission; both the aggregate and row query apply per-game current authority and rejected-viewer rules. Restricted rows do not contribute IDs/titles/counts. Authorization and root revision are checked again after loading, rejecting concurrent schedule changes or revoked sessions. Original ordinals allow holes and stable ordering even when actual dates cross.

Summary reports retained accessible `storedOccurrences`, `scheduled`, `cancelled`, `upcoming`, `pastOrStarted`, exception count and first/last original dates, plus saved court-local rule/coverage metadata. `coveredWeeks` is the saved lifetime coverage, not a claim of that many remaining scheduled weeks. Counts use stored accessible mappings, not legacy 1–12 labels or a last-active-date guess, and include retained cancelled/past games. Page rows contain actual ISO start/end/local time, status/version/exception, accurate original ordinal/week/weekday/date, current player count including guests, capacity and current edit eligibility. Summary counts cover all retained accessible games even when the page filter is upcoming. `asOf` freezes the upcoming boundary across pages; edit eligibility and attendance are current. This is revision-bound schedule pagination, not an immutable snapshot of attendance or every privacy cleanup.

Compatibility boundary remains explicit: `compatibility.legacyManagementAvailable:false` and `labels:'original-lifetime-position'`. The old management route stays blocked for modern/adopted metadata-backed series; legacy game labels/storage remain unchanged. Unadopted legacy series require review for this endpoint. A real pre-0045 schema returns 409 without referencing missing tables; its original legacy management GET still works. **General detail/feed/schedule/map DTOs and old website/native label rendering are not fixed by this slice** and are the next acceptance gate.

**702/702 tests pass**, eight files, 9.45 seconds: 178 HTTP, 162 planner/contract/lifecycle, eight migration, 59 chat, 261 existing game/group and 34 auth checks. Same combined command as step 6C. Log: `/private/tmp/opencourts-recurring-read-regressions.log`. API and Functions typechecks passed (tool session 4330). Twenty-two additional HTTP cases cover reviewed-adoption/extension labels without modifying old columns; **546 API-created occurrences over 78 weeks, traversed once in 28 pages**; moved/cancelled history and counts; captured upcoming cutoff; malformed/tampered/expired/cross-filter/cross-anchor/cross-actor cursors; root change during reads; reschedule/weekday-stop/extension invalidation; revoked session/current-role checks; native co-owner management; inaccessible mixed-group and rejected-viewer rows/counts; guest counts/read-only state; real pre-0045 fallback; empty upcoming history; no-store and localhost/manager gates. No failed checks were excluded.

Local Miniflare/workerd D1 also traverses a **synthetic retained 546-row, 78-week history in 28 pages** with exact cancelled/scheduled counts and no duplicate IDs or audit writes, and rejects a cursor after a real reschedule. That runtime history was seeded for earlier lifetime-limit testing, not created via a one-batch API bypass. All preceding feature runtime checks pass; contexts/FKs remain clean and outbound requests zero. Ten expected synthetic NOT NULL errors are prior rollback injections. Log: `/private/tmp/opencourts-recurring-read-workerd.log`. Runtime bundle SHA-256: `e03d43703f3b30d05662cb63a3bc93af85dc3833110c32b3090659cbd91d4fd0`.

Owning branches/HEADs/paths remain as step 6A. API now has **19 uncommitted files**, previous 18 plus `functions/lib/game-schedule-read.ts`; migration retains the same two SQL/test files **unchanged in this slice**. Current migration hash remains `e512cd71067e1524fea7e8bffd13e8201c615d127ed99b2e53a14a383cfa7687`. Integration overlays all 19 API and both migration files, the same baseline game/group fixture overlays and its runtime script. No staging, commits, pushes, remote migration/deployment or native/website source changes occurred. Preserve all worktrees, canonical checkout/index and existing stashes.

| Current changed artifact | SHA-256 |
| --- | --- |
| functions/lib/game-schedule-http.ts | 5304ffaeb8ef7f60508ce53ff402ba5803da6a8d02c55a672308e678c779f5e8 |
| functions/lib/game-schedule-read.ts | b57e71332117a6bb86445071964a9f49cba2c90d5885766dc97f65b9955e1215 |
| tests/game-schedule-http.test.ts | d4805dfe901fd8954cec45edf62ce6dcc84f52d817193afe99d1441a258607b0 |
| tests/design/recurring-schedule-workerd.mjs | 4643be07b6200b08edea02642ca39c1f99eb8e0d4844f1a5ab9520620b06c3b7 |

Other hashes remain step 6D2/6D1/6C/6A/5 values. **Step 6 remains open.** Next general schedule/map/detail/feed read compatibility and lifetime labels, then reminders and hosted concurrency/fanout/performance/oversized-selection recovery. The aggregate scans retained lifetime history on each page; bounded row output is not proof of bounded scan cost or hosted latency. No hosted persistence, physical notification delivery, native UI or complete old-client acceptance is claimed. Capabilities stay disabled.

## Step 6D2 weekday/future rescheduling — December 4, 2026 (historical)

The existing localhost-only rescheduling preview/apply routes now accept `scope:'single'|'weekday'|'future'` and optional boolean `preserveExceptions` (default true). Bulk target selection uses immutable original ordinal >= anchor, with original weekday matching for weekday scope. The anchor must be upcoming/scheduled. Original identity remains intact even if actual date order crosses another game. Non-anchor individual exceptions are preserved unless explicitly included; the anchor always participates. Past, cancelled, preserved, unchanged and not-managed games have skip counts. No client target list, duration or zone is accepted.

**Existing-occurrence behavior, following legacy management semantics:** derive a local calendar-day shift from the anchor's actual date to its requested date, apply that shift to each selected game's actual local date, and use the requested clock time. This keeps the clock time across DST and preserves each game's elapsed duration. Every new target must satisfy strict future/inclusive 26 court-local week and unambiguous-local-time rules; one invalid target rejects the whole plan. With an already-moved anchor, the day shift is relative to its actual date, not its original weekday. Preview lists all actual/original/new dates so this is reviewable.

**Repeat defaults do not change.** Creation-captured time/weekdays/coverage/status remain intact for later extensions; preview explicitly reports `repeatPattern.unchanged:true`. Single moves retain exception=1. Explicit bulk moves establish the selected existing games' batch schedule and reset their individual exception flag to 0, including explicitly included exceptions. This lets later bulk moves include those games by default. Preserved individual exceptions remain untouched. Original weekday cancellation still uses mapping identity. Changing the saved repeat template is not part of this operation and has no UI yet.

Candidates are capped at **512**, reading a 513th to reject the entire selection. This is a confirmation/read bound, not lifetime or successful-target-count acceptance. All final starts must fit the rolling horizon and be distinct; a synthetic 546-game selection rejects without truncation. A normal 182-game series reschedules in 189 batch statements. Only a bounded candidate query, aggregate skip-count query and one JSON-backed final collision query are used, without per-target API/database reads. The aggregate can scan lifetime history; target authorization/result checks and fanout cost remain part of later performance acceptance.

The unapplied 0045 still creates eight tables and retains the one previously reviewed old player-delete trigger replacement. Management context gains `phase` (stage/apply). Bulk targets are immutable and validated against operation JSON, original scope, exception choice, game/root versions, duration, current actor/session/owner/group authority and future eligibility. All targets stage before any game moves. A guarded phase transition requires the complete target count, unique final starts and no collision with unaffected games. It updates selected games together, allowing a move into another target's vacated old slot. Context deletion verifies every target actually changed and final occupancy has no collision. Ignored target inserts or ignored game updates abort the whole transaction instead of silently committing a partial plan. Current single/cancel paths retain their behavior.

**680/680 tests pass**, eight files, 8.00 seconds: 156 HTTP, 162 planner/contract/lifecycle, eight migration, 59 chat, 261 existing game/group and 34 auth checks. Same combined command as step 6C. Log: `/private/tmp/opencourts-recurring-bulk-regressions.log`. API/Functions typechecks passed (tool session 19448). Twenty-six additional HTTP cases cover original weekday isolation, original ordering, preserved/included exceptions, unchanged repeat defaults, skipped states, valid vacated slots, final and racing collisions, duplicate targets' final starts, per-target horizon/DST, rollback during staging/after apply, lost/late retries, scope/exception confirmation binding, authority revocation/transfer, native actual-actor notices, 182-target apply, 546-candidate whole rejection, and silently ignored writes. Earlier tests rejecting weekday/future scopes were changed to reject unknown scopes/nonboolean exception flags because those scopes are now supported. One synthetic past fixture initially remained in the future; its date was corrected. No failing acceptance checks were excluded.

Local Miniflare/workerd D1 passes real future rescheduling of three games into vacated slots, original-weekday rescheduling of two games and a full **182-game** bulk move after organizer transfer, including failures during staging and after completed mutations, retry/replay and context/FK cleanup. All preceding feature runtime checks still pass. Ten synthetic NOT NULL errors are expected rollback injections; outbound requests: zero. Log: `/private/tmp/opencourts-recurring-bulk-workerd.log`. Runtime bundle SHA-256: `25dbc440fc897c1473c888c2b282b400b7c899e7601cb8a73204bd3180bf40fb`.

All owning branches/HEADs/paths remain as in step 6A. API retains **18 uncommitted source/test files**; migration retains two SQL/test files. Integration overlays all 18 API and both migration files, the same two baseline game/group fixtures and its runtime script. No staging, commits, pushes, remote migration/deployment or website/native source changes occurred. Preserve canonical checkout/index/stashes and every worktree.

| Current changed artifact | SHA-256 |
| --- | --- |
| functions/lib/game-schedule-reschedule.ts | 38ccda77106937d1676275d0e468f847d574da09b9e50a599b30242f348ccc3d |
| tests/game-schedule-http.test.ts | a1d2d3b49ce1e61e7d7c991ffeadac1a543f58df2b2a8ff1534f3cc7641ec0f2 |
| functions/db/migrations/0045_recurring_schedule_metadata.sql | e512cd71067e1524fea7e8bffd13e8201c615d127ed99b2e53a14a383cfa7687 |
| tests/design/recurring-schedule-workerd.mjs | 049afb86a19786ac18e1c27a206f75f173ea30cf586a35e5bc6e94d072322799 |

Other current hashes remain step 6D1/6C/6A/5 values. **Step 6 remains open.** Next lifetime-series summaries/pagination and old-client compatibility, then reminder/notification timing and hosted concurrency/fanout/performance/oversized-selection recovery. Capabilities remain disabled. These local backend results do not establish hosted persistence, actual notification delivery, arbitrary lifetime fanout or website/native UI acceptance.

## Step 6D1 single-game rescheduling — December 4, 2026 (historical)

**Only single-game rescheduling is implemented in this slice. Step 6 and the bulk rescheduling gate remain open.** Local POST routes `/:gameId/series/reschedule/preview` and `/apply` accept `{scope:'single',startLocal,expectedVersion,requestId}`; apply requires the reviewed `planHash`. Start is a court-local minute timestamp. No client duration, zone, target list or bulk scope is accepted. The saved game's zone and elapsed duration are retained. Preview shows old/new epoch-millisecond starts/ends, original identity, game version and an explicitly unchanged repeat pattern. A successful move marks the game as an exception, advances root/game revisions, retains IDs/attendance/chat and leaves extension defaults unchanged.

All new starts must be strictly future and within the inclusive rolling 26 court-local week cutoff. DST gaps and overlaps reject with structured errors. No-op, passed/cancelled targets and duplicate scheduled starts in the same series reject. A closed repeat pattern stays closed if an earlier surviving game is moved. Legacy series require reviewed adoption. Late retry can reconcile a committed operation after its target time has passed, but current session/read/management authority is still required. Cross-input request-ID/hash reuse conflicts.

The unapplied draft 0045 now adds an eighth table, `game_schedule_reschedule_targets`, guarded by current management context, root/target revision, original anchor, live actor/session/group authority, future eligibility, exact operation result times, preserved duration and no collision. Its trigger changes only the existing game's time/version/exception marker. Existing actual-actor schedule notifications/chat expiry triggers execute in the same seven-statement notification batch; both contexts are cleaned. Ten reschedules per actor/minute are allowed; an eleventh fails atomically. Old mutation paths remain blocked.

Extension integration: an individual move may occupy a date not yet materialized by an extension. Preview now checks all proposed extension starts in one JSON-backed query; a new metadata-series INSERT collision guard also protects apply against a collision introduced after validation. An index on `(series_id,status,starts_at)` supports these checks. The guard does not convert/delete old duplicates or prevent another independent series using the same court/time. Oversized/fanout and hosted latency acceptance remain pending.

**654/654 tests pass**, eight files, 6.10 seconds: 130 HTTP, 162 planner/contract/lifecycle, eight migration, 59 chat, 261 existing game/group and 34 auth checks. Same combined command as step 6C. Log: `/private/tmp/opencourts-recurring-reschedule-regressions.log`. API and Functions typechecks passed (tool session 15258). Thirty additional HTTP cases cover identity/attendance/history retention, original-weekday cancellation after moving, unchanged extension defaults, strict inputs/unsupported bulk scopes, 26-week boundary versus legacy 180-day behavior, DST gap/overlap and elapsed duration, cancelled/past/no-op targets, closed-pattern preservation, collisions (including apply races), rollback, current permissions/CSRF/session, stale revisions, late/lost-response replay, mixed-case read-only preview, native actor attribution, cancellation/transfer races, rate limits and moved-exception/extension collisions.

Initial focused failures were fixture issues: `existing()` defaults to Tuesday/Wednesday, and a DST test initially chose another game's occupied start. Fixtures now state the intended Monday/Tuesday days and use an unoccupied DST target. The migration helper now gives synthetic games distinct starts; its former identical timestamps correctly hit the new collision guard before its identity assertions. No failing checks were excluded. Historical exception fixtures still temporarily remove/restore the old-write guard only for setup; rescheduling acceptance itself uses the intact new route and guards.

Local Miniflare/workerd D1 passes the real reschedule preview/apply endpoint, a failure injected after its completed mutation, retry/replay, preserved original Monday identity after moving to Friday, and an extension conflict after moving into its proposed dates. All prior creation/extension/adoption/cancellation/archive/transfer/deletion checks still pass. Eight synthetic NOT NULL errors are expected rollback injections. Outbound requests are zero; contexts/FK checks pass. Log: `/private/tmp/opencourts-recurring-reschedule-workerd.log`. Runtime bundle SHA-256: `80a79e37315146ff7d93fdf9cc2478a3317bfb9ae4ebb58bd663cd8226e4c979`.

Owning branches/HEADs/paths remain the same as step 6A. API now has **18 uncommitted files** (prior 17 plus `functions/lib/game-schedule-reschedule.ts`); migration retains two SQL/test files. Integration overlays all 18 API files and both migration files, with the same baseline game/group fixture overlays and runtime script. No staging, commits, pushes, remote migration/deployment or native/website source changes occurred. Preserve all worktrees/indexes/stashes and the canonical checkout.

| Current changed artifact | SHA-256 |
| --- | --- |
| functions/lib/game-schedule-http.ts | bbcd33e79fabd2c3328dbffc7ccb1573d04312a0b66302ab325d89064cfdeb63 |
| functions/lib/game-schedule-reschedule.ts | 0c8d76e7be5b48988c2367728cb53a637ba06ea0753834f053005c98bed87bc0 |
| tests/game-schedule-http.test.ts | 8addf2d8ac515720bb4fbfc4992ea3d89460befe6a1b242c3250d96734f89dde |
| functions/db/migrations/0045_recurring_schedule_metadata.sql | d44bb6e98397dcdc1356992b75d14a33b62be1c55c323da2cd60a4cde727b02b |
| tests/recurring-schedule-migration.test.ts | 5eeca2c55042f7bac9e0f39b6e1aca914af64bb7216cfa7f07a4e72082108455 |
| tests/design/recurring-schedule-workerd.mjs | 9f6eacf142ab677df2d3da6d70f22785472bf3c5ef13d01e0916342e0007e956 |

Other current source hashes remain step 6C/6A/5 values. Next-agent priorities: bulk weekday/future rescheduling with exception/default semantics documented before implementation; lifetime summaries/pagination and old-client compatibility; reminder behavior; then hosted concurrency/fanout/performance and oversized-selection UX. One-game local success is not bulk rescheduling, hosted persistence acceptance, notification delivery or client UI acceptance. Do not enable the feature yet.

## Step 6C organizer lifecycle checkpoint — December 4, 2026 (historical)

Organizer removal, demotion to member and leaving now transfer a modern/adopted group series to the primary group owner atomically. The saved root and **all** its linked games transfer together, including past, moved and cancelled games. This deliberate difference from legacy future-only transfer keeps ownership consistent and prevents account-deletion cascades from destroying group history. The revision and each affected game version advance; dates, statuses, exceptions, labels, IDs and original occurrence mappings stay intact. A closed series remains closed. Switching between active Organizer/Co-owner roles does not transfer ownership.

Internal per-game request keys are rekeyed as `schedule-transfer:<series-id>:<game-id>` to avoid the `(organizer_id,request_id)` unique constraint when two organizers used the same original submission UUID. Public identities and operation request IDs remain stable. The legacy membership AFTER trigger still handles non-metadata games and removes departing attendees/requests. Group leave now uses actual-actor notification context; a voluntary departure is not misattributed to the primary owner.

Account deletion first transfers non-owned group series, then retains the existing account privacy cascades: departing attendance/authored unheld chat content and actor-owned operation records disappear. Transfer operations use the surviving group owner as actor when deletion has no notification context, so those transfer records survive. Public/standalone owned games still cascade. A primary owner must archive active groups before deletion. Deleting an archived group removes its modern games/roots/mappings rather than leaving invisible template-only roots. Held moderation evidence continues through existing cleanup rules; this slice does not change retention policy.

The unapplied 0045 now creates **seven tables**. `game_schedule_transfer_context` validates the saved group/root and an active primary owner with active membership, applies transfer/audit/game changes synchronously and removes itself. Root ownership changes and unversioned game-owner edits are blocked outside that context. **One existing schema object is intentionally replaced:** `transfer_group_games_before_player_delete`. Its combined trigger performs modern transfer then preserves the original legacy future-game transfer; this avoids relying on ordering between separate BEFORE DELETE triggers. No previously applied migration was edited. The migration preservation test now explicitly checks this one changed trigger while retaining all other old schema/data and exact backup restoration.

The account DELETE endpoint now rechecks current session, active account, recent authentication and absence of active owned groups in both statements of its atomic deletion batch. A zero-row player deletion returns 409; revoked-session/new-ownership races do not silently delete archived groups or claim success. Apple token revocation still runs before database deletion as before; external provider revocation cannot be rolled back with SQLite. Tests mock provider traffic; no live provider revocation, physical device acceptance or Apple-side failure recovery is claimed.

**624/624 tests pass**, eight files, 5.37 seconds: 100 HTTP, 162 planner/contract/lifecycle, eight migration, 59 chat, 261 existing game/group and 34 authentication checks. Command:

```sh
npm test -- tests/game-schedule-http.test.ts tests/game-schedule.test.ts tests/game-schedule-lifecycle.test.ts tests/recurring-schedule-migration.test.ts tests/game-chat.test.ts tests/games.test.ts tests/groups.test.ts tests/auth.test.ts --reporter=dot
```

Log: `/private/tmp/opencourts-recurring-owner-regressions.log`. API and Functions typechecks both passed (tool session 35024). Focused lifecycle assertions cover all three departure paths, adopted legacy labels, shared reads/mutes/messages, remaining attendance, cancelled/moved/past history, native bearer deletion, inactive owner rejection, injected failures, session/ownership races, both extension ordering outcomes, forged context/unversioned owner rejection and colliding submission IDs. Old auth fixture loaded only migrations 0002/0009 and failed 13 current-schema tests; it now applies the complete migration chain and no longer reapplies media DDL inside a single test. All 34 auth checks now pass, including mocked Apple revocation, recent-login enforcement and media cleanup. An invalid `suspended` test fixture was corrected to the schema's `disabled` status. Initial failures are resolved, not excluded.

Local Miniflare/workerd D1 also passes the real HTTP removal and account DELETE routes, each transferring **182 games**, with failure injection after the parent mutation and successful retries. Prior creation/extension/adoption/cancellation/archive checks still pass. All management/notification/archive/transfer contexts are empty and FK checks pass; outbound requests: zero. Seven synthetic NOT NULL failures are expected rollback injections. Log: `/private/tmp/opencourts-recurring-owner-workerd.log`. Runtime bundle SHA-256: `6a4209804d5cda5d96d41957b629752081a4e827db1ca76a3d0d3067682fe039`. The final migration comment clarification changes no executable SQL after that run.

Owning branches/HEADs/paths remain as recorded in step 6A. API now has **17 uncommitted source/test files**: previous 15 plus modified `functions/lib/auth.ts` and `tests/auth.test.ts`. Migration has its two SQL/test files. Integration overlays all 17 API files, both migration files, the same two baseline fixture files and its runtime script. No staging, commits, pushes, remote migration/deployment, native source or website source change. Canonical branch/HEAD/index and user work remain untouched.

| Current changed artifact | SHA-256 |
| --- | --- |
| functions/lib/auth.ts | febbf69a91da50df76595f899387b8121213769fd92ae3c0841624f3550219f7 |
| functions/lib/groups.ts | e8ddf7e2eec919b6f829c194bfb251e2df4a4be6ab9c4aec4bd5f2e0b30c2286 |
| tests/auth.test.ts | be9d8d403353936af543d5585c2be90a8e375a95d27f2a15d8ae22e940f37109 |
| tests/game-schedule-http.test.ts | e423542179228de544e6f7ffd3e08f1d6f18b8e3661e45f1900a19f1b93648c2 |
| functions/db/migrations/0045_recurring_schedule_metadata.sql | 9b83fd0f8f5be2645be94231bf2aaa62b10a07e73a606c3e3cfe5f811071d9d3 |
| tests/recurring-schedule-migration.test.ts | c5af31a13740549f3417831c4dfb7bede4e0c29d628b0f70e88b9264417e3fbf |
| tests/design/recurring-schedule-workerd.mjs | aced61a424825de3581571f729a9a2238474d67eea20b58555233cf48c946ea3 |

All other source hashes remain step 6A/5 values. **Step 6 stays open and capabilities remain disabled.** Next implement rescheduling, then lifetime summaries/old-client fallback/pagination, reminder behavior and hosted concurrency/performance/oversized-confirmation recovery. Transfer/archive fanout is not bounded by the user's 512-game cancellation confirmation cap. Local 182-game lifecycle checks are not arbitrary lifetime or hosted performance acceptance. Later reads must expose lifetime labels from mappings, not the retained legacy week columns. Existing exception-seeding and authority-only archive fixture limitations still apply.

## Step 6B group archival checkpoint — December 4, 2026 (historical)

Group archival now closes every metadata-backed group series, consumes a root revision and records a `group_archive` audit operation before cancelling its actual future scheduled games. It also closes roots with no upcoming games, preventing later extension. Existing IDs, original identities, legacy labels, attendance and shared chat IDs remain intact. The original `group_archive_games` AFTER trigger remains unchanged and handles standalone/unadopted games. This is group lifecycle cleanup, not the user cancellation preview/512-target flow.

The unapplied draft 0045 adds a sixth table, `game_schedule_archive_context`, and a BEFORE group-archive trigger. The context guard binds group/template, closed root revision, operation and next group version; game-write protection admits only matching in-trigger cancellations. Context is removed before the group update completes. Old schema objects/data remain unchanged during migration. No applied migration was edited. Audit request/hash fields use explicit system event identifiers rather than user confirmation hashes.

The existing group HTTP route already rechecks owner/session in its UPDATE and uses actual-actor notification context. It now returns 409 when that UPDATE affects zero rows rather than claiming success after authority changes. This API change is compatible with databases lacking 0045. The trigger does not add an archive UI or alter the archive permission: only the primary owner can archive.

**570/570 tests pass**, seven files, 5.50 seconds: 80 HTTP, 162 planner/contract/lifecycle, eight migration, 59 chat and 261 existing game/group checks. Same combined command as step 6A. Log: `/private/tmp/opencourts-recurring-archive-regressions.log`. Both API and Functions typechecks pass. Nine additional cases cover mixed modern/adopted/legacy/standalone archival (189 games), history retention, past-only series closure, native-owner attribution for another organizer, co-owner denial, unrelated-series isolation, forged/replayed context rejection, session/owner races, rollback and both extension ordering outcomes.

The local Miniflare/workerd D1 script also passes: the real group HTTP endpoint archives 182 games, closes the root, writes exactly one archive operation, rejects repeat archival and cleans context. A failure injected after the archive trigger completes rolls back group/root/games/audit together; retry succeeds. All prior runtime creation/extension/adoption/cancellation checks still pass; outbound requests remain zero. Log: `/private/tmp/opencourts-recurring-archive-workerd.log`. Five synthetic NOT NULL errors are expected rollback injections. Runtime bundle SHA-256: `c41867d64e09a7d9f6e49c426e3a73b2b34c5483b0fb11cbc7587c0d9a0bd5cc`.

All owning branches/HEADs/paths remain as recorded in step 6A. API now contains **15 uncommitted files** (previous 14 plus modified `functions/lib/groups.ts`); migration still has only its two untracked SQL/test files. Integration overlays all 15 API and both migration files plus the same baseline fixtures/runtime script. No staging, commits, pushes, deployment, remote migration or native/website source changes occurred.

| Current changed artifact | SHA-256 |
| --- | --- |
| functions/lib/groups.ts | ed04858809e5861d889846f1591343c3ef286a2678abe3bdbe2ac9561fcff6fe |
| tests/game-schedule-http.test.ts | 4eee38cff55f51c4f1c57c175dc9810c0ce7e06f7895cec97f365312441e9071 |
| functions/db/migrations/0045_recurring_schedule_metadata.sql | 9a033c60c511d6ea09d846bbfb3e081e3875f893998282ace3634e6660eb7f01 |
| tests/design/recurring-schedule-workerd.mjs | 052ae52f8237983142710e70425d0a2f6b2c8cea151340a6590009a30e21ee0c |

Other source hashes remain the step 6A/5 values. Authority-only archive race fixtures now temporarily remove/restore both archive triggers, deliberately isolating revocation; the real archival tests above use both triggers intact. Exception seeding limitations remain unchanged.

**Step 6 stays open and capabilities stay disabled.** Next implement organizer-loss transfer (`group_game_membership_loss`) and account deletion (`transfer_group_games_before_player_delete`) with root ownership/revision/audit and historical-data rules. Those paths remain blocked for metadata-backed future games; a dedicated limitation assertion still verifies rollback. Root organizer immutability/FKs require deliberate handling. Do not whitelist old writes. Rescheduling, lifetime reads/old-client summaries, reminder behavior, hosted concurrency, archive fanout/latency and oversized-cancellation recovery UX remain acceptance gates. Local archival of 182 games is not hosted performance acceptance or proof of arbitrary lifetime fanout.

## Step 6A cancellation checkpoint — December 4, 2026 (historical)

Local cancellation now supports one game, an original weekday from the selected occurrence onward, and all future occurrences. Stopping the last weekday closes extension. Moved games retain their original weekday identity. IDs, attendance and chat remain intact. Previews expose affected games, skipped counts and pattern changes; apply requires the reviewed hash and revision. Current authority is checked again on replay. Mixed-case preview routes remain read-only, and non-string scopes reject.

One notification batch atomically checks the root revision, records the operation, authorizes each immutable cancellation target and changes games. Session/revision/scope guards reject unauthorized or stale writes. Transient management context is removed before commit. Existing legacy mutation routes remain blocked for metadata-backed rows.

Confirmation is limited to **512 affected games**; reading a 513th rejects the entire operation. This is not a lifetime limit. The aggregate skip query can scan lifetime history; scan cost, oversized-confirmation UX and latency remain acceptance gates. A 182-game cancellation uses 188 batch statements; 512 uses 518.

**Known release blocker:** old triggers `group_archive_games`, `group_game_membership_loss` and `transfer_group_games_before_player_delete` cannot mutate metadata-backed games under the new guard. Root organizer immutability/foreign keys also require a deliberate transfer protocol. Tests prove rejection without partial change, not working archival/transfer/account cleanup. Do not remove or bypass the guard to claim these workflows pass.

Owning worktrees remain:

| Boundary | Branch | HEAD | Worktree |
| --- | --- | --- | --- |
| API | feature/recurring-schedule-api-20261204 | 38c0eefe1c23d3c746a77575fb2c124e32d6db13 | /private/tmp/opencourts-recurring-schedule-api-20261204 |
| Migration | feature/recurring-schedule-migration-20261204 | 38c0eefe1c23d3c746a77575fb2c124e32d6db13 | /private/tmp/opencourts-recurring-schedule-migration-20261204 |
| Integration, never deploy | test/recurring-schedule-write-integration-20261204 | 38c0eefe1c23d3c746a77575fb2c124e32d6db13 | /private/tmp/opencourts-recurring-schedule-write-integration-20261204 |
| Documentation | docs/recurring-schedule-worklist-20261204 | e7ee5ae10aefc00e2ece915bdeb0a31104dee4bf | /private/tmp/opencourts-recurring-schedule-worklist-20261204 |

API now has **14 uncommitted files**: the previous 13 plus `functions/lib/game-schedule-cancellation.ts`. Migration retains its two untracked files. Integration overlays all 14 API files and both migration files, the two baseline game/group fixture files and its runtime script. None are staged. No native or website source changed in this slice.

| Current changed artifact | SHA-256 |
| --- | --- |
| functions/lib/game-schedule-http.ts | 2c4a06b8c8baf2188ec48c23a11ccb58f316b92bc6cea8e44bd8b2b24b18b049 |
| functions/lib/game-schedule-cancellation.ts | 7984de17ce35835fc3ba212af4efd23976ccbcb4a3b4939819105c3de7294140 |
| tests/game-schedule-http.test.ts | 0ea8de803d5e4969228495c65dd91b9cfe81754ad7e029e2f7ed39a37dbe2fca |
| functions/db/migrations/0045_recurring_schedule_metadata.sql | 60063f9f142cb0b5da8a0d44f8fb15fee4f86767e75495ad9055597deb262f43 |
| tests/recurring-schedule-migration.test.ts | 46e372ed8dbcd916a3d5d12ff07a412f3a1bb156199b0ae29509c94b190116cd |
| tests/design/recurring-schedule-workerd.mjs | 5a9cb6c35e04bed4d810494c59cb3ea68c609287845de66c7410a116950f8ae7 |

Other source hashes remain those recorded in step 5. The unapplied draft 0045 now creates five tables, including transient management context and cancellation targets; no remote schema changed.

Validation from the integration worktree:

- **561/561 tests**, seven files, 4.83 seconds: 71 HTTP, 162 planner/contract/lifecycle, eight migration, 59 chat and 261 existing game/group checks. Command: `npm test -- tests/game-schedule-http.test.ts tests/game-schedule.test.ts tests/game-schedule-lifecycle.test.ts tests/recurring-schedule-migration.test.ts tests/game-chat.test.ts tests/games.test.ts tests/groups.test.ts --reporter=dot`. Log: `/private/tmp/opencourts-recurring-cancellation-integration-checks.log`.
- `npm run typecheck:api` and `npx tsc -p functions/tsconfig.json` pass. Log: `/private/tmp/opencourts-recurring-cancellation-typechecks.log`.
- `node tests/design/recurring-schedule-workerd.mjs` passes against local Miniflare/workerd D1: creation 182, extension 91, lifetime 273, adoption at four/twelve weeks, weekday cancellation 24, stopped-day extension exclusion, 182/512 target cancellations, oversized rejection, atomic rollback, retries and clean contexts. Outbound requests: zero. Log: `/private/tmp/opencourts-recurring-cancellation-workerd-checks.log`. Runtime bundle SHA-256: `63d1961f289a0afa5a2772370ddf677f04fdaa6e12aa0e9c19c3f5a64d122032`.
- Coverage includes cancellation/extension race orderings, session/role revocation, moved exceptions, late/lost-response replay, actual actor notifications, recipient deduplication and rate limits. Four expected synthetic NOT NULL runtime failures exercise rollback.

Fixture limitations: exception seeding temporarily drops/restores the new guard because rescheduling is not implemented. Archived-authority fixtures temporarily drop/restore the old archival trigger; they do not demonstrate functioning group archival. The runtime's 546-row historical fixture is synthetic database setup, not a creation API bypass. Native decoder evidence remains the earlier four-response probe; no native UI/device acceptance is claimed. Legacy labels still describe the original batch; accurate lifetime summaries and old-client fallback remain pending.

## Step 5 completion — December 4, 2026 (historical)

Local API gate complete; capabilities remain disabled. No request/deployment
origin except explicitly enabled localhost can reach the new write flows.
Reviewed adoption adds only metadata/mappings/audit. Existing IDs, legacy labels,
attendance, invitations, exceptions/cancellation and shared chat/read/mute data
are preserved. Original identities come from consistent saved weekly positions
or an explicitly reviewed original first date/time, marked `reviewer-supplied`.
Ambiguous inputs require review; incomplete, ended and expired sources reject
adoption. Standalone promotion returns an explicit unavailable state and leaves
its conversation intact. Actual review/unavailable client UI remains steps 7–8.

API branch/worktree/HEAD remain as in the earlier checkpoint below. Current paths:
four modified files `functions/lib/{games,game-series,game-participation,game-time}.ts`;
nine untracked files `functions/lib/{game-schedule,game-schedule-contract,game-schedule-lifecycle,game-schedule-http,game-schedule-adoption,game-schedule-storage}.ts`
and the three schedule test files. No files staged, no commits/pushes. The owning
migration branch still has only its two untracked SQL/test files. Integration
worktree remains test-only at 38c0eef: **all 13 API files and both migration files
byte-match their owning worktrees**, plus the same two baseline fixture overlays
and updated runtime script. All older worktrees/stashes/indexes are preserved.

| Current changed source | SHA-256 |
| --- | --- |
| functions/lib/games.ts | f618a51d01440e3f516acb2fb30d5bfdeff8a133c8e46ebf3c71115e273b8a73 |
| functions/lib/game-schedule-http.ts | 7d2003b3aead7ae16573fb32e5adbe8242a8ff684b5ea64a1e7d163f6768c4ef |
| functions/lib/game-schedule-adoption.ts | dda7f332cabe1de7a60fdc5a569fb0aba6e094181b76074943c59800b1246795 |
| functions/lib/game-schedule-storage.ts | 4817434f4e0d79c45a3172da5dcfae2eb455678a3965a7af47c9cc2d33f430c5 |
| functions/lib/game-series.ts | 430815df2cf25c60071cbf6deede280943ca1f104aed345a9151d41756de7d95 |
| functions/lib/game-participation.ts | 04db41d90757714571796b48ba986fc346f21bed142d2eb26e12c592228c03e9 |
| tests/game-schedule-http.test.ts | 2ac8ea1db6ba7c30e1a4b20e3f9d8ab01b2e288d935a804839a2d0ebd981ca93 |
| functions/db/migrations/0045_recurring_schedule_metadata.sql (migration branch) | c5d543f9af6553a03cae6bca548eb08b47f5cb03d4d59c18ee16673567410209 |
| tests/recurring-schedule-migration.test.ts (migration branch) | 01c103762bb54ee9f89493d393b38bcba52f49c5f520e0ebf565e0f57e46a285 |
| tests/design/recurring-schedule-workerd.mjs (integration only) | 179a8275fe71c6579fd635ddebfa548b00d4874f3386095e7ba8752e500d342a |

The original six pure helper/test hashes and baseline overlay hashes below remain
unchanged. 0045 is **unapplied**: its earlier checksum is historical and must not
be used for a future migration review. The new trigger rejects starts/end/status/
version changes to adopted legacy-labelled rows, even for a request authorized
before adoption. Current handlers also recognize adopted metadata despite retained
legacy week labels. New-format and adopted-series legacy edit/cancel/read routes
return 409. Step 6 must replace the temporary freeze with its guarded protocol,
including atomic game + pattern + operation + notification writes, not remove it.

Validation in the integration worktree (same full command as previous checkpoint):

- **538/538 passed**, 7 files, 4.45 seconds: 48 HTTP, 162 planner, 8 migration,
  59 chat, 261 existing game/group checks. Evidence
  `/private/tmp/opencourts-recurring-adoption-integration-checks.log`.
- Existing API and all Functions typechecks exit 0, log
  `/private/tmp/opencourts-recurring-adoption-typechecks.log`. Path-scoped diff
  review and `git diff --check` pass. No native/product website files changed.
- `node tests/design/recurring-schedule-workerd.mjs` passes at compatibility date
  2026-10-09. Checks 182-date creation, 91-date extension to 273 lifetime dates,
  complete rollback/replays, 4- and 12-week adoption including long notes, source
  row preservation, stale legacy write rejection and FKs. Zero external requests.
  Log `/private/tmp/opencourts-recurring-adoption-workerd-checks.log`; expected
  synthetic NOT NULL errors are deliberate injected failures. Bundle hash
  `49ca809c20b6d79c0846b5a4305c119e40878d1555e57f020a2d291148dec9ee`.
- Xcode RunCodeSnippet in `ios-app/ios-app/CommunityAPI.swift` successfully decoded
  four actual local response fixtures using existing `CommunityGameDetail`:
  modern, legacy, standalone and adopted. Optional series labels, capacity,
  parseable dates and date formatting pass. Native source SHA-256
  `832ea14c72c2a808b4792522d6b50e2f0e7b3111f05c6de696106a2cff48d3ea`.
  This is decoder compatibility, not feature UI, transport, accessibility or
  physical-device acceptance. Reproduction artifacts:
  `/private/tmp/opencourts-recurring-native-decoding-snippet-20261204.swift`,
  `...native-decoding-result-20261204.txt`, and archived decoded payload
  `...native-decoded-fixtures-20261204.json` (same opencourts-recurring prefix).
  Their SHA-256 hashes respectively are
  `e0fa41e94fe51f4210cf19cf6a2bb7f00604e7e3816f275ba79a91a97b82ced0`,
  `2e49f264cb60e009432070f2382bebe6eb29c08bcad549adfe6b71ad7daa33ed`,
  `bd7caf5169e65d204596f63b552a6ee36f7a21e6f3cf6b77678ebea1402e46cb`.
  The runtime script's separate response fixture file is regenerated each run;
  the archived decoded payload above preserves the exact four inputs that passed.

Added behavior checks cover modern per-date approval/invitations/guests/capacity,
group waitlist reservations and acceptance, native bearer/CSRF isolation, existing
website DTO/date handling, legacy-after-182 creation, and adoption authorization/
snapshot concurrency/rollback/replay/ambiguous review/history preservation.
Existing legacy rate behavior is retained, except modern child rows no longer
count as separate submissions for the old client; this regression was fixed and
tested in Node and local D1. Existing moderation suites still pass; new creation
does not introduce an external moderation call.

Resolved issues this checkpoint: initial adoption typecheck needed a declared
never-returning review function for strict null narrowing. Desktop SQLite passed
adoption but D1 rejected its long AND chain with expression-depth >100. Balanced
snapshot predicates fixed the actual runtime failure; both complete suites and
4-/12-week D1 scenarios pass afterward. Do not replace the complete-row snapshot
comparison with a weaker version-only check to work around that limit.

**Next: step 6, locally only.** Define/implement one revision-aware management
protocol for single/weekday/future cancel and edits; consume root revision,
preserve original identity/IDs/history, serialize against extension and replay,
close patterns when appropriate, and create deduplicated notifications atomically.
Replace the adopted-legacy database freeze with that protocol and test requests
authorized before adoption. Add bounded/paginated lifetime reads with accurate
metadata: stored legacy labels describe the original batch and are intentionally
unchanged; after extension the API/UI must not present them as current lifetime
totals. Modern read summaries and old-client fallback still need that step.
Do not enable capabilities, touch actual client screens, publish, or apply remote
migrations while these gates remain open. Hosted limits/concurrency/latency,
notification delivery, complete web/native flows and device acceptance remain later.

Canonical recheck after Xcode probe: same branch/HEAD as below, no staged,
unstaged or untracked paths. No remote migration/deploy/push or native changes.

## Step 5 initial local write checkpoint — December 4, 2026 (historical)

API product worktree/branch remain
`/private/tmp/opencourts-recurring-schedule-api-20261204` /
`feature/recurring-schedule-api-20261204`, HEAD
`38c0eefe1c23d3c746a77575fb2c124e32d6db13`. No staged files or commits/pushes.
Four modified files: `functions/lib/{games,game-series,game-participation,game-time}.ts`.
Seven untracked files: `functions/lib/{game-schedule,game-schedule-contract,game-schedule-lifecycle,game-schedule-http}.ts`
and `tests/{game-schedule,game-schedule-lifecycle,game-schedule-http}.test.ts`.
Migration source/tests remain exclusively owned by the separate migration branch.

| New/changed source at this checkpoint | SHA-256 |
| --- | --- |
| functions/lib/games.ts | bb29f0ec209baaf6b84d5902afa4d230c3e70f82c4842bc9c732612b01aca814 |
| functions/lib/game-series.ts | 66f72a5fca8c02ca6ae4b4ae1a21f83a321977bcfdb852aeffab0fc91eaad534 |
| functions/lib/game-participation.ts | 28c9525ad1e679f9c5c634dbf6b0f4072eff5e52d24b87067554c5022d6f2dad |
| functions/lib/game-schedule-http.ts | 453aee6e166b358b94be8f8df71aed2c7201683493f3cbc7bee142a8e26161d4 |
| tests/game-schedule-http.test.ts | 6925130f5b390d2cd5e3056ebdc5570d61e7bc9531fc806ae5def61caa3bbaf0 |

The six step 3 source/test hashes recorded in its latest revised checkpoint are
unchanged. Common game-field validation is extracted within games.ts and shared
with modern preview/create and saved-template extension validation. Legacy creation
retains its original path/hash/date limits (validation error order can differ
when multiple inputs are invalid). No frontend/native file is changed by the API.

Implemented locally: authenticated/private/no-store disabled capabilities;
full-input preview/hash/pagination; exact confirmed atomic creation of all dates,
host rows and original mappings; saved-coverage/template/pattern extension with
root CAS, operation ledger, continued ordinals and replay reconciliation.
Capture cutoff separately from plan identity. Operation replay happens before
rejecting passed dates/advanced revisions and rechecks current access/session.
Changed-body/hash reuse conflicts. Current group coowners can extend while new
games retain the original organizer. One-date repeating requests remain standalone,
including unlisted privacy and late retry. There is no automatic legacy adoption.

Write/preview adapters require `RECURRING_SCHEDULE_LOCAL_TEST=true` AND both
request/configured hostnames local; no environment config enables it. Capabilities
are still false, even in tests. Legacy series management and individual edit/cancel
reject new-format NULL-week series with 409, regardless of the local switch. This
prevents timestamp-based legacy writes from bypassing metadata revisions until
step 6 replaces them. Attendance and chat continue through existing paths.

Disposable integration worktree (preserve until recorded work is committed):
`/private/tmp/opencourts-recurring-schedule-write-integration-20261204`, branch
`test/recurring-schedule-write-integration-20261204`, HEAD also the exact 38c0eef
above. This is **not deployable**. It overlays eight exact API modules listed
above, all three API schedule test files, migration 0045 + its test, plus baseline
`tests/games.test.ts` / `tests/groups.test.ts` from the recorded compatibility
worktree at `9bb1e199f3722c39ef6b5cbeb586bc55e3ef595f`. Those fixture hashes are
`6a88abd3b0bab1cd0576c69d04b350b64649c63d96a3319c7661aa019f4fbee1`
and `bd08dfad5b616d94c5cc5769f58e397c67e0934dc978e4f204441f42e0fa86e1`
respectively. No runtime from that baseline branch is substituted. Ignored
node_modules links to canonical dependencies. All product and older test worktrees
remain intact; canonical branch/HEAD/index/checkout are unchanged and clean.

Validation from integration worktree:

```sh
npm test -- tests/game-schedule-http.test.ts tests/game-schedule.test.ts tests/game-schedule-lifecycle.test.ts tests/recurring-schedule-migration.test.ts tests/game-chat.test.ts tests/games.test.ts tests/groups.test.ts --reporter=dot
node tests/design/recurring-schedule-workerd.mjs
```

- **519/519 passed**, 7 files, 4.49 seconds: 30 new HTTP checks, 162 planners,
  7 migration, 59 chat and 261 existing game/group regressions. Log:
  `/private/tmp/opencourts-recurring-write-integration-checks.log`.
- API and Functions typechecks both exit 0 from API product worktree; log:
  `/private/tmp/opencourts-recurring-write-typechecks.log`. Path-scoped diff
  review and `git diff --check` pass; nothing staged.
- Local workerd handler bundle at the actual API compatibility date **2026-10-09**
  creates 182 games/host rows, injects a late batch failure with full rollback,
  retries/replays, advances synthetic time and extends by 91 to 273 lifetime
  occurrences, tests extension rollback/replay and checks FKs. **Zero external
  requests**. Log: `/private/tmp/opencourts-recurring-workerd-checks.log`.
  Bundle SHA-256 `e0b022c20a912cce24d2c31a42378ebf6f41a0b1094df3de62ca347b235f1f74`.
  This is a test adapter around the exact candidate handleGames, with synthetic
  clock/failure hooks, not a release bundle or full native/Worker-adapter acceptance.
- Test-only runtime script is untracked in integration branch at
  `tests/design/recurring-schedule-workerd.mjs`, SHA-256
  `efc2aadb664809ae007331038370a1314ab7ac55dc977a663bf8b51cad52e7de`.
  It uses installed Miniflare 5 beta's `convertV4MiniflareOptions`, ephemeral local
  D1 and an outbound deny handler. No installation, remote config or data changed.

Resolved failures: oversized-body test initially hung because Request.clone tees
an unread stream and boundedText awaited cancellation; adapter now consumes the
bounded stream once and passes parsed legacy bodies internally. Shared-writer
extraction initially failed typechecking due to a misplaced loop boundary; fixed
and both typechecks/tests passed afterward. Local runtime initially rejected old
Miniflare option syntax, then a too-new compatibility date; use the installed
conversion helper and the actual API date above. Do not mask these by loosening
body limits, raising test timeouts or changing the deployed compatibility date.

Current [D1 limits](https://developers.cloudflare.com/d1/platform/limits/) and
[batch semantics](https://developers.cloudflare.com/d1/worker-api/d1-database/)
were verified December 4: per-statement 100 parameters / 100 KB, one batch counts
as one query, a failed statement rolls back the batch, and zero-row conditional
writes do not fail. Candidate uses at most 548 statements per maximum creation,
bounded per-statement bindings and SQL, forced constraints on denied/stale state,
and one atomic batch (no explicit transaction SQL in Worker). Local test evidence
does not establish hosted CPU/quotas/latency or remote concurrency acceptance.

**Next, still step 5:** implement a reviewable legacy-series adoption protocol
that preserves IDs, legacy labels, original identity and chat, with safe handling
of ambiguous moved dates; settle standalone promotion/explicit unavailable state.
Complete modern per-date requests/invitations/guests/waitlists and web/native
response compatibility tests. Existing old-client regressions alone do not prove
that complete matrix. Weekday stops/notifications/modern management remain step 6;
actual clients steps 7–8, broad acceptance step 9 and hosted rollout later.
Do not enable capabilities to get around the incomplete management/adoption gate.
No hosted Preview, Production, remote migration, publication or native change.

## Step 4 checkpoint — December 4, 2026 (historical; candidate revised above)

Migration branch `feature/recurring-schedule-migration-20261204` at
`38c0eefe1c23d3c746a77575fb2c124e32d6db13`, worktree
`/private/tmp/opencourts-recurring-schedule-migration-20261204`, has exactly two
untracked candidate files (not staged/committed/pushed):

| File | SHA-256 |
| --- | --- |
| functions/db/migrations/0045_recurring_schedule_metadata.sql | 9ffaa88509cc78f934a747c3064726d7d4954bd151397a53fb02a327a4e83008 |
| tests/recurring-schedule-migration.test.ts | 1c4983f1a970378c3a39caf0243e5a32f9d6605b6d38b5d160033bc152a1bd09 |

Ignored node_modules symlink uses canonical dependencies. No source overlays from
the API product worktree are present. Candidate only adds metadata/mapping/audit
tables and guards; existing games, labels, chat routing and schema objects remain
unchanged. All prior product/test/design worktrees remain in place.

Command: `npm test -- tests/recurring-schedule-migration.test.ts tests/game-chat.test.ts --reporter=dot`.
Result: **66/66 passed**, 2 files, 1.38 seconds; evidence
`/private/tmp/opencourts-recurring-migration-checks.log`. Logged moderation-provider
failures are expected negative test fixtures. Seven migration checks cover
populated 0044→0045 preservation, local backup restore, original identity/lifetime
ordinal 183, invalid mappings, reviewed legacy label preservation, monotonic
revision/pattern guards, operation uniqueness/CAS/late rollback and cleanup.
59 existing chat checks run with the additive schema. `git diff --check` passes.
No hosted D1 concurrency/runtime/restore or live notification claim is made.

Read [migration design](RECURRING_SCHEDULE_MIGRATION.md) for SQL responsibilities,
remote environment verification, backup/recovery and rollback limits. Legacy
adoption needs an explicit reviewed flow preserving original labels/identities;
the schema supports it but does not implement it. Ambiguous originals must not
be inferred from moved games. Standalone promotion needs chat preservation before
it can be enabled. Both are recorded under step 5; do not quietly drop them.

Next: implement step 5 in the API product branch, using a clearly named disposable
integration worktree for the candidate API+0045 combination and recording both
exact revisions/file hashes. Keep migration and API ownership separate. First
resolve real atomic D1 batch size limits for up to 182 new occurrences and ensure
old management paths cannot bypass new series revisions. Then add preview/create,
authorized CAS/replay and extension writes with failure/security tests. Capabilities
must stay disabled until the corresponding write paths and acceptance gates pass.

Canonical recheck: branch `feature/ios-performance-reconciled-20261201`, HEAD
`e7ee5ae10aefc00e2ece915bdeb0a31104dee4bf`; no staged, unstaged or untracked paths.
No stashes/indexes changed. No remote migration, backup, deploy, push or native
change occurred. Later checkpoint sections below are historical through step 3.

- [Sequential worklist](RECURRING_SCHEDULE_WORKLIST.md): task ordering and gates.
- [Version 1 API contract](RECURRING_SCHEDULE_API_CONTRACT.md): implemented helpers versus pending HTTP integration.
- [UI/UX design](RECURRING_SCHEDULE_UX.md) and [interactive prototype](design/recurring-schedule.html): matching flows and local evidence.
- [Implementation specification](RECURRING_SCHEDULE_SPEC.md): exact date,
  horizon, edit, compatibility and validation rules established in step 1.
- [Deployment architecture](DEPLOYMENT_ARCHITECTURE.md) and
  [workflow](DEPLOYMENT_WORKFLOW.md): authoritative release procedures.
- [Separation log](FRONTEND_BACKEND_SEPARATION_LOG.md): product boundaries/history.

The owner initially confirmed up to 52 weeks, then revised to rolling 26 weeks
with extensions and persistent weekday stops. Multiple weekdays, one shared local time and
duration, website and native iOS; requested one-at-a-time implementation/testing
and a handover identifying done versus pending work. Existing unrelated
acceptance gaps remain open. Local work is authorized; publishing/remote migration
and Production/native release require the workflow's separate authorizations.

## Exact sources and worktrees

| Role | Branch and HEAD | Path / state |
| --- | --- | --- |
| Canonical Xcode | feature/ios-performance-reconciled-20261201; e7ee5ae10aefc00e2ece915bdeb0a31104dee4bf | /Users/bigdataanalalytica/Documents/OpenCourts; no staged, unstaged or untracked paths at start and recheck |
| Feature documentation | docs/recurring-schedule-worklist-20261204; e7ee5ae10aefc00e2ece915bdeb0a31104dee4bf | /private/tmp/opencourts-recurring-schedule-worklist-20261204; uncommitted documentation only |
| API baseline tests | test/recurring-schedule-baseline-20261204; 9bb1e199f3722c39ef6b5cbeb586bc55e3ef595f | /private/tmp/opencourts-recurring-schedule-baseline-20261204; uncommitted tests/games.test.ts, tests/design/recurring-schedule-prototype.mjs and exact candidate functions/lib/game-time.ts overlay |
| API implementation | feature/recurring-schedule-api-20261204; 38c0eefe1c23d3c746a77575fb2c124e32d6db13 | /private/tmp/opencourts-recurring-schedule-api-20261204; thirteen uncommitted source/test files in the step 5 completion above |
| Website baseline tests | test/recurring-schedule-web-baseline-20261204; 6cb5905d4b3c85721574b8a9c2de5459437fc7d7 | /private/tmp/opencourts-recurring-schedule-web-baseline-20261204; no tracked source edits |

API baseline 9bb1e19 contains the prior compatibility fixture corrections atop
reviewed API release 38c0eefe1c23d3c746a77575fb2c124e32d6db13. A path-scoped Git diff
confirmed **no functions/ or backend/ difference** between those revisions.
Use 38c0eef as the recorded API product base; keep baseline tests on their test
branch. The canonical iOS branch's API files are older and differ from that API
release; do not use them to start API implementation.

Website baseline 6cb5905 is the locally recorded main/origin/main release revision.
The locally recorded Preview branch is 471ebe3d5a7d5c991a2fa1ca6a64b62703b84527.
These identities came from local refs/current handoffs, not a new remote fetch or
live deployment audit. Recheck the appropriate reviewed revisions before starting
each product's implementation; never merge the iOS/Preview branch wholesale.

The API and both test worktrees have an ignored node_modules symlink to the canonical
checkout's existing dependencies. No dependency installation/lockfile edit was
needed. No stash was created/applied/dropped. No pre-existing worktree was removed.
All four task-created worktrees should be retained until their work is preserved.

## Completed verification, in order

1. Read deployment architecture/workflow, relevant separation history, worklist,
   current creation/time/series code, existing tests and native controls.
   Canonical branch/HEAD/upstream recorded and all change categories empty.
2. API baseline on 9bb1e19: `npm run typecheck:api` passed;
   `npm test -- tests/games.test.ts tests/groups.test.ts --reporter=dot` passed
   **258/258** in 3.57 seconds. Existing coverage exercises separate attendance,
   DST, retries, exceptions, cancellation, version/role/archive conflicts and
   native-bearer management permissions against synthetic SQLite fixtures.
3. Added three test-only baseline cases in tests/games.test.ts for **1, 2 and 12**
   successful dates, management listing, stable IDs, duration, legacy numbering,
   independent approved participation and foreign-key integrity. Initial 12-week
   assertion incorrectly assumed fixed UTC weekly spacing across Paris DST;
   corrected the test to verify calendar dates at 10 AM in Europe/Paris. No
   application fix was needed. The first targeted run had 2 pass/1 fail; this was
   a test expectation error, not an observed product defect.
4. Reran both focused suites with the new cases: **261/261 passed**, two files,
   3.65 seconds. Command as above, output captured outside Git at
   `/private/tmp/opencourts-recurring-baseline-api.log`.
5. Website at 6cb5905: six mocked local Playwright checks passed in **7.7 seconds**:
   two touch/desktop creation-form payload checks and four series review/edit/
   exception/cancel checks at 375/1280 widths and light/dark appearance. Command:

   ```sh
   VITE_PLAY_TOGETHER=true npx playwright test tests/manage-series.spec.ts tests/dropdown-values.spec.ts --grep 'review and manage series|game format persists' --workers=1 --reporter=line
   ```

   The sandbox initially blocked Chromium launch (MachPort bootstrap permission);
   all six initially failed before assertions. An authorized execution outside
   that sandbox reran them successfully. Log:
   `/private/tmp/opencourts-recurring-baseline-web.log`. Tests use localhost and
   mocked API responses; they do not establish hosted integration acceptance.
6. Xcode BuildProject on canonical iOS e7ee5ae: **success**, zero errors,
   2.725 seconds. Log:
   `/var/folders/f9/zp9bxcn162s728_11yqvm6d00000gn/T/ActionArtifacts/CB3608B9-B403-4FEA-BE97-0F319C63E47C/BuildProject/BuildProject-Log-20261204-111521.txt`.
   Native creation controls were source-inspected through XcodeRead: one game
   or 2–12 weekly dates, shared time zone/time/duration, 180-day help text. This
   build is **not** native runtime, signed archive, VoiceOver or device acceptance.
7. Independently checked five boundary examples in the specification using
   Python datetime date arithmetic, including 104/364 counts and leap day.
   This is not a future-generator implementation/test claim.
8. Documentation links/whitespace and step status checks passed. Python zoneinfo
   validation caught a mistaken DST example date in the draft (March 9, 2027 is
   still standard time in New York); corrected it to March 16 before finalizing.
   This was a documentation assertion failure, not an application failure.

## Decisions to carry forward

- Weeks are rolling local seven-day periods starting on the chosen inclusive
  lower-bound date. No partial calendar-week truncation. Tue/Wed * 52 = 104.
- First actual start remains within 180 days; subsequent dates can span the full
  52 weeks. A past same-day selected time is rejected, never silently skipped.
- Date generation belongs to the backend; preserve local time through DST and
  reject ambiguous/nonexistent starts with specific dates before any write.
- Separate series rules, week count, original weekday, occurrence ordinal and
  total games. Maximum 364. Preserve existing game IDs and independent players.
- Edit scopes use original order/weekday, keeping moved-date exceptions stable.
  Post-creation addition/removal of recurrence weekdays is deferred; reschedule
  and cancellation scopes remain in scope. Read the spec for precise bounds.
- Old requests must keep working. New multi-day series cannot mislabel games as
  weeks in old clients. Nullable legacy fields and additive metadata need actual
  decoding/old-client checks before this design is accepted as implemented.
- Preserve current request limits, actor throttling and authorization. Atomic
  maximum-size creation is a required test, not assumed D1 support.

## Pending work and risks

Revised steps **1–3 pass locally**; steps **4–11 remain unchecked**. Pure
planning/projection/lifecycle deltas are implemented and 162 focused tests pass. No migration, creation preview/capability/reconciliation
endpoint, new create writes, management scopes, web controls or native controls
have been implemented. New-feature integration/acceptance has not passed yet.

Database migration is required for persistent series rules and original
occurrence metadata. Migration 0020 constrains legacy week numbers to 12 and
indexes one occurrence per series/week. New plans intentionally return null
legacy week labels: inspect an additive metadata design before assuming a games
table rebuild or loosening old constraints is necessary. Inspect dependent triggers,
indexes, audit, chat and notifications before selecting a migration design. Never
edit applied migrations or infer approval to convert Production data.

Current management reads perform per-occurrence authorization/count queries.
Creation currently writes two statements per date. Larger series require verified
bounded queries and an atomic write strategy under actual Worker/D1 limits.
Synthetic SQLite does not establish hosted limits or concurrent D1 behavior.

Old/new client/API compatibility, authenticated hosted Preview, device behavior,
accessibility and real notification receipt remain unverified for this feature.
No performance claim is established by the baseline test durations.

No commits, pushes, remote migrations, Preview deployments, Production changes,
credential/binding changes, sends, native uploads or store submissions occurred.
Uncommitted doc changes are the worklist, this handover, the specification,
UI/UX design, API contract, HTML prototype, native-worklist pointer and documentation-only
separation-log entry. The API baseline test branch also has the new prototype
check script, separate from product source. Resume
from these paths, not solely from HEAD, which does not contain the new documents.

## Handover maintenance

After **every numbered step**, update this file and the worklist with exact
candidate revisions plus uncommitted paths, tests/results/failures, limitations
and the next action. Update the owning product handoff when its implementation
changes. Record any authorized remote identity/rollback only after verifying it.
Never mark a gate passed solely because code compiles or mocks pass.

## Step 2 checkpoint — December 4, 2026

Completed design: matching One game/Repeat weekly controls, explicit 1–52 weeks,
weekday choices, court-local shared time/duration, server-backed review, first/
last/count, all-date pagination, and original-weekday management scopes. Errors,
stale preview, uncertain mutation, account/lifecycle transitions, accessibility
and draft retention are specified. Post-creation weekday addition/removal stays
deferred, as recorded in step 1. No new implementation scope was silently added.

Deliverables: RECURRING_SCHEDULE_UX.md and docs/design/recurring-schedule.html
in the documentation worktree. The HTML uses 364 static, precomputed synthetic
Jan 5, 2027 fixture rows, fixed start/time, no service and a network-blocking CSP.
Its filtering/summary behavior is only a design aid; never copy it as the backend
date generator or claim its results establish actual schedule creation.

Local verification:

- `node tests/design/recurring-schedule-prototype.mjs <prototype.html> <evidence-dir>`
  in the API baseline test worktree passes **8/8 profiles**: 320/390/1280 widths
  in light/dark plus 320 at 200% text in light/dark. Reduced motion enabled.
- Covered checked/full-name day controls, Space-key toggling, empty selection,
  weeks 0/53/1.5, focus on errors, 104-game summary and date endpoints, 20→40→104
  pagination, final count focus, retained draft/edit focus, One game mode,
  prototype confirmation, uncertain-result actions, Tuesday-only scope, default
  exception preservation, DST error copy, unavailable-repeat state and no
  horizontal overflow. Zero script errors and zero network requests.
- First sandbox run could not launch Chromium (MachPort permissions). The
  authorized outside-sandbox run passed all profiles. Visual review then found
  cramped 200%-text gutters; reduced narrow-layout padding, fixed singular
  summary labels and reran all eight profiles successfully. No product bug
  or production change was involved.
- 32 screenshots: `/private/tmp/opencourts-recurring-design-evidence-20261204/`.
  Final log: `/private/tmp/opencourts-recurring-design-checks.log`.
  Viewed 390-light-1x draft and 320-dark-2x review, including the improved review
  screenshot after the spacing fix. Other screenshots are recorded evidence,
  not separately claimed as visually inspected.
- VoiceOver **PASS** and Dynamic Type **PASS** for the existing native schedule
  control excerpts only, as scoped in the UX document. These source reviews
  establish reusable control patterns, not compliance of unimplemented views.
  Used the local VoiceOver/Dynamic Type specialist skills and Apple docs via
  Xcode DocumentationSearch. No native runtime/spoken acceptance was run.

HTML SHA-256: `ea62ee5b97c94f80819083cfdcb72bcef87510dd55219672b608333162ce4e9c`.
Prototype-check script SHA-256: `0358578854ed1052c84b8aef3da41641f5904988413ccfa5f6e2021224cc91a2`.

Limitations: fixed fixture date/time; no real auth, preview, creation, management
apply/cancellation or recovery reconciliation. Cancellation, moved exceptions,
permission failures and lifecycle behavior have design walkthroughs only, not
prototype functional tests. Browser text scaling is not native Dynamic Type;
no native UI or VoiceOver has been tested for this feature. No owner visual
acceptance is claimed. No application suite/build was repeated because step 2
changed only design/documentation and its isolated test script. Step 1's product
baseline results remain separate.

Step 2 recorded next action (completed in step 3 below): read UX/spec, create the API-only branch from reviewed 38c0eef (or a
newer verified API product revision), implement the pure generator/contract and
its focused tests (step 3). Keep routes/writes/migration changes for their ordered
steps. Establish capability behavior before either client can submit new rules.
Update this handover after that gate. All changes listed here are still local,
uncommitted and unpublished; retain the worktrees and untracked documents.

## Step 3 checkpoint — December 4, 2026

API-only branch/worktree: feature/recurring-schedule-api-20261204 at
38c0eefe1c23d3c746a77575fb2c124e32d6db13, path
`/private/tmp/opencourts-recurring-schedule-api-20261204`. HEAD is the unchanged
API base; the following work is **uncommitted** and must be preserved explicitly:

- functions/lib/game-time.ts: extract an unbounded wall-time resolver and typed
  DST errors; existing gameStart retains its original 180-day horizon/messages.
- functions/lib/game-schedule.ts: strict normalized weekly-v1 planning, rolling
  calendar weeks, explicit captured clock, immutable occurrence list, first-start
  bounds, date-specific DST errors and independent legacy validation.
- functions/lib/game-schedule-contract.ts: disabled-by-default capability factory,
  20-row ISO-date preview projection and nullable old-client week-label helper.
  These do not add HTTP routes, persistence or confirmation authorization.
- tests/game-schedule.test.ts: 118 focused date/validation/legacy/contract checks.

Completed gates: 1/2/12/13/52 weeks on one/two/seven days, 104/364 dated examples,
partial rolling periods, month/year/leap day, UTC-midnight court dates, DST gap/
overlap including later invalid occurrences, half-hour transitions, skipped
calendar day, non-hour offset zone, elapsed duration, exact 180-day boundary,
actual first-selected-date validation, no silent same-day skipping, malformed
rules/days/durations/zones, normalization/immutability/determinism, legacy limits,
nullable old labels, complete pagination and unchanged 8,192-byte request limit.

Verification:

- `npm test -- tests/game-schedule.test.ts --reporter=dot`: **118/118 pass**.
  `/private/tmp/opencourts-recurring-generator-checks.log` contains final output.
  Initial run had 117 pass; added a request-byte-limit case, then code review
  corrected array-valued table fixtures to be passed as objects so Vitest would
  not spread arrays into callback arguments. Rerun still passes all 118. No
  test/product failures were concealed; the correction strengthened coverage.
- `npm run typecheck:api`: pass. `npx tsc -p functions/tsconfig.json`: pass.
  The Functions check includes the new modules even while no route imports them.
- Existing API tests on test-only 9bb1e19 baseline plus the three step 1 cases,
  with **only the exact candidate game-time.ts** overlaid: **261/261 pass**, two
  files, 4.05 seconds. Command: `npm test -- tests/games.test.ts tests/groups.test.ts
  --reporter=dot`. Log: `/private/tmp/opencourts-recurring-generator-regressions.log`.
  This is not a combined deployable candidate; keep the fixture corrections and
  overlay on the test branch. No other API runtime file differs from that test
  base. Native/web builds were not repeated for this backend-only step.
- `git diff --check`: pass. Final documentation link/status/hash checks are
  recorded with this checkpoint. Canonical checkout remains e7ee5ae with no
  staged, unstaged or untracked paths. No stash/index manipulation occurred.

Source identity (SHA-256, because the candidate is not committed):

| API-worktree file | SHA-256 |
| --- | --- |
| functions/lib/game-time.ts | f5b7c318ee155fce3366017bf07c8b36caa99a2233b15fbf07671589360d4ce2 |
| functions/lib/game-schedule.ts | b651f5c4c7ad6f95ec1e56f0ac3700ba60763e8f1c2a8c634f66a4ec36f32c6a |
| functions/lib/game-schedule-contract.ts | 203530aa150370bda024d7f476d9f82b29e1ec5d892c68a95ef7a00694b0fca2 |
| tests/game-schedule.test.ts | d9032759f8b570780881a9feef33e9e703c7f11e165e87f7519cf322ed6e53cf |

Contract documentation reserves capability and preview routes, JSON shapes,
legacy handling and confirmation/reconciliation obligations for later integration.
No current HTTP route accepts schedule or advertises readiness. Actual old-iOS
optional-field decoding remains a step 8–9 check, not established by this helper.

Remaining risks: persistence/migration design; actor/court-bound plan hashes;
authorization/revalidation and retry ordering; atomic maximum-size D1 creation;
large-series queries; old-client management/read behavior; actual hosted limits;
web/iOS integration; accessibility/device and notification acceptance. Pure
planning checks do not clear any of those gates.

Next action: step 4 in a separately named migration branch/worktree based on the
reviewed API schema. Inspect all legacy FKs/triggers/indexes/audit/chat before
choosing how to persist rules and original order/weekday. Prefer an additive
mapping if new nullable legacy week fields allow old constraints to remain; do
not rebuild games merely to raise the old 12 check. Rehearse preservation and
backup/recovery locally. Do not apply a remote migration or enable new capabilities.

No commits, pushes, deployments, remote schema/data writes, sends, secrets,
config/binding changes, native uploads or store submissions occurred in step 3.

## Owner scope revision — December 4, 2026, after step 3

[Current scope](RECURRING_SCHEDULE_SCOPE_UPDATE.md) overrides the 52-week spec,
UX and contract. Important migration consequence: retain active weekday rules,
covered-period boundaries and lifetime ordinals/history beyond 26 weeks/182 rows.
Cancelling future Tuesdays must atomically stop Tuesday in later extensions;
extending cannot recreate cancelled last dates or resume a closed series.

The worklist now reopens all semantic/design/implementation gates in steps 1–3;
baseline inspection and the 261-case baseline remain historical evidence. API
source/test hashes at step 3 and prototype/test-script hashes at step 2 are
unchanged. Do not replace those old test results with a revised-feature pass.
No application tests/builds were rerun for this documentation-only update.

Changed documents: current-scope update, top notices in spec/UX/API contract,
worklist, handover, native worklist pointer and separation-log checkpoint. Prior
code, tests, prototype and release state are untouched. Documentation links,
status checkboxes and canonical checkout state were checked locally. No commit,
push, migration, deployment or external write occurred.

## Revised 26-week checkpoint — December 4, 2026 (current)

Completed in order: revised semantic specification and independent date/DST
examples; revised design/prototype and eight profiles; revised pure backend
planner/contracts/lifecycle deltas and focused tests. Reclosed steps 1–3 only.

Policy: all new starts must be future and within captured now + 182 court-local
calendar days, preserving civil time through DST. A later start leaves fewer
available weeks; reject rather than truncate. Return horizonLocal and exclusive
coverageEndLocalDate. Legacy 1–12/180-day behavior remains unchanged.

Extension planning starts at persisted coverage, not the last active game; saves
no games. It continues lifetime ordinals/week counts beyond 182/26, validates safe
counters/alignment, and returns the expected/next series revision. A stopped
weekday is absent from new extension plans. Stopping the final weekday closes
its pattern. Closed/empty and expired coverage cannot restart/backfill silently.
This first release's expired-coverage recovery requires an explicit future restart
flow; do not imply the current helper implements it.

Lifecycle helpers take trusted server snapshots/anchors only. They DO NOT load
or authorize actors, select/cancel existing occurrences, notify participants,
perform writes or arbitrate concurrency. Those are steps 4–6. Same expected
revision is a precondition for a later atomic apply, not a passed DB race test.

Verification:

- Independent Python date/zoneinfo checks: Jan 5 Tue/Wed * 26 = 52 through June 30;
  daily * 26 = 182 through July 5; Jan 19 * 24 Tue/Wed = 48 through June 30.
  New York noon + 26 weeks spans 4,367 hours in spring or 4,369 in fall.
- Revised prototype: **8/8 profiles pass**, 320/390/1280 in light/dark and 320px
  at 200% text. Added extension 13/26-week fixtures, persistent Tuesday exclusion
  and weekday-stop copy; maintained keyboard/focus/validation/pagination/uncertain
  result checks. No script errors, horizontal overflow or network requests.
  Run command remains the prototype script with the revised HTML path and new
  evidence directory. Authorized outside-sandbox Chromium execution was used.
  Log: `/private/tmp/opencourts-recurring-26week-design-checks.log`.
  Screenshots (40): `/private/tmp/opencourts-recurring-26week-design-evidence-20261204/`.
  Visually viewed 390-light-1x extension and 320-dark-2x creation review. Other
  screenshots are evidence, not separately claimed as visually inspected.
- API candidate: `npm test -- tests/game-schedule.test.ts
  tests/game-schedule-lifecycle.test.ts --reporter=dot`: **162/162 pass**, two
  files, final run 740ms. Log:
  `/private/tmp/opencourts-recurring-26week-generator-checks.log`.
  First revision run passed 161; added a confirmation-identity stability check
  (clock/cutoff advances, dates/rules/coverage unchanged), then reran all 162.
- Covered 1/2/12/13/26 weeks, rejection of 27/52, all-date window/later starts,
  exact cutoff/minute/seconds/milliseconds, DST civil boundary including a gap,
  normal/half-hour gaps/overlaps, leap/month/year/zone boundaries, strict inputs,
  full 182-date pagination, legacy rules, closed/malformed/expired snapshots,
  continued 546-lifetime-record plans, cancelled-last coverage, pattern exclusion,
  original moved-day identity, revision preconditions and last-weekday closure.
- `npm run typecheck:api` and `npx tsc -p functions/tsconfig.json`: pass.
- Test-only baseline with exact candidate game-time.ts overlay (unchanged since
  original step 3): `npm test -- tests/games.test.ts tests/groups.test.ts
  --reporter=dot`: **261/261 pass**, 3.67 seconds. Log:
  `/private/tmp/opencourts-recurring-26week-regressions.log`.
- Product web/iOS builds were not rerun: no client source changed. Prototype
  text scaling is not native Dynamic Type; actual VoiceOver/device acceptance
  and owner visual approval remain open. No revised HTTP or hosted flow passed.

Important confirmation design: DO NOT hash transient capturedNow/horizonLocal
into plan identity. The cutoff changes with each request even if the validated
rule/dates/coverage are identical. Hash stable authorized fields, original
revision/coverage and dates; separately revalidate the rolling horizon at apply.
No actual plan-hash implementation is supplied in this step.

Current uncommitted API-worktree files and hashes (supersede former hashes):

| File | SHA-256 |
| --- | --- |
| functions/lib/game-time.ts | f5b7c318ee155fce3366017bf07c8b36caa99a2233b15fbf07671589360d4ce2 |
| functions/lib/game-schedule.ts | a733f58714bddd22cb1c3a16745873c7ef49c6e5ad684c39c7fe26c5fce09ad5 |
| functions/lib/game-schedule-contract.ts | 11f7bb3c40ee9c80207d243fed5bb1c484ea1b50b3a573705d03b7affd4c2d49 |
| functions/lib/game-schedule-lifecycle.ts | 86419deafa97b649e8540d5cda6533d519fde66d9f9312428411231ba0a84f5c |
| tests/game-schedule.test.ts | 7e03cf421f50ae6cbeeff0f0b56953cb1238d755b8848560b8fdd3a0d26f5341 |
| tests/game-schedule-lifecycle.test.ts | ca3b6df3726fd0f1cd01af24ae527aff9d214d1c507c3c5c260b01bc8e69604f |

Revised design artifacts (old prototype hashes/results remain historical):

| File | SHA-256 |
| --- | --- |
| docs/design/recurring-schedule.html | f2d7975ddb11381065237d3454bcaea9cca0e0dfcc1b8bea1bc2cffb6ca3628a |
| tests/design/recurring-schedule-prototype.mjs | 65ae611e4627da9f6b42811ad0b84555c8786d73644b8a5123f0f93e1432a047 |

Current source/prototype are local and uncommitted in their existing named
worktrees; HEAD/base revisions are unchanged. Canonical Xcode checkout remains
feature/ios-performance-reconciled-20261201 at e7ee5ae10aefc00e2ece915bdeb0a31104dee4bf.
No stage/commit/push, stash operation, deployment, remote migration/data write,
secret/config/binding change, real send or native upload occurred.

Next: step 4 in a separate migration branch/worktree. Preserve legacy IDs,
constraints/FKs/triggers/chat/audit and inspect additive rules/occurrence mapping.
Persist current active pattern, original metadata, coverage, safe lifetime
counters, shared revision and request/change audit. Resolve adoption of older
series and single-occurrence promotion explicitly; neither is implemented by
these helpers. Rehearse backup/recovery and all preservation checks locally.
Actual atomic create/extend/reconcile and weekday cancellation remain steps 5–6.
