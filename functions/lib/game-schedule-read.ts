import {SignJWT,jwtVerify} from 'jose';
import {AuthError,hashToken,json,requireSession,session,type AuthDatabase,type AuthEnv} from './auth';
import {groupGameAccess} from './group-game-access';
import type {Dependencies} from './game-schedule-http';

export const SERIES_MANAGEMENT_PAGE_SIZE=20;
type Root={sport?:string;series_id:string;organizer_id:string;version:number;status:string;origin_local_date:string;start_time:string;time_zone:string;duration_minutes:number;weekdays_mask:number;covered_weeks:number;coverage_end_local_date:string;last_ordinal:number;anchor_visibility:string;anchor_group_id:string|null};
type Row={id:string;title:string;starts_at:number;ends_at:number;time_zone:string;status:string;version:number;series_exception:number;ordinal:number;original_week:number;original_weekday:number;original_local_date:string;capacity:number;player_count:number};
type Counts={storedOccurrences:number;scheduled:number;cancelled:number;upcoming:number;pastOrStarted:number;exceptions:number;firstOriginalLocalDate:string|null;lastOriginalLocalDate:string|null};
// Shared source-controlled aliases only. A root URL never grants row authority.
const visible=`g.organizer_id=s.organizer_id AND owner.status='active' AND ((g.visibility!='group' AND g.organizer_id=?) OR (g.visibility='group' AND EXISTS(
 SELECT 1 FROM tennis_groups t JOIN group_memberships gm ON gm.group_id=t.id JOIN players actor ON actor.id=gm.player_id AND actor.status='active'
 WHERE t.id=g.group_id AND t.status='active' AND gm.player_id=? AND gm.status='active'
 AND (t.owner_id=gm.player_id OR COALESCE(gm.assigned_role,gm.role)='coowner' OR (g.organizer_id=gm.player_id AND COALESCE(gm.assigned_role,gm.role)='organizer')))))
 AND NOT EXISTS(SELECT 1 FROM game_join_requests decision WHERE decision.game_id=g.id AND decision.player_id=? AND decision.status='rejected'
  AND NOT EXISTS(SELECT 1 FROM player_game_invitations reinvite WHERE reinvite.game_id=g.id AND reinvite.recipient_id=decision.player_id AND reinvite.sender_id=g.organizer_id AND reinvite.created_at>decision.updated_at))`;
const joins='FROM game_schedule_occurrences m JOIN games g ON g.id=m.game_id AND g.series_id=m.series_id JOIN game_schedule_series s ON s.series_id=m.series_id JOIN players owner ON owner.id=g.organizer_id';

async function cursorKey(env:AuthEnv,origin:string){
  const local=['localhost','127.0.0.1','[::1]'].includes(new URL(origin).hostname);
  const secret=env.AUTH_RATE_LIMIT_SECRET?.trim();
  if(!secret&&!local)throw new AuthError(503,'Series pagination is unavailable.');
  return new TextEncoder().encode(await hashToken('series-management-cursor-v1:'+(secret??'localhost-only-development')));
}
function wall(epoch:number,zone:string){
  const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(epoch).map(v=>[v.type,v.value]));
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}

/** Local management reads only. General client projections remain a separate gate. */
export async function readSchedule(request:Request,env:AuthEnv,db:AuthDatabase,origin:string,anchorId:string,dependencies:Dependencies){
  if(request.method!=='GET')throw new AuthError(405,'Method not allowed.');
  const actor=requireSession(await session(request,db,origin,env));
  const params=new URL(request.url).searchParams;
  if([...params.keys()].some(k=>!['cursor','filter'].includes(k))||['cursor','filter'].some(k=>params.getAll(k).length>1))throw new AuthError(400,'Choose a valid series page.');
  const filter=params.get('filter')??'all';
  if(!['all','upcoming'].includes(filter))throw new AuthError(400,'Choose all games or upcoming games.');
  await dependencies.getGame(anchorId,actor.id);
  if(!await db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='game_schedule_series'").first())throw new AuthError(409,'Series management is not available on this server.');
  const load=()=>db.prepare(`SELECT s.*,g.sport,g.visibility AS anchor_visibility,g.group_id AS anchor_group_id FROM game_schedule_series s JOIN games g ON g.series_id=s.series_id AND g.organizer_id=s.organizer_id JOIN game_schedule_occurrences anchor ON anchor.game_id=g.id AND anchor.series_id=s.series_id WHERE g.id=?`).bind(anchorId).first<Root>();
  const authorize=async()=>{
    if(requireSession(await session(request,db,origin,env)).id!==actor.id)throw new AuthError(401,'Sign in again.');
    await dependencies.getGame(anchorId,actor.id);
    const current=await load();
    if(!current)throw new AuthError(409,'Review this series for adoption before using lifetime management.');
    if(current.anchor_visibility==='group'?!(await groupGameAccess(db,current.anchor_group_id!,actor.id,current.organizer_id)).canManage:current.organizer_id!==actor.id)throw new AuthError(404,'Game management unavailable.');
    return current;
  };
  const root=await authorize(),now=Date.now();
  let asOf=now,after=0;
  const token=params.get('cursor');
  if(token!==null){
    if(!token||token.length>2048)throw new AuthError(400,'Invalid series cursor. Refresh the series.');
    let payload;
    try{({payload}=await jwtVerify(token,await cursorKey(env,origin),{algorithms:['HS256'],issuer:origin,audience:'series-management',subject:actor.id,currentDate:new Date(now),requiredClaims:['exp','iat']}));}
    catch{throw new AuthError(400,'Invalid or expired series cursor. Refresh the series.');}
    if(payload.kind!=='series-page-v1'||payload.anchorId!==anchorId||payload.seriesId!==root.series_id||payload.filter!==filter||!Number.isSafeInteger(payload.after)||Number(payload.after)<1||Number(payload.after)>root.last_ordinal||!Number.isSafeInteger(payload.asOf)||Number(payload.asOf)>now||Number(payload.asOf)<now-900000)throw new AuthError(400,'This cursor belongs to a different series page.');
    if(payload.version!==root.version)throw new AuthError(409,'The series changed. Refresh from its first page.');
    asOf=Number(payload.asOf);after=Number(payload.after);
  }
  const counts=await db.prepare(`SELECT COUNT(*) AS storedOccurrences,
    COALESCE(SUM(g.status='scheduled'),0) AS scheduled,COALESCE(SUM(g.status='cancelled'),0) AS cancelled,
    COALESCE(SUM(g.status='scheduled' AND g.starts_at>?),0) AS upcoming,
    COALESCE(SUM(g.status='scheduled' AND g.starts_at<=?),0) AS pastOrStarted,
    COALESCE(SUM(g.series_exception=1),0) AS exceptions,MIN(m.original_local_date) AS firstOriginalLocalDate,MAX(m.original_local_date) AS lastOriginalLocalDate
    ${joins} WHERE m.series_id=? AND ${visible}`).bind(asOf,asOf,root.series_id,actor.id,actor.id,actor.id).first<Counts>();
  const rows=(await db.prepare(`SELECT g.id,g.title,g.starts_at,g.ends_at,g.time_zone,g.status,g.version,g.series_exception,m.ordinal,m.original_week,m.original_weekday,m.original_local_date,
    COALESCE(g.event_capacity,g.capacity) AS capacity,(SELECT COALESCE(SUM(1+gp.guest_count),0) FROM game_participants gp WHERE gp.game_id=g.id) AS player_count
    ${joins} WHERE m.series_id=? AND ${visible} AND m.ordinal>? AND (?='all' OR (g.status='scheduled' AND g.starts_at>?)) ORDER BY m.ordinal LIMIT ?`)
    .bind(root.series_id,actor.id,actor.id,actor.id,after,filter,asOf,SERIES_MANAGEMENT_PAGE_SIZE+1).all<Row>()).results;
  // D1 reads can span a concurrent write. Never return a page mixing revisions
  // or a role/session revoked while its aggregate/rows were being loaded.
  const current=await authorize();
  if(current.version!==root.version)throw new AuthError(409,'The series changed while loading. Refresh from its first page.');
  const shown=rows.slice(0,SERIES_MANAGEMENT_PAGE_SIZE);
  const nextCursor=rows.length>SERIES_MANAGEMENT_PAGE_SIZE?await new SignJWT({kind:'series-page-v1',anchorId,seriesId:root.series_id,version:root.version,filter,asOf,after:shown[shown.length-1].ordinal})
    .setProtectedHeader({alg:'HS256'}).setIssuer(origin).setAudience('series-management').setSubject(actor.id).setIssuedAt(Math.floor(asOf/1000)).setExpirationTime(Math.floor(asOf/1000)+900).sign(await cursorKey(env,origin)):null;
  const editableAt=Date.now();
  return json({seriesId:root.series_id,version:root.version,filter,asOf:new Date(asOf).toISOString(),pageSize:SERIES_MANAGEMENT_PAGE_SIZE,
    summary:{sport:root.sport??'tennis',status:root.status,originLocalDate:root.origin_local_date,startTime:root.start_time,timeZone:root.time_zone,durationMinutes:root.duration_minutes,
      weekdays:Array.from({length:7},(_,i)=>i+1).filter(day=>Boolean(root.weekdays_mask&(1<<(day-1)))),coveredWeeks:root.covered_weeks,coverageEndLocalDate:root.coverage_end_local_date,...counts},
    games:shown.map(row=>({id:row.id,title:row.title,startsAt:new Date(row.starts_at).toISOString(),endsAt:new Date(row.ends_at).toISOString(),startLocal:wall(row.starts_at,row.time_zone),timeZone:row.time_zone,status:row.status,version:row.version,exception:Boolean(row.series_exception),
      original:{ordinal:row.ordinal,week:row.original_week,weekday:row.original_weekday,localDate:row.original_local_date},playerCount:row.player_count,capacity:row.capacity,editable:row.status==='scheduled'&&row.starts_at>editableAt})),nextCursor,
    compatibility:{legacyManagementAvailable:false,labels:'original-lifetime-position'}});
}
