import {sportArtwork} from './sport-artwork';
import {useEffect, useRef, useState} from 'react';
import {Check, ChevronDown} from 'lucide-react';
import {selectedSport, rememberSport, type Sport} from './sport';
export function SportMark({sport}:{sport:Sport}) {
  return <span className={`sport-mark sport-mark-${sport}`} aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" strokeLinecap="round" strokeLinejoin="round" dangerouslySetInnerHTML={{__html:sportArtwork(sport)}}/></span>;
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
