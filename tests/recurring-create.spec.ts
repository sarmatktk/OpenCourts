import {test,expect,type Page} from '@playwright/test';
const dates=Array.from({length:52},(_,i)=>({ordinal:i+1,startsAt:new Date(Date.UTC(2030,0,8+7*Math.floor(i/2)+i%2,10)).toISOString(),endsAt:new Date(Date.UTC(2030,0,8+7*Math.floor(i/2)+i%2,11)).toISOString()}));
async function setup(page:Page,enabled=true){
 await page.route('**/api/auth/me',r=>r.fulfill({json:{player:{id:'host',displayName:'Host'},csrfToken:'csrf'}}));
 await page.route('**/api/games/scheduling-capabilities',r=>r.fulfill({json:{version:1,weekly:{enabled,scheduleVersions:[1],maxWeeks:26},preview:{enabled}}}));
 await page.route('**/api/geocode?**',r=>r.fulfill({json:{result:{display_name:'Test park',lat:'38',lon:'-77',country_code:'us'}}}));
 await page.route('**/api/games/courts?**',r=>r.fulfill({json:{courts:[{id:'court',name:'Test courts',lat:38,lon:-77,access:'public',distanceMiles:1,selectionToken:'court-proof'}]}}));
 await page.route('**/api/games/notifications**',r=>r.fulfill({json:{notifications:[]}}));
 await page.goto('/play-together/create');
 await page.getByRole('combobox',{name:'Address, city or ZIP code'}).fill('Test park');await page.getByRole('button',{name:'Find courts',exact:true}).click();await page.getByRole('radio',{name:/Test courts/}).check();
 await page.getByLabel('Game title').fill('Weekly tennis');await page.getByLabel('Start date and time').fill('2030-01-08T10:00');await page.getByRole('checkbox',{name:/does not reserve/}).check();
}
async function repeat(page:Page){await page.getByRole('radio',{name:'Repeat weekly',exact:true}).check();await page.getByRole('checkbox',{name:'Tuesday',exact:true}).check();await page.getByRole('checkbox',{name:'Wednesday',exact:true}).check();await page.getByLabel('Number of weeks').fill('26');}
for(const profile of [{width:320,dark:false,zoom:1},{width:393,dark:false,zoom:1},{width:390,dark:true,zoom:1},{width:1280,dark:false,zoom:1},{width:640,dark:false,zoom:2}])test(`creation review and retry ${profile.width}-${profile.dark?'dark':'light'}-${profile.zoom}x`,async({page})=>{
 await page.setViewportSize({width:profile.width,height:852});await page.emulateMedia({colorScheme:profile.dark?'dark':'light'});let creates:unknown[]=[];
 await page.route('**/api/games/schedule-preview**',r=>{const after=Number(new URL(r.request().url()).searchParams.get('afterOrdinal')??0);const body=r.request().postDataJSON();expect(body.repeatWeeks).toBeUndefined();expect(body.schedule).toMatchObject({weeks:26,weekdays:[2,3]});return r.fulfill({json:{planHash:'a'.repeat(64),totalOccurrences:52,isSeries:true,timeZone:'UTC',horizonLocal:'2030-07-08T10:00',first:dates[0],last:dates[51],occurrences:dates.slice(after,after+20),nextAfterOrdinal:after+20<52?after+20:null}});});
 await page.route('**/api/games',r=>{creates.push(r.request().postDataJSON());return r.abort('failed');});
 await setup(page);if(profile.zoom!==1)await page.addStyleTag({content:'.pt-page :is(p,li,small,legend,label,summary,input,select,button){font-size:32px!important;line-height:1.5!important}.pt-page h1{font-size:64px!important}.pt-page h2{font-size:56px!important}'});await repeat(page);await page.getByRole('button',{name:'Review schedule',exact:true}).click();await expect(page.getByRole('heading',{name:'Review schedule'})).toBeFocused();expect(creates).toHaveLength(0);await page.screenshot({path:`/private/tmp/opencourts-recurring-create-${profile.width}-${profile.dark?'dark':'light'}-${profile.zoom}x.png`,fullPage:true});
 await page.getByText('View all 52 dates',{exact:true}).click();await page.getByRole('button',{name:'Show next dates'}).click();await expect(page.getByRole('status')).toContainText('40 of 52');await page.getByRole('button',{name:'Show next dates'}).click();await expect(page.getByRole('status')).toContainText('52 of 52');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(profile.width);
 await page.getByRole('button',{name:'Create 52 games',exact:true}).click();await expect(page.getByRole('button',{name:'Edit schedule'})).toBeDisabled();await page.getByRole('button',{name:'Retry same confirmation'}).click();await expect.poll(()=>creates.length).toBe(2);expect(creates[1]).toEqual(creates[0]);
});
test('disabled capabilities keep legacy creation and never expose modern review',async({page})=>{await setup(page,false);await expect(page.getByRole('radio',{name:'Repeat weekly',exact:true})).toHaveCount(0);await expect(page.getByRole('button',{name:'Create public game'})).toBeEnabled();});
test('empty weekdays reject review and returning to edit requires a new preview',async({page})=>{
 let previews=0;await page.route('**/api/games/schedule-preview**',r=>{previews++;return r.fulfill({json:{planHash:'b'.repeat(64),totalOccurrences:52,isSeries:true,timeZone:'UTC',horizonLocal:'2030-07-08T10:00',first:dates[0],last:dates[51],occurrences:dates.slice(0,20),nextAfterOrdinal:20}});});
 await setup(page);await repeat(page);await page.getByRole('checkbox',{name:'Tuesday',exact:true}).uncheck();await page.getByRole('checkbox',{name:'Wednesday',exact:true}).uncheck();await page.getByRole('button',{name:'Review schedule',exact:true}).click();await expect(page.getByRole('alert')).toContainText('at least one weekday');expect(previews).toBe(0);
 await page.getByRole('checkbox',{name:'Tuesday',exact:true}).check();await page.getByRole('button',{name:'Review schedule',exact:true}).click();await page.getByRole('button',{name:'Edit schedule'}).click();await page.getByLabel('Game title').fill('Changed title');await page.getByRole('button',{name:'Review schedule',exact:true}).click();await expect(page.getByRole('heading',{name:'Changed title'})).toBeVisible();expect(previews).toBe(2);
});
async function previewRoute(page:Page){await page.route('**/api/games/schedule-preview**',r=>r.fulfill({json:{planHash:'c'.repeat(64),totalOccurrences:52,isSeries:true,timeZone:'UTC',horizonLocal:'2030-07-08T10:00',first:dates[0],last:dates[51],occurrences:dates.slice(0,20),nextAfterOrdinal:20}}));}
test('confirms the reviewed plan once and navigates to its saved game',async({page})=>{
 let submitted:any[]=[];await previewRoute(page);await page.route('**/api/games',r=>{submitted.push(r.request().postDataJSON());return r.fulfill({status:201,json:{game:{id:'saved-game'}}});});
 await setup(page);await repeat(page);await page.getByRole('button',{name:'Review schedule',exact:true}).click();await expect(page.getByText('Court: Test courts',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Create 52 games',exact:true}).dblclick();await expect(page).toHaveURL(/game\?id=saved-game&created=1/);expect(submitted).toHaveLength(1);expect(submitted[0]).toMatchObject({planHash:'c'.repeat(64),schedule:{weeks:26,weekdays:[2,3]}});
});
test('account changes prevent confirmation and never submit games',async({page})=>{
 let writes=0;await previewRoute(page);await page.route('**/api/games',r=>{writes++;return r.abort();});await setup(page);await repeat(page);await page.getByRole('button',{name:'Review schedule',exact:true}).click();
 await page.route('**/api/auth/me',r=>r.fulfill({json:{player:{id:'someone-else',displayName:'Other'},csrfToken:'other'}}));await page.getByRole('button',{name:'Create 52 games',exact:true}).click();await expect(page.getByRole('alert')).toContainText('account changed');expect(writes).toBe(0);await expect(page.getByRole('button',{name:'Edit schedule'})).toBeEnabled();
});

test('creation limit warns in red and focuses weeks instead of leaving the error below the form',async({page})=>{
 await setup(page);await repeat(page);
 const weeks=page.getByLabel('Number of weeks');await weeks.fill('27');
 await page.getByRole('button',{name:'Review schedule',exact:true}).click();
 await expect(weeks).toBeFocused();await expect(weeks).toHaveAttribute('aria-invalid','true');
 await expect(page.getByRole('alert')).toHaveClass(/pt-message pt-error/);
 await expect(page.getByRole('alert')).toContainText('1 to 26');
 await weeks.fill('26');
 await page.route('**/api/games/schedule-preview**',r=>r.fulfill({status:400,json:{error:'Beyond the limit',code:'outside_schedule_window',horizonLocal:'2030-01-22T00:00:00.000'}}));
 await page.getByRole('button',{name:'Review schedule',exact:true}).click();
 await expect(page.getByRole('alert')).toContainText('Only 2 weeks fit');await expect(weeks).toBeFocused();
});
