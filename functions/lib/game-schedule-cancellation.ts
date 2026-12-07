import {ScheduleSelectionError} from './game-schedule-selection-error';
import {AuthError,checkOrigin,checkCsrf,requireSession,session,readJson,json,hashToken,type AuthDatabase,type AuthEnv} from './auth';
import {groupGameAccess} from './group-game-access';
import {notificationBatch} from './notification-action';
import {planSeriesWeekdayStop,type SeriesScheduleState} from './game-schedule-lifecycle';
import type {Dependencies} from './game-schedule-http';

// A bounded confirmation, not a lifetime-series limit. Never silently truncate.
export const MAX_SCHEDULE_CANCEL_TARGETS=512;
type Root={series_id:string;version:number;status:'active'|'closed';origin_local_date:string;start_time:string;time_zone:string;duration_minutes:number;weekdays_mask:number;covered_weeks:number;coverage_end_local_date:string;last_ordinal:number};
type Anchor={sport?:string;id:string;series_id:string;organizer_id:string;group_id:string|null;visibility:string;title:string;time_zone:string;ordinal:number;original_weekday:number};
type Target={id:string;title:string;starts_at:number;ends_at:number;time_zone:string;version:number;series_exception:number;ordinal:number;original_weekday:number;original_local_date:string;can_manage:number};
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
// Source-controlled aliases only; no request input is interpolated as SQL.
const targetAuthority=`((g.visibility!='group' AND g.organizer_id=?) OR (g.visibility='group' AND EXISTS(
 SELECT 1 FROM tennis_groups t JOIN group_memberships gm ON gm.group_id=t.id WHERE t.id=g.group_id AND t.status='active'
 AND gm.player_id=? AND gm.status='active' AND (t.owner_id=gm.player_id OR COALESCE(gm.assigned_role,gm.role)='coowner'
 OR (g.organizer_id=gm.player_id AND COALESCE(gm.assigned_role,gm.role)='organizer')))))`;

/** Local adapter only; the caller enforces the localhost test gate. */
export async function cancelSchedule(request:Request,env:AuthEnv,db:AuthDatabase,origin:string,anchorId:string,action:string,dependencies:Dependencies){
  if(request.method!=='POST')throw new AuthError(405,'Method not allowed.');
  checkOrigin(request,origin);const actor=requireSession(await session(request,db,origin,env));checkCsrf(request,actor);
  const body=await readJson(request,8192);
  if(Object.keys(body).some(k=>!['scope','expectedVersion','requestId','planHash'].includes(k))||typeof body.scope!=='string'||!['single','weekday','future'].includes(body.scope)||typeof body.requestId!=='string'||!uuid.test(body.requestId)||!Number.isSafeInteger(body.expectedVersion)||Number(body.expectedVersion)<1)throw new AuthError(400,'Choose a cancellation scope and current series version.');
  await dependencies.getGame(anchorId,actor.id);
  const anchor=await db.prepare('SELECT g.sport,g.id,g.series_id,g.organizer_id,g.visibility,g.group_id,g.title,g.time_zone,m.ordinal,m.original_weekday FROM games g JOIN game_schedule_occurrences m ON m.game_id=g.id AND m.series_id=g.series_id WHERE g.id=?').bind(anchorId).first<Anchor>();
  if(!anchor)throw new AuthError(409,'Review this series for adoption before using recurring cancellation.');
  const authorize=async()=>{
    if(requireSession(await session(request,db,origin,env)).id!==actor.id)throw new AuthError(401,'Sign in again.');
    await dependencies.getGame(anchorId,actor.id);
    if(anchor.visibility==='group'?!(await groupGameAccess(db,anchor.group_id!,actor.id,anchor.organizer_id)).canManage:anchor.organizer_id!==actor.id)throw new AuthError(404,'Game management unavailable.');
  };
  await authorize();
  const requestHash=await hashToken(JSON.stringify({cancelV1:true,sport:anchor.sport??'tennis',actor:actor.id,anchorId,seriesId:anchor.series_id,scope:body.scope,expectedVersion:body.expectedVersion,requestId:body.requestId}));
  const replay=async()=>{
    const previous=await db.prepare('SELECT request_hash,plan_hash,result_json FROM game_schedule_operations WHERE actor_id=? AND request_id=?').bind(actor.id,body.requestId).first<{request_hash:string;plan_hash:string;result_json:string}>();
    if(!previous)return null;
    if(previous.request_hash!==requestHash||previous.plan_hash!==body.planHash)throw new AuthError(409,'This confirmation ID was already used for a different change.');
    await authorize();return json(JSON.parse(previous.result_json));
  };
  if(action==='apply'){
    if(typeof body.planHash!=='string'||!/^[a-f0-9]{64}$/.test(body.planHash))throw new AuthError(409,'Review the cancellations before confirming.');
    const previous=await replay();if(previous)return previous;
  }
  const root=await db.prepare('SELECT * FROM game_schedule_series WHERE series_id=?').bind(anchor.series_id).first<Root>();
  if(!root||body.expectedVersion!==root.version)throw new AuthError(409,'The series changed. Review the cancellations again.');
  const now=Date.now(),weekdays=Array.from({length:7},(_,i)=>i+1).filter(day=>Boolean(root.weekdays_mask & (1<<(day-1))));
  let remaining=weekdays,nextStatus=root.status;
  if(body.scope==='weekday'){
    const state:SeriesScheduleState={seriesId:root.series_id,version:root.version,status:root.status,originLocalDate:root.origin_local_date,startTime:root.start_time,timeZone:root.time_zone,durationMinutes:root.duration_minutes,weekdays,coveredWeeks:root.covered_weeks,coverageEndLocalDate:root.coverage_end_local_date,lastOrdinal:root.last_ordinal};
    const delta=planSeriesWeekdayStop(state,{ordinal:anchor.ordinal,originalWeekday:anchor.original_weekday});
    remaining=[...delta.weekdays];nextStatus=delta.status;
  }else if(body.scope==='future')nextStatus='closed';
  const where=body.scope==='single'?'m.game_id=?':body.scope==='weekday'?'m.ordinal>=? AND m.original_weekday=?':'m.ordinal>=?';
  const scopeValues=body.scope==='single'?[anchorId]:body.scope==='weekday'?[anchor.ordinal,anchor.original_weekday]:[anchor.ordinal];
  const candidates=(await db.prepare(`SELECT g.id,g.title,g.starts_at,g.ends_at,g.time_zone,g.version,g.series_exception,m.ordinal,m.original_weekday,m.original_local_date,${targetAuthority} AS can_manage
    FROM game_schedule_occurrences m JOIN games g ON g.id=m.game_id AND g.series_id=m.series_id
    WHERE m.series_id=? AND ${where} AND g.status='scheduled' AND g.starts_at>? ORDER BY m.ordinal LIMIT ?`)
    .bind(actor.id,actor.id,root.series_id,...scopeValues,now,MAX_SCHEDULE_CANCEL_TARGETS+1).all<Target>()).results;
  if(candidates.length>MAX_SCHEDULE_CANCEL_TARGETS)throw new ScheduleSelectionError('Too many upcoming games for one confirmation. Choose a later starting game and review the smaller selection.',MAX_SCHEDULE_CANCEL_TARGETS);
  const selected=candidates.filter(row=>Boolean(row.can_manage));
  const skipped=await db.prepare(`SELECT SUM(CASE WHEN g.status='cancelled' THEN 1 ELSE 0 END) AS cancelled,SUM(CASE WHEN g.status='scheduled' AND g.starts_at<=? THEN 1 ELSE 0 END) AS past
    FROM game_schedule_occurrences m JOIN games g ON g.id=m.game_id AND g.series_id=m.series_id WHERE m.series_id=? AND ${where}`)
    .bind(now,root.series_id,...scopeValues).first<{cancelled:number|null;past:number|null}>();
  const mask=remaining.reduce((value,day)=>value | (1<<(day-1)),0);
  if(!selected.length&&mask===root.weekdays_mask&&nextStatus===root.status)throw new AuthError(409,'No upcoming games or active repeat pattern can be changed.');
  const affected=selected.map(row=>({id:row.id,title:row.title,startsAt:new Date(row.starts_at).toISOString(),endsAt:new Date(row.ends_at).toISOString(),timeZone:row.time_zone,version:row.version,exception:Boolean(row.series_exception),ordinal:row.ordinal,originalWeekday:row.original_weekday,originalLocalDate:row.original_local_date}));
  const skippedCounts={alreadyCancelled:skipped?.cancelled??0,pastOrStarted:skipped?.past??0,notManaged:candidates.length-selected.length};
  const pattern={weekdays:remaining,status:nextStatus};
  const plan={sport:anchor.sport??'tennis',seriesId:root.series_id,anchorId,scope:body.scope,expectedVersion:root.version,nextVersion:root.version+1,affected,affectedCount:affected.length,skippedCounts,includesExceptions:true,pattern};
  const planHash=await hashToken(JSON.stringify({actor:actor.id,requestHash,root,plan}));
  if(action==='preview')return json({...plan,planHash});
  if(body.planHash!==planHash)throw new AuthError(409,'The games or repeat pattern changed. Review the cancellations again.');
  const kind=body.scope==='single'?'cancel_single':body.scope==='weekday'?'stop_weekday':'close';
  const operationId=crypto.randomUUID();
  const firstDate=selected[0]?new Intl.DateTimeFormat('en-US',{timeZone:anchor.time_zone,dateStyle:'medium'}).format(selected[0].starts_at):null;
  const noticeText=`The series “${anchor.title}” was cancelled${firstDate?` starting ${firstDate}`:''}. ${selected.length?`${selected.length} future game${selected.length===1?'':'s'} were removed from the schedule.`:'Its future games were removed from the schedule.'}`;
  const result={ok:true,seriesId:root.series_id,version:root.version+1,anchorId,fromOrdinal:anchor.ordinal,originalWeekday:anchor.original_weekday,changed:selected.length,pattern,...(kind==='close'&&anchor.group_id?{groupId:anchor.group_id,noticeText}:{})};
  const statements=[
    db.prepare(`UPDATE game_schedule_series SET version=CASE WHEN version=? AND (SELECT COUNT(*) FROM game_schedule_operations WHERE actor_id=? AND kind IN ('cancel_single','stop_weekday','close') AND created_at>?)<10 THEN version+1 ELSE NULL END,
      weekdays_mask=?,status=?,updated_at=? WHERE series_id=?`).bind(root.version,actor.id,now-60000,mask,nextStatus,now,root.series_id),
    db.prepare('INSERT INTO game_schedule_operations(id,series_id,actor_id,request_id,request_hash,plan_hash,kind,expected_version,result_version,result_json,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)').bind(operationId,root.series_id,actor.id,body.requestId,requestHash,planHash,kind,root.version,root.version+1,JSON.stringify(result),now),
    db.prepare('INSERT INTO game_schedule_management_context(id,operation_id,session_hash) VALUES (1,?,?)').bind(operationId,actor.token_hash),
    ...selected.map(row=>db.prepare('INSERT INTO game_schedule_cancel_targets(operation_id,game_id,expected_version) VALUES (?,?,?)').bind(operationId,row.id,row.version)),
    db.prepare('DELETE FROM game_schedule_management_context WHERE id=1'),
  ];
  try{await notificationBatch(db,actor.id,statements);}catch{
    const previous=await replay();if(previous)return previous;
    throw new AuthError(409,'The series, games or permissions changed. No partial cancellations were saved; review again.');
  }
  return json(result,201);
}
