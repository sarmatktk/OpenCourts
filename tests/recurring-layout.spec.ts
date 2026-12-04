import {test,expect,type Page} from '@playwright/test';
const profiles=[{name:'320-light',width:320,dark:false,zoom:1},{name:'390-dark',width:390,dark:true,zoom:1},{name:'1280-light',width:1280,dark:false,zoom:1},{name:'640-light-200pct',width:640,dark:false,zoom:2}];
async function inspect(page:Page,name:string,width:number){
    await page.evaluate(()=>document.fonts.ready);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+1);
    for(const control of await page.locator('main button:visible, main input:visible, main select:visible').all())await expect(control).toHaveAccessibleName(/.+/);
    const contrast=await page.locator('.pt-panel').evaluateAll(panels=>{
        const canvas=document.createElement('canvas');canvas.width=canvas.height=1;const context=canvas.getContext('2d')!;
        const rgb=(value:string)=>{context.clearRect(0,0,1,1);context.fillStyle=value;context.fillRect(0,0,1,1);const [r,g,b,a]=context.getImageData(0,0,1,1).data;return [r,g,b,a/255];};
        const blend=(front:number[],back:number[])=>[0,1,2].map(i=>front[i]*front[3]+back[i]*(1-front[3])).concat(1);
        const luminance=(color:number[])=>color.slice(0,3).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;}).reduce((n,v,i)=>n+v*[.2126,.7152,.0722][i],0);
        const failures:string[]=[];
        for(const panel of panels)for(const element of panel.querySelectorAll('p,small,strong,legend,label,button,input,select,li,h1,h2,h3')){
            const style=getComputedStyle(element);if(!(element as HTMLElement).offsetHeight||element.matches(':disabled')||!element.textContent?.trim()&&!element.matches('input,select'))continue;
            const ancestors:Element[]=[];for(let ancestor:Element|null=element;ancestor;ancestor=ancestor.parentElement)ancestors.unshift(ancestor);
            let background=[255,255,255,1];for(const ancestor of ancestors)background=blend(rgb(getComputedStyle(ancestor).backgroundColor),background);
            const foreground=blend(rgb(style.color),background),lighter=Math.max(luminance(foreground),luminance(background)),darker=Math.min(luminance(foreground),luminance(background));
            const threshold=parseFloat(style.fontSize)>=24||parseFloat(style.fontSize)>=18.66&&Number(style.fontWeight)>=700?3:4.5;
            const ratio=(lighter+.05)/(darker+.05);if(ratio+.01<threshold)failures.push(`${element.tagName}: ${element.textContent?.trim().slice(0,45)} (${ratio.toFixed(2)})`);
        }return failures;
    });expect(contrast).toEqual([]);
    await page.screenshot({path:`/private/tmp/opencourts-recurring-layout-${name}.png`,fullPage:true});
}
for(const profile of profiles)test(`recurring management layout and keyboard ${profile.name}`,async({page})=>{
    await page.setViewportSize({width:profile.width,height:900});await page.emulateMedia({colorScheme:profile.dark?'dark':'light'});
    const rows=Array.from({length:20},(_,i)=>({id:'game-'+i,startsAt:new Date(Date.UTC(2030,0,8+i,10)).toISOString(),startLocal:'2030-01-08T10:00',timeZone:'America/New_York',status:'scheduled',exception:i===0,editable:true,original:{ordinal:i+53,week:i+27,weekday:2,localDate:'2030-01-08'}}));
    await page.route('**/api/auth/me',r=>r.fulfill({json:{player:{id:'host',displayName:'Host'},csrfToken:'csrf'}}));
    await page.route('**/api/games/scheduling-capabilities',r=>r.fulfill({json:{version:1,weekly:{enabled:true},weekdayStop:{enabled:true},extension:{enabled:true},preview:{enabled:true}}}));
    await page.route('**/api/games/anchor/series',r=>r.fulfill({json:{games:[],seriesId:'series'}}));
    await page.route('**/api/games/anchor/series/schedule?**',r=>r.fulfill({json:{version:3,games:rows,nextCursor:null,summary:{status:'active',timeZone:'America/New_York',startTime:'10:00',weekdays:[2,3],coverageEndLocalDate:'2030-07-01'}}}));
    await page.route('**/api/games/game-0/series/reschedule/preview',r=>{expect(r.request().postDataJSON()).toMatchObject({scope:'weekday',preserveExceptions:true});return r.fulfill({json:{planHash:'hash',affectedCount:20,affected:rows.map(row=>({id:row.id,oldStart:Date.parse(row.startsAt),newStart:Date.parse(row.startsAt)+3600000,timeZone:row.timeZone,originalLocalDate:row.original.localDate,exception:row.exception})),skippedCounts:{pastOrStarted:2,individualExceptionPreserved:1},repeatPattern:{unchanged:true,startTime:'10:00',weekdays:[2,3],status:'active'}}});});
    await page.goto('/play-together/manage-series?id=anchor');await expect(page.getByText(/20 retained dates/)).toBeVisible();
    if(profile.zoom!==1)await page.addStyleTag({content:'.pt-page :is(p,li,small,legend,label,summary,input,select,button){font-size:32px!important;line-height:1.5!important}.pt-page h1{font-size:64px!important}.pt-page h2{font-size:56px!important}'});
    await inspect(page,profile.name+'-dates',profile.width);
    await page.getByLabel('Action',{exact:true}).selectOption('reschedule');await page.getByLabel('Apply to',{exact:true}).selectOption('weekday');await page.getByLabel('New date and time',{exact:true}).fill('2030-01-09T11:00');
    const review=page.getByRole('button',{name:'Review changes',exact:true});await review.focus();await page.keyboard.press('Enter');await expect(page.getByRole('heading',{name:'Review schedule changes'})).toBeFocused();
    await inspect(page,profile.name+'-review',profile.width);
    const edit=page.getByRole('button',{name:'Edit changes',exact:true});await edit.scrollIntoViewIfNeeded();await edit.focus();await page.keyboard.press('Tab');await expect(page.getByRole('button',{name:'Confirm changes',exact:true})).toBeFocused();
    const blocked=await page.getByRole('button',{name:'Confirm changes',exact:true}).evaluate(element=>{const rect=element.getBoundingClientRect();const top=document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2);return !element.contains(top);});expect(blocked).toBe(false);
    await edit.focus();await page.keyboard.press('Enter');await expect(page.getByRole('button',{name:'Review changes',exact:true})).toBeFocused();
});
