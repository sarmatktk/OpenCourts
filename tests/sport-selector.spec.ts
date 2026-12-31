import {expect, test, type BrowserContext} from '@playwright/test';

const groupId = 'a1111111-1111-4111-8111-111111111111';
const gameId = 'b1111111-1111-4111-8111-111111111111';

async function mockSports(context: BrowserContext) {
  await context.route('**/api/**', route => {
    const url = new URL(route.request().url());
    const group = {id:groupId, sport:'tennis', name:'Tennis group', visibility:'public', generalLocation:'Fairfax', publicDescription:'Local tennis'};
    switch (url.pathname) {
      case '/api/auth/me':
        return route.fulfill({json:{player:null, csrfToken:null, supportedSports:['tennis','pickleball'], providers:{}}});
      case '/api/groups':
        return route.fulfill({json:{groups:url.searchParams.get('sport') === 'tennis' ? [group] : []}});
      case '/api/groups/' + groupId:
        return route.fulfill({json:{group, content:null, membership:null}});
      case '/api/games/' + gameId:
        return route.fulfill({json:{game:{
          id:gameId, sport:'tennis', title:'Tennis game', court:{name:'Local court', lat:38.8, lon:-77.3},
          format:'doubles', status:'scheduled', startsAt:'2030-06-10T10:00:00Z', endsAt:'2030-06-10T11:00:00Z',
          timeZone:'America/New_York', capacity:4, playerCount:1, organizer:{displayName:'Host'}}}});
      default:
        return route.fulfill({json:{games:[], groups:[], notifications:[], available:false}});
    }
  });
}

test('opposite-sport details preserve the sport selected in another tab', async ({page, context}) => {
  await mockSports(context);
  await page.goto('/play-together/groups');

  for (const [path, heading] of [
    ['/play-together/group?id=' + groupId, 'Tennis group'],
    ['/play-together/game?id=' + gameId, 'Tennis game'],
  ]) {
    const detail = await context.newPage();
    await detail.goto(path);
    await expect(detail.getByRole('heading',{name:heading, level:1})).toBeVisible();
    await detail.evaluate(() => { document.body.dataset.detailLoaded = 'true'; });

    await page.getByRole('button',{name:'Sport: Tennis'}).click();
    await page.getByRole('menuitemradio',{name:'Pickleball'}).click();
    await expect(page.getByRole('heading',{name:'Find pickleball groups'})).toBeVisible();

    // A direct-detail fetch after the switch still displays the item's own
    // sport, while the directory stays on the explicit user preference.
    await expect(detail.locator('body')).toHaveAttribute('data-detail-loaded','true');
    await detail.reload();
    await expect(detail.getByRole('heading',{name:heading, level:1})).toBeVisible();
    await expect(detail.getByRole('button',{name:'Sport: Tennis'})).toBeVisible();
    await expect(page.getByRole('heading',{name:'Find pickleball groups'})).toBeVisible();
    expect(await page.evaluate(() => localStorage.getItem('opencourts-sport-v1'))).toBe('pickleball');

    await detail.close();
    await page.getByRole('button',{name:'Sport: Pickleball'}).click();
    await page.getByRole('menuitemradio',{name:'Tennis'}).click();
    await expect(page.getByRole('heading',{name:'Find tennis groups'})).toBeVisible();
  }
});

test.describe('touch sport menu', () => {
  test.use({hasTouch:true, isMobile:true, viewport:{width:390,height:844}});
  test('tapping an option changes sport and keeps it on reload', async ({page, context}) => {
    await mockSports(context);
    await page.goto('/play-together/groups');
    await page.getByRole('button',{name:'Sport: Tennis'}).tap();
    await page.getByRole('menuitemradio',{name:'Pickleball'}).tap();
    await expect(page.getByRole('heading',{name:'Find pickleball groups'})).toBeVisible();
    await page.reload();
    await expect(page.getByRole('button',{name:'Sport: Pickleball'})).toBeVisible();
  });
});
