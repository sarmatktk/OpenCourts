# Website scheduling and group usability Preview — December 4, 2026

Worktree: `/private/tmp/opencourts-web-scheduled-cancellation-20261204`.
Branch: `fix/web-scheduled-cancellation-20261204`.
Base: hosted Preview website revision `a77a603`.

The modern cancellation scope already follows the selected game's immutable
original scheduled weekday, not a fixed Tuesday/Saturday or workweek-only rule.
Updated the website scope label to name the selected scheduled day explicitly:
“This and future Saturday games”, for example. Added explanatory copy: choose
a scheduled game to select its day, keep other days, exclude cancelled days from
extensions, and retain original-day identity for individually moved games.
Single-game and all-future scopes remain available. No API/schema/native change.

Validation: TypeScript build and whitespace checks pass. Eight local browser
checks pass, including all seven scheduled-day labels, selected-anchor routes,
preview payloads, remaining-pattern review and no apply before confirmation;
also retains the uncertain-response exact-retry check. Browser responses are
synthetic fixtures, not hosted writes. Log:
`/private/tmp/opencourts-scheduled-cancellation-browser.log`.

Existing actual API HTTP suite passes 191/191 in the prepared local integration
worktree `/private/tmp/opencourts-recurring-website-api-review-20261204`, based
on API `38c0eef` with its previously recorded candidate overlays and migration.
Log `/private/tmp/opencourts-cancellation-api-checks.log`. An initial run in the
API source-only worktree lacked migration 0045 and failed setup; that result
was corrected by using the existing test-only integration checkout, without
changing the API source worktree or applying any remote migration.
An initial new browser fixture omitted displayName, triggering onboarding;
corrected the fixture and all eight checks pass. No production bug was inferred
from these fixture failures.

No commit, push, hosted deployment, remote data write or migration performed.
Authenticated live management requires sign-in and was not exercised; no real
game was cancelled. Hosted Preview and Production retain their existing copy
until a separately authorized website publication. Legacy-series fallback has
single/all-future scopes and requires explicit reviewed adoption before modern
scheduled-day management; this change does not bypass that compatibility gate.


## Expanded reviewed website candidate

Owner also requested actionable red scheduling errors, red destructive game
cancellation controls, save/cancel spacing, group-level series conversation
access, and smaller group cover presentation for all viewers. These are included
in this website-only candidate. Scheduling errors retain the server civil cutoff
and compute the maximum whole additional periods from saved active weekdays and
covered-through boundary; do not treat 26 as a lifetime game count. Missing
structured cutoff data retains the server error rather than inventing a maximum.
Inputs receive invalid state, associated inline red messages and focus/scroll.
No dates are silently trimmed and confirmation/retry contracts stay unchanged.

Group conversations deduplicate currently loaded upcoming games by series ID,
open the existing GameChat dialog lazily, and reuse its authorization, room and
read handling. No new chat rooms or endpoints are created; no per-game chat state
fanout occurs while viewing the group page. Pagination may reveal more series;
the UI says so. Groups without loaded upcoming series have no conversation list.
Only approved members receive that feed. No broader chat membership is granted.

Group covers are capped at 160px for owners, members and visitors. Authorized
photo management remains available behind Manage cover photo; other viewers
receive no editing controls. Existing player-photo layout remains unchanged.

Validation: 31 browser checks pass, including light/dark mobile cancellation
styles and 12px save/cancel gap, all scheduled-day scope labels, creation/extension
red warnings and focus, six-requested/two-available extension example, retry/
account safety, compact cover for owner/member/nonmember, conversation dedup,
lazy opening, close/reopen/focus and no unintended data writes. Five focused
calendar-cutoff unit checks pass. TypeScript and documented
`CF_PAGES_BRANCH=feature/play-together npm run build:pages` pass, including the
Preview bridge-only Worker artifact. Existing chunk-size advisory remains.
Logs: `/private/tmp/opencourts-group-and-schedule-browser.log`,
`/private/tmp/opencourts-schedule-limit-unit.log`,
`/private/tmp/opencourts-preview-scheduling-build.log`.
Owner/dark screenshot was inspected; browser fixtures use synthetic data.

The owner explicitly authorized pushing this website candidate to Preview.
Production, API Worker, database and native release remain outside this change.
The local-only note above describes the earlier checkpoint before this approval.

## Published Preview verification

Published website source `153c76fc387cdf36d0e17a8744b709b37569679b` to
`origin/feature/play-together` following explicit owner authorization.
Automatic Pages deployment `bf2624d9-fbb3-4bb4-976b-1856e2434401` completed
its deploy stage successfully. Stable alias:
`https://feature-play-together.opencourts.pages.dev`.
Previous website Preview deployment/rollback identity:
`b146e009-bb96-4d84-af16-0c15121112ac`, source `a77a603`.

Stable groups and management routes and `/api/auth/me` return HTTP 200;
Preview headers retain `X-Robots-Tag: noindex, nofollow`. Served assets match
local Preview build bytes exactly:
- JS `index-BRyeRi16.js`, SHA-256
  `88e133966d963a66365120947d86d63742441cdbee0bd9363b270a1c8e78f59f`.
- CSS `index-BFOyRNJL.css`, SHA-256
  `0a61845bfb8d06f8aa31bc217685df006d4b1a3382b6cbb037b966faa890b481`.
Verification JSON: `/private/tmp/opencourts-scheduling-preview-verification.json`.
Python's direct site requests were rejected with HTTP 403; public curl checks
succeeded. Cloudflare status initially required Wrangler to refresh its expired
OAuth cache before read-only status inspection succeeded. No secrets were printed.

No authenticated hosted creation, cancellation, chat send or photo mutation was
performed. Owner testing is pending. API Worker, migrations, Production and native
source/releases remain unchanged. Canonical Xcode checkout/index/stashes and
all pre-existing worktrees were preserved. This post-publication evidence is
recorded locally; deployed source remains the website commit above.

## Mobile series-chat row refinement

Owner's phone review found separate title/buttons wrapping inconsistently.
Replaced them with one full-width tappable row per series, wrapping the title
while retaining aligned trailing chat/chevron icons. Removed redundant helper
copy. Uses the same GameChat component/dialog, not a second chat implementation.
Six mobile light/dark checks pass for owner/member/visitor, short/long titles,
icon alignment, chat reopening and focus, notification bell/mute state, unread
count and authorized composer/read-only behavior. Existing role restrictions and
lazy loading remain. No live notification/message mutation performed.
Preview artifact build and TypeScript/whitespace checks pass. Browser log:
`/private/tmp/opencourts-series-chat-mobile-rows.log`. Build log:
`/private/tmp/opencourts-series-chat-preview-build.log`.

## Website description and copy follow-up

Group public and members-only descriptions now collapse to three scalable text
lines, expose Show more only on overflow, and support Show less with accessible
expanded/control state. ResizeObserver and font readiness remeasure text so the
control follows actual layout; the full text is retained. Removed the redundant
approved-member description/member-list explanation from the active member panel.
Access enforcement and nonmember request UI are unchanged. Six mobile browser
checks pass across owner/member/visitor and light/dark, including three-line
height, expansion and collapse, cover management and existing series chat controls.
TypeScript and Preview artifact build pass; log:
`/private/tmp/opencourts-group-description-preview-build.log`.

## Compact group metadata and directory cards

Moved the existing authorized skill preference into a colored badge beside the
visibility badge at the top of group details; removed the separate lower skill
line. Unknown/nonmember-only responses do not invent or expose a skill value.
Matched both badge heights and verified alignment after correcting an initial
one-pixel height mismatch. Find Groups and My Groups now reuse the expandable
three-line description component, use tighter card padding/title size, and place
member count beside location when space allows, wrapping for long locations.

12 browser checks pass at 320/393/1280 in light/dark for directory cards and
owner/member/visitor details, including expansion/collapse, short-text controls,
no horizontal overflow, top badges, compact covers and existing chat controls.
TypeScript/whitespace and documented Preview build pass. Logs:
`/private/tmp/opencourts-compact-group-browser.log`,
`/private/tmp/opencourts-compact-groups-preview-build.log`.

## Latest Preview checkpoint

Latest published website source:
`116c12ec61590ec60c50302ac700d8d234e661c7`.
Pages deployment `4c254455-a652-47ac-bb9c-9188b4269ec6` completed successfully;
stable Preview serves the exact local JS `index-DNHm0WEp.js` and CSS
`index-CjBBGlRF.css`. Groups route and auth bridge return HTTP 200. Source
includes preceding chat-row/notification-control verification (`725f547`) and
expandable detail descriptions/copy cleanup (`d715ecb`).
Exact hosted hashes/status are recorded in
`/private/tmp/opencourts-compact-groups-hosted-verification.json`.
No Production, API, schema or native release occurred. This post-deployment
record is local; owner acceptance on Preview remains pending.

## Group chat icon styling

Group series rows now reuse the existing GameChat icon tile class, including
its light/dark gradient, border, rounded corners and shadow. Removed the
adjacent chevrons at owner request; the full labeled row remains the trigger.
No conversation behavior or API change. Six existing mobile chat/role/layout
checks pass; Preview build passes. Logs:
`/private/tmp/opencourts-series-chat-icon-browser.log`,
`/private/tmp/opencourts-series-chat-icon-build.log`.

## Inline group search and tighter cards

Search now uses one field/button row on phones and desktop, with the accessible
Search groups button at right. Directory cards place title and visibility badge
on one row, reduce padding/title size/spacing, and retain three-line expandable
descriptions, member counts and 44px action targets. Six browser checks pass at
320/393/1280 in both themes, including input/button alignment, metadata alignment,
expansion/collapse and no horizontal overflow. TypeScript, whitespace and Preview
build pass. Logs: `/private/tmp/opencourts-group-search-compact-browser.log` and
`/private/tmp/opencourts-group-search-compact-build.log`.

## Clickable group cards

Removed the separate View group preview/Open group CTA from directory cards.
The title's native link now stretches over the card, preserving keyboard Enter,
open-in-new-tab and browser link behavior without nesting interactive controls.
Description expansion buttons sit above the link hit area and never navigate.
A visible focus outline follows the entire card. Six light/dark 320/393/1280
browser checks pass, exercising card-padding clicks, keyboard entry and description
expansion without URL changes. TypeScript/whitespace and Preview build pass.
Logs: `/private/tmp/opencourts-clickable-group-card-browser.log` and
`/private/tmp/opencourts-clickable-group-card-build.log`.

### Group search polish — December 4

Removed the redundant visible search label while preserving the accessible name. Unified the field and right-hand Search button in a rounded control with a search icon, subtle shadow and light/dark focus treatment. Existing compact-card browser checks passed at 320, 393 and 1280 pixels in both themes (six cases); Preview build passed. Includes clickable-card source revision `54b29b5`.
