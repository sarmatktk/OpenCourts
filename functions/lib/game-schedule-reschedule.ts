import {ScheduleSelectionError} from './game-schedule-selection-error';
import {AuthError,checkOrigin,checkCsrf,requireSession,session,readJson,json,hashToken,type AuthDatabase,type AuthEnv} from './auth';
import {groupGameAccess} from './group-game-access';
import {notificationBatch} from './notification-action';
import {gameScheduleWindow,GameScheduleError} from './game-schedule';
import {resolveGameLocalStart,GameLocalTimeError} from './game-time';
import type {Dependencies} from './game-schedule-http';

type Anchor={sport?:string;id:string;series_id:string;organizer_id:string;group_id:string|null;visibility:string;title:string;starts_at:number;ends_at:number;time_zone:string;status:string;version:number;series_exception:number;ordinal:number;original_weekday:number;original_local_date:string;root_version:number;root_status:string;start_time:string;weekdays_mask:number;can_manage?:number};
export const MAX_RESCHEDULE_TARGETS=512;
const targetAuthority=`((g.visibility!='group' AND g.organizer_id=?) OR (g.visibility='group' AND EXISTS(
 SELECT 1 FROM tennis_groups t JOIN group_memberships gm ON gm.group_id=t.id WHERE t.id=g.group_id AND t.status='active'
 AND gm.player_id=? AND gm.status='active' AND (t.owner_id=gm.player_id OR COALESCE(gm.assigned_role,gm.role)='coowner'
 OR (g.organizer_id=gm.player_id AND COALESCE(gm.assigned_role,gm.role)='organizer')))))`;
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Existing occurrences move in court-local calendar days; extension defaults stay unchanged. */
export async function rescheduleGame(request:Request,env:AuthEnv,db:AuthDatabase,origin:string,anchorId:string,action:string,dependencies:Dependencies){
  if(request.method!=='POST')throw new AuthError(405,'Method not allowed.');
  checkOrigin(request,origin);const actor=requireSession(await session(request,db,origin,env));checkCsrf(request,actor);
  const body=await readJson(request,8192);
  if(Object.keys(body).some(k=>!['scope','startLocal','expectedVersion','requestId','planHash','preserveExceptions'].includes(k))||typeof body.scope!=='string'||!['single','weekday','future'].includes(body.scope)||(body.preserveExceptions!==undefined&&typeof body.preserveExceptions!=='boolean')||typeof body.startLocal!=='string'||typeof body.requestId!=='string'||!uuid.test(body.requestId)||!Number.isSafeInteger(body.expectedVersion)||Number(body.expectedVersion)<1)throw new AuthError(400,'Choose a scope, a local start time and the current series version.');
  const preserveExceptions=body.preserveExceptions!==false;
  await dependencies.getGame(anchorId,actor.id);
  const load=()=>db.prepare(`SELECT g.*,m.ordinal,m.original_weekday,m.original_local_date,s.version AS root_version,s.status AS root_status,s.start_time,s.weekdays_mask
    FROM games g JOIN game_schedule_occurrences m ON m.game_id=g.id AND m.series_id=g.series_id JOIN game_schedule_series s ON s.series_id=m.series_id AND s.organizer_id=g.organizer_id WHERE g.id=?`).bind(anchorId).first<Anchor>();
  const anchor=await load();
  if(!anchor)throw new AuthError(409,'Review this series for adoption before rescheduling it.');
  const authorize=async()=>{
    if(requireSession(await session(request,db,origin,env)).id!==actor.id)throw new AuthError(401,'Sign in again.');
    await dependencies.getGame(anchorId,actor.id);
    const current=await load();
    if(!current||(current.visibility==='group'?!(await groupGameAccess(db,current.group_id!,actor.id,current.organizer_id)).canManage:current.organizer_id!==actor.id))throw new AuthError(404,'Game management unavailable.');
  };
  await authorize();
  const requestHash=await hashToken(JSON.stringify({rescheduleSingleV1:true,sport:anchor.sport??'tennis',actor:actor.id,anchorId,seriesId:anchor.series_id,scope:body.scope,startLocal:body.startLocal,expectedVersion:body.expectedVersion,requestId:body.requestId,...(body.scope==='single'?{}:{preserveExceptions})}));
  const replay=async()=>{
    const old=await db.prepare('SELECT request_hash,plan_hash,result_json FROM game_schedule_operations WHERE actor_id=? AND request_id=?').bind(actor.id,body.requestId).first<{request_hash:string;plan_hash:string;result_json:string}>();
    if(!old)return null;
    if(old.request_hash!==requestHash||old.plan_hash!==body.planHash)throw new AuthError(409,'This confirmation ID was already used for another change.');
    await authorize();return json(JSON.parse(old.result_json));
  };
  if(action==='apply'){
    if(typeof body.planHash!=='string'||!/^[a-f0-9]{64}$/.test(body.planHash))throw new AuthError(409,'Review the new date before confirming.');
    const previous=await replay();if(previous)return previous;
  }
  const now=Date.now();
  if(body.expectedVersion!==anchor.root_version)throw new AuthError(409,'The series changed. Review the date again.');
  if(anchor.status!=='scheduled'||anchor.starts_at<=now)throw new AuthError(409,'Choose an upcoming scheduled game.');
  const resolve=(local:string,game:Anchor)=>{
    let resolved:ReturnType<typeof resolveGameLocalStart>;
    try{resolved=resolveGameLocalStart(local,game.time_zone);}catch(error){
      if(error instanceof GameLocalTimeError)throw new GameScheduleError(error.code,error.message,local,game.time_zone);
      throw error;
    }
    const {horizonLocal}=gameScheduleWindow(now,resolved.timeZone);
    if(resolved.startsAt<=now)throw new GameScheduleError('start_in_past','Choose a future start time.',local,resolved.timeZone);
    if(local>horizonLocal)throw new GameScheduleError('outside_schedule_window','Every moved game must fit within the next 26 court-local weeks.',local,resolved.timeZone,horizonLocal);
    const duration=game.ends_at-game.starts_at;
    if(!Number.isSafeInteger(duration)||duration<=0||duration>86400000)throw new AuthError(409,'This game needs duration review.');
    return {newStart:resolved.startsAt,newEnd:resolved.startsAt+duration};
  };
  const requested=resolve(body.startLocal,anchor);
  if(requested.newStart===anchor.starts_at)throw new AuthError(400,'Choose a different date or time.');
  const wall=(epoch:number,zone:string)=>{
    const parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(epoch).map(p=>[p.type,p.value]));
    return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
  };
  const dayShift=(Date.parse(body.startLocal.slice(0,10)+'T00:00Z')-Date.parse(wall(anchor.starts_at,anchor.time_zone).slice(0,10)+'T00:00Z'))/86400000;
  const scopeSql=body.scope==='weekday'?'m.ordinal>=? AND m.original_weekday=?':'m.ordinal>=?';
  const scopeValues=body.scope==='weekday'?[anchor.ordinal,anchor.original_weekday]:[anchor.ordinal];
  let rows:Anchor[]=[anchor];
  const skippedCounts={alreadyCancelled:0,pastOrStarted:0,individualExceptionPreserved:0,unchanged:0,notManaged:0};
  if(body.scope!=='single'){
    rows=(await db.prepare(`SELECT g.*,m.ordinal,m.original_weekday,m.original_local_date,${targetAuthority} AS can_manage FROM game_schedule_occurrences m JOIN games g ON g.id=m.game_id AND g.series_id=m.series_id
      WHERE m.series_id=? AND ${scopeSql} AND g.status='scheduled' AND g.starts_at>? AND (?=0 OR g.series_exception=0 OR g.id=?) ORDER BY m.ordinal LIMIT ?`)
      .bind(actor.id,actor.id,anchor.series_id,...scopeValues,now,preserveExceptions?1:0,anchor.id,MAX_RESCHEDULE_TARGETS+1).all<Anchor>()).results;
    if(rows.length>MAX_RESCHEDULE_TARGETS)throw new ScheduleSelectionError('Too many games for one rescheduling confirmation. Choose a later starting game.',MAX_RESCHEDULE_TARGETS);
    const skipped=await db.prepare(`SELECT SUM(CASE WHEN g.status='cancelled' THEN 1 ELSE 0 END) cancelled,
      SUM(CASE WHEN g.status='scheduled' AND g.starts_at<=? THEN 1 ELSE 0 END) past,
      SUM(CASE WHEN g.status='scheduled' AND g.starts_at>? AND g.series_exception=1 AND g.id!=? AND ?=1 THEN 1 ELSE 0 END) exceptions
      FROM game_schedule_occurrences m JOIN games g ON g.id=m.game_id AND g.series_id=m.series_id WHERE m.series_id=? AND ${scopeSql}`)
      .bind(now,now,anchor.id,preserveExceptions?1:0,anchor.series_id,...scopeValues).first<{cancelled:number|null;past:number|null;exceptions:number|null}>();
    skippedCounts.alreadyCancelled=skipped?.cancelled??0;skippedCounts.pastOrStarted=skipped?.past??0;skippedCounts.individualExceptionPreserved=skipped?.exceptions??0;
  }
  const affected=[];
  for(const game of rows){
    if(body.scope!=='single'&&!game.can_manage){skippedCounts.notManaged++;continue;}
    const current=wall(game.starts_at,game.time_zone);
    const date=new Date(Date.parse(current.slice(0,10)+'T00:00Z')+dayShift*86400000);
    if(!Number.isFinite(date.getTime())||date.toISOString().length!==24)throw new AuthError(400,'Choose a representable calendar date.');
    const local=game.id===anchor.id?body.startLocal:date.toISOString().slice(0,10)+'T'+body.startLocal.slice(11);
    const times=game.id===anchor.id?requested:resolve(local,game);
    if(times.newStart===game.starts_at){skippedCounts.unchanged++;continue;}
    affected.push({id:game.id,title:game.title,oldStart:game.starts_at,oldEnd:game.ends_at,...times,timeZone:game.time_zone,version:game.version,exception:body.scope==='single',ordinal:game.ordinal,originalWeekday:game.original_weekday,originalLocalDate:game.original_local_date});
  }
  if(!affected.length)throw new AuthError(409,'No upcoming games can be changed.');
  if(new Set(affected.map(row=>row.newStart)).size!==affected.length)throw new AuthError(409,'The new dates would create duplicate starts in this series.');
  if(await db.prepare("SELECT g.id FROM games g JOIN json_each(?) proposed ON proposed.value=g.starts_at WHERE g.series_id=? AND g.status='scheduled' AND g.id NOT IN (SELECT value FROM json_each(?)) LIMIT 1")
    .bind(JSON.stringify(affected.map(row=>row.newStart)),anchor.series_id,JSON.stringify(affected.map(row=>row.id))).first())throw new AuthError(409,'Another scheduled game in this series already starts at a proposed time.');
  const repeatPattern={unchanged:true,startTime:anchor.start_time,weekdays:Array.from({length:7},(_,i)=>i+1).filter(day=>Boolean(anchor.weekdays_mask&(1<<(day-1)))),status:anchor.root_status};
  const plan={sport:anchor.sport??'tennis',seriesId:anchor.series_id,anchorId,scope:body.scope,preserveExceptions,expectedVersion:anchor.root_version,nextVersion:anchor.root_version+1,affected,affectedCount:affected.length,skippedCounts,repeatPattern};
  const planHash=await hashToken(JSON.stringify({actor:actor.id,requestHash,plan}));
  if(action==='preview')return json({...plan,planHash});
  if(body.planHash!==planHash)throw new AuthError(409,'The game changed. Review the date again.');
  const operationId=crypto.randomUUID();
  const kind=body.scope==='single'?'reschedule_single':body.scope==='weekday'?'reschedule_weekday':'reschedule_future';
  const result={ok:true,seriesId:anchor.series_id,version:anchor.root_version+1,anchorId,fromOrdinal:anchor.ordinal,originalWeekday:anchor.original_weekday,scope:body.scope,preserveExceptions,changed:affected.length,newStart:requested.newStart,newEnd:requested.newEnd,repeatPattern,
    ...(body.scope==='single'?{}:{targets:affected.map(row=>({id:row.id,version:row.version,newStart:row.newStart,newEnd:row.newEnd}))})};
  try{await notificationBatch(db,actor.id,[
    db.prepare(`UPDATE game_schedule_series SET version=CASE WHEN version=? AND (SELECT COUNT(*) FROM game_schedule_operations WHERE actor_id=? AND kind IN ('reschedule_single','reschedule_weekday','reschedule_future') AND created_at>?)<10 THEN version+1 ELSE NULL END,updated_at=? WHERE series_id=?`).bind(anchor.root_version,actor.id,now-60000,now,anchor.series_id),
    db.prepare('INSERT INTO game_schedule_operations(id,series_id,actor_id,request_id,request_hash,plan_hash,kind,expected_version,result_version,result_json,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)').bind(operationId,anchor.series_id,actor.id,body.requestId,requestHash,planHash,kind,anchor.root_version,anchor.root_version+1,JSON.stringify(result),now),
    db.prepare('INSERT INTO game_schedule_management_context(id,operation_id,session_hash) VALUES (1,?,?)').bind(operationId,actor.token_hash),
    ...affected.map(row=>db.prepare('INSERT INTO game_schedule_reschedule_targets(operation_id,game_id,expected_version,starts_at,ends_at) VALUES (?,?,?,?,?)').bind(operationId,row.id,row.version,row.newStart,row.newEnd)),
    ...(body.scope==='single'?[]:[db.prepare("UPDATE game_schedule_management_context SET phase='apply' WHERE id=1 AND operation_id=?").bind(operationId)]),
    db.prepare('DELETE FROM game_schedule_management_context WHERE id=1'),
  ]);}catch{
    const previous=await replay();if(previous)return previous;
    throw new AuthError(409,'The game, series or permissions changed. No partial changes were saved; review again.');
  }
  return json(result,201);
}
