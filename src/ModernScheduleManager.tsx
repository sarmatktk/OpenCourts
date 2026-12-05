import {useEffect,useRef,useState} from 'react';
import {gameApi,GameApiError,type GameAccount} from './game-api';
import SiteDateField from './SiteDateField';
import ExtendSchedule from './ExtendSchedule';
type Row={id:string;startsAt:string;startLocal:string;timeZone:string;status:string;exception:boolean;editable:boolean;original:{ordinal:number;week:number;weekday:number;localDate:string}};
type Page={version:number;games:Row[];nextCursor:string|null;summary:{status:string;timeZone:string;startTime:string;weekdays:number[];coverageEndLocalDate:string}};
type Affected={id:string;startsAt?:string;oldStart?:number;newStart?:number;timeZone:string;originalLocalDate:string;exception:boolean};
type Plan={planHash:string;affectedCount:number;affected:Affected[];skippedCounts:Record<string,number>;pattern?:{weekdays:number[];status:string};repeatPattern?:{unchanged:boolean;startTime:string;weekdays:number[];status:string}};
type Review={plan:Plan;body:Record<string,unknown>;actor:string;anchor:string;operation:string};
const days=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
export default function ModernScheduleManager({id,onLegacy}:{id:string;onLegacy:()=>void}) {
    const [filter,setFilter]=useState('upcoming');
    const [page,setPage]=useState<Page|null>(null),[rows,setRows]=useState<Row[]>([]),[selected,setSelected]=useState(id),[scope,setScope]=useState('single'),[operation,setOperation]=useState('cancel'),[start,setStart]=useState(''),[preserve,setPreserve]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState(''),[review,setReview]=useState<Review|null>(null),[uncertain,setUncertain]=useState(false);
    const generation=useRef(0),reviewButton=useRef<HTMLButtonElement>(null);
    const lock=useRef(false),heading=useRef<HTMLHeadingElement>(null);
    async function load(cursor?:string) {
        const requestGeneration=cursor?generation.current:++generation.current;
        if(!cursor){setRows([]);setPage(null);}
        const result=await gameApi<Page>(`games/${id}/series/schedule?filter=${filter}${cursor?'&cursor='+encodeURIComponent(cursor):''}`);
        if(requestGeneration!==generation.current)return;
        if(cursor&&page&&result.version!==page.version)throw new Error('The schedule changed. Reload its dates before reviewing.');
        setPage(result);setRows(previous=>cursor?[...previous,...result.games]:result.games);
        if(!cursor){const first=result.games.find(row=>row.id===id&&row.editable)??result.games.find(row=>row.editable);if(first){setSelected(first.id);setStart(first.startLocal);}}
    }
    useEffect(()=>{void load().catch(e=>{if(e instanceof GameApiError&&e.status===409)onLegacy();else setError(e.message);});},[id,filter]);
    useEffect(()=>{if(review)heading.current?.focus({preventScroll:true});},[review]);
    async function perform(confirm=false) {
        if(lock.current||!page)return;lock.current=true;setBusy(true);setError('');setNotice('');let sent=false;
        try {
            const account=await gameApi<GameAccount>('auth/me');
            if(!account.player||confirm&&account.player.id!==review?.actor)throw new Error('Your account changed. Reload and review again.');
            if(confirm&&review){
                sent=true;
                await gameApi(`games/${review.anchor}/series/${review.operation}/apply`,{method:'POST',headers:{'X-CSRF-Token':account.csrfToken??''},body:JSON.stringify({...review.body,planHash:review.plan.planHash})});
                sent=false;setReview(null);setUncertain(false);setNotice(review.operation==='cancel'?`Cancellation complete. ${review.plan.affectedCount} ${review.plan.affectedCount===1?'game':'games'} cancelled.`:`Schedule change complete. ${review.plan.affectedCount} ${review.plan.affectedCount===1?'game':'games'} rescheduled. Each game retains its players and history.`);await load();
            } else {
                const body={scope,expectedVersion:page.version,requestId:crypto.randomUUID(),...operation==='reschedule'?{startLocal:start,preserveExceptions:preserve}:{}};
                const plan=await gameApi<Plan>(`games/${selected}/series/${operation}/preview`,{method:'POST',headers:{'X-CSRF-Token':account.csrfToken??''},body:JSON.stringify(body)});
                setReview({plan,body,actor:account.player.id,anchor:selected,operation});
            }
        } catch(e){
            if(sent&&(!(e instanceof GameApiError)||e.status>=500))setUncertain(true);
            else if(!uncertain)setReview(null);
            setError(e instanceof GameApiError&&e.code==='schedule_selection_too_large'?`No games changed: this selection exceeds ${e.limit??512} games. Reload dates, select a later starting game or a smaller scope, and review again. Earlier games stay unchanged; weekday or future cancellation also changes later extension days.`:(e as Error).message);
        } finally {lock.current=false;setBusy(false);}
    }
    async function more(){if(lock.current||!page?.nextCursor)return;lock.current=true;setBusy(true);try{await load(page.nextCursor);}catch(e){setError((e as Error).message);}finally{lock.current=false;setBusy(false);}}
    const chosen=rows.find(row=>row.id===selected);
    const scheduledDay=chosen?days[chosen.original.weekday-1]:undefined;
    const format=(value:string|number,zone:string)=>new Intl.DateTimeFormat(undefined,{timeZone:zone,dateStyle:'full',timeStyle:'short'}).format(new Date(value));
    return <><section className="pt-panel"><h1>Manage recurring schedule</h1><p>Each game retains its own players, invitations, requests and history. Scopes follow the original schedule order and weekday, including moved dates.</p>
        {!review&&<div className="pt-actions pt-schedule-filters" role="group" aria-label="Scheduled date filter"><button className="pt-secondary" aria-pressed={filter==='upcoming'} disabled={busy} onClick={()=>setFilter('upcoming')}>Upcoming dates</button><button className="pt-secondary" aria-pressed={filter==='all'} disabled={busy} onClick={()=>setFilter('all')}>All retained dates</button></div>}
        {page&&<p>Active days: {page.summary.weekdays.map(day=>days[day-1]).join(', ')||'None'} · {page.summary.startTime} · {page.summary.timeZone}. Covered through {page.summary.coverageEndLocalDate} (exclusive). {page.summary.status==='closed'?'This series is closed to extension.':''}</p>}
        {error&&<p role="alert" className="pt-error">{error}</p>}{notice&&<p role="status" className="pt-message pt-success">{notice}</p>}
        {!page&&!error&&<p role="status">Loading schedule…</p>}
        {review?<><h2 tabIndex={-1} ref={heading}>Review schedule changes</h2><p>Nothing changes until you confirm. {review.plan.affectedCount} games will be {review.operation==='cancel'?'cancelled':'rescheduled'}.</p>
            <ul>{review.plan.affected.map(row=><li key={row.id}>Originally {row.originalLocalDate}{row.exception?' · Individual exception':''}: {format(row.startsAt??row.oldStart!,row.timeZone)}{row.newStart!==undefined&&<> → {format(row.newStart,row.timeZone)}</>} ({row.timeZone})</li>)}</ul>
            <p>Unchanged: {Object.entries(review.plan.skippedCounts).map(([reason,count])=>`${reason.replace(/([A-Z])/g,' $1').toLowerCase()}: ${count}`).join('; ')}.</p>
            {review.plan.pattern&&<p>Future extension days after cancellation: {review.plan.pattern.weekdays.map(day=>days[day-1]).join(', ')||'None'}. {review.plan.pattern.status==='closed'?'This closes the series to extension.':'Stopped weekdays will not return when extending.'} Cancellation includes individually moved exceptions.</p>}
            {review.plan.repeatPattern&&<p>Extension defaults stay at {review.plan.repeatPattern.startTime} on {review.plan.repeatPattern.weekdays.map(day=>days[day-1]).join(', ')}.</p>}
            {uncertain&&<p role="status">The outcome is unknown. Retry the same confirmation to reconcile it safely.</p>}
            <div className="pt-actions"><button className="pt-secondary" disabled={busy||uncertain} onClick={()=>{setReview(null);requestAnimationFrame(()=>reviewButton.current?.focus());}}>Edit changes</button><button className={review.operation==='cancel'?'pt-primary pt-cancel-action':'pt-primary'} disabled={busy} onClick={()=>void perform(true)}>{busy?'Working…':uncertain?'Retry same changes':'Confirm changes'}</button></div>
        </>:page&&<><ul className="pt-series-dates">{rows.map(row=><li key={row.id}><div><strong>{format(row.startsAt,row.timeZone)}</strong><small>Original week {row.original.week}, {days[row.original.weekday-1]} · {row.original.localDate}</small><span>{row.status}{row.exception?' · Individually moved':''}</span></div>{row.editable&&<button className="pt-secondary" disabled={busy} aria-pressed={selected===row.id} onClick={()=>{setSelected(row.id);setStart(row.startLocal);}}>{selected===row.id?'Selected':'Select game'}</button>}</li>)}</ul>
            <p role="status">{rows.length} retained dates shown</p>{page.nextCursor&&<button className="pt-secondary" disabled={busy} onClick={()=>void more()}>Show more scheduled dates</button>}
            <form className="pt-form" onSubmit={e=>{e.preventDefault();void perform();}}><fieldset disabled={busy||!chosen?.editable}><legend>Change selected game and schedule</legend><label>Action<select aria-label="Action" value={operation} onChange={e=>setOperation(e.target.value)}><option value="cancel">Cancel games</option><option value="reschedule">Reschedule games</option></select></label><label>Apply to<select aria-label="Apply to" value={scope} onChange={e=>setScope(e.target.value)}><option value="single">This game only</option><option value="weekday">{scheduledDay?`This and future ${scheduledDay} games`:'This and future games on the selected scheduled day'}</option><option value="future">This and all later games</option></select></label>
            {operation==='reschedule'&&<><label>New date and time<SiteDateField label="New date and time" required withTime futureOnly timeZone={chosen?.timeZone} value={start} onChange={setStart}/></label><p>Uses {chosen?.timeZone}. Existing duration and extension defaults stay unchanged.</p>{scope!=='single'&&<label><input type="checkbox" checked={preserve} onChange={e=>setPreserve(e.target.checked)}/> Preserve individually moved dates</label>}</>}
            <p>Select a scheduled game above to choose its day. Cancelling that day keeps the other scheduled days and excludes the cancelled day from later extensions. Individually moved games follow their original scheduled day.</p><p>For a rejected selection, reload dates and choose a later starting game or a smaller scope, then review again. Earlier games remain unchanged. Each operation needs its own confirmation.</p><button ref={reviewButton} className="pt-primary">Review changes</button></fieldset></form><button className="pt-secondary" disabled={busy} onClick={()=>{setError('');void load().catch(e=>setError(e.message));}}>Reload dates</button>
        </>}
    </section>{!review&&<ExtendSchedule id={id}/>}</>;
}
