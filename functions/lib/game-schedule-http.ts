import {AuthError, checkCsrf, checkOrigin, hashToken, json, readJson, requireSession, session,
  type AuthDatabase, type AuthEnv, type Session, type AuthStatement} from './auth';
import {gameSchedulingCapabilities, gameSchedulePreviewPage} from './game-schedule-contract';
import {planGameSchedule, type GameSchedulePlan} from './game-schedule';
import {planSeriesExtension, type SeriesScheduleState} from './game-schedule-lifecycle';
import {groupGameAccess} from './group-game-access';
import {adoptLegacySchedule} from './game-schedule-adoption';
import {cancelSchedule} from './game-schedule-cancellation';
import {rescheduleGame} from './game-schedule-reschedule';
import {readSchedule} from './game-schedule-read';

export type Details = {
  sport?: 'tennis'|'pickleball';
  groupId: string|null; visibility: 'public'|'unlisted'|'group'; joinPolicy: 'approval'|'instant';
  court: {id: string; name: string; lat: number; lon: number; access: 'public'|'unknown'};
  title: string; notes: string; duration: number; courtCount: number; perCourt: number;
  format: 'singles'|'doubles'; capacity: number; skill: string;
};
export type Dependencies = {
  validate(body: Record<string,unknown>, actor: string): Promise<Details>;
  getGame(id: string, actor: string): Promise<unknown>;
  createLegacy(body: Record<string,unknown>): Promise<Response>;
  validateSaved(value: unknown, actor: string, requestId: string): Promise<Details>;
};
type LocalEnv = AuthEnv & {RECURRING_SCHEDULE_LOCAL_TEST?: string; RECURRING_SCHEDULE_PREVIEW_ENABLED?: string; RECURRING_SCHEDULE_PRODUCTION_ENABLED?: string};
type Operation = {request_hash: string; plan_hash: string; result_json: string};
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Preview enablement is explicit and cannot enable Production or arbitrary origins.
const HOSTED_PREVIEW_ORIGIN = 'https://feature-play-together.opencourts.pages.dev';
function hostedPreview(request: Request, env: LocalEnv, origin: string) {
  return env.RECURRING_SCHEDULE_PREVIEW_ENABLED === 'true' &&
    env.PLAY_TOGETHER_ENVIRONMENT === 'development' && env.CF_PAGES_BRANCH === 'feature/play-together' &&
    origin === HOSTED_PREVIEW_ORIGIN && new URL(request.url).origin === HOSTED_PREVIEW_ORIGIN;
}
const HOSTED_PRODUCTION_ORIGIN = 'https://opencourts.us';
function hostedProduction(request: Request, env: LocalEnv, origin: string) {
  return env.RECURRING_SCHEDULE_PRODUCTION_ENABLED === 'true' &&
    env.PLAY_TOGETHER_ENVIRONMENT === 'production' && env.PLAY_TOGETHER_PRODUCTION_ENABLED === 'true' &&
    env.CF_PAGES_BRANCH === 'main' && origin === HOSTED_PRODUCTION_ORIGIN &&
    new URL(request.url).origin === HOSTED_PRODUCTION_ORIGIN;
}
function localTest(request: Request, env: LocalEnv, origin: string) {
  const local = (host: string) => host === 'localhost' || host === '127.0.0.1' || host === '[::1]';
  return env.RECURRING_SCHEDULE_LOCAL_TEST === 'true' && local(new URL(request.url).hostname) && local(new URL(origin).hostname);
}
async function schemaReady(db: AuthDatabase) {
  const tables = await db.prepare(`SELECT COUNT(DISTINCT name) AS count FROM sqlite_master
    WHERE type='table' AND name IN ('game_schedule_series','game_schedule_occurrences','game_schedule_operations',
      'game_schedule_management_context','game_schedule_cancel_targets','game_schedule_archive_context',
      'game_schedule_transfer_context','game_schedule_reschedule_targets')`).first<{count:number}>();
  const gameColumns = await db.prepare('PRAGMA table_info(games)').all<{name:string}>();
  const notificationColumns = await db.prepare('PRAGMA table_info(game_notifications)').all<{name:string}>();
  return tables?.count === 8 && gameColumns.results.some(column => column.name === 'removed_from_schedule_at') &&
    notificationColumns.results.some(column => column.name === 'expires_at');
}
function canonical(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).sort(([a],[b]) => a.localeCompare(b)).map(([k,v]) => [k,canonical(v)]));
  return value;
}
function submission(body: Record<string, unknown>) {
  const {planHash: _confirmation, ...input} = body;
  const rule = input.schedule;
  if (rule && typeof rule === 'object' && !Array.isArray(rule)) {
    const r = rule as Record<string, unknown>;
    if (Array.isArray(r.weekdays) && r.weekdays.every(day => typeof day === 'number')) input.schedule = {...r, weekdays: [...r.weekdays].sort((a,b) => a-b)};
  }
  return canonical(input);
}
async function confirmation(actor: string, requestHash: string, details: Details, plan: GameSchedulePlan) {
  // The display cutoff advances with time; it is revalidated, never hashed.
  const {horizonLocal: _cutoff, ...stablePlan} = plan;
  return hashToken(JSON.stringify(canonical({version: 1, actor, requestHash, details, plan: stablePlan})));
}
function position(url: URL) {
  const values = url.searchParams.getAll('afterOrdinal');
  if (values.length > 1 || [...url.searchParams.keys()].some(k => k !== 'afterOrdinal')) throw new AuthError(400, 'Choose a valid preview position.');
  if (!values.length) return 0;
  if (!/^(0|[1-9][0-9]*)$/.test(values[0]) || !Number.isSafeInteger(Number(values[0]))) throw new AuthError(400, 'Choose a valid preview position.');
  return Number(values[0]);
}

function occurrenceWrites(db:AuthDatabase,actor:Session,organizerId:string,details:Details,occurrences:GameSchedulePlan['occurrences'],timeZone:string,seriesId:string|null,ids:string[],requestId:string,gameHash:string,now:number,rateLimited:boolean):AuthStatement[]{
  const statements:AuthStatement[]=[];
  for (const [index, occurrence] of occurrences.entries()) {
    // A denied conditional INSERT...SELECT would silently succeed with zero rows.
    // Force a NOT NULL failure instead so D1 rolls the entire batch back.
    statements.push(db.prepare(`INSERT INTO games(sport,id,organizer_id,visibility,group_id,title,court_id,court_name,court_lat,court_lon,court_access,starts_at,ends_at,time_zone,format,capacity,skill_preference,notes,request_id,request_hash,created_at,updated_at,join_policy,court_count,event_capacity,series_id,series_week,series_weeks)
      VALUES (?,?,CASE WHEN EXISTS(SELECT 1 FROM auth_sessions s JOIN players p ON p.id=s.player_id WHERE p.id=? AND p.status='active' AND s.token_hash=? AND s.revoked_at IS NULL AND s.expires_at>?)
        AND EXISTS(SELECT 1 FROM players WHERE id=? AND status='active')
        AND (? IS NULL OR EXISTS(SELECT 1 FROM tennis_groups t JOIN group_memberships m ON m.group_id=t.id WHERE t.id=? AND t.status='active' AND m.player_id=? AND m.status='active' AND (t.owner_id=m.player_id OR (COALESCE(m.assigned_role,m.role)='coowner' OR (COALESCE(m.assigned_role,m.role)='organizer' AND m.player_id=?)))))
        AND (? > 0 OR (SELECT COUNT(*) FROM games WHERE organizer_id=? AND created_at>? AND (series_id IS NULL OR series_id=id))<10)
        THEN ? ELSE NULL END,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,NULL,NULL)`)
      .bind(details.sport??'tennis',ids[index], actor.id, actor.token_hash, now, organizerId, details.groupId, details.groupId, actor.id, organizerId, rateLimited ? index : 1, organizerId, now-60000, organizerId,
        details.visibility, details.groupId, details.title, details.court.id, details.court.name, details.court.lat, details.court.lon, details.court.access,
        occurrence.startsAt, occurrence.endsAt, timeZone, details.format, details.perCourt, details.skill, details.notes, index === 0 ? requestId : crypto.randomUUID(), gameHash, now, now, details.joinPolicy, details.courtCount, details.capacity, seriesId));
    statements.push(db.prepare('INSERT INTO game_participants(game_id,player_id,joined_at) VALUES (?,?,?)').bind(ids[index], organizerId, now));
    if (seriesId) statements.push(db.prepare('INSERT INTO game_schedule_occurrences(game_id,series_id,ordinal,original_week,original_weekday,original_local_date) VALUES (?,?,?,?,?,?)').bind(ids[index], seriesId, occurrence.ordinal, occurrence.week, occurrence.originalWeekday, occurrence.startLocal.slice(0,10)));
  }
  return statements;
}

export async function gameScheduleHttp(request: Request, env: LocalEnv, db: AuthDatabase, origin: string, path: string, dependencies: Dependencies): Promise<Response|null> {
  const hosted = hostedPreview(request, env, origin) || hostedProduction(request, env, origin);
  if (path === 'scheduling-capabilities' && request.method === 'GET') {
    requireSession(await session(request, db, origin, env));
    return json({...gameSchedulingCapabilities(hosted && await schemaReady(db)),supportedSports:(await db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='player_sport_preferences'").first())?['tennis','pickleball']:['tennis']});
  }
  if (!localTest(request, env, origin) && !(hosted && await schemaReady(db))) return null;
  const management = path.match(/^([0-9a-f-]{36})\/series\/schedule$/i);
  if (management) return readSchedule(request,env,db,origin,management[1],dependencies);
  const reschedule = path.match(/^([0-9a-f-]{36})\/series\/reschedule\/(preview|apply)$/i);
  if (reschedule) return rescheduleGame(request,env,db,origin,reschedule[1],reschedule[2].toLowerCase(),dependencies);
  const cancellation = path.match(/^([0-9a-f-]{36})\/series\/cancel\/(preview|apply)$/i);
  if (cancellation) return cancelSchedule(request,env,db,origin,cancellation[1],cancellation[2].toLowerCase(),dependencies);
  const adoption = path.match(/^([0-9a-f-]{36})\/series\/adopt\/(preview|apply)$/i);
  if (adoption) return adoptLegacySchedule(request,env,db,origin,adoption[1],adoption[2].toLowerCase(),dependencies);
  const extension = path.match(/^([0-9a-f-]{36})\/series\/extend\/(preview|apply)$/i);
  if (extension) return extendSchedule(request, env, db, origin, extension[1], extension[2].toLowerCase(), dependencies);
  const preview = path === 'schedule-preview';
  if ((!preview && path !== '') || request.method !== 'POST') return null;
  checkOrigin(request, origin);
  const actor = requireSession(await session(request, db, origin, env));
  checkCsrf(request, actor);
  // Consume the bounded stream once. Cloning before an oversized-body rejection
  // can leave an unread tee branch and make awaited cancellation hang.
  const body = await readJson(request, 8192);
  if (!preview && !Object.hasOwn(body, 'schedule')) return dependencies.createLegacy(body);
  if (!actor.display_name.trim()) throw new AuthError(403, 'Complete your player display name in Account before creating a game.');
  if (typeof body.requestId !== 'string' || !uuid.test(body.requestId)) throw new AuthError(400, 'Invalid submission ID.');
  if(body.sport==='pickleball'&&env.PICKLEBALL_CREATION_ENABLED==='false')throw new AuthError(403,'New pickleball activities are temporarily disabled.');
  if (!Object.hasOwn(body, 'schedule')) throw new AuthError(400, 'Choose a weekly schedule.');
  const now = Date.now();
  const requestHash = await hashToken(JSON.stringify({actor: actor.id, createV1: submission(body)}));
  const replay = async (): Promise<Response|null> => {
    const operation = await db.prepare('SELECT request_hash,plan_hash,result_json FROM game_schedule_operations WHERE actor_id=? AND request_id=?').bind(actor.id, body.requestId).first<Operation>();
    if (operation) {
      if (operation.request_hash !== requestHash || operation.plan_hash !== body.planHash) throw new AuthError(409, 'This submission ID was already used for a different confirmation.');
      const result = JSON.parse(operation.result_json) as {gameId: string; series: unknown};
      if(requireSession(await session(request,db,origin,env)).id!==actor.id)throw new AuthError(401,'Sign in again.');
      // Recheck current visibility/membership before revealing a private result.
      return json({game: await dependencies.getGame(result.gameId, actor.id), series: result.series});
    }
    const single = await db.prepare('SELECT id,request_hash FROM games WHERE organizer_id=? AND request_id=?').bind(actor.id, body.requestId).first<{id: string; request_hash: string}>();
    if (!single) return null;
    const hash = await hashToken(JSON.stringify({requestHash, planHash: body.planHash}));
    if (single.request_hash !== hash) throw new AuthError(409, 'This submission ID was already used for a different confirmation.');
    if(requireSession(await session(request,db,origin,env)).id!==actor.id)throw new AuthError(401,'Sign in again.');
    return json({game: await dependencies.getGame(single.id, actor.id), series: null});
  };
  if (!preview) {
    if (typeof body.planHash !== 'string' || !/^[a-f0-9]{64}$/.test(body.planHash)) throw new AuthError(409, 'Preview the dates before confirming.');
    const prior = await replay();
    if (prior) return prior;
  }
  const details = await dependencies.validate(body, actor.id);
  const plan = planGameSchedule(body, now);
  const planHash = await confirmation(actor.id, requestHash, details, plan);
  if (preview) {
    const after = position(new URL(request.url));
    if ((after > 0 || body.planHash !== undefined) && body.planHash !== planHash) throw new AuthError(409, 'The preview changed. Review the dates again.');
    return json({...gameSchedulePreviewPage(plan, after), planHash});
  }
  if (body.planHash !== planHash) throw new AuthError(409, 'The preview changed. Review the dates again.');

  const id = crypto.randomUUID();
  const ids = plan.occurrences.map((_,i) => i === 0 ? id : crypto.randomUUID());
  const series = plan.isSeries ? {sport:details.sport??'tennis',id, version: 1, totalOccurrences: plan.totalOccurrences, weeks: plan.weeks, weekdays: plan.weekdays, coverageEndLocalDate: plan.coverageEndLocalDate} : null;
  const result = {gameId: id, series};
  const gameHash = await hashToken(JSON.stringify({requestHash, planHash}));
  const statements = [];
  if (plan.isSeries) {
    statements.push(db.prepare(`INSERT INTO game_schedule_series(series_id,organizer_id,version,status,origin_local_date,start_time,time_zone,duration_minutes,weekdays_mask,covered_weeks,coverage_end_local_date,last_ordinal,template_json,created_at,updated_at)
      VALUES (?,?,1,'active',?,?,?,?,?,?,?,?,?,?,?)`).bind(id, actor.id, plan.startLocal.slice(0,10), plan.startLocal.slice(11), plan.timeZone, plan.durationMinutes, plan.weekdays.reduce((mask,day) => mask | (1 << (day-1)), 0), plan.weeks, plan.coverageEndLocalDate, plan.totalOccurrences, JSON.stringify({version: 1, ...details}), now, now));
  }
  statements.push(...occurrenceWrites(db,actor,actor.id,details,plan.occurrences,plan.timeZone,plan.isSeries?id:null,ids,body.requestId,gameHash,now,true));
  if (plan.isSeries) statements.push(db.prepare(`INSERT INTO game_schedule_operations(id,series_id,actor_id,request_id,request_hash,plan_hash,kind,expected_version,result_version,result_json,created_at) VALUES (?,?,?,?,?,?,'create',0,1,?,?)`).bind(crypto.randomUUID(), id, actor.id, body.requestId, requestHash, planHash, JSON.stringify(result), now));
  try {
    await db.batch(statements);
  } catch {
    const prior = await replay();
    if (prior) return prior;
    throw new AuthError(409, 'The session, permissions or submission limit changed. No games were saved; review and try again.');
  }
  return json({game: await dependencies.getGame(id, actor.id), series}, 201);
}

type StoredSeries = {series_id:string;organizer_id:string;version:number;status:'active'|'closed';origin_local_date:string;start_time:string;time_zone:string;duration_minutes:number;weekdays_mask:number;covered_weeks:number;coverage_end_local_date:string;last_ordinal:number;template_json:string};

async function extendSchedule(request:Request,env:LocalEnv,db:AuthDatabase,origin:string,anchorId:string,action:string,dependencies:Dependencies) {
  if(request.method!=='POST')throw new AuthError(405,'Method not allowed.');
  checkOrigin(request,origin);
  const actor=requireSession(await session(request,db,origin,env));checkCsrf(request,actor);
  const body=await readJson(request,8192);
  if(Object.keys(body).some(k=>!['additionalWeeks','expectedVersion','requestId','planHash','afterOrdinal'].includes(k)) || typeof body.requestId!=='string' || !uuid.test(body.requestId))throw new AuthError(400,'Choose a valid extension request.');
  await dependencies.getGame(anchorId,actor.id);
  const stored=await db.prepare('SELECT s.* FROM game_schedule_series s JOIN games g ON g.series_id=s.series_id WHERE g.id=?').bind(anchorId).first<StoredSeries>();
  if(!stored)throw new AuthError(409,'This game needs a reviewed series adoption before it can be extended.');
  const context=await db.prepare('SELECT visibility,group_id FROM games WHERE id=?').bind(anchorId).first<{visibility:string;group_id:string|null}>();
  if(!context || (context.visibility==='group' ? !(await groupGameAccess(db,context.group_id!,actor.id,stored.organizer_id)).canManage : actor.id!==stored.organizer_id))throw new AuthError(404,'Game management unavailable.');
  const {planHash:_confirmation,afterOrdinal:_page,...input}=body;
  const requestHash=await hashToken(JSON.stringify(canonical({actor:actor.id,extendV1:input,anchorId,seriesId:stored.series_id})));
  const replay=async()=>{
    const prior=await db.prepare('SELECT request_hash,plan_hash,result_json FROM game_schedule_operations WHERE actor_id=? AND request_id=?').bind(actor.id,body.requestId).first<Operation>();
    if(!prior)return null;
    if(prior.request_hash!==requestHash||prior.plan_hash!==body.planHash)throw new AuthError(409,'This submission ID was already used for a different confirmation.');
    if(requireSession(await session(request,db,origin,env)).id!==actor.id)throw new AuthError(401,'Sign in again.');
    await dependencies.getGame(anchorId,actor.id);
    if(context.visibility==='group'&&!(await groupGameAccess(db,context.group_id!,actor.id,stored.organizer_id)).canManage)throw new AuthError(404,'Game management unavailable.');
    return json(JSON.parse(prior.result_json));
  };
  if(action==='apply'){
    if(typeof body.planHash!=='string'||!/^[a-f0-9]{64}$/.test(body.planHash))throw new AuthError(409,'Preview the additions before confirming.');
    if(body.afterOrdinal!==undefined)throw new AuthError(400,'Apply the complete extension, not a preview page.');
    const prior=await replay();if(prior)return prior;
  }
  if(!Number.isSafeInteger(body.expectedVersion)||body.expectedVersion!==stored.version)throw new AuthError(409,'The series changed. Preview the additions again.');
  let template:unknown;
  try{template=JSON.parse(stored.template_json);}catch{throw new AuthError(503,'The saved schedule needs review.');}
  const details=await dependencies.validateSaved(template,actor.id,body.requestId);
  if(details.duration!==stored.duration_minutes || details.groupId!==context.group_id || details.visibility!==context.visibility)throw new AuthError(409,'The saved schedule needs review.');
  const state:SeriesScheduleState={seriesId:stored.series_id,version:stored.version,status:stored.status,originLocalDate:stored.origin_local_date,startTime:stored.start_time,timeZone:stored.time_zone,durationMinutes:stored.duration_minutes,weekdays:Array.from({length:7},(_,i)=>i+1).filter(day=>Boolean(stored.weekdays_mask & (1<<(day-1)))),coveredWeeks:stored.covered_weeks,coverageEndLocalDate:stored.coverage_end_local_date,lastOrdinal:stored.last_ordinal};
  const now=Date.now(), plan=planSeriesExtension(state,body.additionalWeeks,now);
  if(await db.prepare("SELECT g.id FROM games g JOIN json_each(?) planned ON planned.value=g.starts_at WHERE g.series_id=? AND g.status='scheduled' LIMIT 1").bind(JSON.stringify(plan.occurrences.map(row=>row.startsAt)),stored.series_id).first())throw new AuthError(409,'An existing game already occupies a proposed extension time. Review the moved game before extending.');
  const {horizonLocal:_cutoff,...batch}=plan.batch;
  const planHash=await hashToken(JSON.stringify(canonical({actor:actor.id,requestHash,state,details,batch,occurrences:plan.occurrences})));
  if(action==='preview'){
    const after=body.afterOrdinal??0;
    if((after!==0||body.planHash!==undefined)&&body.planHash!==planHash)throw new AuthError(409,'The extension preview changed.');
    const page=gameSchedulePreviewPage(plan.batch,after);
    const map=(row:typeof page.first)=>{
      const identity=plan.occurrences[row.ordinal-1];
      return {...row,ordinal:identity.ordinal,week:identity.week};
    };
    return json({...page,first:map(page.first),last:map(page.last),occurrences:page.occurrences.map(map),seriesId:stored.series_id,expectedVersion:stored.version,nextVersion:plan.nextVersion,planHash});
  }
  if(body.planHash!==planHash)throw new AuthError(409,'The extension preview changed. Review the additions again.');
  const ids=plan.occurrences.map(()=>crypto.randomUUID());
  const result={ok:true,seriesId:stored.series_id,version:plan.nextVersion,added:ids.length,gameIds:ids,coverageEndLocalDate:plan.batch.coverageEndLocalDate};
  // Always target the root row. A stale/denied CAS must violate NOT NULL,
  // rather than return zero changes and allow the remaining batch to commit.
  const statements=[db.prepare(`UPDATE game_schedule_series SET version=CASE WHEN version=? AND status='active'
    AND EXISTS(SELECT 1 FROM auth_sessions a JOIN players p ON p.id=a.player_id WHERE p.id=? AND p.status='active' AND a.token_hash=? AND a.revoked_at IS NULL AND a.expires_at>?)
    AND (SELECT COUNT(*) FROM game_schedule_operations WHERE actor_id=? AND kind='extend' AND created_at>?)<10
    THEN version+1 ELSE NULL END,covered_weeks=?,coverage_end_local_date=?,last_ordinal=?,updated_at=? WHERE series_id=?`)
    .bind(stored.version,actor.id,actor.token_hash,now,actor.id,now-60000,plan.coveredWeeks,plan.batch.coverageEndLocalDate,plan.lastOrdinal,now,stored.series_id),
    db.prepare(`INSERT INTO game_schedule_operations(id,series_id,actor_id,request_id,request_hash,plan_hash,kind,expected_version,result_version,result_json,created_at) VALUES (?,?,?,?,?,?,'extend',?,?,?,?)`)
    .bind(crypto.randomUUID(),stored.series_id,actor.id,body.requestId,requestHash,planHash,stored.version,plan.nextVersion,JSON.stringify(result),now),
    ...occurrenceWrites(db,actor,stored.organizer_id,details,plan.occurrences,stored.time_zone,stored.series_id,ids,body.requestId,requestHash,now,false)];
  try{await db.batch(statements);}catch{
    const prior=await replay();if(prior)return prior;
    throw new AuthError(409,'The series, session or permissions changed. No additions were saved; preview again.');
  }
  return json(result,201);
}
