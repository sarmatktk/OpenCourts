import {useEffect,useRef,useState} from 'react';
import {gameApi} from './game-api';

type Counts=Record<'total'|'enabled'|'suspended'|'newToday'|'new7Days'|'new30Days'|'activeToday'|'active7Days'|'active30Days'|'recentlyActive',number>;
type Analytics={counts:Counts;generatedAt:number};
const metrics:ReadonlyArray<readonly [keyof Counts,string]>=[
 ['newToday','Registered today'],
 ['total','Registered accounts'],['enabled','Enabled accounts'],['suspended','Suspended accounts'],
 ['new7Days','Registered in the last 7 days'],['new30Days','Registered in the last 30 days'],
 ['activeToday','Active today'],['active7Days','Active in the last 7 days'],['active30Days','Active in the last 30 days'],
 ['recentlyActive','Active in the last 10 minutes']
];
export default function ModeratorAnalytics(){
 const started=useRef(false);
 const [data,setData]=useState<Analytics|null>(null),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 async function load(){setBusy(true);setError('');try{setData(await gameApi<Analytics>('players/moderation/analytics'));}catch(e){setError((e as Error).message);}finally{setBusy(false);}}
 useEffect(()=>{if(!started.current){started.current=true;void load();}},[]);
 return <section id="moderation-analytics" className="pt-moderation-workspace" aria-label="User analytics">
  <h3>User analytics</h3>
  {data&&<div className="pt-analytics-today" role="status"><strong>{data.counts.newToday.toLocaleString()}</strong><span>{data.counts.newToday===1?'new account today':'new accounts today'}</span></div>}
  <p className="pt-help">Today starts at midnight UTC. Other periods are rolling windows. Activity counts distinct signed-in accounts using the service across web and native apps; anonymous visitors are excluded. Activity timestamps update at most once every five minutes, so recent activity is approximate.</p>
  <button type="button" className="pt-secondary" disabled={busy} onClick={()=>void load()}>{busy?'Loading analytics...':'Refresh analytics'}</button>
  {error&&<p role="alert" className="pt-error">{error}</p>}
  {data&&<><p className="pt-help">Updated {new Date(data.generatedAt).toLocaleString()}. Existing accounts only; deleted accounts are excluded. Enabled means permitted to sign in.</p>
   <dl className="pt-analytics-grid">{metrics.map(([key,label])=><div key={key}><dt>{label}</dt><dd>{data.counts[key].toLocaleString()}</dd></div>)}</dl></>}
 </section>;
}
