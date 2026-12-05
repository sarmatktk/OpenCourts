# Shared-time recurring schedules: UI/UX design


December 4, 2026. Revised step 2 design: rolling 26 weeks, extensions and
persistent weekday stops. The website schedule UI is implemented and deployed;
the native iOS implementation is source-only until its separate app release.
This document records the design intent. See the current
[handover](RECURRING_SCHEDULE_HANDOVER.md).
Read the [rules](RECURRING_SCHEDULE_SPEC.md), [worklist](RECURRING_SCHEDULE_WORKLIST.md)
and [handover](RECURRING_SCHEDULE_HANDOVER.md) with this document.

## Creation flow shared by both clients

Keep existing court selection, authorization, visibility, title, format, capacity,
notes and access/no-reservation acknowledgements. Replace only the scheduling
controls and add a review step for the new recurring flow. Do not redesign the
surrounding product or repeat the obsolete public-group visibility wording from
old source: all group games remain approved-members-only.

| Order | Label and control | Behavior |
| --- | --- | --- |
| 1 | Schedule: One game / Repeat weekly | Default One game. Switching modes retains this session's draft values; no writes. |
| 2 | Game date / Schedule starts on | Date-only control, interpreted in court time zone. The recurring date is the inclusive lower bound, not necessarily the first game. |
| 3 | Start time | One local time control used by every selected day. |
| 4 | Court time zone | Existing zone selection; show the human-readable zone and IANA identifier in review. Changing it keeps entered wall date/time but invalidates the previous preview. |
| 5 | Duration | Existing allowed minutes; shared across days. Display the computed end time, including next-day indication when necessary. |
| 6 | Repeat on | Seven independent weekday selections in Monday–Sunday order. Initially select the chosen date's weekday once; subsequent date changes must not silently overwrite an explicit selection. |
| 7 | Number of weeks | Integer field 1–26 with increment/decrement affordances. Avoid a 26-item picker and a precision slider. Default 4 when first entering Repeat weekly. |
| 8 | Schedule summary | Draft rule and estimated count; actual dates/times and confirmed count come from the server preview. |
| 9 | Review schedule | Validate inputs and request preview; never create games from this action. |

All proposed dates must fit the rolling cutoff from the current server preview,
not 26 weeks after a later chosen start. Explain when fewer weeks fit; never
truncate automatically. The server resolves DST and returns the actual cutoff.

The selected weekday set can be temporarily empty while editing. Show inline
feedback when reviewing or leaving that group; do not silently reselect a day.
Week defaults are UI convenience only, not API defaults. One game's existing
submission behavior must remain compatible; recurring review uses the new API.

Helper copy for Repeat weekly:

> Each week is seven days starting on your selected date. All selected days use
> the same time and duration. Schedule up to 26 weeks ahead. You can extend this
> series later.

If the lower bound is Thursday Jan 7, 2027 and Tuesday/Wednesday are selected,
the first week has games Jan 12 and Jan 13. Preview explicitly shows those dates.
For a Wednesday lower bound, Wednesday occurs before the following Tuesday.
Always show actual chronological date order; weekday chips remain Monday–Sunday.

Do not claim an unverified preview is current. Editing any schedule/game input
invalidates the review; stale/in-flight responses cannot replace a newer draft.
Review is associated with the original account, exact draft, and backend plan.

## Review and success

Use a full review page on web and a pushed review screen in the existing native
navigation flow. A scrollable page handles 182 dates better than a small alert.
Existing FocusedConfirmation may remain for small management confirmations if
it passes long-content/focus tests; never nest dialogs or force 182 rows into it.

Reading order:

1. Review schedule heading and “Nothing is created until you confirm.”
2. Game title, court, visibility/access context and shared time/duration/zone.
3. “Every Tuesday and Wednesday at 6 PM for 26 weeks — 52 games.”
4. First game: Tue Jan 5, 2027, 6–8 PM. Last game: Wed June 30, 2027, 6–8 PM.
5. Participation/no-reservation explanation and date-list disclosure.
6. Edit schedule and Create 52 games actions (Create game for one occurrence).

Date-list disclosure says “View all 52 dates.” Once expanded, show the server's
first 20 chronological dates with visible “20 of 52 dates shown” and “Show next
20 dates.” Keep prior pages readable. All dates must be inspectable; do not show
only a sample under an “all dates” label. Announce appended count politely, keep
focus on the load-more control until the final page, then move focus to the
completed count when that control disappears. Never imply completeness after a page error.

Do not require scrolling through every date to enable creation. The user chooses
whether to expand. First/last/count/zone and the shared rule remain visible
without expansion. Primary actions are in normal scroll flow, with no fixed
footer that can cover content or the keyboard. Desktop may add a summary column;
mobile/native stay one column. No forced scroll-to-top after appending dates.

Confirmation creates once. While submitting: “Creating 52 games…”; disable
duplicate confirmation and changes to the pending payload. On acknowledged
success: “52 games created,” then show the series, its first upcoming game and
“View schedule.” One game opens normal game detail. No second creation request
is triggered by returning from detail or reopening the review screen.

Each date keeps its own players, invitations, requests, guests and waitlist.
Creating a game does not reserve courts. Use plural-aware localized strings,
locale-appropriate dates/times and an explicit court zone; avoid UTC in user copy.

## Failure and lifecycle states

| State | User-visible behavior and recovery |
| --- | --- |
| No selected days | “Select at least one day.” Focus the weekday group/first toggle and expose an associated error. Preserve all other inputs. |
| Weeks outside 1–26 or fractional | “Enter a whole number of weeks from 1 to 26.” Focus the weeks field; no preview request. |
| Invalid/past/too-late first time | Specific inline date/time error; no automatic shifting or skipping. |
| DST gap or overlap | Name the actual date and time, e.g. “March 14 at 2:30 AM does not exist in New York because the clocks change. Choose another start time.” Preserve the draft. |
| Preview loading | “Checking dates…” in a status region; no write and no stale date list. Edits cancel/invalidate the old preview. |
| Preview/network error | “Couldn’t check the schedule. Try again.” Keep editable draft. This is distinct from an uncertain write. |
| Unsupported API | “Weekly schedules aren’t available right now. Your draft is saved while you stay here.” Retry availability or explicitly choose One game; never silently downgrade. |
| Definitive create rejection | Explain the server reason, return to the unchanged draft, invalidate review as needed; new review required if inputs or permissions changed. |
| Uncertain creation/apply result | “Your schedule may already be saved. Check it before starting another.” Offer Check current schedule and Retry same submission. Freeze the exact payload/id and actor. Never generate a new request ID automatically. |
| Current schedule check | Reconcile the original submission identity on the server. Opening My Games alone does not prove that an uncertain request was not committed. A read can still be pending/outdated. |
| Stale edit preview | “The schedule changed. Review the latest dates.” Discard confirmation, refresh authorization and versions, retain editable values where safe. |
| Session/account change | Remove private review/results immediately. Pending request remains bound to the original actor; never replay it under another account. Reauthenticate original account to reconcile. |
| Background/foreground | Cancel disposable preview reads and verify current session on return. An already-sent write may still finish; do not equate cancellation of the UI task with rollback. |
| Back/dismiss | Same-screen Edit retains draft. Unsaved exit uses existing discard patterns. Warn before closing an uncertain write; closing must not claim it was undone. |

Draft retention is session-only. Do not introduce cross-account or persistent
storage of notes/private group details. Same-account background recovery can
retain safe draft state; sign-out/account switch clears private visible content.
App termination can lose a local draft or pending identity: never promise recovery
across termination without implementing/testing the required durable mechanism.

## Management flow

Show current actual dates with state, attendance and exception badges. A list
may paginate; no 182-item starting-game dropdown. Opening Manage from a game
selects that eligible occurrence. Otherwise use the first eligible date. Selecting
a row moves to a Change schedule screen; use explicit selected state.

Action: Change date and time / Cancel games. Default scope: This game only.
For new series with original-weekday metadata, also offer:

- This and following games — “Uses the original schedule order.”
- This and following Tuesday games — “Uses the original weekday, even for a
  game moved to another day.” Substitute the selected occurrence's original day.

Use wrapped full-text options, not truncated menu labels. For a moved Tuesday
anchor currently on Friday, show both its Friday actual date and “Originally
Tuesday.” Legacy series omit the weekday scope rather than inventing metadata.

Reschedule uses the anchor's new date/time. Show “Moves selected games by the
same number of calendar days and applies this local start time. Duration stays
unchanged.” Default on: Keep individually rescheduled dates unchanged. Explain
that the anchor itself will change. Do not display recurrence weekday checkboxes
in management: adding weekdays remains outside this release. Stopping a weekday through cancellation
updates the active extension pattern as described below.

Cancellation hides the reschedule fields and preservation toggle. Copy:
“Includes individually rescheduled games in this scope. Past, started and
already-cancelled games stay unchanged.” Confirmation is destructive and names
the count, e.g. Cancel 26 games; never preselect cancellation.

Review summarizes changed/skipped/unaffected counts with actual old→new dates,
zone and skip reasons. Every affected/skipped date is inspectable with pagination.
Examples to verify against the later backend:

| Scenario | Expected review |
| --- | --- |
| 52 untouched Tue/Wed games; move all original Tuesdays to 7 PM | 26 changed; 26 Wednesdays unaffected |
| Same action; one non-anchor Tuesday already moved individually | 25 changed; 1 exception skipped; 26 Wednesdays unaffected |
| Cancel original Tuesdays, including that exception | 26 cancelled; 26 Wednesdays unaffected |
| Single Tuesday moved exactly onto Wednesday's existing start | Reject collision; zero writes |

Never report success from preview. Confirmed success refreshes current data and
states the acknowledged changed count; attendance remains attached to IDs.

## Platform and accessibility specifications

Website: reuse PlayTogetherShell, SiteDateField, existing action tokens and form
styles. Use fieldset/legend for weekdays and modes, real checkbox/radio controls,
full accessible day names and associated errors. Native iOS: reuse NavigationStack,
Form/List, DatePicker, Picker/Stepper and semantic Toggle/Button controls. At
normal sizes weekday buttons may wrap; at accessibility sizes use full-name
vertical Toggle rows. Do not implement weekday selection as tap-only text.

| Check | Design requirement | Implementation verification later |
| --- | --- | --- |
| Small widths | 320px web/compact native width; weekday selections wrap; labels and actions grow vertically | No horizontal page overflow, clipped labels or overlapping controls |
| Text scaling | Relative web units; native body/headline/footnote styles; no Dynamic Type cap or text-shrinking workaround | Web 200% text and native accessibility5 with all controls reachable |
| Targets | At least 44px web and 44pt native; whole day label is selectable | Measure/control-hit checks in actual clients |
| Selection | Check/switch and text state, not color alone | Keyboard Space toggles; native announces weekday and state |
| Focus | Heading on screen transition, first invalid field on error, initiating action on return | Keyboard sequence and actual spoken VoiceOver checks |
| Long content | Scrollable page, append date pages, no nested forced scrolling | Inspect last date and confirm/edit controls at maximum count |
| Themes | Existing green/white and dark lime/green action tokens; visible borders and focus | Contrast and disabled/error state verification on actual UI |
| Reduced motion | No required animation or auto-scrolling to consume a schedule | Reduced-motion navigation remains usable |

Source review of the existing scheduling controls only:

- **VoiceOver PASS:** NativeCreateGame.swift lines 387–417 uses named DatePicker,
  Picker, Stepper and Toggle controls; NativeSeriesManagement.swift lines
  305–334 uses labeled controls and text buttons. No unlabeled custom gesture
  controls occur in these excerpts. This is not a whole-view or new-feature audit.
- **Dynamic Type PASS:** the same excerpts use system/default styles and
  `.font(.footnote)`, with minimum rather than fixed button heights. This is a
  source-pattern result for these excerpts only, not accessibility5 runtime proof.
  Assumption: no inherited Dynamic Type restriction; ancestor/style code outside
  these excerpts was not audited.

The new weekday/review screens do not yet exist in SwiftUI, so their source and
spoken/device acceptance cannot pass until step 8. Native state transitions and
selection must be verified through XCUIAutomation and VoiceOver, not inferred
from an HTML prototype. Step 7 likewise verifies the real website.

Apple documentation consulted through Xcode DocumentationSearch: semantic
[accessibility labels](https://developer.apple.com/documentation/swiftui/view/accessibilitylabel(_:)),
[Dynamic Type sizes](https://developer.apple.com/documentation/swiftui/dynamictypesize),
and [large content viewer guidance](https://developer.apple.com/documentation/swiftui/view/accessibilityshowslargecontentviewer()).
The large content viewer does not replace proper scaling.

## Review artifact and step 2 gate

[Interactive local prototype](design/recurring-schedule.html) illustrates the
scheduling portion, review, long-date pagination, errors, uncertain submission
and management scopes. It uses fixed synthetic Jan 5, 2027 fixtures, not an API
or reusable date generator. It makes no requests and creates no games. Surrounding
court/game fields are illustrative; native controls are specified above, not
implemented by the browser rendering.

The gate is a consistent, reviewable flow with specification-matched examples
and local layout/interaction checks. Owner visual acceptance, actual product
accessibility, native runtime and hosted integration remain later gates. Record
exact prototype checks and evidence in the handover before marking step 2 done.

## Extend series and stop-weekday revision

Offer Extend series on authorized active series management. Show the saved
weekday pattern/shared time/court/zone, original covered-through date, current
rolling cutoff and Additional weeks (1–26). Review shows ONLY added dates/count,
first/last added game, new covered-through boundary and unchanged existing games.
Use the same expandable/paginated date review as creation. Confirm action:
Add 26 games, not Create new series. Keep the existing series/chat destination.

The prototype extension scenario uses captured July 6, 2027, after the initial
26-week Tue/Wed schedule. Adding 13 weeks adds 26 games July 6–September 29;
adding 26 weeks adds 52 through December 29. The series lifetime may now reach
52 weeks, but newly scheduled dates still fit the current 26-week horizon.

If Tuesday was stopped, the extension preview shows Wednesdays only. The prototype
has an explicitly labeled fixture checkbox for this state, not a real pattern
mutation. No-room, stale revision, closed/zero-day state and expired coverage
require clear recovery. Do not silently restore weekdays, recreate cancelled
last dates or backfill elapsed periods. Expired coverage requires an explicit
restart design, not an automatic jump to another starting week.

On Cancel this and following Tuesday games, confirmation must say:
“Cancel 26 Tuesday games and stop Tuesday in future extensions. Wednesday games
stay scheduled.” Show actual affected dates, exceptions and skipped past games.
One-date cancellation does not stop the weekday. Whole-future cancellation closes
extension, and stopping the final active day closes the series as well. This is
cancellation with history/notifications retained, not permanent record deletion.

Reuse the same session, exact-body retry, stale-plan and accessibility rules for
creation, extension and weekday-stop review. No new actual-client acceptance is
claimed by prototype checks. The handover records revised artifact identities.

## Existing-series preparation and standalone availability

Step 5's localhost API now supports explicit legacy adoption; the following
website/iOS screens still need implementation in steps 7–8. Extend on an old
series first opens “Review existing series.” Select a saved game whose court,
duration, capacity, title and notes should be used for future additions. Show
the inferred first original date, shared time, weekday and covered-through period.
List every saved original position beside its current date, cancellation and
exception state. Explain that existing attendance, invitations and conversation
remain attached to the same games.

If saved non-exception positions disagree, or every game has moved, ask the
organizer to enter the original first date/shared time. Label this “Original
schedule confirmed by you”; do not imply it was recovered from stored history.
Review the complete original-versus-current list, then confirm “Use this schedule
for extensions.” After successful adoption, open the ordinary extension preview
with its current version. Adoption itself adds no new games. Changed source data
or lost authority returns to review; uncertain outcomes retry the same request ID.

Incomplete identities need a separate repair review. Ended/expired series show
that a restart is unavailable in this release; no catch-up dates are invented.
For a one-date repeat, show “This creates one game. An extendable series needs at
least two dates.” Preserve the standalone game's chat and show extension as
unavailable. Do not promise extension for a one-date selection. These are design
requirements, not claims that actual client screens or accessibility were tested.

## Oversized selection recovery (step 6G3 design; implementation remains steps 7–8)

Cancellation/rescheduling confirmations currently allow at most 512 candidate
upcoming games. This is a per-operation safety bound, not a limit on series
history. The server reads a 513th candidate and rejects the whole plan. Show the
server error without presenting a confirmation, success toast or partial count.
Keep the intended action and scope visible. A 409 can also mean a stale revision;
clients must not interpret every 409 as a size error or parse English error text
as a stable API code. Structured error classification is a remaining API/UI gate.

Offer “Review a smaller selection” and “Back to series.” Returning to the series
reloads current version and management pages. Keep original weekday/position
beside actual moved date; candidate scopes use original position, not the current
chronological sort. The user explicitly selects a new anchor or supported scope,
then requests a fresh preview and reviews every affected date before confirming.
Do not reuse the old plan hash/request body for a changed selection. An uncertain
outcome retries the exact submitted confirmation and request ID first.

A later anchor changes the operation's meaning: say “Earlier games stay
scheduled” and show the boundary. For weekday stops also say that this weekday
will be excluded from future extensions even though earlier scheduled dates
remain. Future cancellation closes extension after its reviewed changes; do not
claim the complete series has been cancelled when an earlier prefix remains.
Single-game cancellation leaves the repeat weekday enabled. Keep cancellations
and history available after every successful action.

A narrower weekday selection may fit when a full future selection does not.
Offer it as an explicit alternative only after the user selects it and a new
preview succeeds. Do not silently substitute it or automatically issue seven
weekday operations. Separate confirmations are separately committed: refresh
version and summary after each, and retain already completed results if a later
operation fails. A single all-or-nothing multi-batch operation is unavailable.
If no useful supported selection fits, explain the limit and return to the
series; never invent an endpoint, delete history or create a replacement series.

Changing selection clears old affected-date lists and confirmation affordances.
While loading, disable submit; on stale version, permissions loss or network
failure, show recovery inline and announce it accessibly. Shared web/iOS copy:
“Too many games for one change. Review a smaller selection. Nothing has changed.”
Use the last sentence only for a definite rejected preview/apply; a network
failure with an unknown outcome must say the outcome is being checked instead.
Rendered, VoiceOver/Dynamic Type, browser and device acceptance remain pending.
