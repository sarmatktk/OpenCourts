import {test, expect} from '@playwright/test';
const game = {id: 'game-one', title: 'Saturday doubles', court: {id: 'court', name: 'Fair Woods Park', lat: 38.87, lon: -77.4, access: 'public'}, startsAt: '2099-01-01T12:00:00Z', endsAt: '2099-01-01T14:00:00Z', timeZone: 'America/New_York', format: 'doubles', capacity: 4, playerCount: 2, skillPreference: 'any', status: 'scheduled', organizer: {displayName: 'Sam'}, joined: true};
test.use({viewport: {width: 390, height: 844}});
test.beforeEach(async ({page}) => {
 await page.route('**/api/**', route => {
  const url = new URL(route.request().url());
  let data: unknown = {};
  if (url.pathname.endsWith('/auth/me')) data = {player: {id: 'viewer', displayName: 'Player'}, csrfToken: 'test'};
  else if (url.pathname.endsWith('/games/mine')) data = {games: [{id: game.id, title: game.title, starts_at: Date.parse(game.startsAt), time_zone: game.timeZone, court_name: game.court.name, status: 'scheduled', joined: 1, isOrganizer: false, section: url.searchParams.get('view')}], nextCursor: null};
  else if (url.pathname.endsWith('/games/game-one/participation')) data = {joined: true};
  else if (url.pathname.endsWith('/games/game-one')) data = {game};
  else if (url.pathname.endsWith('/games') || url.pathname.endsWith('/games/feed')) data = {games: [game, {...game, id: 'game-two', title: 'Sunday doubles'}], nextCursor: null};
  else if (url.pathname.endsWith('/groups/mine')) data = {groups: []};
  return route.fulfill({json: data});
 });
});
test('phone search opens grouped map, restores focus and navigates to game', async ({page}) => {
 await page.goto('/play-together#search');
 const button = page.getByRole('button', {name: 'Show games on map', exact: true});
 await button.click();
 await expect(page.getByRole('dialog')).toBeVisible();
 await expect(page.getByText('2 games · Tap a marker')).toBeVisible();
 await page.getByRole('combobox', {name: 'Court', exact: true}).selectOption('38.87,-77.4');
 await expect(page.getByRole('dialog').getByRole('link', {name: /Saturday doubles/})).toBeVisible();
 await expect(page.getByRole('dialog').getByText('Going', {exact: true})).toHaveCount(2);
 await expect(page.getByRole('button', {name: 'Fair Woods Park, 2 games. View games.', exact: true})).toBeVisible({timeout: 20000});
 await page.getByRole('button', {name: 'Fair Woods Park, 2 games. View games.', exact: true}).click();
 await page.screenshot({path: '/private/tmp/opencourts-mobile-games-map.png'});
 await page.keyboard.press('Escape');
 await expect(page.getByRole('dialog')).toHaveCount(0);
 await expect(button).toBeFocused();
 await button.click();
 await page.getByRole('combobox', {name: 'Court', exact: true}).selectOption('38.87,-77.4');
 await page.getByRole('dialog').getByRole('link', {name: /Saturday doubles/}).click();
 await expect(page).toHaveURL(/game\?id=game-one/);
});
test('Feed filter and My Games tabs choose the correct map source', async ({page}) => {
 await page.goto('/play-together/feed');
 await page.getByRole('button', {name: 'My Groups', exact: true}).click();
 const request = page.waitForRequest(request => request.url().includes('/games/feed?filter=groups'));
 await page.getByRole('button', {name: 'Show games on map', exact: true}).click();
 await request;
 await expect(page.getByRole('dialog').getByText('Feed · My Groups')).toBeVisible();
 await page.goto('/play-together/my-games');
 for (const tab of ['Upcoming', 'Requests', 'Waitlisted']) {
  await page.getByRole('button', {name: tab, exact: true}).click();
  await page.getByRole('button', {name: 'Show games on map', exact: true}).click();
  await expect(page.getByRole('dialog').getByText(`My Games · ${tab}`)).toBeVisible();
  await expect(page.getByText('1 game · Tap a marker')).toBeVisible();
  await page.getByRole('button', {name: 'Close games map', exact: true}).click();
 }
 for (const tab of ['Past', 'History']) {
  await page.getByRole('button', {name: tab, exact: true}).click();
  await expect(page.getByRole('button', {name: 'Show games on map', exact: true})).toHaveCount(0);
 }
});
test('desktop has no map launcher', async ({page}) => {
 await page.setViewportSize({width: 1280, height: 900});
 await page.goto('/play-together#search');
 await expect(page.getByRole('button', {name: 'Show games on map', exact: true})).toBeHidden();
});
test('dark narrow phone supports full markers and retry after a failed page', async ({page}) => {
 await page.setViewportSize({width: 320, height: 700});
 await page.emulateMedia({colorScheme: 'dark'});
 await page.goto('/play-together#search');
 let fail = true;
 await page.route('**/api/games?**', route => fail ? route.fulfill({status: 503, json: {error: 'Temporarily unavailable'}}) : route.fulfill({json: {games: [{...game, playerCount: 4}], nextCursor: null}}));
 await page.getByRole('button', {name: 'Show games on map', exact: true}).click();
 await expect(page.getByRole('dialog').getByRole('alert')).toContainText('Temporarily unavailable');
 fail = false;
 await page.getByRole('button', {name: 'Try again', exact: true}).click();
 const marker = page.getByRole('button', {name: 'Fair Woods Park, Full. View games.', exact: true});
 await expect(marker).toBeVisible({timeout: 20000});
 await marker.click();
 await expect(page.getByRole('dialog').getByRole('link', {name: /Saturday doubles/})).toBeVisible();
 await page.screenshot({path: '/private/tmp/opencourts-mobile-games-map-dark.png'});
 await page.setViewportSize({width: 1280, height: 900});
 await expect(page.getByRole('dialog')).toHaveCount(0);
});
