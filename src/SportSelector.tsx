import {useEffect, useRef, useState} from 'react';
import {Check, ChevronDown} from 'lucide-react';
import {selectedSport, rememberSport, type Sport} from './sport';
export function SportMark({sport}:{sport:Sport}) {
  return <span className={`sport-mark sport-mark-${sport}`} aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" strokeLinecap="round" strokeLinejoin="round">{sport==='tennis'?<><circle cx="12" cy="12" r="8"/><path d="M6 6c7 0 5 12 12 12"/><path d="M18 6c-7 0-5 12-12 12"/></>:<g strokeWidth="1.65"><g transform="rotate(-28 10 11)"><path d="M7.5 2.5h5A3.5 3.5 0 0 1 16 6v4.5a4.5 4.5 0 0 1-4.5 4.5h-3A4.5 4.5 0 0 1 4 10.5V6a3.5 3.5 0 0 1 3.5-3.5Z"/><path d="M8.5 15v5a1.5 1.5 0 0 0 3 0v-5M8.5 18h3"/></g><circle cx="19" cy="16.5" r="3"/><g fill="currentColor" stroke="none"><circle cx="18.4" cy="15.5" r=".4"/><circle cx="20" cy="16.3" r=".4"/><circle cx="18.6" cy="17.6" r=".4"/></g></g>}</svg></span>;
}
export default function SportSelector() {
  const [sport,setSport]=useState(selectedSport);
  const [open,setOpen]=useState(false);
  const root=useRef<HTMLDivElement>(null);
  const trigger=useRef<HTMLButtonElement>(null);
  useEffect(()=>{const update=()=>setSport(selectedSport());window.addEventListener('opencourts-sport-resolved',update);return()=>window.removeEventListener('opencourts-sport-resolved',update);},[]);
  useEffect(()=>{
    if(!open)return;
    const dismiss=(event:PointerEvent)=>{if(!root.current?.contains(event.target as Node))setOpen(false);};
    document.addEventListener('pointerdown',dismiss);
    root.current?.querySelector<HTMLButtonElement>('[aria-checked="true"]')?.focus();
    return()=>document.removeEventListener('pointerdown',dismiss);
  },[open]);
  function choose(next:Sport) {
    setOpen(false);
    if(next===sport){trigger.current?.focus();return;}
    rememberSport(next);
    // Full navigation discards requests, cursors, proofs and unsaved creation drafts.
    if(/\/(game|group|manage-series|game-invitation|invitation)$/.test(location.pathname))location.assign('/play-together#search');
    else location.reload();
  }
  return <div className="sport-selector-wrap" ref={root} onBlur={()=>{
    // Safari can report a null relatedTarget when tapping a menu option. Defer
    // dismissal until the click has run; outside pointer presses dismiss above.
    requestAnimationFrame(()=>{if(!root.current?.contains(document.activeElement))setOpen(false);});
  }} onKeyDown={event=>{
    if(event.key==='Escape'){setOpen(false);trigger.current?.focus();event.preventDefault();}
    if(open&&['ArrowDown','ArrowUp','Home','End'].includes(event.key)){
      const items=Array.from(root.current?.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]')??[]);
      const current=items.indexOf(document.activeElement as HTMLButtonElement);
      const index=event.key==='Home'?0:event.key==='End'?items.length-1:(current+(event.key==='ArrowUp'?-1:1)+items.length)%items.length;
      items[index]?.focus();event.preventDefault();
    }
  }}>
    <button ref={trigger} type="button" className="sport-selector" aria-label={`Sport: ${sport==='tennis'?'Tennis':'Pickleball'}`} aria-haspopup="menu" aria-expanded={open} onClick={()=>setOpen(!open)} onKeyDown={event=>{if(event.key==='ArrowDown'||event.key==='ArrowUp'){setOpen(true);event.preventDefault();}}}>
      <SportMark sport={sport}/><span className="sport-selector-name">{sport==='tennis'?'Tennis':'Pickleball'}</span><ChevronDown size={13} className="sport-selector-chevron" aria-hidden="true"/>
    </button>
    {open&&<div className="sport-choice-menu" role="menu" aria-label="Choose sport">
      <span className="sport-choice-caption">PLAY YOUR WAY</span>
      {(['tennis','pickleball'] as const).map(option=><button key={option} type="button" role="menuitemradio" aria-checked={sport===option} onPointerDown={event=>event.preventDefault()} onClick={()=>choose(option)}>
        <SportMark sport={option}/><span>{option==='tennis'?'Tennis':'Pickleball'}</span>{sport===option&&<Check size={16} aria-hidden="true"/>}
      </button>)}
    </div>}
  </div>;
}
