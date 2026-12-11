import {test,expect} from '@playwright/test';
for(const width of [375,1440])for(const theme of ['light','dark'])test(`moderator analytics ${width} ${theme}`,async({page})=>{
 await page.setViewportSize({width,height:1000});
 await page.emulateMedia({colorScheme:theme as 'light'|'dark',reducedMotion:'reduce'});
 let requests=0;
 await page.route('**/api/**',route=>{
  const path=new URL(route.request().url()).pathname;
  let json:unknown={players:[],reports:[],actions:[],notifications:[]};
  if(path==='/api/auth/me')json={player:{id:'staff',displayName:'Staff'},csrfToken:'csrf'};
  if(path==='/api/players/blocks')json={players:[],moderator:true};
  if(path==='/api/players/moderation/analytics'){requests++;json={generatedAt:Date.now(),counts:{total:120,enabled:118,suspended:2,newToday:3,new7Days:12,new30Days:38,activeToday:15,active7Days:45,active30Days:88,recentlyActive:4}};}
  return route.fulfill({json});
 });
 await page.goto('/play-together/players');
 const tab=page.getByRole('button',{name:'Analytics',exact:true});await expect(tab).toBeVisible();await expect(tab).toHaveAttribute('aria-pressed','true');
 const region=page.getByRole('region',{name:'User analytics'});
 await expect(region.locator('dd').first()).toHaveText('3');expect(requests).toBe(1);
 await expect(region.locator('.pt-analytics-today')).toContainText('3');await expect(region.locator('.pt-analytics-today')).toContainText('new accounts today');
 await expect(region).toContainText('midnight UTC');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
 await expect(page.locator('.app').first()).toHaveClass(theme==='dark'?/dark/:/^(?!.*dark)/);
 const colors=await region.locator('.pt-analytics-grid>div').first().evaluate(el=>({background:getComputedStyle(el).backgroundColor,color:getComputedStyle(el).color}));
 expect(colors.background).not.toBe(colors.color);
 await region.screenshot({path:`/private/tmp/opencourts-analytics-${width}-${theme}.png`});
 await region.getByRole('button',{name:'Refresh analytics'}).click();await expect.poll(()=>requests).toBe(2);
});
