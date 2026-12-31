import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const landingPages = [
  ['best-time-to-play-tennis.html', 'social-play-weather.png'],
  ['tennis-courts-after-rain.html', 'social-after-rain.png'],
  ['public-tennis-courts-fairfax-va.html', 'social-fairfax-courts.png'],
  ['public-tennis-courts-los-angeles.html', 'social-los-angeles-courts.png'],
  ['public-tennis-courts-atlanta.html', 'social-atlanta-courts.png'],
  ['public-tennis-courts-dallas.html', 'social-dallas-courts.png'],
  ['public-tennis-courts-miami.html', 'social-miami-courts.png'],
] as const;

const pickleballPages = [
  'pickleball',
  'pickleball-courts-near-me',
  'pickleball-weather',
  'find-pickleball-players',
  'organize-pickleball-games',
  'public-pickleball-courts-fairfax-va',
] as const;

const pages = [
  ['index.html', 'https://opencourts.us/'],
  ['public/about.html', 'https://opencourts.us/about'],
  ['public/contact.html', 'https://opencourts.us/contact'],
  ['public/privacy.html', 'https://opencourts.us/privacy'],
  ['public/support.html', 'https://opencourts.us/support'],
  ['public/terms.html', 'https://opencourts.us/terms'],
  ['public/delete-account.html', 'https://opencourts.us/delete-account'],
] as const;

describe('social share metadata', () => {
  it('gives each landing page a distinct, correctly sized preview and shared site icons', () => {
    for (const [file, imageName] of landingPages) {
      const html = readFileSync(resolve(process.cwd(), 'public', file), 'utf8');
      const url = `https://opencourts.us/${file.replace(/\.html$/, '')}`;
      const imageUrl = `https://opencourts.us/${imageName}`;
      expect(html).toContain(`rel="canonical" href="${url}"`);
      expect(html).toContain(`property="og:url" content="${url}"`);
      expect(html).toContain(`property="og:image" content="${imageUrl}"`);
      expect(html).toContain(`name="twitter:image" content="${imageUrl}"`);
      expect(html).toContain('rel="icon" type="image/x-icon" href="/favicon.ico"');
      expect(html).toContain('rel="manifest" href="/site.webmanifest"');
      expect(html).toContain('src="/theme.js"');
      expect(html).toContain('/site-analytics.js');
      expect(readFileSync('public/site-analytics.js', 'utf8')).toContain('G-7T3S2D1410');
      expect(html).toContain('src="/landing-analytics.js"');
      expect((html.match(/data-analytics-event="landing_cta_click"/g) || []).length).toBe(3);
      const image = readFileSync(resolve(process.cwd(), 'public', imageName));
      expect([image.readUInt32BE(16), image.readUInt32BE(20)]).toEqual([1200, 630]);
    }
  });
  it('keeps pickleball landing pages crawlable, unique, and connected to the sitemap', () => {
    const sitemap = readFileSync(resolve(process.cwd(), 'public/sitemap.xml'), 'utf8');
    const descriptions = new Set<string>();
    const titles = new Set<string>();
    for (const slug of pickleballPages) {
      const html = readFileSync(resolve(process.cwd(), `public/${slug}.html`), 'utf8');
      const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
      const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1];
      const jsonLd = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
      expect(title).toBeTruthy();
      expect(description).toBeTruthy();
      expect(titles.has(title!)).toBe(false);
      expect(descriptions.has(description!)).toBe(false);
      titles.add(title!);
      descriptions.add(description!);
      expect(html).toContain(`rel="canonical" href="https://opencourts.us/${slug}"`);
      expect(html).toContain('name="robots" content="index, follow');
      expect((html.match(/<h1\b/g) || []).length).toBe(1);
      expect(html).toContain('class="landing-faq-list"');
      expect(sitemap).toContain(`<loc>https://opencourts.us/${slug}</loc>`);
      expect(jsonLd).toBeTruthy();
      expect(JSON.parse(jsonLd!)['@type']).toBe('WebPage');
    }
    for (const imageName of ['social-preview-v2.png', 'social-play-weather.png', 'social-fairfax-courts.png']) {
      const image = readFileSync(resolve(process.cwd(), 'public', imageName));
      expect([image.readUInt32BE(16), image.readUInt32BE(20)]).toEqual([1200, 630]);
      expect(image.length, `${imageName} should remain below 1 MB`).toBeLessThan(1_000_000);
    }
  });
  it('keeps sport-specific guide actions in the intended sport', () => {
    const tennisGuides = [...landingPages.map(([file]) => file), 'public-tennis-courts-miami-beach.html', 'organize-tennis-games.html'];
    for (const file of tennisGuides) {
      const html = readFileSync(`public/${file}`, 'utf8');
      const links = [...html.matchAll(/href="(\/(?:\?[^"]*|#[^"]*|play-together(?:[/?#][^"]*)?))"/g)];
      expect(links.length).toBeGreaterThan(0);
      for (const [, href] of links) {
        if (href === '/#about' || href === '/#support') continue;
        expect(new URL(href.replaceAll('&amp;', '&'), 'https://opencourts.us').searchParams.get('sport'), `${file} ${href}`).toBe('tennis');
      }
    }
    for (const slug of pickleballPages) {
      const html = readFileSync(`public/${slug}.html`, 'utf8');
      expect(html).toContain('data-near-me="pickleball"');
      expect(html).not.toContain('data-theme-toggle');
    }
  });
  it('tracks landing actions and preserves the Fairfax destination without changing the main page', () => {
    const tracking = readFileSync(resolve(process.cwd(), 'public/landing-analytics.js'), 'utf8');
    const fairfax = readFileSync(resolve(process.cwd(), 'public/public-tennis-courts-fairfax-va.html'), 'utf8');
    expect(tracking).toContain("window.gtag('event'");
    expect(tracking).toContain('landing_page: window.location.pathname');
    expect(fairfax).toContain('data-city-preset="fairfax-va"');
    expect(fairfax).toContain('href="/?sport=tennis#explore"');
    const app = readFileSync(resolve(process.cwd(), 'src/App.tsx'), 'utf8');
    for (const slug of ['van-dyck', 'providence', 'greenbriar']) {
      expect(fairfax).toContain(`href="/?sport=tennis&amp;park=${slug}#explore"`);
      expect(app).toContain(`'${slug}': { label:`);
    }
    expect((fairfax.match(/class="landing-park-link"/g) || []).length).toBe(3);
    expect((fairfax.match(/class="landing-source-link"/g) || []).length).toBe(3);
    expect(fairfax).toContain('<h1>Find public tennis courts around Fairfax.</h1>');
    expect(fairfax).toContain('rel="preload" as="image" type="image/webp" href="/landing-fairfax.webp"');
    const jsonLd = fairfax.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
    const graph = JSON.parse(jsonLd!)['@graph'];
    expect(graph.some((item: { '@type': string }) => item['@type'] === 'FAQPage')).toBe(true);
    expect(graph.some((item: { '@type': string }) => item['@type'] === 'BreadcrumbList')).toBe(true);
  });
  it('deep-links Los Angeles facilities and includes matching FAQ structured data', () => {
    const html = readFileSync(resolve(process.cwd(), 'public/public-tennis-courts-los-angeles.html'), 'utf8');
    const app = readFileSync(resolve(process.cwd(), 'src/App.tsx'), 'utf8');
    for (const slug of ['echo-park-la', 'mar-vista-la', 'riverside-la']) {
      expect(html).toContain(`href="/?sport=tennis&amp;park=${slug}#explore"`);
      expect(app).toContain(`'${slug}': { label:`);
    }
    expect(html).toContain('href="https://locator.lacounty.gov/lac/Location/3178778/echo-park-recreation-center"');
    expect(html).toContain('href="https://recreation.parks.lacity.gov/reccenter/mar-vista"');
    expect(html).not.toContain('href="https://recreation.parks.lacity.gov/reccenter/echo-park"');
    expect(html).not.toContain('/reccenter/echo-park-recreation-center');
    expect(html).not.toContain('/reccenter/mar-vista-recreation-center');
    const jsonLd = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
    const graph = JSON.parse(jsonLd!)['@graph'];
    expect(graph.some((item: { '@type': string }) => item['@type'] === 'FAQPage')).toBe(true);
    expect(graph.some((item: { '@type': string }) => item['@type'] === 'BreadcrumbList')).toBe(true);
    expect(app).toContain("m.setPaintProperty('osm-raster', 'raster-brightness-max', dark ? 0.6 : 1)");
  });
  it('makes the Los Angeles guide indexable, branded, measurable, and image-rich', () => {
    const html = readFileSync(resolve(process.cwd(), 'public/public-tennis-courts-los-angeles.html'), 'utf8');
    expect(html).toContain('<h1>Find public tennis courts in Los Angeles.</h1>');
    expect(html).toContain('name="robots" content="index, follow, max-image-preview:large');
    expect(html).toContain('rel="icon" type="image/svg+xml" href="/favicon.svg"');
    expect(html).toContain('rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png"');
    expect(html).toContain('rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png"');
    expect(html).toContain('name="twitter:image:alt"');
    expect(html).toContain('rel="preload" as="image" type="image/webp" href="/landing-los-angeles.webp"');
    expect(html).toContain('/site-analytics.js');
    expect(readFileSync('public/site-analytics.js', 'utf8')).toContain('G-7T3S2D1410');
    expect(html).toContain('src="/landing-analytics.js"');
  });
  it('deep-links Atlanta facilities and explains park courts versus racquet centers', () => {
    const html = readFileSync(resolve(process.cwd(), 'public/public-tennis-courts-atlanta.html'), 'utf8');
    const app = readFileSync(resolve(process.cwd(), 'src/App.tsx'), 'utf8');
    for (const slug of ['grant-park-atlanta', 'east-lake-park-atlanta', 'washington-park-atlanta']) {
      expect(html).toContain(`href="/?sport=tennis&amp;park=${slug}#explore"`);
      expect(app).toContain(`'${slug}': { label:`);
    }
    expect(html).toContain('<h1>Find public tennis courts in Atlanta.</h1>');
    expect(html).toContain('data-city-preset="atlanta-ga"');
    expect(html).toContain('https://www.atlantaga.gov/government/departments/department-parks-recreation/office-of-parks/list-of-tennis-courts');
    expect(html).toContain('https://www.atlantaga.gov/government/departments/department-parks-recreation/office-of-parks/city-of-atlanta-tennis');
    expect(html).toContain('rel="preload" as="image" type="image/webp" href="/landing-atlanta.webp"');
    const jsonLd = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
    const graph = JSON.parse(jsonLd!)['@graph'];
    expect(graph.some((item: { '@type': string }) => item['@type'] === 'FAQPage')).toBe(true);
    expect(graph.some((item: { '@type': string }) => item['@type'] === 'BreadcrumbList')).toBe(true);
  });
  it('deep-links Dallas public centers without describing them as free courts', () => {
    const html = readFileSync(resolve(process.cwd(), 'public/public-tennis-courts-dallas.html'), 'utf8');
    const app = readFileSync(resolve(process.cwd(), 'src/App.tsx'), 'utf8');
    for (const slug of ['samuell-grand-dallas', 'fretz-dallas', 'lb-houston-dallas']) {
      expect(html).toContain(`href="/?sport=tennis&amp;park=${slug}#explore"`);
      expect(app).toContain(`'${slug}': { label:`);
    }
    expect(html).toContain('<h1>Find public tennis courts in Dallas.</h1>');
    expect(html).toContain('data-city-preset="dallas-tx"');
    expect(html).toContain('Public does not automatically mean free');
    expect(html).toContain('https://www.dallasparks.org/281/Tennis-Centers');
    expect(html).toContain('rel="preload" as="image" type="image/webp" href="/landing-dallas.webp"');
    const jsonLd = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
    const graph = JSON.parse(jsonLd!)['@graph'];
    expect(graph.some((item: { '@type': string }) => item['@type'] === 'FAQPage')).toBe(true);
  });
  it('keeps the Miami guide within City of Miami jurisdiction', () => {
    const html = readFileSync(resolve(process.cwd(), 'public/public-tennis-courts-miami.html'), 'utf8');
    const app = readFileSync(resolve(process.cwd(), 'src/App.tsx'), 'utf8');
    for (const slug of ['margaret-pace-miami', 'shenandoah-miami', 'morningside-miami']) {
      expect(html).toContain(`href="/?sport=tennis&amp;park=${slug}#explore"`);
      expect(app).toContain(`'${slug}': { label:`);
    }
    expect(html).toContain('<h1>Find public tennis courts in Miami.</h1>');
    expect(html).toContain('data-city-preset="miami-fl"');
    expect(html).toContain('Miami Beach and Miami-Dade County run separate park systems');
    expect(html).toContain('rel="preload" as="image" type="image/webp" href="/landing-miami.webp"');
    const jsonLd = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
    expect(JSON.parse(jsonLd!)['@graph'].some((item: { '@type': string }) => item['@type'] === 'FAQPage')).toBe(true);
  });
  it('restores every main-page anchor after asynchronous court and weather layout changes', () => {
    const app = readFileSync(resolve(process.cwd(), 'src/App.tsx'), 'utf8');
    for (const target of ['top', 'search', 'explore', 'rain-planner-title', 'conditions', 'about', 'support']) {
      expect(app).toContain(`'${target}'`);
    }
    expect(app).toContain('}, [loading, weatherLoading]);');
    expect(app).toContain('<div id="top" className={dark');
  });
  it('uses the same main navigation labels on both sports’ guides', () => {
    const files = [
      ...landingPages.map(([file]) => file),
      'public-tennis-courts-miami-beach.html',
      'organize-tennis-games.html',
      ...pickleballPages.map(slug => `${slug}.html`),
    ];
    for (const file of files) {
      const html = readFileSync(resolve(process.cwd(), 'public', file), 'utf8');
      const sport = file.includes('pickleball') ? 'pickleball' : 'tennis';
      const expected = [
        ['Explore courts', `/?sport=${sport}#explore`, 'explore'],
        ['Weather', `/?sport=${sport}#conditions`, 'weather'],
        ['Play Together', `/play-together?sport=${sport}#search`, 'play_together'],
        ['Support', '/support', 'support'],
      ];
      const nav = html.match(/<nav id="landing-nav"[\s\S]*?<\/nav>/)?.[0];
      expect(nav, `${file} main navigation`).toBeDefined();
      for (const [label, href, analyticsLabel] of expected) {
        expect(nav).toContain(`href="${href}"`);
        expect(nav).toContain(`data-analytics-label="${analyticsLabel}">${label}</a>`);
      }
      expect(nav?.match(/<a\b/g)).toHaveLength(expected.length);
    }
  });
  it('keeps the same footer destinations and labels across website templates', () => {
    const expected = [
      ['/support', 'Support'], ['/about', 'About'], ['/privacy', 'Privacy'],
      ['/terms', 'Terms'], ['/play-together-help', 'Help &amp; safety'],
      ['https://www.openstreetmap.org/copyright', 'Data &amp; attribution'], ['/contact', 'Contact'],
    ];
    const staticPages = readdirSync('public').filter(file => file.endsWith('.html') && file !== '404.html');
    const files = [...staticPages.map(file => `public/${file}`), 'src/App.tsx', 'src/PlayTogetherFooter.tsx'];
    for (const file of files) {
      const html = readFileSync(file, 'utf8');
      const footer = html.match(/<footer[\s\S]*?<\/footer>/)?.[0] ?? '';
      const links = [...footer.matchAll(/<a href="([^"]+)"[^>]*>([^<]+)<\/a>/g)].map(([,href,label]) => [href,label]);
      expect(links, file).toEqual(expected);
    }
  });
  it('requests the footer stylesheet revision and hides fallback badges in the HTML', () => {
    const downloads = new Set(['pickleball.html', 'organize-tennis-games.html', 'organize-pickleball-games.html']);
    for (const file of readdirSync('public').filter(name => name.endsWith('.html'))) {
      const html = readFileSync(`public/${file}`, 'utf8');
      if (!html.includes('href="/landing.css')) continue;
      expect(html, file).toContain('href="/landing.css?v=20261231-footer-layout"');
      expect(html.includes('class="landing-footer-downloads" hidden'), file).toBe(downloads.has(file));
    }
  });
  it('uses the location-target icon and label on every landing-page Near me control', () => {
    for (const [file] of landingPages) {
      const html = readFileSync(resolve(process.cwd(), 'public', file), 'utf8');
      const control = html.match(/<button[^>]*data-near-me[\s\S]*?<\/button>/)?.[0];
      expect(control, `${file} Near me control`).toBeDefined();
      expect(control).toContain('<svg');
      expect(control).toContain('<circle cx="12" cy="12" r="7"');
      expect(control).toContain('<circle cx="12" cy="12" r="3"');
      expect(control).toContain('<span>Near me</span>');
    }
  });
  it('uses optimized page photography and clear links on all landing pages', () => {
    const photos = ['landing-weather.webp', 'landing-after-rain.webp', 'landing-fairfax.webp', 'landing-los-angeles.webp', 'landing-atlanta.webp', 'landing-dallas.webp', 'landing-miami.webp'];
    for (const [index, [file]] of landingPages.entries()) {
      const html = readFileSync(resolve(process.cwd(), 'public', file), 'utf8');
      const photo = readFileSync(resolve(process.cwd(), 'public', photos[index]));
      expect(html).toContain(`src="/${photos[index]}"`);
      expect(photo.subarray(8, 12).toString('ascii')).toBe('WEBP');
      expect(html).not.toMatch(/↗|→/);
    }
  });
  for (const [file, canonicalUrl] of pages) {
    it(`${file} has a page URL and matching social preview images`, () => {
      const html = readFileSync(resolve(process.cwd(), file), 'utf8');
      expect(html).toContain(`property="og:url" content="${canonicalUrl}"`);
      const openGraphImage = html.match(/property="og:image" content="([^"]+)"/)?.[1];
      expect(openGraphImage).toMatch(/^https:\/\/opencourts\.us\/social-[\w-]+\.png$/);
      expect(html).toContain('name="twitter:card" content="summary_large_image"');
      expect(html).toContain(`name="twitter:image" content="${openGraphImage}"`);
    });
  }
  it('lists only direct canonical page URLs in the sitemap and internal links', () => {
    const allPages = [...pages.filter(([file]) => file !== 'public/delete-account.html').map(([file, url]) => [file, url]), ...landingPages.map(([file]) => [`public/${file}`, `https://opencourts.us/${file.replace(/\.html$/, '')}`]), ['public/public-tennis-courts-miami-beach.html', 'https://opencourts.us/public-tennis-courts-miami-beach'], ...pickleballPages.map(slug => [`public/${slug}.html`, `https://opencourts.us/${slug}`])];
    const sitemap = readFileSync(resolve(process.cwd(), 'public/sitemap.xml'), 'utf8');
    const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
    const deletionPage = readFileSync('public/delete-account.html', 'utf8');
    expect(deletionPage).toContain('name="robots" content="noindex, follow"');
    expect(deletionPage).toContain('rel="canonical" href="https://opencourts.us/delete-account"');
    expect(sitemapUrls.sort()).toEqual([...allPages.map(([, url]) => url),'https://opencourts.us/organize-tennis-games','https://opencourts.us/play-together','https://opencourts.us/play-together/groups','https://opencourts.us/play-together-help'].sort());
    for (const [file, url] of allPages) {
      const html = readFileSync(resolve(process.cwd(), file), 'utf8');
      expect(html).toContain(`rel="canonical" href="${url}"`);
      expect(html).toContain(`property="og:url" content="${url}"`);
      expect(html).not.toMatch(/href="\/[a-z-]+\.html"/);
    }
  });
  it('describes the court finder and weather planner in crawlable page metadata', () => {
    const home = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8');
    const about = readFileSync(resolve(process.cwd(), 'public/about.html'), 'utf8');
    const homeTitle = home.match(/<title>([^<]+)<\/title>/)?.[1]?.toLowerCase() || '';
    const homeDescription = home.match(/<meta name="description" content="([^"]+)"/)?.[1]?.toLowerCase() || '';
    expect(homeTitle).toContain('tennis');
    expect(homeTitle).toContain('pickleball');
    expect(homeDescription).toContain('tennis');
    expect(homeDescription).toContain('pickleball');
    expect(about).toContain('Check recent precipitation near courts');
    expect(about).toContain('Plan with a seven-day playing forecast');
    const jsonLd = home.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
    expect(jsonLd).toBeDefined();
    const graph = JSON.parse(jsonLd!)['@graph'];
    expect(graph.map((item: { '@type': string }) => item['@type'])).toEqual(['WebSite', 'Organization', 'WebApplication']);
    expect(graph[0].publisher['@id']).toBe(graph[1]['@id']);
    expect(graph[2].publisher['@id']).toBe(graph[1]['@id']);
    expect(graph[2].offers.price).toBe('0');
  });
  it('serves consistent browser, Apple, and install icons from stable public paths', () => {
    const publicFile = (name: string) => readFileSync(resolve(process.cwd(), 'public', name));
    const favicon = publicFile('favicon.ico');
    const sizes = Array.from({ length: favicon.readUInt16LE(4) }, (_, index) => {
      const offset = 6 + index * 16;
      return [favicon[offset] || 256, favicon[offset + 1] || 256];
    });
    expect(sizes).toContainEqual([48, 48]);
    const pngSize = (name: string) => {
      const image = publicFile(name);
      expect(image.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
      return [image.readUInt32BE(16), image.readUInt32BE(20)];
    };
    expect(pngSize('apple-touch-icon.png')).toEqual([180, 180]);
    const manifest = JSON.parse(publicFile('site.webmanifest').toString('utf8'));
    expect(manifest.name).toBe('OpenCourts');
    expect(manifest.theme_color).toBe('#123d32');
    for (const icon of manifest.icons) {
      const size = Number(icon.sizes.split('x')[0]);
      expect(pngSize(icon.src.replace(/^\//, ''))).toEqual([size, size]);
    }
    for (const [file] of pages) {
      const html = readFileSync(resolve(process.cwd(), file), 'utf8');
      expect(html).toContain('rel="icon" type="image/x-icon" href="/favicon.ico"');
      expect(html).toContain('rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png"');
      expect(html).toContain('rel="manifest" href="/site.webmanifest"');
    }
  });
});
