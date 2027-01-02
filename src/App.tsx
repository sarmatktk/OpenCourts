import {courtSportImage} from './court-ball-artwork';
import {hrefWithSport, selectedSport, sportName} from './sport';
import {sportPlayWindows as weeklyPlayWindows, sportScoreFactors as playScoreFactors} from './sport-weather';
import SportSelector from './SportSelector';
import mapWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import SiteBrand from './SiteBrand';
import SiteSelect from './SiteSelect';
import {focusSearch} from './search-focus';
import AccountAvatar from './AccountAvatar';
import NotificationBell from './NotificationBell';
import { internationalRainAssessments } from './international-rain';
import { useTheme } from './useTheme';
import TennisBall from './TennisBall';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { GeoJSONSource, Map as MapLibreMap } from 'maplibre-gl';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, ChevronDown, Clock3, CloudRain, CloudSun, Compass, Crosshair, ExternalLink, Filter, Heart, List as ListIcon, LoaderCircle, LocateFixed, Map as MapIcon, MapPin, Menu, Search, Snowflake, Sun, SunMedium, ThermometerSnowflake, ThermometerSun, UsersRound, Wind, X } from 'lucide-react';
import { currentHeatCaution, findPlace, getCourts, getSelectedCourtContext, getWeatherAlerts, getPlaceSuggestions, getRainAssessments, getWeather, hasWidespreadRecentRain, HEAT_INDEX_DISPLAY_THRESHOLD_F, withWinterSurfaceCaution, internationalCountryCode } from './services';
import type { WinterCautionSeed } from './services';
import type { Court, Forecast, WeatherAlert, Place, PlaceSuggestion, RainAssessment, WeatherData } from './types';
import { estimatedSunset, formatLocalTime, formatLocalTimeRange } from './sun';
import InstallPrompt from './InstallPrompt';
import ReviewPrompt from './ReviewPrompt';
import CourtListItem from './CourtListItem';
import WeatherOverview from './WeatherOverview';
import DryCourtCard from './DryCourtCard';
import CourtDetailSheet from './CourtDetailSheet';
import { FooterStoreBadges } from './StoreBadge';

const INITIAL: Place = { label: 'Fairfax, Virginia', lat: 38.8462, lon: -77.3064 };
const PARK_PRESETS: Record<string, Place> = {
  'van-dyck': { label: 'Van Dyck Park, Fairfax, Virginia', lat: 38.8525992, lon: -77.2983025 },
  'providence': { label: 'Providence Park, Fairfax, Virginia', lat: 38.8392492, lon: -77.3173656 },
  'greenbriar': { label: 'Greenbriar Park, Fairfax County, Virginia', lat: 38.8653902, lon: -77.4038761 },
  'echo-park-la': { label: 'Echo Park Recreation Center, Los Angeles, California', lat: 34.0699088, lon: -118.2605075 },
  'mar-vista-la': { label: 'Mar Vista Recreation Center, Los Angeles, California', lat: 34.0177508, lon: -118.4281 },
  'riverside-la': { label: 'Riverside Tennis Court, Los Angeles, California', lat: 34.1179459, lon: -118.2707311 },
  'grant-park-atlanta': { label: 'Grant Park Tennis Courts, Atlanta, Georgia', lat: 33.7393347, lon: -84.3699102 },
  'east-lake-park-atlanta': { label: 'East Lake Park, Atlanta, Georgia', lat: 33.7464949, lon: -84.3002013 },
  'washington-park-atlanta': { label: 'Washington Park Racquet Center, Atlanta, Georgia', lat: 33.7567587, lon: -84.4240071 },
  'samuell-grand-dallas': { label: 'Samuell Grand Tennis Center, Dallas, Texas', lat: 32.7979968, lon: -96.7423653 },
  'fretz-dallas': { label: 'Fretz Tennis Center, Dallas, Texas', lat: 32.9485231, lon: -96.7830136 },
  'lb-houston-dallas': { label: 'L.B. Houston Tennis Center, Dallas, Texas', lat: 32.8901512, lon: -96.9188139 },
  'margaret-pace-miami': { label: 'Margaret Pace Park, Miami, Florida', lat: 25.79411299, lon: -80.18615043 },
  'shenandoah-miami': { label: 'Shenandoah Park, Miami, Florida', lat: 25.75533052, lon: -80.22925692 },
  'morningside-miami': { label: 'Morningside Park, Miami, Florida', lat: 25.82429683, lon: -80.18000893 },
};
const BALL_COLORS = {
  lit: ['#efff94', '#c3dd42', '#36543b'],
  unlit: ['#f3f4f3', '#aab1ad', '#58635e'],
  unknown: ['#fff', '#e7ece5', '#9da8a1'],
} as const;
const SEARCH_CENTER_PIN = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 50"><path d="M20 2C10.1 2 2 10.1 2 20c0 13.4 18 28 18 28s18-14.6 18-28C38 10.1 29.9 2 20 2Z" fill="#ef8b2c" stroke="white" stroke-width="2.5"/><circle cx="20" cy="20" r="7.5" fill="white"/></svg>');
const SEARCH_CENTER_LEGEND = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><circle cx="10" cy="10" r="9" fill="#ef8b2c"/><path d="M10 3.6c-2.15 0-3.9 1.75-3.9 3.9 0 2.75 3.9 8.9 3.9 8.9s3.9-6.15 3.9-8.9c0-2.15-1.75-3.9-3.9-3.9Zm0 5.35a1.45 1.45 0 1 1 0-2.9 1.45 1.45 0 0 1 0 2.9Z" fill="white"/></svg>');
function ballImageUrl(colors: readonly [string, string, string]): string {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 48;
  canvas.getContext('2d')!.putImageData(courtSportImage(selectedSport(),...colors), 0, 0);
  return canvas.toDataURL('image/png');
}
function distanceMiles(a: { lat: number; lon: number }, b: { lat: number; lon: number }) { const rad = Math.PI / 180; const dLat = (b.lat-a.lat)*rad; const dLon = (b.lon-a.lon)*rad; const h = Math.sin(dLat/2)**2 + Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin(dLon/2)**2; return 3958.8*2*Math.atan2(Math.sqrt(h),Math.sqrt(1-h)); }
function sampleRainCourts<T extends { id: string; lat: number; lon: number }>(courts: T[], place: Place, limit = 50): T[] {
  const ranked = [...courts].sort((a, b) => distanceMiles(a, place) - distanceMiles(b, place));
  if (ranked.length <= limit) return ranked;
  // Keep the closest courts, then choose the remaining points to maximize
  // distance from the existing sample so radar coverage spans the whole area.
  const selected = ranked.slice(0, Math.min(10, limit));
  const selectedIds = new Set(selected.map(court => court.id));
  while (selected.length < limit) {
    let farthest: T | undefined;
    let farthestDistance = -1;
    for (const candidate of ranked) {
      if (selectedIds.has(candidate.id)) continue;
      const nearestSampleDistance = Math.min(...selected.map(sample => distanceMiles(candidate, sample)));
      if (nearestSampleDistance > farthestDistance) {
        farthest = candidate;
        farthestDistance = nearestSampleDistance;
      }
    }
    if (!farthest) break;
    selected.push(farthest);
    selectedIds.add(farthest.id);
  }
  return selected;
}
function winterStorageKey(place: Place) { return `opencourts-winter-${place.lat.toFixed(3)},${place.lon.toFixed(3)}`; }
function readWinterCaution(place: Place): WinterCautionSeed | undefined {
  try {
    const raw = localStorage.getItem(winterStorageKey(place));
    if (!raw) return undefined;
    const seed = JSON.parse(raw);
    return (seed.type === 'snow' || seed.type === 'ice') && Number.isFinite(seed.until) && seed.until > Date.now() && seed.until < Date.now() + 37 * 60 * 60_000 ? seed : undefined;
  } catch { return undefined; }
}
function weatherAlertTone(alert: WeatherAlert): 'warning' | 'advisory' | 'watch' | 'ice' | 'rain' {
  if (/\b(?:ice storm|freezing rain|freezing drizzle|sleet|black ice|ice warning|ice advisory)\b/i.test(alert.event)) return 'ice';
  if (/\b(?:rain|flood|precipitation)\b/i.test(alert.event)) return 'rain';
  if (/watch/i.test(alert.event)) return 'watch';
  if (/warning/i.test(alert.event) || alert.severity === 'Extreme' || alert.severity === 'Severe') return 'warning';
  return 'advisory';
}
function WeatherAlertIcon({ alert, size = 17 }: { alert: WeatherAlert; size?: number }) {
  if (weatherAlertTone(alert) === 'ice') return <ThermometerSnowflake size={size} aria-hidden="true" />;
  if (/\b(?:snow|blizzard|winter storm|winter weather)\b/i.test(alert.event)) return <Snowflake size={size} aria-hidden="true" />;
  if (/\b(?:heat|excessive heat|hot)\b/i.test(alert.event)) return <ThermometerSun size={size} aria-hidden="true" />;
  if (weatherAlertTone(alert) === 'rain') return <CloudRain size={size} aria-hidden="true" />;
  return null;
}
function formatAlertDateTime(value: string | null, timeZone: string) {
  if (!value || !Number.isFinite(new Date(value).getTime())) return '';
  return new Intl.DateTimeFormat('en-US', { timeZone, weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(value));
}
function heatIndexLabel(window: Forecast) {
  if (window.heatIndex === undefined || window.heatIndex < HEAT_INDEX_DISPLAY_THRESHOLD_F) return '';
  const prefix = window.heatIndex >= 103 ? 'Very high heat' : 'Elevated heat';
  return `${prefix} · heat index ${window.heatIndex}°F${window.humidity === undefined ? '' : ` · ${Math.round(window.humidity)}% humidity`}`;
}
function WindowWeatherLabels({ forecast }: { forecast: Forecast }) {
  const raining = /\b(?:rain|showers|drizzle|thunderstorm)\b/i.test(forecast.short);
  const rainExpected = raining || forecast.precip >= 50;
  const hot = (forecast.temp >= 90 || /\b(?:hot|heat)\b/i.test(forecast.short)) && !heatIndexLabel(forecast);
  const windy = forecast.wind >= 20 || /\bwindy\b/i.test(forecast.short);
  return <>
    {rainExpected && !forecast.winterRisk && <small className="window-weather-label window-rain"><CloudRain size={13} aria-hidden="true"/>{raining ? 'Rain forecast' : 'Rain likely'} · {forecast.precip}% chance</small>}
    {hot && <small className="window-weather-label heat-note-caution"><ThermometerSun size={13} aria-hidden="true"/>Hot · {Math.round(forecast.temp)}°F</small>}
    {windy && <small className="window-weather-label window-wind"><Wind size={13} aria-hidden="true"/>Windy · {forecast.wind} mph</small>}
    {/\bcold during this period|cold throughout the day\b/i.test(forecast.short) && <small className="window-weather-label winter-risk-snow"><ThermometerSnowflake size={13} aria-hidden="true"/>Cold · {Math.round(forecast.temp)}°F</small>}
  </>;
}
function WindowScoreFactors({ forecast }: { forecast: Forecast }) {
  const factors = playScoreFactors(forecast).slice(0, 2);
  if (!factors.length) return null;
  return <small className="window-score-factors"><span>Score factors:</span>{factors.map(factor => <span className={`window-score-factor ${factor.type === 'rain' ? 'window-rain' : factor.type === 'wind' ? 'window-wind' : factor.type === 'heat' ? 'heat-note-caution' : factor.type === 'ice' ? 'winter-risk-ice' : 'winter-risk-snow'}`} key={factor.type}>
    {factor.type === 'rain' ? <CloudRain size={12} aria-hidden="true"/> : factor.type === 'wind' ? <Wind size={12} aria-hidden="true"/> : factor.type === 'heat' ? <ThermometerSun size={12} aria-hidden="true"/> : factor.type === 'snow' ? <Snowflake size={12} aria-hidden="true"/> : <ThermometerSnowflake size={12} aria-hidden="true"/>}
    {factor.type === 'ice' ? 'Ice risk' : factor.type === 'snow' ? 'Snow risk' : factor.type === 'rain' ? 'Rain chance' : factor.type === 'wind' ? 'Wind' : factor.type === 'heat' ? 'Heat' : 'Cold'}
  </span>)}</small>;
}

function App() {
  const { dark } = useTheme();
  const legendBalls = useMemo(() => ({
    lit: ballImageUrl(BALL_COLORS.lit),
    unlit: ballImageUrl(BALL_COLORS.unlit),
    unknown: ballImageUrl(BALL_COLORS.unknown),
  }), []);
  const [highlightedPark, setHighlightedPark] = useState(() => {
    const slug = new URLSearchParams(window.location.search).get('park');
    return slug && PARK_PRESETS[slug] ? slug : null;
  });
  const [place, setPlace] = useState<Place>(() => {
    const park = new URLSearchParams(window.location.search).get('park');
    if (park && PARK_PRESETS[park]) return PARK_PRESETS[park];
    try { return JSON.parse(localStorage.getItem('opencourts-place-v2') || 'null') ?? INITIAL; } catch { return INITIAL; }
  });
  const [needsSearch, setNeedsSearch] = useState(() => {
    if (!window.matchMedia('(max-width: 767px)').matches || new URLSearchParams(location.search).has('park')) return false;
    try { const saved=JSON.parse(localStorage.getItem('opencourts-place-v2')||'null'); return !saved || !Number.isFinite(saved.lat) || !Number.isFinite(saved.lon); } catch { return true; }
  });
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const timer = window.setInterval(() => setNow(Date.now()), 60_000); return () => window.clearInterval(timer); }, []);
  const localWeatherDemo = import.meta.env.DEV ? (() => {
    const params = new URLSearchParams(window.location.search);
    const winterMode = params.get('winterDemo');
    if (winterMode === 'snow' || winterMode === 'ice') return winterMode;
    return params.get('heatDemo') === '1' ? 'heat' : null;
  })() : null;
  const [weatherAlerts, setWeatherAlerts] = useState<WeatherAlert[]>([]); const [weatherAlertStatus, setWeatherAlertStatus] = useState<'loading' | 'available' | 'unsupported' | 'unavailable'>('loading');
  const [query, setQuery] = useState(''); const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]); const [suggestionsOpen, setSuggestionsOpen] = useState(false); const [suggestionsLoading, setSuggestionsLoading] = useState(false); const [suggestionsError, setSuggestionsError] = useState(''); const [activeSuggestion, setActiveSuggestion] = useState(-1); const [courts, setCourts] = useState<Court[]>([]); const [hourlyForecast, setHourlyForecast] = useState<Forecast[]>([]); const [timeZone, setTimeZone] = useState('America/New_York'); const [weatherSource, setWeatherSource] = useState<NonNullable<WeatherData['source']>>('NWS'); const [visibleCount, setVisibleCount] = useState(30);
  const [loading, setLoading] = useState(true); const [searchSlow, setSearchSlow] = useState(false); const [placeLookupLoading, setPlaceLookupLoading] = useState(false); const [weatherLoading, setWeatherLoading] = useState(true); const [rainLoading, setRainLoading] = useState(false); const [rainError, setRainError] = useState(''); const [rainAssessments, setRainAssessments] = useState<RainAssessment[]>([]); const [selectedRainLoading, setSelectedRainLoading] = useState(false); const [selectedRainError, setSelectedRainError] = useState(''); const [error, setError] = useState(''); const [weatherError, setWeatherError] = useState('');
  const [mapError, setMapError] = useState(''); const [mapReady, setMapReady] = useState(false);
  const [litOnly, setLitOnly] = useState(false); const [selected, setSelected] = useState<Court | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [radius, setRadius] = useState('all'); const [publicOnly, setPublicOnly] = useState(false); const [surface, setSurface] = useState('all');
  const activeFilters = Number(litOnly) + Number(publicOnly) + Number(radius !== 'all') + Number(surface !== 'all');
  function resetFilters() { setLitOnly(false); setPublicOnly(false); setRadius('all'); setSurface('all'); }
  const [menuOpen, setMenuOpen] = useState(false); const [mobileList, setMobileList] = useState(false); const [mobileNavSection, setMobileNavSection] = useState<'explore' | 'search' | 'dry' | 'weather'>(() => window.location.hash === '#conditions' ? 'weather' : window.location.hash === '#rain-planner-title' ? 'dry' : window.location.hash === '#search' ? 'search' : 'explore'); const [sort, setSort] = useState<'near' | 'lighted'>('near');
  const mapEl = useRef<HTMLDivElement>(null); const map = useRef<MapLibreMap | null>(null); const request = useRef<AbortController | null>(null); const suggestionRequest = useRef<AbortController | null>(null); const placeRef = useRef(place); placeRef.current = place;

  useEffect(() => {
    const search = query.trim();
    suggestionRequest.current?.abort();
    if (!suggestionsOpen || search.length < 3) {
      setSuggestions([]); setSuggestionsLoading(false); setSuggestionsError(''); setActiveSuggestion(-1);
      return;
    }
    const controller = new AbortController(); suggestionRequest.current = controller;
    const timer = window.setTimeout(() => {
      setSuggestionsLoading(true); setSuggestionsError('');
      getPlaceSuggestions(search, controller.signal, place.countryCode || internationalCountryCode(place.label) || 'us').then(results => {
        if (!controller.signal.aborted) { setSuggestions(results); setActiveSuggestion(-1); }
      }).catch(error => {
        if (error.name !== 'AbortError' && !controller.signal.aborted) { setSuggestions([]); setSuggestionsError('Suggestions are unavailable. Press Enter to search.'); }
      }).finally(() => { if (!controller.signal.aborted) setSuggestionsLoading(false); });
    }, 500);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [query, suggestionsOpen, place.countryCode, place.label]);

  function selectCourt(court: Court) {
    setSelected(court);
    setMobileList(false);
    requestAnimationFrame(() => {
      map.current?.resize();
      map.current?.flyTo({ center: [court.lon, court.lat], zoom: 15 });
    });
  }

  useEffect(() => {
    if(needsSearch)return;
    if (Boolean((place.countryCode || internationalCountryCode(place.label)) && (place.countryCode || internationalCountryCode(place.label)) !== 'us') || !selected || selected.contextCached) return;
    const controller = new AbortController();
    getSelectedCourtContext(selected, place.label, controller.signal).then(enriched => {
      if (!enriched || controller.signal.aborted) return;
      setSelected(current => current?.id === enriched.id ? enriched : current);
      setCourts(current => current.map(court => court.id === enriched.id ? enriched : court));
    }).catch(() => { /* Retain the existing court details when context is unavailable. */ });
    return () => controller.abort();
  }, [selected, place.label, place.countryCode]);

  function showMapView() {
    setMobileList(false);
    requestAnimationFrame(() => map.current?.resize());
  }

  const load = useCallback(async (p: Place) => {
    const parkSlug = new URLSearchParams(window.location.search).get('park');
    const park = parkSlug ? PARK_PRESETS[parkSlug] : undefined;
    if (parkSlug && (!park || p.lat !== park.lat || p.lon !== park.lon)) {
      const url = new URL(window.location.href);
      url.searchParams.delete('park');
      window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
      setHighlightedPark(null);
    }
    request.current?.abort(); const controller = new AbortController(); request.current = controller;
    setNeedsSearch(false); setMobileList(false); requestAnimationFrame(()=>map.current?.resize());
    let savedCourts: Court[] = [];
    try { const saved=JSON.parse(localStorage.getItem('opencourts-last-courts-v1-'+selectedSport())||'null'); if(saved && saved.lat===p.lat && saved.lon===p.lon && Date.now()-saved.savedAt>=0 && Date.now()-saved.savedAt<24*60*60_000 && Array.isArray(saved.courts)) savedCourts=saved.courts; } catch { /* Storage is optional. */ }
    setCourts(savedCourts);
    setLoading(savedCourts.length===0); setError(''); setPlace(p); try { localStorage.setItem('opencourts-place-v2', JSON.stringify(p)); } catch { /* storage optional */ }
    setRainAssessments([]); setRainError(''); setSelectedRainLoading(false); setSelectedRainError(''); setHourlyForecast([]); setWeatherSource('NWS'); setWeatherAlerts([]); setWeatherAlertStatus('loading');
    const resolvedCountryCode = p.countryCode || internationalCountryCode(p.label);
    getCourts(p.lat, p.lon, controller.signal, p.label, enriched => { if (!controller.signal.aborted) setCourts(enriched); }, resolvedCountryCode, savedCourts.length>0).then(results => { if(controller.signal.aborted)return; setCourts(results); try { if(!results.some(c=>c.dataStale)) localStorage.setItem('opencourts-last-courts-v1-'+selectedSport(),JSON.stringify({lat:p.lat,lon:p.lon,savedAt:Date.now(),courts:results})); } catch { /* Storage is optional. */ } }).catch(e => { if (e.name !== 'AbortError') { setCourts(savedCourts); setError(savedCourts.length?'Showing saved courts. Live updates are unavailable. Try again before travelling.':e.message); } }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    setWeatherLoading(true); setWeatherError(''); getWeather(p.lat, p.lon, controller.signal, resolvedCountryCode).then(data => { setHourlyForecast(data.periods); setTimeZone(data.timeZone); setWeatherSource(data.source || 'NWS'); }).catch(e => { if (e.name !== 'AbortError') { setHourlyForecast([]); setWeatherError(e.message); } }).finally(() => { if (!controller.signal.aborted) setWeatherLoading(false); });
  }, []);
  useEffect(() => {
    if (Boolean((place.countryCode || internationalCountryCode(place.label)) && (place.countryCode || internationalCountryCode(place.label)) !== 'us')) { setWeatherAlerts([]); setWeatherAlertStatus('unsupported'); return; }
    const controller = new AbortController();
    let receivedResult = false;
    const refreshWeatherAlerts = () => {
      getWeatherAlerts(place.lat, place.lon, controller.signal).then(data => {
        if (controller.signal.aborted) return;
        receivedResult = true;
        setWeatherAlerts(data.alerts);
        setWeatherAlertStatus(data.supported ? 'available' : 'unsupported');
      }).catch(error => {
        if (!controller.signal.aborted && !receivedResult && error.name !== 'AbortError') setWeatherAlertStatus('unavailable');
      });
    };
    refreshWeatherAlerts();
    const timer = window.setInterval(refreshWeatherAlerts, 60_000);
    return () => { window.clearInterval(timer); controller.abort(); };
  }, [place.lat, place.lon, place.label, place.countryCode, needsSearch]);
  useEffect(() => {
    if (!loading) { setSearchSlow(false); return; }
    setSearchSlow(false);
    const timer = window.setTimeout(() => setSearchSlow(true), 7000);
    return () => window.clearTimeout(timer);
  }, [loading, place]);
  useEffect(() => { if(!needsSearch) void load(place); else {setLoading(false);setWeatherLoading(false);} return () => request.current?.abort(); }, []);
  useEffect(() => {
    const targetId = window.location.hash.slice(1);
    if (!['top', 'search', 'explore', 'rain-planner-title', 'conditions', 'about', 'support'].includes(targetId)) return;
    const frame = window.requestAnimationFrame(() => document.getElementById(targetId)?.scrollIntoView());
    return () => window.cancelAnimationFrame(frame);
  }, [loading, weatherLoading]);
  useEffect(() => {
    if (!mapEl.current || map.current) return;
    let disposed = false;
    void import('maplibre-gl').then(async (ml) => {
    if (disposed || !mapEl.current) return;
    ml.setWorkerUrl(mapWorkerUrl);
    const initialPlace = placeRef.current;
    const m = new ml.Map({ container: mapEl.current, style: {
      version: 8,
      sources: { osm: { type: 'raster', tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'], tileSize: 256, attribution: '© OpenStreetMap contributors' } },
      layers: [{ id: 'osm-raster', type: 'raster', source: 'osm', minzoom: 0, maxzoom: 19 }],
    }, center: [initialPlace.lon, initialPlace.lat], zoom: 12, attributionControl: false });
    map.current = m; m.addControl(new ml.NavigationControl({ showCompass: true }), 'bottom-right');
    m.addControl(new ml.AttributionControl({ compact: true }), 'bottom-left');
    let failedOsmTiles = 0;
    let mapFailureReported = false;
    m.on('error', event => {
      if ('sourceId' in event && event.sourceId === 'osm') {
        failedOsmTiles++;
        if (failedOsmTiles >= 3 && !mapFailureReported) {
          mapFailureReported = true;
          setMapError('Map tiles are temporarily unavailable. Court results are still available in the list.');
        }
        return;
      }
      if (!mapFailureReported) console.warn('[OpenCourts] Map could not load a resource', event.error);
    });
    m.on('load', () => {
      m.addSource('courts', { type: 'geojson', data: { type: 'FeatureCollection', features: [] }, cluster: true, clusterMaxZoom: 13, clusterRadius: 45 });
      m.addLayer({ id: 'clusters', type: 'circle', source: 'courts', filter: ['has', 'point_count'], paint: { 'circle-color': '#123d32', 'circle-radius': ['step', ['get', 'point_count'], 18, 10, 23, 30, 29], 'circle-stroke-color': '#fff', 'circle-stroke-width': 3 } });
      m.addLayer({ id: 'cluster-count', type: 'symbol', source: 'courts', filter: ['has', 'point_count'], layout: { 'text-field': '{point_count_abbreviated}', 'text-font': ['Open Sans Regular'], 'text-size': 12 }, paint: { 'text-color': '#fff' } });
      m.addImage('court-ball-lit', courtSportImage(selectedSport(),...BALL_COLORS.lit), { pixelRatio: 2 });
      m.addImage('court-ball-unlit', courtSportImage(selectedSport(),...BALL_COLORS.unlit), { pixelRatio: 2 });
      m.addImage('court-ball-unknown', courtSportImage(selectedSport(),...BALL_COLORS.unknown), { pixelRatio: 2 });
      m.addLayer({ id: 'court-ball-icons', type: 'symbol', source: 'courts', filter: ['!', ['has', 'point_count']], layout: { 'icon-image': ['match', ['get', 'lit'], 'yes', 'court-ball-lit', 'no', 'court-ball-unlit', 'court-ball-unknown'], 'icon-size': 1, 'icon-allow-overlap': true, 'icon-ignore-placement': true } });
      m.addLayer({ id: 'court-radar-quality', type: 'circle', source: 'courts', filter: ['!', ['has', 'point_count']], paint: { 'circle-color': ['match', ['get', 'confidence'], 'High', '#84a92d', 'Moderate', '#c08a2e', 'Low', '#b65c58', 'rgba(0,0,0,0)'], 'circle-radius': ['match', ['get', 'confidence'], 'High', 3, 'Moderate', 3, 'Low', 3, 0], 'circle-translate': [8, 8], 'circle-stroke-color': '#fff', 'circle-stroke-width': ['match', ['get', 'confidence'], 'High', 1, 'Moderate', 1, 'Low', 1, 0] } });
      m.on('click', 'clusters', e => { const f = m.queryRenderedFeatures(e.point, { layers: ['clusters'] })[0]; const id = f.properties?.cluster_id; (m.getSource('courts') as GeoJSONSource).getClusterExpansionZoom(id).then(z => m.easeTo({ center: (f.geometry as any).coordinates, zoom: z })).catch(() => undefined); });
      m.on('click', 'court-ball-icons', e => { const f = m.queryRenderedFeatures(e.point, { layers: ['court-ball-icons'] })[0]; const id = f.properties?.id; const court = courtsRef.current.find(c => c.id === id); if (court) selectCourt(court); });
      const source = m.getSource('courts') as GeoJSONSource;
      source.setData({ type: 'FeatureCollection', features: filteredRef.current.map(c => ({ type: 'Feature', geometry: { type: 'Point', coordinates: [c.lon, c.lat] }, properties: { id: c.id, lit: c.lighting } })) as any });
      setMapReady(true);
      m.on('mouseenter', 'clusters', () => { m.getCanvas().style.cursor = 'pointer'; }); m.on('mouseleave', 'clusters', () => { m.getCanvas().style.cursor = ''; });
      m.on('mouseenter', 'court-ball-icons', () => { m.getCanvas().style.cursor = 'pointer'; }); m.on('mouseleave', 'court-ball-icons', () => { m.getCanvas().style.cursor = ''; });
    });
    }).catch(error => { console.error('[OpenCourts] Map failed to initialize', error); setMapError('The map could not load. Court results are still available in the list.'); });
    return () => { disposed = true; map.current?.remove(); map.current = null; };
  }, []);
  const filtered = useMemo(() => courts.filter(c => (!litOnly || c.lighting === 'yes') && (!publicOnly || c.access === 'public') && (radius === 'all' || distanceMiles(c, place) <= Number(radius)) && (surface === 'all' || (surface === 'hard' ? ['asphalt', 'concrete', 'hard', 'acrylic'].includes(c.surface || '') : c.surface === surface))).sort((a, b) => (sort === 'lighted' ? Number(b.lighting === 'yes') - Number(a.lighting === 'yes') : 0) || distanceMiles(a, place) - distanceMiles(b, place)), [courts, litOnly, publicOnly, radius, surface, sort, place]);
  const filteredRef = useRef(filtered); filteredRef.current = filtered;
  const courtsRef = useRef(courts); useEffect(() => { courtsRef.current = courts; }, [courts]);
  useEffect(() => { const m = map.current; const src = m?.getSource('courts') as GeoJSONSource | undefined; if (!src) return;
    const qualityByCourt = new Map(rainAssessments.map(assessment => [assessment.courtId, assessment.confidence]));
    src.setData({ type: 'FeatureCollection', features: filtered.map(c => ({ type: 'Feature', geometry: { type: 'Point', coordinates: [c.lon, c.lat] }, properties: { id: c.id, lit: c.lighting, confidence: qualityByCourt.get(c.id) ?? 'Unknown' } })) as any });
  }, [filtered, rainAssessments, mapReady]);
  useEffect(() => {
    const m = map.current;
    if (!mapReady || !m?.getLayer('osm-raster')) return;
    m.setPaintProperty('osm-raster', 'raster-saturation', dark ? -0.45 : 0);
    m.setPaintProperty('osm-raster', 'raster-contrast', dark ? 0.08 : 0);
    m.setPaintProperty('osm-raster', 'raster-brightness-min', dark ? 0.1 : 0);
    m.setPaintProperty('osm-raster', 'raster-brightness-max', dark ? 0.6 : 1);
  }, [dark, mapReady]);
  useEffect(() => {
    const park = highlightedPark ? PARK_PRESETS[highlightedPark] : undefined;
    if (!mapReady || !map.current || !park) return;
    let removed = false;
    let marker: import('maplibre-gl').Marker | undefined;
    void import('maplibre-gl').then((ml) => {
      if (removed || !map.current) return;
      const element = document.createElement('div');
      element.className = 'park-focus-marker';
      element.setAttribute('role', 'button');
      element.setAttribute('aria-label', `Selected park: ${park.label}`);
      const label = document.createElement('span');
      label.className = 'park-focus-label';
      label.textContent = park.label.split(',')[0];
      const pin = document.createElement('span');
      pin.className = 'park-focus-pin';
      pin.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>';
      element.append(label, pin);
      marker = new ml.Marker({ element, anchor: 'bottom' }).setLngLat([park.lon, park.lat]).addTo(map.current);
    }).catch(() => { /* The court map still works without the park marker. */ });
    return () => { removed = true; marker?.remove(); };
  }, [highlightedPark, mapReady]);
  useEffect(() => {
    if (!mapReady || !map.current || highlightedPark) return;
    let removed = false;
    let marker: import('maplibre-gl').Marker | undefined;
    void import('maplibre-gl').then((ml) => {
      if (removed || !map.current) return;
      const element = document.createElement('div');
      element.className = 'search-origin-marker';
      element.setAttribute('role', 'img');
      const markerLabel = place.label === 'Your location' ? 'Your location' : `Search center: ${place.label}`;
      element.setAttribute('aria-label', markerLabel);
      element.setAttribute('title', markerLabel);
      const pin = document.createElement('img');
      pin.className = 'search-origin-pin';
      pin.alt = '';
      pin.src = SEARCH_CENTER_PIN;
      element.append(pin);
      marker = new ml.Marker({ element, anchor: 'bottom' })
        .setLngLat([place.lon, place.lat])
        .setPopup(new ml.Popup({ offset: 18, closeButton: false, className: 'search-origin-popup', maxWidth: '220px' }).setText(markerLabel))
        .addTo(map.current);
    }).catch(() => { /* Court results remain available if the marker cannot load. */ });
    return () => { removed = true; marker?.remove(); };
  }, [place, mapReady, highlightedPark]);
  useEffect(() => { if (map.current) map.current.flyTo({ center: [place.lon, place.lat], zoom: 12, duration: 900 }); }, [place]);

  const displayed = filtered.slice(0, visibleCount);
  useEffect(() => setVisibleCount(30), [place, litOnly, publicOnly, radius, surface, sort]);
  const internationalPlace = Boolean((place.countryCode || internationalCountryCode(place.label)) && (place.countryCode || internationalCountryCode(place.label)) !== 'us');
  const sunset = useMemo(() => estimatedSunset(place.lat, place.lon, timeZone, new Date(), internationalPlace), [place.lat, place.lon, timeZone, internationalPlace]);
  const forecastForDisplay = useMemo(() => {
    if (localWeatherDemo !== 'snow' && localWeatherDemo !== 'ice' && localWeatherDemo !== 'heat') return hourlyForecast;
    const previewUntil = Date.now() + 48 * 60 * 60 * 1000;
    return hourlyForecast.map(period => {
      if (localWeatherDemo === 'heat') return { ...period, winterRisk: undefined, temp: 94, humidity: 70, precip: 0, short: 'Hot and humid · local preview' };
      if (Date.parse(period.time) > previewUntil) return { ...period, winterRisk: undefined, humidity: undefined, heatIndex: undefined };
      const winterRisk: 'snow' | 'ice' = localWeatherDemo === 'ice' ? 'ice' : 'snow';
      return { ...period, winterRisk, temp: localWeatherDemo === 'ice' ? 28 : 30, precip: 80, humidity: undefined, heatIndex: undefined, short: localWeatherDemo === 'ice' ? 'Freezing rain · local preview' : 'Snow showers · local preview' };
    });
  }, [hourlyForecast, localWeatherDemo]);
  const alertsForDisplay = useMemo<WeatherAlert[]>(() => localWeatherDemo === 'heat' ? [{
    id: 'local-heat-preview', event: 'Heat Advisory · local preview', severity: 'Moderate',
    headline: 'Simulated for testing. This is not an active National Weather Service alert.',
    area: place.label, effective: new Date().toISOString(), ends: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), url: '',
  }] : localWeatherDemo === 'snow' || localWeatherDemo === 'ice' ? [] : weatherAlerts, [localWeatherDemo, place.label, weatherAlerts]);
  const winterForecast = useMemo(() => withWinterSurfaceCaution(forecastForDisplay, localWeatherDemo ? undefined : readWinterCaution(place)), [forecastForDisplay, localWeatherDemo, place.lat, place.lon]);
  const currentForecastPeriod = winterForecast.find(period => {
    const start = Date.parse(period.time);
    const end = period.endTime ? Date.parse(period.endTime) : start + 60 * 60_000;
    return start <= now && now < end;
  });
  const storedWinterCaution = !currentForecastPeriod && !localWeatherDemo ? readWinterCaution(place) : undefined;
  const currentWinterCaution = currentForecastPeriod?.winterCaution || (storedWinterCaution ? { type: storedWinterCaution.type, lingering: true } : undefined);
  const activeHeatAlert = alertsForDisplay.find(alert => /\bheat\b/i.test(alert.event));
  const courtHeatCaution = currentHeatCaution(currentForecastPeriod, activeHeatAlert?.event);
  useEffect(() => {
    if (localWeatherDemo || !currentWinterCaution || currentWinterCaution.lingering) return;
    const active = winterForecast.find(period => period.winterRisk && Date.parse(period.time) <= now && now < Date.parse(period.endTime || period.time) + (period.endTime ? 0 : 60 * 60_000));
    if (!active) return;
    const end = active.endTime ? Date.parse(active.endTime) : Date.parse(active.time) + 60 * 60_000;
    const until = end + (currentWinterCaution.type === 'ice' ? 36 : 24) * 60 * 60_000;
    try {
      const prior = readWinterCaution(place);
      localStorage.setItem(winterStorageKey(place), JSON.stringify({ type: currentWinterCaution.type, until: Math.max(until, prior?.until ?? 0) }));
    } catch { /* local storage is optional */ }
  }, [winterForecast, currentWinterCaution, localWeatherDemo, now, place.lat, place.lon]);
  const courtWinterLabel = currentWinterCaution ? `Area forecast: ${currentWinterCaution.type === 'ice' ? 'ice' : 'snow'} ${currentWinterCaution.lingering ? 'may linger' : 'expected now'} · check court surface` : '';
  const bestWindows = useMemo(() => weeklyPlayWindows(winterForecast, timeZone, place.lat, place.lon, internationalPlace), [winterForecast, timeZone, place.lat, place.lon, internationalPlace]);
  const bestWindowDay = useMemo(() => {
    let bestIndex = 0; let highestScore = -1;
    bestWindows.forEach((day, index) => {
      const dayScore = Math.max(...day.windows.map(window => window.score));
      if (dayScore > highestScore) { bestIndex = index; highestScore = dayScore; }
    });
    return bestIndex;
  }, [bestWindows]);
  const rainCandidates = useMemo(() => sampleRainCourts(courts, place), [courts, place]);
  useEffect(() => {
    if (!internationalPlace || document.querySelector('script[data-opencourts-adsense]')) return;
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2862364216919326';
    script.crossOrigin = 'anonymous';
    script.dataset.opencourtsAdsense = 'true';
    document.head.appendChild(script);
  }, [internationalPlace]);
  const rainCandidateIds = useMemo(() => new Set(rainCandidates.map(court => court.id)), [rainCandidates]);
  const rainById = useMemo(() => new Map((internationalPlace ? internationalRainAssessments(courts, hourlyForecast, now) : rainAssessments).map(assessment => [assessment.courtId, assessment])), [rainAssessments, internationalPlace, courts, hourlyForecast, now]);
  const areaRainAlert = useMemo(() => hasWidespreadRecentRain(rainAssessments, rainCandidateIds), [rainAssessments, rainCandidateIds]);
  const nearTermWinterRisk = useMemo(() => {
    const end = now + 48 * 60 * 60 * 1000;
    const risks = forecastForDisplay.filter(period => period.winterRisk && Date.parse(period.time) >= now - 60 * 60 * 1000 && Date.parse(period.time) <= end).map(period => period.winterRisk);
    return risks.includes('ice') ? 'ice' : risks.includes('snow') ? 'snow' : undefined;
  }, [forecastForDisplay, now]);
  const hasWinterAlert = alertsForDisplay.some(alert => /winter|snow|sleet|ice|freezing|blizzard|wind chill|frost|freeze/i.test(alert.event));
  const showWinterForecastAlert = !hasWinterAlert ? currentWinterCaution?.type || nearTermWinterRisk : undefined;
  const winterBannerTitle = currentWinterCaution?.lingering ? `${currentWinterCaution.type === 'ice' ? 'Ice' : 'Snow'} may linger` : showWinterForecastAlert === 'ice' ? 'Ice risk in the forecast' : 'Snow in the forecast';
  const winterBannerMessage = currentWinterCaution?.lingering ? 'Area forecasts suggest winter conditions may persist after precipitation ends. Check the court surface before playing.' : showWinterForecastAlert === 'ice' ? 'Freezing conditions may make courts unsafe. Check local conditions before heading out.' : 'Snow may make courts unplayable. Check local conditions before heading out.';
  const winterMapMessage = currentWinterCaution?.lingering ? `${currentWinterCaution.type === 'ice' ? 'Ice' : 'Snow'} may linger · check court surfaces` : showWinterForecastAlert === 'ice' ? 'Ice in forecast · courts may be unsafe' : 'Snow in forecast · courts may be unplayable';
  const selectedRain = selected ? rainById.get(selected.id) : undefined;
  const recommendedCourts = useMemo(() => [...filtered].filter(court => court.access !== 'restricted' && (internationalPlace ? rainById.get(court.id)?.source === 'forecast' : rainCandidateIds.has(court.id) && rainById.get(court.id)?.confidence === 'High')).sort((a, b) => (rainById.get(b.id)?.score ?? -1) - (rainById.get(a.id)?.score ?? -1) || distanceMiles(a, place) - distanceMiles(b, place)).slice(0, 3), [filtered, rainById, rainCandidateIds, place, internationalPlace]);
  useEffect(() => {
    if (internationalPlace) {
      setRainLoading(false); setRainError(''); return;
    }
    if (!rainCandidates.length) { setRainAssessments([]); return; }
    const controller = new AbortController(); setRainLoading(true); setRainError('');
    getRainAssessments(rainCandidates, controller.signal).then(setRainAssessments).catch(error => { if (error.name !== 'AbortError') { setRainAssessments([]); setRainError(error.message || 'Recent court-by-court radar data is unavailable right now.'); } }).finally(() => { if (!controller.signal.aborted) setRainLoading(false); });
    return () => controller.abort();
  }, [rainCandidates, internationalPlace, hourlyForecast]);
  useEffect(() => {
    if (internationalPlace) { setSelectedRainLoading(false); setSelectedRainError(''); return; }
    if (!selected || rainCandidateIds.has(selected.id) || rainById.has(selected.id)) { setSelectedRainLoading(false); setSelectedRainError(''); return; }
    const controller = new AbortController(); setSelectedRainLoading(true); setSelectedRainError('');
    getRainAssessments([selected], controller.signal).then(assessments => {
      if (!assessments.length) throw new Error('The rain endpoint returned no assessment for this court.');
      setRainAssessments(previous => [...previous.filter(item => item.courtId !== selected.id), ...assessments]);
    }).catch(error => { if (error.name !== 'AbortError') setSelectedRainError(error.message || 'Recent radar estimate unavailable for this court.'); }).finally(() => { if (!controller.signal.aborted) setSelectedRainLoading(false); });
    return () => controller.abort();
  }, [selected, rainCandidateIds, rainById, internationalPlace]);

  const [locationNotice, setLocationNotice] = useState('');
  const [locating, setLocating] = useState(false);
  const locationGeneration = useRef(0);
  const pendingLocation = useRef<number | null>(null);

  function beginLocationSelection() {
    setLocating(false);
    setLocationNotice('');
    setPlaceLookupLoading(false);
    return ++locationGeneration.current;
  }

  function chooseSuggestion(item: PlaceSuggestion) {
    beginLocationSelection();
    setSuggestionsOpen(false); setSuggestions([]); setSuggestionsError('');
    setActiveSuggestion(-1); setQuery(''); setSelected(null); setError('');
    void load({ label: item.label, lat: item.lat, lon: item.lon, countryCode: item.countryCode });
  }
  function handleSearchKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowDown' && suggestionsOpen && suggestions.length) { e.preventDefault(); setActiveSuggestion(index => Math.min(index + 1, suggestions.length - 1)); }
    else if (e.key === 'ArrowUp' && suggestionsOpen && suggestions.length) { e.preventDefault(); setActiveSuggestion(index => Math.max(index - 1, 0)); }
    else if (e.key === 'Escape' && suggestionsOpen) { e.preventDefault(); setSuggestionsOpen(false); setActiveSuggestion(-1); }
    else if (e.key === 'Enter' && suggestionsOpen && activeSuggestion >= 0 && suggestions[activeSuggestion]) { e.preventDefault(); chooseSuggestion(suggestions[activeSuggestion]); }
  }
  async function submitSearch(e?: React.FormEvent) {
    e?.preventDefault();
    const text = query.trim();
    if (!text || placeLookupLoading) return;
    const generation = beginLocationSelection();
    setSuggestionsOpen(false); setError(''); setPlaceLookupLoading(true);
    try {
      const result = await findPlace(text);
      if (generation !== locationGeneration.current) return;
      setQuery(''); setSelected(null);
      await load(result);
    } catch (error) {
      if (generation === locationGeneration.current) setError((error as Error).message);
    } finally {
      if (generation === locationGeneration.current) setPlaceLookupLoading(false);
    }
  }

  function finishLocationRequest() {
    const generation = pendingLocation.current;
    pendingLocation.current = null;
    if (generation !== locationGeneration.current) return false;
    setLocating(false);
    return true;
  }

  function locate() {
    if (pendingLocation.current === locationGeneration.current) return;
    if (!navigator.geolocation) {
      setLocationNotice('Location sharing is not supported by this browser. Search by address, city or ZIP code instead.');
      return;
    }
    const alreadyRequested = pendingLocation.current !== null;
    pendingLocation.current = beginLocationSelection();
    setLocating(true);
    if (alreadyRequested) return;

    navigator.geolocation.getCurrentPosition(position => {
      if (!finishLocationRequest()) return;
      setError(''); setQuery(''); setSelected(null);
      void load({ label: 'Your location', lat: position.coords.latitude, lon: position.coords.longitude });
    }, error => {
      if (!finishLocationRequest()) return;
      setLocationNotice(error.code === 1
        ? 'Location access is disabled or blocked. Enable location for this site in your browser settings, or search by address, city or ZIP code.'
        : error.code === 3
          ? 'Finding your location timed out. Try again or search by address, city or ZIP code.'
          : 'Your device location is unavailable. Turn on location services or search by address, city or ZIP code.');
    }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 });
  }
  function openNearbyMap(){setMobileNavSection('explore');showMapView();document.getElementById('explore')?.scrollIntoView({behavior:'smooth'});}
  function directions(c: Court) {
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${c.lat},${c.lon}`, '_blank', 'noopener,noreferrer');
    window.dispatchEvent(new Event('opencourts:directions-used'));
  }
  return <div id="top" className={dark ? 'app dark' : 'app'}>
    <header className="topbar"><SiteBrand href="#top"/><SportSelector/>
      <nav className={menuOpen ? 'nav open' : 'nav'} aria-label="Main navigation"><a href="#explore">Explore courts</a>{(import.meta.env.DEV || import.meta.env.VITE_PLAY_TOGETHER === 'true')&&<a href={hrefWithSport('/play-together')}>Play Together</a>}<a href="#conditions">Weather</a><a href="/support">Support</a></nav>
      <div className="top-actions">{(import.meta.env.DEV || import.meta.env.VITE_PLAY_TOGETHER === 'true')&&<a className="site-area-switch" href={hrefWithSport('/play-together')}><UsersRound size={17} aria-hidden="true"/><span>Play Together</span></a>}{(import.meta.env.DEV || import.meta.env.VITE_PLAY_TOGETHER === 'true') && <NotificationBell/>}{(import.meta.env.DEV || import.meta.env.VITE_PLAY_TOGETHER === 'true') && <a className="pt-account-link" href="/account" aria-label="Account and settings"><AccountAvatar/></a>}<button className="quiet desktop-locate" onClick={locate}><LocateFixed size={16}/> Near me</button><a className="mobile-support" href="/support" aria-label="Open Support page"><Heart size={19} strokeWidth={2} aria-hidden="true"/></a><button className="mobile-menu" aria-label="Toggle menu" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X/> : <Menu/>}</button></div>
    </header>
    <nav className="mobile-bottom-nav" aria-label="Quick navigation">
      <a className={`mobile-nav-search${mobileNavSection === 'search' ? ' active' : ''}`} href="#search" aria-current={mobileNavSection === 'search' ? 'location' : undefined} onClick={e => { e.preventDefault(); setMobileNavSection('search'); focusSearch(); }} aria-label="Search courts"><Search size={21} strokeWidth={1.9} aria-hidden="true"/><span>Search</span></a>
      <button type="button" className={mobileNavSection === 'explore' && !mobileList ? 'active' : ''} aria-label="Show court map" aria-pressed={mobileNavSection === 'explore' && !mobileList} onClick={openNearbyMap}><MapIcon size={21} strokeWidth={1.9} aria-hidden="true"/><span>Map</span></button>
      <button type="button" className={mobileNavSection === 'explore' && mobileList ? 'active' : ''} aria-label="Show court list" aria-pressed={mobileNavSection === 'explore' && mobileList} onClick={() => { setMobileNavSection('explore'); setMobileList(true); document.getElementById('explore')?.scrollIntoView({ behavior: 'smooth' }); }}><ListIcon size={21} strokeWidth={1.9} aria-hidden="true"/><span>Courts</span></button>
      <a className={mobileNavSection === 'dry' ? 'active' : ''} href="#rain-planner-title" aria-current={mobileNavSection === 'dry' ? 'location' : undefined} onClick={() => setMobileNavSection('dry')}><CloudRain size={21} strokeWidth={1.9} aria-hidden="true"/><span>Dry courts</span></a>
      <a className={mobileNavSection === 'weather' ? 'active' : ''} href="#conditions" aria-current={mobileNavSection === 'weather' ? 'location' : undefined} onClick={() => setMobileNavSection('weather')}><CloudSun size={21} strokeWidth={1.9} aria-hidden="true"/><span>Weather</span></a>

    </nav>
    <main id="top" className={needsSearch?'court-start':undefined}>
      <section className="intro"><h1>Find public {sportName().toLowerCase()} courts near you.</h1><p className="intro-copy">Check recent rain and the 7-day forecast before you play.</p>
        <div className="search-wrap" id="search" onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setSuggestionsOpen(false); }}>
          <form className="searchbox" onSubmit={submitSearch}><MapPin size={20} className="search-pin"/><input role="combobox" aria-haspopup="listbox" aria-label="Search by address, city, or ZIP code" aria-autocomplete="list" aria-controls="place-suggestions" aria-expanded={suggestionsOpen && query.trim().length >= 3} aria-activedescendant={activeSuggestion >= 0 ? `place-suggestion-${activeSuggestion}` : undefined} type="search" enterKeyHint="search" placeholder="Address, city, or ZIP code" value={query} onFocus={() => { if (query.trim().length >= 3) setSuggestionsOpen(true); }} onKeyDown={handleSearchKeyDown} onChange={e => { setQuery(e.target.value); setSuggestionsOpen(true); setActiveSuggestion(-1); }}/><button type="button" className="search-locate" aria-label="Use my location" onClick={locate}><Crosshair size={18}/></button><button type="submit" className="search-submit" disabled={placeLookupLoading}><span>{placeLookupLoading || loading ? 'Searching…' : 'Find courts'}</span>{(placeLookupLoading || loading) && <LoaderCircle size={16} className="search-spinner" aria-hidden="true"/>}</button></form>
          {suggestionsOpen && query.trim().length >= 3 && <div className="place-suggestions" id="place-suggestions" role="listbox" aria-label="Address suggestions">
            {suggestionsLoading && <div className="suggestion-message" role="status">Searching places…</div>}
            {!suggestionsLoading && suggestionsError && <div className="suggestion-message" role="status">{suggestionsError}</div>}
            {!suggestionsLoading && !suggestionsError && suggestions.map((item, index) => <button type="button" role="option" aria-selected={activeSuggestion === index} id={`place-suggestion-${index}`} className={`place-suggestion ${activeSuggestion === index ? 'active' : ''}`} key={`${item.lat}:${item.lon}:${item.label}`} onMouseDown={event => event.preventDefault()} onClick={() => chooseSuggestion(item)}><MapPin size={16}/><span><strong>{item.title}</strong>{item.detail && <small>{item.detail}</small>}</span></button>)}
            {!suggestionsLoading && !suggestionsError && suggestions.length === 0 && <div className="suggestion-message">No matching places yet. Keep typing or press Enter to search.</div>}
          </div>}
        </div>
      </section>
      {needsSearch && <section className="court-start-panel" aria-labelledby="court-start-title"><MapPin size={28} aria-hidden="true"/><h2 id="court-start-title">Where would you like to play?</h2><p>Use your location to find nearby courts, or search for a city or ZIP code above.</p><button className="search-submit" onClick={locate} disabled={locating}>{locating?'Finding your location...':'Find courts near me'}</button>{locationNotice&&<p role="alert">{locationNotice}</p>}{error&&<p role="alert">{error}</p>}</section>}
      <section className={mobileList ? 'explore list-open' : 'explore'} id="explore" aria-label={`Explore ${sportName().toLowerCase()} courts`}><div className="mobile-view-switch" role="group" aria-label="Choose map or list view"><button type="button" aria-pressed={!mobileList} className={!mobileList ? 'active' : ''} onClick={openNearbyMap}>Map</button><button type="button" aria-pressed={mobileList} className={mobileList ? 'active' : ''} onClick={() => setMobileList(true)}>List <span>{filtered.length}</span></button></div><div className="results-panel">
          <div className="results-head"><div><div className="section-kicker">COURTS NEAR</div><h2>{place.label}</h2></div><button className="round-action" title="Center map on location" aria-label="Center map on location" onClick={() => { showMapView(); map.current?.flyTo({ center: [place.lon, place.lat], zoom: 12 }); }}><Compass size={18}/></button></div>
          <div className="result-meta"><span>{loading ? <><LoaderCircle size={14} className="search-spinner" aria-hidden="true"/> Searching nearby…</> : error ? 'Results unavailable' : `${filtered.length} ${filtered.length === 1 ? 'court' : 'courts'}`}</span><label className="sort-control"><span>Sort</span><SiteSelect aria-label="Sort courts" value={sort} onValueChange={value => setSort(value as 'near' | 'lighted')}><option value="near">Nearest first</option><option value="lighted">Lighted first</option></SiteSelect><ChevronDown size={13}/></label></div>
          {loading && <div className="search-progress" role="status" aria-live="polite"><LoaderCircle size={17} className="search-spinner" aria-hidden="true"/><span>{searchSlow ? 'This area is taking longer than usual. Still searching for courts…' : `Finding ${sportName().toLowerCase()} courts near ${place.label}…`}</span></div>}
          <div className="filter-toolbar"><button className={`filter-trigger ${filtersOpen || activeFilters ? 'active' : ''}`} aria-expanded={filtersOpen} aria-controls="court-filters" onClick={() => setFiltersOpen(!filtersOpen)}><Filter size={15}/> Filters {activeFilters > 0 && <span className="filter-count">{activeFilters}</span>}<ChevronDown size={14}/></button><button className={`quick-filter ${litOnly ? 'active' : ''}`} aria-pressed={litOnly} onClick={() => setLitOnly(!litOnly)}><SunMedium size={15}/> With lights</button>{activeFilters > 0 && <button className="filter-reset" onClick={resetFilters}>Reset</button>}</div>
          {filtersOpen && <div id="court-filters" className="filter-panel">
            <div className="filter-panel-heading"><strong>Refine your search</strong><button aria-label="Close filters" onClick={() => setFiltersOpen(false)}><X size={16}/></button></div>
            <div className="filter-fields"><label>Distance<SiteSelect value={radius} onValueChange={value => setRadius(value)}><option value="all">Nearby area</option><option value="2">Within 2 miles</option><option value="5">Within 5 miles</option><option value="10">Within 10 miles</option></SiteSelect></label><label>Surface<SiteSelect value={surface} onValueChange={value => setSurface(value)}><option value="all">Any surface</option><option value="hard">Hard court</option><option value="clay">Clay</option><option value="grass">Grass</option></SiteSelect></label></div>
            <label className="filter-check"><input type="checkbox" checked={publicOnly} onChange={e => setPublicOnly(e.target.checked)}/><span>Confirmed public access<small>Only courts explicitly marked public</small></span></label>
            <p className="filter-note">Filters use listed amenities. Some courts have incomplete details.</p>
            <button className="filter-done" onClick={() => setFiltersOpen(false)}>View {filtered.length} courts<ArrowRight size={15}/></button>
          </div>}
          {activeFilters > 0 && <div className="active-filters">{radius !== 'all' && <button onClick={() => setRadius('all')}>{radius} miles<X size={12}/></button>}{surface !== 'all' && <button onClick={() => setSurface('all')}>{surface === 'hard' ? 'Hard court' : surface}<X size={12}/></button>}{publicOnly && <button onClick={() => setPublicOnly(false)}>Public access<X size={12}/></button>}</div>}
          {error && <div className="error-box" role="alert"><span>{error}</span><button onClick={() => void load(place)}>Retry</button></div>}
          {internationalPlace && !loading && courts.some(court => court.dataStale) && <div className="data-note" role="status"><p>Showing saved court listings while live updates are unavailable. Confirm access and amenities before visiting.</p><button className="text-action" onClick={() => void load(place)}>Try updating</button></div>}
          {loading && <div className="skeletons" aria-label="Loading courts"><div className="skeleton-card"/><div className="skeleton-card"/><div className="skeleton-card"/></div>}
          {!loading && !error && filtered.length === 0 && <div className="empty"><span className="empty-icon"><TennisBall size={22}/></span><strong>{activeFilters ? 'No courts match these filters' : 'No courts found nearby'}</strong><p>{activeFilters ? 'Widen the distance or remove a filter.' : 'Try a nearby city or ZIP code.'}</p>{activeFilters > 0 && <button className="text-action" onClick={resetFilters}>Clear filters <ArrowRight size={14}/></button>}</div>}
          {!loading && displayed.map(c => <CourtListItem international={internationalPlace} key={c.id} court={c} distance={distanceMiles(c, place)} rain={rainById.get(c.id)} winterCaution={currentWinterCaution} heatCaution={courtHeatCaution} rainLoading={rainLoading || (internationalPlace && weatherLoading)} selected={selected?.id === c.id} onSelect={() => selectCourt(c)}/>)}
          {!loading && displayed.length < filtered.length && <button className="load-more" onClick={() => setVisibleCount(n => n + 30)}>Show 30 more courts <span>({filtered.length - displayed.length} remaining)</span></button>}
          {!loading && <div className="data-note"><span className="note-line"/><p>Court details come from OpenStreetMap and may change. Please confirm access and amenities locally.</p></div>}
        </div>
        <div className="map-panel">{!needsSearch&&!locating&&!locationNotice&&(loading||courts.length===0)&&<div className="map-search-state" role="status"><strong>{loading?'Finding nearby courts...':error?'Court results are unavailable':'No courts found in this area'}</strong><p>{loading?'You can search another city or ZIP code while we look.':error||'Try a nearby city or use your location.'}</p><button className="text-action" onClick={()=>focusSearch()}>Search another area</button></div>}<div className="map-canvas" ref={mapEl} aria-label={`Interactive map showing public ${sportName().toLowerCase()} courts`} role="application"/>{mapError && <div className="map-error" role="status"><Compass size={22}/><strong>Map unavailable</strong><span>{mapError}</span><button onClick={() => window.location.reload()}>Reload map</button></div>}<div className="map-label">COURT MAP</div><div className="map-alert-stack">{(locating||locationNotice)&&<div className="map-location-notice" role={locationNotice?'alert':'status'}><span>{locating?'Finding courts near your location...':locationNotice}</span>{locationNotice&&<div><button type="button" onClick={locate}>Try location again</button><button type="button" onClick={()=>{setLocationNotice('');focusSearch();}}>Search instead</button><button type="button" aria-label="Dismiss location message" onClick={()=>setLocationNotice('')}>Dismiss</button></div>}</div>}{areaRainAlert && <div className="map-weather-alert" role="status"><CloudRain size={14} aria-hidden="true"/><span>Recent rain nearby. Check court conditions.</span></div>}{alertsForDisplay.slice(0, 2).map(alert => <div className={`map-heat-alert heat-alert-${weatherAlertTone(alert)}`} role="status" key={alert.id}><strong><WeatherAlertIcon alert={alert} size={13}/>{alert.event}</strong>{alert.headline}</div>)}{showWinterForecastAlert && <div className={`map-winter-alert winter-risk-${showWinterForecastAlert}`} role="status">{showWinterForecastAlert === 'ice' ? <ThermometerSnowflake size={14} aria-hidden="true"/> : <Snowflake size={14} aria-hidden="true"/>}{winterMapMessage}</div>}{courtHeatCaution && !activeHeatAlert && <div className={`map-heat-alert ${courtHeatCaution.high ? "heat-alert-warning" : "heat-alert-advisory"}`} role="status"><strong><ThermometerSun size={13} aria-hidden="true"/>{courtHeatCaution.label}</strong></div>}</div><button className="map-locate" onClick={locate} title="Use my location"><LocateFixed size={18}/><span>Near me</span></button>
          <div className="map-legend" aria-label="Map legend"><span className="legend-item"><img className="legend-ball-image" src={legendBalls.lit} alt=""/>Lighted</span><span className="legend-item"><img className="legend-ball-image" src={legendBalls.unlit} alt=""/>Unlighted</span><span className="legend-item"><img className="legend-ball-image" src={legendBalls.unknown} alt=""/>Unknown</span><span className="legend-item"><img className="legend-search-pin" src={SEARCH_CENTER_LEGEND} alt=""/>Search center</span><span className="legend-label">{internationalPlace ? 'Area forecast estimate' : 'Radar quality'}</span><span className="legend-item"><span className="legend-quality high"/>High</span><span className="legend-item"><span className="legend-quality moderate"/>Moderate</span><span className="legend-item"><span className="legend-quality low"/>Low</span></div>
          <button className="mobile-list-toggle" onClick={() => setMobileList(!mobileList)}>{mobileList ? <><ArrowDown size={16}/> Show map</> : <><ArrowLeft size={16}/> View {filtered.length} courts</>}</button>
          {selected && <CourtDetailSheet international={internationalPlace} court={selected} distance={distanceMiles(selected, place)} rain={selectedRain} rainLoading={selectedRainLoading || rainLoading || (internationalPlace && weatherLoading)} rainError={selectedRainError || rainError} caution={courtWinterLabel || courtHeatCaution?.label} nearbyRain={areaRainAlert && rainCandidateIds.has(selected.id) && Boolean(selectedRain && selectedRain.score > 80)} onClose={() => setSelected(null)} onDirections={() => directions(selected)}/>}
        </div>
      </section>
      <section className="rain-planner" aria-labelledby="rain-planner-title"><div className="rain-planner-heading"><div><div className="section-kicker">{internationalPlace ? 'RAIN FORECAST · NEARBY COURTS' : 'RECENT PRECIPITATION · NEARBY COURTS'}</div><h2 id="rain-planner-title">Your best bets for a dry court.</h2><p>{internationalPlace ? 'Nearby courts share the area forecast and are listed by distance. This does not measure surface dryness after rain.' : 'Radar estimates are compared across nearby public courts.'}</p></div>{!internationalPlace && <span className="rain-live"><i/> NOAA radar</span>}</div>
        {alertsForDisplay.slice(0, 2).map(alert => <div className={`heat-alert heat-alert-${weatherAlertTone(alert)}`} role="status" key={`rain-${alert.id}`}><span className="heat-alert-mark" aria-hidden="true"><WeatherAlertIcon alert={alert} size={17}/>{!WeatherAlertIcon({ alert }) && '!'}</span><div className="heat-alert-copy"><strong>{alert.event} in this area</strong><span>{alert.headline}</span><small>Check the alert before choosing a court or play time.</small></div>{alert.url && <a href={alert.url} target="_blank" rel="noreferrer">NWS details<ExternalLink size={13}/></a>}</div>)}
        {showWinterForecastAlert && <p className={`winter-forecast-alert winter-risk-${showWinterForecastAlert}`} role="status"><strong>{showWinterForecastAlert === 'ice' ? <ThermometerSnowflake size={16} aria-hidden="true"/> : <Snowflake size={16} aria-hidden="true"/>}{winterBannerTitle}</strong><span>{winterBannerMessage}</span></p>}
        {(rainLoading || (internationalPlace && weatherLoading)) && <p className="rain-status" role="status">{internationalPlace ? 'Checking the area rain forecast…' : 'Checking recent rainfall near public courts…'}</p>}
        {rainError && <p className="rain-status" role="status">{rainError}</p>}
        {!rainLoading && !rainError && areaRainAlert && <p className="area-rain-alert" role="status"><strong><CloudRain size={16} aria-hidden="true"/>Recent rain nearby</strong><span>Radar shows recent rain near many courts. The courts below are ranked by their own radar estimates, which may not include showers that just started. Check conditions before you go.</span></p>}
        {!rainLoading && !rainError && recommendedCourts.length > 0 && <div className="dry-court-grid">{recommendedCourts.map((court, index) => { const result = rainById.get(court.id)!; return <DryCourtCard key={court.id} court={court} rain={result} rank={index + 1} distance={distanceMiles(court, place)} onSelect={() => { selectCourt(court); document.getElementById('explore')?.scrollIntoView({ behavior: 'smooth' }); }} onDirections={() => directions(court)} winterCaution={currentWinterCaution} heatCaution={courtHeatCaution} caution={courtWinterLabel || courtHeatCaution?.label} nearbyRain={areaRainAlert && result.score > 80}/>; })}</div>}
        {!internationalPlace && !rainLoading && !rainError && recommendedCourts.length > 0 && recommendedCourts.length < 3 && <p className="rain-status" role="status">Showing {recommendedCourts.length} court{recommendedCourts.length === 1 ? '' : 's'} with complete, consistent radar readings; fewer than three qualified in this area.</p>}
        {!rainLoading && !(internationalPlace && weatherLoading) && !rainError && !recommendedCourts.length && <p className="rain-status">{internationalPlace && courts.length ? 'A complete forecast for the next 6 hours is unavailable. Check the weather planner and court surface.' : rainCandidates.length ? 'No courts have complete, consistent radar readings to rank right now.' : 'No courts were found nearby.'}</p>}
        <p className="rain-caveat">{internationalPlace ? 'Forecast score is 100 minus the average hourly rain chance over the next 6 hours. It is shared across nearby courts, not a probability that a court is dry. Forecasts cannot measure recent rainfall, puddles, shade, drainage, or drying time after rain. Check the surface before playing. Confirm local access and lighting.' : <>The estimate uses hourly radar precipitation sampled at about 1 km. It may miss rain that started after the most recent update. High radar quality means the one-, three-, and six-hour readings are complete and consistent, not that conditions are playable. Radar cannot confirm precipitation type, shade, drainage, or the court’s current surface. Forecast snow and ice cautions appear separately on courts and in the weather planner; they are not part of the per-court radar score. Courts marked private, membership-only, fee-based, or as clubs are left out. OpenStreetMap details may be incomplete, so confirm access, address, and lighting locally.</>}</p>
      </section>
      <section id="conditions" className="weather-section"><div className="weather-title"><div><div className="section-kicker">{internationalPlace ? 'LOCAL WEATHER' : '7-DAY WEATHER'}</div><h2>Plan around the forecast.</h2><p>{place.label} · {internationalPlace ? 'available hourly forecast' : 'forecast for the next 7 days'}</p>{sunset && !weatherError && !weatherLoading && <p className="sunset-note"><Sun size={13}/> Estimated sunset {formatLocalTime(sunset, timeZone)}</p>}</div><div className="weather-icon"><CloudSun size={26}/></div></div>
        {!weatherLoading && <WeatherOverview periods={winterForecast} days={bestWindows} place={place.label} timeZone={timeZone} now={now}/>}
        <p className="forecast-rain-note">Rain percentages are forecast chances for each time window, not a live rain reading. <a href="#rain-planner-title">{internationalPlace ? 'Check the area forecast estimate' : 'Check recent radar estimates'}</a> for nearby courts.</p>
        {alertsForDisplay.slice(0, 2).map(alert => { const tone = weatherAlertTone(alert); const start = formatAlertDateTime(alert.effective, timeZone); const end = formatAlertDateTime(alert.ends, timeZone); return <div className={`heat-alert heat-alert-${tone}`} role="alert" key={alert.id}><span className="heat-alert-mark" aria-hidden="true"><WeatherAlertIcon alert={alert} size={17}/>{!WeatherAlertIcon({ alert }) && '!'}</span><div className="heat-alert-copy"><strong>{alert.event}</strong><span>{alert.headline}</span>{alert.area && <small>{alert.area}</small>}{(start || end) && <small>{start ? `Valid from ${start}` : 'Active now'}{end ? ` · Until ${end}` : ''}</small>}</div>{alert.url && <a href={alert.url} target="_blank" rel="noreferrer">NWS details<ExternalLink size={13}/></a>}</div>; })}
        {showWinterForecastAlert && <p className={`winter-forecast-alert winter-risk-${showWinterForecastAlert}`} role="status"><strong>{showWinterForecastAlert === 'ice' ? <ThermometerSnowflake size={16} aria-hidden="true"/> : <Snowflake size={16} aria-hidden="true"/>}{winterBannerTitle}</strong><span>{winterBannerMessage}</span></p>}
        {weatherAlertStatus === 'unavailable' && <p className="heat-alert-unavailable" role="status">Weather alert information could not be checked right now.</p>}
        {weatherError && <p className="weather-error" role="status">{weatherError}</p>}
        {!weatherLoading && bestWindows.length > 0 && <div className="forecast-windows-heading"><strong>DAYLIGHT FORECAST WINDOWS</strong><span>Detailed hourly conditions</span></div>}
        {weatherLoading ? <div className="weather-grid">{[0,1,2,3].map(n => <div className="weather-card skeleton-weather" key={n}/>)}</div> : bestWindows.length ? <div className="weather-grid weekly-grid">{bestWindows.map((day, i) => <article className={`weather-card ${i === bestWindowDay ? 'best-window' : ''}`} key={day.date}><div className="weather-time"><span>{new Date(`${day.date}T12:00:00Z`).toLocaleDateString('en-US', { timeZone: 'UTC', weekday: 'short', month: 'short', day: 'numeric' })}</span>{i === bestWindowDay && <span className="best-window-tag">BEST DAY</span>}</div>{day.overnightPrecipitation && <p className={`overnight-weather-warning overnight-weather-${day.overnightPrecipitation.type}`}>{day.overnightPrecipitation.type === "ice" ? <ThermometerSnowflake size={15} aria-hidden="true"/> : day.overnightPrecipitation.type === "snow" ? <Snowflake size={15} aria-hidden="true"/> : <CloudRain size={15} aria-hidden="true"/>}<span><strong>{day.overnightPrecipitation.type === "ice" ? "Ice possible overnight" : day.overnightPrecipitation.type === "snow" ? "Snow possible overnight" : "Rain possible overnight"}{day.overnightPrecipitation.chance > 0 ? ` · up to ${day.overnightPrecipitation.chance}% chance` : ""}</strong><br/>{day.overnightPrecipitation.type === "ice" ? "Courts may be icy in the morning. Check the surface before you go." : day.overnightPrecipitation.type === "snow" ? "Courts may still be snow covered. Check the surface before you go." : internationalPlace ? "Courts may still be wet after rain. Check the surface before you go." : "Courts may still be wet. Check the court's recent radar score and surface before you go."}</span></p>}<div className="window-list">{day.windows.map(window => <div className="window-item" key={window.time}><div className="window-details"><strong>{formatLocalTimeRange(window.time, window.endTime, timeZone)}</strong><span>{window.short}</span><small>{Math.round(window.temp)}°F · {window.wind} mph wind · {window.precip}% chance of rain</small>{window.winterRisk && <small className={`winter-weather-note winter-risk-${window.winterRisk}`}>{window.winterRisk === 'ice' ? <ThermometerSnowflake size={13} aria-hidden="true"/> : <Snowflake size={13} aria-hidden="true"/>}{window.winterCaution?.lingering ? `${window.winterRisk === 'ice' ? 'Ice' : 'Snow'} may linger · check conditions` : window.winterRisk === 'ice' ? 'Ice risk · likely poor playing conditions' : 'Snow in forecast · likely poor playing conditions'}</small>}{heatIndexLabel(window) && <small className={`heat-index-note ${window.heatIndex! >= 103 ? 'heat-index-high' : 'heat-index-caution'}`}><ThermometerSun size={13} aria-hidden="true"/>{heatIndexLabel(window)}</small>}<WindowWeatherLabels forecast={window}/><WindowScoreFactors forecast={window}/></div><span className="window-score">{window.score}<small>score</small></span></div>)}</div></article>)}</div> : <p className="weather-error">Daytime hourly forecast is unavailable.</p>}
        <div className="score-explainer"><span className="score-mark"><Clock3 size={17}/></span><div className="score-explainer-content"><p><strong>Play score</strong> compares daylight forecast conditions—temperature, wind, and rain—to help you pick a time to play.</p><details><summary>How scoring works</summary><p>Scores use the forecast from estimated sunrise to sunset. Temperatures from 60°F to 78°F have no penalty; colder temperatures lower the score progressively. {selectedSport()==='tennis'?'Light wind up to 8 mph has no wind penalty.':'Pickleball wind penalties begin above 5 mph and increase more strongly than tennis.'} A low chance of rain has a small effect, while a high chance lowers the score more. When humidity is available, hot-weather scoring uses estimated heat index; heat index above {HEAT_INDEX_DISPLAY_THRESHOLD_F}°F lowers the score. The two strongest meaningful score factors appear beneath each forecast, and adjacent hours are grouped into two-hour blocks when possible. Area heat caution also appears beside courts, {internationalPlace ? 'while the area rain estimate remains forecast guidance.' : 'while the per-court radar score remains a precipitation estimate.'} Heat index assumes shade; direct sun on a court may feel hotter. Snow or ice forecast during either hour caps the window score at 20/100. The caution can carry into later hours, up to 24 hours for snow or 36 hours for ice, and clear sooner after six consecutive warm, relatively dry forecast hours. It is based on the area forecast, not a court observation. {internationalPlace ? 'The area rain estimate does not confirm actual court conditions or drying time after rain.' : 'NWS alerts appear separately. Nearby-court radar scores compare recent rainfall and do not include forecast snow or ice; neither score confirms actual court conditions.'}</p></details></div><span className="weather-source">{weatherSource === 'NWS' ? 'U.S. National Weather Service' : weatherSource === 'WeatherAPI' ? <a href="https://www.weatherapi.com/" target="_blank" rel="noreferrer">WeatherAPI forecast data</a> : weatherSource === 'Open-Meteo' ? <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo forecast data</a> : <><a href="https://www.met.no/en" target="_blank" rel="noreferrer">MET Norway</a> forecast data · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a></>}</span></div>
      </section>
      <section className="guide-links" aria-label="Explore OpenCourts guides"><span className="section-kicker">MORE WAYS TO PLAN</span><div><a href="/best-time-to-play-tennis"><CloudSun size={18} aria-hidden="true"/>Best time to play<ArrowUpRight size={15} aria-hidden="true"/></a><a href="/tennis-courts-after-rain"><CloudRain size={18} aria-hidden="true"/>Courts after rain<ArrowUpRight size={15} aria-hidden="true"/></a><a href="/public-tennis-courts-los-angeles"><MapPin size={18} aria-hidden="true"/>Los Angeles courts<ArrowUpRight size={15} aria-hidden="true"/></a><a href="/public-tennis-courts-atlanta"><MapPin size={18} aria-hidden="true"/>Atlanta courts<ArrowUpRight size={15} aria-hidden="true"/></a><a href="/public-tennis-courts-dallas"><MapPin size={18} aria-hidden="true"/>Dallas courts<ArrowUpRight size={15} aria-hidden="true"/></a><a href="/public-tennis-courts-miami"><MapPin size={18} aria-hidden="true"/>Miami courts<ArrowUpRight size={15} aria-hidden="true"/></a><a href="/public-tennis-courts-fairfax-va"><MapPin size={18} aria-hidden="true"/>Fairfax courts<ArrowUpRight size={15} aria-hidden="true"/></a></div></section>
      <section className="about-strip" id="about">
        <div><span className="section-kicker">ABOUT OPENCOURTS</span><h2>A local guide to {sportName().toLowerCase()}.</h2></div>
        <div>
          <p>Court locations and amenities come from OpenStreetMap. Access and opening hours can change; check with the venue before visiting.</p>
          <div className="about-guide-links">
            <a href="/pickleball"><MapPin size={18} aria-hidden="true"/>Explore pickleball courts and games<ArrowUpRight size={15} aria-hidden="true"/></a>
            <a href="https://www.openstreetmap.org/" target="_blank" rel="noreferrer"><MapIcon size={18} aria-hidden="true"/>Explore the source<ExternalLink size={15} aria-hidden="true"/></a>
          </div>
        </div>
      </section>
      <section className="support-strip" id="support" aria-labelledby="support-title"><div className="support-copy"><span className="section-kicker">SUPPORT THE PROJECT</span><h2 id="support-title">Help keep OpenCourts available.</h2><p>OpenCourts is free to use. If it has helped you find a court or plan around the weather, you can help pay for hosting and data costs. Contributions are optional and are not tax-deductible.</p></div><a className="support-qr" href="https://buymeacoffee.com/OpenCourts" target="_blank" rel="noreferrer" aria-label="Scan the QR code to support OpenCourts on Buy Me a Coffee"><img src="/qr-code.png" alt="QR code for OpenCourts on Buy Me a Coffee"/><span>Scan to support</span></a><a className="support-button" href="https://buymeacoffee.com/OpenCourts" target="_blank" rel="noreferrer">Support OpenCourts<ExternalLink size={15}/></a></section>
      <section className="court-app-download" id="get-the-app" aria-labelledby="app-download-title">
        <h2 id="app-download-title">Get the app</h2>
        <FooterStoreBadges />
      </section>
    </main>
    <InstallPrompt courtOpen={Boolean(selected)} busy={Boolean(selected) || loading || placeLookupLoading || suggestionsOpen || filtersOpen || menuOpen}/>
    <ReviewPrompt courtId={selected?.id} busy={Boolean(selected) || loading || placeLookupLoading || suggestionsOpen || filtersOpen || menuOpen}/>
    <footer className="court-finder-footer"><SiteBrand footer href="#top"/><span>Find courts, Find players. Play more.</span><nav className="court-finder-footer-links" aria-label="Footer"><a href="/support">Support</a><a href="/about">About</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="/play-together-help">Help &amp; safety</a><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">Data &amp; attribution</a><a href="/contact">Contact</a></nav><FooterStoreBadges/><span className="copyright">© 2026 OpenCourts</span></footer>
  </div>;
}
export default App;
