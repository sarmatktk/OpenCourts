import { devices, expect, test } from '@playwright/test';

const appleBadge = 'Download on the App Store';
const googleBadge = 'Get it on Google Play';
const viewports = [
  { width: 320, device: devices['iPhone 13'], first: appleBadge },
  { width: 390, device: devices['iPhone 13'], first: appleBadge },
  { width: 412, device: devices['Pixel 7'], first: googleBadge },
  { width: 621, device: devices['Desktop Chrome'], first: appleBadge },
  { width: 768, device: devices['iPad Mini'], first: appleBadge },
  { width: 901, device: devices['Desktop Chrome'], first: appleBadge },
  { width: 1100, device: devices['Desktop Chrome'], first: appleBadge },
  { width: 1101, device: devices['Desktop Chrome'], first: appleBadge },
  { width: 1440, device: devices['Desktop Chrome'], first: appleBadge },
];

for (const { width, device, first } of viewports) {
  for (const colorScheme of ['light', 'dark'] as const) {
    test(`both footer badges fit at ${width}px in ${colorScheme}`, async ({ browser, baseURL }) => {
      const context = await browser.newContext({ ...device, baseURL, viewport: { width, height: 900 }, colorScheme });
      try {
        const page = await context.newPage();
        await page.route('**/api/**', request => request.fulfill({
          json: {
            player: new URL(request.request().url()).pathname === '/api/auth/me' && page.url().includes('/feed')
              ? { id: 'footer-test', displayName: 'Test Player' }
              : null,
            providers: { google: true, apple: true },
            supportedSports: ['tennis', 'pickleball'],
            games: [], groups: [], notifications: [], alerts: [], periods: [], elements: [], assessments: [],
          },
        }));

        for (const route of ['/', '/play-together/feed', '/account']) {
          await page.goto(route);
          const footer = page.locator('footer');
          const outsideFooter = route === '/' && width > 620;
          const badges = page.getByRole('group', { name: 'Download OpenCourts' });
          await expect(footer.getByRole('group', { name: 'Download OpenCourts' })).toHaveCount(outsideFooter ? 0 : 1);
          if (outsideFooter) await expect(page.getByRole('region', { name: 'Get the app' })).toBeVisible();
          const links = badges.getByRole('link');
          await expect(links).toHaveCount(2);
          await expect(links.first()).toHaveAccessibleName(first);
          await expect(badges.getByRole('link', { name: appleBadge }))
            .toHaveAttribute('href', /apps\.apple\.com\/.*id6830325590/);
          await expect(badges.getByRole('link', { name: googleBadge }))
            .toHaveAttribute('href', 'https://play.google.com/store/apps/details?id=us.opencourts.app');

          for (const badge of await links.all()) {
            await badge.hover();
            await expect(badge.locator('.store-badge-copy')).toHaveCSS('color', 'rgb(255, 255, 255)');
          }
          const layout = await badges.evaluate(group => {
            group.scrollIntoView({ block: 'center', behavior: 'instant' });
            const badgeLinks = [...group.querySelectorAll('a')];
            const rectangles = badgeLinks.map(link => link.getBoundingClientRect());
            const [a, b] = rectangles;
            const footer = document.querySelector('footer')!;
            const insideFooter = footer.contains(group);
            const intersects = (first: DOMRect, second: DOMRect) => first.left < second.right &&
              second.left < first.right && first.top < second.bottom && second.top < first.bottom;
            const nav = footer.querySelector('nav')!.getBoundingClientRect();
            const badges = group.getBoundingClientRect();
            const dock = document.querySelector('.mobile-bottom-nav')?.getBoundingClientRect();
            return {
              fits: document.documentElement.scrollWidth <= innerWidth,
              sameRow: Math.abs(a.top - b.top) < 1,
              overlaps: intersects(a, b),
              separateFromLinks: insideFooter ? badges.top >= nav.bottom : badges.bottom <= footer.getBoundingClientRect().top,
              dockClear: !dock?.width || rectangles.every(badge => !intersects(badge, dock)),
              clear: badgeLinks.every((link, index) => {
                const { left, top, width, height } = rectangles[index];
                return width >= 44 && height >= 44 &&
                  link.contains(document.elementFromPoint(left + width / 2, top + height / 2));
              }),
            };
          });
          expect(layout, route).toEqual({ fits: true, sameRow: width > 320, overlaps: false, separateFromLinks: true, dockClear: true, clear: true });
          await expect(footer.getByRole('link', { name: 'Privacy' })).toBeVisible();
        }
      } finally {
        await context.close();
      }
    });
  }
}
