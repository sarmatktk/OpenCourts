import {test,expect} from '@playwright/test';
for(const colorScheme of ['light','dark'] as const){
 test(`Near me requests device location and searches nearby in ${colorScheme}`,async({page,context})=>{
 await page.setViewportSize({width:440,height:956});await page.emulateMedia({colorScheme});await context.grantPermissions(['geolocation']);await context.setGeolocation({latitude:38.8766,longitude:-77.3848});
 await page.addInitScript(()=>localStorage.setItem('opencourts-place-v2',JSON.stringify({label:'Fairfax, VA',lat:38.8462,lon:-77.3064})));
 await page.route('**/api/**',r=>r.fulfill({json:{elements:[],periods:[],alerts:[],assessments:[],notifications:[],player:null}}));await page.goto('/');
 const nearby=page.waitForRequest(r=>{const u=new URL(r.url());return u.pathname==='/api/courts'&&u.searchParams.get('lat')==='38.8766';});await page.getByRole('button',{name:'Show court map',exact:true}).click();await page.locator('.map-locate').click();const request=await nearby;expect(new URL(request.url()).searchParams.get('lon')).toBe('-77.3848');await expect(page.locator('.results-head h2')).toHaveText('Your location');
 });
 test(`Near me shows location denial inside map in ${colorScheme}`,async({page})=>{
 await page.setViewportSize({width:375,height:800});await page.emulateMedia({colorScheme});await page.addInitScript(()=>{Object.defineProperty(navigator,'geolocation',{value:{getCurrentPosition:(_success:unknown,error:(e:{code:number})=>void)=>error({code:1})}});});
 await page.addInitScript(()=>localStorage.setItem('opencourts-place-v2',JSON.stringify({label:'Fairfax, VA',lat:38.8462,lon:-77.3064})));
 await page.route('**/api/**',r=>r.fulfill({json:{elements:[],periods:[],alerts:[],assessments:[],notifications:[],player:null}}));await page.goto('/');await page.getByRole('button',{name:'Show court map',exact:true}).click();await page.locator('.map-locate').click();await expect(page.locator('.map-location-notice')).toContainText('disabled or blocked');await expect(page.getByRole('button',{name:'Show court map',exact:true})).toHaveAttribute('aria-pressed','true');await page.getByRole('button',{name:'Search instead',exact:true}).click();await expect(page.getByRole('combobox',{name:'Search by address, city, or ZIP code'})).toBeFocused();
 });
}

for (const outcome of ['success', 'error'] as const) {
  test(`late Near me ${outcome} does not replace a newer court search`, async ({page}) => {
    await page.setViewportSize({width: 1440, height: 900});
    await page.addInitScript(() => {
      localStorage.setItem('opencourts-place-v2', JSON.stringify({label: 'Fairfax, VA', lat: 38.8462, lon: -77.3064}));
      Object.defineProperty(navigator, 'geolocation', {
        value: {
          getCurrentPosition(success: (position: unknown) => void, error: (failure: {code: number}) => void) {
            window.addEventListener('test-gps-success', () => success({coords: {latitude: 38.8766, longitude: -77.3848}}), {once: true});
            window.addEventListener('test-gps-error', () => error({code: 3}), {once: true});
          },
        },
      });
    });
    await page.route('**/api/**', route => {
      const path = new URL(route.request().url()).pathname;
      return route.fulfill({json: path === '/api/geocode'
        ? {result: {display_name: 'Seattle, Washington', lat: 47.6062, lon: -122.3321, country_code: 'us'}}
        : {elements: [], periods: [], alerts: [], assessments: [], notifications: [], player: null}});
    });
    const gpsRequests: string[] = [];
    page.on('request', request => {
      const url = new URL(request.url());
      if (url.pathname === '/api/courts' && url.searchParams.get('lat') === '38.8766') gpsRequests.push(request.url());
    });
    await page.goto('/');
    await page.locator('.desktop-locate').click();
    await page.getByRole('combobox', {name: 'Search by address, city, or ZIP code'}).fill('Seattle, Washington');
    await page.getByRole('button', {name: /find courts/i}).click();
    await expect(page.locator('.results-head h2')).toHaveText('Seattle, Washington');
    await page.evaluate(value => {
      window.dispatchEvent(new Event('test-gps-' + value));
      return new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
    }, outcome);
    await expect(page.locator('.results-head h2')).toHaveText('Seattle, Washington');
    await expect(page.getByText('Finding your location timed out.', {exact: false})).toHaveCount(0);
    expect(gpsRequests).toEqual([]);
  });
}
