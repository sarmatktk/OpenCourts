import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const ball = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8"/><path d="M6 4.9c2.5 2.2 4 4.6 4 7.1s-1.5 4.9-4 7.1M18 4.9c-2.5 2.2-4 4.6-4 7.1s1.5 4.9 4 7.1" stroke="currentColor" stroke-width="1.5"/></svg>';
const guideIcons = {
  'best-time-to-play-tennis.html': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2v2m4.93.93-1.41 1.41M20 12h2M2 12h2m4-7.07L6.59 6.34"/><path d="M12 9a4 4 0 0 1 4 4"/><path d="M7 18a4 4 0 0 1 1.8-7.6A6 6 0 0 1 19 15a3 3 0 0 1-1 5H8a3 3 0 0 1-1-2Z"/></svg>',
  'tennis-courts-after-rain.html': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 16.6A4.5 4.5 0 0 0 18 8a6 6 0 0 0-11.6 1.6A4.5 4.5 0 0 0 6 18"/><path d="M9 15v5m4-7v5m4-3v5"/></svg>',
  'public-tennis-courts-fairfax-va.html': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>',
  'pickleball.html': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 5.5 6 7m11 0-2-1.5M8 18.5 6 17m11 0-2 1.5"/></svg>',
  'pickleball-courts-near-me.html': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>',
  'pickleball-weather.html': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2v2m4.93.93-1.41 1.41M20 12h2M2 12h2m4.93-7.07L6.52 6.34"/><path d="M7 18a4 4 0 0 1 1.8-7.6A6 6 0 0 1 19 15a3 3 0 0 1-1 5H8a3 3 0 0 1-1-2Z"/></svg>',
  'find-pickleball-players.html': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M20 8v6m3-3h-6"/></svg>',
  'public-pickleball-courts-fairfax-va.html': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>',
};
const guideArrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10"/></svg>';
const pagePath = file => `/${file.replace(/\.html$/, '')}`;
const pages = [
  {
    file: 'pickleball.html', title: 'Pickleball Courts, Weather & Games | OpenCourts',
    sport: 'pickleball',
    description: 'Find pickleball courts, compare local weather, and connect with players through games and groups. Explore pickleball with OpenCourts.',
    social: 'social-preview-v2.png', socialAlt: 'OpenCourts helps players find courts, check weather, and connect through games and groups.',
    kicker: 'PICKLEBALL ON OPENCOURTS', heading: 'Find courts. Find players. Play more.',
    intro: 'Explore pickleball courts on the map, check local playing conditions, and find people to play with. OpenCourts also supports tennis, so you can use one place for both sports.',
    primary: 'Find pickleball courts', primaryHref: '/?sport=pickleball#explore',
    preview: { label: 'PICKLEBALL, YOUR WAY', title: 'One place to plan your next game', rows: [['Court finder', 'Map and nearby list'], ['Local conditions', 'Forecast and recent rain estimates'], ['Play together', 'Games, players, and groups']], note: 'Court discovery is available without an account; community features may ask you to sign in.' },
    facts: [['Courts', 'map and nearby list'], ['Weather', 'forecast and rain estimates'], ['Community', 'games, players, and groups']],
    detailKicker: 'START WITH WHAT YOU NEED', detailTitle: 'From court search to game day.',
    detailIntro: 'Go straight to the feature that helps with today’s plan. Public court discovery does not require an account.',
    details: [
      ['Choose the kind of court', 'A regulation pickleball court is 20 by 44 feet, the same playing dimensions used for singles and doubles. Dedicated facilities have permanent pickleball markings; shared courts use additional lines on a larger court, so check the facility notes and bring a net only when required. See the <a class="landing-text-link" href="https://usapickleball.org/rules/" target="_blank" rel="noopener noreferrer">USA Pickleball official rules</a>.'],
      ['Plan around the conditions', 'Compare the hourly forecast for wind, precipitation, and temperature, then check the recent-rain estimate. Wind can move a pickleball off line; tree cover and nearby buildings can make conditions at the court differ from the forecast.'],
      ['Know what a listing can tell you', 'A map pin helps you locate a facility; it does not show whether a court is occupied, reserved, unlocked, or playable right now. Confirm rules and closures with the venue before traveling.'],
      ['Turn the plan into a game', 'Browse pickleball games or groups to find people, a time, and a level that suit you. Check the game details before requesting to join; community features may ask you to sign in. If you’re hosting, see how to <a class="landing-text-link" href="/organize-pickleball-games">organize a pickleball game</a>.'],
    ],
    practicalKicker: 'A SIMPLE WAY TO PLAN', practicalTitle: 'Choose a court, a time, and your people.',
    practical: [
      ['Start with your constraints', 'Search your destination, then compare distance, dedicated versus shared courts, and any access or lighting details that are actually listed.'],
      ['Check the time and conditions', 'Look at the hourly wind and rain forecast for the planned session. If it rained, use radar only to decide which venue to check first, not as proof that the surface is dry.'],
      ['Confirm the venue rules', 'Check whether the court is public, reservation-based, or part of a paid facility. Verify hours, fees, nets, and temporary closures with the operator; those details may be missing from map data.'],
      ['Have a backup', 'Save a second nearby option in case courts are busy or unavailable. OpenCourts does not report live occupancy or reserve a court.'],
    ],
    faqTitle: 'Pickleball on OpenCourts: common questions',
    faq: [
      ['Can I search courts without creating an account?', 'Yes. Public court discovery is available without signing in. Games, player discovery, and groups may require an account.'],
      ['Does a court listing mean the court is open?', 'No. Listings help you find mapped locations; they do not report live occupancy, reservations, closures, or surface conditions. Confirm details with the venue.'],
      ['Can I use OpenCourts for tennis too?', 'Yes. OpenCourts supports tennis and pickleball. Choose the sport in the court finder to see the relevant mapped courts.'],
    ],
    note: 'Court locations and attributes come from OpenStreetMap and may be incomplete or out of date. Forecasts and radar estimates help with planning; they do not confirm court availability, surface dryness, or safety.',
    closing: 'Find a place and make a plan.', secondary: 'Explore pickleball courts', secondaryHref: '/?sport=pickleball#explore', relatedLabel: 'Pickleball hub',
    breadcrumb: ['Pickleball'],
  },
  {
    file: 'pickleball-courts-near-me.html', title: 'Pickleball Courts Near Me | Map & Local Conditions | OpenCourts',
    sport: 'pickleball',
    description: 'Find pickleball courts near you with a map and nearby list. Compare mapped details, then confirm access and current rules with the venue.',
    social: 'social-preview-v2.png', socialAlt: 'OpenCourts court map and local planning tools for pickleball players.',
    kicker: 'COURT FINDER', heading: 'Find pickleball courts near you.',
    intro: 'Open the pickleball court map to search an address, city, ZIP code, or your current area. Compare nearby mapped locations and the details available for each court.',
    primary: 'Explore courts near you', primaryHref: '/?sport=pickleball#explore',
    preview: { label: 'COURTS NEAR YOU', title: 'Search and compare', rows: [['Map + list', 'See nearby mapped locations'], ['Court details', 'Review attributes when listed'], ['Directions', 'Open a route to a mapped court']], note: 'OpenCourts does not show live occupancy or reservation availability.' },
    facts: [['Map', 'nearby court locations'], ['Filters', 'available listed attributes'], ['Directions', 'to mapped locations']],
    detailKicker: 'SEARCH WITH CONTEXT', detailTitle: 'A court map with details you can check.',
    detailIntro: 'The finder uses mapped court information. It does not reserve a court or guarantee that a location is open to everyone.',
    details: [
      ['Find the right type of court', 'A dedicated court has pickleball-specific lines and a net; a shared-use court may use tennis net posts and need a portable pickleball net. Check venue notes before packing equipment.'],
      ['Use the filters carefully', 'Narrow results by distance and surface, show only courts explicitly tagged for public access, or use the “With lights” filter. A missing public-access tag is unknown—not proof a court is private.'],
      ['Don’t assume “public” means free', 'OpenCourts has no reliable universal free-court indicator. Public venues may still charge, require a permit, or set reservation hours; confirm fees and access with the operator.'],
      ['Read missing details as unknown', 'Court locations and listed attributes are based on OpenStreetMap. Lights, court count, surface, indoor status, and access may be absent or out of date; check the linked map source or venue when a detail matters.'],
    ],
    practicalKicker: 'BEFORE YOU HEAD OUT', practicalTitle: 'Use the map as a starting point.',
    practical: [
      ['Set your area and filters', 'Search near your destination. Narrow by distance or surface, filter for explicitly confirmed public access, or prioritize courts tagged as lighted. These filters rely on mapped attributes, so an incomplete listing may not appear in filtered results.'],
      ['Check the venue', 'Confirm public access, fees, reservations, open-play schedules, and temporary closures with the facility.'],
      ['Plan for the weather', 'Review the local forecast and recent rain estimates, then inspect the actual court surface.'],
    ],
    faqTitle: 'Questions about finding pickleball courts',
    faq: [
      ['Are public pickleball courts always free?', 'No. Public access does not guarantee free play. A facility may charge a fee, require a permit, or reserve court time. Check with the operator.'],
      ['Can OpenCourts tell me whether a court is available now?', 'No. OpenCourts does not show live occupancy or reservation availability. Check the facility’s current schedule and closures.'],
      ['What does “confirmed public access” mean?', 'That filter includes courts explicitly marked public in the mapped data. Missing access information is unknown, so a court may be excluded even if it is open to the public.'],
      ['Why can a court be missing from the map?', 'The directory is based on OpenStreetMap contributions. New courts and missing attributes may take time to appear; check the source map or send corrections to OpenStreetMap.'],
    ],
    note: 'Court data comes from <a class="landing-text-link" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a>. Listings can be incomplete or outdated and do not show live occupancy or reservation availability.',
    closing: 'See which courts are mapped around you.', secondary: 'Open the pickleball court map', secondaryHref: '/?sport=pickleball#explore', relatedLabel: 'Pickleball courts near me',
    breadcrumb: ['Pickleball', 'Courts near me'],
  },
  {
    file: 'pickleball-weather.html', title: 'Pickleball Weather | Check Wind, Rain & Best Times to Play | OpenCourts',
    sport: 'pickleball',
    description: 'Check hourly wind, rain chance, temperature, and daylight near outdoor pickleball courts. Compare local forecasts before choosing a time to play.',
    social: 'social-play-weather.png', socialAlt: 'OpenCourts local weather planning for outdoor racquet sports.',
    kicker: 'PICKLEBALL WEATHER', heading: 'Pickleball weather near you',
    intro: 'For outdoor pickleball, look for a dry daylight window with light winds and comfortable temperatures. Check gusts as well as steady wind, especially at exposed courts. Compare hourly conditions near the court you plan to visit.',
    primary: 'Check local pickleball weather', primaryHref: '/?sport=pickleball#conditions',
    preview: { label: 'LOCAL PLAYING CONDITIONS', title: 'Forecast context at a glance', rows: [['Wind', 'A larger factor for pickleball scoring'], ['Rain', 'Forecast chance and recent radar estimates'], ['Temperature', 'Cold and heat affect the play score']], note: 'Forecasts and radar estimates do not measure the court surface.' },
    facts: [['7 days', 'available forecast'], ['Daylight', 'playing windows'], ['Radar', 'recent area precipitation estimates']],
    detailKicker: 'READ THE ESTIMATE', detailTitle: 'Useful guidance, with limits.',
    detailIntro: 'The weather tools help compare times and nearby places. They cannot observe a court surface or confirm safe playing conditions.',
    details: [
      ['Wind: compare sheltered options', 'The light ball can drift in crosswinds, making placement and serving less predictable. Check wind direction as well as speed; a court screened by buildings or trees may feel different, but gusts can still reach it.'],
      ['Rain: inspect the surface', 'Recent radar estimates show precipitation near a location, not water on the court. Shaded areas, puddles, and court drainage affect drying time. Do not play on a slick surface; contact the facility if conditions are unclear.'],
      ['Heat and cold: plan for comfort', 'Check temperature, humidity or heat index when shown, wind chill in colder weather, and any local advisories. Bring water and layers appropriate to the forecast, and take breaks as needed.'],
      ['Daylight: leave a margin', 'Use the listed daylight window to avoid starting a session near sunset. A daylight estimate does not confirm that court lights work or that lighting is available.'],
      ['What the OpenCourts play score means', 'The hourly score is a comparison aid, not a safety rating. It reflects forecast temperature, wind, and rain probability; forecast snow or ice sharply limits the score. Read the displayed factor labels to see what is affecting a time window.'],
      ['How recent-rain estimates work', 'For U.S. courts, OpenCourts compares NOAA/NWS MRMS radar precipitation estimates around mapped court coordinates over recent one-, three-, and six-hour periods. Radar can miss a new or localized shower; it cannot see puddles, drainage, shade, or actual surface dryness.'],
    ],
    practicalKicker: 'MAKE A WEATHER-AWARE PLAN', practicalTitle: 'Compare the forecast, then check the court.',
    practical: [
      ['Choose a court area first', 'Weather can vary across a metro area. Search near the courts you would actually use rather than relying on a forecast for a distant city center.'],
      ['Compare hours, not just days', 'Review the expected wind, precipitation, temperature, and daylight for your planned start time. A daily summary can hide a calmer or drier window later in the day. Use the play score to compare windows, then read the listed factors.'],
      ['Use rain estimates as a shortlist', 'Compare recent radar around nearby courts to decide which venue to check first. Then inspect the surface and confirm any closure with the operator.'],
      ['Make a backup plan', 'If wind, heat, rain, or early sunset makes the outdoor option uncomfortable, check for an indoor facility and confirm its access, fees, and reservation rules directly.'],
    ],
    faqTitle: 'Pickleball weather questions',
    faq: [
      ['Does a low recent-rain estimate mean the court is dry?', 'No. Radar estimates precipitation over an area. They cannot detect puddles, shade, court drainage, or whether a surface has dried. Inspect the court and follow venue notices.'],
      ['How do I find the best time to play?', 'Compare hourly forecast windows near the courts you plan to use. Check wind, rain chance, temperature, daylight, and the listed score factors; venue conditions can differ from the area forecast.'],
      ['Is the OpenCourts play score a safety rating?', 'No. It is a planning aid for comparing forecast windows, not a safety or court-condition determination. Follow local weather alerts and your own judgment.'],
    ],
    note: 'U.S. recent-rain estimates use <a class="landing-text-link" href="https://mapservices.weather.noaa.gov/raster/rest/services/obs/mrms_qpe/ImageServer" target="_blank" rel="noopener noreferrer">NOAA/NWS MRMS radar precipitation data</a>. Forecasts describe conditions in an area; neither data source confirms that a court is dry, open, available, or safe.',
    closing: 'Check the forecast before choosing a court.', secondary: 'Explore courts and weather', secondaryHref: '/?sport=pickleball#conditions', relatedLabel: 'Pickleball weather',
    breadcrumb: ['Pickleball', 'Weather'],
  },
  {
    file: 'find-pickleball-players.html', title: 'Find Pickleball Players Near You | OpenCourts',
    sport: 'pickleball',
    description: 'Find pickleball games, discover nearby players, and explore local groups with OpenCourts Play Together. Sign-in may be required for community features.',
    social: 'social-preview-v2.png', socialAlt: 'OpenCourts Play Together connects players through games and groups.',
    kicker: 'PLAY TOGETHER', heading: 'Find people to play pickleball with.',
    intro: 'Look for pickleball games, discover players by location, and explore groups built around playing together. Use the court finder first if you still need a place to play.',
    primary: 'Explore pickleball games', primaryHref: '/play-together?sport=pickleball#search',
    preview: { label: 'PLAY TOGETHER', title: 'Bring the next game together', rows: [['Games', 'Browse and join public games'], ['Players', 'Discover players by general location'], ['Groups', 'Find or create a pickleball community']], note: 'Community features may require an account and follow player visibility settings.' },
    facts: [['Games', 'find or organize a match'], ['Players', 'discover local connections'], ['Groups', 'build a regular community']],
    detailKicker: 'COMMUNITY FEATURES', detailTitle: 'Choose how you want to connect.',
    detailIntro: 'Play Together gives pickleball players a few ways to find one another. Profiles and community results follow the app’s privacy and visibility settings.',
    details: [
      ['Filter games to fit your plan', 'Search a city, neighborhood, or ZIP code, then choose a date, distance (5, 10, 25, or 50 miles), singles or doubles, and a skill preference. If no games appear, widen the area or remove a filter before assuming there are no local players.'],
      ['Choose an open game or make one', 'When browsing, check the time, location, player count, and any level or format notes before requesting a spot. When organizing, include those details so others can tell whether it fits.'],
      ['Write a useful invite', 'Try: “Doubles at [court/area], [day] at [time]. Looking for [number] players; [beginner-friendly / level range]. [Bring a paddle / venue net available if confirmed].” Leave access and equipment claims out unless you have verified them.'],
      ['Find players respectfully', 'Player discovery only shows people who choose to be discoverable and uses general location. Keep first meetups in public venues and use OpenCourts’ in-app tools rather than sharing another player’s private details.'],
      ['Build a regular group', 'A group can make recurring play easier to coordinate. Set expectations for skill range, pace, court costs, and how players confirm attendance; follow the group’s visibility and membership settings.'],
    ],
    practicalKicker: 'GET STARTED', practicalTitle: 'Start with the kind of game you want.',
    practical: [
      ['Pick the format', 'Decide whether you want singles or doubles, casual open play, or a planned game before searching. Put the format and approximate level in your invite.'],
      ['Choose a public meeting place', 'Agree on a court or public venue and check its reservation and access rules. A game post does not book a court.'],
      ['Confirm the roster', 'Use the game details to coordinate who is in and what to bring. Community tools may require an account; only share information you are comfortable making visible.'],
    ],
    faqTitle: 'Finding pickleball players and games',
    faq: [
      ['Can I search for games in a specific area?', 'Yes. Search by city, neighborhood, or ZIP code, then refine by date, distance, format, and skill preference.'],
      ['Do I need an account to join a game?', 'Some community actions require signing in. The game page shows the available actions and participation details.'],
      ['Does creating a game reserve its court?', 'No. A game post helps players coordinate, but it does not reserve or guarantee access to a court. Confirm court rules and booking separately.'],
    ],
    note: 'Community features may require an OpenCourts account. A public game does not reserve a court or verify another player’s identity, skill, or availability.',
    closing: 'Turn a nearby court into your next game.', secondary: 'Find pickleball players', secondaryHref: '/play-together/players?sport=pickleball', relatedLabel: 'Find pickleball players',
    breadcrumb: ['Pickleball', 'Players and games'],
  },
  {
    file: 'organize-pickleball-games.html',
    title: 'Pickleball Game Organizer | Schedule Games with OpenCourts',
    sport: 'pickleball',
    description: 'Plan a pickleball game with a four-player doubles example, a ready-to-send invite, and a checklist for dropouts, weather, and weekly play.',
    social: 'social-preview-pickleball.png',
    socialAlt: 'OpenCourts helps players find pickleball courts, check weather, and connect through games and groups.',
    kicker: 'PICKLEBALL SCHEDULING',
    heading: 'Organize your next pickleball game',
    intro: 'Hosting casual doubles? Start with one court, four players including you, and a 90-minute window. Use the example and invite below to set up your first game, then use the weekly checklist if your group wants to keep playing.',
    primary: 'Create a pickleball game',
    primaryHref: '/play-together/create?sport=pickleball',
    preview: {
      label: 'EXAMPLE GAME PLAN',
      title: 'Saturday morning doubles',
      rows: [['Format', 'Doubles on one court'], ['Player capacity', '4 total, including the host'], ['Start and duration', 'Saturday at 9 a.m. for 90 minutes'], ['Backup', 'A nearby court or a new time']],
      note: 'Fill in your actual venue before sharing. Confirm whether the courts are reservable or first-come, first-served.',
    },
    facts: [['Singles', '2 players per court'], ['Doubles', '4 players per court'], ['Two doubles courts', '8 players on court at once']],
    detailKicker: 'PLAN A ONE-OFF GAME',
    detailTitle: 'Set the court, capacity, and invite',
    detailIntro: 'Use these decisions to fill in Create Game. Sign in when you’re ready to publish.',
    details: [
      ['Pick a court your group can actually use', 'Start with the <a class="landing-text-link" href="/pickleball-courts-near-me">pickleball court finder</a>. For shared courts, check whether you need a portable net. For first-come, first-served courts, give players a backup venue or a later time. If you want two courts, confirm both are available before setting capacity for eight players.'],
      ['Count yourself and choose who can join', 'For the example above, choose <strong>Doubles</strong>, set <strong>Courts planned</strong> to 1, and set <strong>Player capacity</strong> to 4. That leaves three other places if you’re playing. Use <strong>Unlisted</strong> to share a link with your usual group and keep it out of public search. Use <strong>Public</strong> for a listing other players can find. If you want to review who joins, choose the request option.'],
      ['Copy this invite and fill in the brackets', '<q>Saturday doubles, 9–10:30 a.m. at [park and court number]. Meet at [entrance] at 8:50. Casual play, three spots besides me. Bring [balls or net if needed]. Join here by Friday at 6 p.m. [game link]. If you can’t make it, please update your spot. I’ll confirm the court and weather by 8 a.m.</q>'],
    ],
    practicalKicker: 'HOST CHECKLIST',
    practicalTitle: 'Handle changes and make it weekly',
    practical: [
      ['Friday evening: confirm your four', 'Check who has joined. If one player drops, ask a backup player to take the open spot. With three players, agree on drills or taking turns at singles. Put the change in the game chat so everyone gets the same plan.'],
      ['Saturday morning: make the weather call', 'Check wind and rain in the <a class="landing-text-link" href="/pickleball-weather">pickleball weather guide</a> and confirm any park closures. By the time you gave players, send one clear update: play as planned, move to the backup, or cancel. Update the game if the plan changes.'],
      ['After the game: try four Saturdays', 'If players want a regular game, select weekly scheduling in Create Game and review the dates before publishing. If the dates overlap holidays or park events, adjust the schedule before publishing. Each date has its own attendance, so ask players to join the dates they can make.'],
    ],
    faqTitle: 'Common hosting questions',
    faq: [
      ['What if five or six people want to play on one court?', 'Only four can play doubles at a time. If the venue allows it, rotate one or two people in at the end of each game. Agree on how long people will sit out before you increase player capacity. Follow any park rotation rules when others are waiting.'],
      ['What if my court is missing from the search results?', 'Use <strong>Enter a court manually</strong> in Create Game. Have the facility name and street address ready, then confirm access directly with the venue.'],
      ['How can I fill a spot if I don’t know other players?', 'Try a public listing, share the game with a group where appropriate, or use the <a class="landing-text-link" href="/find-pickleball-players">guide to finding pickleball players</a>. Keep the skill expectation simple and specific, such as beginner-friendly doubles.'],
    ],
    note: 'Creating a game shares the plan. Reserve the court separately with the operator if the venue requires it.',
    closing: 'Have your court, time, and player count?',
    secondary: 'Create a pickleball game',
    secondaryHref: '/play-together/create?sport=pickleball',
    relatedLabel: 'Organize pickleball games',
    breadcrumb: ['Pickleball', 'Organize games'],
  },
  {
    file: 'public-pickleball-courts-fairfax-va.html', title: 'Public Pickleball Courts in Fairfax, VA | OpenCourts',
    sport: 'pickleball',
    description: 'Find public pickleball courts near Fairfax, Virginia. Start with Greenbriar Park’s five dedicated courts and verify current access with Fairfax County.',
    social: 'social-fairfax-courts.png', socialAlt: 'OpenCourts local court discovery around Fairfax, Virginia.',
    kicker: 'FAIRFAX COUNTY, VIRGINIA', heading: 'Public pickleball courts near Fairfax, VA.',
    intro: 'Start with Greenbriar Park in Fairfax County, where the Park Authority lists five dedicated pickleball courts. Open the map at Greenbriar, then check current rules and conditions with the County.',
    primary: 'View courts near Greenbriar Park', primaryHref: '/?sport=pickleball&park=greenbriar#explore',
    preview: { label: 'GREENBRIAR PARK', title: 'Fairfax County Park Authority listing', rows: [['5 courts', 'Dedicated pickleball courts'], ['4600 Stringfellow Road', 'Fairfax, VA 22033'], ['Access', 'Public, first come when not reserved']], note: 'Court count is from the County’s 2025 opening notice. Confirm current status with the park.' },
    facts: [['5', 'dedicated courts at Greenbriar'], ['Public', 'access when courts are unreserved'], ['Drop-in', 'rotational play at unreserved courts']],
    detailKicker: 'A VERIFIED LOCAL START', detailTitle: 'Greenbriar Park pickleball courts.',
    detailIntro: 'Greenbriar Park is a verified starting point; Fairfax County is much larger than the independent City of Fairfax. Use the <a class="landing-text-link" href="https://www.fairfaxcounty.gov/parks/locator" target="_blank" rel="noopener noreferrer">official park amenity locator</a> to check other facilities and their current listed amenities.',
    places: [
      { name: 'Greenbriar Park', slug: 'greenbriar', address: '4600 Stringfellow Road, Fairfax, VA 22033', detail: 'Fairfax County lists five dedicated pickleball courts. Courts are available for public use first come, first served except when reserved by permit. The current official page does not confirm live availability.', url: 'https://www.fairfaxcounty.gov/parks/park-news/2025/new-greenbriar-park-pickleball-courts-now-open', linkLabel: 'Fairfax County court details' },
    ],
    practicalKicker: 'BEFORE YOU GO', practicalTitle: 'Confirm the venue details.',
    practical: [
      ['Open the pickleball map', 'The map starts near Greenbriar Park with pickleball selected. Search nearby areas to compare other locations in the catalog.'],
      ['Know how drop-in play works', 'At unreserved courts, the Park Authority describes first-come, first-served drop-in rotational play. When players are waiting, limit play to one game, queue paddles at the rack or fence, and do not hold a court alone when two or more players are waiting. Check current County rules before you go.'],
      ['Check weather and park notices', 'Review the local forecast, then look for County closure notices. OpenCourts cannot confirm whether these courts are occupied, reserved, wet, or open at this moment.'],
    ],
    cityRulesUrl: 'https://www.fairfaxcounty.gov/parks/pickleball',
    faqTitle: 'Fairfax County pickleball court questions',
    faq: [
      ['How many dedicated courts are at Greenbriar Park?', 'The Fairfax County Park Authority’s October 2025 opening notice lists five new dedicated pickleball courts at Greenbriar Park. Confirm current status with the County before visiting.'],
      ['How many pickleball courts are in Fairfax County?', 'Use the County’s park amenity locator for its current court listings.'],
      ['How does drop-in play work?', 'At unreserved courts, the County describes first-come, first-served rotational play. When players are waiting, limit play to one game and use the paddle queue. Review the County’s current rules.'],
      ['Is Greenbriar Park in Fairfax City?', 'No. Greenbriar Park is in Fairfax County. The independent City of Fairfax has separate parks and court information.'],
    ],
    note: 'Greenbriar is in Fairfax County, not the independent City of Fairfax. Verify current listings, closures, reservations, and access with the County. OpenCourts uses OpenStreetMap data and is not a complete official inventory.',
    closing: 'Explore pickleball courts around Fairfax County.', secondary: 'Open the Greenbriar court map', secondaryHref: '/?sport=pickleball&park=greenbriar#explore', relatedLabel: 'Pickleball courts in Fairfax',
    breadcrumb: ['Pickleball', 'Fairfax County'],
  },
  {
    file: 'best-time-to-play-tennis.html', title: 'Best Time to Play Tennis | Seven-Day Weather Planner | OpenCourts',
    description: 'Compare daylight tennis play windows using rain chance, wind, temperature, and local forecasts. See what changes the OpenCourts play score.',
    social: 'social-play-weather.png', socialAlt: 'OpenCourts tennis weather share image with sun and weather factor labels.',
    photo: 'landing-weather.webp', photoAlt: 'Outdoor tennis court in warm morning light under a partly cloudy sky.',
    photoCaption: 'Illustrative photograph. Check the live forecast for your location.',
    kicker: 'TENNIS WEATHER', heading: 'Pick the hour, not just the day.',
    intro: 'The morning can be calm even when the afternoon turns windy. Compare daylight playing windows for your location, then see which conditions are pulling the score down.',
    primary: 'View the seven-day planner', primaryHref: '/#conditions',
    facts: [['7 days', 'of local forecast'], ['Daylight', 'playing windows'], ['Score factors', 'shown with each window']],
    detailKicker: 'READ THE FORECAST', detailTitle: 'A play score with context.',
    detailIntro: 'The number helps you compare times. The conditions beside it explain the tradeoffs.',
    details: [
      ['Rain chance', 'A low chance makes a small difference; a high chance lowers the score much more. Look at the percentage shown for the actual playing window.'],
      ['Temperature and wind', 'Temperatures from 60°F to 78°F have no temperature penalty. Wind up to 8 mph has no wind penalty. When humidity data is available, hot-weather scoring uses the estimated heat index.'],
      ['Winter conditions', 'Forecast snow or ice caps the play score at 20/100. The caution can continue after the forecast event, so check the court surface before playing.'],
    ],
    practicalKicker: 'MAKE A PLAN', practicalTitle: 'Choose a time, then a court.',
    practical: [
      ['Find your location', 'Search an address, city, or ZIP code so the forecast follows the place you plan to play.'],
      ['Compare nearby hours', 'Check the score, rain percentage, temperature, wind, and the listed score factors for each daylight window.'],
      ['Check the court', 'Use the map for access and amenities, then confirm local conditions before leaving.'],
    ],
    note: 'Play scores describe forecast conditions in an area. They do not measure a court surface or guarantee that play is safe.',
    closing: 'Find a good window. Then find a court.', secondary: 'Explore nearby courts', secondaryHref: '/#explore', relatedLabel: 'Best time to play',
  },
  {
    file: 'tennis-courts-after-rain.html', title: 'Tennis Courts After Rain | Compare Recent Radar Rain | OpenCourts',
    description: 'Check recent radar precipitation near tennis courts. Compare one-, three-, and six-hour estimates, then inspect the court before playing.',
    social: 'social-after-rain.png', socialAlt: 'OpenCourts after-rain share image with a rain cloud and radar time-window labels.',
    photo: 'landing-after-rain.webp', photoAlt: 'Wet outdoor tennis court reflecting the sky after a passing rain shower.',
    photoCaption: 'Illustrative photograph. Radar does not measure how dry a court surface is.',
    kicker: 'AFTER THE RAIN', heading: 'The rain stopped. Is the court ready?',
    intro: 'Wait until the court surface is dry and the facility is open. Compare OpenCourts’ one-, three-, and six-hour radar estimates to decide which courts to check first. Inspect the surface in person before playing.',
    primary: 'Compare recent rain near courts', primaryHref: '/#rain-planner-title',
    facts: [['1 hour', 'recent radar estimate'], ['3 hours', 'recent radar estimate'], ['6 hours', 'recent radar estimate']],
    detailKicker: 'WHAT THE DATA MEANS', detailTitle: 'Radar narrows the search.',
    detailIntro: 'OpenCourts compares estimated precipitation at court locations. It cannot tell you whether the playing surface has dried.',
    details: [
      ['Compare readings', 'Look at the one-, three-, and six-hour estimates. When complete readings are available, courts with less recent estimated rain appear first.'],
      ['Check radar quality', 'The quality label describes whether readings are complete and consistent. It is not a confidence rating that a court is dry.'],
      ['Account for what radar misses', 'A new shower, shade, drainage, and court material can change conditions. Forecast snow and ice cautions are shown separately from radar scores.'],
    ],
    practicalKicker: 'BEFORE YOU PLAY', practicalTitle: 'Use the estimate, then inspect the court.',
    practical: [
      ['Start with the lower-rain locations', 'A lower estimate points you toward courts to check; it does not clear them for play.'],
      ['Look at the surface', 'Watch for standing water, slippery patches, and shaded areas that remain wet.'],
      ['Respect closures', 'Check venue notices or posted rules before using a court after rain.'],
    ],
    note: 'Radar samples precipitation over an area, not at the net. If readings are incomplete, OpenCourts may not show a court ranking.',
    closing: 'See which courts had less rain nearby.', secondary: 'Open the live comparison', secondaryHref: '/#rain-planner-title', relatedLabel: 'Courts after rain',
  },
  {
    file: 'public-tennis-courts-fairfax-va.html', title: 'Public Tennis Courts in Fairfax, VA | OpenCourts',
    description: 'Find public tennis courts in Fairfax, VA, including lighted courts at Greenbriar Park. Compare park details and check local weather before you play.',
    social: 'social-fairfax-courts.png', socialAlt: 'OpenCourts Fairfax tennis court share image with a location pin.',
    photo: 'landing-fairfax.webp', photoAlt: 'Illustrative view of outdoor tennis courts in a leafy suburban park; not a specific Fairfax park.',
    photoCaption: 'Illustrative photograph, not a photo of a named Fairfax park.',
    kicker: 'FAIRFAX, VIRGINIA', heading: 'Find a court around Fairfax.',
    intro: 'Start with three city and county parks that list tennis courts, or open the live map to compare courts across the Fairfax area by location, surface, access, and listed lights.',
    primary: 'Explore the Fairfax map', primaryHref: '/#explore', cityPreset: true,
    facts: [['3 parks', 'city and county listings'], ['Map + list', 'nearby court details'], ['Forecast', 'plan for local weather']],
    detailKicker: 'START HERE', detailTitle: 'Three Fairfax area parks with tennis courts.',
    detailIntro: 'Choose a park to see nearby courts on the live map. City and county listings are linked on each card so you can check official details before you visit.',
    places: [
      { name: 'Van Dyck Park', slug: 'van-dyck', address: '3720 Blenheim Boulevard, Fairfax, VA 22030', detail: 'The city lists tennis courts and parking at this park.', url: 'https://www.fairfaxva.gov/Fun-Facilities/Parks/Parks-Directory/Van-Dyck-Park' },
      { name: 'Providence Park', slug: 'providence', address: '10715 West Drive, Fairfax, VA 22030', detail: 'The city lists tennis courts and parking at this park.', url: 'https://www.fairfaxva.gov/Fun-Facilities/Parks/Parks-Directory/Providence-Park' },
      { name: 'Greenbriar Park', slug: 'greenbriar', address: '4600 Stringfellow Road, Fairfax, VA 22033', detail: 'Fairfax County lists two lighted tennis courts here, plus separate pickleball courts.', url: 'https://www.fairfaxcounty.gov/parks/node/819', linkLabel: 'County park locator' },
    ],
    practicalKicker: 'FIND YOUR COURT', practicalTitle: 'Check the details before you go.',
    practical: [
      ['Compare locations', 'Open the map or list, then search a Fairfax address or ZIP code to narrow the area.'],
      ['Review what is listed', 'Filter for confirmed public access, surface, distance, and lights. An unknown label means the detail has not been mapped.'],
      ['Check park rules', 'The city says its tennis courts are first come, first served except when scheduled activities use them. Check county guidance separately for Greenbriar.'],
    ],
    cityRulesUrl: 'https://www.fairfaxva.gov/Fun-Facilities/Parks',
    note: 'Court details in OpenCourts come from OpenStreetMap contributors and can be incomplete. The photograph is illustrative; use the city’s park pages and county park locator for official details.',
    closing: 'See courts, rain, and weather for Fairfax.', secondary: 'Open the Fairfax court map', secondaryHref: '/#explore', relatedLabel: 'Fairfax courts',
  },
];

function detailMarkup(page) {
  if (page.places) return `<div class="landing-places">${page.places.map(place => `<article><div><h3>${place.name}</h3><p>${place.address}</p><small>${place.detail}</small><a class="landing-source-link" href="${place.url}" target="_blank" rel="noopener noreferrer" data-analytics-event="landing_official_link_click" data-analytics-label="${place.name}">${place.linkLabel || 'City park details'}</a></div><a class="landing-park-link" href="/?${page.sport === 'pickleball' ? 'sport=pickleball&amp;' : ''}park=${place.slug}#explore" data-analytics-event="landing_park_map_click" data-analytics-label="${place.name}">View nearby courts</a></article>`).join('')}</div>`;
  return `<div class="landing-detail-list">${page.details.map(([title, body]) => `<article><h3>${title}</h3><p>${body}</p></article>`).join('')}</div>`;
}

function render(page) {
  const url = `https://opencourts.us${pagePath(page.file)}`;
  const image = `https://opencourts.us/${page.social}`;
  const cityPreset = page.cityPreset ? 'data-city-preset="fairfax-va"' : '';
  const breadcrumbItems = page.breadcrumb?.map((name, index) => ({
    '@type': 'ListItem', position: index + 1, name,
    item: index === 0 && page.file !== 'pickleball.html' ? 'https://opencourts.us/pickleball' : url,
  })) ?? [];
  const structuredData = page.breadcrumb ? {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: page.title,
    description: page.description,
    url,
    isPartOf: { '@type': 'WebSite', name: 'OpenCourts', url: 'https://opencourts.us/' },
    about: { '@type': 'Thing', name: 'Pickleball' },
    breadcrumb: { '@type': 'BreadcrumbList', itemListElement: breadcrumbItems },
  } : null;
  const safeStructuredData = structuredData ? JSON.stringify(structuredData).replaceAll('<', '\\u003c') : '';
  const navLinks = page.sport === 'pickleball'
    ? '<a href="/pickleball-courts-near-me">Find courts</a><a href="/pickleball-weather">Weather</a><a href="/find-pickleball-players">Find players</a><a href="/play-together/groups?sport=pickleball">Groups</a>'
    : '<a href="/#explore" data-analytics-event="landing_nav_click" data-analytics-label="explore">Explore courts</a><a href="/#conditions" data-analytics-event="landing_nav_click" data-analytics-label="weather">Weather</a><a href="/#about" data-analytics-event="landing_nav_click" data-analytics-label="about">About</a><a href="/support" data-analytics-event="landing_nav_click" data-analytics-label="support">Support</a>';
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="theme-color" content="#123d32" />
  <meta name="robots" content="index, follow, max-image-preview:large" />
  <meta name="description" content="${page.description}" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="OpenCourts" />
  <meta property="og:title" content="${page.title}" />
  <meta property="og:description" content="${page.description}" />
  <meta property="og:url" content="${url}" />
  <meta property="og:image" content="${image}" />
  <meta property="og:image:secure_url" content="${image}" />
  <meta property="og:image:type" content="image/png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content="${page.socialAlt}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${page.title}" />
  <meta name="twitter:description" content="${page.description}" />
  <meta name="twitter:image" content="${image}" />
  <meta name="twitter:image:alt" content="${page.socialAlt}" />
  <link rel="canonical" href="${url}" />
  ${safeStructuredData ? `<script type="application/ld+json">${safeStructuredData}</script>` : ''}
  <link rel="icon" type="image/x-icon" href="/favicon.ico" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
  <link rel="manifest" href="/site.webmanifest" />
  <script src="/theme.js"></script>
  ${page.sport === 'pickleball' ? '<script defer src="/site-analytics.js"></script>' : '<script async src="https://www.googletagmanager.com/gtag/js?id=G-7T3S2D1410"></script>\n  <script>window.dataLayer = window.dataLayer || []; function gtag(){window.dataLayer.push(arguments);} gtag(\'js\', new Date()); gtag(\'config\', \'G-7T3S2D1410\');</script>'}
  <script defer src="/landing-analytics.js"></script>
  <link rel="stylesheet" href="/pages.css" />
  <link rel="stylesheet" href="/landing.css" />
  <title>${page.title}</title>
</head>
<body>
  <header class="page-header landing-header"><div class="page-header-inner">
    <a class="page-brand" href="/" aria-label="OpenCourts home" data-analytics-event="landing_nav_click" data-analytics-label="home"><span class="page-brand-mark">${ball}</span><span>open<span class="page-brand-light">courts</span></span></a>
    <nav id="landing-nav" class="landing-nav" aria-label="Main navigation">${navLinks}</nav>
    <div class="landing-actions"><button type="button" data-near-me data-analytics-event="landing_near_me_click" data-analytics-label="near_me" class="landing-near"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/></svg><span>Near me</span></button><button type="button" data-theme-toggle data-analytics-event="landing_theme_click" data-analytics-label="toggle" class="landing-theme" aria-label="Switch to dark mode"><svg class="landing-moon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg><svg class="landing-sun" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2m-7.07-17.07 1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg></button><button type="button" data-menu-toggle class="landing-menu" aria-label="Toggle menu" aria-expanded="false" aria-controls="landing-nav"><svg class="landing-menu-open" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg><svg class="landing-menu-close" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button></div>
  </div></header>
  <main class="landing-main">
    ${page.breadcrumb ? `<nav class="landing-breadcrumbs" aria-label="Breadcrumb"><a href="/">Home</a>${page.breadcrumb.map((label, index) => ` <span aria-hidden="true">/</span> ${index < page.breadcrumb.length - 1 ? `<a href="/pickleball">${label}</a>` : `<span aria-current="page">${label}</span>`}`).join('')}</nav>` : ''}
    <section class="landing-hero"><div class="landing-copy"><p class="landing-kicker">${page.kicker}</p><h1>${page.heading}</h1><p class="landing-intro">${page.intro}</p><a class="landing-primary" href="${page.primaryHref}" ${cityPreset} data-analytics-event="landing_cta_click" data-analytics-label="primary">${page.primary}</a></div>${page.preview ? `<aside class="landing-player-preview" aria-label="${page.preview.title}"><div class="landing-player-preview-head"><span class="landing-player-avatar">${ball}</span><div><p class="landing-player-preview-label">${page.preview.label}</p><h2>${page.preview.title}</h2></div></div>${page.preview.rows.map(([label, value]) => `<div class="landing-player-detail"><span>${label}</span><strong>${value}</strong></div>`).join('')}<p class="landing-player-preview-note">${page.preview.note}</p></aside>` : `<figure class="landing-photo"><img src="/${page.photo}" alt="${page.photoAlt}" width="1280" height="853" fetchpriority="high"/><figcaption>${page.photoCaption}</figcaption></figure>`}</section>
    <div class="landing-facts" aria-label="At a glance">${page.facts.map(([strong, label]) => `<div><strong>${strong}</strong><span>${label}</span></div>`).join('')}</div>
    <section class="landing-detail" aria-labelledby="detail-title"><div class="landing-detail-heading"><p class="landing-kicker">${page.detailKicker}</p><h2 id="detail-title">${page.detailTitle}</h2><p>${page.detailIntro}</p></div>${detailMarkup(page)}</section>
    <section class="landing-practical" aria-labelledby="practical-title"><div class="landing-practical-heading"><p class="landing-kicker">${page.practicalKicker}</p><h2 id="practical-title">${page.practicalTitle}</h2></div><div class="landing-steps">${page.practical.map(([title, body], index) => `<article><span>0${index + 1}</span><div><h3>${title}</h3><p>${body}${page.cityRulesUrl && index === 2 ? ` <a class="landing-text-link" href="${page.cityRulesUrl}" target="_blank" rel="noopener noreferrer" data-analytics-event="landing_official_link_click" data-analytics-label="city_court_rules">Read city court guidance</a>.` : ''}</p></div></article>`).join('')}</div></section>
    ${page.faq?.length ? `<section class="landing-faq" aria-labelledby="faq-title"><div class="landing-detail-heading"><p class="landing-kicker">QUICK ANSWERS</p><h2 id="faq-title">${page.faqTitle}</h2></div><div class="landing-faq-list">${page.faq.map(([question, answer]) => `<details><summary>${question}</summary><p>${answer}</p></details>`).join('')}</div></section>` : ''}
    <p class="landing-caveat">${page.note}</p>
    <section class="landing-next"><div><p class="landing-kicker">PLAN WITH OPENCOURTS</p><h2>${page.closing}</h2></div><a href="${page.secondaryHref}" ${cityPreset} data-analytics-event="landing_cta_click" data-analytics-label="secondary">${page.secondary}</a></section>
    <nav class="landing-related" aria-label="More OpenCourts guides"><span class="landing-related-label">More guides</span><div class="landing-related-links">${pages.filter(other => other.file !== page.file && other.file !== 'organize-pickleball-games.html').map(other => `<a href="${pagePath(other.file)}" data-analytics-event="landing_related_click" data-analytics-label="${other.file}">${guideIcons[other.file]}<span>${other.relatedLabel}</span>${guideArrow}</a>`).join('')}</div></nav>
  </main>
  <footer class="page-footer"><a class="page-brand" href="/" aria-label="OpenCourts home"><span class="page-brand-mark">${ball}</span><span>open<span class="page-brand-light">courts</span></span></a><span>Find Your Court. Play Your Game.</span><nav class="page-footer-nav" aria-label="Footer"><a href="/support">Support</a><a href="/about">About</a><a href="/privacy">Privacy</a><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">Data &amp; attribution</a><a href="/contact">Contact</a></nav><span class="page-copyright">© 2026 OpenCourts</span></footer>
</body>
</html>
`;
}

// This older generator also contains historical tennis page definitions. Only
// write the new pickleball outputs so it cannot overwrite richer maintained
// tennis landing pages with stale generated content.
for (const page of pages.filter(({ sport }) => sport === 'pickleball')) {
  writeFileSync(resolve(root, 'public', page.file), render(page));
}
