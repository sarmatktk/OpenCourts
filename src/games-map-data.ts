import {gameApi, type Game, type GameAccount} from './game-api';

export type MapSource = 'search' | 'feed' | 'mine';
export type MapStatus = {label: string; kind: string};
export type MapGame = Game & {joined?: boolean; isOrganizer?: boolean; requestStatus?: string | null; mapStatus?: MapStatus};
type Schedule = {id: string; status: string; joined?: number; isOrganizer: boolean; request_status?: string | null; waitlistStatus?: string; position?: number; left_game?: number; withdrew?: number};
type SchedulePage = {games: Schedule[]; mapGames?: MapGame[]; nextCursor?: string | null};
export type MapLocation = {id: string; name: string; lat: number; lon: number; games: MapGame[]};
export type Participation = {joined: boolean; isGameOrganizer?: boolean; requestStatus?: string | null; waitlist?: {status: string} | null};
export function shouldLoadMapParticipation(source: MapSource) { return source === 'search'; }

export function participationStatus(game: MapGame, state?: Participation): MapStatus | undefined {
  if (game.status === 'cancelled') return {label: 'Cancelled', kind: 'cancelled'};
  if (state?.isGameOrganizer ?? game.isOrganizer ?? game.isHost) return {label: 'Organizing', kind: 'active'};
  if (state?.joined ?? game.joined) return {label: 'Going', kind: 'active'};
  const request = state?.requestStatus ?? game.requestStatus;
  if (request === 'pending') return {label: 'Awaiting approval', kind: 'pending'};
  if (state?.waitlist?.status === 'offered') return {label: 'Place offered', kind: 'active'};
  if (state?.waitlist?.status === 'waiting') return {label: 'Waitlisted', kind: 'pending'};
  if (request === 'removed' || request === 'rejected') return {label: request === 'removed' ? 'Removed' : 'Request declined', kind: 'cancelled'};
  return game.mapStatus;
}

function scheduleStatus(game: Schedule): MapStatus | undefined {
  if (game.status === 'cancelled') return {label: 'Game cancelled', kind: 'cancelled'};
  if (game.isOrganizer) return {label: 'Organizing', kind: 'active'};
  if (game.joined) return {label: 'Confirmed', kind: 'active'};
  if (game.request_status === 'pending') return {label: 'Awaiting approval', kind: 'pending'};
  if (game.waitlistStatus === 'offered') return {label: 'Place available', kind: 'active'};
  if (game.waitlistStatus === 'waiting') return {label: game.position ? `Waitlist · Position ${game.position}` : 'Waitlisted', kind: 'pending'};
  if (game.request_status === 'removed' || game.request_status === 'rejected') return {label: game.request_status === 'removed' ? 'Removed' : 'Request declined', kind: 'cancelled'};
  return undefined;
}

export function groupMapGames(games: MapGame[]) {
  const locations = new Map<string, MapLocation>();
  let unmapped = 0;
  for (const game of games) {
    const {lat, lon, name} = game.court;
    if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) { unmapped++; continue; }
    const id = `${lat},${lon}`;
    const location = locations.get(id) ?? {id, name, lat, lon, games: []};
    location.games.push(game);
    locations.set(id, location);
  }
  return {locations: [...locations.values()], unmapped};
}

export function markerLabel(games: MapGame[]) {
  if (games.length !== 1) return `${games.length} games`;
  const game = games[0];
  return game.playerCount >= game.capacity ? 'Full' : `${game.playerCount}/${game.capacity} going`;
}

export async function loadMapGames(source: MapSource, query: string, signal: AbortSignal) {
  const account = await gameApi<GameAccount>('auth/me', {signal});
  const viewerId = account.player?.id ?? null;
  const params = new URLSearchParams(query);
  params.delete('cursor');
  if (source === 'mine' && (!viewerId || !['upcoming', 'requests', 'waitlisted'].includes(params.get('view') ?? ''))) {
    throw new Error('Sign in and select Upcoming, Requests or Waitlisted.');
  }
  if (source === 'feed' && !viewerId) params.set('filter', 'all');
  const endpoint = source === 'mine' ? 'games/mine' : source === 'feed' ? 'games/feed' : 'games';
  const games = new Map<string, MapGame>();
  const cursors = new Set<string>();
  let cursor: string | null = null;
  do {
    signal.throwIfAborted();
    if (cursor) params.set('cursor', cursor);
    if (source === 'mine') {
      params.set('include', 'map');
      const page = await gameApi<SchedulePage>(`${endpoint}?${params}`, {signal});
      if (page.mapGames !== undefined) {
        if (!Array.isArray(page.mapGames)) throw new Error('Could not load all games. Please try again.');
        const projected = new Map<string, MapGame>();
        for (const game of page.mapGames) {
          if (projected.has(game.id)) throw new Error('Could not load all games. Please try again.');
          projected.set(game.id, game);
        }
        if (projected.size !== page.games.length || page.games.some(item => !projected.has(item.id))) throw new Error('Could not load all games. Please try again.');
        for (const scheduled of page.games) {
          signal.throwIfAborted();
          if (games.has(scheduled.id)) continue;
          const game = projected.get(scheduled.id)!;
          games.set(game.id, {...game, mapStatus: scheduleStatus(scheduled)});
        }
      } else {
        // Older API deployments omit the additive map projection. Keep their
        // complete result contract while overlapping only two detail reads.
        for (let index = 0; index < page.games.length; index += 2) {
          signal.throwIfAborted();
          const batch = page.games.slice(index, index + 2).filter(item => !games.has(item.id));
          const details = await Promise.all(batch.map(async scheduled => {
            const {game} = await gameApi<{game: Game}>(`games/${encodeURIComponent(scheduled.id)}`, {signal});
            if (game.id !== scheduled.id) throw new Error('Could not load all games. Please try again.');
            return {game, scheduled};
          }));
          for (const {game, scheduled} of details) games.set(game.id, {...game, mapStatus: scheduleStatus(scheduled)});
        }
      }
      cursor = page.nextCursor ?? null;
    } else {
      const page = await gameApi<{games: MapGame[]; nextCursor?: string | null}>(`${endpoint}?${params}`, {signal});
      for (const game of page.games) if (!games.has(game.id)) games.set(game.id, game);
      cursor = page.nextCursor ?? null;
    }
    if (cursor && cursors.has(cursor)) throw new Error('Could not load all games. Please try again.');
    if (cursor) cursors.add(cursor);
  } while (cursor);
  // Do not expose results loaded across an account change in another tab.
  const current = await gameApi<GameAccount>('auth/me', {signal});
  signal.throwIfAborted();
  if ((current.player?.id ?? null) !== viewerId) throw new Error('Your account changed. Close and reopen the map.');
  const now = Date.now();
  return {viewerId, games: [...games.values()].filter(game => source !== 'feed' || Date.parse(game.startsAt) > now)};
}
