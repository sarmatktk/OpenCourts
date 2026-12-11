import {test,expect} from '@playwright/test';
for(const profile of [{width:320,dark:false},{width:393,dark:false},{width:393,dark:true},{width:1280,dark:false}])test(`compact feed ${profile.width} ${profile.dark?'dark':'light'}`,async({page})=>{
 await page.setViewportSize({width:profile.width,height:852});await page.emulateMedia({colorScheme:profile.dark?'dark':'light'});
 const base={title:'Tuesday and Wednesday tennis',startsAt:'2030-01-08T18:00:00Z',endsAt:'2030-01-08T19:00:00Z',timeZone:'UTC',status:'scheduled',visibility:'public',court:{id:'court',name:'Demo tennis courts',lat:38,lon:-77,access:'public'},organizer:{displayName:'Local host'},capacity:4,playerCount:1,format:'doubles',skillPreference:'any',joined:false,requestStatus:null,isOrganizer:false};
 const games=[{...base,id:'organizing',isOrganizer:true},{...base,id:'pending',requestStatus:'pending'},{...base,id:'group',visibility:'group',groupVisibility:'private'},{...base,id:'going',joined:true}];
 await page.route('**/api/auth/me',r=>r.fulfill({json:{player:{id:'me',displayName:'Local host'},csrfToken:'csrf'}}));
 await page.route('**/api/games/feed?**',r=>r.fulfill({json:{games,nextCursor:null}}));await page.route('**/api/groups/mine',r=>r.fulfill({json:{groups:[]}}));await page.route('**/api/games/notifications**',r=>r.fulfill({json:{notifications:[]}}));
 await page.goto('/play-together/feed');await expect(page.locator('.pt-feed-event')).toHaveCount(4);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(profile.width);
 const createGroup=await page.locator('.pt-feed-create').boundingBox();expect(createGroup).toBeTruthy();if(profile.width<=393){const rail=page.locator('.pt-feed-group-rail');const columns=await rail.evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length);expect(columns).toBe(profile.width<=359?1:2);for(const group of await rail.locator('.pt-feed-group').all())expect((await group.boundingBox())!.height).toBeLessThanOrEqual(76);expect(createGroup!.height).toBeLessThanOrEqual(80);expect(createGroup!.width).toBeGreaterThan(profile.width*.85);}else expect(createGroup!.width).toBeLessThan(500);
 for(const card of await page.locator('.pt-feed-event').all()){
  await expect(card.locator('.pt-feed-event-copy > .pt-feed-status')).toHaveCount(0);await expect(card.locator('.pt-feed-event-side > .pt-feed-status')).toBeVisible();
  const geometry=await card.evaluate(el=>{const status=el.querySelector('.pt-feed-status')!.getBoundingClientRect(),cover=el.querySelector('.pt-feed-cover')!.getBoundingClientRect(),hidden=el.querySelector('.sr-only')!;return {above:status.bottom<=cover.top,width:hidden.getBoundingClientRect().width,clip:getComputedStyle(hidden).clipPath};});
  expect(geometry.above).toBe(true);expect(geometry.width).toBe(1);expect(geometry.clip).toBe('inset(50%)');await expect(card.locator('time > [aria-hidden=true]')).toHaveText('6:00 PM UTC');expect(await card.locator('time').ariaSnapshot()).toContain('Jan 8');
 }
 await page.screenshot({path:`/private/tmp/opencourts-compact-feed-${profile.width}-${profile.dark?'dark':'light'}.png`,fullPage:true});
});
