import {test,expect} from '@playwright/test';
const gameId='10000000-0000-4000-8000-000000000001';
test.beforeEach(async({page})=>{await page.route('**/api/**',r=>{const u=new URL(r.request().url());return r.fulfill({json:u.pathname.includes('auth/me')?{player:{id:'me',displayName:'Me'},csrfToken:'csrf',providers:{google:true,apple:true},connectedProviders:['google']}:u.pathname.endsWith('/blocks')?{players:[],moderator:false}:u.pathname==='/api/players'?{players:[],next:null}:{notifications:[],games:[],nextCursor:null}});});});
for(const theme of ['light','dark'] as const){test('player discovery block and report work on phones in '+theme,async({page})=>{
 await page.emulateMedia({colorScheme:theme,reducedMotion:'reduce'});await page.setViewportSize({width:393,height:1000});let blocked=false,reported=false;
 await page.route('**/api/players?**',r=>r.fulfill({json:{players:blocked?[]:[{id:'tom',displayName:'Tom Tennis',generalLocation:'Fairfax',skillLevel:'intermediate',bio:'Weekend tennis.'}],next:null}}));
 await page.route('**/api/players/blocks',r=>r.fulfill({json:{players:blocked?[{id:'tom',displayName:'Tom Tennis'}]:[],moderator:false}}));
 await page.route('**/api/players/report',r=>{expect(r.request().headers()['x-csrf-token']).toBe('csrf');reported=true;return r.fulfill({status:201,json:{ok:true}});});
 await page.route('**/api/players/block',r=>{expect(r.request().postDataJSON().playerId).toBe('tom');blocked=true;return r.fulfill({json:{ok:true}});});
 await page.goto('/play-together/players');await expect(page.getByText('Tom Tennis',{exact:true})).toBeVisible();await page.getByRole('button',{name:'More options for player',exact:true}).click();await page.getByRole('menuitem',{name:'Report player',exact:true}).click();await page.getByLabel('What happened?',{exact:true}).fill('Synthetic test report');await page.getByRole('button',{name:'Submit report',exact:true}).click();await expect.poll(()=>reported).toBe(true);await expect(page.getByText('Report submitted for review.',{exact:false})).toBeVisible();await page.getByRole('button',{name:'More options for player',exact:true}).click();await page.getByRole('menuitem',{name:'Block player',exact:true}).click();
 const dialog=page.getByRole('dialog',{name:'Block Tom Tennis?'});
 const cancel=dialog.getByRole('button',{name:'Cancel',exact:true});
 await expect(cancel).toBeFocused();
 await cancel.click();
 await expect(dialog).toBeHidden();
 expect(blocked).toBe(false);
 await page.getByRole('button',{name:'More options for player',exact:true}).click();
 await page.getByRole('menuitem',{name:'Block player',exact:true}).click();
 await dialog.getByRole('button',{name:'Block player',exact:true}).click();
 await expect(page.getByText('No discoverable players found.')).toBeVisible();await page.getByText('Blocked players (1)',{exact:false}).click();await expect(page.getByRole('button',{name:'Unblock Tom Tennis'})).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(393);
});}
for(const theme of ['light','dark'] as const){
 test('player activity labels meet text contrast in '+theme,async({page})=>{
  const states=['today','yesterday','recent','week','older','unknown'];
  await page.emulateMedia({colorScheme:theme});
  await page.route('**/api/players?**',route=>route.fulfill({json:{
   players:states.map(state=>({id:state,displayName:'Player '+state,activityStatus:state})),next:null,
  }}));
  await page.goto('/play-together/players');
  const badges=page.locator('.pt-player-activity');
  await expect(badges).toHaveCount(states.length);
  for(const badge of await badges.all()){
   const ratio=await badge.evaluate(element=>{
    const style=getComputedStyle(element);
    const context=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
    if(!context)throw new Error('Canvas color sampling unavailable');
    const luminance=(color:string)=>{
     context.clearRect(0,0,1,1);
     context.fillStyle=color;
     context.fillRect(0,0,1,1);
     const [red,green,blue]=Array.from(context.getImageData(0,0,1,1).data).slice(0,3).map(channel=>{
      const value=channel/255;
      return value<=0.04045?value/12.92:((value+0.055)/1.055)**2.4;
     });
     return 0.2126*red+0.7152*green+0.0722*blue;
    };
    const text=luminance(style.color),background=luminance(style.backgroundColor);
    return (Math.max(text,background)+0.05)/(Math.min(text,background)+0.05);
   });
   expect(ratio,await badge.innerText()).toBeGreaterThanOrEqual(4.5);
  }
 });
}
test('unlisted invitation token is removed from address before redemption and only grants viewing',async({page})=>{
 const token='a'.repeat(64);await page.route('**/api/games/invitation-accept',r=>{expect(r.request().headers()['x-csrf-token']).toBe('csrf');expect(r.request().postDataJSON()).toEqual({token});return r.fulfill({json:{gameId}});});
 await page.goto('/play-together/game-invitation#'+token);await expect(page).toHaveURL(/game-invitation$/);await expect(page.getByText('Opening an invitation does not reserve a place;',{exact:false})).toBeVisible();await page.getByRole('button',{name:'Open invited game',exact:true}).click();await expect(page).toHaveURL(new RegExp('/play-together/game\\?id='+gameId));
});
test('host creates and revokes an unlisted invitation without exposing the token in listing responses',async({page})=>{
 const game={id:gameId,title:'Invitation doubles',visibility:'unlisted',isHost:true,court:{name:'Park Court',lat:38,lon:-77,access:'public'},startsAt:'2030-06-15T10:00:00Z',endsAt:'2030-06-15T11:00:00Z',timeZone:'UTC',format:'doubles',capacity:4,skillPreference:'any',status:'scheduled',organizer:{displayName:'Me'},playerCount:1};let made=false,revoked=false;
 await page.route('**/api/games/'+gameId,r=>r.fulfill({json:{game}}));await page.route('**/api/games/'+gameId+'/participation',r=>r.fulfill({json:{isOrganizer:true,joined:true,version:1,joinPolicy:'approval',requestStatus:null}}));for(const suffix of ['participants','requests','cancellations'])await page.route('**/api/games/'+gameId+'/'+suffix,r=>r.fulfill({json:{players:[]}}));await page.route('**/api/games/'+gameId+'/guests',r=>r.fulfill({json:{isHost:true,own:null,requests:[]}}));
 await page.route('**/api/games/'+gameId+'/share-links',r=>{if(r.request().method()==='POST'){made=true;return r.fulfill({json:{url:'https://example.test/play-together/game-invitation#'+'a'.repeat(64)}});}return r.fulfill({json:{links:made?[{id:'link',expiresAt:Date.now()+86400000,revokedAt:revoked?Date.now():null}]:[]}});});await page.route('**/api/games/'+gameId+'/revoke-link',r=>{expect(r.request().postDataJSON()).toEqual({linkId:'link'});revoked=true;return r.fulfill({json:{ok:true}});});
 await page.goto('/play-together/game?id='+gameId);await page.getByRole('button',{name:'Create 7-day invitation',exact:true}).click();await expect(page.getByLabel('Invitation link',{exact:true})).toHaveValue(/game-invitation#/);await page.getByLabel('Actions for Shareable game link',{exact:false}).click();await page.getByRole('button',{name:'Revoke invitation',exact:true}).click();await page.getByRole('dialog',{name:'Confirm action'}).getByRole('button',{name:'Revoke invitation',exact:true}).click();await expect(page.getByText('Invitation revoked. Confirmed players retain access.',{exact:true})).toBeVisible();
});
test('patched map attribution sanitizer removes consecutive unsafe attributes',async({page})=>{
 await page.goto('/play-together/players');const sanitized=await page.evaluate(async()=>{const path='/node_modules/maplibre-gl/src/util/dom.ts';const {DOM}=await import(/* @vite-ignore */ path);const fragment=DOM.sanitize('<a href="https://example.test" onclick="bad()" onmouseover="bad()">Attribution</a><details open onload="bad()" ontoggle="bad()">hidden</details>');const div=document.createElement('div');div.append(fragment);return div.innerHTML;});expect(sanitized).toContain('Attribution');expect(sanitized).not.toMatch(/onclick|onmouseover|onload|ontoggle|details/);
});
for(const theme of ['light','dark'] as const){test('ZIP player search shows resolved area in '+theme,async({page})=>{
 await page.emulateMedia({colorScheme:theme});await page.setViewportSize({width:393,height:1000});let searched=false;
 await page.route('**/api/players?**',r=>{const q=new URL(r.request().url()).searchParams.get('q');if(q==='22033')searched=true;return r.fulfill({json:{players:q==='22033'?[{id:'tom',displayName:'Tom Tennis',generalLocation:'Fairfax',skillLevel:'intermediate'}]:[],next:null,resolvedLocation:q==='22033'?'22033 � Fairfax County':null}});});
 await page.goto('/play-together/players');await page.getByLabel('City, address or ZIP code',{exact:true}).fill('22033');await page.getByRole('button',{name:'Find players',exact:true}).click();await expect(page.getByText('Tom Tennis',{exact:true})).toBeVisible();await expect(page.getByRole('status').filter({hasText:'Fairfax County'})).toContainText('Fairfax County');expect(searched).toBe(true);await page.setViewportSize({width:320,height:1000});expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});}
for(const theme of ['light','dark'] as const){test('location suggestions support keyboard selection and keep addresses out of profiles in '+theme,async({page})=>{
 await page.emulateMedia({colorScheme:theme});await page.setViewportSize({width:393,height:1000});
 await page.route('**/api/auth/me',r=>{if(r.request().method()==='PATCH'){const body=r.request().postDataJSON();expect(body.generalLocation).toBe('Fairfax, Virginia');expect(JSON.stringify(body)).not.toContain('123 Main');return r.fulfill({json:{player:{id:'me',displayName:'Me',bio:'',generalLocation:body.generalLocation,skillLevel:'intermediate',discoverable:false}}});}return r.fulfill({json:{player:{id:'me',displayName:'Me',bio:'',generalLocation:'',skillLevel:'intermediate',discoverable:false},csrfToken:'csrf',providers:{google:true,apple:true},connectedProviders:['google']}});});
 await page.route('**/api/suggest?**',r=>r.fulfill({json:{suggestions:[{title:'123 Main Street',detail:'Fairfax, Virginia,22033',label:'123 Main Street, Fairfax, Virginia,22033',generalLabel:'Fairfax, Virginia',lat:38,lon:-77}]}}));
 await page.goto('/account');const field=page.getByRole('combobox',{name:'General location',exact:true});await field.fill('123 Main');await expect(page.locator('.pt-location-options [role=option]')).toBeVisible();await field.press('ArrowDown');await field.press('Enter');await expect(field).toHaveValue('Fairfax, Virginia');await expect(page.locator('.pt-location-options [role=option]')).toHaveCount(0);await page.getByRole('button',{name:'Save profile',exact:true}).click();await expect(page.getByRole('status').filter({hasText:'Your player profile has been saved.'})).toBeVisible();await page.setViewportSize({width:320,height:1000});expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
 await page.goto('/play-together/players');const location=page.getByRole('combobox',{name:'City, address or ZIP code'});await location.fill('123 Main');await page.locator('.pt-location-options [role=option]').click();await expect(location).toHaveValue('Fairfax, Virginia');await location.fill('Fair');await expect(page.locator('.pt-location-options [role=option]')).toBeVisible();await location.press('Escape');await expect(page.locator('.pt-location-options [role=option]')).toHaveCount(0);
});}
