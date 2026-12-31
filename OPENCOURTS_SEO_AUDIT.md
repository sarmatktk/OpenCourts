# OpenCourts SEO audit

December 31, 2026 · Website audit and local implementation

## 1. Executive summary

Prioritize the existing court finder, city guides, and weather guides. The available Search Console export records **4,057 Google Web impressions and 29 clicks** from October 9 through December 28, 2026. The homepage earned 12 clicks and the after-rain guide earned 8. Los Angeles, Dallas, Atlanta, and Miami tennis guides earned 1, 1, 0, and 0 clicks respectively despite each recording more than 400 impressions. Use page-filtered query data to understand these gaps before expanding geographic coverage.

This candidate improves Fairfax court search snippets, corrects a changing Fairfax County pickleball count, makes public Play Together metadata describe both sports, connects the homepage’s structured data to the site operator, and excludes the account-deletion instructions from search. Existing routes, layout, map and court data logic, community flows, authentication, and API contracts were preserved. Work is local.

## 2. Current strengths and site inventory

- React 18, Vite, TypeScript, MapLibre GL, and a service worker deliver the interactive site. Cloudflare Pages serves static assets. A separate Cloudflare Worker handles same-origin `/api/*`. The guarded frontend build emits HTML for existing community URLs. The isolated Preview build adds a scoped API bridge and a sitewide noindex header. See [deployment architecture](docs/DEPLOYMENT_ARCHITECTURE.md) and [workflow](docs/DEPLOYMENT_WORKFLOW.md).
- The live XML sitemap is readable and its 24 listed URLs responded directly with HTTP 200 and matching self-canonicals. Live robots.txt allows general crawling and declares the sitemap. Six representative URLs returned 200 with both Googlebot and Bingbot user-agent strings. These requests verify HTTP responses from this environment. Search-engine fetch, rendering, and indexing need console verification. The stable Preview alias returned `X-Robots-Tag: noindex, nofollow`. HTTP apex redirected to HTTPS. `/index.html` and the sampled Dallas `.html` alias resolved to their clean paths. The old tennis-player guide redirected to the organizer guide.
- Initial HTML contains readable text and one H1 on the sitemap’s static pages. It includes official sources, named places, court-map links, and existing guide-to-guide links. Existing local guides cover Fairfax tennis and pickleball, plus Los Angeles, Atlanta, Dallas, Miami, and Miami Beach tennis. Existing nonlocal static content includes the pickleball hub, court finder guide, weather guides, player guide, tennis organizer and doubles planner, About, Contact, Support, Help, Privacy, Terms, and account-deletion instructions.
- Public JavaScript entries are the root finder and Play Together games and groups. Account, player discovery, personal feed, creation, invitations, details, notifications, and series management use separate generated shells with noindex. The Players route requires sign-in for directory access in the existing product. Public game/group visibility and private activity access remain governed by the application and API.
- Sampled static pages have individual title and description tags, canonical URLs, social cards, meaningful H1s, and headings that group venue details and practical advice. Representative images already have informative alt text or appropriate decorative treatment. WebP hero assets and hashed bundles help delivery. A Bing verification file is tracked in source.

## 3. Confirmed issues and technical assessment

| Finding | Evidence and implication |
| --- | --- |
| Public community snippets were tennis-only | Production games and groups HTML described tennis. Source also overwrote those titles after JavaScript started. Both sports now appear in the public titles and descriptions, and the generated titles survive rendering locally. |
| Homepage and public community content needs JavaScript | Their live initial HTML has no H1 or main text, while static guides expose headings, links, and copy immediately. Google can render JavaScript but discovery and indexing can depend on rendering and resource availability. Bing should be checked independently. |
| Account-deletion instructions occupied a sitemap slot | The live page was indexable and the export recorded three impressions. The local page uses noindex and is removed from the XML sitemap. Its existing URL, instructions, and canonical remain available for support. |
| Fairfax metadata and facts needed refinement | The tennis title split focus between courts and community. The pickleball guide presented a countywide count that differed from dated County notices. The local candidate uses verified venue details and points users to the county locator. |
| Court cards and park selections lack standalone document coverage | City guides deep-link to finder state such as `/?park=greenbriar#explore`. The inspected source has no standalone court route, and a sample `/court/…` returned 404. Search engines can discover named facilities through static city guides. |
| Finder URL variants share one canonical | Sampled sport and search query variants returned 200 with the root canonical. Preserve that consolidation for UI states. Where location or facility content deserves indexing, use a substantive guide with its own URL and text. |
| Invalid paths and entity identifiers need separate treatment | Random root and community paths returned real 404s. Existing generic game/group shells accept query-driven entities and return shell HTML. The underlying entity may be absent or inaccessible and the shells already use noindex. |
| Internal links work in the reviewed sample | Probed 79 unique internal and selected municipal URLs from static HTML. Internal destinations returned 200 after redirects. Four Atlanta municipal URLs blocked CLI checks with 403. The official tennis and pickleball list pages were available through search research. Treat the other two as unverified, and confirm in a normal browser before editing. |
| The WWW hostname did not resolve from this environment | Apex is the published canonical. Check owner DNS and incoming links before deciding whether to add a WWW-to-apex redirect. |
| Indexation and Core Web Vitals require owner verification | Search Console export proves historical visibility for reporting rows. It does not establish current index status, crawler-selected canonicals, or rendering success for all URLs. Mobile field LCP, INP, and CLS remain unavailable. The PageSpeed Insights endpoint returned a quota error during the mobile check. The release build emitted an app bundle about 165 kB gzip and a separate MapLibre bundle about 307 kB gzip. Measure actual startup and interaction cost before changing loaders. |

Keep important internal destinations in plain `<a href>` links. Several guide footer and related links already work without JavaScript. City-to-guide cross-links and links from any approved editorial surfaces are preferable to sitemap-only discovery. Leave authenticated URLs crawlable where a crawler needs to see a noindex directive. Access controls must enforce confidentiality independently. The reviewed signed-out HTML shells and auth response supplied no player or CSRF data. This was a limited smoke check, not an audit of every endpoint.

Google recommends testing rendered HTML, crawlable links, and resources in URL Inspection. Keep one consistent canonical in initial and rendered HTML. Submit only preferred indexable URLs and update `lastmod` for significant page changes. Use Bing URL Inspection and Site Explorer for Bing’s separate crawl and index view. [Google JavaScript SEO](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics) · [Canonicalization](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls) · [Sitemaps](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap) · [Bing Webmaster Guidelines](https://www.bing.com/webmasters/help/webmaster-guidelines-30fba23a) · [Bing Site Explorer](https://www.bing.com/webmasters/help/site-explorer-c680da37)

### Structured data

| Type | Assessment |
| --- | --- |
| WebSite | Existing homepage site-name graph has the canonical URL and OpenCourts name. Kept it on the homepage. |
| Organization | Added Big Data Analytica LLC, the operator already identified on the About page and policies. The WebSite and WebApplication refer to it as publisher. |
| SoftwareApplication | Existing WebApplication is an applicable subtype and describes the free web tool. Google’s software-app rich result requires an offer and a review or aggregate rating. The existing graph supplies the offer and there is no verified rating to add. |
| BreadcrumbList | Existing city and organizer graphs support the real navigation hierarchy. Keep consistent with canonical URLs and user-visible page relationships. |
| SportsActivityLocation | A possible Schema.org type for an independently described real venue. These guides cover multiple venues and OpenCourts is not their operator. Any venue markup would need accurate, visible facts and a stable entity identity. Google has no dedicated court rich-result type in its search gallery. |
| FAQPage | Existing guides have visible FAQs. Google restricts FAQ rich results to authoritative government and health sites. Keep useful answers for readers. |

The local artifact check parsed every sitemap JSON-LD block and checked publisher references through the metadata tests. Hosted rich-result and crawler validation are open. [Site names](https://developers.google.com/search/docs/appearance/site-names) · [Organization](https://developers.google.com/search/docs/appearance/structured-data/organization) · [Software app](https://developers.google.com/search/docs/appearance/structured-data/software-app) · [Breadcrumbs](https://developers.google.com/search/docs/appearance/structured-data/breadcrumb) · [FAQ](https://developers.google.com/search/docs/appearance/structured-data/faqpage) · [SportsActivityLocation](https://schema.org/SportsActivityLocation)

## 4. Target keywords and search intent

Competition and value below are qualitative judgments from sampled results and product fit. The December 30 Search Console workbook’s Queries and Pages tabs are separate aggregates. The impressions shown are for OpenCourts in that export period. Market volumes, keyword difficulty scores, Bing impressions, live tool rankings, and conversions were unavailable. A separate December 3 keyword CSV provided a secondary snapshot with an unclear reporting window and is excluded from comparisons.

| Priority | Keywords and variants | Intent, competition, and value | Observed Google evidence |
| --- | --- | --- | --- |
| High | tennis courts near me, public tennis courts near me, tennis court finder, free tennis courts, tennis courts with lights near me | Immediate court discovery. High competition from maps, city parks, and directories. Strong product fit. Use free and lighted only where verified. | 87 impressions at average position 13.61 for “tennis courts near me” and 32 at 9.12 for “public tennis courts near me.” Both had zero clicks. |
| High | tennis courts in Atlanta, Dallas, Fairfax VA, Los Angeles, Miami and Miami Beach | Local planning. Official venue pages and established directories compete. Original guidance about access, fees, lights, and nearby alternatives adds value. | “Tennis courts in Dallas” had 42 impressions and “tennis courts in Atlanta” had 35. “Public tennis courts Miami” had 65 and “Miami Beach tennis courts” had 63. All had zero clicks. |
| High | pickleball courts near me, pickleball court finder, outdoor pickleball courts, free pickleball courts | Find somewhere to play today. High competition from map results, Pickleheads, and public authorities. The map plus weather is a strong match. | Broad “pickleball near me” had 17 impressions, zero clicks. Court page had 13 impressions, zero clicks. These rows are independent. |
| High | tennis weather forecast, best time to play tennis today, tennis courts after rain, tennis court weather app, pickleball weather forecast, best time to play pickleball | Choose a playing window. Generic forecast competition is high. Sport-specific wind, rain, and drying intent has a better content fit. | After-rain guide recorded 376 impressions and 8 clicks. “Pickleball weather” recorded 6 impressions and zero clicks. |
| Medium | tennis game organizer, tennis game organizing app, tennis match organizer, tennis scheduling app, organize tennis games, tennis doubles organizer, tennis group management tool | Tool evaluation. Established scheduling and league platforms compete. Weekly scheduling, invitations, and the doubles planner make this attractive despite limited evidence. | Organizer page recorded 24 impressions and zero clicks. |
| Medium | find tennis players near me, tennis hitting partner app, tennis meetup app, tennis community app, tennis players in Fairfax | Find people for a casual match. Competition from community products, clubs, and meetup platforms. Value depends on local participation and clear sign-in expectations. | Play Together had 94 impressions and 1 click across queries. |
| Medium | pickleball game organizer, pickleball organizing app, pickleball scheduling app, organize pickleball games, pickleball group management tool, pickleball doubles organizer | Organize casual or recurring play. High competition from specialist schedulers. Show supported scheduling and invite flows with real examples. | No dependable query-level demand estimate in the available sample. |
| Medium | pickleball meetup app, find pickleball players near me, pickleball player finder, pickleball games near me, pickleball games in Washington DC | Find partners or nearby games. Existing local data coverage and current public games determine whether a landing page satisfies intent. | Player guide recorded 81 impressions and 2 clicks across queries. |

## 5. Existing page-to-keyword mapping

| Existing path | Primary target | Visitor outcome |
| --- | --- | --- |
| `/` | Tennis court finder, public tennis courts near me, tennis and pickleball courts | Search by city or ZIP, compare court details, open the map and check weather. |
| `/pickleball` | Pickleball courts, games and playing conditions | Sport overview that leads to the more specific existing guides. |
| `/pickleball-courts-near-me` | Pickleball courts near me, outdoor pickleball courts | Open the pickleball map and understand what the listed details mean. |
| `/find-pickleball-players` | Find pickleball players near me, pickleball player finder | Learn how games and groups help people connect and when sign-in is needed. |
| `/organize-tennis-games` | Tennis game organizer, tennis scheduling app, tennis doubles organizer | See scheduling and invitations, try the existing doubles rotation planner, then enter the existing game flow. |
| `/play-together` and `/play-together/groups` | Local tennis and pickleball games, tennis and pickleball groups respectively | Enter the relevant existing public community surface. Keep sport and filter states consolidated. |
| `/best-time-to-play-tennis`, `/tennis-courts-after-rain`, `/pickleball-weather` | Tennis playing forecast, recent rain and drying, pickleball wind and rain respectively | Plan a playing window and decide what to check at the court. |
| `/public-tennis-courts-fairfax-va`, `/public-pickleball-courts-fairfax-va` | Public tennis courts in Fairfax VA, public pickleball courts near Fairfax | Compare named parks and access rules. Keep the two sports distinct. |
| Existing Los Angeles, Atlanta, Dallas, Miami and Miami Beach tennis guides | Public tennis courts in each city | Find real parks, official policies, map links and venue-specific caveats. |
| About, Help, Contact, Support, Privacy, Terms | Branded and support queries | Explain the product, sign-in, safety, support, and policies. |

## 6. Implemented changes

- `scripts/community-metadata.mjs` and `src/main.tsx` update public games and groups titles, descriptions, and corresponding social text. Private routes retain their existing metadata and behavior.
- `public/public-tennis-courts-fairfax-va.html` and `scripts/generate-landing-pages.mjs` align the Fairfax title and description around public courts and Greenbriar lighting. `public/public-pickleball-courts-fairfax-va.html` and the generator use confirmed Greenbriar facts and link to the official county locator for the wider inventory.
- `index.html` adds the actual publisher to the existing homepage graph. `public/delete-account.html` and `public/sitemap.xml` align the account-deletion page’s indexing intent. The sitemap dates track the updated guides and community metadata.
- `tests/social-metadata.test.ts` updates the existing assertions for sitemap eligibility and publisher identity. The deployment architecture and website handoff record the local scope and observed live evidence.

## 7. Before and after

| Page | Before | Local candidate |
| --- | --- | --- |
| Fairfax tennis | Fairfax Tennis Courts & Play Together | Public Tennis Courts in Fairfax, VA. The description names lighted Greenbriar courts and local weather. |
| Play Together | Find Tennis Games & Players, replaced at runtime with Find games | Find Tennis & Pickleball Games. The description also mentions player discovery and organizing. |
| Play Together groups | Find Tennis Groups | Find Tennis & Pickleball Groups. The description mentions requesting to join and organizing games. |
| Fairfax pickleball | Unstable countywide count presented as current | Five documented dedicated courts at Greenbriar and an official link for current county listings. |
| Account deletion | Sitemap-listed and indexable | Direct support page with noindex, absent from sitemap. |

## 8. Future landing pages for approval

The owner subsequently approved the pickleball organizer pilot and Preview publication. The other proposed URLs still need review. Each can use the current static-page pattern and existing app destinations.

| Proposed URL | Intent and visitor value | Content and existing destination |
| --- | --- | --- |
| `/organize-pickleball-games` | Pickleball game organizer and scheduling tool | Walk through a casual doubles session, player spots, invites, and a weekly game. Link to Play Together in pickleball mode. |
| `/find-tennis-hitting-partners` | Find tennis partners and practice players | Explain how to use existing groups, games, and opt-in player discovery. Show sign-in expectations. Keep the legacy player redirect unless separately reviewed. |
| `/pickleball-group-organizer-guide` | Manage a local pickleball group | Cover invitations, group access, game visibility, and a sample weekly routine. Add after proving it serves a distinct audience from the organizer landing page. |
| `/how-to-find-public-tennis-courts` | Find free or lighted courts and understand access | Teach readers to verify posted hours, lights, fees and permits. Link to the finder and city guides. |
| `/how-to-organize-a-doubles-game` | Learn to organize doubles | Offer a four-player checklist and invite example. First test expanding the existing organizer’s rotation section to avoid overlap. |
| `/pickleball-courts-northern-virginia` | Find Northern Virginia pickleball courts | Compare verified venues across jurisdictions, dedicated vs. shared lines, nets and drop-in rules. Link back to Fairfax and existing map results. |
| `/public-pickleball-courts-dallas` | Find outdoor and free Dallas pickleball | Use official city listings to differentiate dedicated and shared courts, then link to pickleball map entry. |
| `/pickleball-games-washington-dc` | Find current DC games | Pilot only when public OpenCourts inventory can satisfy local play intent. Provide real session guidance and official drop-in resources. |
| `/tennis-weather-guide` | Interpret wind, rain and drying for outdoor tennis | Prefer extending the existing forecast or after-rain guide. A separate URL would require a clearly distinct topic. Apply the same rule to a pickleball conditions guide. |

A visitor looking for a court can already go straight to the map. Someone seeking a partner or game benefits from a guide that explains what is publicly browsable and where sign-in begins. Recurring organizers need a concrete example of setting up a weekly series. Weather visitors need a clear forecast entry and practical limits on surface predictions. These are editorial opportunities. Public game-detail indexing, automatic venue pages, and new booking, matching or availability features would require separate product and privacy review.

## 9. Local SEO opportunities

- **Fairfax and Northern Virginia.** The City of Fairfax and Fairfax County have different jurisdictions. Keep Van Dyck and Providence distinct from Greenbriar. Use source-backed addresses, court count, lighting, access and last-checked dates. Verify each neighboring jurisdiction before describing regional coverage. [Fairfax County athletic courts](https://www.fairfaxcounty.gov/parks/athletic-courts) · [Greenbriar opening notice](https://www.fairfaxcounty.gov/parks/park-news/2025/new-greenbriar-park-pickleball-courts-now-open) · [Falls Church courts](https://www.choosefallschurch.org/2056/Pickleball-and-Tennis)
- **Atlanta and Dallas.** Improve existing tennis coverage through verified park-versus-center access, lighting, walk-up rules and links to municipal reservation systems. The Dallas pickleball list gives a distinct future editorial angle. [Atlanta tennis courts](https://www.atlantaga.gov/government/departments/department-parks-recreation/office-of-parks/list-of-tennis-courts) · [Dallas tennis centers](https://www.dallasparks.org/281/Tennis-Centers) · [Dallas pickleball](https://www.dallasparks.org/578/Pickleball)
- **Washington DC.** DC DPR supplies court access and site details. Use it for factual venue coverage. Verify public games independently before targeting game searches. [DC DPR pickleball](https://dpr.dc.gov/pickleball)
- **Los Angeles, Miami, and Miami Beach.** Keep each guide locally distinct by retaining official access rules and actual named facilities. Track the new Miami Beach guide independently. Reserve any court-detail pilot for venues where data and sourcing can be maintained. No mass city expansion is recommended.

## 10. Competitor observations

| Competitor or result type | What users see | OpenCourts opportunity |
| --- | --- | --- |
| PlayYourCourt and Global Tennis Network | A clear path to meet local partners, or organize competitive ladders and leagues. | Show the casual-game and weekly-series workflow with clear location and sign-in expectations. |
| Pickleheads | Court, venue, and event discovery alongside organizer tools. | Compete on accurate local court guidance and conditions, backed by official sources. |
| PlayTime Scheduler | A dedicated pitch for finding, creating, and joining local pickleball sessions. | Explain how to coordinate an existing group and find a suitable place to play. |
| Municipal court lists and map results | Immediate venue addresses, access rules, and location intent. | Add cross-venue comparisons, useful map links, and weather in the same planning journey. |
| Generic weather and sports-weather results | Forecasts and sport-specific outdoor timing. | Focus on playable windows, recent rain and forecast uncertainty with existing tools. |

These are observations from sampled result pages and official product sites. Positions vary with query and geography. [PlayYourCourt](https://www.playyourcourt.com/tennis-community/) · [Global Tennis Network](https://www.globaltennisnetwork.com/) · [Pickleheads](https://www.pickleheads.com/) · [PlayTime Scheduler](https://playtimescheduler.com/) · [Sound Play](https://sound.tennis/play/people)

## 11. Testing

| Check | Result |
| --- | --- |
| Website release build | `npm run build:frontend:release` passed, including TypeScript, Vite, route metadata, policy identity, and bundled map worker checks. |
| Built HTML | All 23 candidate sitemap entries passed uniqueness, canonical and Open Graph URL checks. The sampled private routes and deletion page carried noindex. JSON-LD parsed on every sitemap page where supplied. |
| Unit suite | 472 passed, 8 failed on both the baseline and candidate. Identical failures cover court cache, catalog and venue grouping. All 59 targeted SEO and authentication unit tests passed. |
| Rendered release artifact | 16 Chromium checks passed across eight routes at 390 px and 1440 px. Existing pages rendered without horizontal overflow. Public community titles survived JavaScript. |
| Existing browser tests | 15 passed in the initial targeted run, including map rendering, geolocation, seven court fallback layouts, signed-out creation, and a 320 px game layout. Four failures reproduced on the untouched source. Two required missing macOS screenshot baselines, one used an ambiguous court radio selector, and one timed out waiting for a grouped map marker. All six account-deletion feedback browser checks passed across three widths and two color schemes on the isolated rerun. The 320 px light-theme fallback also failed on baseline. It uses a hard-coded December 15 fixture date, which precedes the audit date. |
| Hosted smoke checks | 24 live sitemap URLs, canonical tags, sampled private and error routes, and signed-out auth were checked read-only. Actual provider login, hosted candidate acceptance, Safari, mobile hardware, and search-engine rendering were outside the verified coverage. |

## 12. Limitations and measurement

- Inspect the homepage, games, groups, Fairfax, Atlanta, Dallas, pickleball weather, and representative excluded pages in **Google Search Console**. Compare submitted and selected canonicals, rendered HTML, sitemap status, and index coverage. Use a page filter and then export its queries. Compare equal 28-day windows, annotate publication dates, and segment brand, sport, city, device and country. Track impressions, clicks, CTR, and average position by query and landing page. [Search Console Performance](https://support.google.com/webmasters/answer/7576553)
- In **Bing Webmaster Tools**, verify the property, submit the canonical sitemap after release, check URL Inspection and Site Explorer, and track Bing impressions, clicks and average position separately where available. Verify the noindex response and expected canonical on sampled URLs. [Bing Webmaster Guidelines](https://www.bing.com/webmasters/help/webmaster-guidelines-30fba23a)
- In **existing GA4 and product analytics**, use organic search source/medium and landing page to monitor organic sessions and `landing_cta_click`. Verify whether completed registration and successful game creation can be attributed to acquisition source before reporting conversion rates. If only total account or game counts exist, report those separately. Any instrumentation work should be reviewed for privacy, including suppression of account identifiers and private query parameters. No live dashboard or conversion attribution was available for verification.
- Collect mobile field Core Web Vitals in Search Console or CrUX where sufficient traffic exists. Track p75 LCP, INP, and CLS. Run repeated mobile lab measurements on the root, one city page, and games using matching device profiles. Investigate the map bundle and large images only where measurements show a bottleneck. [Web Vitals](https://web.dev/articles/vitals)
- The lowest-risk rendering improvement is a public, crawlable text and link component on the existing page template, subject to approval for visible page changes. Build-time prerendering could render public explanatory content while leaving live results to React. It would need parity, freshness, authentication-state and release checks. Request-time SSR would be a larger hosting and application change. Neither was implemented.
- Keyword difficulty, live Google/Bing coverage, real provider login, and mobile hardware acceptance remain open. Search engines choose whether and how to show results. This audit makes no ranking or traffic forecast.

### App Store and Google Play recommendations

The repository has iOS store artwork and handoff material and an Android TWA listing checklist. A complete authoritative source for the current store metadata and console performance was unavailable. These are candidate listings for approval and review through the store consoles. The web candidate does not modify native builds or listings.

| Platform | Suggested listing |
| --- | --- |
| Apple App Store | Name, **OpenCourts Tennis & Pickleball** (30 characters). Subtitle, **Find Courts, Players & Games** (28). Keyword field candidate, `weather,forecast,parks,schedule,organizer,doubles,hitting,partner,local,groups,public,lights` (92 ASCII bytes). |
| Google Play | App name, **OpenCourts Tennis & Pickleball** (30). Short description, **Find tennis and pickleball courts, check weather, and organize local games.** (75 characters). Use natural language in the full description and avoid a keyword list. |

Suggested description opener for both stores. “Find tennis and pickleball courts near you or search by city or ZIP code. Check local playing conditions, discover games and groups, and organize a match with OpenCourts.” Follow it with feature bullets and real product screenshots. Apple limits names and subtitles to 30 characters and the keyword field to 100 bytes. Google Play limits app names to 30 characters, short descriptions to 80 and full descriptions to 4,000. [Apple product page guidance](https://developer.apple.com/app-store/product-page/) · [Google Play store listing guidance](https://support.google.com/googleplay/android-developer/answer/9859152)

## 13. 30, 60, and 90-day priorities

| Priority | Recommendation | Expected impact | Effort | Status |
| --- | --- | --- | --- | --- |
| P0 · 30 days | Review and authorize Preview for the metadata patch, then verify a separate production release if approved. | Consistent sport and local snippets, accurate index directives. | Low | Local candidate ready for review |
| P0 · 30 days | Establish page-filtered Google and Bing baselines and verify sitemap, canonicals, rendered HTML and noindex behavior. | Identifies discovery and indexing gaps with first-party evidence. | Low | Owner console access needed |
| P1 · 30 days | Improve existing guides that already receive impressions, starting with Dallas, Los Angeles, Atlanta, Miami, and Fairfax based on query-to-page data. | Better intent match for verified local searches. | Medium | Prioritize after reviewing baseline |
| P1 · 60 days | Pilot one pickleball organizer guide or one distinct regional court guide. | Tests an underserved search intent against real visitor actions. | Medium | New URL needs approval |
| P1 · 60 days | Measure mobile CWV and build an organic landing-to-registration and game-creation view where data supports it. | Identifies technical or conversion friction. | Medium | Analytics access and instrumentation review |
| P2 · 90 days | Review the first two 28-day windows. If rendering or venue discovery is limiting results, scope a small public-content or court-detail pilot. | Evidence for scaling pages or investing in rendering. | Medium to high | Architecture or new-route approval required |
| P2 · 90 days | Validate store metadata with acquisition and conversion reporting, then test approved edits separately. | Improves relevance in app-store discovery. | Low to medium | Separate store approval |

### Checkout and release provenance

The owner’s checkout at `/Users/bigdataanalalytica/Documents/OpenCourts` was on `feature/ios-performance-reconciled-20261201`, HEAD `a0e8e95e911ebbaeaf7ca5acfe4ceab735f895ae`. Staged paths were empty. Unstaged paths were `AGENTS.md`, `android-app/README.md`, `docs/DEPLOYMENT_ARCHITECTURE.md`, `docs/FRONTEND_BACKEND_SEPARATION_LOG.md`, `docs/PLAY_TOGETHER_RELEASE_CHECKLIST.md`, `docs/PRODUCTION_ISSUE_HANDOVER.md`, the iOS app and performance handoffs, `ios-app/ios-app.xcodeproj/project.xcproj`, and seven Swift files under `ios-app/ios-app` (`AppDesign`, `CommunityAPI`, `NativeCommunityLists`, `NativeGroupDiscussions`, `NativeGroupMembers`, `NativeGroupRequests`, `PlayTogetherView`). Untracked paths were 2,482 entries under `ios-app/` and the root `OpenCourts-social-preview-pickleball.png`. The owner’s checkout and index were preserved.

Website work is in `/private/tmp/opencourts-web-seo-audit-20261231` on `feature/web-seo-audit-20261231`, based at `b0e171728293fb494c9675edc9416c214416cda4` from `feature/web-search-seo-20261230`. This revision contains the searchable December 30 assets observed on the apex and avoids using the older local `main` as the comparison. Live sitemap XML and Miami Beach HTML matched the baseline byte for byte. The exact newer Pages deployment ID and whole-artifact Git correlation were unavailable. The audit was completed locally. The owner subsequently authorized adding the pickleball organizer guide and pushing the combined website candidate to Preview. Production publication remains outside scope. See the [website handoff](docs/PLAY_TOGETHER_HANDOFF.md) for publication status.
