export type Sport = 'tennis' | 'pickleball';
export const sportStorageKey = 'opencourts-sport-v1';

function parseSport(value: string | null): Sport | undefined {
  return value === 'tennis' || value === 'pickleball' ? value : undefined;
}

function storedSport(storage: 'localStorage' | 'sessionStorage'): Sport | undefined {
  try { return parseSport(window[storage].getItem(sportStorageKey)); } catch { return undefined; }
}

function saveSport(sport: Sport): boolean {
  try {
    window.localStorage.setItem(sportStorageKey, sport);
    if (storedSport('localStorage') === sport) {
      try { window.sessionStorage.removeItem(sportStorageKey); } catch { /* Session storage may be blocked. */ }
      return true;
    }
  } catch { /* Try storage scoped to this tab. */ }
  try {
    window.sessionStorage.setItem(sportStorageKey, sport);
    return storedSport('sessionStorage') === sport;
  } catch { return false; }
}

export function initializeSportFromUrl() {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  const requestedSport = parseSport(url.searchParams.get('sport'));
  if (!requestedSport || !saveSport(requestedSport)) return;
  url.searchParams.delete('sport');
  window.history.replaceState(window.history.state, '', url);
}

function sportFromUrl() {
  return typeof window === 'undefined' ? undefined : parseSport(new URLSearchParams(window.location.search).get('sport'));
}

export function selectedSport(): Sport {
  return sportFromUrl() ?? storedSport('sessionStorage') ?? storedSport('localStorage') ?? 'tennis';
}

export function sportName(sport: Sport = selectedSport()) { return sport === 'pickleball' ? 'Pickleball' : 'Tennis'; }

// A sport parameter still present after initialization is the storage fallback.
export function hrefWithSport(href: string): string {
  const sport = sportFromUrl();
  if (!sport) return href;
  const url = new URL(href, window.location.href);
  if (!url.searchParams.has('sport')) url.searchParams.set('sport', sport);
  return url.pathname + url.search + url.hash;
}

export function navigateWithSport(sport: Sport, destination?: string) {
  const url = new URL(destination ?? window.location.href, window.location.href);
  if (saveSport(sport)) {
    url.searchParams.delete('sport');
  } else {
    // The URL carries the explicit choice through a reload if storage is denied.
    url.searchParams.set('sport', sport);
  }
  if (url.href === window.location.href) {
    window.location.reload();
  } else {
    window.location.assign(url);
  }
}

export function isSportBoundPage({pathname, search}: Pick<Location, 'pathname' | 'search'>) {
  const path = pathname.replace(/\/$/, '');
  return /^\/play-together\/(game|group|manage-series|game-invitation|invitation)$/.test(path)
    || (path === '/play-together/create' && Boolean(new URLSearchParams(search).get('groupId')));
}
// Scope only discovery and new-object contracts. Existing object mutations use their stored sport.
export function sportRequest(path: string, options: RequestInit, sport: Sport = selectedSport()): {path: string; options: RequestInit} {
  const url = new URL(path, 'https://local.invalid/');
  const method = (options.method ?? 'GET').toUpperCase();
  if (!(url.pathname === '/groups/mine' && url.searchParams.get('scope') === 'all') && method === 'GET' && /^(games|games\/courts|games\/feed|groups|groups\/mine|players)$/.test(url.pathname.slice(1)) && !url.searchParams.has('sport')) url.searchParams.set('sport', sport);
  if (method === 'POST' && /^(games|games\/schedule-preview|groups)$/.test(url.pathname.slice(1)) && typeof options.body === 'string') {
    const body = JSON.parse(options.body);
    options = {...options, body: JSON.stringify({sport, ...body})};
  }
  return {path: url.pathname.slice(1) + url.search, options};
}
