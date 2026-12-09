## Metadata and analytics published - November 20, 2026

Production **c8272ecf** is live from Git commit **023e078**. New premium versioned
social artwork, consistent browser/Apple/install icons and a single shared Google
Analytics loader are published across public and generated community pages.
Owner confirmed Enhanced measurement is off. Explicit page views use approved
paths/generic titles and suppress query strings, fragments and referrers; Preview
hosts do not load the Google tag. Privacy disclosure is updated. Keep Enhanced
measurement off. Actual GA dashboard receipt has not been verified.

435 unit tests, production build and seven stubbed-network browser checks passed.
Published production verification passed 30 routes and six assets. Per owner
instruction, did not wait for or run additional Preview acceptance. No snapshots
updated, SQL changed/applied, secrets changed, Android bundle published or Google
Play upload performed. Android/store-asset work remains preserved separately.
See WEB_METADATA_AUDIT.md and qa-evidence/site-metadata-production.json.

# Social previews, icons and analytics â€” November 20, 2026

Shared website/social image: `public/social-preview-v2.png` (1200 x 630, opaque
PNG, 358986 bytes). The original remains available. Main, information, policy
and generated community pages use the versioned URL to avoid stale image caches.
City/weather guides retain their distinct topic images. Shared image alt text now
describes courts, weather, games, groups and game chat accurately.

Every static HTML page and generated community route has ICO and SVG favicons,
an Apple touch icon and the web manifest. Existing icon designs and installed-app
associations remain unchanged. Private activity routes remain noindex and are not
added to the public sitemap.

All pages load `public/site-analytics.js` once. It uses the existing measurement
ID and runs only on production hosts. Explicit page views use approved paths and
generic page titles, without queries, fragments, player names, email addresses,
game/group IDs or invitation tokens. Unknown paths map to `/404`. No analytics
events are attached to chat, report forms or account fields. Existing landing CTA
destinations now strip queries/fragments. Referrer and advertising-signal settings
are restricted in the tag configuration. Privacy policy disclosure was updated.

Owner confirmed GA Enhanced measurement is OFF on November 20. Keep it off,
including history, form and site-search tracking; enabling it bypasses the site's
explicit-event-only design. No Analytics property credentials were accessed and
no dashboard receipt/realtime confirmation is claimed.

Verification: 435 unit tests passed. Production branch-aware build passed. Seven
browser checks passed against the built pages with Google requests stubbed: home,
privacy, community, game, invitation, account and a Preview-host case. Confirmed
one production tag initialization/page view, no sensitive URL values, no Preview
measurement, four icon/manifest declarations and no JavaScript errors. No real
analytics events were sent during these checks. Evidence:
`qa-evidence/site-metadata-browser.json`.

The first unit run reported 434 passes and one migration checksum failure after
Windows checkout altered line endings. Compared all SQL to the frozen release:
normalized contents match for all 31. Preserved original byte hashes and added
normalized hashes; verification now checks canonical line endings without changing
SQL or database state. No migration was applied.

Image made with built-in imagegen, referencing the original social card. Prompt:
premium deep forest-green OpenCourts banner, golden-hour court/net/tennis ball,
existing tennis-ball wordmark, refined white serif headline "Find your court.
Play together.", subtitle "Courts. Weather. Games. Groups.", three outlined chips
"Find courts", "Join games", "Game chat", and "OPENCOURTS.US". Generous safe
margins, lime accents, no ratings, people, download buttons or clutter. Final edit
changed only the third chip from "Group chat" to "Game chat" for feature accuracy.
Exported with Sharp to the social-card size and optimized palette PNG.

This audit does not publish Android artifacts or upload anything to Google Play.

## Pickleball landing-page content improvements — December 9, 2026

Owner feedback: the first pickleball landing pages read too much like feature
descriptions and needed practical information. Expanded their standalone guidance
in `scripts/generate-landing-pages.mjs` and regenerated only the five pickleball
pages. The legacy generator also contains historical tennis definitions, so its
output loop is now restricted to `sport === 'pickleball'`; it must not rewrite
the maintained tennis pages.

Content additions: the hub explains dedicated versus shared courts and how to
interpret mapped attributes; the court-finder page gives a venue-checking and
backup-plan checklist; the weather page explains how wind, radar estimates,
surface inspection, temperature, and daylight affect a real plan; the player
page includes a practical game-invite template and safer coordination guidance;
the Fairfax County page explains first-come access and rotational play, linking
directly to County rules. The hub links to USA Pickleball's official rules for
the standard 20-by-44-foot court dimensions. No live occupancy, court dryness,
reservation, lighting, or safety claim was added.

Sources checked December 9, 2026: [USA Pickleball rules](https://usapickleball.org/rules/),
[Fairfax County Pickleball](https://www.fairfaxcounty.gov/parks/pickleball),
[Fairfax County athletic-court rules](https://www.fairfaxcounty.gov/parks/rules/athletic-courts),
and [Greenbriar Park opening notice](https://www.fairfaxcounty.gov/parks/park-news/2025/new-greenbriar-park-pickleball-courts-now-open).
The county source supports five dedicated courts at Greenbriar and first-come,
first-served access except by permit; rules should be rechecked before a visit.

Verification on branch `feature/pickleball-seo-landing-20261209` (based on
`release/dual-sport-pages-20261208`, revision `9da9ee6`):
`node scripts/generate-landing-pages.mjs` completed; `npm run build:frontend:release`
passed. The build reports the existing large MapLibre chunks (1.11 MB and 552 KB
uncompressed), not a newly introduced dependency. No full test suite, browser
visual inspection, deployment, commit, or push was performed in this content
follow-up. The local static preview at port 8788 serves the rebuilt artifact;
each landing page should be reviewed for content and layout before release.

## Third pickleball SEO/content pass — December 9, 2026

The owner asked for another improvement pass with durable Google indexability in
mind. Rechecked Google's current [people-first content guidance](https://developers.google.com/search/docs/fundamentals/creating-helpful-content),
[spam policies](https://developers.google.com/search/docs/essentials/spam-policies),
[sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/overview),
and [recrawl guidance](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl).
These emphasize useful, original page content and clear discovery paths; a
sitemap or indexing request does not guarantee indexing or continued inclusion.

### Page inventory and intended search intent

| URL | Primary intent / keyword | Title and H1 | Description and conversion destination |
| --- | --- | --- | --- |
| `/pickleball` | Pickleball on OpenCourts; courts, weather, players | **Title:** Pickleball Courts, Weather & Games \| OpenCourts. **H1:** Find courts. Find players. Play more. | Find pickleball courts, compare local weather, and connect with players through games and groups. Explore pickleball with OpenCourts. CTA: `/?sport=pickleball#explore`. |
| `/pickleball-courts-near-me` | Find pickleball courts near me | **Title:** Pickleball Courts Near Me \| Map & Local Conditions \| OpenCourts. **H1:** Find pickleball courts near you. | Find pickleball courts near you with a map and nearby list. Compare mapped details, then confirm access and current rules with the venue. CTA: `/?sport=pickleball#explore`. |
| `/pickleball-weather` | Pickleball weather; best time to play | **Title:** Pickleball Weather & Best Time to Play \| OpenCourts. **H1:** Find a better time to play. | Compare local pickleball forecasts for rain, wind, temperature, and daylight. Check recent radar rain estimates near courts before you play. CTA: `/?sport=pickleball#conditions`. |
| `/find-pickleball-players` | Find pickleball players and games near me | **Title:** Find Pickleball Players Near You \| OpenCourts. **H1:** Find people to play pickleball with. | Find pickleball games, discover nearby players, and explore local groups with OpenCourts Play Together. Sign-in may be required for community features. CTA: `/play-together?sport=pickleball#search`. |
| `/public-pickleball-courts-fairfax-va` | Public pickleball courts near Fairfax, VA | **Title:** Public Pickleball Courts in Fairfax, VA \| OpenCourts. **H1:** Public pickleball courts near Fairfax, VA. | Find public pickleball courts near Fairfax, Virginia. Start with Greenbriar Park’s five dedicated courts and verify current access with Fairfax County. CTA: `/?sport=pickleball&park=greenbriar#explore`. |

Secondary topics are consolidated by intent: public/free/indoor/outdoor/lights are addressed on the court-finder page; wind/rain/best-time topics on the weather page; games/groups/partners on the player page. No separate near-identical URLs are added for those word variations. Each canonical is its listed production URL; each page uses WebPage and BreadcrumbList structured data, source links noted below, a visible FAQ, and sitemap inclusion. Implementation status: built static HTML; deployment/index state pending owner review and release.

All five pickleball pages now include visible, page-specific FAQs (no FAQ
rich-result schema), explicit `index, follow` robots metadata, one H1, valid
WebPage/BreadcrumbList JSON-LD, self-referencing production canonicals,
distinct titles/descriptions, topical links, and sitemap entries. Existing
robots.txt allows crawling. The Fairfax page distinguishes Fairfax County from
the independent City of Fairfax. The map is explicitly non-authoritative for
live access, occupancy, reservations, and court condition.

Fairfax primary sources reviewed December 9, 2026: [Park Authority pickleball
rules and countywide court guidance](https://www.fairfaxcounty.gov/parks/pickleball),
[Park Amenity Locator](https://www.fairfaxcounty.gov/parks/locator), and
[Greenbriar Park opening notice](https://www.fairfaxcounty.gov/parks/park-news/2025/new-greenbriar-park-pickleball-courts-now-open).
The authority page says nearly 90 countywide, not an exact fixed total; the
landing page preserves that wording. Product details were checked against
`src/App.tsx`, `src/PlayTogether.tsx`, `src/services.ts`, and
`functions/api/rain.ts` on this branch.

Verification on `feature/pickleball-seo-landing-20261209` at source revision
`9da9ee6` (uncommitted worktree): page generator and
`npm run build:frontend:release` passed. A local artifact check passed for all
five pages: unique self-canonicals, index directive, one H1, visible FAQ,
sitemap URL, and parseable JSON-LD. Local HTTP checks returned 200 for each page,
`landing.css`, and the app bundle. Existing Fairfax, Los Angeles, and Atlanta
tennis pages compare unchanged against the branch base. The production bundle
continues to report the existing MapLibre chunk-size warning (1.11 MB and 552 KB
uncompressed). Full test suite, browser visual/accessibility review, hosted
Preview acceptance, and live Google index status were not verified.

The suite was updated to include the five new URLs, the already-existing
`/organize-tennis-games` sitemap URL, and the current three CTA links per
landing page. A later complete test run and a fix for the newly generated
pages' missing SVG favicon are recorded in the release checkpoint below.

### Release-readiness checkpoint — December 9, 2026

Confirmed all five public pickleball URLs appear in `public/sitemap.xml` (23
canonical entries total). The generator now includes the shared SVG favicon in
addition to the existing ICO, Apple touch icon, and manifest; all five pages
were regenerated. Focused social metadata, sitemap, shared-icon, and analytics
checks passed (28/28 tests). `npm run build:frontend:release` passed again;
the existing large MapLibre chunks remain the only build advisory.

The full test run reported existing failures in court-browser-cache (2), court
catalog reconciliation (1), and venue court grouping (4); these code paths are
outside the page changes. The sitemap and metadata tests are green. No browser
was available at the prior local preview address `127.0.0.1:8788` during this
checkpoint, so hosted Preview and visual acceptance remain required. The
production release has not occurred, and the site has not been checked for
Google indexing.

The owner authorized Production release conditionally on readiness. The feature
branch `feature/pickleball-seo-landing-20261209` is at `ec8b34a` and has a
working Preview deployment. The first deployment hostname transiently returned
HTTP 404 while publishing; a later deployment hostname returned HTTP 200 for
all five pages, shared CSS, favicon assets, manifest, and sitemap. The sitemap
response contains all five pickleball canonical URLs. Direct visual browser
automation could not run because the local Chrome process failed its macOS
Mach-port sandbox initialization; the Preview HTTP checks did pass.

For release review, an isolated clean clone was created at
`/private/tmp/opencourts-pickleball-production-20261209`, based on current
`origin/main` `0b1496d3d5e02e6388f0ddc320525d71565771e`. The reviewed feature
commit is merged there; the conflicting `index.html` was intentionally kept
from `main` so its already-current homepage social image and metadata remain
intact. The generated landing pages retain their own share images. The 28
focused metadata, analytics, and community checks passed; release TypeScript
and static asset build passed. Full suite: 473 passed, 7 failed in existing
court-browser-cache (2), court-catalog reconciliation (1), and venue grouping
(4) tests; the implementation does not change those code paths. The known
MapLibre bundle-size advisory remains. Production publication and live URL
checks are recorded below when complete.

### Indexing and maintenance handoff

No claim is made that Google has crawled or indexed any URL. After the authorized
release, verify
all five production URLs with Search Console URL Inspection (including its live
test and selected canonical), then submit or refresh
`https://opencourts.us/sitemap.xml`. Monitor Page Indexing and URL Inspection for
crawl, duplicate/canonical, and exclusion reasons. Recheck impressions, clicks,
queries, and returning-index status after publication; update content only when
source facts or product functionality change, and use accurate `lastmod`
values. Repeated indexing requests are not a guarantee. Bing Webmaster Tools
should receive the same live sitemap after publication.

Exact URLs to inspect after an authorized Production release:

- `https://opencourts.us/pickleball`
- `https://opencourts.us/pickleball-courts-near-me`
- `https://opencourts.us/pickleball-weather`
- `https://opencourts.us/find-pickleball-players`
- `https://opencourts.us/public-pickleball-courts-fairfax-va`

Production deployment status and the latest checks are maintained in this
checkpoint. Do not claim indexation before live Search Console verification.

### Production release — December 9, 2026

Published the reviewed static-only Pages artifact from clean `main` at commit
`74b76d0` using the guarded `deploy:pages:assets` workflow. Cloudflare Pages
deployment ID `50d90596-d2cd-46ea-8546-363b9c753474` is Production, branch
`main`, source `74b76d0`; deployment URL:
`https://50d90596.opencourts.pages.dev`. No Worker, database, or native app
deployment was performed. The release contains the five new pickleball pages,
updated sitemap, and the homepage/about/internal sport-selection changes.

Post-deploy HTTP checks on `https://opencourts.us` returned 200 for all five
pickleball landing URLs, `/sitemap.xml`, `/landing.css`, the shared and Fairfax
social preview images, `/favicon.svg`, and `/api/auth/me`. Each landing page's
initial HTML contains its expected unique title, meta description, and
self-referencing canonical. All five exact production URLs are present in the
23-entry live sitemap. Wrangler lists the deployment as the newest active
Production deployment. Search engine indexing has not been verified; submit
the sitemap and inspect the five URLs in Search Console and Bing Webmaster
Tools.

Release verification: the 28 focused metadata, analytics, and community tests
passed; `npm run build:frontend:release` passed. The complete suite had 473
passing and 7 failing tests: two court-browser-cache, one court-catalog
reconciliation, and four venue grouping failures. These failures are in code
paths untouched by this Pages feature and are recorded as existing limitations,
not reported as passing. The frontend build continues to warn about large
MapLibre chunks (about 1.11 MB and 553 KB uncompressed). Preview HTTP checks
passed. Browser screenshot review could not be performed because local Chrome
failed to initialize under the macOS Mach-port sandbox; visual browser QA
remains outstanding. Infrastructure cost impact is limited to existing Pages
static asset hosting and existing application APIs; no paid service or new
backend resource was added.

Release rollback: use the existing Cloudflare Pages deployment history to
restore the prior Production static asset deployment. Do not change the API
Worker route or Worker version as part of a frontend rollback. A sitemap update
does not guarantee indexing; do not report the pages indexed absent Search
Console/Bing verification.

### Dual-sport legal and information-page copy audit — December 9, 2026

Reviewed `privacy`, `terms`, `about`, `play-together-help`, `contact`,
`delete-account`, and `support` against the current website feature behavior.
Privacy, terms, About, and Play Together help had sport-specific language or
share-image alternative text that described tennis alone. Clarified that the
Privacy notice covers tennis and pickleball court discovery, sport selection
stored in browser storage, and the sport attached to created games/groups.
Clarified the Terms scope and game-planning section; updated About metadata and
the help introduction. Updated shared social-image alternative text on these
related pages to describe both sports. No privacy collection, game, court, or
account behavior changed.

Updated source files: `public/privacy.html`, `public/terms.html`,
`public/about.html`, `public/play-together-help.html`, `public/contact.html`,
`public/delete-account.html`, and `public/support.html`. Intentional
tennis-specific guides and city pages remain tennis-specific; the audit found
no stale tennis-only scope wording in them that should be changed.

`npm run build:frontend:release` passed on branch
`fix/legal-pages-dual-sport-20261209`; the resulting source commit is
`b264c17` (`fix: describe pickleball across policy pages`). The feature branch
and `main` were pushed. The guarded static-only Pages release completed from
`main` commit `b264c17` as Production deployment
`08940047-ad62-40f1-a1c3-5bd68e040398` (`https://08940047.opencourts.pages.dev`).
No Worker/API, database, or native app release was performed.

Post-release verification on December 9, 2026 fetched all seven custom-domain
URLs (`/privacy`, `/terms`, `/about`, `/play-together-help`, `/contact`,
`/delete-account`, `/support`): each returned HTTP 200, contained pickleball
copy or dual-sport social metadata, loaded the shared stylesheet, used its
self-referencing canonical, and lacked the old tennis-only social-image alt.
The first `/contact` check briefly returned stale metadata despite the Pages
release hostname being correct; a later direct custom-domain check returned
updated content, and the full seven-URL check then passed. This was a transient
edge response; no additional cache or infrastructure changes were made. The
existing MapLibre large-chunk warning remains. Search indexing has not been
verified. Submit the changed policy/information URLs through the established
Search Console/Bing Webmaster workflows if recrawl is desired.
