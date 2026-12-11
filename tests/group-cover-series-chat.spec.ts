import {test,expect} from '@playwright/test';
const id='group-test';
for(const role of ['owner','member','visitor'])for(const theme of ['light','dark'] as const)test(`compact group cover and existing series chats ${role} ${theme}`,async({page})=>{
 await page.setViewportSize({width:393,height:852});await page.emulateMedia({colorScheme:theme});
 const active=role!=='visitor';let chatReads=0,writes=0;
 const game=(gameId:string)=>({id:gameId,seriesId:'same-series',title:'Daily 10 AM tennis',court:{id:'court',name:'Test courts',lat:38,lon:-77,access:'public'},startsAt:'2030-06-15T10:00:00Z',endsAt:'2030-06-15T11:00:00Z',timeZone:'UTC',format:'doubles',capacity:4,playerCount:2,visibility:'group',groupId:id,groupVisibility:'private',groupName:'Test group',organizer:{id:'host',displayName:'Host'},status:'scheduled',joined:true,isOrganizer:role==='owner'});
 await page.route('**/api/**',async r=>{
  const path=new URL(r.request().url()).pathname;
  if(r.request().method()!=='GET')writes++;
  if(path.startsWith('/api/media/group/'))return r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="640" height="320"><rect width="640" height="320" fill="#176747"/></svg>'});
  let json:any={players:[],notifications:[],invitations:[]};
  if(path==='/api/auth/me')json={player:{id:'viewer',displayName:'Viewer'},csrfToken:'csrf'};
  if(path===`/api/groups/${id}`)json={group:{id,name:'Test tennis group',visibility:'private',generalLocation:'Test park',publicDescription:'This is a long group description. '.repeat(35),memberCount:5},membership:active?{status:'active',role}:null,...active?{content:{description:'This is a long members-only description. '.repeat(35),skillPreference:'any',version:1}}:{},discussionCount:0,archived:false};
  if(path==='/api/games/feed')json={games:[game('first'),game('second'),{...game('third'),seriesId:'other-series',title:'A much longer series name for Saturday and Tuesday tennis games'}],nextCursor:null};
  if(path==='/api/games/first/chat'){chatReads++;json={available:true,series:true,roomId:'existing-series-room',canSend:role==='owner',expiresAt:Date.now()+86400000,closesAt:Date.now()+3600000,muted:role==='member',unread:2,messages:[],hasOlder:false,viewerId:'viewer'};}
  await r.fulfill({json});
 });
 await page.goto('/play-together/group?id='+id);
 const badges=page.locator('.pt-group-top-badges');await expect(badges.getByText('Private',{exact:true})).toBeVisible();
 if(active){await expect(badges.getByText('Any skill level',{exact:true})).toBeVisible();const positions=await badges.locator('span').evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect().y));expect(positions[0]).toBe(positions[1]);}
 else await expect(badges.getByText('Any skill level',{exact:true})).toHaveCount(0);
 await expect(page.getByText('Skill preference: any',{exact:true})).toHaveCount(0);
 await expect(page.getByText('The description and member list below are available to approved members.',{exact:true})).toHaveCount(0);
 const descriptions=page.locator('.pt-group-description');
 await expect(descriptions).toHaveCount(active?2:1);
 const firstDescription=descriptions.first(),paragraph=firstDescription.locator('p');
 await expect(firstDescription.getByRole('button',{name:'Show more',exact:true})).toBeVisible();
 const collapsed=await paragraph.evaluate(n=>({height:n.clientHeight,line:parseFloat(getComputedStyle(n).lineHeight)}));expect(collapsed.height).toBeLessThanOrEqual(collapsed.line*3+1);
 await firstDescription.getByRole('button',{name:'Show more',exact:true}).click();
 expect(await paragraph.evaluate(n=>n.clientHeight)).toBeGreaterThan(collapsed.height);
 await firstDescription.getByRole('button',{name:'Show less',exact:true}).click();
 await expect(firstDescription.getByRole('button',{name:'Show more',exact:true})).toHaveAttribute('aria-expanded','false');
 const cover=page.locator('.pt-photo-group .pt-photo-preview');await expect(cover).toBeVisible();
 expect((await cover.boundingBox())!.height).toBeLessThanOrEqual(160);
 if(role==='owner'){
  await expect(page.getByRole('button',{name:'Remove photo',exact:true})).toBeHidden();
  const pencil=page.getByRole('button',{name:'Manage group cover',exact:true});await pencil.click();
  await expect(page.getByRole('button',{name:'Manage cover photo',exact:true})).toHaveCount(0);
  await expect(page.getByRole('button',{name:'Change cover photo',exact:true})).toBeVisible();
  await expect(page.getByRole('button',{name:'Remove photo',exact:true})).toBeVisible();
  await expect(pencil).toHaveAttribute('aria-expanded','true');
  await pencil.click();
  await expect(page.getByRole('button',{name:'Change cover photo',exact:true})).toBeHidden();
  await expect(pencil).toHaveAttribute('aria-expanded','false');
  await pencil.click();
  await expect(page.getByRole('button',{name:'Change cover photo',exact:true})).toBeVisible();
 }else await expect(page.getByRole('button',{name:'Manage group cover',exact:true})).toHaveCount(0);
 const chats=page.getByRole('region',{name:'Group series chats'});
 if(active){
  await expect(chats).toBeVisible();
  const open=chats.getByRole('button',{name:'Open series chat for Daily 10 AM tennis',exact:true});
  await expect(open).toHaveCount(1);expect(chatReads).toBe(0);
  const rows=chats.locator('.pt-series-chat-row');await expect(rows).toHaveCount(2);
  const boxes=await rows.evaluateAll(nodes=>nodes.map(n=>({x:n.getBoundingClientRect().x,width:n.getBoundingClientRect().width,height:n.getBoundingClientRect().height,icons:n.querySelector('.pt-series-chat-icons')!.getBoundingClientRect().right})));
  expect(boxes[0].width).toBe(boxes[1].width);expect(boxes[0].icons).toBe(boxes[1].icons);expect(boxes.every(b=>b.height>=44)).toBe(true);
  await open.click();await expect(page.getByRole('dialog',{name:'Series chat',exact:true})).toBeVisible();expect(chatReads).toBeGreaterThan(0);
  const bell=page.getByRole('button',{name:role==='member'?'Unmute chat push':'Mute chat push',exact:true});
  await expect(bell).toBeVisible();await expect(bell).toHaveAttribute('aria-pressed',String(role==='member'));
  await expect(page.locator('.pt-chat-unread')).toContainText('2');
  if(role==='owner'){await expect(page.getByRole('textbox',{name:'Message the series',exact:true})).toBeVisible();await expect(page.getByRole('button',{name:'Send message',exact:true})).toBeDisabled();}
  else await expect(page.getByText('Read-only conversation',{exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Close chat',exact:true}).click();await expect(page.getByRole('dialog')).toHaveCount(0);await expect(open).toBeFocused();
  await open.click();await expect(page.getByRole('dialog',{name:'Series chat',exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Close chat',exact:true}).click();
 }else await expect(chats).toHaveCount(0);
 expect(writes).toBe(0);expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(393);
 await page.screenshot({path:`/private/tmp/opencourts-group-cover-chat-${role}-${theme}.png`,fullPage:true});
});
