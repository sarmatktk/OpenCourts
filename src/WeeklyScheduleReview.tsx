import {useEffect, useRef, useState} from 'react';
import {gameApi, GameApiError, type Game, type GameAccount} from './game-api';
export type ScheduleDate={ordinal:number;startsAt:string;endsAt:string};
export type SchedulePreview={planHash:string;totalOccurrences:number;isSeries:boolean;timeZone:string;horizonLocal:string;first:ScheduleDate;last:ScheduleDate;occurrences:ScheduleDate[];nextAfterOrdinal:number|null};
export type ScheduleReview={body:Record<string,unknown>;preview:SchedulePreview;actor:string;courtName:string};
export default function WeeklyScheduleReview({review,onEdit}:{review:ScheduleReview;onEdit:()=>void}){
 const [page,setPage]=useState(review.preview),[dates,setDates]=useState(review.preview.occurrences),[busy,setBusy]=useState(false),[error,setError]=useState(''),[uncertain,setUncertain]=useState(false);
 const lock=useRef(false),heading=useRef<HTMLHeadingElement>(null),count=useRef<HTMLParagraphElement>(null);
 useEffect(()=>{heading.current?.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});},[]);
 const rule=review.body.schedule as {weekdays:number[];weeks:number};
 const dayNames=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
 const format=(date:ScheduleDate)=>new Intl.DateTimeFormat(undefined,{timeZone:review.preview.timeZone,dateStyle:'full',timeStyle:'short'}).format(new Date(date.startsAt))+' – '+new Intl.DateTimeFormat(undefined,{timeZone:review.preview.timeZone,timeStyle:'short'}).format(new Date(date.endsAt));
 async function currentAccount(){const account=await gameApi<GameAccount>('auth/me');if(account.player?.id!==review.actor)throw new Error('Your account changed. Return to the form and review again.');return account;}
 async function more(){if(lock.current)return;lock.current=true;setBusy(true);setError('');try{
  const account=await currentAccount();const next=await gameApi<SchedulePreview>('games/schedule-preview?afterOrdinal='+page.nextAfterOrdinal,{method:'POST',headers:{'X-CSRF-Token':account.csrfToken??''},body:JSON.stringify({...review.body,planHash:review.preview.planHash})});
  if(next.planHash!==review.preview.planHash||next.totalOccurrences!==review.preview.totalOccurrences||!next.occurrences.length||next.occurrences.some((d,i)=>d.ordinal!==dates.length+i+1)||next.nextAfterOrdinal!==null&&next.nextAfterOrdinal<=dates.length)throw new Error('The preview changed. Edit the schedule and review again.');
  setDates(previous=>[...previous,...next.occurrences]);setPage(next);if(next.nextAfterOrdinal===null)requestAnimationFrame(()=>count.current?.focus());
 }catch(e){setError((e as Error).message);}finally{lock.current=false;setBusy(false);}}
 async function confirm(){if(lock.current)return;lock.current=true;setBusy(true);setError('');let sent=false;try{
  const account=await currentAccount();sent=true;
  const result=await gameApi<{game:Game}>('games',{method:'POST',headers:{'X-CSRF-Token':account.csrfToken??''},body:JSON.stringify({...review.body,planHash:review.preview.planHash})});
  location.assign('/play-together/game?id='+encodeURIComponent(result.game.id)+'&created=1');
 }catch(e){if(sent&&(!(e instanceof GameApiError)||e.status>=500))setUncertain(true);setError((e as Error).message);lock.current=false;setBusy(false);}}
 return <section className="pt-panel" aria-labelledby="schedule-review"><h1 id="schedule-review" ref={heading} tabIndex={-1}>Review schedule</h1><p>Nothing is created until you confirm.</p><h2>{String(review.body.title)}</h2><p>{review.preview.totalOccurrences} {review.preview.totalOccurrences===1?'game':'games'} · {review.preview.timeZone}</p><p>Every {rule.weekdays.map(day=>dayNames[day-1]).join(', ')} for {rule.weeks} weeks at one shared local time.</p><p>First game: {format(review.preview.first)}</p><p>Last game: {format(review.preview.last)}</p><p>Court: {review.courtName}</p><p>{review.body.groupId?'Approved group members only':review.body.visibility==='unlisted'?'Unlisted':'Public'} · Shared start: {String(review.body.startLocal).slice(11)} · {String(review.body.durationMinutes)} minutes</p><p>Scheduling cutoff: {review.preview.horizonLocal.replace('T',' ')}</p><p>Each game has its own players, invitations and requests. Creating games does not reserve courts.</p><p>{review.preview.isSeries?'You can extend this series later, within the current 26-week scheduling window.':'This creates one game. An extendable series needs at least two dates.'}</p>
 <details><summary>View all {review.preview.totalOccurrences} dates</summary><ol>{dates.map(date=><li key={date.ordinal}>{format(date)}</li>)}</ol><p ref={count} tabIndex={-1} role="status">{dates.length} of {review.preview.totalOccurrences} dates shown</p>{page.nextAfterOrdinal!==null&&<button type="button" className="pt-secondary" disabled={busy||uncertain} onClick={()=>void more()}>Show next dates</button>}</details>
 {error&&<p role="alert" className="pt-error">{error}</p>}{uncertain&&<p role="status">The creation outcome is unknown. Retry the same confirmation to check it safely.</p>}
 <div className="pt-actions"><button type="button" className="pt-secondary" disabled={busy||uncertain} onClick={onEdit}>Edit schedule</button><button type="button" className="pt-primary" disabled={busy} onClick={()=>void confirm()}>{busy?'Working…':uncertain?'Retry same confirmation':`Create ${review.preview.totalOccurrences} ${review.preview.totalOccurrences===1?'game':'games'}`}</button></div></section>;
}
