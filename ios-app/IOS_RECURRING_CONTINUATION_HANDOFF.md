# iOS recurring schedule continuation — December 4, 2026

Native worktree: `/private/tmp/opencourts-ios-website-parity-20261204`.
Branch: `feature/ios-website-parity-20261204`.
Base: `e7ee5ae10aefc00e2ece915bdeb0a31104dee4bf`.

The native changes are preserved in this worktree, including creation, review,
modern management, continuation/adoption, group request styling and feed updates.
They remain uncommitted here. On December 4, the iOS source changes were also
restored into the active Xcode checkout on
`feature/ios-performance-reconciled-20261201` at the same base. The original
feature worktree remains untouched as a recovery copy.

After restoration, Xcode BuildProject succeeded and RunProject launched the app
in the selected iPhone simulator. This verifies compilation and launch only;
actual recurring-schedule requests and write/recovery flows were not exercised.

This continuation tightened `NativeSchedulePreview.validateNext` to reject
premature terminal pages, terminal-count/cursor disagreement, creation ordinal
gaps, incorrect cursor positions and changed preview metadata. Extension pages
continue to use page positions separately from lifetime ordinals and may retain
gaps in lifetime ordinals. Invalid responses use the existing changed-preview
recovery error instead of leaving review stranded with incomplete dates.

Validation: `zsh ios-app/PerformanceTests/run-schedule-validation.sh` passes all
8 Swift Testing checks against the unchanged production model file via a temporary
Swift package. These are model checks, without live credentials or network writes.
The runner places package/module caches under `/private/tmp` because the default
module cache is inaccessible in the sandbox. `git diff --check` passes.

The open canonical project also passed Xcode BuildProject, but that does not
validate these isolated source changes. The isolated candidate generic iOS Simulator build also passed after retrying
with package-cache access. Log:
`/private/tmp/opencourts-ios-parity-continuation-build.log`. The initial sandbox
attempt stopped during package resolution, before compiling the candidate. The earlier candidate build log
`/private/tmp/opencourts-ios-parity-build.log` records the previous agent's success.

Next: validate the candidate in simulator, then exercise actual native transport,
creation/complete pagination/confirmation, extension, adoption, scope review,
stale/revoked-session and uncertain-response recovery. VoiceOver, Dynamic Type,
physical device and cross-client acceptance remain open. Do not treat model
checks or a build as runtime acceptance. Keep native changes in this owning
worktree; do not switch the canonical checkout or copy these files into it without
an explicit owner request. No service deployment or store release is part of
this continuation.

## Simulator installation follow-up

The initial generic simulator build had code signing disabled and the installed
app reported secure session storage failure. Rebuilt for the running iPhone 17
simulator with ad hoc signing enabled; build succeeded. Log:
`/private/tmp/opencourts-ios-parity-signed-build.log`. Installed and launched
that candidate on simulator `7B4B4A6F-FF94-4022-8970-75FED991A531`, PID 41200.
Device interaction confirmed account restoration and the new Repeat weekly switch
in Create game. The candidate project was opened in Xcode. The canonical source
still contains the old 12-week form; running that original project reinstalls the
old app. Use this worktree's `ios-app/ios-app.xcodeproj` for candidate runs.

## Nonmember group count follow-up

Added the existing `NativeMemberCountBadge` to `CommunityPublicGroupSummary`
in `PlayTogetherView.swift`. Discovery rows and the membership detail header
already render the optional aggregate, but the nonmember group summary omitted
it. Reuses the API's active-member aggregate without fetching member identities.
No membership permission, API or database change. Unknown counts stay omitted.
Signed iPhone 17 simulator build succeeded; log
`/private/tmp/opencourts-ios-member-count-build.log`. Installed and launched
candidate PID 41921. `git diff --check` passes.

## Compact location/count follow-up

Shared `NativeGroupLocationAndCount` now displays location at leading and the
member badge at trailing in one horizontal row, falling back to a multiline
location and trailing badge on the following line when their ideal widths do
not fit. Used by membership detail header and public nonmember summary.
Uses ViewThatFits rather than truncating long locations to retain the badge.
Signed simulator build passes; log
`/private/tmp/opencourts-ios-group-location-build.log`. Whitespace checks pass.
Installed after read-only device capture confirmed no edit form remained;
launched candidate PID 42418. No group data changed.

## Expandable group description follow-up

Member and public group summaries now use `NativeExpandableGroupDescription`:
three lines by default, Show more/Show less for overflowing text, reset on text
change, full text retained and no data writes. Intrinsic text-height measurements
hide the expand control for descriptions that already fit. Font remains scalable;
there is no fixed point-height that clips larger text.
Device verification of the compact header caught the adaptive Label member
badge compressing; changed its contents to explicit image/text HStack with
horizontal ideal sizing to retain the full count. Signed simulator build passes
with log `/private/tmp/opencourts-ios-group-description-build.log`;
`git diff --check` passes. Installed/launched candidate PID 42818.

## Advancing schedule cutoff pagination fix — December 4, 2026

In native product worktree `feature/ios-website-parity-20261204` at base
`e7ee5ae10aefc00e2ece915bdeb0a31104dee4bf`, removed strict `horizonLocal`
equality from shared creation/extension page validation. This display cutoff
advances with server time; the unchanged plan hash, count, timezone, boundary
ordinals, cursor and duplicate/order checks continue protecting review integrity.
The new advancing-cutoff regression failed before the change and passed afterward;
changed hashes still fail for both creation and extension. All 10 Swift Testing
checks pass (`/private/tmp/opencourts-cutoff-after-test.log`). Signed iPhone 17
simulator build succeeded (`/private/tmp/opencourts-ios-cutoff-build.log`).
Prior model/test snapshots are in `/private/tmp/opencourts-cutoff-fix-before`.
Existing staged index remains empty; prior native edits and untracked files were
preserved. No commit, push, API, website or store release. Candidate is built in
`/private/tmp/opencourts-ios-parity-derived/Build/Products/Debug-iphonesimulator`.
Not installed over the running review form to avoid discarding the user's draft.

## Modern management fallback regression — December 4, 2026

The schedule entry point incorrectly required creation and preview capabilities
before opening management. Management and extension now use their own advertised
capability flags, so a partial capability rollout does not route existing
recurring schedules into the legacy manager. The modern schedule reader also no
longer treats every HTTP 409 as a signal to load the legacy manager; that
fallback could hide the modern API response and surface the legacy message that
the new management flow is unavailable.

Xcode BuildProject passed after the change (log:
`/var/folders/f9/zp9bxcn162s728_11yqvm6d00000gn/T/ActionArtifacts/7B7B3A26-41C0-404D-8BCC-53E04BD3FAA3/BuildProject/BuildProject-Log-20261204-210907.txt`).
`git diff --check` passed. No live dev-server request or install was performed;
confirming the specific capability payload and runtime behavior remains open.

## Extension week selector bound — December 4, 2026

`NativeSeriesContinuationView` now sets the Stepper's upper bound from the
calculated extension limit, clamps the selection after the limit loads or
changes, and disables review when no additional weeks fit. The displayed
maximum and the selectable maximum stay aligned. An outside-window response
retains the user's originally requested count in its error message. Build
succeeded (`/private/tmp/opencourts-extension-stepper-build.log`),
`git diff --check` passed, and the candidate was installed/launched on iPhone 17
simulator `7B4B4A6F-FF94-4022-8970-75FED991A531` (PID 61903). No schedule changes
were submitted.

## Extension limit callout — December 4, 2026

The maximum-weeks guidance is now a semibold orange callout with a calendar
symbol, soft orange fill and border. The icon is hidden from VoiceOver and the
message is exposed as one combined element. Build succeeded
(`/private/tmp/opencourts-extension-callout-build.log`); `git diff --check`
passed, and the updated candidate was installed/launched on the same iPhone 17
simulator. No schedule changes were submitted.

## Git source release checkpoint — December 5, 2026

Prepared the iOS source changes from the shared checkout in isolated branch
`release/ios-schedule-source-20261205`, based on
`e7ee5ae10aefc00e2ece915bdeb0a31104dee4bf`. The shared checkout and its index
remain unchanged. The source scope includes the native 1–26-week schedule flow,
continuation/review and supporting native UI/API changes, plus the associated
iOS handoffs and validation fixtures; no website, Worker/API, or migration source
is included.

Verification on the matching source: Xcode project build passed (18.2 seconds).
`bash ios-app/PerformanceTests/run-schedule-validation.sh` passed all 12 Swift
Testing cases. `git diff --check` passed. This checkpoint authorizes and records
Git source publication only; it is not an App Store/TestFlight upload or device
acceptance. No signed binary or store release is performed here.

### Git publication — December 5, 2026

Committed the isolated iOS source as `c01d30f4e72bcf7aa37f04022f86e142ce19d6cb`
(`Add native 26-week recurring schedule flows`) on
`release/ios-schedule-source-20261205`, then pushed that branch to
`origin/release/ios-schedule-source-20261205`. The branch is clean and tracks its
remote. It is available for review at
https://github.com/sarmatktk/OpenCourts/tree/release/ios-schedule-source-20261205.
This is source publication only. It does not merge into `main`, submit a signed
binary, or publish to TestFlight/App Store; those platform acceptance/signing
steps remain separate.
