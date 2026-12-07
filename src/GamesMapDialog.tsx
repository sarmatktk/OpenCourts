import {useEffect, useMemo, useRef, useState} from 'react';
import {Expand, X} from 'lucide-react';
import type {Map as LibreMap} from 'maplibre-gl';
import mapWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import {gameApi, gameDate} from './game-api';
import {groupMapGames, loadMapGames, markerLabel, participationStatus, shouldLoadMapParticipation, type MapGame, type MapLocation, type MapSource, type Participation} from './games-map-data';

function MapGameRow({game, viewerId, source}: {game: MapGame; viewerId: string | null; source: MapSource}) {
  const [state, setState] = useState<Participation>();
  useEffect(() => {
    const controller = new AbortController();
    if (viewerId && shouldLoadMapParticipation(source)) void gameApi<Participation>(`games/${encodeURIComponent(game.id)}/participation`, {signal: controller.signal}).then(result => {if (!controller.signal.aborted) setState(result);}).catch(() => {});
    return () => controller.abort();
  }, [game.id, viewerId, source]);
  const status = source === 'mine' ? game.mapStatus : participationStatus(game, state);
  return <a className="pt-games-map-game" href={`/play-together/game?id=${encodeURIComponent(game.id)}`}>
    {status && <span className={`pt-feed-status pt-feed-status-${status.kind}`}>{status.label}</span>}
    <strong>{game.title}</strong><span>{gameDate(game)}</span><span>{game.playerCount}/{game.capacity} places · {game.format === 'singles' ? 'Singles' : 'Doubles'}</span>
  </a>;
}

function fit(map: LibreMap, locations: MapLocation[]) {
  if (!locations.length) return;
  const lats = locations.map(location => location.lat), lons = locations.map(location => location.lon);
  const south = Math.min(...lats), north = Math.max(...lats), west = Math.min(...lons), east = Math.max(...lons);
  map.fitBounds([[west, south], [east, north]], {padding: 65, maxZoom: 12, duration: 0});
}

export default function GamesMapDialog({source, query, label, onClose}: {source: MapSource; query: string; label: string; onClose: () => void}) {
  const dialog = useRef<HTMLDialogElement>(null), container = useRef<HTMLDivElement>(null), map = useRef<LibreMap>();
  const [games, setGames] = useState<MapGame[]>([]), [viewerId, setViewerId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true), [error, setError] = useState(''), [mapError, setMapError] = useState('');
  const [retry, setRetry] = useState(0), [selected, setSelected] = useState<string | null>(null), [ready, setReady] = useState(false);
  const {locations, unmapped} = useMemo(() => groupMapGames(games), [games]);
  const location = locations.find(item => item.id === selected);
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { element?.close(); document.body.style.overflow = overflow; };
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setError(''); setGames([]); setSelected(null);
    void loadMapGames(source, query, controller.signal).then(result => {
      if (!controller.signal.aborted) {setGames(result.games); setViewerId(result.viewerId);}
    }).catch(reason => {if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : 'Could not load games.');})
      .finally(() => {if (!controller.signal.aborted) setLoading(false);});
    return () => controller.abort();
  }, [source, query, retry]);
  useEffect(() => {
    let disposed = false;
    let instance: LibreMap | undefined;
    void import('maplibre-gl').then(ml => {
      if (disposed || !container.current) return;
      ml.setWorkerUrl(mapWorkerUrl);
      instance = new ml.Map({container: container.current, center: [-98, 39], zoom: 3, attributionControl: false,
        style: {version: 8, sources: {osm: {type: 'raster', tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'], tileSize: 256, attribution: '© OpenStreetMap contributors'}}, layers: [{id: 'osm', type: 'raster', source: 'osm', minzoom: 0, maxzoom: 19}]}});
      map.current = instance;
      instance.addControl(new ml.NavigationControl(), 'top-right');
      instance.addControl(new ml.AttributionControl({compact: true}), 'bottom-left');
      instance.on('error', () => {if (!disposed) setMapError('Map tiles are unavailable. Use the court list below.');});
      setReady(true);
    }).catch(() => {if (!disposed) setMapError('The map could not open. Use the court list below.');});
    return () => {disposed = true; instance?.remove(); map.current = undefined;};
  }, []);
  useEffect(() => {
    if (!ready || !map.current) return;
    const instance = map.current;
    let disposed = false;
    const markers: {remove: () => void}[] = [];
    void import('maplibre-gl').then(ml => {
      if (disposed) return;
      for (const location of locations) {
        const button = document.createElement('button');
        button.className = 'pt-games-map-marker';
        button.type = 'button';
        // Static icon markup only; game and court text is assigned with textContent.
        const sports = (['tennis','pickleball'] as const).filter(sport => location.games.some(game => (game.sport ?? 'tennis') === sport));
        const icon = document.createElement('span');
        // Render only our static sport artwork; no user-provided markup.
        icon.innerHTML = sports.map(sport => `<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${sport === 'tennis' ? '<g transform="rotate(35 12 12)"><ellipse cx="12" cy="8" rx="5.5" ry="7"/><path d="M10 14.5v7h4v-7M9 3v10M12 1v14M15 3v10M7 6h10M7 10h10"/></g>' : '<g transform="rotate(-28 10 11)"><rect x="4" y="2" width="12" height="13" rx="4"/><path d="M8.5 15v6h3v-6"/></g><circle cx="19" cy="17" r="3"/><path d="M18 16h.1M20 17h.1M18.5 18h.1"/>'}</svg>`).join('');
        const label = document.createElement('span');
        label.textContent = markerLabel(location.games);
        button.append(icon, label);
        button.setAttribute('aria-label', `${location.name}, ${sports.join(" and ")}, ${markerLabel(location.games)}. View games.`);
        button.addEventListener('click', () => setSelected(location.id));
        markers.push(new ml.Marker({element: button, anchor: 'bottom'}).setLngLat([location.lon, location.lat]).addTo(instance));
      }
      fit(instance, locations);
    });
    return () => {disposed = true; markers.forEach(marker => marker.remove());};
  }, [locations, ready]);
  useEffect(() => {
    if (!container.current) return;
    const observer = new ResizeObserver(() => map.current?.resize());
    observer.observe(container.current);
    return () => observer.disconnect();
  }, []);
  return <dialog ref={dialog} className="pt-games-map-dialog" aria-labelledby="games-map-title" onCancel={onClose}>
    <header><button aria-label="Show all games" disabled={!locations.length || !ready} onClick={() => {setSelected(null); if (map.current) fit(map.current, locations);}}><Expand size={22}/></button><h2 id="games-map-title">Games map</h2><button aria-label="Close games map" autoFocus onClick={onClose}><X size={24}/></button></header>
    <div className="pt-games-map-summary"><strong>{label}</strong><span role="status">{loading ? 'Loading all matching games…' : error ? '' : `${games.length} ${games.length === 1 ? 'game' : 'games'} · Tap a marker to view games`}</span>{unmapped > 0 && <small>{unmapped} games have no valid map location.</small>}</div>
    {error && <div className="pt-games-map-notice" role="alert">{error}<button className="pt-secondary" onClick={() => setRetry(value => value + 1)}>Try again</button></div>}
    {!loading && !error && !locations.length && <p className="pt-games-map-notice">No games to show. Try another {source === 'mine' ? 'My Games tab' : source === 'feed' ? 'Feed filter' : 'location or search filter'}.</p>}
    {mapError && <p className="pt-games-map-notice" role="status">{mapError}</p>}
    <div ref={container} className="pt-games-map-canvas" aria-label="Game locations"/>
    {!!locations.length && <div className="pt-games-map-courts"><label>Court<select value={selected ?? ''} onChange={event => setSelected(event.target.value || null)}><option value="">Choose a court</option>{locations.map(location => <option key={location.id} value={location.id}>{location.name} · {markerLabel(location.games)}</option>)}</select></label></div>}
    {location && <section className="pt-games-map-details" aria-label={`Games at ${location.name}`}><div className="pt-games-map-details-title"><h3>{location.name}</h3><button aria-label="Close court details" onClick={() => setSelected(null)}><X size={20}/></button></div>{location.games.map(game => <MapGameRow key={game.id} game={game} viewerId={viewerId} source={source}/>)}</section>}
  </dialog>;
}
