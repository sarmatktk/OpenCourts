import {extensionWeeksAvailable,scheduleLimitMessage,focusScheduleField} from './schedule-limit';
import AdoptSchedule from './AdoptSchedule';
import {useEffect, useRef, useState} from 'react';
import {gameApi, GameApiError, type GameAccount} from './game-api';
import type {ScheduleDate, SchedulePreview} from './WeeklyScheduleReview';

type Review = {body:{additionalWeeks:number;expectedVersion:number;requestId:string};preview:SchedulePreview;actor:string};
export default function ExtendSchedule({id}:{id:string}) {
    const [enabled,setEnabled]=useState(false),[weeks,setWeeks]=useState('4'),[review,setReview]=useState<Review|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState(''),[uncertain,setUncertain]=useState(false),[notice,setNotice]=useState('');
    const [weeksError,setWeeksError]=useState(false),[extensionLimit,setExtensionLimit]=useState<{weeks:number;lastDate:string|null}|null>(null);
    const [needsAdoption,setNeedsAdoption]=useState(false);
    const [dates,setDates]=useState<ScheduleDate[]>([]),[next,setNext]=useState<number|null>(null);
    const lock=useRef(false),heading=useRef<HTMLHeadingElement>(null),count=useRef<HTMLParagraphElement>(null),weeksInput=useRef<HTMLInputElement>(null);
    useEffect(()=>{const controller=new AbortController();void (async()=>{try{const caps=await gameApi<{version:number;extension:{enabled:boolean};preview:{enabled:boolean}}>('games/scheduling-capabilities',{signal:controller.signal});const active=caps.version===1&&caps.extension?.enabled===true&&caps.preview?.enabled===true;setEnabled(active);if(!active)return;const account=await gameApi<GameAccount>('auth/me',{signal:controller.signal});const schedule=await gameApi<{version:number;summary:{coverageEndLocalDate:string;startTime:string;weekdays:number[]}}>(`games/${id}/series/schedule?filter=upcoming`,{signal:controller.signal});const body={additionalWeeks:1,expectedVersion:schedule.version,requestId:crypto.randomUUID()};let cutoff:string|undefined;try{const preview=await gameApi<SchedulePreview>(`games/${id}/series/extend/preview`,{method:'POST',headers:{'X-CSRF-Token':account.csrfToken??''},body:JSON.stringify(body),signal:controller.signal});cutoff=preview.horizonLocal;}catch(error){if(error instanceof GameApiError)cutoff=error.horizonLocal;if(!cutoff)throw error;}const limit=cutoff?extensionWeeksAvailable(schedule.summary.coverageEndLocalDate,schedule.summary.startTime,schedule.summary.weekdays,cutoff):null;if(!controller.signal.aborted&&limit){setExtensionLimit(limit);setWeeks(value=>String(Math.min(Number(value),Math.max(1,limit.weeks))));}}catch(error){if(!controller.signal.aborted)console.warn('Could not load series extension limit.',error);}})();return()=>controller.abort();},[id]);
    useEffect(()=>{if(review)heading.current?.focus();},[review]);
    async function run(confirm=false) {
        if(lock.current)return;
        if(!confirm&&(!Number.isInteger(Number(weeks))||Number(weeks)<1||Number(weeks)>(extensionLimit?.weeks??26))){setError(extensionLimit?`Enter a whole number of weeks from 1 to ${extensionLimit.weeks}.`:'Enter a whole number of weeks from 1 to 26.');setWeeksError(true);focusScheduleField(weeksInput.current);return;}
        lock.current=true;setBusy(true);setError('');setWeeksError(false);setNotice('');let sent=false;
        let snapshot:{summary?:{coverageEndLocalDate:string;startTime:string;weekdays:number[]}}|undefined;
        try {
            const account=await gameApi<GameAccount>('auth/me');
            if(!account.player||confirm&&account.player.id!==review?.actor)throw new Error('Your account changed. Reload and review again.');
            if(confirm&&review){
                sent=true;
                const result=await gameApi<{added:number}>(`games/${id}/series/extend/apply`,{method:'POST',headers:{'X-CSRF-Token':account.csrfToken??''},body:JSON.stringify({...review.body,planHash:review.preview.planHash})});
                setReview(null);setUncertain(false);setNotice(`Series extended successfully. ${result.added} new ${result.added===1?'game was':'games were'} added.`);
            } else {
                let current:{version:number;summary?:{coverageEndLocalDate:string;startTime:string;weekdays:number[]}};
                try{current=await gameApi<{version:number}>(`games/${id}/series/schedule?filter=upcoming`);}catch(e){if(e instanceof GameApiError&&e.status===409)setNeedsAdoption(true);throw e;}
                snapshot=current;
                const body={additionalWeeks:Number(weeks),expectedVersion:current.version,requestId:crypto.randomUUID()};
                const preview=await gameApi<SchedulePreview>(`games/${id}/series/extend/preview`,{method:'POST',headers:{'X-CSRF-Token':account.csrfToken??''},body:JSON.stringify(body)});
                setDates(preview.occurrences);setNext(preview.nextAfterOrdinal);setReview({body,preview,actor:account.player.id});
            }
        } catch(e) {
            if(sent&&(!(e instanceof GameApiError)||e.status>=500))setUncertain(true);
            else if(!uncertain)setReview(null);
            const summary=snapshot?.summary;
            const limit=scheduleLimitMessage(e,summary?`${summary.coverageEndLocalDate}T${summary.startTime}`:'',summary?.weekdays??[],true);
            setError(limit??(e as Error).message);
            if(!sent&&limit){setWeeksError(true);focusScheduleField(weeksInput.current);}
        } finally {lock.current=false;setBusy(false);}
    }
    async function more() {
        if(!review||next===null||lock.current)return;
        lock.current=true;setBusy(true);setError('');
        try {
            const account=await gameApi<GameAccount>('auth/me');
            if(account.player?.id!==review.actor)throw new Error('Your account changed. Reload and review again.');
            const page=await gameApi<SchedulePreview>(`games/${id}/series/extend/preview`,{method:'POST',headers:{'X-CSRF-Token':account.csrfToken??''},body:JSON.stringify({...review.body,planHash:review.preview.planHash,afterOrdinal:next})});
            const last=dates[dates.length-1].ordinal;
            if(page.planHash!==review.preview.planHash||page.totalOccurrences!==review.preview.totalOccurrences||!page.occurrences.length||page.occurrences.some((date,index)=>date.ordinal!==last+index+1)||dates.length+page.occurrences.length>page.totalOccurrences)throw new Error('The extension changed. Edit and review again.');
            setDates(previous=>[...previous,...page.occurrences]);setNext(page.nextAfterOrdinal);if(page.nextAfterOrdinal===null)requestAnimationFrame(()=>count.current?.focus());
        } catch(e){setError((e as Error).message);} finally {lock.current=false;setBusy(false);}
    }
    if(!enabled)return null;
    const format=(value:string)=>new Intl.DateTimeFormat(undefined,{timeZone:review?.preview.timeZone,dateStyle:'full',timeStyle:'short'}).format(new Date(value));
    return <section className="pt-panel"><h2 ref={heading} tabIndex={-1}>{review?'Review extension':'Extend this series'}</h2><p>Add dates on active weekdays at the saved time, within the 26-week limit. Stopped weekdays stay stopped.</p>
        {review?<><p>Nothing is added until you confirm.</p><p>{review.preview.totalOccurrences} new games · {review.preview.timeZone}</p><p>First added game: {format(review.preview.first.startsAt)}</p><p>Last added game: {format(review.preview.last.startsAt)}</p><p>Cutoff: {review.preview.horizonLocal.replace('T',' ')}</p><details><summary>View all {review.preview.totalOccurrences} added dates</summary><ol>{dates.map(date=><li key={date.ordinal}>{format(date.startsAt)} – {format(date.endsAt)}</li>)}</ol><p ref={count} tabIndex={-1} role="status">{dates.length} of {review.preview.totalOccurrences} dates shown</p>{next!==null&&<button className="pt-secondary" disabled={busy||uncertain} onClick={()=>void more()}>Show next added dates</button>}</details><div className="pt-actions"><button className="pt-secondary" disabled={busy||uncertain} onClick={()=>{setReview(null);requestAnimationFrame(()=>weeksInput.current?.focus());}}>Edit extension</button><button className="pt-primary" disabled={busy} onClick={()=>void run(true)}>{busy?'Checking…':uncertain?'Retry same extension':`Add ${review.preview.totalOccurrences} games`}</button></div></>:<form className="pt-form" onSubmit={e=>{e.preventDefault();void run();}}><label>Additional weeks<input aria-invalid={weeksError||undefined} aria-describedby={weeksError?`extend-weeks-error-${id}`:undefined} onInvalid={e=>{e.preventDefault();setWeeksError(true);setError(extensionLimit?`Enter a whole number of weeks from 1 to ${extensionLimit.weeks}.`:'Enter a whole number of weeks from 1 to 26.');focusScheduleField(e.currentTarget);}} ref={weeksInput} type="number" required min={1} max={extensionLimit?.weeks??26} step={1} value={weeks} disabled={busy||extensionLimit?.weeks===0} onChange={e=>{setWeeks(e.target.value);if(weeksError){setWeeksError(false);setError('');}}}/></label>{extensionLimit&&(extensionLimit.weeks===0?<p className="pt-help">No additional weeks fit right now. You can extend later.</p>:<div className="pt-extension-limit"><span aria-hidden="true">▣</span><strong>You can add up to {extensionLimit.weeks} more {extensionLimit.weeks===1?'week':'weeks'}.</strong>{extensionLimit.lastDate&&<small>Last available game date: {new Date(`${extensionLimit.lastDate}T00:00:00`).toLocaleDateString()}</small>}</div>)}{weeksError&&<p id={`extend-weeks-error-${id}`} role="alert" className="pt-message pt-error">{error}</p>}<button className="pt-primary" disabled={busy||extensionLimit?.weeks===0}>{busy?'Checking dates…':'Review extension'}</button></form>}
        {needsAdoption&&<AdoptSchedule id={id}/>}
        {error&&!weeksError&&<p role="alert" className="pt-message pt-error">{error}</p>}{uncertain&&<p role="status">The outcome is unknown. Retry the same extension to reconcile it safely.</p>}{notice&&<p role="status" className="pt-message pt-success">{notice}</p>}
    </section>;
}
