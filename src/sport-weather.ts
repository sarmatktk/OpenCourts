import {playScore, playScoreFactors, weeklyPlayWindows} from './services';
import type {Forecast} from './types';
import {selectedSport, type Sport} from './sport';
export type CourtEnvironment = 'indoor' | 'covered_outdoor' | 'outdoor' | 'unknown';
// Pickleball is more wind-sensitive. Tennis retains the existing scoring policy exactly.
export function sportPlayScore(forecast: Forecast, sport: Sport = selectedSport(), environment: CourtEnvironment = 'outdoor'): number | null {
  if (environment === 'indoor') return null; // Outdoor forecasts say nothing about indoor conditions.
  const tennis = playScore(forecast);
  if(sport==='tennis')return tennis;
  const tennisWind=Math.min(40,Math.max(0,forecast.wind-8)*2.2);
  const pickleballWind=Math.min(60,Math.max(0,forecast.wind-5)*4);
  const score=Math.round(Math.max(0,Math.min(100,tennis+tennisWind-pickleballWind)));
  return forecast.winterRisk || forecast.winterCaution ? Math.min(20,score) : score;
}
export function sportScoreFactors(forecast: Forecast) {
  const factors = playScoreFactors(forecast);
  if (selectedSport() === 'tennis' || forecast.winterRisk || forecast.winterCaution) return factors;
  const wind = Math.min(60, Math.max(0, forecast.wind - 5) * 4);
  return [...factors.filter(f => f.type !== 'wind'), ...(wind >= 5 ? [{type:'wind' as const, penalty:wind}] : [])].sort((a,b)=>b.penalty-a.penalty);
}
export function sportPlayWindows(periods: Forecast[], timeZone = 'UTC', lat?: number, lon?: number, international = false): ReturnType<typeof weeklyPlayWindows> {
  if (selectedSport() === 'tennis') return weeklyPlayWindows(periods, timeZone, lat, lon, international);
  return weeklyPlayWindows(periods, timeZone, lat, lon, international, forecast => sportPlayScore(forecast, 'pickleball') ?? 0);
}
