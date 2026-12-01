# Bell and Inbox loading investigation

December 1, 2026. Initial investigation followed by a local website fix. Nothing deployed.
Follow [deployment architecture](DEPLOYMENT_ARCHITECTURE.md) and
[workflow](DEPLOYMENT_WORKFLOW.md) for separate releases.

## Current website fix — local, unreleased

### Latest verification checkpoint — December 1, 2026

Owner requested the next website acceptance checks and a resumable handoff.
**Hosted Preview still serves the previous website, not this candidate.**
Read-only browser checks returned HTTP 200 for Account, Players, My Games and
Inbox. Preview account metadata reported signed out, with Apple and Google enabled;
enabled configuration is not proof of a completed OAuth login.
Hosted asset names were `index-cHqTpbKM.js` / `index-D9oJ_Gxg.css`. The JavaScript
lacks the candidate's shared mutation event and new shared sign-in label. Settled
hosted Inbox shows the sign-in message without a sign-in action; Players/My Games
show the previous Sign in prompts. Therefore those hosted screens are not evidence
that the new fix passed or regressed. No Production account or API was used.
Read-only observation log: `/private/tmp/opencourts-preview-smoke.log`.

The expanded local candidate suite now passes **12 checks** in 11.9 seconds:
the prior nine plus Inbox 503 recovery, actual local Account logout with session
revocation during a delayed bell read, and foreground actor-change privacy.
The fixture now routes all `/api/auth/*` requests through actual auth handlers,
so logout exercises revocation, not a fake success. The actor-switch case changes
the synthetic session identity behind the fixture cookie; it does not test real
provider login or session issuance. All data is in-memory and external requests
are blocked. No new application change was needed in this verification pass.

Repeated 100-notification measurements remain 1 account + 1 Inbox GET for entry,
focus and focus burst, 27,409 Inbox body bytes in each case. DOM readiness was
942.7 ms with injected 300 + 600 ms delays, not a real hosted latency claim.
Full local result: `/private/tmp/opencourts-website-next-checks.log`.

| Acceptance item | Current evidence | Still needed |
| --- | --- | --- |
| Shared Players/My Games/Inbox prompts, light/dark, focus, Account link | Local browser pass | Repeat on published candidate Preview |
| 100-notification entry, focus and burst sharing | Local actual-handler pass | Repeat signed in on candidate Preview; inspect Network |
| Mark read, bell synchronization, approve/reject | Local actual-handler read plus previous five mocked Inbox regression passes | Real Preview organizer/requester and group-manager roles |
| Hidden/foreground, delayed stale responses and session loss | Local pass | Real Preview browser/background/account lifecycle |
| Logout | Local actual revocation plus delayed-response rejection pass | Real Preview logout and sign-in again |
| Account switch | Synthetic actor transition pass | Two real Preview QA accounts; verify no old rows/badge |
| Network/API failure and recovery | Local 503 then one shared successful read | Candidate Preview browser offline/online without changing backend |
| Apple and Google login | Preview reports both enabled | Complete each provider callback on a Preview QA account |
| My Games map request reduction | Not changed; existing default schedule/detail flow remains compatible | Separate optimization after Inbox hosted acceptance |

**Next agent sequence:** obtain owner authorization for the frontend-only feature
branch publication requested in this session, then follow the current deployment
workflow. Preserve unrelated staged/unstaged native/backend work. A review patch
and 20-source-file SHA256 manifest are prepared at
`/private/tmp/opencourts-website-preview-review.patch` and
`/private/tmp/opencourts-website-preview-manifest.json`; the patch includes the
three new source modules. These are review aids, not a commit or deployed artifact.
Do not include API/migrations/native code in the website candidate, and do not
assume a generic branch build is equivalent to the isolated Preview artifact.
Record the actual candidate source/deployment/asset identity before accepting
hosted checks. Use only Preview QA accounts; do not copy Production credentials
or session cookies. Real approval/join actions may notify participants, so use
confirmed QA recipients and record that scope before exercising them.

Publishing permission was requested because the current workflow says
"Push the feature branch only when authorized." No response, commit, push,
Pages/Worker deployment, migration or remote data mutation occurred during this
checkpoint. Real-account hosted acceptance remains open. Do not mark this work
fully released/tested based only on the 12 local passes.

Documentation refreshed after the owner's App Store readiness question. Website
checks do not establish native distribution readiness; see the
[native release checkpoint](../ios-app/IOS_PERFORMANCE_CURRENT_HANDOFF.md).

Owner authorized fixing the website using the native lifecycle/read-sharing logic.
`src/notification-inbox.ts` supplies one shared in-memory UI snapshot and one
30-second polling owner for bell and Inbox. Concurrent mount/focus requests share
in-flight work. Confirmed full Inbox rows drive both list and unread badge, with
stable-ID deduplication and archived-unread exclusion. No local/session storage,
completed-response request cache, API contract or database migration was added.

`readGameAccount` shares overlapping account reads for Inbox, avatar and welcome
prompt. Each observer still checks cancellation and account revision. Relevant
notification/account mutations invalidate reads before and after; compound Inbox
approval/join/read actions defer refresh until the action finishes. Logout/profile
mutations through Account clear private Inbox state immediately. Hiding the document
clears private rows and invalidates pending work; returning triggers a fresh read.
Delayed old responses cannot restore the old list/badge. Failures clear private
rows rather than showing stale success. Existing notification-change events remain
supported for other website actions. A document navigation still starts fresh.

The shared `SignInNotice.tsx` reuses the Players recovery layout for Players,
Inbox and My Games (message, sign-in icon, button spacing and alert styling).
`SignInLink.tsx` supplies the app's **Sign in or create account**
wording, `/account` destination, icon and existing theme-aware `pt-primary` styles
throughout community sign-in entry points. Shared action aliases now resolve on
the themed `.app` element, so existing higher-specificity interaction rules use
the active palette instead of inherited light colors. This applies consistently
to primary actions; no sign-in-specific color override was added. Profile completion and account/settings
links retain their separate purposes. Inbox now offers this action when no signed-in
account is available, including the recovery state. Native source was not changed.

After fix, the same controlled-latency 100-notification browser probe observed:

| Trigger | Account GETs | Full Inbox GETs | Aborted requests | Inbox body bytes |
| --- | ---: | ---: | ---: | ---: |
| Bell navigation to Inbox | 1 | 1 | 0 | 27,409 |
| One window focus event | 1 | 1 | 0 | 27,409 |
| Two focus events 50 ms apart | 1 | 1 | 0 | 27,409 |

Final measured DOM readiness was 958.8 ms with injected 300 + 600 ms delays.
The baseline was 954.5 ms: these single samples show **no demonstrated reduction
in the serial latency floor**. The proven improvement is fewer requests/payloads
and less duplicated handler work, which should help under load. Removing the
website's account round trip requires a separately reviewed API design; backend
candidate performance improvements still need isolated Preview/live validation.

Validation: frontend Preview artifact build and TypeScript passed (existing
large-chunk warnings). Nine browser checks passed against actual local candidate
handlers: five prior compatibility flows, shared-read measurements, delayed
pre-mark-read response rejection and hidden/session-loss privacy clearing. Tests
use synthetic data, no provider sends and no remote database. The ninth check verifies 390-point light/dark layouts, correct primary colors,
44-point minimum target, keyboard focus, Account navigation and identical Players/
My Games prompt classes. Screenshots were visually inspected:
`/private/tmp/opencourts-inbox-signin-light.png` and `-dark.png`.
Remote Preview, real sign-in and live API/device acceptance remain open. Five existing mocked browser regressions also pass: bell navigation, approval
alert, host approve/reject, group membership approval and bounded Inbox pagination.
Log: `/private/tmp/opencourts-inbox-regression.log`.
No publish, commit or push.
Reports: `/private/tmp/opencourts-web-inbox-fixed-waterfall.json`,
`/private/tmp/opencourts-inbox-fix-browser.log`,
`/private/tmp/opencourts-inbox-fix-build.log`.

The local static preview is `http://127.0.0.1:4174/play-together/notifications`.
It has no connected account API; real sign-in and notifications require the
separately configured Pages/Worker Preview. This local link is not a hosted release.

## Original investigation evidence

## Native iOS finding

The owner's screenshot shows the native bell. `NativeNotifications.swift` already
pauses summary refresh while Inbox is visible and lets Inbox update the badge.
`NativeAccount.swift` shares overlapping notification reads using session epoch,
fingerprint, mutation revision and lifecycle scope. Inbox loading does not first
perform a separate `/auth/me` request. The website results below must not be
presented as native request counts or timings.

Native Inbox clears its rows on entry/lifecycle changes and waits for a fresh full
`games/notifications` response. This protects account privacy but exposes network
and backend latency as a loading indicator. Completed private responses are not
cached. The badge also requests full Inbox data rather than the optional compact
projection. Existing backend investigation found costly read-side waitlist
maintenance and serial notification-category queries; those affect both clients.
See [backend investigation](../ios-app/IOS_BACKEND_PERFORMANCE_INVESTIGATION.md)
and [implementation status](../ios-app/IOS_BACKEND_PERFORMANCE_IMPLEMENTATION.md).
Candidate backend improvements are local, not evidence of live speedups.

Still needed: instrument native bell tap, request start/end and first populated
frame on a signed-in device; compare warm/cold entry and foreground return with
0, 7, 100 and 101+ notifications. Separate server wait from decoding/layout time.
Check cancellation, actor switch, lock/logout, mutation invalidation and badge
consistency before changing cache or lifecycle behavior. No device timing was
captured in this investigation, so the native pause is not yet attributed to a
single cause. Do not weaken privacy clearing merely to hide the spinner.

## Website: reproduced duplicate and sequential reads

`NotificationBell.tsx` and `HostNotifications.tsx` independently await account then
full Inbox. `AccountAvatar.tsx` and `ProfileWelcome.tsx` also check account on
document load. The bell link performs document navigation. Bell and Inbox each
poll every 30 seconds and refresh on focus. Bell has no single-flight or per-load
generation guard; rapid events can overlap and older responses can win.

Local Chromium used recorded Production frontend source `c421441`, built with
installed dependencies, against actual candidate handlers and synthetic in-memory
data. This is not the downloaded live artifact or a Production latency test.
The relevant four components match current source. Remote requests were blocked.
Injected delays: account 300 ms, Inbox 600 ms; 100 synthetic unread notifications.

| Trigger | Account GETs | Full Inbox GETs | Aborted requests | Inbox body bytes |
| --- | ---: | ---: | ---: | ---: |
| Bell navigation to Inbox | 4 | 2 | 0 | 54,818 |
| One window focus event | 3 | 2 | 0 | 54,818 |
| Two focus events 50 ms apart | 6 | 3 | 1 | 82,227 |

The populated heading appeared 954.5 ms after navigation start in this one run,
consistent with the injected sequential 900 ms floor. This timestamps DOM readiness,
not painted frames, a percentile, or real server latency. Bytes are uncompressed
response bodies, not billed network transfer. An aborted browser request does not
prove cancellation of server/database work.

Probe: `tests/web-backend-compatibility.spec.ts`, research test. Passed in 7.8 s
using the isolated static snapshot config. Local report:
`/private/tmp/opencourts-web-inbox-waterfall.json`; log:
`/private/tmp/opencourts-web-inbox-waterfall.log`.
Duplicate-count expectations describe the baseline, not desired future behavior.

## Fix order and acceptance

1. Implemented locally: website shares only in-flight account/Inbox reads and establishes one visible
   Inbox polling owner. Continue testing actor/session transitions, mutations and stale
   completions; clear private data on logout. This reduces duplicate requests,
   payload and backend cost but alone does not remove the sequential latency floor.
2. Independently review/deploy the existing backend candidate through Preview
   validation. Bound waitlist work while preserving offers, expiry and queue order;
   use recorded SQL counts without equating them to D1 billing or live latency.
3. Adopt compact badge reads where useful, preserving newest-100/access/read-state
   semantics. Avoid starting separate badge reads while Inbox owns fresh rows.
4. Consider a reviewed additive authenticated Inbox/viewer/CSRF envelope to remove
   the website's extra account round trip. Do not simply remove authorization or
   parallelize identity-dependent UI without account-consistency checks.

Retest mount, focus bursts, polling, read/approve/reject, failed requests, logout,
actor changes and delayed stale responses. Preserve existing website/API
compatibility flows. Native device timing remains a separate acceptance gate.
No schema migration is proposed by this investigation.

## December 1, 2026 local revalidation

On the current dirty worktree, `npm run build:frontend:preview` passed and
prepared `dist-preview/` with noindex headers, development routes and the Preview
API bridge. Vite reported its existing large-chunk warning. `npm run
typecheck:api` passed. The focused compatibility command
`npx playwright test tests/web-backend-compatibility.spec.ts --workers=1`
passed **12/12** in Chromium after running with the approved browser execution
permission; the restricted sandbox attempt failed before test code ran with
macOS `bootstrap_check_in` permission denied. The passing run used local actual
handlers, synthetic data and controlled delays. It included logout/session
revocation, stale response rejection, hidden/session loss, actor switch, outage
recovery, sign-in layout/themes and actual waitlist/Inbox/chat/map compatibility.
It made no remote API calls or provider sends.

Controlled-latency measurements on this run were one account GET and one full
Inbox GET for initial navigation, one focus event and a two-event focus burst;
each returned 27,409 uncompressed Inbox-body bytes. First visible readiness was
1,022 ms in this run. This single synthetic sample does not establish live server
latency, a statistically meaningful timing change, or any hosted Preview result.
The feature Pages Preview still needs owner authorization to publish the
frontend-only candidate. Once authorized, verify its deployment and asset
identity before real Preview account testing. Existing real-account/provider,
organizer/group-manager action, background/return and network-recovery acceptance
gaps remain open. No commit, push, deployment, migration or remote data change
occurred in this revalidation.
