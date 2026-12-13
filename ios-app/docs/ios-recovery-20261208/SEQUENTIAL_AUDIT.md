# Sequential app audit — December 8, 2026

User constraint: preserve functionality, authorization and data freshness. This checks the five requested priorities in order; no API, database or website release is included.

## 1. Feed reads

Verified CommunityGameRow uses CommunityGameStatusBadge with default loadsParticipation=false. Correction to the earlier preliminary audit: feed status does NOT issue an extra participation request; only map selection explicitly opts into participation loading for richer waitlist status. Do not remove that map fallback.

Attendance avatars still need per-game /participants reads; feed DTO has counts, not names/photos. Removing those reads would change visible behavior. A future authorized attendance projection requires a separate API change and equivalence tests.

Fixed CommunityGameGoingRow.loadPlayers: pin the existing captured session fingerprint/epoch and reject older load generations/account changes before dispatch and assignment. This adds no HTTP call (authenticatedReadSession captures local session state). Same endpoint, roster and first-three-avatar presentation remain.

## 2. Chat badges

Reviewed API bc66a07 game-chat.ts: the GET response includes availability, series context, viewer identity, unread count, messages and audience. No equivalent per-game unread-only contract exists in that revision. Notification projection=badge is a different contract and cannot replace per-conversation unread counts. Full chat reads retained. Group series badge checks remain serial and are candidates for a separately reviewed API projection; changing concurrency alone would not reduce calls or bytes.

## 3. Navigation and refresh

Initial discovery already loads feed and personal groups concurrently. Pull-to-refresh unnecessarily loaded them serially. Fixed it to await the same two independent operations concurrently. Both still finish before refresh ends; neither endpoint, filter, pagination nor account/access guard changes.

Detail and private list reloads deliberately clear data on account/lifecycle/access changes; host-tool dismissal refreshes server state. Retaining stale private data or skipping refresh could change permissions/freshness, so these were not removed. Initial detail/participation optimization from the previous build remains.

## 4. Images

Public covers use ephemeral uncached transport and async display preparation. Private images have context/session guards; owner-avatar identical in-flight requests already coalesce. No completed private-image cache was added. Cover sharing/removal, profile revision and membership revocation require coordinated invalidation before broader caching. Re-downloads are a known tradeoff, not justification to remove safeguards.

## 5. Functional regression checks

Native source-derived harnesses now include the new Foundation sport models. Court cache test uses the sport-specific key rather than obsolete pre-sport key; production cache code unchanged.

- Account/session/map/chat/discussion/action-lifetime suite: 81 tests passed.
- Native schedule validation: 12 tests passed.
- Court loading/cancellation/cache suite: 7 tests passed after test-key correction.
- Signed-device Debug build passed; log /private/var/tmp/opencourts-audit-native-build-20261208.log.

Local-only combined test worktree: /private/var/tmp/opencourts-dual-sport-audit-20261208, branch test/dual-sport-audit-20261208, API base bc66a07b1a2659258db32b71ae74c7c4e1689d67, src overlay exactly e3471eed9456ba8eb70ab096e912e99782e69abd. BackendPerformanceInvestigation.test.ts copied from native base 147dbc9. Shared node_modules is a symlink to canonical dependencies; no install changed canonical files. This is NOT a deployable checkout.

The first combined run used API-branch stale website map code and observed 208 calls versus expected 26; with the correct reviewed website overlay that check passed. Do not attribute that setup mismatch to the current website.

The older backend performance test expected four SQL statements for two projected pages. Actual current API performs four data reads plus four sqlite_master schema-compatibility checks. The test-only expectation now distinguishes those categories and still verifies 100 map entries, ordering, privacy and exactly four domain data reads. No schema checks were removed or API code changed. This additional overhead remains explicit.

Final functional run result and install evidence are recorded in TEST_RESULTS.md. These local tests exercise real handlers with synthetic SQLite, both sports, group/standalone occurrence edits, DST extensions/cancellation scopes, atomic failure rollback and waitlist/guest capacity research. They do not replace native rendered UI, hosted Preview, real provider/push or physical latency acceptance. No Production readiness claim.
