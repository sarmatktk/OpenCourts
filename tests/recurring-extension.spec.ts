import {test,expect} from '@playwright/test';
test('extension reviews all dates and reconciles an identical uncertain request',async({page})=>{
    const dates=Array.from({length:22},(_,i)=>({ordinal:53+i,startsAt:new Date(Date.UTC(2030,5,i+1,10)).toISOString(),endsAt:new Date(Date.UTC(2030,5,i+1,11)).toISOString()}));
    await page.route('**/api/auth/me',r=>r.fulfill({json:{player:{id:'host',displayName:'Host'},csrfToken:'csrf'}}));
    await page.route('**/api/games/scheduling-capabilities',r=>r.fulfill({json:{version:1,extension:{enabled:true},preview:{enabled:true}}}));
    await page.route('**/api/games/test/series',r=>r.fulfill({json:{games:[],seriesId:'series'}}));
    await page.route('**/api/games/test/series/schedule?**',r=>r.fulfill({json:{version:3}}));
    await page.route('**/api/games/test/series/extend/preview',r=>{const body=r.request().postDataJSON();const after=body.afterOrdinal??0;expect(body.expectedVersion).toBe(3);return r.fulfill({json:{planHash:'plan',totalOccurrences:22,timeZone:'UTC',horizonLocal:'2030-07-01T10:00',first:dates[0],last:dates[21],occurrences:dates.slice(after,after+20),nextAfterOrdinal:after===0?20:null}});});
    const writes:unknown[]=[];
    await page.route('**/api/games/test/series/extend/apply',r=>{writes.push(r.request().postDataJSON());return writes.length===1?r.abort('failed'):r.fulfill({json:{added:22}});});
    await page.goto('/play-together/manage-series?id=test');
    await page.getByRole('button',{name:'Review extension',exact:true}).click();expect(writes).toHaveLength(0);
    await expect(page.getByRole('heading',{name:'Review extension'})).toBeFocused();
    await page.getByText('View all 22 added dates').click();await page.getByRole('button',{name:'Show next added dates'}).click();await expect(page.getByRole('status')).toContainText('22 of 22');
    await page.getByRole('button',{name:'Add 22 games',exact:true}).click();await expect(page.getByRole('button',{name:'Edit extension'})).toBeDisabled();
    await page.getByRole('button',{name:'Retry same extension'}).click();await expect(page.getByRole('status').filter({hasText:'22 games added'})).toBeVisible();expect(writes).toHaveLength(2);expect(writes[1]).toEqual(writes[0]);
});
test('older series requires an explicit original schedule review before adoption',async({page})=>{
    await page.route('**/api/auth/me',r=>r.fulfill({json:{player:{id:'host',displayName:'Host'},csrfToken:'csrf'}}));
    await page.route('**/api/games/scheduling-capabilities',r=>r.fulfill({json:{version:1,extension:{enabled:true},preview:{enabled:true}}}));
    await page.route('**/api/games/test/series',r=>r.fulfill({json:{games:[],seriesId:'series'}}));
    await page.route('**/api/games/test/series/schedule?**',r=>r.fulfill({status:409,json:{error:'Review the original schedule before extending.'}}));
    let previewBody:any;let writes=0;
    await page.route('**/api/games/test/series/adopt/preview',r=>{previewBody=r.request().postDataJSON();return r.fulfill({json:{planHash:'adopt-hash',source:'consistent-legacy-labels',originLocalDate:'2030-01-08',startTime:'10:00',timeZone:'UTC',coveredWeeks:2,coverageEndLocalDate:'2030-01-22',defaults:{title:'Tennis',court:{name:'Test courts'},duration:60,format:'doubles',courtCount:1,capacity:4,skill:'any',notes:''},occurrences:[{gameId:'test',week:1,originalStartLocal:'2030-01-08T10:00',currentStartLocal:'2030-01-09T11:00',status:'scheduled',exception:true}]}});});
    await page.route('**/api/games/test/series/adopt/apply',r=>{writes++;expect(r.request().postDataJSON()).toEqual({...previewBody,planHash:'adopt-hash'});return r.fulfill({json:{adopted:2}});});
    await page.goto('/play-together/manage-series?id=test');await page.getByRole('button',{name:'Review extension',exact:true}).click();
    await page.getByRole('checkbox',{name:/I will review the original/}).check();await page.getByRole('button',{name:'Review original schedule',exact:true}).click();
    expect(writes).toBe(0);await expect(page.getByText(/currently 2030-01-09 11:00/)).toBeVisible();await page.getByRole('button',{name:'Confirm original schedule',exact:true}).click();await expect(page.getByRole('status')).toContainText('Original schedule saved');expect(writes).toBe(1);
});

for(const dark of [false,true])test(`oversized extension shows a red two-week limit and returns to weeks (${dark?'dark':'light'})`,async({page})=>{
    if(dark)await page.addInitScript(()=>localStorage.setItem('theme','dark'));
    await page.route('**/api/auth/me',r=>r.fulfill({json:{player:{id:'host',displayName:'Host'},csrfToken:'csrf'}}));
    await page.route('**/api/games/scheduling-capabilities',r=>r.fulfill({json:{version:1,extension:{enabled:true},preview:{enabled:true}}}));
    await page.route('**/api/games/test/series',r=>r.fulfill({json:{games:[],seriesId:'series'}}));
    await page.route('**/api/games/test/series/schedule?**',r=>r.fulfill({json:{version:3,summary:{coverageEndLocalDate:'2027-06-22',startTime:'10:00',weekdays:[2]}}}));
    let previews=0,applies=0;
    await page.route('**/api/games/test/series/extend/preview',r=>{previews++;expect(r.request().postDataJSON().additionalWeeks).toBe(6);return r.fulfill({status:400,json:{error:'Beyond the 26-week limit.',code:'outside_schedule_window',horizonLocal:'2027-07-06T00:00:00.000'}});});
    await page.route('**/api/games/test/series/extend/apply',r=>{applies++;return r.abort();});
    await page.goto('/play-together/manage-series?id=test');
    const weeks=page.getByLabel('Additional weeks');
    await weeks.fill('6');await page.getByRole('button',{name:'Review extension',exact:true}).click();
    await expect(page.getByRole('alert')).toContainText('Only 2 additional weeks fit');
    await expect(weeks).toBeFocused();await expect(weeks).toHaveAttribute('aria-invalid','true');
    await expect(page.getByRole('alert')).toHaveClass(/pt-message pt-error/);
    expect(previews).toBe(1);expect(applies).toBe(0);
    await weeks.fill('2');await expect(weeks).not.toHaveAttribute('aria-invalid','true');await expect(page.getByRole('alert')).toHaveCount(0);
});
test('more than 26 additional weeks shows inline warning without preview or write',async({page})=>{
    await page.route('**/api/auth/me',r=>r.fulfill({json:{player:{id:'host',displayName:'Host'},csrfToken:'csrf'}}));
    await page.route('**/api/games/scheduling-capabilities',r=>r.fulfill({json:{version:1,extension:{enabled:true},preview:{enabled:true}}}));
    await page.route('**/api/games/test/series',r=>r.fulfill({json:{games:[],seriesId:'series'}}));
    await page.goto('/play-together/manage-series?id=test');
    const weeks=page.getByLabel('Additional weeks');await weeks.fill('27');
    await page.getByRole('button',{name:'Review extension',exact:true}).click();
    await expect(weeks).toBeFocused();await expect(page.getByRole('alert')).toContainText('1 to 26');
});
