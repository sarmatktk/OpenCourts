import {test,expect} from '@playwright/test';
test('modern management uses original weekday scope and preserves an uncertain confirmation',async({page})=>{
    const row={id:'anchor',startsAt:'2030-01-08T10:00:00Z',startLocal:'2030-01-08T10:00',timeZone:'UTC',status:'scheduled',exception:true,editable:true,original:{ordinal:53,week:27,weekday:2,localDate:'2030-01-07'}};
    await page.route('**/api/auth/me',r=>r.fulfill({json:{player:{id:'host',displayName:'Host'},csrfToken:'csrf'}}));
    await page.route('**/api/games/scheduling-capabilities',r=>r.fulfill({json:{version:1,weekly:{enabled:true},weekdayStop:{enabled:true},extension:{enabled:false},preview:{enabled:true}}}));
    await page.route('**/api/games/anchor/series',r=>r.fulfill({json:{games:[],seriesId:'series'}}));
    await page.route('**/api/games/anchor/series/schedule?**',r=>r.fulfill({json:{version:3,games:[row],nextCursor:null,summary:{status:'active',timeZone:'UTC',startTime:'10:00',weekdays:[2,3],coverageEndLocalDate:'2030-07-01'}}}));
    await page.route('**/api/games/anchor/series/cancel/preview',r=>{expect(r.request().postDataJSON()).toMatchObject({scope:'weekday',expectedVersion:3});return r.fulfill({json:{planHash:'hash',affectedCount:1,affected:[{id:'anchor',startsAt:row.startsAt,timeZone:'UTC',originalLocalDate:'2030-01-07',exception:true}],skippedCounts:{alreadyCancelled:0,pastOrStarted:2,notManaged:0},pattern:{weekdays:[3],status:'active'}}});});
    const writes:unknown[]=[];
    await page.route('**/api/games/anchor/series/cancel/apply',r=>{writes.push(r.request().postDataJSON());return writes.length===1?r.abort('failed'):r.fulfill({json:{changed:1}});});
    await page.goto('/play-together/manage-series?id=anchor');await expect(page.getByText(/Original week 27/)).toBeVisible();
    await page.getByLabel('Apply to').selectOption('weekday');await page.getByRole('button',{name:'Review changes',exact:true}).click();expect(writes).toHaveLength(0);
    await expect(page.getByRole('heading',{name:'Review schedule changes'})).toBeFocused();await expect(page.getByText(/Future extension days after cancellation/)).toContainText('Wednesday');
    await page.getByRole('button',{name:'Confirm changes',exact:true}).click();await expect(page.getByRole('button',{name:'Edit changes'})).toBeDisabled();await page.getByRole('button',{name:'Retry same changes'}).click();await expect(page.getByText('Schedule updated. Each game retains its players and history.')).toBeVisible();expect(writes).toHaveLength(2);expect(writes[1]).toEqual(writes[0]);
});
