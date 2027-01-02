import SportChoices from './SportChoices';
import {selectedSport, sportName, type Sport} from './sport';
import {exceedsLegacyScheduleWindow,scheduleLimitMessage,focusScheduleField} from './schedule-limit';
import WeeklyScheduleReview, {type SchedulePreview, type ScheduleReview} from './WeeklyScheduleReview';
import SignInLink from './SignInLink';
import SiteDateField from './SiteDateField';
import SiteSelect from './SiteSelect';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Crosshair, LoaderCircle, MapPin } from 'lucide-react';
import { findPlace, getPlaceSuggestions } from './services';
import { gameApi, type Game, type GameAccount, type GameCourt } from './game-api';
import type { Place, PlaceSuggestion } from './types';
import PlayTogetherShell from './PlayTogetherShell';

export default function CreateGame(){
 const [weeklyEnabled,setWeeklyEnabled]=useState(false),[repeating,setRepeating]=useState(false),[weeks,setWeeks]=useState('4'),[weekdays,setWeekdays]=useState<number[]>([]),[review,setReview]=useState<ScheduleReview|null>(null);
 const [weeksError,setWeeksError]=useState(false);
 const reviewButton=useRef<HTMLButtonElement>(null);
 const locationGeneration=useRef(0);
 const submitLock=useRef(false),weekdayInitialized=useRef(false);
 const groupId=new URLSearchParams(location.search).get('groupId');
 const [sport,setSport]=useState<Sport>(selectedSport);
 const [groupResolved,setGroupResolved]=useState(!groupId);
 useEffect(()=>{if(!groupId)return;const controller=new AbortController();void gameApi<{group:{sport?:Sport}}>('groups/'+encodeURIComponent(groupId),{signal:controller.signal}).then(data=>{if(!controller.signal.aborted){setSport(data.group.sport??'tennis');setGroupResolved(true);}}).catch(error=>{if(!controller.signal.aborted)setAccountError(error.message);});return()=>controller.abort();},[groupId]);
  const [account,setAccount]=useState<(GameAccount&{supportedSports?:string[]})|null>(null),[accountLoading,setAccountLoading]=useState(true),[accountError,setAccountError]=useState('');
  const [query,setQuery]=useState(''),[courts,setCourts]=useState<GameCourt[]>([]),[court,setCourt]=useState<GameCourt|null>(null),[finding,setFinding]=useState(false),[locating,setLocating]=useState(false),[searched,setSearched]=useState(false),[courtError,setCourtError]=useState('');
  const [manual,setManual]=useState(false),[manualName,setManualName]=useState(''),[manualAddress,setManualAddress]=useState(''),[manualPlace,setManualPlace]=useState<Place|null>(null),[manualBusy,setManualBusy]=useState(false),[manualError,setManualError]=useState('');
  const [title,setTitle]=useState(''),[start,setStart]=useState(''),[zone,setZone]=useState(()=>Intl.DateTimeFormat().resolvedOptions().timeZone),[duration,setDuration]=useState('60'),[format,setFormat]=useState('doubles'),[skill,setSkill]=useState('any'),[notes,setNotes]=useState(''),[ack,setAck]=useState(false),[confirm,setConfirm]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');
  function initializeWeekday(value:string){if(!weekdayInitialized.current&&value){const day=new Date(value.slice(0,10)+'T12:00:00Z').getUTCDay();if(Number.isFinite(day)){setWeekdays([day===0?7:day]);weekdayInitialized.current=true;}}}
  const [repeatWeeks,setRepeatWeeks]=useState('1');
  const [courtCount,setCourtCount]=useState('1'),[capacity,setCapacity]=useState('4');
  function eventSize(nextFormat:string,nextCourts:string){setFormat(nextFormat);setCourtCount(nextCourts);setCapacity(String(Number(nextCourts)*(nextFormat==='singles'?2:4)));}
  const [suggestions,setSuggestions]=useState<PlaceSuggestion[]>([]),[open,setOpen]=useState(false),[active,setActive]=useState(-1);
  useEffect(()=>{if(!open||query.trim().length<3){setSuggestions([]);return;}const c=new AbortController();const timer=setTimeout(()=>{getPlaceSuggestions(query.trim(),c.signal).then(items=>{if(!c.signal.aborted)setSuggestions(items);}).catch(()=>{if(!c.signal.aborted)setSuggestions([]);});},300);return()=>{clearTimeout(timer);c.abort();};},[query,open]);
  function choose(place:PlaceSuggestion){setQuery(place.label);setOpen(false);setSuggestions([]);void search(undefined,place);}
  const [joinPolicy]=useState('approval');const [visibility,setVisibility]=useState('public');
  const requestId=useRef(crypto.randomUUID()),courtController=useRef<AbortController|null>(null);
  useEffect(()=>{
    const c=new AbortController();gameApi<GameAccount>('auth/me',{signal:c.signal}).then(setAccount).catch(e=>{if(!c.signal.aborted)setAccountError(e.message);}).finally(()=>{if(!c.signal.aborted)setAccountLoading(false);});
    gameApi<{version:number;weekly:{enabled:boolean;scheduleVersions:number[];maxWeeks:number};preview:{enabled:boolean}}>('games/scheduling-capabilities',{signal:c.signal}).then(caps=>{if(!c.signal.aborted)setWeeklyEnabled(caps.version===1&&caps.weekly?.enabled===true&&caps.weekly.scheduleVersions?.includes(1)&&caps.weekly.maxWeeks===26&&caps.preview?.enabled===true);}).catch(()=>{});
    return()=>{c.abort();courtController.current?.abort();};
  },[]);
  function changeSport(next:Sport){
    if(next===sport||busy||groupId||(next==='pickleball'&&!account?.supportedSports?.includes('pickleball')))return;
    ++locationGeneration.current;setLocating(false);setManualBusy(false);courtController.current?.abort();requestId.current=crypto.randomUUID();setSport(next);
    setCourt(null);setCourts([]);setSearched(false);setFinding(false);setConfirm(false);setAck(false);setReview(null);setError('');setCourtError('');
    setManual(false);setManualPlace(null);setManualName('');setManualAddress('');setManualError('');setOpen(false);
  }
  async function search(e?:React.FormEvent,selectedPlace?:Place){
    e?.preventDefault();setOpen(false);if(!query.trim())return;courtController.current?.abort();const c=new AbortController();courtController.current=c;
    setFinding(true);setCourtError('');setSearched(false);setCourt(null);setConfirm(false);setCourts([]);
    try{const place=selectedPlace??await findPlace(query.trim(),c.signal);if(c.signal.aborted)return;const params=new URLSearchParams({lat:String(place.lat),lon:String(place.lon),sport});if(place.countryCode)params.set('country',place.countryCode);const data=await gameApi<{courts:GameCourt[]}>(`games/courts?${params}`,{signal:c.signal});if(!c.signal.aborted){setCourts(data.courts);setSearched(true);}}
    catch(e){if(!c.signal.aborted)setCourtError((e as Error).message);}
    finally{if(!c.signal.aborted)setFinding(false);}
  }
  function locate(){
    if(locating||finding)return;
    if(!navigator.geolocation){setCourtError('Location sharing is not supported by this browser. Search by address, city or ZIP code instead.');return;}
    setLocating(true);setCourtError('');setOpen(false);
    const generation=locationGeneration.current;
    navigator.geolocation.getCurrentPosition(position=>{
      if(generation!==locationGeneration.current)return;
      setLocating(false);setQuery('Your location');
      void search(undefined,{label:'Your location',lat:position.coords.latitude,lon:position.coords.longitude});
    },error=>{
      if(generation!==locationGeneration.current)return;
      setLocating(false);
      setCourtError(error.code===1?'Location access is disabled or blocked. Enable location for this site, or search by address, city or ZIP code.':error.code===3?'Finding your location timed out. Try again or search by address, city or ZIP code.':'Your device location is unavailable. Turn on location services or search by address, city or ZIP code.');
    },{enableHighAccuracy:true,timeout:10000,maximumAge:60000});
  }
  async function locateManual(e:React.FormEvent){
    e.preventDefault();setManualBusy(true);setManualError('');setManualPlace(null);setConfirm(false);
    const generation=locationGeneration.current;
    try{const place=await findPlace(manualAddress.trim());if(generation===locationGeneration.current)setManualPlace(place);}catch{if(generation===locationGeneration.current)setManualError('Could not locate this address. Try the full street address, city and ZIP code.');}finally{if(generation===locationGeneration.current)setManualBusy(false);}
  }
  const locationReady=manual?Boolean(manualPlace&&manualName.trim()&&manualAddress.trim()):Boolean(court);
  const usesSchedulePreview = repeating && weeklyEnabled;
  const legacyWindowMessage = 'Choose an earlier start date or fewer weeks so every game starts within 180 days.';
  const outsideLegacyWindow = !usesSchedulePreview && exceedsLegacyScheduleWindow(start, Number(repeatWeeks), zone);
  async function create(e:React.FormEvent){
    e.preventDefault();if(!groupResolved||!locationReady||!account||submitLock.current)return;
    if (!usesSchedulePreview && exceedsLegacyScheduleWindow(start, Number(repeatWeeks), zone)) {
      setError(legacyWindowMessage);
      return;
    }
    if(repeating&&weeklyEnabled&&(!weekdays.length||!Number.isInteger(Number(weeks))||Number(weeks)<1||Number(weeks)>26)){setError('Choose at least one weekday and 1–26 weeks.');setWeeksError(Boolean(weekdays.length));focusScheduleField(document.getElementById(!weekdays.length?'schedule-monday':'schedule-weeks'));return;}
    submitLock.current=true;setBusy(true);setError('');setWeeksError(false);
    try{const body={sport,...groupId?{groupId}:{joinPolicy,visibility},title,...(manual?{manualCourt:{name:manualName.trim(),address:manualAddress.trim(),lat:manualPlace!.lat,lon:manualPlace!.lon}}:{courtToken:court!.selectionToken}),startLocal:start,timeZone:zone,durationMinutes:Number(duration),format,repeatWeeks:weeklyEnabled?1:Number(repeatWeeks),courtCount:Number(courtCount),capacity:Number(capacity),skillPreference:skill,notes,requestId:requestId.current,acknowledgeNoReservation:ack,confirmAccess:confirm};
      if(repeating&&weeklyEnabled){
        const {repeatWeeks:_legacy,...draft}=body;
        const scheduled={...draft,schedule:{version:1,frequency:'weekly',weeks:Number(weeks),weekdays:[...weekdays].sort((a,b)=>a-b)}};
        const current=await gameApi<GameAccount>('auth/me');if(current.player?.id!==account.player?.id)throw new Error('Your account changed. Reload this page before reviewing.');
        const preview=await gameApi<SchedulePreview>('games/schedule-preview',{method:'POST',headers:{'X-CSRF-Token':current.csrfToken??''},body:JSON.stringify(scheduled)});
        setReview({body:scheduled,preview,actor:current.player!.id,courtName:manual?manualName+' — '+manualAddress:court!.name});window.scrollTo({top:0,behavior:'instant'});
      }else{const data=await gameApi<{game:Game}>('games',{method:'POST',headers:{'X-CSRF-Token':account.csrfToken??''},body:JSON.stringify(body)});location.assign(`/play-together/game?id=${encodeURIComponent(data.game.id)}&created=1`);}
    }catch(e){
      const limit=repeating&&weeklyEnabled?scheduleLimitMessage(e,start,weekdays):null;
      setError(limit??(e as Error).message);
      if(limit){setWeeksError(true);focusScheduleField(document.getElementById('schedule-weeks'));}
    }finally{setBusy(false);submitLock.current=false;}
  }

  const ready=groupResolved&&Boolean(account?.player?.displayName.trim());
  const timeZones=typeof Intl.supportedValuesOf==='function'?Intl.supportedValuesOf('timeZone'):['UTC','America/New_York','Europe/Paris'];
  if(review)return <PlayTogetherShell pageSport={groupId ? sport : undefined}><WeeklyScheduleReview review={review} onEdit={()=>{setReview(null);requestId.current=crypto.randomUUID();requestAnimationFrame(()=>reviewButton.current?.focus());}}/></PlayTogetherShell>;
  return <PlayTogetherShell pageSport={groupId ? sport : undefined}><div className="pt-heading"><h1>Create a game.</h1><p>{groupId?'For approved group members only.':'Bring players together. Playing is free.'}</p></div>
    {accountLoading?<div className="pt-panel pt-inline-status" role="status"><LoaderCircle className="search-spinner" size={20}/>Checking your account…</div>:!ready?<section className="pt-panel"><h2>{account?.player?'Complete your player profile':'Sign in to organize a game'}</h2><p>{accountError||'A player account and display name help others know who is organizing the game.'}</p>{account?.player?<a className="pt-primary" href="/account">Complete profile<ArrowRight size={16}/></a>:<SignInLink/>}<p className="pt-help">Once you’re signed in and your profile is saved, return here to create your game.</p></section>:<><fieldset disabled={busy} style={{border:0,padding:0,margin:0,minWidth:0}}>
      <section className="pt-panel">{groupId?<><h2>{sportName(sport)} game</h2><p className="pt-help">Sport is inherited from this group and cannot be changed.</p></>:<SportChoices value={sport} pickleballEnabled={account?.supportedSports?.includes('pickleball')} onChange={changeSport}/>}</section>
      <section className="pt-panel" aria-labelledby="choose-court"><h2 id="choose-court">1. Choose a court</h2><p>Find a public court or enter one manually.</p><form className="pt-game-search pt-create-game-search" onSubmit={search}>
          <div className="pt-location-search" onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(false); }}>
            <div className="searchbox pt-create-game-searchbox">
              <MapPin size={20} className="search-pin" aria-hidden="true" />
              <input id="game-place-search" value={query} onChange={e => { setQuery(e.target.value); setOpen(true); setActive(-1); }} onFocus={() => setOpen(true)} role="combobox" aria-label="Search by address, city or ZIP code" aria-autocomplete="list" aria-expanded={open && suggestions.length > 0} aria-controls="game-place-suggestions" aria-activedescendant={active >= 0 ? `game-place-${active}` : undefined} onKeyDown={e => { if (e.key === 'Escape') { setOpen(false); setActive(-1); } else if (open && suggestions.length && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); setActive(i => Math.max(0, Math.min(suggestions.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1)))); } else if (open && e.key === 'Enter' && active >= 0 && suggestions[active]) { e.preventDefault(); choose(suggestions[active]); } }} required type="search" placeholder="Address, city, or ZIP code" />
              <button type="button" className="search-locate" aria-label="Use my location" disabled={locating || finding} onClick={locate}><Crosshair size={18} aria-hidden="true" /></button>
              <button type="submit" className="search-submit" disabled={finding || locating}><span>{finding ? 'Finding courts…' : locating ? 'Finding location…' : 'Find courts'}</span>{(finding || locating) && <LoaderCircle size={16} className="search-spinner" aria-hidden="true" />}</button>
            </div>
            {open && suggestions.length > 0 && <span className="place-suggestions" id="game-place-suggestions" role="listbox" aria-label="Address suggestions">{suggestions.map((item, i) => <button type="button" role="option" aria-selected={active === i} id={`game-place-${i}`} className={`place-suggestion ${active === i ? 'active' : ''}`} key={`${item.lat}:${item.lon}:${item.label}`} onMouseDown={e => e.preventDefault()} onClick={() => choose(item)}><MapPin size={16} /><span><strong>{item.title}</strong><small>{item.detail}</small></span></button>)}</span>}
          </div>
        </form>
        {courtError&&<p className="pt-message pt-error" role="alert">{courtError}</p>}{finding&&<p className="pt-help" role="status">Finding existing OpenCourts locations…</p>}
        {!finding&&searched&&courts.length===0&&<p className="pt-help" role="status">No eligible courts found. Try a nearby area. Access data may be incomplete.</p>}
        {courts.length>0&&<fieldset className="pt-court-picker"><legend>Select a court</legend>{courts.map(item=><label key={item.id} className={court?.id===item.id?'selected':''}><input type="radio" name="court" checked={court?.id===item.id} onChange={()=>{setCourt(item);setConfirm(false);}}/><span><strong>{item.name}</strong><small>{item.distanceMiles} miles from search · {item.access==='public'?'Mapped public access':'Access needs confirmation'}</small><small>{item.lat.toFixed(4)}, {item.lon.toFixed(4)}</small></span><MapPin size={17}/></label>)}</fieldset>}
        <div className="pt-manual-court"><button type="button" className="pt-secondary" aria-expanded={manual} onClick={()=>{setManual(v=>!v);setConfirm(false);}}>{manual?'Use court search':'Enter a court manually'}</button>
        {manual&&<form className="pt-form" onSubmit={locateManual}><p className="pt-help">Enter a {sportName(sport).toLowerCase()} court or facility and its street address. This location is supplied by you and will not be added to the court catalog. Confirm access before inviting players.</p><label>Court or facility name<input required maxLength={80} value={manualName} onChange={e=>{setManualName(e.target.value);setConfirm(false);}} placeholder="Park or school name"/></label><label>Court address or location<input required disabled={manualBusy} maxLength={110} value={manualAddress} onChange={e=>{setManualAddress(e.target.value);setManualPlace(null);setConfirm(false);}} placeholder="Street address, city and ZIP code"/></label><button type="submit" className="pt-secondary" disabled={manualBusy}>{manualBusy?'Locating address...':'Locate court address'}<MapPin size={16}/></button>{manualError&&<p role="alert" className="pt-error pt-message">{manualError}</p>}{manualPlace&&<p role="status" className="pt-help">Map location: {manualPlace.label}. Check this matches your court before creating the game.</p>}</form>}</div>
      </section>
      <section className="pt-panel pt-create-details" aria-labelledby="game-plan"><h2 id="game-plan">2. Plan your game</h2><p>{manual&&manualPlace?`Court: ${manualName} - ${manualAddress}`:court?`Selected court: ${court.name}`:'Choose a court or enter its address above to finish your game.'}</p>
        <form className="pt-form" onSubmit={create}>{!groupId&&<label>Who can find this game?<SiteSelect value={visibility} onValueChange={value=>setVisibility(value)}><option value="public">Public</option><option value="unlisted">Unlisted</option></SiteSelect><span className="pt-help">Unlisted games stay out of public search.</span></label>}<label>Game title<input required maxLength={80} value={title} onChange={e=>setTitle(e.target.value)} placeholder="Saturday morning doubles"/></label><div className="pt-filter-grid pt-two-columns"><label>Start date and time<SiteDateField required withTime futureOnly timeZone={zone} value={start} onChange={value=>{setStart(value);if(repeating)initializeWeekday(value);}}/>{outsideLegacyWindow&&<span className="pt-help pt-error" role="alert">{legacyWindowMessage}</span>}</label><label>Time zone<SiteSelect required value={zone} onValueChange={value=>setZone(value)}>{Array.from(new Set([zone,...timeZones])).map(item=><option key={item} value={item}>{item.replaceAll("_"," ")}</option>)}</SiteSelect><span className="pt-help">Use the court’s time zone. {weeklyEnabled&&repeating?'Every repeated date must fit within the current 26-week window.':'Starts must be within 180 days.'}</span></label><label>Duration<SiteSelect value={duration} onValueChange={value=>setDuration(value)}>{[30,45,60,75,90,120,150,180,210,240].map(n=><option value={n} key={n}>{n} minutes</option>)}</SiteSelect></label><label>Format<SiteSelect value={format} onValueChange={value=>eventSize(value,courtCount)}><option value="singles">Singles — 2 per court</option><option value="doubles">Doubles — 4 per court</option></SiteSelect><span className="pt-help">Changing format or courts resets suggested capacity.</span></label><label>Courts planned<SiteSelect value={courtCount} onValueChange={value=>eventSize(format,value)}>{Array.from({length:16},(_,i)=><option key={i+1} value={i+1}>{i+1} {i===0?'court':'courts'}</option>)}</SiteSelect></label><label><span id="game-capacity-label">Player capacity</span><input aria-labelledby="game-capacity-label" aria-describedby="game-capacity-help" type="number" inputMode="numeric" required min={Number(courtCount)*(format==='singles'?2:4)} max={128} step={1} value={capacity} onChange={e=>setCapacity(e.target.value)}/><span id="game-capacity-help" className="pt-help">Includes you and approved guests; maximum 128.</span></label></div>{weeklyEnabled?<fieldset className="pt-recurring-controls"><legend>Schedule</legend><label><input type="radio" name="schedule-mode" checked={!repeating} onChange={()=>setRepeating(false)}/> One game</label><label><input type="radio" name="schedule-mode" checked={repeating} onChange={()=>{initializeWeekday(start);setRepeating(true);}}/> Repeat weekly</label>{repeating&&<><fieldset aria-describedby="schedule-input-error"><legend>Repeat on</legend>{['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'].map((day,i)=><label key={day} className="pt-check"><input type="checkbox" id={i===0?'schedule-monday':undefined} checked={weekdays.includes(i+1)} onChange={e=>{const checked=e.target.checked;setWeekdays(previous=>checked?[...previous,i+1]:previous.filter(value=>value!==i+1));}}/>{day}</label>)}</fieldset><label>Number of weeks<input aria-invalid={weeksError||undefined} onInvalid={e=>{e.preventDefault();setWeeksError(true);setError('Enter a whole number of weeks from 1 to 26.');focusScheduleField(e.currentTarget);}} id="schedule-weeks" aria-describedby="schedule-input-error" type="number" required min={1} max={26} step={1} value={weeks} onChange={e=>{setWeeks(e.target.value);if(weeksError){setWeeksError(false);setError('');}}}/></label>{weeksError&&<div id="schedule-input-error" className="pt-message pt-error" role="alert">{error}</div>}<p className="pt-help">Selected days repeat weekly at this time, for up to 26 weeks. You can extend later.</p></>}</fieldset>:<label>Repeat weekly<SiteSelect value={repeatWeeks} onValueChange={setRepeatWeeks}><option value="1">One game only</option>{Array.from({length:11},(_,i)=><option key={i+2} value={i+2}>{i+2} weeks total</option>)}</SiteSelect><span className="pt-help">Same weekday and local time. Each date has separate attendance; all dates must be within 180 days.</span></label>}<label>Skill preference<SiteSelect value={skill} onValueChange={value=>setSkill(value)}><option value="any">Any skill level</option><option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option></SiteSelect><span className="pt-help">Skill is self-selected.</span></label><p className="pt-help">Requests need host approval and do not reserve a place.</p><label>Notes<textarea rows={4} maxLength={1000} value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Bring balls, warm-up plans, or other helpful details."/><span className="pt-help">Avoid private contact details or addresses.</span></label>
        {(manual||court?.access==='unknown')&&<label className="pt-check"><input type="checkbox" required checked={confirm} onChange={e=>setConfirm(e.target.checked)}/><span>I will check that this court is available for public play.<small>Mapped access is incomplete and may have changed.</small></span></label>}
        <label className="pt-check"><input type="checkbox" required checked={ack} onChange={e=>setAck(e.target.checked)}/><span>I understand this does not reserve a court.<small>Check court access and availability before play.</small></span></label>
        {error&&!weeksError&&error!==legacyWindowMessage&&<div id="schedule-input-error" className="pt-message pt-error" role="alert">{error}</div>}<button ref={reviewButton} className="pt-primary" disabled={!locationReady||busy||!ack||outsideLegacyWindow||((manual||court?.access==='unknown')&&!confirm)} type="submit">{busy?<LoaderCircle size={17} className="search-spinner"/>:<Check size={17}/>}{weeklyEnabled&&repeating?'Review schedule':groupId?'Create group game':visibility==='unlisted'?'Create unlisted game':'Create public game'}</button><p className="pt-help">{groupId?'Approved group members can find this game.':visibility==='unlisted'?'Unlisted; share using an invitation link.':'Visible in public search.'}</p></form>
      </section></fieldset>
    </>}
  </PlayTogetherShell>;
}
