import {test,expect} from '@playwright/test';
for(const profile of [{width:320,dark:false},{width:393,dark:false},{width:393,dark:true},{width:1280,dark:false}])test(`owner requests ${profile.width} ${profile.dark?'dark':'light'}`,async({page})=>{
 await page.setViewportSize({width:profile.width,height:852});await page.emulateMedia({colorScheme:profile.dark?'dark':'light'});
 const id='11111111-1111-4111-8111-111111111111';let pending=[{id:'sam',displayName:'Sam G/A',updatedAt:1},{id:'long',displayName:'Alexandria Verylongdisplayname Tennisplayer',updatedAt:2}];
 await page.route('**/api/auth/me',r=>r.fulfill({json:{player:{id:'owner',displayName:'Owner'},csrfToken:'csrf'}}));
 await page.route('**/api/groups/'+id,r=>r.fulfill({json:{group:{id,name:'Demo Tennis Group',visibility:'private',generalLocation:'Demo park',publicDescription:'Owner request review',memberCount:1},membership:{status:'active',role:'owner'},content:{description:'Test group',skillPreference:'any',version:1},discussionCount:0}}));
 await page.route('**/api/groups/'+id+'/**',r=>{const action=new URL(r.request().url()).pathname.split('/').pop();if(action==='requests')return r.fulfill({json:{players:pending}});if(action==='members')return r.fulfill({json:{players:[{id:'owner',displayName:'Owner',role:'owner'}],next:null}});if(action==='invitations')return r.fulfill({json:{invitations:[]}});if(action==='approve'||action==='reject'){const body=r.request().postDataJSON();expect(body.playerId).toBe('sam');pending=pending.filter(p=>p.id!==body.playerId);return r.fulfill({json:{ok:true}});}return r.fulfill({json:{}});});
 await page.route('**/api/games/feed**',r=>r.fulfill({json:{games:[],nextCursor:null}}));await page.route('**/api/games/notifications**',r=>r.fulfill({json:{notifications:[]}}));
 await page.goto('/play-together/group?id='+id);
 const panel=page.locator('.pt-request-panel');await expect(panel.getByRole('button',{name:'Approve Sam G/A'})).toBeVisible();
 const before=await page.getByRole('heading',{name:/Membership requests/}).evaluate(element=>{const headings=[...document.querySelectorAll('h2')];return headings.indexOf(element)<headings.findIndex(h=>h.textContent==='Group invitations');});expect(before).toBe(true);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(profile.width);
 const row=panel.locator('li').first(),button=row.getByRole('button',{name:'Approve Sam G/A'});const bounds=await button.boundingBox();expect(bounds!.height).toBeLessThanOrEqual(36);expect(bounds!.height).toBeGreaterThanOrEqual(24);
 const aligned=await row.evaluate(element=>{const actions=element.querySelector('.pt-request-actions')!.getBoundingClientRect();const row=element.getBoundingClientRect();return Math.abs(row.right-actions.right)<2;});expect(aligned).toBe(true);
 await panel.scrollIntoViewIfNeeded();await page.screenshot({path:`/private/tmp/opencourts-owner-requests-${profile.width}-${profile.dark?'dark':'light'}.png`,fullPage:true});
 await button.focus();await page.keyboard.press('Tab');await expect(row.getByRole('button',{name:'Decline Sam G/A'})).toBeFocused();await button.click();await expect(panel.getByText('Sam G/A',{exact:true})).toHaveCount(0);await expect(panel.getByText('Alexandria Verylongdisplayname Tennisplayer',{exact:true})).toBeVisible();
});
