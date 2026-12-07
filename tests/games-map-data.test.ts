import {beforeEach, describe, expect, it, vi} from 'vitest';
import {gameApi} from '../src/game-api';
import {groupMapGames, loadMapGames, markerLabel, participationStatus, shouldLoadMapParticipation, type MapGame} from '../src/games-map-data';
vi.mock('../src/game-api', () => ({gameApi: vi.fn()}));
const api = vi.mocked(gameApi);
const account = {player: {id: 'viewer'}, csrfToken: null};
const game = (id: string, extra: Partial<MapGame> = {}): MapGame => ({id, title: id, court: {id: 'court', name: 'Court', lat: 38, lon: -77, access: 'public'}, startsAt: '2099-01-01T12:00:00Z', endsAt: '2099-01-01T13:00:00Z', timeZone: 'UTC', format: 'doubles', capacity: 4, playerCount: 2, skillPreference: 'any', status: 'scheduled', organizer: {displayName: 'Host'}, ...extra});
beforeEach(() => api.mockReset());
describe('mobile games map', () => {
 it('loads every page, preserves search filters and deduplicates IDs', async () => {
  api.mockResolvedValueOnce(account).mockResolvedValueOnce({games: [game('a')], nextCursor: 'next'}).mockResolvedValueOnce({games: [game('a'), game('b')], nextCursor: null}).mockResolvedValueOnce(account);
  const result = await loadMapGames('search', 'format=singles&radius=10&cursor=old', new AbortController().signal);
  expect(result.games.map(g => g.id)).toEqual(['a', 'b']);
  expect(api.mock.calls[1][0]).toBe('games?format=singles&radius=10');
  expect(api.mock.calls[2][0]).toBe('games?format=singles&radius=10&cursor=next');
 });
 it('rejects repeated cursors and later-page errors instead of returning partial games', async () => {
  api.mockResolvedValueOnce(account).mockResolvedValue({games: [game('a')], nextCursor: 'loop'});
  await expect(loadMapGames('feed', 'filter=groups', new AbortController().signal)).rejects.toThrow('all games');
  api.mockReset().mockResolvedValueOnce(account).mockResolvedValueOnce({games: [game('a')], nextCursor: 'next'}).mockRejectedValueOnce(new Error('offline'));
  await expect(loadMapGames('search', '', new AbortController().signal)).rejects.toThrow('offline');
 });
 it('uses signed-out All Feed and excludes started/malformed dates', async () => {
  const anonymous = {player: null};
  api.mockResolvedValueOnce(anonymous).mockResolvedValueOnce({games: [game('future'), game('past', {startsAt: '2000-01-01'}), game('bad', {startsAt: 'bad'})]}).mockResolvedValueOnce(anonymous);
  const result = await loadMapGames('feed', 'filter=mine', new AbortController().signal);
  expect(api.mock.calls[1][0]).toBe('games/feed?filter=all');
  expect(result.games.map(g => g.id)).toEqual(['future']);
 });
 it('uses the compatible My Games projection and keeps schedule status', async () => {
  api.mockResolvedValueOnce(account).mockResolvedValueOnce({games: [{id: 'a', waitlistStatus: 'waiting', position: 2}], mapGames: [game('a')]}).mockResolvedValueOnce(account);
  const result = await loadMapGames('mine', 'view=waitlisted', new AbortController().signal);
  expect(api.mock.calls.map(([path]) => path)).toEqual(['auth/me', 'games/mine?view=waitlisted&include=map', 'auth/me']);
  expect(result.games.map(g => g.id)).toEqual(['a']);
  expect(result.games[0].mapStatus).toEqual({label: 'Waitlist · Position 2', kind: 'pending'});
 });
 it('falls back to at most two detail reads for an older API', async () => {
  api.mockResolvedValueOnce(account).mockResolvedValueOnce({games: [{id: 'a', waitlistStatus: 'waiting', position: 2}]}).mockResolvedValueOnce({game: game('a')}).mockResolvedValueOnce(account);
  const result = await loadMapGames('mine', 'view=waitlisted', new AbortController().signal);
  const reads=api.mock.calls.map(([path])=>new URL(path,'https://local.invalid/'));
  const schedule=reads.find(url=>url.pathname==='/games/mine');
  expect(schedule?.searchParams.get('view')).toBe('waitlisted');
  expect(schedule?.searchParams.get('include')).toBe('map');
  expect(reads.filter(url=>url.pathname==='/games/a')).toHaveLength(1);
  expect(reads.filter(url=>url.pathname==='/auth/me')).toHaveLength(2);
  expect(result.games[0].mapStatus).toEqual({label: 'Waitlist · Position 2', kind: 'pending'});
 });
 it('rejects incomplete map projections instead of silently rendering partial results', async () => {
  api.mockResolvedValueOnce(account).mockResolvedValueOnce({games: [{id: 'a'}, {id: 'b'}], mapGames: [game('a')]});
  await expect(loadMapGames('mine', 'view=upcoming', new AbortController().signal)).rejects.toThrow('all games');
  expect(api).toHaveBeenCalledTimes(2);
 });
 it('rejects History, account changes, and cancellation', async () => {
  api.mockResolvedValue(account);
  await expect(loadMapGames('mine', 'view=cancelled', new AbortController().signal)).rejects.toThrow('Upcoming');
  api.mockReset().mockResolvedValueOnce(account).mockResolvedValueOnce({games: [game('a')]}).mockResolvedValueOnce({player: {id: 'other'}});
  await expect(loadMapGames('search', '', new AbortController().signal)).rejects.toThrow('account changed');
  const controller = new AbortController(); controller.abort(); api.mockResolvedValue(account);
  await expect(loadMapGames('search', '', controller.signal)).rejects.toThrow();
 });
 it('groups coordinates, counts invalid locations and labels availability', () => {
  const result = groupMapGames([game('a'), game('b'), game('bad', {court: {id: 'bad', name: 'Bad', lat: NaN, lon: 0, access: 'public'}})]);
  expect(result.locations).toHaveLength(1); expect(result.unmapped).toBe(1);
  expect(markerLabel(result.locations[0].games)).toBe('2 games');
  expect(markerLabel([game('a')])).toBe('2/4 going');
  expect(markerLabel([game('full', {playerCount: 4})])).toBe('Full');
  expect(participationStatus(game('a'), {joined: false, waitlist: {status: 'offered'}})?.label).toBe('Place offered');
  expect(participationStatus(game('a'), {joined: true})?.label).toBe('Going');
 });
 it('only fetches map participation when search results lack viewer state', () => {
  expect(shouldLoadMapParticipation('search')).toBe(true);
  expect(shouldLoadMapParticipation('feed')).toBe(false);
  expect(shouldLoadMapParticipation('mine')).toBe(false);
 });
});
