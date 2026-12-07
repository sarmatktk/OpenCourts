import {describe,it,expect,vi} from 'vitest';
import {sportRequest} from '../src/sport';
import {sportPlayScore,sportPlayWindows} from '../src/sport-weather';
import {playScore} from '../src/services';
import type {Forecast} from '../src/types';
describe('dual sport client contracts',()=>{
 it('scopes discovery before pagination without touching account-wide notifications',()=>{
  expect(sportRequest('games?cursor=abc',{ },'pickleball').path).toBe('games?cursor=abc&sport=pickleball');
  expect(sportRequest('games/notifications',{},'pickleball').path).toBe('games/notifications');
  expect(sportRequest('players/blocks',{},'pickleball').path).toBe('players/blocks');
 });
 it('preserves explicit creation court context independently of browsing',()=>{
  expect(sportRequest('games/courts?lat=1&lon=2&sport=pickleball',{},'tennis').path).toBe('games/courts?lat=1&lon=2&sport=pickleball');
  expect(sportRequest('games/mine?view=upcoming',{},'pickleball').path).toBe('games/mine?view=upcoming');
 });
 it('adds sport to new objects while preserving immutable explicit schedule sport',()=>{
  const request=sportRequest('games/schedule-preview',{method:'POST',body:JSON.stringify({sport:'tennis',schedule:{weeks:3}})},'pickleball');
  expect(JSON.parse(request.options.body as string).sport).toBe('tennis');
  expect(JSON.parse(sportRequest('groups',{method:'POST',body:'{"name":"synthetic"}'},'pickleball').options.body as string).sport).toBe('pickleball');
  expect(sportRequest('games/id/settings',{method:'POST',body:'{}'},'pickleball').options.body).toBe('{}');
 });
 it('uses sport scoring during window generation',()=>{
  vi.stubGlobal('localStorage',{getItem:()=> 'pickleball'});
  try {
   const periods=[12,13,14].map(hour=>({temp:72,wind:20,precip:0,short:'Clear',time:`2026-12-06T${hour}:00:00Z`,endTime:`2026-12-06T${hour+1}:00:00Z`}) as Forecast);
   const windows=sportPlayWindows(periods).flatMap(day=>day.windows);
   expect(windows.length).toBeGreaterThan(0);
   for(const window of windows)expect(window.score).toBe(sportPlayScore(window,'pickleball'));
  } finally {vi.unstubAllGlobals();}
 });
 it('preserves tennis scoring and strengthens pickleball wind policy',()=>{
  const f={temp:72,wind:14,precip:0,short:'Clear',time:'2026-12-06T12:00:00Z'} as Forecast;
  expect(sportPlayScore(f,'tennis')).toBe(playScore(f));
  expect(sportPlayScore(f,'pickleball')).toBeLessThan(playScore(f));
  expect(sportPlayScore(f,'pickleball','indoor')).toBeNull();
  expect(sportPlayScore(f,'pickleball','covered_outdoor')).toBe(sportPlayScore(f,'pickleball','outdoor'));
 });
});

it('does not attach browsing sport to combined memberships but keeps group choices scoped',()=>{
 expect(sportRequest('groups/mine?scope=all',{},'pickleball').path).toBe('groups/mine?scope=all');
 expect(sportRequest('groups/mine',{},'pickleball').path).toBe('groups/mine?sport=pickleball');
 expect(sportRequest('groups',{},'tennis').path).toBe('groups?sport=tennis');
});
