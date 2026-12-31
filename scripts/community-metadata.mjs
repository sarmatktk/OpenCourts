export const communityRoutes = {
 '/play-together': ['Find Tennis & Pickleball Games | OpenCourts Play Together','Browse tennis and pickleball games, find players and organize your next match with OpenCourts Play Together.',true],
 '/play-together/groups': ['Find Tennis & Pickleball Groups | OpenCourts Play Together','Find local tennis and pickleball groups, request to join and organize games with your community.',true],
 '/account': ['Your account | OpenCourts','Manage your OpenCourts profile, sign-in methods, privacy choices and notifications.'],
 '/play-together/create': ['Create a game | OpenCourts','Organize a tennis or pickleball game and invite players.'],
 '/play-together/game': ['Game details | OpenCourts','View a tennis or pickleball game with your current access.'],
 '/play-together/my-games': ['My Games | OpenCourts','Manage your upcoming games and requests.'],
 '/play-together/my-groups': ['My Groups | OpenCourts','View your group memberships.'],
 '/play-together/create-group': ['Create group | OpenCourts','Organize a tennis or pickleball community.'],
 '/play-together/group': ['Group details | OpenCourts','View a tennis or pickleball group with your current access.'],
 '/play-together/invitation': ['Group invitation | OpenCourts','Review an invitation to join a group.'],
 '/play-together/game-invitation': ['Game invitation | OpenCourts','Review an invitation to play a game.'],
 '/play-together/feed': ['Your feed | OpenCourts','View activity from your groups and games.'],
 '/play-together/players': ['Find players | OpenCourts','Sign in to find tennis or pickleball players who choose to be discoverable.'],
 '/play-together/notifications': ['Notifications | OpenCourts','Review private notifications about your activity.'],
 '/play-together/manage-series': ['Manage series | OpenCourts','Manage the schedule for a recurring game.'],
};
const escape=value=>value.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
const publicEntries = {
    '/': {
        heading: 'Find public tennis and pickleball courts near you',
        description: 'Search by city, ZIP code, or location. Compare mapped court details, check recent rain, and use the seven-day forecast to plan when to play.',
        links: [
            ['/pickleball-courts-near-me', 'Find pickleball courts'],
            ['/tennis-courts-after-rain', 'Check tennis courts after rain'],
            ['/play-together', 'Find local games'],
        ],
    },
    '/play-together': {
        heading: 'Find local tennis and pickleball games',
        description: 'Use Play Together to browse nearby games. Sign in to request a spot or organize your own game.',
        links: [
            ['/play-together/groups', 'Find local groups'],
            ['/organize-tennis-games', 'Organize tennis games'],
            ['/organize-pickleball-games', 'Organize pickleball games'],
            ['/play-together-help', 'Play Together help and safety'],
        ],
    },
    '/play-together/groups': {
        heading: 'Find local tennis and pickleball groups',
        description: 'Browse groups for tennis and pickleball. Sign in to request to join a group or create your own.',
        links: [
            ['/play-together', 'Find local games'],
            ['/find-pickleball-players', 'Find people to play pickleball with'],
            ['/play-together-help#groups', 'Learn how groups work'],
        ],
    },
};

// The app replaces this initial content when React mounts. Private routes keep an empty root.
export function publicEntryHtml(html, path) {
    const entry = publicEntries[path];
    if (!entry) return html;

    const links = entry.links.map(([href, label]) =>
        `<li><a href="${escape(href)}">${escape(label)}</a></li>`
    ).join('');
    const root = '<div id="root"></div>';
    if (!html.includes(root)) throw new Error(`Missing app root for ${path}`);

    return html.replace(root, `<div id="root"><main><section class="intro">
      <h1>${escape(entry.heading)}</h1>
      <p class="intro-copy">${escape(entry.description)}</p>
      <nav aria-label="Related OpenCourts pages"><ul>${links}</ul></nav>
    </section></main></div>`);
}

export function communityHtml(html,path){
 const [title,description,indexable]=communityRoutes[path];const url='https://opencourts.us'+path;
 let result=html.replace(/<title>.*?<\/title>/,`<title>${escape(title)}</title>`)
  .replace(/(<meta (?:name="description"|property="og:description"|name="twitter:description") content=")[^"]*("\s*\/>)/g,(_,a,b)=>a+escape(description)+b)
  .replace(/(<meta (?:property="og:title"|name="twitter:title") content=")[^"]*("\s*\/>)/g,(_,a,b)=>a+escape(title)+b)
  .replace(/(<meta property="og:url" content=")[^"]*("\s*\/>)/,`$1${url}$2`)
  .replace(/(<link rel="canonical" href=")[^"]*("\s*\/>)/,`$1${url}$2`)
  .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/,'');
 result=result.replace('</head>',`<meta name="robots" content="${indexable?'index,follow':'noindex,follow'}" />\n</head>`);
 return publicEntryHtml(result,path);
}
