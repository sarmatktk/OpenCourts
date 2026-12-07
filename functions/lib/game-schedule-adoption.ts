import {AuthError,checkOrigin,checkCsrf,requireSession,session,readJson,json,hashToken,type AuthDatabase,type AuthEnv} from './auth';
import {groupGameAccess} from './group-game-access';
import {resolveGameLocalStart} from './game-time';
import type {Dependencies} from './game-schedule-http';

type LegacyRow=Record<string,unknown>&{id:string;series_id:string|null;series_week:number|null;series_weeks:number|null;organizer_id:string;group_id:string|null;visibility:string;starts_at:number;ends_at:number;time_zone:string;series_exception:number;status:string;version:number};
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function review(message:string):never{throw new AuthError(409,message);}
function wall(epoch:number,zone:string){
  const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(epoch).map(p=>[p.type,p.value]));
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}
function shift(local:string,days:number){const date=new Date(local.slice(0,10)+'T00:00:00Z');date.setUTCDate(date.getUTCDate()+days);return date.toISOString().slice(0,10)+local.slice(10);}
function allSql(terms:string[]):string{
  if(terms.length===1)return terms[0];
  const middle=Math.floor(terms.length/2);
  return `(${allSql(terms.slice(0,middle))} AND ${allSql(terms.slice(middle))})`;
}

/** Explicit metadata-only adoption. Never moves, deletes or relabels a game.
 * A reviewer's supplied original rule is distinguished from consistent legacy
 * evidence, including when every occurrence has been moved independently. */
export async function adoptLegacySchedule(request:Request,env:AuthEnv,db:AuthDatabase,origin:string,anchorId:string,action:string,dependencies:Dependencies){
  if(request.method!=='POST')throw new AuthError(405,'Method not allowed.');
  checkOrigin(request,origin);const actor=requireSession(await session(request,db,origin,env));checkCsrf(request,actor);
  const body=await readJson(request,8192);
  if(Object.keys(body).some(k=>!['requestId','templateGameId','originalStartLocal','acknowledgeOriginalSchedule','planHash'].includes(k))||typeof body.requestId!=='string'||!uuid.test(body.requestId)||typeof body.templateGameId!=='string'||!uuid.test(body.templateGameId)||body.acknowledgeOriginalSchedule!==true||(body.originalStartLocal!==undefined&&typeof body.originalStartLocal!=='string'))throw new AuthError(400,'Choose a saved game for defaults and confirm the original schedule review.');
  await dependencies.getGame(anchorId,actor.id);
  const anchor=await db.prepare('SELECT * FROM games WHERE id=?').bind(anchorId).first<LegacyRow>();
  if(!anchor?.series_id)review('Standalone games cannot be adopted into an extendable series yet. Their existing chat and history are preserved.');
  const authorized=async()=>{
    const fresh=requireSession(await session(request,db,origin,env));
    if(fresh.id!==actor.id||(anchor.visibility==='group'?!(await groupGameAccess(db,anchor.group_id!,actor.id,anchor.organizer_id)).canManage:anchor.organizer_id!==actor.id))throw new AuthError(404,'Game management unavailable.');
    await dependencies.getGame(anchorId,actor.id);
  };
  await authorized();
  const requestHash=await hashToken(JSON.stringify({adoptV1:true,sport:anchor.sport??'tennis',actor:actor.id,anchorId,seriesId:anchor.series_id,requestId:body.requestId,templateGameId:body.templateGameId,originalStartLocal:body.originalStartLocal??null,acknowledgeOriginalSchedule:true}));
  const replay=async()=>{
    const prior=await db.prepare('SELECT request_hash,plan_hash,result_json FROM game_schedule_operations WHERE actor_id=? AND request_id=?').bind(actor.id,body.requestId).first<{request_hash:string;plan_hash:string;result_json:string}>();
    if(!prior)return null;
    if(prior.request_hash!==requestHash||prior.plan_hash!==body.planHash)review('This submission ID was already used for a different confirmation.');
    await authorized();return json(JSON.parse(prior.result_json));
  };
  if(action==='apply'){
    if(typeof body.planHash!=='string'||!/^[a-f0-9]{64}$/.test(body.planHash))review('Review the original schedule before confirming adoption.');
    const prior=await replay();if(prior)return prior;
  }
  if(await db.prepare('SELECT 1 FROM game_schedule_series WHERE series_id=?').bind(anchor.series_id).first())review('This series already has schedule metadata. Reload its current version.');
  if(await db.prepare('SELECT 1 FROM games WHERE organizer_id=? AND request_id=?').bind(actor.id,body.requestId).first())review('Choose a new submission ID for this adoption.');
  const rows=(await db.prepare('SELECT * FROM games WHERE series_id=? ORDER BY series_week,id LIMIT 13').bind(anchor.series_id).all<LegacyRow>()).results;
  const weeks=rows[0]?.series_weeks;
  if(!weeks||weeks<2||weeks>12||rows.length!==weeks||rows.some((r,i)=>r.series_week!==i+1||r.series_weeks!==weeks||r.sport!==anchor.sport||r.organizer_id!==anchor.organizer_id||r.visibility!==anchor.visibility||r.group_id!==anchor.group_id||r.time_zone!==anchor.time_zone))review('This legacy series has missing or inconsistent identities. It needs a separate repair review before adoption.');
  const template=rows.find(r=>r.id===body.templateGameId);
  if(!template)throw new AuthError(400,'Choose defaults from a game in this series.');
  const now=Date.now();
  if(!rows.some(r=>r.status==='scheduled'&&r.starts_at>now))review('This series has no upcoming active games. Adoption cannot restart it.');
  const candidates=rows.filter(r=>!r.series_exception).map(r=>shift(wall(r.starts_at,r.time_zone),-(r.series_week!-1)*7));
  const evidence=[...new Set(candidates)];
  const original=body.originalStartLocal??(evidence.length===1?evidence[0]:null);
  if(!original)review('The original schedule is ambiguous. Supply and review its original first date and shared time; moved dates will not be guessed.');
  const resolved=resolveGameLocalStart(original,anchor.time_zone);
  const originLocal=String(original),end=shift(originLocal,weeks*7).slice(0,10);
  if(end<=wall(now,anchor.time_zone).slice(0,10))review('The covered period has expired. Adoption cannot silently restart or backfill it.');
  const weekday=((new Date(originLocal.slice(0,10)+'T00:00:00Z').getUTCDay()+6)%7)+1;
  const details=await dependencies.validateSaved({version:1,sport:template.sport,title:template.title,notes:template.notes,groupId:template.group_id,visibility:template.visibility,joinPolicy:template.join_policy,duration:(template.ends_at-template.starts_at)/60000,format:template.format,capacity:template.event_capacity??template.capacity,courtCount:template.court_count,skill:template.skill_preference,court:{id:template.court_id,name:template.court_name,lat:template.court_lat,lon:template.court_lon,access:template.court_access}},actor.id,body.requestId);
  const occurrences=rows.map(r=>({gameId:r.id,ordinal:r.series_week!,week:r.series_week!,originalWeekday:weekday,originalStartLocal:shift(originLocal,(r.series_week!-1)*7),currentStartLocal:wall(r.starts_at,r.time_zone),status:r.status,exception:Boolean(r.series_exception),version:r.version}));
  // Validate even historical original wall times without applying a creation
  // horizon. Adoption adds metadata only; later extension validates its new dates.
  for(const row of occurrences)resolveGameLocalStart(row.originalStartLocal,anchor.time_zone);
  const plan={sport:anchor.sport??'tennis',kind:'legacy-adoption',seriesId:anchor.series_id,version:1,source:body.originalStartLocal===undefined?'consistent-legacy-labels':'reviewer-supplied',originLocalDate:originLocal.slice(0,10),startTime:originLocal.slice(11),timeZone:resolved.timeZone,weekdays:[weekday],coveredWeeks:weeks,coverageEndLocalDate:end,lastOrdinal:weeks,defaults:details,occurrences};
  const planHash=await hashToken(JSON.stringify({actor:actor.id,requestHash,plan,snapshot:rows}));
  if(action==='preview')return json({...plan,planHash});
  if(body.planHash!==planHash)review('The saved games or original rule changed. Review adoption again.');
  // Compare the complete source row set inside the transaction. An edit, delete,
  // extra occurrence or permission change between validation and write aborts it.
  const columns=Object.keys(rows[0]);
  if(columns.some(c=>!/^[a-z_]+$/.test(c)))throw new AuthError(503,'The saved schedule needs review.');
  // D1's expression-depth limit is lower than desktop SQLite's. Balance the
  // complete-row comparison tree instead of nesting one AND per source column.
  const comparisons=allSql(columns.map(c=>`g.${c} IS json_extract(j.value,'$.${c}')`));
  const result={ok:true,seriesId:anchor.series_id,version:1,adopted:weeks,coverageEndLocalDate:end};
  const statements=[db.prepare(`INSERT INTO game_schedule_series(series_id,organizer_id,version,status,origin_local_date,start_time,time_zone,duration_minutes,weekdays_mask,covered_weeks,coverage_end_local_date,last_ordinal,template_json,created_at,updated_at)
    VALUES (?,CASE WHEN EXISTS(SELECT 1 FROM auth_sessions a JOIN players p ON p.id=a.player_id WHERE p.id=? AND p.status='active' AND a.token_hash=? AND a.revoked_at IS NULL AND a.expires_at>?)
      AND EXISTS(SELECT 1 FROM players WHERE id=? AND status='active')
      AND (? IS NULL OR EXISTS(SELECT 1 FROM tennis_groups t JOIN group_memberships m ON m.group_id=t.id WHERE t.id=? AND t.status='active' AND m.player_id=? AND m.status='active' AND (t.owner_id=m.player_id OR COALESCE(m.assigned_role,m.role)='coowner' OR (m.player_id=? AND COALESCE(m.assigned_role,m.role)='organizer'))))
      AND (SELECT COUNT(*) FROM games WHERE series_id=?)=?
      AND NOT EXISTS(SELECT 1 FROM json_each(?) j WHERE NOT EXISTS(SELECT 1 FROM games g WHERE ${comparisons}))
      AND (SELECT COUNT(*) FROM game_schedule_operations WHERE actor_id=? AND kind='adopt' AND created_at>?)<10
      THEN ? ELSE NULL END,1,'active',?,?,?,?,?,?,?,?,?,?,?)`)
    .bind(anchor.series_id,actor.id,actor.token_hash,now,anchor.organizer_id,anchor.group_id,anchor.group_id,actor.id,anchor.organizer_id,anchor.series_id,rows.length,JSON.stringify(rows),actor.id,now-60000,anchor.organizer_id,plan.originLocalDate,plan.startTime,plan.timeZone,details.duration,1<<(weekday-1),weeks,end,weeks,JSON.stringify({version:1,...details}),now,now),
    ...occurrences.map(r=>db.prepare('INSERT INTO game_schedule_occurrences(game_id,series_id,ordinal,original_week,original_weekday,original_local_date) VALUES (?,?,?,?,?,?)').bind(r.gameId,anchor.series_id,r.ordinal,r.week,r.originalWeekday,r.originalStartLocal.slice(0,10))),
    db.prepare("INSERT INTO game_schedule_operations(id,series_id,actor_id,request_id,request_hash,plan_hash,kind,expected_version,result_version,result_json,created_at) VALUES (?,?,?,?,?,?,'adopt',0,1,?,?)").bind(crypto.randomUUID(),anchor.series_id,actor.id,body.requestId,requestHash,planHash,JSON.stringify(result),now)];
  try{await db.batch(statements);}catch{const prior=await replay();if(prior)return prior;review('The series or permissions changed. No adoption was saved; review again.');}
  return json(result,201);
}
