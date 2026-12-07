// Explicit local synthetic matrix. Real handlers/migrations; never hosted data or trigger bypasses.
import {afterEach,beforeEach,expect,it,vi} from 'vitest';
import {createRequire} from 'node:module';
import {readFileSync,readdirSync} from 'node:fs';
import {handleGames,type GamesEnv} from '../functions/lib/games';
import {handleGroups} from '../functions/lib/groups';
import {hashToken,type AuthDatabase,type AuthStatement} from '../functions/lib/auth';
const {DatabaseSync} = createRequire(import.meta.url)('node:sqlite');
class DB implements AuthDatabase {
  sqlite = new DatabaseSync(':memory:');
  beforeBatch: (() => Promise<void>|void)|null = null;
  failAt = -1;
  lastBatchSize = 0;
  maxParameters = 0;
  constructor(lastMigration='9999') {
    this.sqlite.exec('PRAGMA foreign_keys=ON');
    for (const file of readdirSync('functions/db/migrations').filter(f => f.endsWith('.sql')&&f<=lastMigration).sort()) this.sqlite.exec(readFileSync('functions/db/migrations/'+file, 'utf8'));
  }
  prepare(sql: string): AuthStatement {
    expect(new TextEncoder().encode(sql).length).toBeLessThan(100000);
    const statement = this.sqlite.prepare(sql);
    let args: unknown[] = [];
    const adapter: AuthStatement = {
      bind: (...values) => {args = values; this.maxParameters = Math.max(this.maxParameters, values.length); expect(values.length).toBeLessThanOrEqual(100); return adapter;},
      first: async <T>() => (statement.get(...args) ?? null) as T|null,
      all: async <T>() => ({results: statement.all(...args) as T[]}),
      run: async () => ({meta: {changes: Number(statement.run(...args).changes)}}),
    };
    return adapter;
  }
  async batch(statements: AuthStatement[]) {
    const before = this.beforeBatch; this.beforeBatch = null;
    await before?.(); this.lastBatchSize = statements.length;
    this.sqlite.exec('BEGIN');
    try {
      const results = [];
      for (const [index, statement] of statements.entries()) {
        if (index === this.failAt) throw new Error('Injected write failure');
        results.push(await statement.run());
      }
      this.sqlite.exec('COMMIT'); return results;
    } catch (error) {this.sqlite.exec('ROLLBACK'); throw error;}
  }
}

const origin='http://127.0.0.1:8788',token='synthetic-series-matrix-host-token-only',otherToken='synthetic-series-matrix-other-token-only';
let db:DB,env:GamesEnv;
beforeEach(async()=>{
 vi.spyOn(Date,'now').mockReturnValue(Date.parse('2026-12-06T18:00:00Z'));
 vi.stubGlobal('fetch',async()=>{throw new Error('External fetch forbidden in series matrix');});
 db=new DB();env={COURTS_DB:db,AUTH_ORIGIN:origin,PLAY_TOGETHER_ENABLED:'true',RECURRING_SCHEDULE_LOCAL_TEST:'true'};
 for(const id of ['host','other']){
  db.sqlite.prepare('INSERT INTO players(id,display_name,created_at,updated_at) VALUES (?,?,?,?)').run(id,'Synthetic '+id,Date.now(),Date.now());
  db.sqlite.prepare('INSERT INTO auth_sessions(id,player_id,token_hash,csrf_token,created_at,expires_at) VALUES (?,?,?,?,?,?)').run(id,id,await hashToken(id==='host'?token:otherToken),'csrf',Date.now(),Date.now()+365*86400000);
 }
});
afterEach(()=>{db.sqlite.close();vi.restoreAllMocks();vi.unstubAllGlobals();});
function request(path:string,body?:unknown,actor='host'){
 return new Request(origin+'/api/'+path,{method:body===undefined?'GET':'POST',headers:{Origin:origin,Cookie:'oc_session='+(actor==='host'?token:otherToken),'X-CSRF-Token':'csrf','X-OpenCourts-Sports':'tennis,pickleball','Content-Type':'application/json'},...(body===undefined?{}:{body:JSON.stringify(body)})});
}
function call(path:string,body?:unknown,actor='host'){return handleGames(request('games'+path,body,actor),env);}
async function ok(response:Response,status=200){expect(response.status,await response.clone().text()).toBe(status);return response.json();}
function rows(){return db.sqlite.prepare('SELECT g.*,o.ordinal,o.original_weekday FROM games g JOIN game_schedule_occurrences o ON o.game_id=g.id ORDER BY o.ordinal').all();}
function attendance(){return db.sqlite.prepare('SELECT * FROM game_participants ORDER BY game_id,player_id').all();}
async function seed(sport:string,grouped:boolean){
 let groupId:string|undefined;
 if(grouped){
  const group=await ok(await handleGroups(request('groups',{sport,name:'Synthetic '+sport+' series group',publicDescription:'',description:'',generalLocation:'Synthetic area',skillPreference:'any',visibility:'private',requestId:crypto.randomUUID()}),env),201);groupId=group.id;
  db.sqlite.prepare("INSERT INTO group_memberships(group_id,player_id,role,status,created_at,updated_at) VALUES (?,'other','member','active',?,?)").run(groupId,Date.now(),Date.now());
 }
 const body={sport,title:'Synthetic '+sport+' series',manualCourt:{name:'Synthetic courts',address:'Synthetic park',lat:38,lon:-77},startLocal:'2027-03-02T10:00',timeZone:'America/New_York',durationMinutes:60,format:'doubles',capacity:4,notes:'',skillPreference:'any',acknowledgeNoReservation:true,confirmAccess:true,requestId:crypto.randomUUID(),schedule:{version:1,frequency:'weekly',weeks:2,weekdays:[2,3]},...(groupId?{groupId,visibility:'group'}:{visibility:'public'})};
 const preview=await ok(await call('/schedule-preview',body));
 const saved=await ok(await call('',{...body,planHash:preview.planHash}),201);
 for(const game of rows().filter(g=>g.series_id===saved.series.id))db.sqlite.prepare("INSERT INTO game_participants(game_id,player_id,joined_at,guest_count) VALUES (?,'other',?,1)").run(game.id,Date.now());
 return {...saved,groupId};
}
async function extension(id:string,version:number,weeks=2){
 const body={additionalWeeks:weeks,expectedVersion:version,requestId:crypto.randomUUID()};
 const preview=await ok(await call('/'+id+'/series/extend/preview',body));
 return {body:{...body,planHash:preview.planHash},preview};
}
for(const sport of ['tennis','pickleball'])for(const grouped of [false,true]){
 const context=sport+' '+(grouped?'group':'standalone');
 for(const scope of ['single','weekday','future'])it(context+' extends across DST then cancels '+scope+' without losing history',async()=>{
  const saved=await seed(sport,grouped),initial=rows(),initialAttendance=attendance();
  expect(initial).toHaveLength(4);
  const ext=await extension(saved.game.id,1);
  expect(ext.preview.totalOccurrences).toBe(4);
  await ok(await call('/'+saved.game.id+'/series/extend/apply',ext.body),201);
  const extended=rows();expect(extended).toHaveLength(8);
  for(const old of initial)expect(extended.find(g=>g.id===old.id)).toEqual(old);
  for(const old of initialAttendance)expect(attendance()).toContainEqual(old);
  expect(extended.every(g=>g.sport===sport&&g.series_id===saved.series.id&&g.group_id===(saved.groupId??null))).toBe(true);
  for(const game of extended.slice(4))expect(db.sqlite.prepare('SELECT player_id,guest_count FROM game_participants WHERE game_id=?').all(game.id)).toEqual([{player_id:'host',guest_count:0}]);
  // The existing dates precede DST; extensions follow DST while keeping10am local.
  expect(initial[0].starts_at%86400000).toBe(15*3600000);expect(extended[4].starts_at%86400000).toBe(14*3600000);
  const beforeRetry=rows(),notificationCount=()=>db.sqlite.prepare('SELECT count(*) n FROM notification_events').get().n;
  const events=notificationCount();await ok(await call('/'+saved.game.id+'/series/extend/apply',ext.body));expect(rows()).toEqual(beforeRetry);expect(notificationCount()).toBe(events);
  const anchor=extended[2],cancelBody={scope,expectedVersion:2,requestId:crypto.randomUUID()};
  const cp=await ok(await call('/'+anchor.id+'/series/cancel/preview',cancelBody));
  const expected=extended.filter(g=>scope==='single'?g.id===anchor.id:scope==='weekday'?g.ordinal>=anchor.ordinal&&g.original_weekday===anchor.original_weekday:g.ordinal>=anchor.ordinal).map(g=>g.id);
  expect(cp.affected.map((g:any)=>g.id)).toEqual(expected);
  const participantsBefore=attendance();
  const confirmed={...cancelBody,planHash:cp.planHash};await ok(await call('/'+anchor.id+'/series/cancel/apply',confirmed),201);
  expect(rows().filter(g=>g.status==='cancelled').map(g=>g.id)).toEqual(expected);
  expect(rows().map(g=>g.id)).toEqual(extended.map(g=>g.id));expect(attendance()).toEqual(participantsBefore);
  const afterCancel=rows(),cancelEvents=notificationCount();await ok(await call('/'+anchor.id+'/series/cancel/apply',confirmed));expect(rows()).toEqual(afterCancel);expect(notificationCount()).toBe(cancelEvents);
  expect((await call('/'+anchor.id+'/series/cancel/apply',{...confirmed,scope:scope==='single'?'future':'single'})).status).toBe(409);
  if(scope==='future')expect((await call('/'+anchor.id+'/series/extend/preview',{additionalWeeks:1,expectedVersion:3,requestId:crypto.randomUUID()})).status).toBe(400);
  else{
   const next=await extension(saved.game.id,3,1);expect(next.preview.weekdays).toEqual(scope==='weekday'?[3]:[2,3]);
   await ok(await call('/'+saved.game.id+'/series/extend/apply',next.body),201);
   expect(rows().filter(g=>g.ordinal>8).every(g=>g.sport===sport&&g.status==='scheduled')).toBe(true);
   expect(rows().filter(g=>expected.includes(g.id)).every(g=>g.status==='cancelled')).toBe(true);
  }
  const stored=db.sqlite.prepare('SELECT template_json FROM game_schedule_series WHERE series_id=?').get(saved.series.id);expect(JSON.parse(stored.template_json).sport).toBe(sport);
  expect(db.sqlite.prepare('PRAGMA foreign_key_check').all()).toEqual([]);
  for(const table of ['game_schedule_management_context','notification_action_context'])expect(db.sqlite.prepare('SELECT count(*) n FROM '+table).get().n).toBe(0);
 });
 it(context+' rejects participant management and atomically rolls back a failed cancellation',async()=>{
  const saved=await seed(sport,grouped),before=rows(),people=attendance();
  for(const action of ['extend','cancel']){
   const body=action==='extend'?{additionalWeeks:1,expectedVersion:1,requestId:crypto.randomUUID()}:{scope:'future',expectedVersion:1,requestId:crypto.randomUUID()};
   expect([403,404]).toContain((await call('/'+saved.game.id+'/series/'+action+'/preview',body,'other')).status);
  }
  const body={scope:'future',expectedVersion:1,requestId:crypto.randomUUID()},p=await ok(await call('/'+saved.game.id+'/series/cancel/preview',body));
  db.failAt=1;expect((await call('/'+saved.game.id+'/series/cancel/apply',{...body,planHash:p.planHash})).status).toBe(409);db.failAt=-1;
  expect(rows()).toEqual(before);expect(attendance()).toEqual(people);expect(db.sqlite.prepare('SELECT version FROM game_schedule_series').get().version).toBe(1);
  await ok(await call('/'+saved.game.id+'/series/cancel/apply',{...body,planHash:p.planHash}),201);
  expect(rows().every(g=>g.status==='cancelled')).toBe(true);expect(attendance()).toEqual(people);
 });
}

it('isolates extension and cancellation from other sports, groups and standalone series',async()=>{
 const series=[];
 for(const sport of ['tennis','pickleball'])for(const grouped of [false,true])series.push(await seed(sport,grouped));
 const target=series[3],others=rows().filter(g=>g.series_id!==target.series.id),people=attendance();
 const ext=await extension(target.game.id,1,1);await ok(await call('/'+target.game.id+'/series/extend/apply',ext.body),201);
 const body={scope:'future',expectedVersion:2,requestId:crypto.randomUUID()},preview=await ok(await call('/'+target.game.id+'/series/cancel/preview',body));
 expect(preview.affectedCount).toBe(6);await ok(await call('/'+target.game.id+'/series/cancel/apply',{...body,planHash:preview.planHash}),201);
 expect(rows().filter(g=>g.series_id!==target.series.id)).toEqual(others);
 expect(rows().filter(g=>g.series_id===target.series.id)).toHaveLength(6);
 expect(rows().filter(g=>g.series_id===target.series.id).every(g=>g.sport==='pickleball'&&g.status==='cancelled'&&g.group_id===target.groupId)).toBe(true);
 for(const row of people)expect(attendance()).toContainEqual(row);
 for(const sibling of series.slice(0,3))expect(db.sqlite.prepare('SELECT version,status FROM game_schedule_series WHERE series_id=?').get(sibling.series.id)).toEqual({version:1,status:'active'});
 expect(db.sqlite.prepare('PRAGMA foreign_key_check').all()).toEqual([]);
});

for(const sport of ['tennis','pickleball'])for(const grouped of [false,true])it(`${sport} ${grouped?'group':'standalone'} occurrence settings preserve immutable schedules`,async()=>{
 const saved=await seed(sport,grouped),before=rows(),anchor=before[0];
 const template=db.sqlite.prepare('SELECT * FROM game_schedule_series WHERE series_id=?').get(saved.series.id);
 const original=db.sqlite.prepare('SELECT * FROM game_schedule_occurrences ORDER BY game_id').all();
 const staleCancellation={scope:'single',expectedVersion:1,requestId:crypto.randomUUID()};const stalePlan=await ok(await call('/'+anchor.id+'/series/cancel/preview',staleCancellation));
 const body={title:'Updated occurrence',notes:'Synthetic edit',format:'doubles',courtCount:1,capacity:6,version:anchor.version};
 await ok(await call('/'+anchor.id+'/edit-preview',body));
 await ok(await call('/'+anchor.id+'/edit',body));
 const updated=rows().find(g=>g.id===anchor.id);expect(updated.title).toBe(body.title);expect((await call('/'+anchor.id+'/series/cancel/apply',{...staleCancellation,planHash:stalePlan.planHash})).status).toBe(409);expect(updated.event_capacity).toBe(6);expect(updated.version).toBe(anchor.version+1);
 for(const field of ['sport','series_id','series_week','series_weeks','series_exception','starts_at','ends_at','organizer_id','court_id','group_id'])expect(updated[field]).toBe(anchor[field]);
 expect(db.sqlite.prepare('SELECT * FROM game_schedule_series WHERE series_id=?').get(saved.series.id)).toEqual(template);
 expect(db.sqlite.prepare('SELECT * FROM game_schedule_occurrences ORDER BY game_id').all()).toEqual(original);
 expect((await call('/'+anchor.id+'/edit',body)).status).toBe(409);
 expect((await call('/'+anchor.id+'/edit',{...body,version:updated.version},'other')).status).toBe(403);
 expect(()=>db.sqlite.prepare('UPDATE games SET starts_at=starts_at+1,version=version+1 WHERE id=?').run(anchor.id)).toThrow();
 expect(()=>db.sqlite.prepare('UPDATE games SET status=\'cancelled\',version=version+1 WHERE id=?').run(anchor.id)).toThrow();
 expect((await call('/'+anchor.id+'/cancel',{})).status).toBe(409);
 expect(db.sqlite.prepare('SELECT count(*) n FROM game_edit_jobs').get().n).toBe(0);
 db.sqlite.prepare('INSERT INTO game_edit_jobs(id,game_id,actor_id,created_at,old_capacity,new_capacity,fill_waiting,expected_version) VALUES (?,?,?,?,?,?,0,?)').run('synthetic-guard-job',anchor.id,'host',Date.now(),6,6,updated.version);
 expect(()=>db.sqlite.prepare('UPDATE games SET starts_at=starts_at+1,version=version+1,updated_at=? WHERE id=?').run(Date.now(),anchor.id)).toThrow();
 expect(()=>db.sqlite.prepare("UPDATE games SET status='cancelled',version=version+1,updated_at=? WHERE id=?").run(Date.now(),anchor.id)).toThrow();
 db.sqlite.prepare('DELETE FROM game_edit_jobs WHERE id=?').run('synthetic-guard-job');
 const ext=await extension(anchor.id,1,1);await ok(await call('/'+anchor.id+'/series/extend/apply',ext.body),201);
 const newDates=rows().filter(g=>!before.some(old=>old.id===g.id));expect(newDates.length).toBeGreaterThan(0);expect(newDates.every(g=>g.title===anchor.title&&g.sport===sport)).toBe(true);
 const cancellation={scope:'single',expectedVersion:2,requestId:crypto.randomUUID()};const plan=await ok(await call('/'+anchor.id+'/series/cancel/preview',cancellation));
 await ok(await call('/'+anchor.id+'/series/cancel/apply',{...cancellation,planHash:plan.planHash}),201);
 expect(rows().find(g=>g.id===anchor.id).status).toBe('cancelled');
});
