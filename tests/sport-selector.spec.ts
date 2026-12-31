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

test.describe('game filters on touch screens', () => {
  test.use({hasTouch:true, isMobile:true, viewport:{width:390,height:844}});

  test('tapping Doubles updates the filter and submits it to game search', async ({page, context}) => {
    await mockSports(context);
    await page.goto('/play-together#search');
    await page.getByRole('button',{name:'Search filters'}).tap();
    const format = page.getByRole('combobox',{name:'Format'});
    await format.tap();
    await page.getByRole('option',{name:'Doubles',exact:true}).tap();
    await expect(format).toHaveText('Doubles');

    const request = page.waitForRequest(request => {
      const url = new URL(request.url());
      return url.pathname === '/api/games' && url.searchParams.get('format') === 'doubles';
    });
    await page.getByRole('button',{name:'Find games',exact:true}).tap();
    await request;
  });
});

test('game format supports keyboard selection and Escape', async ({page, context}) => {
  await mockSports(context);
  await page.goto('/play-together#search');
  const format = page.getByRole('combobox',{name:'Format'});
  await format.focus();
  await format.press('ArrowDown');
  await format.press('End');
  await format.press('Enter');
  await expect(format).toHaveText('Doubles');
  await format.press('ArrowDown');
  await format.press('Home');
  await format.press('Escape');
  await expect(format).toHaveText('Doubles');
  await expect(format).toBeFocused();
});

for (const denySession of [false,true]) {
  test(`switches and reloads with ${denySession ? 'both types of storage' : 'persistent storage'} blocked`, async ({page, context}) => {
    await mockSports(context);
    await context.addInitScript(({denySession}) => {
      const original = Storage.prototype.setItem;
      Storage.prototype.setItem = function (key, value) {
        if (key === 'opencourts-sport-v1' && (denySession || this === localStorage)) {
          throw new DOMException('Storage writes blocked', 'SecurityError');
        }
        return original.call(this,key,value);
      };
    },{denySession});
    await page.goto('/play-together/groups?source=invite#details');
    await page.getByRole('button',{name:'Sport: Tennis'}).click();
    await page.getByRole('menuitemradio',{name:'Pickleball'}).click();
    await expect(page.getByRole('heading',{name:'Find pickleball groups'})).toBeVisible();
    expect(new URL(page.url()).searchParams.get('source')).toBe('invite');
    expect(new URL(page.url()).searchParams.get('sport')).toBe(denySession ? 'pickleball' : null);
    expect(new URL(page.url()).hash).toBe('#details');
    await page.reload();
    await expect(page.getByRole('button',{name:'Sport: Pickleball'})).toBeVisible();

    if (!denySession) {
      await page.goto('/play-together#search');
      await expect(page.getByRole('heading',{name:/Find pickleball games/})).toBeVisible();
      expect(await page.evaluate(() => sessionStorage.getItem('opencourts-sport-v1'))).toBe('pickleball');
    } else {
      await page.getByRole('navigation',{name:'Main navigation'}).getByRole('link',{name:'Find games'}).click();
      await expect(page.getByRole('heading',{name:/Find pickleball games/})).toBeVisible();
      expect(new URL(page.url()).searchParams.get('sport')).toBe('pickleball');
      await page.getByRole('button',{name:'Sport: Pickleball'}).click();
      await page.getByRole('menuitemradio',{name:'Tennis'}).click();
      await expect(page.getByRole('heading',{name:/Find tennis games/})).toBeVisible();
      expect(new URL(page.url()).searchParams.get('sport')).toBe('tennis');
    }
  });
}

test('Continue with tennis works when Pickleball support and browser storage are unavailable', async ({page, context}) => {
  await mockSports(context);
  await context.addInitScript(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === 'opencourts-sport-v1') throw new DOMException('Storage writes blocked','SecurityError');
      return original.call(this,key,value);
    };
  });
  await page.route('**/api/auth/me', route => route.fulfill({json:{player:null, supportedSports:['tennis']}}));
  await page.goto('/play-together/groups?sport=pickleball');
  await page.getByRole('button',{name:'Continue with tennis'}).click();
  await expect(page.getByRole('heading',{name:'Find tennis groups'})).toBeVisible();
  expect(new URL(page.url()).searchParams.get('sport')).toBe('tennis');
});

test('a sport-only URL keeps the signed-in Play Together landing behavior', async ({page, context}) => {
  await mockSports(context);
  await context.addInitScript(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === 'opencourts-sport-v1') throw new DOMException('Storage writes blocked','SecurityError');
      return original.call(this,key,value);
    };
  });
  await page.route('**/api/auth/me', route => route.fulfill({json:{
    player:{id:'member', displayName:'Member'}, supportedSports:['tennis','pickleball'], providers:{}
  }}));
  await page.goto('/play-together?sport=pickleball');
  await expect(page).toHaveURL(/\/play-together\/feed\?sport=pickleball$/);
  await expect(page.getByRole('button',{name:'Sport: Pickleball'})).toBeVisible();
});
