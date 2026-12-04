import {test,expect} from '@playwright/test';
for(const width of [320,393,1280])for(const theme of ['light','dark'] as const)test(`compact group cards and expandable descriptions ${width} ${theme}`,async({page})=>{
 await page.setViewportSize({width,height:852});await page.emulateMedia({colorScheme:theme});
 await page.route('**/play-together/group?id=first',r=>r.fulfill({contentType:'text/html',body:'<h1>Group destination</h1>'}));
 await page.route('**/api/auth/me',r=>r.fulfill({json:{player:{id:'viewer',displayName:'Viewer'},csrfToken:'csrf'}}));
 await page.route('**/api/groups**',r=>r.fulfill({json:{groups:[{id:'first',name:'Reston Tennis',generalLocation:'Reston',visibility:'private',publicDescription:'This is a long group description. '.repeat(30),memberCount:5},{id:'second',name:'Another group',generalLocation:'A much longer location in the greater Washington metropolitan area, Virginia',visibility:'public',publicDescription:'Short description.',memberCount:25}],next:null}}));
 await page.route('**/api/games/notifications**',r=>r.fulfill({json:{notifications:[]}}));
 for(const path of ['/play-together/groups','/play-together/my-groups']){
  await page.goto(path);
  if(path.endsWith('/groups')){
   const input=page.getByRole('searchbox',{name:'Group name or general location'}),search=page.getByRole('button',{name:'Search groups',exact:true});
   const fieldBox=await input.boundingBox(),buttonBox=await search.boundingBox();expect(fieldBox).not.toBeNull();expect(buttonBox!.x).toBeGreaterThan(fieldBox!.x);expect(Math.abs(fieldBox!.y-buttonBox!.y)).toBeLessThanOrEqual(1);
  }
  const cards=page.locator('.pt-group-card');await expect(cards).toHaveCount(2);
  const first=cards.first(),description=first.locator('.pt-group-description-text');
  await expect(first.getByRole('button',{name:'Show more',exact:true})).toBeVisible();
  const before=await description.evaluate(n=>({height:n.clientHeight,line:parseFloat(getComputedStyle(n).lineHeight)}));expect(before.height).toBeLessThanOrEqual(before.line*3+1);
  const positions=await first.locator('.pt-group-card-meta p').evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect().y+n.getBoundingClientRect().height/2));expect(Math.abs(positions[0]-positions[1])).toBeLessThanOrEqual(1);
  await expect(first.getByRole('link',{name:'View group preview'})).toHaveCount(0);
  await first.getByRole('button',{name:'Show more',exact:true}).click();await expect(page).toHaveURL(new RegExp(path+'$'));expect(await description.evaluate(n=>n.clientHeight)).toBeGreaterThan(before.height);
  await first.getByRole('button',{name:'Show less',exact:true}).click();
  await expect(cards.nth(1).getByRole('button',{name:'Show more',exact:true})).toHaveCount(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  if(path.endsWith('/my-groups')){const link=first.getByRole('link',{name:'Reston Tennis',exact:true});await link.focus();await page.keyboard.press('Enter');}
  else await first.click({position:{x:8,y:8}});
  await expect(page).toHaveURL(/\/play-together\/group\?id=first$/);
 }
 await page.goto('/play-together/groups');
 await page.screenshot({path:`/private/tmp/opencourts-compact-group-cards-${width}-${theme}.png`,fullPage:true});
});
