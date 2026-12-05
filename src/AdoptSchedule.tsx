import {useEffect,useRef,useState} from 'react';
import {gameApi,GameApiError,type GameAccount} from './game-api';
type Plan={planHash:string;source:string;originLocalDate:string;startTime:string;timeZone:string;coveredWeeks:number;coverageEndLocalDate:string;defaults:{title:string;duration:number;format:string;capacity:number;courtCount:number;skill:string;notes:string;court:{name:string}};occurrences:{gameId:string;week:number;originalStartLocal:string;currentStartLocal:string;status:string;exception:boolean}[]};
export default function AdoptSchedule({id}:{id:string}) {
    const [original,setOriginal]=useState(''),[ack,setAck]=useState(false),[review,setReview]=useState<{plan:Plan;body:Record<string,unknown>;actor:string}|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState(''),[uncertain,setUncertain]=useState(false),[done,setDone]=useState(false);
    const lock=useRef(false),heading=useRef<HTMLHeadingElement>(null),originalInput=useRef<HTMLInputElement>(null);
    useEffect(()=>{if(review)heading.current?.focus({preventScroll:true});},[review]);
    async function run(confirm=false) {
        if(lock.current)return;lock.current=true;setBusy(true);setError('');let sent=false;
        try {
            const account=await gameApi<GameAccount>('auth/me');
            if(!account.player||confirm&&review?.actor!==account.player.id)throw new Error('Your account changed. Reload and review again.');
            if(confirm&&review){
                sent=true;
                await gameApi(`games/${id}/series/adopt/apply`,{method:'POST',headers:{'X-CSRF-Token':account.csrfToken??''},body:JSON.stringify({...review.body,planHash:review.plan.planHash})});
                setReview(null);setUncertain(false);setDone(true);
            }else{
                const body={requestId:crypto.randomUUID(),templateGameId:id,acknowledgeOriginalSchedule:true,...original?{originalStartLocal:original}:{}};
                const plan=await gameApi<Plan>(`games/${id}/series/adopt/preview`,{method:'POST',headers:{'X-CSRF-Token':account.csrfToken??''},body:JSON.stringify(body)});
                setReview({plan,body,actor:account.player.id});
            }
        }catch(e){if(sent&&(!(e instanceof GameApiError)||e.status>=500))setUncertain(true);else if(!uncertain)setReview(null);setError((e as Error).message);}finally{lock.current=false;setBusy(false);}
    }
    if(done)return <p role="status">Original schedule saved. Reload this page to manage or extend it. Games, attendance and the shared conversation are preserved.</p>;
    return <section><h3 ref={heading} tabIndex={-1}>{review?'Review original schedule':'Review an older series for extension'}</h3><p>A complete older weekly series needs a separate review before extension. This records original dates and saved defaults without moving games or changing players and chat. A single game cannot be converted here; its conversation is preserved. Incomplete or expired series need a separate restart.</p>
        {review?<><p>{review.plan.source==='reviewer-supplied'?'Original rule supplied by you; verify every date.':'Original rule inferred from consistent saved weekly labels.'}</p><p>{review.plan.originLocalDate} at {review.plan.startTime} · {review.plan.timeZone} · {review.plan.coveredWeeks} weeks. Coverage ends {review.plan.coverageEndLocalDate} (exclusive).</p><p>Extension defaults from this game: {review.plan.defaults.title} at {review.plan.defaults.court.name}, {review.plan.defaults.duration} minutes, {review.plan.defaults.format}, {review.plan.defaults.courtCount} courts, {review.plan.defaults.capacity} places. Skill: {review.plan.defaults.skill}. Notes: {review.plan.defaults.notes||'None'}.</p><ul>{review.plan.occurrences.map(row=><li key={row.gameId}>Week {row.week}: originally {row.originalStartLocal.replace('T',' ')}; currently {row.currentStartLocal.replace('T',' ')} ({review.plan.timeZone}) · {row.status}{row.exception?' · Individually moved':''}</li>)}</ul><button className="pt-secondary" disabled={busy||uncertain} onClick={()=>{setReview(null);requestAnimationFrame(()=>originalInput.current?.focus());}}>Edit original rule</button><button className="pt-primary" disabled={busy} onClick={()=>void run(true)}>{busy?'Working…':uncertain?'Retry same original schedule':'Confirm original schedule'}</button></>:<form className="pt-form" onSubmit={e=>{e.preventDefault();void run();}}><label>Original first date and time (optional)<input ref={originalInput} type="datetime-local" disabled={busy} value={original} onChange={e=>setOriginal(e.target.value)}/></label><p>Leave blank to check consistent saved weekly labels. If those labels are ambiguous, enter the original first date and time in the court time zone and review the reconstructed dates carefully.</p><label><input type="checkbox" required disabled={busy} checked={ack} onChange={e=>setAck(e.target.checked)}/> I will review the original schedule and use this selected game’s saved details for future extension.</label><button className="pt-primary" disabled={busy||!ack}>{busy?'Checking…':'Review original schedule'}</button></form>}
        {error&&<p role="alert" className="pt-error">{error}</p>}{uncertain&&<p role="status">The outcome is unknown. Retry the same original schedule confirmation to reconcile it safely.</p>}
    </section>;
}
