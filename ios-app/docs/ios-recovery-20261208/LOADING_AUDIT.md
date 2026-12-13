> Follow-up completed: see [SEQUENTIAL_AUDIT.md](SEQUENTIAL_AUDIT.md). Correction: feed status badges use feed data; extra participation reads are opt-in for map selection.

# Native loading audit — December 8, 2026

Source review only; no phone latency measurements, Instruments trace or private account/network payload inspection. Follow Apple's xctrace guidance for future profiling with synthetic data. Preserve behavior, permissions and freshness; do not optimize by dropping visible features or access checks.

## Fixed in this candidate

NativeGameParticipation.load previously serialized participation, participants, requests, waitlist, guests, duplicate detail and final participation. Authorized independent reads now overlap after the initial participation gate. Final permission revalidation still occurs after all results and before publishing private data. Initial detail comes from the parent; mutation success/error recovery still requests fresh game details. Maximum initial owner/group-member reads drop from seven to six, with three dependent network stages instead of seven. Non-members skip the same protected routes as before. No persistent cache, stale private state, API change or retry policy introduced.

## Other findings retained for follow-up

| Area | Evidence | Implication / next verification |
| --- | --- | --- |
| Feed cards | PlayTogetherView NativeGameStatusBadge and NativeGameGoingPlayers issue per-game participation/participants reads | Potential request multiplication on long feeds. Measure visible-row requests with synthetic fixtures; only replace with equivalent authorized projections. |
| Chat badges | CommunityDetailView.loadChatUnread and NativeGroupUpcomingGamesSection.refreshSeriesUnreadCounts request chat pages; series calls serial | More data and latency than unread-only projections. Confirm deployed API supports an equivalent projection before changing contract. |
| Navigation / refresh | CommunityDetailView.load clears detail; NativePagedStore.load clears first page, on returning view tasks reload | Visible spinners may recur. Preserve account/access invalidation; test same-account refresh before retaining stale content. Left unchanged. |
| My Games map | NativeGamesMapLoader uses mapGames projection, bounded two-request fallback for older API | Projection already prevents normal per-game details. Keep backward-compatible fallback and permission validation. |
| Court screen | OpenCourtsStore launches courts/weather/alerts with async let; rain follows courts | Independent loads already overlap. Rain depends on returned courts; do not remove dependency. |
| Search | Location suggestions debounce 350 ms | Avoids requests per keystroke. Retain cancellation and query guards. |
| Images | Public group covers use ephemeral uncached requests; private photos remain scoped to visible controls | Revisits may redownload. Caching needs explicit invalidation/removal/access tests; do not add shared private-image cache as a shortcut. |
| Session reads | NativeSessionReadCoalescer keys captured session reads | Existing protection against duplicate identical in-flight reads. Do not replace with cross-account cache. |
| Timeouts | API sessions use 20-second request timeouts | Sequential requests can amplify perceived waiting; reducing deadlines would change failure behavior, so unchanged. |

## Acceptance remaining

Use synthetic organizer/member/non-member accounts; exercise initial detail, refresh, mutation success and lost-response recovery, permission revocation mid-load, account switch, background/cancellation, guests and waitlist. Record actual request counts and timings with latency injection. Package tests currently cover sport contracts, not participation concurrency; compilation alone does not establish full behavioral equivalence. No hosted or Production acceptance claimed.
