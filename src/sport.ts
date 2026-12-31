export type Sport = 'tennis' | 'pickleball';
export const sportStorageKey = 'opencourts-sport-v1';
export function initializeSportFromUrl() {
  if (typeof window === 'undefined') return;
  const params = new URLSearchParams(window.location.search);
  const requestedSport = params.get('sport');
  if (requestedSport !== 'tennis' && requestedSport !== 'pickleball') return;
  rememberSport(requestedSport);
  params.delete('sport');
  const search = params.toString();
  const nextUrl = `${window.location.pathname}${search ? `?${search}` : ''}${window.location.hash}`;
  window.history.replaceState(window.history.state, '', nextUrl);
}
export function selectedSport(): Sport {
  try { return localStorage.getItem(sportStorageKey) === 'pickleball' ? 'pickleball' : 'tennis'; } catch { return 'tennis'; }
}
export function sportName(sport: Sport = selectedSport()) { return sport === 'pickleball' ? 'Pickleball' : 'Tennis'; }
export function rememberSport(sport: Sport) {
  try { localStorage.setItem(sportStorageKey, sport); } catch { /* Storage is optional. */ }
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
