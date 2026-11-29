import {lazy, Suspense, useEffect, useRef, useState} from 'react';
import {MapIcon} from 'lucide-react';
import type {MapSource} from './games-map-data';
import './games-map.css';

const GamesMapDialog = lazy(() => import('./GamesMapDialog'));
export default function MobileGamesMap({source, query, label, disabled = false}: {source: MapSource; query: string; label: string; disabled?: boolean}) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);
  useEffect(() => {
    if (!open && wasOpen.current) button.current?.focus();
    wasOpen.current = open;
  }, [open]);
  useEffect(() => {
    const close = () => setOpen(false);
    const hidden = () => { if (document.hidden) close(); };
    const wide = window.matchMedia('(min-width: 701px)');
    const resize = () => { if (wide.matches) close(); };
    document.addEventListener('visibilitychange', hidden);
    window.addEventListener('pagehide', close);
    wide.addEventListener('change', resize);
    return () => { document.removeEventListener('visibilitychange', hidden); window.removeEventListener('pagehide', close); wide.removeEventListener('change', resize); };
  }, []);
  const close = () => setOpen(false);
  return <><button ref={button} className="pt-games-map-launch" aria-label="Show games on map" aria-haspopup="dialog" disabled={disabled} onClick={() => setOpen(true)}><MapIcon size={24}/></button>{open && <Suspense fallback={<div className="pt-games-map-loading" role="status">Opening map… <button onClick={close}>Cancel</button></div>}><GamesMapDialog key={`${source}:${query}`} source={source} query={query} label={label} onClose={close}/></Suspense>}</>;
}
