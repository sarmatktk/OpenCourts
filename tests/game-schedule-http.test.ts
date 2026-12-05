import {enqueueGameReminders} from '../functions/lib/game-reminders';
import {eventStillVisible,type Delivery} from '../functions/lib/push-delivery';
import {notificationInbox} from '../functions/lib/notification-inbox';
import {afterEach, beforeEach, expect, it, vi} from 'vitest';
import {createRequire} from 'node:module';
import {readdirSync, readFileSync} from 'node:fs';
import {handleGroups} from '../functions/lib/groups';
import {handleGames, type GamesEnv} from '../functions/lib/games';
import {handleAuth, hashToken, type AuthDatabase, type AuthStatement} from '../functions/lib/auth';
import {invitePlayer} from '../functions/lib/player-game-invitations';
import {gameDate,type Game} from '../src/game-api';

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
const origin = 'http://127.0.0.1:8788';
const groupId = '10000000-0000-4000-8000-000000000001';
let db: DB, env: GamesEnv;
const token = 'synthetic-recurring-test-session-with-enough-entropy';
beforeEach(async () => {
  vi.spyOn(Date, 'now').mockReturnValue(Date.parse('2026-12-04T18:00:00Z'));
  db = new DB();
  env = {COURTS_DB: db, AUTH_ORIGIN: origin, PLAY_TOGETHER_ENABLED: 'true', RECURRING_SCHEDULE_LOCAL_TEST: 'true'};
  for (const id of ['host', 'other']) db.sqlite.prepare('INSERT INTO players(id,display_name,created_at,updated_at) VALUES (?,?,?,?)').run(id, id, Date.now(), Date.now());
  db.sqlite.prepare('INSERT INTO auth_sessions(id,player_id,token_hash,csrf_token,created_at,expires_at) VALUES (?,?,?,?,?,?)').run('session', 'host', await hashToken(token), 'csrf', Date.now(), Date.now()+365*86400000);
});
afterEach(() => {db.sqlite.close(); vi.restoreAllMocks();});
function input(weeks = 26, weekdays = [1,2]) {
  return {title: 'Morning tennis', manualCourt: {name: 'Test courts', address: 'Synthetic park', lat: 38, lon: -77}, startLocal: '2026-12-05T10:00', timeZone: 'UTC', durationMinutes: 60, format: 'doubles', capacity: 4, notes: '', skillPreference: 'any', acknowledgeNoReservation: true, confirmAccess: true, requestId: crypto.randomUUID(), schedule: {version: 1, frequency: 'weekly', weeks, weekdays}};
}
function call(path = '', body?: unknown, options: {csrf?: string; cookie?: string; bearer?:string; method?: string; origin?: string} = {}) {
  const method = options.method ?? (body === undefined ? 'GET' : 'POST');
  return handleGames(new Request(origin+'/api/games'+path, {method, headers: {Origin: options.origin ?? origin, Cookie: options.cookie ?? 'oc_session='+token, ...(options.bearer?{Authorization:'Bearer '+options.bearer}:{}),'X-CSRF-Token': options.csrf ?? 'csrf', 'Content-Type': 'application/json'}, ...(body === undefined ? {} : {body: JSON.stringify(body)})}), env);
}
async function preview(body: ReturnType<typeof input>) {
  const response = await call('/schedule-preview', body);
  expect(response.status, await response.clone().text()).toBe(200);
  return response.json();
}
async function create(body: ReturnType<typeof input>) {
  const p = await preview(body);
  return call('', {...body, planHash: p.planHash});
}
function count(table: string) {return db.sqlite.prepare('SELECT COUNT(*) AS n FROM '+table).get().n;}
// Fixture setup only: seed an exception that a future reviewed reschedule route
// would create, then restore the database guard before exercising HTTP behavior.
function seedScheduleException(sql:string){
  const guard=db.sqlite.prepare("SELECT sql FROM sqlite_master WHERE name='game_schedule_adopted_legacy_write_guard'").get().sql;
  db.sqlite.exec('DROP TRIGGER game_schedule_adopted_legacy_write_guard');
  try{db.sqlite.exec(sql);}finally{db.sqlite.exec(guard);}
}
// Authority-only fixture: real archival has its own end-to-end tests below.
function seedGroupArchive(){
  const triggers=['group_archive_games','game_schedule_archive_group'].map(name=>({name,sql:db.sqlite.prepare('SELECT sql FROM sqlite_master WHERE name=?').get(name).sql}));
  for(const trigger of triggers)db.sqlite.exec('DROP TRIGGER '+trigger.name);
  try{db.sqlite.exec("UPDATE tennis_groups SET status='archived'");}finally{for(const trigger of triggers)db.sqlite.exec(trigger.sql);}
}
function empty() {
  for (const table of ['games', 'game_participants', 'game_schedule_series', 'game_schedule_occurrences', 'game_schedule_operations']) expect(count(table), table).toBe(0);
}
function group() {
  db.sqlite.prepare("INSERT INTO tennis_groups(id,owner_id,visibility,name,general_location,request_id,created_at,updated_at) VALUES (?,'host','private','Test group','Fairfax','group',?,?)").run(groupId, Date.now(), Date.now());
  db.sqlite.prepare("INSERT INTO group_memberships(group_id,player_id,role,status,created_at,updated_at) VALUES (?,'host','member','active',?,?)").run(groupId, Date.now(), Date.now());
}

it('keeps capabilities disabled and needs an explicit localhost-only switch for new routes', async () => {
  const response = await call('/scheduling-capabilities');
  expect(response.headers.get('Cache-Control')).toContain('no-store');
  const caps = await response.json(); expect(caps.weekly.enabled).toBe(false); expect(caps.extension.enabled).toBe(false);
  env.RECURRING_SCHEDULE_LOCAL_TEST = undefined;
  expect((await call('/schedule-preview', input())).status).toBe(404);
  expect((await call('', input())).status).toBe(400);
  empty();
});
it('previews complete authorized data with no writes and binds pages to the same actor and plan', async () => {
  const body = input(); const p = await preview(body);
  expect(p.totalOccurrences).toBe(52); expect(p.occurrences).toHaveLength(20); expect(p.nextAfterOrdinal).toBe(20);
  const second = await call('/schedule-preview?afterOrdinal=20', {...body, planHash: p.planHash});
  expect(second.status).toBe(200); expect((await second.json()).occurrences[0].ordinal).toBe(21);
  expect((await call('/schedule-preview?afterOrdinal=20', body)).status).toBe(409);
  for (const value of ['', '-1', '1.5', '01', 'foo', '52']) expect((await call('/schedule-preview?afterOrdinal='+value, {...body, planHash: p.planHash})).status).toBe(400);
  expect((await call('/schedule-preview?afterOrdinal=0&afterOrdinal=1', body)).status).toBe(400);
  empty();
});
it.each([1, 2, 13, 26])('saves %i weeks of Tue/Wed as independent games with stable original metadata', async weeks => {
  const response = await create(input(weeks, [2,3]));
  expect(response.status, await response.clone().text()).toBe(201);
  const result = await response.json(); expect(result.series.totalOccurrences).toBe(weeks*2);
  expect(count('games')).toBe(weeks*2); expect(count('game_participants')).toBe(weeks*2); expect(count('game_schedule_occurrences')).toBe(weeks*2);
  expect(db.sqlite.prepare('SELECT DISTINCT series_week,series_weeks FROM games').all()).toEqual([{series_week: null, series_weeks: null}]);
  expect(db.sqlite.prepare('SELECT original_weekday FROM game_schedule_occurrences ORDER BY ordinal LIMIT 2').all()).toEqual([{original_weekday: 2}, {original_weekday: 3}]);
  const ids = db.sqlite.prepare('SELECT id FROM games ORDER BY starts_at').all();
  db.sqlite.prepare('INSERT INTO game_participants(game_id,player_id,joined_at) VALUES (?,?,?)').run(ids[0].id, 'other', Date.now());
  expect(db.sqlite.prepare('SELECT COUNT(*) n FROM game_participants WHERE game_id=?').get(ids[1].id).n).toBe(1);
  expect(db.sqlite.prepare('PRAGMA foreign_key_check').all()).toEqual([]);
});
it('creates all 182 dates in one bounded batch and a one-date repeat stays standalone', async () => {
  const response = await create(input(26, [1,2,3,4,5,6,7]));
  expect(response.status, await response.clone().text()).toBe(201);
  expect(count('games')).toBe(182); expect(count('game_schedule_occurrences')).toBe(182);
  expect(db.lastBatchSize).toBe(548); expect(db.maxParameters).toBeLessThanOrEqual(100);
  const single = await create(input(1, [6])); expect(single.status).toBe(201); expect((await single.json()).series).toBeNull();
  expect(count('games')).toBe(183); expect(count('game_schedule_series')).toBe(1);
});
it('retains group shared chat and enforces current access when replaying', async () => {
  group(); const body = {...input(), groupId, visibility: 'group'};
  const p = await preview(body); const confirmed = {...body, planHash: p.planHash};
  const response = await call('', confirmed); expect(response.status, await response.clone().text()).toBe(201);
  const result = await response.json();
  expect(count('series_chat_threads')).toBe(1);
  expect(db.sqlite.prepare('SELECT game_id FROM game_chat_rooms').all()).toEqual([{game_id: 'series:'+result.series.id}]);
  db.sqlite.prepare("UPDATE group_memberships SET status='removed' WHERE group_id=?").run(groupId);
  expect((await call('', confirmed)).status).toBe(404);
  expect(count('games')).toBe(52);
});
it('does not invalidate a preview as the clock advances and reconciles after its first date has passed', async () => {
  const body = input(); const p = await preview(body);
  vi.mocked(Date.now).mockReturnValue(Date.parse('2026-12-04T18:01:00Z'));
  const confirmed = {...body, planHash: p.planHash};
  const response = await call('', confirmed); expect(response.status, await response.clone().text()).toBe(201);
  const result = await response.json();
  vi.mocked(Date.now).mockReturnValue(Date.parse('2026-12-10T18:00:00Z'));
  const retry = await call('', {...confirmed, schedule: {...body.schedule, weekdays: [2,1]}});
  expect(retry.status).toBe(200); expect((await retry.json()).game.id).toBe(result.game.id); expect(count('games')).toBe(52);
  expect((await call('', {...confirmed, title: 'Changed'})).status).toBe(409);
  expect((await call('', {...confirmed, planHash: 'a'.repeat(64)})).status).toBe(409);
});
it('rolls back header, all games, host attendance and mapping after an injected late failure', async () => {
  const body = input(); const p = await preview(body); db.failAt = 80;
  const response = await call('', {...body, planHash: p.planHash}); expect(response.status).toBe(409); empty();
  db.failAt = -1; expect((await call('', {...body, planHash: p.planHash})).status).toBe(201); expect(count('games')).toBe(52);
});
it.each(['session', 'membership', 'archive'])('aborts all writes when %s authority changes after preview and validation', async reason => {
  group(); const body = {...input(), groupId}; const p = await preview(body);
  db.beforeBatch = () => {
    if (reason === 'session') db.sqlite.exec('UPDATE auth_sessions SET revoked_at=1');
    if (reason === 'membership') db.sqlite.exec("UPDATE group_memberships SET status='removed'");
    if (reason === 'archive') seedGroupArchive();
  };
  expect((await call('', {...body, planHash: p.planHash})).status).toBe(409); empty();
});
it('deduplicates a competing submission of the same request without a second series', async () => {
  const body = input(); const p = await preview(body); const confirmed = {...body, planHash: p.planHash};
  db.beforeBatch = async () => {expect((await call('', confirmed)).status).toBe(201);};
  expect((await call('', confirmed)).status).toBe(200);
  expect(count('games')).toBe(52); expect(count('game_schedule_operations')).toBe(1);
});
it('reconciles a committed batch after its response was lost', async () => {
  const body = input(); const p = await preview(body); const confirmed = {...body, planHash: p.planHash};
  const original = db.batch.bind(db);
  vi.spyOn(db, 'batch').mockImplementationOnce(async statements => {await original(statements); throw new Error('Lost response');});
  expect((await call('', confirmed)).status).toBe(200); expect(count('games')).toBe(52);
  expect((await call('', confirmed)).status).toBe(200); expect(count('games')).toBe(52);
});
it('rejects unauthenticated, cross-origin, CSRF, malformed and stale confirmations without writing', async () => {
  const body = input();
  expect((await call('/schedule-preview', body, {cookie: ''})).status).toBe(401);
  expect((await call('/schedule-preview', body, {csrf: 'wrong'})).status).toBe(403);
  expect((await call('/schedule-preview', body, {origin: 'https://example.invalid'})).status).toBe(403);
  expect((await call('/schedule-preview', {...body, schedule: {...body.schedule, weekdays: [2,2]}})).status).toBe(400);
  expect((await call('/schedule-preview', {...body, notes: 'x'.repeat(9000)})).status).toBe(413);
  const p = await preview(body);
  expect((await call('', {...body, title: 'Changed', planHash: p.planHash})).status).toBe(409);
  expect((await call('', body)).status).toBe(409); empty();
});

async function existing(weeks=2,days=[2,3]) {
  const response=await create(input(weeks,days));expect(response.status,await response.clone().text()).toBe(201);
  return response.json();
}
function extension(weeks=13,version=1){return {additionalWeeks:weeks,expectedVersion:version,requestId:crypto.randomUUID()};}
async function extendPreview(id:string,body:ReturnType<typeof extension>){
  const response=await call('/'+id+'/series/extend/preview',body);expect(response.status,await response.clone().text()).toBe(200);return response.json();
}
it('extends the same series with original identities and independent new host attendance',async()=>{
  const saved=await existing();const before=db.sqlite.prepare('SELECT * FROM games ORDER BY id').all();
  const body=extension();const p=await extendPreview(saved.game.id,body);
  expect(p.first.ordinal).toBe(5);expect(p.first.week).toBe(3);expect(p.totalOccurrences).toBe(26);
  const response=await call('/'+saved.game.id+'/series/extend/apply',{...body,planHash:p.planHash});
  expect(response.status,await response.clone().text()).toBe(201);
  const result=await response.json();expect(result.seriesId).toBe(saved.series.id);expect(result.version).toBe(2);expect(result.added).toBe(26);
  expect(count('games')).toBe(30);expect(count('game_participants')).toBe(30);expect(count('game_schedule_series')).toBe(1);
  for(const row of before)expect(db.sqlite.prepare('SELECT * FROM games WHERE id=?').get(row.id)).toEqual(row);
  expect(db.sqlite.prepare('SELECT COUNT(DISTINCT series_id) n FROM games').get().n).toBe(1);
});
it('extends beyond 182 lifetime dates and pages by batch position while returning lifetime ordinals',async()=>{
  const saved=await existing(26,[1,2,3,4,5,6,7]);
  vi.mocked(Date.now).mockReturnValue(Date.parse('2027-03-05T18:00:00Z'));
  const body=extension(),p=await extendPreview(saved.game.id,body);
  expect(p.totalOccurrences).toBe(91);expect(p.first.ordinal).toBe(183);expect(p.nextAfterOrdinal).toBe(20);
  const page=await call('/'+saved.game.id+'/series/extend/preview',{...body,planHash:p.planHash,afterOrdinal:20});
  expect(page.status).toBe(200);const next=await page.json();expect(next.occurrences[0].ordinal).toBe(203);expect(next.nextAfterOrdinal).toBe(40);
  vi.mocked(Date.now).mockReturnValue(Date.parse('2027-03-05T18:01:00Z'));
  const response=await call('/'+saved.game.id+'/series/extend/apply',{...body,planHash:p.planHash});expect(response.status,await response.clone().text()).toBe(201);
  expect(count('games')).toBe(273);expect(db.sqlite.prepare('SELECT MAX(ordinal) n FROM game_schedule_occurrences').get().n).toBe(273);
  expect(db.sqlite.prepare('PRAGMA foreign_key_check').all()).toEqual([]);
});
it('uses covered periods and the saved active pattern after cancelled/moved games and a weekday stop',async()=>{
  const saved=await existing();
  seedScheduleException("UPDATE games SET starts_at=starts_at+86400000,ends_at=ends_at+86400000,status='cancelled'");
  db.sqlite.exec('UPDATE game_schedule_series SET weekdays_mask=4,version=2');
  const body=extension(2,2),p=await extendPreview(saved.game.id,body);
  expect(p.first.startLocal).toBe('2026-12-23T10:00');expect(p.weekdays).toEqual([3]);expect(p.totalOccurrences).toBe(2);
  const response=await call('/'+saved.game.id+'/series/extend/apply',{...body,planHash:p.planHash});expect(response.status,await response.clone().text()).toBe(201);
  expect(db.sqlite.prepare('SELECT DISTINCT original_weekday FROM game_schedule_occurrences WHERE ordinal>4').all()).toEqual([{original_weekday:3}]);
  expect(count('games')).toBe(6);
});
it('replays an extension after revision/time advancement and rejects changed-body request reuse',async()=>{
  const saved=await existing(),body=extension(),p=await extendPreview(saved.game.id,body),confirmed={...body,planHash:p.planHash};
  expect((await call('/'+saved.game.id+'/series/extend/apply',confirmed)).status).toBe(201);
  vi.mocked(Date.now).mockReturnValue(Date.parse('2027-04-01T18:00:00Z'));
  expect((await call('/'+saved.game.id+'/series/extend/apply',confirmed)).status).toBe(200);
  expect((await call('/'+saved.game.id+'/series/extend/apply',{...confirmed,additionalWeeks:1})).status).toBe(409);
  expect(count('games')).toBe(30);
});
it('rejects a competing extension from a stale revision without duplicate additions',async()=>{
  const saved=await existing(),first=extension(),second=extension();
  const p=await extendPreview(saved.game.id,first),q=await extendPreview(saved.game.id,second);
  db.beforeBatch=async()=>{expect((await call('/'+saved.game.id+'/series/extend/apply',{...second,planHash:q.planHash})).status).toBe(201);};
  expect((await call('/'+saved.game.id+'/series/extend/apply',{...first,planHash:p.planHash})).status).toBe(409);
  expect(count('games')).toBe(30);expect(db.sqlite.prepare('SELECT version FROM game_schedule_series').get().version).toBe(2);
});
it.each(['failure','permission','session'])('rolls back extension coverage, operation and games after %s failure',async(reason)=>{
  group();const response=await create({...input(2),groupId});const saved=await response.json();
  const body=extension(),p=await extendPreview(saved.game.id,body);
  const before=db.sqlite.prepare('SELECT * FROM game_schedule_series').get();
  if(reason==='failure')db.failAt=20;
  if(reason==='permission')db.beforeBatch=()=>{db.sqlite.exec("UPDATE group_memberships SET status='removed'");};
  if(reason==='session')db.beforeBatch=()=>{db.sqlite.exec('UPDATE auth_sessions SET revoked_at=1');};
  const applied=await call('/'+saved.game.id+'/series/extend/apply',{...body,planHash:p.planHash});
  expect(applied.status).toBe(409);expect(count('games')).toBe(4);expect(count('game_schedule_operations')).toBe(1);
  expect(db.sqlite.prepare('SELECT * FROM game_schedule_series').get()).toEqual(before);
});
it('rejects oversized/out-of-window, expired and closed extensions with no additions',async()=>{
  const saved=await existing(26),body=extension();
  expect((await call('/'+saved.game.id+'/series/extend/preview',body)).status).toBe(400);
  expect((await call('/'+saved.game.id+'/series/extend/preview',{...body,additionalWeeks:27})).status).toBe(400);
  vi.mocked(Date.now).mockReturnValue(Date.parse('2027-07-01T18:00:00Z'));
  expect((await call('/'+saved.game.id+'/series/extend/preview',body)).status).toBe(400);
  db.sqlite.exec("UPDATE game_schedule_series SET status='closed',weekdays_mask=0,version=2");
  expect((await call('/'+saved.game.id+'/series/extend/preview',extension(1,2))).status).toBe(400);expect(count('games')).toBe(52);
});
it('blocks legacy management of modern series even after the local test switch is off',async()=>{
  const saved=await existing(),before=db.sqlite.prepare('SELECT * FROM games ORDER BY id').all();
  env.RECURRING_SCHEDULE_LOCAL_TEST=undefined;
  for(const suffix of ['/cancel','/edit','/edit-preview','/series/apply'])expect((await call('/'+saved.game.id+suffix,{})).status).toBe(409);
  expect((await call('/'+saved.game.id+'/series')).status).toBe(409);
  expect(db.sqlite.prepare('SELECT * FROM games ORDER BY id').all()).toEqual(before);
});
it('counts bounded create operations rather than penalizing a 182-game series as 182 submissions',async()=>{
  for(let i=0;i<10;i++)expect((await create(input(1,[1,2]))).status).toBe(201);
  const response=await create(input(1,[1,2]));expect(response.status).toBe(409);
  expect(count('games')).toBe(20);expect(count('game_schedule_series')).toBe(10);
});
it('bounds extension submissions and rolls back the revision at the operation limit',async()=>{
  const saved=await existing();
  for(let version=1;version<=10;version++){
    const body=extension(1,version),p=await extendPreview(saved.game.id,body);
    expect((await call('/'+saved.game.id+'/series/extend/apply',{...body,planHash:p.planHash})).status).toBe(201);
  }
  const body=extension(1,11),p=await extendPreview(saved.game.id,body);
  expect((await call('/'+saved.game.id+'/series/extend/apply',{...body,planHash:p.planHash})).status).toBe(409);
  expect(db.sqlite.prepare('SELECT version FROM game_schedule_series').get().version).toBe(11);expect(count('games')).toBe(24);
});
it('lets a current group coowner extend while preserving the original organizer and shared room',async()=>{
  group();const savedResponse=await create({...input(2),groupId}),saved=await savedResponse.json();
  const otherToken='synthetic-coowner-session-with-enough-entropy';
  db.sqlite.prepare('INSERT INTO auth_sessions(id,player_id,token_hash,csrf_token,created_at,expires_at) VALUES (?,?,?,?,?,?)').run('other-session','other',await hashToken(otherToken),'csrf',Date.now(),Date.now()+365*86400000);
  db.sqlite.prepare("INSERT INTO group_memberships(group_id,player_id,role,assigned_role,status,created_at,updated_at) VALUES (?,'other','member','coowner','active',?,?)").run(groupId,Date.now(),Date.now());
  const body=extension(),options={cookie:'oc_session='+otherToken};
  const p=await call('/'+saved.game.id+'/series/extend/preview',body,options);expect(p.status,await p.clone().text()).toBe(200);
  const applied=await call('/'+saved.game.id+'/series/extend/apply',{...body,planHash:(await p.json()).planHash},options);expect(applied.status,await applied.clone().text()).toBe(201);
  expect(db.sqlite.prepare('SELECT DISTINCT organizer_id FROM games').all()).toEqual([{organizer_id:'host'}]);
  expect(db.sqlite.prepare('SELECT DISTINCT player_id FROM game_participants').all()).toEqual([{player_id:'host'}]);expect(count('series_chat_threads')).toBe(1);
});
it('keeps one-date unlisted repeats private and reconciles their retry after the scheduled date',async()=>{
  const body={...input(1,[6]),visibility:'unlisted'},p=await preview(body),confirmed={...body,planHash:p.planHash};
  const response=await call('',confirmed);expect(response.status,await response.clone().text()).toBe(201);
  const saved=await response.json();expect(saved.series).toBeNull();expect(count('game_schedule_series')).toBe(0);
  expect((await call('/'+saved.game.id,undefined,{cookie:''})).status).toBe(404);
  vi.mocked(Date.now).mockReturnValue(Date.parse('2026-12-10T18:00:00Z'));
  expect((await call('',confirmed)).status).toBe(200);expect(count('games')).toBe(1);
  expect((await call('/'+saved.game.id+'/series/extend/preview',extension())).status).toBe(409);
});

async function legacy(weeks=4,grouped=false){
  const {schedule:_rule,...body}=input();
  const response=await call('',{...body,repeatWeeks:weeks,...(grouped?{groupId,visibility:'group'}:{})});
  expect(response.status,await response.clone().text()).toBe(201);return response.json();
}
function adoption(templateGameId:string,originalStartLocal?:string){return {requestId:crypto.randomUUID(),templateGameId,acknowledgeOriginalSchedule:true,...(originalStartLocal===undefined?{}:{originalStartLocal})};}
async function adoptPreview(id:string,body:ReturnType<typeof adoption>){const response=await call('/'+id+'/series/adopt/preview',body);expect(response.status,await response.clone().text()).toBe(200);return response.json();}
it('adopts a reviewed legacy series without rewriting any game, attendance, invitation or history record',async()=>{
  const saved=await legacy(),id=saved.game.id;
  const rows=db.sqlite.prepare('SELECT * FROM games ORDER BY series_week').all();
  db.sqlite.prepare("UPDATE games SET status='cancelled' WHERE id=?").run(rows[1].id);
  db.sqlite.exec("UPDATE players SET discoverable=1 WHERE id='other'");await invitePlayer(db,'host','other',id);
  const beforeGames=db.sqlite.prepare('SELECT * FROM games ORDER BY id').all(),beforePlayers=db.sqlite.prepare('SELECT * FROM game_participants').all(),beforeInvites=db.sqlite.prepare('SELECT * FROM player_game_invitations').all();
  const body=adoption(id),p=await adoptPreview(id,body);
  expect(p.originLocalDate).toBe('2026-12-05');expect(p.source).toBe('consistent-legacy-labels');expect(p.coverageEndLocalDate).toBe('2027-01-02');
  const response=await call('/'+id+'/series/adopt/apply',{...body,planHash:p.planHash});expect(response.status,await response.clone().text()).toBe(201);
  expect(db.sqlite.prepare('SELECT * FROM games ORDER BY id').all()).toEqual(beforeGames);
  expect(db.sqlite.prepare('SELECT * FROM game_participants').all()).toEqual(beforePlayers);expect(db.sqlite.prepare('SELECT * FROM player_game_invitations').all()).toEqual(beforeInvites);
  const ext=extension(2),ep=await extendPreview(id,ext);expect(ep.first.startLocal).toBe('2027-01-02T10:00');expect(ep.first.ordinal).toBe(5);
  expect((await call('/'+id+'/series/extend/apply',{...ext,planHash:ep.planHash})).status).toBe(201);
  expect(count('games')).toBe(6);expect(db.sqlite.prepare('SELECT series_week,series_weeks FROM games WHERE id=?').get(id)).toEqual({series_week:1,series_weeks:4});
});
it('uses reviewed original identities for moved games instead of deriving them from current weekdays',async()=>{
  const saved=await legacy(),id=saved.game.id;
  db.sqlite.exec('UPDATE games SET starts_at=starts_at+86400000,ends_at=ends_at+86400000,series_exception=1,version=version+1');
  const body=adoption(id);
  expect((await call('/'+id+'/series/adopt/preview',body)).status).toBe(409);
  const explicit=adoption(id,'2026-12-05T10:00'),p=await adoptPreview(id,explicit);expect(p.source).toBe('reviewer-supplied');
  expect(p.occurrences[0].currentStartLocal).toBe('2026-12-06T10:00');expect(p.occurrences[0].originalStartLocal).toBe('2026-12-05T10:00');
  expect((await call('/'+id+'/series/adopt/apply',{...explicit,planHash:p.planHash})).status).toBe(201);
  expect(db.sqlite.prepare('SELECT DISTINCT original_weekday FROM game_schedule_occurrences').all()).toEqual([{original_weekday:6}]);
  expect(db.sqlite.prepare('SELECT starts_at FROM games WHERE id=?').get(id).starts_at).toBe(Date.parse('2026-12-06T10:00:00Z'));
});
it('preserves private-group shared messages, room identity, reads and mute state during adoption',async()=>{
  group();const saved=await legacy(4,true),id=saved.game.id,room='series:'+saved.game.seriesId;
  db.sqlite.prepare("INSERT INTO game_chat_messages(id,game_id,author_id,body,client_id,created_at) VALUES ('saved-message',?,'host','History stays','saved-client',?)").run(room,Date.now());
  db.sqlite.prepare("INSERT INTO game_chat_reads(game_id,player_id,last_seq,muted) SELECT ?,'host',MAX(seq),1 FROM game_chat_messages WHERE game_id=?").run(room,room);
  const before={rooms:db.sqlite.prepare('SELECT * FROM game_chat_rooms').all(),messages:db.sqlite.prepare('SELECT * FROM game_chat_messages').all(),reads:db.sqlite.prepare('SELECT * FROM game_chat_reads').all()};
  const body=adoption(id),p=await adoptPreview(id,body);expect((await call('/'+id+'/series/adopt/apply',{...body,planHash:p.planHash})).status).toBe(201);
  expect(db.sqlite.prepare('SELECT * FROM game_chat_rooms').all()).toEqual(before.rooms);expect(db.sqlite.prepare('SELECT * FROM game_chat_messages').all()).toEqual(before.messages);expect(db.sqlite.prepare('SELECT * FROM game_chat_reads').all()).toEqual(before.reads);
  expect((await call('/'+id+'/series/preview',{})).status).toBe(409);expect((await call('/'+id+'/cancel',{})).status).toBe(409);
});
it.each(['edit','remove','extra','permission','failure'])('aborts all adoption metadata on a concurrent %s',async(reason)=>{
  group();const saved=await legacy(4,true),id=saved.game.id,body=adoption(id),p=await adoptPreview(id,body);
  if(reason==='failure')db.failAt=3;
  else db.beforeBatch=()=>{
    if(reason==='edit')db.sqlite.prepare('UPDATE games SET starts_at=starts_at+86400000,ends_at=ends_at+86400000,version=version+1 WHERE id=?').run(id);
    if(reason==='remove')db.sqlite.prepare('DELETE FROM games WHERE id=?').run(id);
    if(reason==='extra'){
      const row={...db.sqlite.prepare('SELECT * FROM games WHERE id=?').get(id),id:crypto.randomUUID(),request_id:crypto.randomUUID(),series_week:null};
      db.sqlite.prepare('INSERT INTO games('+Object.keys(row).join(',')+') VALUES ('+Object.keys(row).map(()=>'?').join(',')+')').run(...Object.values(row));
    }
    if(reason==='permission')db.sqlite.exec("UPDATE group_memberships SET status='removed'");
  };
  expect((await call('/'+id+'/series/adopt/apply',{...body,planHash:p.planHash})).status).toBe(409);
  for(const table of ['game_schedule_series','game_schedule_occurrences','game_schedule_operations'])expect(count(table)).toBe(0);
});
it('reconciles adoption after extension, rejects changed input, and deduplicates a competing adoption',async()=>{
  const saved=await legacy(),id=saved.game.id,body=adoption(id),p=await adoptPreview(id,body),confirmed={...body,planHash:p.planHash};
  db.beforeBatch=async()=>{expect((await call('/'+id+'/series/adopt/apply',confirmed)).status).toBe(201);};
  expect((await call('/'+id+'/series/adopt/apply',confirmed)).status).toBe(200);
  const ext=extension(1),ep=await extendPreview(id,ext);expect((await call('/'+id+'/series/extend/apply',{...ext,planHash:ep.planHash})).status).toBe(201);
  expect((await call('/'+id+'/series/adopt/apply',confirmed)).status).toBe(200);
  expect((await call('/'+id+'/series/adopt/apply',{...confirmed,originalStartLocal:'2026-12-06T10:00'})).status).toBe(409);
  expect(count('game_schedule_series')).toBe(1);expect(count('games')).toBe(5);
});
it('rejects incomplete, ended and standalone series without silently converting them',async()=>{
  const saved=await legacy(),id=saved.game.id;
  db.sqlite.prepare('DELETE FROM games WHERE series_week=4').run();
  expect((await call('/'+id+'/series/adopt/preview',adoption(id))).status).toBe(409);
  db.sqlite.exec("UPDATE games SET status='cancelled'");expect((await call('/'+id+'/series/adopt/preview',adoption(id))).status).toBe(409);
  const single=await create(input(1,[6])),one=await single.json();expect((await call('/'+one.game.id+'/series/adopt/preview',adoption(one.game.id))).status).toBe(409);
  expect(count('game_schedule_series')).toBe(0);
});

async function credentials(id:string,native=false){
  const value='synthetic-session-for-'+id+'-with-enough-entropy';
  db.sqlite.prepare('INSERT OR IGNORE INTO players(id,display_name,discoverable,created_at,updated_at) VALUES (?,?,1,?,?)').run(id,id,Date.now(),Date.now());
  db.sqlite.exec("UPDATE players SET discoverable=1 WHERE id='other'");
  db.sqlite.prepare('INSERT INTO auth_sessions(id,player_id,token_hash,csrf_token,client_type,created_at,expires_at) VALUES (?,?,?,?,?,?,?)').run(id+'-session',id,await hashToken(value),'csrf',native?'ios':'web',Date.now(),Date.now()+365*86400000);
  return native?{bearer:value,cookie:''}:{cookie:'oc_session='+value};
}
it('keeps modern invitations, approval requests, guests and capacity independent across dates',async()=>{
  const saved=await existing(1),first=saved.game.id,second=db.sqlite.prepare('SELECT id FROM games WHERE id!=?').get(first).id;
  const other=await credentials('other');
  await invitePlayer(db,'host','other',first);
  expect(db.sqlite.prepare('SELECT game_id FROM player_game_invitations').all()).toEqual([{game_id:first}]);
  expect((await call('/'+first+'/join',{},other)).status).toBe(200);
  expect(db.sqlite.prepare('SELECT game_id,status FROM game_join_requests').all()).toEqual([{game_id:first,status:'pending'}]);
  expect((await call('/'+first+'/approve',{playerId:'other'})).status).toBe(200);
  expect((await call('/'+first+'/request-guests',{guestCount:1},other)).status).toBe(200);
  expect((await call('/'+first+'/approve-guests',{playerId:'other'})).status).toBe(200);
  expect((await call('/'+first+'/request-guests',{guestCount:1})).status).toBe(200);
  expect(db.sqlite.prepare('SELECT SUM(1+guest_count) n FROM game_participants WHERE game_id=?').get(first).n).toBe(4);
  expect(db.sqlite.prepare('SELECT SUM(1+guest_count) n FROM game_participants WHERE game_id=?').get(second).n).toBe(1);
  expect(db.sqlite.prepare('SELECT COUNT(*) n FROM game_guest_requests WHERE game_id=?').get(second).n).toBe(0);
  expect(db.sqlite.prepare('SELECT COUNT(*) n FROM game_join_requests WHERE game_id=?').get(second).n).toBe(0);
});
it('keeps modern group waitlists and reserved capacity independent across dates',async()=>{
  group();const response=await create({...input(1),groupId}),saved=await response.json(),first=saved.game.id;
  const second=db.sqlite.prepare('SELECT id FROM games WHERE id!=?').get(first).id;
  const other=await credentials('other');
  db.sqlite.prepare("INSERT INTO group_memberships(group_id,player_id,role,status,created_at,updated_at) VALUES (?,'other','member','active',?,?)").run(groupId,Date.now(),Date.now());
  expect((await call('/'+first+'/request-guests',{guestCount:3})).status).toBe(200);
  expect((await call('/'+first+'/join-waitlist',{},other)).status).toBe(200);
  expect(db.sqlite.prepare('SELECT game_id,status FROM game_waitlist').all()).toEqual([{game_id:first,status:'waiting'}]);
  expect((await call('/'+second+'/join',{},other)).status).toBe(200);
  expect((await call('/'+first+'/cancel-guests',{})).status).toBe(200);
  const state=await call('/'+first+'/participation',undefined,other);expect(state.status).toBe(200);
  expect(db.sqlite.prepare('SELECT status FROM game_waitlist WHERE game_id=?').get(first).status).toBe('offered');
  expect((await call('/'+first+'/accept-waitlist',{},other)).status).toBe(200);
  expect(db.sqlite.prepare("SELECT COUNT(*) n FROM game_participants WHERE player_id='other'").get().n).toBe(2);
  expect(count('game_waitlist')).toBe(0);
});
it('supports native bearer preview/create/extension with current CSRF and keeps web tokens out of bearer transport',async()=>{
  const native=await credentials('host',true),body=input(2);
  expect((await call('/schedule-preview',body,{bearer:token,cookie:''})).status).toBe(401);
  expect((await call('/schedule-preview',body,{...native,csrf:'bad'})).status).toBe(403);
  const p=await call('/schedule-preview',body,native);expect(p.status).toBe(200);
  const response=await call('',{...body,planHash:(await p.json()).planHash},native);expect(response.status,await response.clone().text()).toBe(201);
  const saved=await response.json(),ext=extension(1);
  const ep=await call('/'+saved.game.id+'/series/extend/preview',ext,native);expect(ep.status).toBe(200);
  expect((await call('/'+saved.game.id+'/series/extend/apply',{...ext,planHash:(await ep.json()).planHash},native)).status).toBe(201);
});
it('keeps existing website game DTO/date formatting compatible with modern, standalone and adopted responses',async()=>{
  const modern=await existing(1),singleResponse=await create(input(1,[6])),single=await singleResponse.json(),old=await legacy(2);
  const b=adoption(old.game.id),p=await adoptPreview(old.game.id,b);expect((await call('/'+old.game.id+'/series/adopt/apply',{...b,planHash:p.planHash})).status).toBe(201);
  for(const saved of [modern,single,old]){
    const response=await call('/'+saved.game.id);expect(response.status).toBe(200);
    const game=(await response.json()).game as Game;
    expect(game.id).toBe(saved.game.id);expect(gameDate(game)).toContain('10:00');expect(game.capacity).toBe(4);expect(game.organizer.displayName).toBe('host');
  }
  expect(modern.game.seriesWeek).toBe(1);expect(modern.game.seriesWeeks).toBe(1);expect(single.game.seriesId).toBeNull();expect(old.game.seriesWeek).toBe(1);
});
it('does not count modern child dates as separate submissions when an older client creates next',async()=>{
  await existing(26,[1,2,3,4,5,6,7]);const saved=await legacy(2);expect(saved.game.seriesWeeks).toBe(2);expect(count('games')).toBe(184);
});
it('rejects complete ended series and expired original coverage even if exceptions were moved into the future',async()=>{
  const saved=await legacy(),id=saved.game.id;
  db.sqlite.exec("UPDATE games SET status='cancelled'");
  expect((await call('/'+id+'/series/adopt/preview',adoption(id))).status).toBe(409);
  db.sqlite.exec("UPDATE games SET status='scheduled',starts_at=starts_at+10368000000,ends_at=ends_at+10368000000,series_exception=1");
  vi.mocked(Date.now).mockReturnValue(Date.parse('2027-03-01T18:00:00Z'));
  const response=await call('/'+id+'/series/adopt/preview',adoption(id,'2026-12-05T10:00'));
  expect(response.status).toBe(409);expect((await response.json()).error).toContain('expired');expect(count('game_schedule_series')).toBe(0);
});
it('adopts a full 12-week source with large saved notes using the complete snapshot guard',async()=>{
  const saved=await legacy(12),id=saved.game.id;db.sqlite.prepare('UPDATE games SET notes=?').run('n'.repeat(1000));
  const body=adoption(id),p=await adoptPreview(id,body);expect(p.occurrences).toHaveLength(12);
  expect((await call('/'+id+'/series/adopt/apply',{...body,planHash:p.planHash})).status).toBe(201);
  expect(count('game_schedule_occurrences')).toBe(12);expect(db.sqlite.prepare('SELECT covered_weeks FROM game_schedule_series').get().covered_weeks).toBe(12);
});
it('rejects unauthorized adoption, missing acknowledgement, foreign defaults and malformed original rules',async()=>{
  const saved=await legacy(),id=saved.game.id,body=adoption(id),other=await credentials('other');
  expect((await call('/'+id+'/series/adopt/preview',body,other)).status).toBe(404);
  expect((await call('/'+id+'/series/adopt/preview',body,{csrf:'bad'})).status).toBe(403);
  expect((await call('/'+id+'/series/adopt/preview',{...body,acknowledgeOriginalSchedule:false})).status).toBe(400);
  expect((await call('/'+id+'/series/adopt/preview',{...body,templateGameId:crypto.randomUUID()})).status).toBe(400);
  expect((await call('/'+id+'/series/adopt/preview',{...body,originalStartLocal:'2026-02-30T10:00'})).status).toBe(400);expect(count('game_schedule_series')).toBe(0);
});

function cancellation(scope='weekday',version=1){return {scope,expectedVersion:version,requestId:crypto.randomUUID()};}
async function cancelPreview(id:string,body:ReturnType<typeof cancellation>){
  const response=await call('/'+id+'/series/cancel/preview',body);expect(response.status,await response.clone().text()).toBe(200);return response.json();
}
async function cancel(id:string,scope='weekday',version=1){
  const body=cancellation(scope,version),p=await cancelPreview(id,body);
  return call('/'+id+'/series/cancel/apply',{...body,planHash:p.planHash});
}
function orderedGames(){return db.sqlite.prepare('SELECT g.*,m.ordinal,m.original_weekday FROM games g JOIN game_schedule_occurrences m ON m.game_id=g.id ORDER BY m.ordinal').all();}
function cleanContexts(){expect(count('game_schedule_transfer_context')).toBe(0);expect(count('game_schedule_archive_context')).toBe(0);expect(count('game_schedule_management_context')).toBe(0);expect(count('notification_action_context')).toBe(0);expect(db.sqlite.prepare('PRAGMA foreign_key_check').all()).toEqual([]);}
it('cancels one game while preserving IDs, attendance and its repeat weekday for later extension',async()=>{
  const saved=await existing(4),id=saved.game.id,attendance=db.sqlite.prepare('SELECT * FROM game_participants').all();
  const response=await cancel(id,'single');expect(response.status,await response.clone().text()).toBe(201);
  expect((await response.json()).changed).toBe(1);
  expect(orderedGames().filter(g=>g.status==='cancelled').map(g=>g.id)).toEqual([id]);
  expect(db.sqlite.prepare('SELECT weekdays_mask,version FROM game_schedule_series').get()).toEqual({weekdays_mask:6,version:2});
  expect(db.sqlite.prepare('SELECT * FROM game_participants').all()).toEqual(attendance);
  const body=extension(2,2),p=await extendPreview(id,body);expect(p.weekdays).toEqual([2,3]);
  expect((await call('/'+id+'/series/extend/apply',{...body,planHash:p.planHash})).status).toBe(201);expect(count('games')).toBe(12);cleanContexts();
});
it('stops original Tuesdays from the selected ordinal, including a Tuesday moved to Friday, and excludes them from extension',async()=>{
  const saved=await existing(4),rows=orderedGames(),anchor=rows[4];
  seedScheduleException("UPDATE games SET starts_at=starts_at+259200000,ends_at=ends_at+259200000,series_exception=1 WHERE id='"+anchor.id+"'");
  const body=cancellation(),p=await cancelPreview(anchor.id,body);
  expect(p.affected.map((g:any)=>g.ordinal)).toEqual([5,7]);expect(p.affected[0].originalWeekday).toBe(2);expect(p.affected[0].startsAt).toBe('2026-12-25T10:00:00.000Z');
  expect(p.pattern).toEqual({weekdays:[3],status:'active'});
  const response=await call('/'+anchor.id+'/series/cancel/apply',{...body,planHash:p.planHash});expect(response.status,await response.clone().text()).toBe(201);
  expect(orderedGames().filter(g=>g.status==='cancelled').map(g=>g.ordinal)).toEqual([5,7]);
  expect(orderedGames().filter(g=>g.original_weekday===3).every(g=>g.status==='scheduled')).toBe(true);
  const ext=extension(2,2),ep=await extendPreview(saved.game.id,ext);expect(ep.weekdays).toEqual([3]);expect(ep.totalOccurrences).toBe(2);
  expect((await call('/'+saved.game.id+'/series/extend/apply',{...ext,planHash:ep.planHash})).status).toBe(201);
  expect(orderedGames().filter(g=>g.ordinal>8).map(g=>g.original_weekday)).toEqual([3,3]);cleanContexts();
});
it('closes extension when cancelling all following original positions',async()=>{
  await existing(4);const rows=orderedGames(),id=rows[4].id;
  seedScheduleException("UPDATE games SET starts_at=starts_at+259200000,ends_at=ends_at+259200000,series_exception=1 WHERE id='"+id+"'");
  const response=await cancel(id,'future');expect(response.status,await response.clone().text()).toBe(201);
  expect((await response.json()).pattern.status).toBe('closed');expect(orderedGames().filter(g=>g.status==='cancelled').map(g=>g.ordinal)).toEqual([5,6,7,8]);
  expect((await call('/'+id+'/series/extend/preview',extension(1,2))).status).toBe(400);cleanContexts();
});
it('closes a final weekday and still permits cancellation of an earlier upcoming game',async()=>{
  await existing(4,[2]);const rows=orderedGames();
  const response=await cancel(rows[2].id);expect(response.status).toBe(201);expect((await response.json()).pattern).toEqual({weekdays:[],status:'closed'});
  expect((await cancel(rows[0].id,'single',2)).status).toBe(201);
  expect(orderedGames().filter(g=>g.status==='scheduled').map(g=>g.ordinal)).toEqual([2]);cleanContexts();
});
it('can stop a still-active weekday with zero eligible targets after individual cancellations',async()=>{
  await existing(2,[2]);const rows=orderedGames();
  expect((await cancel(rows[0].id,'single',1)).status).toBe(201);expect((await cancel(rows[1].id,'single',2)).status).toBe(201);
  const response=await cancel(rows[0].id,'weekday',3);expect(response.status).toBe(201);const result=await response.json();expect(result.changed).toBe(0);expect(result.pattern.status).toBe('closed');cleanContexts();
});
it('skips past/started and already-cancelled positions while retaining their history',async()=>{
  const saved=await existing(4);const rows=orderedGames();expect((await cancel(rows[6].id,'single')).status).toBe(201);
  vi.mocked(Date.now).mockReturnValue(Date.parse('2026-12-16T12:00:00Z'));
  const body=cancellation('weekday',2),p=await cancelPreview(saved.game.id,body);
  expect(p.skippedCounts).toEqual({alreadyCancelled:1,pastOrStarted:2,notManaged:0});expect(p.affected.map((g:any)=>g.ordinal)).toEqual([5]);
  expect((await call('/'+saved.game.id+'/series/cancel/apply',{...body,planHash:p.planHash})).status).toBe(201);
  expect(orderedGames()[0].status).toBe('scheduled');expect(count('games')).toBe(8);cleanContexts();
});
it('reconciles a cancellation after its anchor date passes and rejects changed-scope/request reuse',async()=>{
  const saved=await existing(4),body=cancellation(),p=await cancelPreview(saved.game.id,body),confirmed={...body,planHash:p.planHash};
  expect((await call('/'+saved.game.id+'/series/cancel/apply',confirmed)).status).toBe(201);
  const events=count('notification_events');vi.mocked(Date.now).mockReturnValue(Date.parse('2027-01-01T12:00:00Z'));
  expect((await call('/'+saved.game.id+'/series/cancel/apply',confirmed)).status).toBe(200);
  expect((await call('/'+saved.game.id+'/series/cancel/apply',{...confirmed,scope:'future'})).status).toBe(409);expect(count('notification_events')).toBe(events);cleanContexts();
});
it('reconciles a lost response without rerunning cancellation notifications',async()=>{
  const saved=await existing(4),body=cancellation(),p=await cancelPreview(saved.game.id,body),confirmed={...body,planHash:p.planHash};
  const original=db.batch.bind(db);vi.spyOn(db,'batch').mockImplementationOnce(async statements=>{await original(statements);throw new Error('Lost cancellation response');});
  expect((await call('/'+saved.game.id+'/series/cancel/apply',confirmed)).status).toBe(200);
  expect(count('game_schedule_cancel_targets')).toBe(4);expect(count('game_schedule_operations')).toBe(2);cleanContexts();
});
it.each(['failure','session','permission','archive'])('rolls back pattern, games, audit and notifications after cancellation %s',async reason=>{
  group();const response=await create({...input(4),groupId}),saved=await response.json(),body=cancellation(),p=await cancelPreview(saved.game.id,body);
  const before={root:db.sqlite.prepare('SELECT * FROM game_schedule_series').get(),games:db.sqlite.prepare('SELECT * FROM games ORDER BY id').all(),events:db.sqlite.prepare('SELECT * FROM notification_events').all()};
  if(reason==='failure')db.failAt=6;
  else db.beforeBatch=()=>{
    if(reason==='session')db.sqlite.exec('UPDATE auth_sessions SET revoked_at=1');
    if(reason==='permission')db.sqlite.exec("UPDATE group_memberships SET status='removed'");
    if(reason==='archive')seedGroupArchive();
  };
  expect((await call('/'+saved.game.id+'/series/cancel/apply',{...body,planHash:p.planHash})).status).toBe(409);
  expect(db.sqlite.prepare('SELECT * FROM game_schedule_series').get()).toEqual(before.root);expect(db.sqlite.prepare('SELECT * FROM games ORDER BY id').all()).toEqual(before.games);expect(db.sqlite.prepare('SELECT * FROM notification_events').all()).toEqual(before.events);
  expect(count('game_schedule_operations')).toBe(1);expect(count('game_schedule_cancel_targets')).toBe(0);cleanContexts();
});
it('serializes extension winning against a stopped-weekday confirmation',async()=>{
  const saved=await existing(4),body=cancellation(),p=await cancelPreview(saved.game.id,body),ext=extension(2),ep=await extendPreview(saved.game.id,ext);
  db.beforeBatch=async()=>{expect((await call('/'+saved.game.id+'/series/extend/apply',{...ext,planHash:ep.planHash})).status).toBe(201);};
  expect((await call('/'+saved.game.id+'/series/cancel/apply',{...body,planHash:p.planHash})).status).toBe(409);
  expect(orderedGames().every(g=>g.status==='scheduled')).toBe(true);expect(count('games')).toBe(12);cleanContexts();
});
it('serializes a weekday stop winning against an old extension preview',async()=>{
  const saved=await existing(4),body=cancellation(),p=await cancelPreview(saved.game.id,body),ext=extension(2),ep=await extendPreview(saved.game.id,ext);
  db.beforeBatch=async()=>{expect((await call('/'+saved.game.id+'/series/cancel/apply',{...body,planHash:p.planHash})).status).toBe(201);};
  expect((await call('/'+saved.game.id+'/series/extend/apply',{...ext,planHash:ep.planHash})).status).toBe(409);expect(count('games')).toBe(8);
  const next=await extendPreview(saved.game.id,extension(2,2));expect(next.weekdays).toEqual([3]);cleanContexts();
});
it('cancels adopted legacy records through guarded targets while rejecting unbound legacy writes',async()=>{
  const saved=await legacy(4),id=saved.game.id,b=adoption(id),p=await adoptPreview(id,b);expect((await call('/'+id+'/series/adopt/apply',{...b,planHash:p.planHash})).status).toBe(201);
  expect(()=>db.sqlite.exec("UPDATE games SET status='cancelled',version=version+1")).toThrow(/revision-aware/);
  expect((await cancel(id,'single')).status).toBe(201);
  expect(db.sqlite.prepare('SELECT series_week,series_weeks,status FROM games WHERE id=?').get(id)).toEqual({series_week:1,series_weeks:4,status:'cancelled'});cleanContexts();
});
it('keeps attendance, guest counts, invitation and shared chat records and notifies each eligible recipient once',async()=>{
  group();const response=await create({...input(2),groupId}),saved=await response.json(),id=saved.game.id,other=await credentials('other');
  const waiting=await credentials('waiting');
  for(const player of ['other','waiting'])db.sqlite.prepare("INSERT INTO group_memberships(group_id,player_id,role,status,created_at,updated_at) VALUES (?,?,'member','active',?,?)").run(groupId,player,Date.now(),Date.now());
  await invitePlayer(db,'host','waiting',id);
  expect((await call('/'+id+'/join',{},other)).status).toBe(200);expect((await call('/'+id+'/request-guests',{guestCount:2})).status).toBe(200);
  expect((await call('/'+id+'/join-waitlist',{},waiting)).status).toBe(200);
  const room='series:'+saved.series.id;
  db.sqlite.prepare("INSERT INTO game_chat_messages(id,game_id,author_id,body,client_id,created_at) VALUES ('kept',?,'host','Keep this conversation','kept',?)").run(room,Date.now());
  const before={players:db.sqlite.prepare('SELECT * FROM game_participants').all(),invites:db.sqlite.prepare('SELECT * FROM player_game_invitations').all(),messages:db.sqlite.prepare('SELECT * FROM game_chat_messages').all()};
  const applied=await cancel(id,'single');expect(applied.status,await applied.clone().text()).toBe(201);
  expect(db.sqlite.prepare('SELECT * FROM game_participants').all()).toEqual(before.players);expect(db.sqlite.prepare('SELECT * FROM player_game_invitations').all()).toEqual(before.invites);expect(db.sqlite.prepare('SELECT * FROM game_chat_messages').all()).toEqual(before.messages);
  const notices=db.sqlite.prepare("SELECT recipient_id,actor_id FROM game_notifications WHERE game_id=? AND kind='game_cancelled' ORDER BY recipient_id").all(id);
  expect(notices).toEqual([{recipient_id:'other',actor_id:'host'},{recipient_id:'waiting',actor_id:'host'}]);cleanContexts();
});
it('rejects expired previews, bad scopes, authorization and native CSRF without partial writes',async()=>{
  const saved=await existing(2),id=saved.game.id,body=cancellation(),p=await cancelPreview(id,body),other=await credentials('other'),native=await credentials('host',true);
  expect((await call('/'+id+'/series/cancel/preview',body,other)).status).toBe(404);
  expect((await call('/'+id+'/series/cancel/preview',body,{...native,csrf:'bad'})).status).toBe(403);
  expect((await call('/'+id+'/series/cancel/preview',{...body,scope:'Tuesday'})).status).toBe(400);
  expect((await call('/'+id+'/series/cancel/preview',{...body,scope:['weekday']})).status).toBe(400);
  vi.mocked(Date.now).mockReturnValue(Date.parse('2026-12-08T10:00:00Z'));
  expect((await call('/'+id+'/series/cancel/apply',{...body,planHash:p.planHash})).status).toBe(409);
  expect(orderedGames().every(g=>g.status==='scheduled')).toBe(true);cleanContexts();
});
it('cancels the maximum 182-date creation in one atomic confirmation',async()=>{
  const saved=await existing(26,[1,2,3,4,5,6,7]),id=saved.game.id,body=cancellation('future'),p=await cancelPreview(id,body);
  expect(p.affectedCount).toBe(182);const response=await call('/'+id+'/series/cancel/apply',{...body,planHash:p.planHash});expect(response.status,await response.clone().text()).toBe(201);
  expect(count('games')).toBe(182);expect(orderedGames().every(g=>g.status==='cancelled')).toBe(true);expect(db.lastBatchSize).toBe(188);cleanContexts();
});
it('attributes a native coowner cancellation to that manager and notifies the organizer once',async()=>{
  group();const response=await create({...input(2),groupId}),saved=await response.json(),id=saved.game.id,native=await credentials('other',true);
  db.sqlite.prepare("INSERT INTO group_memberships(group_id,player_id,role,assigned_role,status,created_at,updated_at) VALUES (?,'other','member','coowner','active',?,?)").run(groupId,Date.now(),Date.now());
  expect((await call('/'+id+'/join',{},native)).status).toBe(200);
  const body=cancellation('single'),p=await call('/'+id+'/series/cancel/preview',body,native);expect(p.status).toBe(200);
  expect((await call('/'+id+'/series/cancel/apply',{...body,planHash:(await p.json()).planHash},native)).status).toBe(201);
  expect(db.sqlite.prepare("SELECT recipient_id,actor_id FROM game_notifications WHERE game_id=? AND kind='game_cancelled'").all(id)).toEqual([{recipient_id:'host',actor_id:'other'}]);cleanContexts();
});
it('bounds cancellation submissions and rolls back the eleventh operation',async()=>{
  await existing(26);const rows=orderedGames();
  for(let i=0;i<10;i++)expect((await cancel(rows[i].id,'single',i+1)).status).toBe(201);
  expect((await cancel(rows[10].id,'single',11)).status).toBe(409);
  expect(db.sqlite.prepare('SELECT version FROM game_schedule_series').get().version).toBe(11);expect(orderedGames().filter(g=>g.status==='cancelled')).toHaveLength(10);cleanContexts();
});
it('handles lifetime history above 182 and rejects oversized confirmations without truncating the selection',async()=>{
  const saved=await existing(26,[1,2,3,4,5,6,7]);
  vi.mocked(Date.now).mockReturnValue(Date.parse('2027-06-04T18:00:00Z'));
  let ext=extension(26),p=await extendPreview(saved.game.id,ext);expect((await call('/'+saved.game.id+'/series/extend/apply',{...ext,planHash:p.planHash})).status).toBe(201);
  vi.mocked(Date.now).mockReturnValue(Date.parse('2027-12-03T18:00:00Z'));
  ext=extension(26,2);p=await extendPreview(saved.game.id,ext);expect((await call('/'+saved.game.id+'/series/extend/apply',{...ext,planHash:p.planHash})).status).toBe(201);expect(count('games')).toBe(546);
  // Synthetic history of individually moved exceptions. The reschedule UI/API
  // is a later gate; restore protection before exercising cancellation.
  const movedStart=Date.parse('2027-12-08T10:00:00Z');
  seedScheduleException(`UPDATE games SET starts_at=${movedStart}+(SELECT ordinal FROM game_schedule_occurrences m WHERE m.game_id=games.id)*3600000,ends_at=${movedStart+3600000}+(SELECT ordinal FROM game_schedule_occurrences m WHERE m.game_id=games.id)*3600000,series_exception=1`);
  const oversized=await call('/'+saved.game.id+'/series/cancel/preview',cancellation('future',3));expect(oversized.status).toBe(409);expect(await oversized.json()).toMatchObject({code:'schedule_selection_too_large',limit:512});
  expect(orderedGames().every(g=>g.status==='scheduled')).toBe(true);expect(db.sqlite.prepare('SELECT version FROM game_schedule_series').get().version).toBe(3);
  const rows=orderedGames(),body=cancellation('future',3),page=await cancelPreview(rows[34].id,body);expect(page.affectedCount).toBe(512);
  const applied=await call('/'+rows[34].id+'/series/cancel/apply',{...body,planHash:page.planHash});expect(applied.status,await applied.clone().text()).toBe(201);
  expect(orderedGames().filter(g=>g.status==='cancelled')).toHaveLength(512);expect(orderedGames().slice(0,34).every(g=>g.status==='scheduled')).toBe(true);expect(db.lastBatchSize).toBe(518);cleanContexts();
});
it('treats mixed-case preview actions as read-only even when a valid confirmation hash is supplied',async()=>{
  const saved=await existing(2),id=saved.game.id,body=cancellation(),p=await cancelPreview(id,body);
  expect((await call('/'+id+'/SERIES/CANCEL/PREVIEW',{...body,planHash:p.planHash})).status).toBe(200);
  const ext=extension(1),ep=await extendPreview(id,ext);
  expect((await call('/'+id+'/SERIES/EXTEND/PREVIEW',{...ext,planHash:ep.planHash})).status).toBe(200);
  const old=await legacy(2),a=adoption(old.game.id),ap=await adoptPreview(old.game.id,a);
  expect((await call('/'+old.game.id+'/SERIES/ADOPT/PREVIEW',{...a,planHash:ap.planHash})).status).toBe(200);
  expect(count('games')).toBe(6);expect(count('game_schedule_series')).toBe(1);expect(count('game_schedule_operations')).toBe(1);
  expect(db.sqlite.prepare("SELECT COUNT(*) n FROM games WHERE status='cancelled'").get().n).toBe(0);cleanContexts();
});

async function archiveGroup(options:{cookie?:string;bearer?:string}={}){
 return handleGroups(new Request(origin+'/api/groups/'+groupId+'/archive',{method:'POST',headers:{Origin:origin,Cookie:options.cookie??'oc_session='+token,...(options.bearer?{Authorization:'Bearer '+options.bearer}:{}),'X-CSRF-Token':'csrf','Content-Type':'application/json'},body:'{}'}),env);
}
it('archives mixed modern, adopted, legacy and standalone group games atomically with history intact',async()=>{
 group();const modern=await create({...input(26,[1,2,3,4,5,6,7]),groupId});expect(modern.status).toBe(201);
 const old=await legacy(4,true),a=adoption(old.game.id),ap=await adoptPreview(old.game.id,a);expect((await call('/'+old.game.id+'/series/adopt/apply',{...a,planHash:ap.planHash})).status).toBe(201);
 expect((await legacy(2,true)).game.id).toBeTruthy();
 const single={...input(1,[6]),groupId};expect((await create(single)).status).toBe(201);
 const before=db.sqlite.prepare('SELECT id,organizer_id,starts_at,ends_at,series_week,series_weeks FROM games ORDER BY id').all();
 const attendance=db.sqlite.prepare('SELECT * FROM game_participants ORDER BY game_id,player_id').all();
 const rooms=db.sqlite.prepare('SELECT game_id FROM game_chat_rooms ORDER BY game_id').all();
 const response=await archiveGroup();expect(response.status,await response.clone().text()).toBe(200);
 expect(db.sqlite.prepare("SELECT COUNT(*) n FROM games WHERE status='cancelled'").get().n).toBe(189);
 expect(db.sqlite.prepare('SELECT id,organizer_id,starts_at,ends_at,series_week,series_weeks FROM games ORDER BY id').all()).toEqual(before);
 expect(db.sqlite.prepare('SELECT * FROM game_participants ORDER BY game_id,player_id').all()).toEqual(attendance);
 expect(db.sqlite.prepare('SELECT game_id FROM game_chat_rooms ORDER BY game_id').all()).toEqual(rooms);
 expect(db.sqlite.prepare('SELECT status,version FROM game_schedule_series').all()).toEqual([{status:'closed',version:2},{status:'closed',version:2}]);
 expect(db.sqlite.prepare("SELECT actor_id,kind FROM game_schedule_operations WHERE kind='group_archive'").all()).toEqual([{actor_id:'host',kind:'group_archive'},{actor_id:'host',kind:'group_archive'}]);
 expect((await archiveGroup()).status).toBe(403);cleanContexts();
});
it.each(['session','owner','failure'])('leaves archive and series unchanged after %s failure',async reason=>{
 group();expect((await create({...input(2),groupId})).status).toBe(201);
 const before={roots:db.sqlite.prepare('SELECT * FROM game_schedule_series').all(),games:db.sqlite.prepare('SELECT * FROM games ORDER BY id').all(),events:count('notification_events')};
 if(reason==='failure')db.sqlite.exec("CREATE TRIGGER synthetic_archive_failure BEFORE UPDATE OF status ON games WHEN NEW.status='cancelled' BEGIN SELECT RAISE(ABORT,'synthetic failure'); END");
 else db.beforeBatch=()=>db.sqlite.exec(reason==='session'?'UPDATE auth_sessions SET revoked_at=1':"UPDATE tennis_groups SET owner_id='other'");
 const response=await archiveGroup();expect(response.status).toBe(reason==='failure'?503:409);
 expect(db.sqlite.prepare('SELECT status FROM tennis_groups').get().status).toBe('active');
 expect(db.sqlite.prepare('SELECT * FROM game_schedule_series').all()).toEqual(before.roots);expect(db.sqlite.prepare('SELECT * FROM games ORDER BY id').all()).toEqual(before.games);
 expect(count('notification_events')).toBe(before.events);expect(count('game_schedule_operations')).toBe(1);cleanContexts();
});
it('invalidates a prepared extension when real archival wins the race',async()=>{
 group();const response=await create({...input(2),groupId}),saved=await response.json(),body=extension(1),p=await extendPreview(saved.game.id,body);
 db.beforeBatch=async()=>{expect((await archiveGroup()).status).toBe(200);};
 expect((await call('/'+saved.game.id+'/series/extend/apply',{...body,planHash:p.planHash})).status).toBe(409);
 expect(count('games')).toBe(4);expect(orderedGames().every(g=>g.status==='cancelled')).toBe(true);
 expect(db.sqlite.prepare('SELECT status,version FROM game_schedule_series').get()).toEqual({status:'closed',version:2});cleanContexts();
});
it('archives after extension wins and also closes a series whose scheduled games are all past',async()=>{
 group();const response=await create({...input(2),groupId}),saved=await response.json(),body=extension(1),p=await extendPreview(saved.game.id,body);
 expect((await call('/'+saved.game.id+'/series/extend/apply',{...body,planHash:p.planHash})).status).toBe(201);
 vi.spyOn(Date,'now').mockReturnValue(Date.parse('2027-01-10T18:00:00Z'));
 expect((await archiveGroup()).status).toBe(200);expect(orderedGames().every(g=>g.status==='scheduled')).toBe(true);
 expect(db.sqlite.prepare('SELECT status,version FROM game_schedule_series').get()).toEqual({status:'closed',version:3});cleanContexts();
});
it('attributes archive cancellations of a different organizer to the actual native owner',async()=>{
 group();const other=await credentials('other'),native=await credentials('host',true);
 db.sqlite.prepare("INSERT INTO group_memberships(group_id,player_id,role,assigned_role,status,created_at,updated_at) VALUES (?,'other','member','coowner','active',?,?)").run(groupId,Date.now(),Date.now());
 const body={...input(2),groupId},p=await call('/schedule-preview',body,other);expect(p.status).toBe(200);
 expect((await call('',{...body,planHash:(await p.json()).planHash},other)).status).toBe(201);
 expect((await archiveGroup(native)).status).toBe(200);
 expect(db.sqlite.prepare("SELECT DISTINCT recipient_id,actor_id FROM game_notifications WHERE kind='game_cancelled'").all()).toEqual([{recipient_id:'other',actor_id:'host'}]);cleanContexts();
});

it('does not let a co-owner archive and leaves unrelated series untouched',async()=>{
 group();const other=await credentials('other');
 db.sqlite.prepare("INSERT INTO group_memberships(group_id,player_id,role,assigned_role,status,created_at,updated_at) VALUES (?,'other','member','coowner','active',?,?)").run(groupId,Date.now(),Date.now());
 const publicResponse=await create(input(2)),publicSaved=await publicResponse.json();
 expect((await create({...input(2),groupId})).status).toBe(201);
 expect((await archiveGroup(other)).status).toBe(403);expect(count('game_schedule_operations')).toBe(2);
 expect((await archiveGroup()).status).toBe(200);
 expect(db.sqlite.prepare('SELECT status,version FROM game_schedule_series WHERE series_id=?').get(publicSaved.game.id)).toEqual({status:'active',version:1});
 expect(db.sqlite.prepare("SELECT COUNT(*) n FROM games WHERE visibility='public' AND status='scheduled'").get().n).toBe(4);cleanContexts();
});
it('rejects forged and replayed archive contexts outside the archival statement',async()=>{
 group();expect((await create({...input(2),groupId})).status).toBe(201);
 const creation=db.sqlite.prepare('SELECT id,series_id FROM game_schedule_operations').get();
 expect(()=>db.sqlite.prepare('INSERT INTO game_schedule_archive_context VALUES (?,?,?)').run(creation.series_id,groupId,creation.id)).toThrow(/archive context/);
 expect((await archiveGroup()).status).toBe(200);
 const operation=db.sqlite.prepare("SELECT id,series_id FROM game_schedule_operations WHERE kind='group_archive'").get();
 expect(()=>db.sqlite.prepare('INSERT INTO game_schedule_archive_context VALUES (?,?,?)').run(operation.series_id,groupId,operation.id)).toThrow(/archive context/);cleanContexts();
});

async function organizerSeries(weeks=2){
 group();const other=await credentials('other');
 db.sqlite.prepare("INSERT INTO group_memberships(group_id,player_id,role,assigned_role,status,created_at,updated_at) VALUES (?,'other','member','coowner','active',?,?)").run(groupId,Date.now(),Date.now());
 const body={...input(weeks),groupId},p=await call('/schedule-preview',body,other);expect(p.status).toBe(200);
 const response=await call('',{...body,planHash:(await p.json()).planHash},other);expect(response.status).toBe(201);
 return {saved:await response.json(),other};
}
async function membershipAction(action:string,body:unknown,options:{cookie?:string;bearer?:string}={}){
 return handleGroups(new Request(origin+'/api/groups/'+groupId+'/'+action,{method:'POST',headers:{Origin:origin,Cookie:options.cookie??'oc_session='+token,...(options.bearer?{Authorization:'Bearer '+options.bearer}:{}),'X-CSRF-Token':'csrf','Content-Type':'application/json'},body:JSON.stringify(body)}),env);
}
async function deleteAccount(options:{cookie?:string;bearer?:string}={}){
 return handleAuth(new Request(origin+'/api/auth/me',{method:'DELETE',headers:{Origin:origin,Cookie:options.cookie??'oc_session='+token,...(options.bearer?{Authorization:'Bearer '+options.bearer}:{}),'X-CSRF-Token':'csrf','Content-Type':'application/json'},body:JSON.stringify({confirm:'DELETE'})}),env);
}
it.each(['remove','demote','leave'])('transfers the complete series on organizer %s while preserving identity and history',async action=>{
 const {saved,other}=await organizerSeries(),before=orderedGames(),attendance=count('game_participants');
 const response=action==='leave'?await membershipAction('leave',{},other):await membershipAction(action==='demote'?'role':'remove',{playerId:'other',...(action==='demote'?{role:'member'}:{})});
 expect(response.status,await response.clone().text()).toBe(200);
 const after=orderedGames();expect(after.map(g=>g.id)).toEqual(before.map(g=>g.id));
 for(let j=0;j<after.length;j++){expect(after[j]).toMatchObject({...before[j],organizer_id:'host',version:before[j].version+1,request_id:'schedule-transfer:'+saved.game.seriesId+':'+before[j].id});}
 expect(db.sqlite.prepare('SELECT organizer_id,version FROM game_schedule_series').get()).toEqual({organizer_id:'host',version:2});
 expect(db.sqlite.prepare("SELECT kind,json_extract(result_json,'$.reason') reason FROM game_schedule_operations WHERE kind='owner_transfer'").get()).toEqual({kind:'owner_transfer',reason:'membership_loss'});
 expect(count('game_participants')).toBe(action==='demote'?attendance:0);
 expect((await call('/'+saved.game.id+'/series/extend/preview',extension(1,2))).status).toBe(200);
 expect((await call('/'+saved.game.id+'/series/extend/preview',extension(1,2),other)).status).toBe(404);cleanContexts();
});
it('transfers cancelled, moved and past games without changing original identities or reopening a closed series',async()=>{
 const {saved}=await organizerSeries();const first=orderedGames()[0];
 seedScheduleException(`UPDATE games SET starts_at=starts_at-864000000,ends_at=ends_at-864000000,series_exception=1 WHERE id='${first.id}'`);
 expect((await cancel(saved.game.id,'future')).status).toBe(201);
 const before=orderedGames();expect((await membershipAction('role',{playerId:'other',role:'member'})).status).toBe(200);
 expect(db.sqlite.prepare('SELECT organizer_id,status,version FROM game_schedule_series').get()).toEqual({organizer_id:'host',status:'closed',version:3});
 const after=orderedGames();for(let j=0;j<after.length;j++)expect(after[j]).toMatchObject({...before[j],organizer_id:'host',version:before[j].version+1,request_id:'schedule-transfer:'+saved.game.seriesId+':'+before[j].id});cleanContexts();
});
it.each(['failure','session','inactiveOwner'])('rolls back membership, root and games when transfer encounters %s',async reason=>{
 await organizerSeries();const before={games:orderedGames(),roots:db.sqlite.prepare('SELECT * FROM game_schedule_series').all(),messages:count('game_chat_messages')};
 if(reason==='failure')db.sqlite.exec("CREATE TRIGGER synthetic_transfer_failure BEFORE UPDATE OF organizer_id ON games BEGIN SELECT RAISE(ABORT,'synthetic transfer failure'); END");
 else db.beforeBatch=()=>db.sqlite.exec(reason==='session'?"UPDATE auth_sessions SET revoked_at=1 WHERE player_id='host'":"UPDATE players SET status='disabled' WHERE id='host'");
 const response=await membershipAction('remove',{playerId:'other'});expect(response.status).toBe(reason==='failure'?503:409);
 expect(orderedGames()).toEqual(before.games);expect(db.sqlite.prepare('SELECT * FROM game_schedule_series').all()).toEqual(before.roots);
 expect(db.sqlite.prepare("SELECT status FROM group_memberships WHERE player_id='other'").get().status).toBe('active');expect(count('game_schedule_operations')).toBe(1);expect(count('game_chat_messages')).toBe(before.messages);cleanContexts();
});
it('invalidates an organizer extension confirmation when removal wins and allows the owner to extend',async()=>{
 const {saved,other}=await organizerSeries(),body=extension(1),p=await call('/'+saved.game.id+'/series/extend/preview',body,other);expect(p.status).toBe(200);const plan=await p.json();
 db.beforeBatch=async()=>{expect((await membershipAction('remove',{playerId:'other'})).status).toBe(200);};
 expect((await call('/'+saved.game.id+'/series/extend/apply',{...body,planHash:plan.planHash},other)).status).toBe(409);
 const next=extension(1,2),np=await extendPreview(saved.game.id,next);expect((await call('/'+saved.game.id+'/series/extend/apply',{...next,planHash:np.planHash})).status).toBe(201);
 expect(count('games')).toBe(6);expect(orderedGames().every(g=>g.organizer_id==='host')).toBe(true);cleanContexts();
});
it('transfers group series before deleting an organizer while cascading their standalone games and audit actor records',async()=>{
 const {saved,other}=await organizerSeries();const before=orderedGames().map(g=>g.id),room='series:'+saved.game.seriesId;
 const plain=input(2),p=await call('/schedule-preview',plain,other);expect(p.status).toBe(200);expect((await call('',{...plain,planHash:(await p.json()).planHash},other)).status).toBe(201);
 const response=await deleteAccount(other);expect(response.status,await response.clone().text()).toBe(200);
 expect(orderedGames().map(g=>g.id)).toEqual(before);expect(orderedGames().every(g=>g.organizer_id==='host')).toBe(true);
 expect(db.sqlite.prepare('SELECT organizer_id,version FROM game_schedule_series').get()).toEqual({organizer_id:'host',version:2});
 expect(db.sqlite.prepare("SELECT kind,actor_id FROM game_schedule_operations").all()).toEqual([{kind:'owner_transfer',actor_id:'host'}]);
 expect(db.sqlite.prepare('SELECT game_id FROM game_chat_rooms WHERE game_id=?').get(room)).toBeTruthy();
 expect(db.sqlite.prepare("SELECT COUNT(*) n FROM players WHERE id='other'").get().n).toBe(0);
 expect((await call('/'+saved.game.id+'/series/extend/preview',extension(1,2))).status).toBe(200);cleanContexts();
});
it('rejects active group owner deletion, then cleans archived group roots without orphaned metadata',async()=>{
 await organizerSeries();expect((await deleteAccount()).status).toBe(409);expect((await archiveGroup()).status).toBe(200);
 expect((await deleteAccount()).status).toBe(200);for(const table of ['tennis_groups','games','game_schedule_series','game_schedule_occurrences','game_schedule_operations'])expect(count(table),table).toBe(0);cleanContexts();
});
it.each(['session','newOwnedGroup','failure'])('does not partially delete an account after %s race',async reason=>{
 const {other}=await organizerSeries();
 db.sqlite.prepare("INSERT INTO tennis_groups(id,owner_id,visibility,name,general_location,request_id,status,created_at,updated_at) VALUES ('20000000-0000-4000-8000-000000000002','other','private','Old group','Fairfax','old-group','archived',?,?)").run(Date.now(),Date.now());
 if(reason==='failure')db.sqlite.exec("CREATE TRIGGER synthetic_delete_failure BEFORE UPDATE OF organizer_id ON games BEGIN SELECT RAISE(ABORT,'synthetic failure'); END");
 else db.beforeBatch=()=>db.sqlite.exec(reason==='session'?"UPDATE auth_sessions SET revoked_at=1 WHERE player_id='other'":"UPDATE tennis_groups SET status='active' WHERE owner_id='other'");
 const before=orderedGames();const response=await deleteAccount(other);expect(response.status).toBe(reason==='failure'?503:409);
 expect(count('players')).toBe(2);expect(count('tennis_groups')).toBe(2);expect(orderedGames()).toEqual(before);expect(db.sqlite.prepare('SELECT version FROM game_schedule_series').get().version).toBe(1);cleanContexts();
});
it('blocks direct unversioned ownership edits and forged transfer targets',async()=>{
 await organizerSeries();
 expect(()=>db.sqlite.exec("UPDATE games SET organizer_id='host'")).toThrow(/revision-aware/);
 expect(()=>db.sqlite.exec("UPDATE game_schedule_series SET organizer_id='host',version=version+1")).toThrow(/revision/);
 const root=db.sqlite.prepare('SELECT series_id FROM game_schedule_series').get();
 expect(()=>db.sqlite.prepare("INSERT INTO game_schedule_transfer_context VALUES (?,?,?,?,?,'membership_loss',?)").run(root.series_id,groupId,'other','other',crypto.randomUUID(),Date.now())).toThrow(/owner unavailable/);cleanContexts();
});

it('retains remaining attendance and shared chat while deleting only the departing author content',async()=>{
 const {saved,other}=await organizerSeries(),room='series:'+saved.game.seriesId,id=saved.game.id;
 db.sqlite.prepare("INSERT INTO game_participants(game_id,player_id,joined_at) VALUES (?,'host',?)").run(id,Date.now());
 for(const author of ['host','other'])db.sqlite.prepare("INSERT INTO game_chat_messages(id,game_id,author_id,body,client_id,created_at) VALUES (?,?,?,?,?,?)").run('message-'+author,room,author,'Keep privacy for '+author,'client-'+author,Date.now());
 db.sqlite.prepare("INSERT INTO game_chat_reads(game_id,player_id,last_seq,muted) SELECT ?,'host',MAX(seq),1 FROM game_chat_messages WHERE game_id=?").run(room,room);
 const read=db.sqlite.prepare("SELECT * FROM game_chat_reads WHERE player_id='host'").get(),identities=db.sqlite.prepare('SELECT * FROM game_schedule_occurrences ORDER BY ordinal').all();
 expect((await deleteAccount(other)).status).toBe(200);
 expect(db.sqlite.prepare('SELECT * FROM game_schedule_occurrences ORDER BY ordinal').all()).toEqual(identities);
 expect(db.sqlite.prepare("SELECT game_id,player_id FROM game_participants").all()).toEqual([{game_id:id,player_id:'host'}]);
 expect(db.sqlite.prepare("SELECT * FROM game_chat_reads WHERE player_id='host'").get()).toEqual(read);
 expect(db.sqlite.prepare("SELECT author_id,body FROM game_chat_messages WHERE kind='message'").all()).toEqual([{author_id:'host',body:'Keep privacy for host'}]);cleanContexts();
});
it('transfers adopted legacy series without rewriting its weekly labels',async()=>{
 group();const other=await credentials('other');
 db.sqlite.prepare("INSERT INTO group_memberships(group_id,player_id,role,assigned_role,status,created_at,updated_at) VALUES (?,'other','member','organizer','active',?,?)").run(groupId,Date.now(),Date.now());
 const {schedule:_schedule,...base}=input(2),created=await call('',{...base,groupId,repeatWeeks:2},other);expect(created.status).toBe(201);const saved=await created.json(),a=adoption(saved.game.id),p=await call('/'+saved.game.id+'/series/adopt/preview',a,other);expect(p.status).toBe(200);
 expect((await call('/'+saved.game.id+'/series/adopt/apply',{...a,planHash:(await p.json()).planHash},other)).status).toBe(201);
 const labels=db.sqlite.prepare('SELECT id,series_id,series_week,series_weeks FROM games ORDER BY id').all();
 expect((await membershipAction('role',{playerId:'other',role:'member'})).status).toBe(200);
 expect(db.sqlite.prepare('SELECT id,series_id,series_week,series_weeks FROM games ORDER BY id').all()).toEqual(labels);
 const ext=extension(1,2),ep=await extendPreview(saved.game.id,ext);expect((await call('/'+saved.game.id+'/series/extend/apply',{...ext,planHash:ep.planHash})).status).toBe(201);expect(orderedGames().every(g=>g.organizer_id==='host')).toBe(true);cleanContexts();
});
it('keeps owner/account data intact when a non-owner cannot be safely transferred',async()=>{
 const {other}=await organizerSeries();db.sqlite.exec("UPDATE players SET status='disabled' WHERE id='host'");const before=orderedGames();
 expect((await deleteAccount(other)).status).toBe(503);expect(count('players')).toBe(2);expect(orderedGames()).toEqual(before);expect(db.sqlite.prepare('SELECT organizer_id,version FROM game_schedule_series').get()).toEqual({organizer_id:'other',version:1});cleanContexts();
});
it('does not transfer ownership while changing between active organizer-capable roles',async()=>{
 const {saved}=await organizerSeries();expect((await membershipAction('role',{playerId:'other',role:'organizer'})).status).toBe(200);
 expect(db.sqlite.prepare('SELECT organizer_id,version FROM game_schedule_series').get()).toEqual({organizer_id:'other',version:1});expect(count('game_schedule_operations')).toBe(1);
 expect((await archiveGroup()).status).toBe(200);expect(db.sqlite.prepare('SELECT status FROM game_schedule_series WHERE series_id=?').get(saved.game.seriesId).status).toBe('closed');cleanContexts();
});

it('transfers safely when two organizers used the same original submission UUID',async()=>{
 group();const other=await credentials('other');db.sqlite.prepare("INSERT INTO group_memberships(group_id,player_id,role,assigned_role,status,created_at,updated_at) VALUES (?,'other','member','organizer','active',?,?)").run(groupId,Date.now(),Date.now());
 const shared=crypto.randomUUID(),hostBody={...input(2),requestId:shared};expect((await create(hostBody)).status).toBe(201);
 const otherBody={...input(2),groupId,requestId:shared},p=await call('/schedule-preview',otherBody,other);expect(p.status).toBe(200);expect((await call('',{...otherBody,planHash:(await p.json()).planHash},other)).status).toBe(201);
 expect((await membershipAction('remove',{playerId:'other'})).status).toBe(200);
 expect(count('games')).toBe(8);expect(orderedGames().every(g=>g.organizer_id==='host')).toBe(true);cleanContexts();
});
it('transfers all newly extended games when extension commits before organizer removal',async()=>{
 const {saved,other}=await organizerSeries(),body=extension(1),p=await call('/'+saved.game.id+'/series/extend/preview',body,other);expect(p.status).toBe(200);
 expect((await call('/'+saved.game.id+'/series/extend/apply',{...body,planHash:(await p.json()).planHash},other)).status).toBe(201);
 expect((await membershipAction('remove',{playerId:'other'})).status).toBe(200);
 expect(db.sqlite.prepare('SELECT organizer_id,version FROM game_schedule_series').get()).toEqual({organizer_id:'host',version:3});expect(count('games')).toBe(6);expect(orderedGames().every(g=>g.organizer_id==='host')).toBe(true);cleanContexts();
});

it('supports native bearer account deletion with the same guarded series transfer',async()=>{
 await organizerSeries();db.sqlite.exec("UPDATE auth_sessions SET client_type='ios' WHERE player_id='other'");
 expect((await deleteAccount({cookie:'',bearer:'synthetic-session-for-other-with-enough-entropy'})).status).toBe(200);
 expect(db.sqlite.prepare('SELECT organizer_id,version FROM game_schedule_series').get()).toEqual({organizer_id:'host',version:2});expect(count('games')).toBe(4);cleanContexts();
});

function rescheduling(startLocal='2026-12-11T10:00',version=1){return {scope:'single',startLocal,expectedVersion:version,requestId:crypto.randomUUID()};}
async function reschedulePreview(id:string,body= rescheduling(),options:{cookie?:string;bearer?:string}={}){
 const response=await call('/'+id+'/series/reschedule/preview',body,options);expect(response.status,await response.clone().text()).toBe(200);return response.json();
}
it('moves one game and retains attendance, shared history, original weekday and future extension defaults',async()=>{
 group();const created=await create({...input(2),groupId}),saved=await created.json(),id=saved.game.id;
 const before=orderedGames(),identity=db.sqlite.prepare('SELECT * FROM game_schedule_occurrences ORDER BY ordinal').all(),attendance=db.sqlite.prepare('SELECT * FROM game_participants ORDER BY game_id').all(),rooms=db.sqlite.prepare('SELECT game_id FROM game_chat_rooms').all();
 const body=rescheduling(),p=await reschedulePreview(id,body);expect(p.affected[0]).toMatchObject({originalWeekday:1,originalLocalDate:'2026-12-07',exception:true});expect(p.repeatPattern).toMatchObject({unchanged:true,startTime:'10:00',weekdays:[1,2]});
 const response=await call('/'+id+'/series/reschedule/apply',{...body,planHash:p.planHash});expect(response.status,await response.clone().text()).toBe(201);
 const after=orderedGames();expect(after[0]).toMatchObject({...before[0],starts_at:Date.parse('2026-12-11T10:00Z'),ends_at:Date.parse('2026-12-11T11:00Z'),version:2,series_exception:1});expect(after.slice(1)).toEqual(before.slice(1));
 expect(db.sqlite.prepare('SELECT * FROM game_schedule_occurrences ORDER BY ordinal').all()).toEqual(identity);expect(db.sqlite.prepare('SELECT * FROM game_participants ORDER BY game_id').all()).toEqual(attendance);expect(db.sqlite.prepare('SELECT game_id FROM game_chat_rooms').all()).toEqual(rooms);
 const extensionBody=extension(1,2),ep=await extendPreview(id,extensionBody);expect(ep.startLocal.slice(11)).toBe('10:00');expect(ep.weekdays).toEqual([1,2]);cleanContexts();
});
it('cancels a moved Monday by its original weekday after rescheduling it to Friday',async()=>{
 const saved=await existing(2,[1,2]),id=saved.game.id,body=rescheduling(),p=await reschedulePreview(id,body);expect((await call('/'+id+'/series/reschedule/apply',{...body,planHash:p.planHash})).status).toBe(201);
 const cancellationBody=cancellation('weekday',2),cp=await cancelPreview(id,cancellationBody);expect(cp.affected.every((row:any)=>row.originalWeekday===1)).toBe(true);expect(cp.affectedCount).toBe(2);
 expect((await call('/'+id+'/series/cancel/apply',{...cancellationBody,planHash:cp.planHash})).status).toBe(201);expect(orderedGames().filter(g=>g.original_weekday===2).every(g=>g.status==='scheduled')).toBe(true);cleanContexts();
});
it.each([
 {scope:'all'},{preserveExceptions:'true'},{scope:['single']},{durationMinutes:120},{timeZone:'Europe/London'},{expectedVersion:'1'},{requestId:'invalid'},{startLocal:'2026-02-30T10:00'}
])('rejects unsupported or malformed single rescheduling fields %j',async change=>{
 const saved=await existing(2);expect((await call('/'+saved.game.id+'/series/reschedule/preview',{...rescheduling(),...change})).status).toBe(400);expect(count('game_schedule_reschedule_targets')).toBe(0);expect(count('game_schedule_operations')).toBe(1);cleanContexts();
});
it('enforces the inclusive 26 court-local week cutoff without applying the legacy 180-day limit',async()=>{
 const saved=await existing(2),id=saved.game.id;
 expect((await reschedulePreview(id,rescheduling('2027-06-04T18:00'))).affectedCount).toBe(1);
 const response=await call('/'+id+'/series/reschedule/preview',rescheduling('2027-06-04T18:01'));expect(response.status).toBe(400);expect((await response.json()).code).toBe('outside_schedule_window');
 for(const start of ['2026-12-04T18:00','2026-12-04T17:59']){const r=await call('/'+id+'/series/reschedule/preview',rescheduling(start));expect(r.status).toBe(400);expect((await r.json()).code).toBe('start_in_past');}
 expect(count('game_schedule_reschedule_targets')).toBe(0);cleanContexts();
});
it('preserves elapsed duration across spring DST and rejects nonexistent local times',async()=>{
 const response=await create({...input(2,[1]),startLocal:'2027-03-01T01:30',timeZone:'America/New_York'}),saved=await response.json(),id=saved.game.id;
 const gap=await call('/'+id+'/series/reschedule/preview',rescheduling('2027-03-14T02:30'));expect(gap.status).toBe(400);expect((await gap.json()).code).toBe('nonexistent_local_time');
 const body=rescheduling('2027-03-14T01:30'),p=await reschedulePreview(id,body);expect(p.affected[0].newEnd-p.affected[0].newStart).toBe(3600000);expect(new Date(p.affected[0].newEnd).toISOString()).toBe('2027-03-14T07:30:00.000Z');
 expect((await call('/'+id+'/series/reschedule/apply',{...body,planHash:p.planHash})).status).toBe(201);expect(orderedGames()[0].ends_at-orderedGames()[0].starts_at).toBe(3600000);cleanContexts();
});
it('rejects ambiguous local times at the fall DST overlap',async()=>{
 vi.spyOn(Date,'now').mockReturnValue(Date.parse('2027-06-01T18:00Z'));
 const response=await create({...input(2),startLocal:'2027-06-07T10:00',timeZone:'America/New_York'}),saved=await response.json();
 const overlap=await call('/'+saved.game.id+'/series/reschedule/preview',rescheduling('2027-11-07T01:30'));expect(overlap.status).toBe(400);expect((await overlap.json()).code).toBe('ambiguous_local_time');cleanContexts();
});
it('rejects collisions against unaffected games but permits the start of a cancelled game',async()=>{
 const saved=await existing(2),rows=orderedGames(),id=saved.game.id,start=new Date(rows[1].starts_at).toISOString().slice(0,16);
 expect((await call('/'+id+'/series/reschedule/preview',rescheduling(start))).status).toBe(409);
 expect((await cancel(rows[1].id,'single')).status).toBe(201);expect((await reschedulePreview(id,rescheduling(start,2))).affectedCount).toBe(1);cleanContexts();
});
it.each(['failure','session','permission','archive','collision'])('does not partially reschedule after %s changes',async reason=>{
 group();const response=await create({...input(2),groupId}),saved=await response.json(),id=saved.game.id,body=rescheduling(),p=await reschedulePreview(id,body),before=orderedGames(),root=db.sqlite.prepare('SELECT * FROM game_schedule_series').get();
 if(reason==='failure')db.failAt=4;
 else db.beforeBatch=()=>{
  if(reason==='session')db.sqlite.exec('UPDATE auth_sessions SET revoked_at=1');
  if(reason==='permission')db.sqlite.exec("UPDATE group_memberships SET status='removed'");
  if(reason==='archive')seedGroupArchive();
  if(reason==='collision')seedScheduleException(`UPDATE games SET starts_at=${p.affected[0].newStart},ends_at=${p.affected[0].newEnd},version=version+1 WHERE id='${before[1].id}'`);
 };
 expect((await call('/'+id+'/series/reschedule/apply',{...body,planHash:p.planHash})).status).toBe(409);
 const after=orderedGames();expect(after[0]).toEqual(before[0]);expect(db.sqlite.prepare('SELECT * FROM game_schedule_series').get()).toEqual(root);expect(count('game_schedule_reschedule_targets')).toBe(0);expect(count('game_schedule_operations')).toBe(1);expect(count('game_schedule_notifications')).toBe(0);cleanContexts();
});
it('binds confirmation to the exact game snapshot and refuses stale root revisions',async()=>{
 const saved=await existing(2),id=saved.game.id,body=rescheduling(),p=await reschedulePreview(id,body);
 expect((await call('/'+id+'/series/reschedule/apply',{...body,startLocal:'2026-12-12T10:00',planHash:p.planHash})).status).toBe(409);
 expect((await cancel(orderedGames()[1].id,'single')).status).toBe(201);
 expect((await call('/'+id+'/series/reschedule/apply',{...body,planHash:p.planHash})).status).toBe(409);expect(orderedGames()[0].series_exception).toBe(0);cleanContexts();
});
it('reconciles lost-response and late retries without duplicate writes or notices',async()=>{
 const saved=await existing(2),id=saved.game.id,body=rescheduling(),p=await reschedulePreview(id,body),confirmed={...body,planHash:p.planHash};
 const batch=db.batch.bind(db);vi.spyOn(db,'batch').mockImplementationOnce(async statements=>{await batch(statements);throw Error('Synthetic response loss');});
 const response=await call('/'+id+'/series/reschedule/apply',confirmed);expect(response.status).toBe(200);const result=await response.json(),events=count('notification_events');
 vi.spyOn(Date,'now').mockReturnValue(Date.parse('2027-06-10T18:00Z'));
 const replay=await call('/'+id+'/series/reschedule/apply',confirmed);expect(replay.status).toBe(200);expect(await replay.json()).toEqual(result);expect(count('notification_events')).toBe(events);expect(count('game_schedule_reschedule_targets')).toBe(1);expect(db.sqlite.prepare('SELECT version FROM game_schedule_series').get().version).toBe(2);cleanContexts();
});
it('keeps mixed-case preview read-only even with a valid confirmation hash',async()=>{
 const saved=await existing(2),body=rescheduling(),p=await reschedulePreview(saved.game.id,body);
 expect((await call('/'+saved.game.id+'/SERIES/RESCHEDULE/PREVIEW',{...body,planHash:p.planHash})).status).toBe(200);expect(count('game_schedule_reschedule_targets')).toBe(0);expect(db.sqlite.prepare('SELECT version FROM game_schedule_series').get().version).toBe(1);cleanContexts();
});
it('rejects no-op, passed and cancelled targets while leaving a closed repeat pattern closed',async()=>{
 const saved=await existing(2),id=saved.game.id,before=orderedGames();
 expect((await call('/'+id+'/series/reschedule/preview',rescheduling(new Date(before[0].starts_at).toISOString().slice(0,16)))).status).toBe(400);
 expect((await cancel(before[1].id,'future')).status).toBe(201);
 expect((await call('/'+before[1].id+'/series/reschedule/preview',rescheduling('2026-12-12T10:00',2))).status).toBe(409);
 const body=rescheduling('2026-12-11T10:00',2),p=await reschedulePreview(id,body);expect((await call('/'+id+'/series/reschedule/apply',{...body,planHash:p.planHash})).status).toBe(201);expect(db.sqlite.prepare('SELECT status FROM game_schedule_series').get().status).toBe('closed');
 vi.spyOn(Date,'now').mockReturnValue(Date.parse('2026-12-12T18:00Z'));expect((await call('/'+id+'/series/reschedule/preview',rescheduling('2026-12-14T10:00',3))).status).toBe(409);cleanContexts();
});
it('requires reviewed metadata, session, CSRF and current management access; keeps the hosted gate closed',async()=>{
 const saved=await existing(2),id=saved.game.id,body=rescheduling(),other=await credentials('other');
 expect((await call('/'+id+'/series/reschedule/preview',body,other)).status).toBe(404);
 expect((await call('/'+id+'/series/reschedule/preview',body,{cookie:''})).status).toBe(401);
 expect((await call('/'+id+'/series/reschedule/preview',body,{csrf:'bad'})).status).toBe(403);
 expect((await call('/'+id+'/series/reschedule/preview',body,{origin:'https://example.invalid'})).status).toBe(403);
 const old=await legacy(2);expect((await call('/'+old.game.id+'/series/reschedule/preview',body)).status).toBe(409);
 env.RECURRING_SCHEDULE_LOCAL_TEST=undefined;expect((await call('/'+id+'/series/reschedule/preview',body)).status).toBe(404);cleanContexts();
});
it('attributes native co-owner schedule notices to the actual actor and deduplicates recipient roles',async()=>{
 group();const created=await create({...input(2),groupId}),saved=await created.json(),id=saved.game.id,native=await credentials('other',true);
 db.sqlite.prepare("INSERT INTO group_memberships(group_id,player_id,role,assigned_role,status,created_at,updated_at) VALUES (?,'other','member','coowner','active',?,?)").run(groupId,Date.now(),Date.now());
 db.sqlite.prepare("INSERT INTO game_participants(game_id,player_id,joined_at) VALUES (?,'other',?)").run(id,Date.now());
 const body=rescheduling(),p=await reschedulePreview(id,body,native);expect((await call('/'+id+'/series/reschedule/apply',{...body,planHash:p.planHash},native)).status).toBe(201);
 expect(db.sqlite.prepare('SELECT recipient_id,actor_id,old_start,new_start FROM game_schedule_notifications').all()).toEqual([{recipient_id:'host',actor_id:'other',old_start:Date.parse('2026-12-07T10:00Z'),new_start:Date.parse('2026-12-11T10:00Z')}]);cleanContexts();
});

it('invalidates a prepared cancellation when a single reschedule wins the race',async()=>{
 const saved=await existing(2),id=saved.game.id,cancelBody=cancellation('future'),cp=await cancelPreview(id,cancelBody),body=rescheduling(),p=await reschedulePreview(id,body);
 db.beforeBatch=async()=>{expect((await call('/'+id+'/series/reschedule/apply',{...body,planHash:p.planHash})).status).toBe(201);};
 expect((await call('/'+id+'/series/cancel/apply',{...cancelBody,planHash:cp.planHash})).status).toBe(409);expect(orderedGames().every(g=>g.status==='scheduled')).toBe(true);expect(db.sqlite.prepare('SELECT version FROM game_schedule_series').get().version).toBe(2);cleanContexts();
});
it('invalidates a prepared reschedule when organizer transfer wins the race',async()=>{
 const {saved,other}=await organizerSeries(),id=saved.game.id,body=rescheduling(),p=await reschedulePreview(id,body,other);
 db.beforeBatch=async()=>{expect((await membershipAction('remove',{playerId:'other'})).status).toBe(200);};
 expect((await call('/'+id+'/series/reschedule/apply',{...body,planHash:p.planHash},other)).status).toBe(409);expect(count('game_schedule_reschedule_targets')).toBe(0);expect(orderedGames().every(g=>g.organizer_id==='host')).toBe(true);cleanContexts();
});
it('enforces the actor rescheduling rate limit without partially applying the eleventh change',async()=>{
 const saved=await existing(2),id=saved.game.id;
 for(let j=0;j<10;j++){const body=rescheduling('2026-12-11T'+(10+j).toString()+':00',j+1),p=await reschedulePreview(id,body);expect((await call('/'+id+'/series/reschedule/apply',{...body,planHash:p.planHash})).status).toBe(201);}
 const before=orderedGames(),body=rescheduling('2026-12-12T10:00',11),p=await reschedulePreview(id,body);
 expect((await call('/'+id+'/series/reschedule/apply',{...body,planHash:p.planHash})).status).toBe(409);expect(orderedGames()).toEqual(before);expect(count('game_schedule_reschedule_targets')).toBe(10);expect(db.sqlite.prepare('SELECT version FROM game_schedule_series').get().version).toBe(11);cleanContexts();
});

it('rejects an extension whose new dates collide with an individually moved game',async()=>{
 const saved=await existing(2),id=saved.game.id,body=rescheduling('2026-12-22T10:00'),p=await reschedulePreview(id,body);
 expect((await call('/'+id+'/series/reschedule/apply',{...body,planHash:p.planHash})).status).toBe(201);
 expect((await call('/'+id+'/series/extend/preview',extension(1,2))).status).toBe(409);expect(count('games')).toBe(4);cleanContexts();
});
it('rolls an extension back if a moved exception occupies a planned date after validation',async()=>{
 const saved=await existing(2),id=saved.game.id,body=extension(1),p=await extendPreview(id,body),before=orderedGames();
 db.beforeBatch=()=>seedScheduleException(`UPDATE games SET starts_at=${Date.parse('2026-12-22T10:00Z')},ends_at=${Date.parse('2026-12-22T11:00Z')},series_exception=1 WHERE id='${id}'`);
 expect((await call('/'+id+'/series/extend/apply',{...body,planHash:p.planHash})).status).toBe(409);expect(count('games')).toBe(4);expect(orderedGames().slice(1)).toEqual(before.slice(1));expect(count('game_schedule_operations')).toBe(1);expect(db.sqlite.prepare('SELECT version FROM game_schedule_series').get().version).toBe(1);cleanContexts();
});

function bulkRescheduling(scope='future',startLocal='2026-12-08T11:00',version=1,preserveExceptions=true){return {...rescheduling(startLocal,version),scope,preserveExceptions};}
it('moves original Tuesdays without changing Wednesdays and retains attendance and extension defaults',async()=>{
 const saved=await existing(3),id=saved.game.id,before=orderedGames(),attendance=db.sqlite.prepare('SELECT * FROM game_participants ORDER BY game_id').all(),identity=db.sqlite.prepare('SELECT * FROM game_schedule_occurrences ORDER BY ordinal').all();
 const body=bulkRescheduling('weekday'),p=await reschedulePreview(id,body);expect(p.affectedCount).toBe(3);expect(p.affected.map((g:any)=>g.ordinal)).toEqual([1,3,5]);
 expect((await call('/'+id+'/series/reschedule/apply',{...body,planHash:p.planHash})).status).toBe(201);
 const after=orderedGames();for(let j=0;j<after.length;j++){if(after[j].original_weekday===3)expect(after[j]).toEqual(before[j]);else expect(after[j]).toMatchObject({...before[j],starts_at:before[j].starts_at+3600000,ends_at:before[j].ends_at+3600000,version:2,series_exception:0});}
 expect(db.sqlite.prepare('SELECT * FROM game_participants ORDER BY game_id').all()).toEqual(attendance);expect(db.sqlite.prepare('SELECT * FROM game_schedule_occurrences ORDER BY ordinal').all()).toEqual(identity);
 expect(p.repeatPattern).toMatchObject({unchanged:true,startTime:'10:00',weekdays:[2,3]});expect((await extendPreview(id,extension(1,2))).startLocal.slice(11)).toBe('10:00');cleanContexts();
});
it('moves all following originals into vacated old slots without a transient collision',async()=>{
 const saved=await existing(2),id=saved.game.id,before=orderedGames(),body=bulkRescheduling('future','2026-12-09T10:00'),p=await reschedulePreview(id,body);expect(p.affectedCount).toBe(4);
 expect(p.affected[0].newStart).toBe(before[1].starts_at);
 const response=await call('/'+id+'/series/reschedule/apply',{...body,planHash:p.planHash});expect(response.status,await response.clone().text()).toBe(201);
 expect(orderedGames().map(g=>g.starts_at)).toEqual(before.map(g=>g.starts_at+86400000));expect(db.lastBatchSize).toBe(11);cleanContexts();
});
it('preserves non-anchor individual exceptions by default but explicitly includes the moved anchor',async()=>{
 const saved=await existing(3),rows=orderedGames(),id=rows[2].id;
 seedScheduleException(`UPDATE games SET starts_at=starts_at+259200000,ends_at=ends_at+259200000,series_exception=1 WHERE id IN ('${id}','${rows[4].id}')`);
 const before=orderedGames(),body=bulkRescheduling('weekday','2026-12-19T11:00'),p=await reschedulePreview(id,body);expect(p.affected.map((g:any)=>g.id)).toEqual([id]);expect(p.skippedCounts.individualExceptionPreserved).toBe(1);
 expect((await call('/'+id+'/series/reschedule/apply',{...body,planHash:p.planHash})).status).toBe(201);
 const after=orderedGames();expect(after[4]).toEqual(before[4]);expect(after[0]).toEqual(before[0]);expect(after[2].original_weekday).toBe(2);expect(after[2].series_exception).toBe(0);cleanContexts();
});
it('can explicitly include individual exceptions while retaining their original weekday identity',async()=>{
 const saved=await existing(3),rows=orderedGames(),id=saved.game.id;
 seedScheduleException(`UPDATE games SET starts_at=starts_at+259200000,ends_at=ends_at+259200000,series_exception=1 WHERE id='${rows[2].id}'`);
 const body=bulkRescheduling('weekday','2026-12-09T11:00',1,false),p=await reschedulePreview(id,body);expect(p.affectedCount).toBe(3);expect(p.preserveExceptions).toBe(false);
 expect((await call('/'+id+'/series/reschedule/apply',{...body,planHash:p.planHash})).status).toBe(201);const after=orderedGames();expect(after[2].starts_at).toBe(Date.parse('2026-12-19T11:00Z'));expect(after[2].original_weekday).toBe(2);expect(after[2].series_exception).toBe(0);cleanContexts();
});
it('skips cancelled, past and unchanged games with counts while preserving their records',async()=>{
 const saved=await existing(3),rows=orderedGames(),id=saved.game.id;
 seedScheduleException(`UPDATE games SET status='cancelled' WHERE id='${rows[1].id}'; UPDATE games SET starts_at=starts_at-1728000000,ends_at=ends_at-1728000000 WHERE id='${rows[2].id}'; UPDATE games SET starts_at=starts_at+3600000,ends_at=ends_at+3600000 WHERE id='${rows[3].id}'`);
 const before=orderedGames(),body=bulkRescheduling(),p=await reschedulePreview(id,body);expect(p.skippedCounts).toMatchObject({alreadyCancelled:1,pastOrStarted:1,unchanged:1});expect(p.affectedCount).toBe(3);
 expect((await call('/'+id+'/series/reschedule/apply',{...body,planHash:p.planHash})).status).toBe(201);const after=orderedGames();for(const j of [1,2,3])expect(after[j]).toEqual(before[j]);cleanContexts();
});
it('rejects a final collision with an exception preserved outside the selected target set',async()=>{
 const saved=await existing(2),rows=orderedGames(),body=bulkRescheduling('weekday','2026-12-09T10:00');
 expect((await call('/'+saved.game.id+'/series/reschedule/preview',body)).status).toBe(409);
 seedScheduleException(`UPDATE games SET starts_at=${Date.parse('2026-12-08T11:00Z')},ends_at=${Date.parse('2026-12-08T12:00Z')},series_exception=1 WHERE id='${rows[2].id}'`);
 expect((await call('/'+saved.game.id+'/series/reschedule/preview',bulkRescheduling())).status).toBe(409);expect(count('game_schedule_reschedule_targets')).toBe(0);cleanContexts();
});
it('rejects duplicate final starts between included exceptions rather than partially moving games',async()=>{
 const saved=await existing(3),rows=orderedGames();
 seedScheduleException(`UPDATE games SET starts_at=${Date.parse('2026-12-08T12:00Z')},ends_at=${Date.parse('2026-12-08T13:00Z')},series_exception=1 WHERE id='${rows[2].id}'`);
 expect((await call('/'+saved.game.id+'/series/reschedule/preview',bulkRescheduling('weekday','2026-12-08T11:00',1,false))).status).toBe(409);expect(count('game_schedule_reschedule_targets')).toBe(0);cleanContexts();
});
it.each(['failureDuringTargets','failureAfterApply','session','permission','archive','collision'])('rolls back an entire bulk change after %s',async reason=>{
 group();const response=await create({...input(2,[2,3]),groupId}),saved=await response.json(),id=saved.game.id,body=bulkRescheduling(),p=await reschedulePreview(id,body),before=orderedGames();
 if(reason==='failureDuringTargets')db.failAt=5;
 else if(reason==='failureAfterApply')db.failAt=9;
 else db.beforeBatch=()=>{
  if(reason==='session')db.sqlite.exec('UPDATE auth_sessions SET revoked_at=1');
  if(reason==='permission')db.sqlite.exec("UPDATE group_memberships SET status='removed'");
  if(reason==='archive')seedGroupArchive();
  if(reason==='collision')seedScheduleException(`UPDATE games SET starts_at=${Date.parse('2026-12-08T11:00Z')},ends_at=${Date.parse('2026-12-08T12:00Z')},series_exception=1 WHERE id='${before[1].id}'`);
 };
 const responseApply=await call('/'+id+'/series/reschedule/apply',{...body,planHash:p.planHash});expect(responseApply.status,await responseApply.clone().text()).toBe(409);
 if(reason!=='collision')expect(orderedGames()).toEqual(before);else expect(orderedGames()[0]).toEqual(before[0]);expect(db.sqlite.prepare('SELECT version FROM game_schedule_series').get().version).toBe(1);expect(count('game_schedule_reschedule_targets')).toBe(0);expect(count('game_schedule_operations')).toBe(1);expect(count('game_schedule_notifications')).toBe(0);cleanContexts();
});
it('reconciles lost responses and late bulk retries without a second mutation',async()=>{
 const saved=await existing(2),id=saved.game.id,body=bulkRescheduling(),p=await reschedulePreview(id,body),confirmed={...body,planHash:p.planHash};const batch=db.batch.bind(db);
 vi.spyOn(db,'batch').mockImplementationOnce(async statements=>{await batch(statements);throw Error('Synthetic lost response');});
 const first=await call('/'+id+'/series/reschedule/apply',confirmed);expect(first.status).toBe(200);const result=await first.json();expect(result.changed).toBe(4);
 vi.spyOn(Date,'now').mockReturnValue(Date.parse('2027-06-10T18:00Z'));const replay=await call('/'+id+'/series/reschedule/apply',confirmed);expect(replay.status).toBe(200);expect(await replay.json()).toEqual(result);expect(count('game_schedule_reschedule_targets')).toBe(4);expect(db.sqlite.prepare('SELECT version FROM game_schedule_series').get().version).toBe(2);cleanContexts();
});
it('binds scope and exception choices into the confirmation',async()=>{
 const saved=await existing(2),id=saved.game.id,body=bulkRescheduling(),p=await reschedulePreview(id,body);
 for(const change of [{scope:'weekday'},{preserveExceptions:false}])expect((await call('/'+id+'/series/reschedule/apply',{...body,...change,planHash:p.planHash})).status).toBe(409);
 expect(count('game_schedule_reschedule_targets')).toBe(0);cleanContexts();
});
it('validates every moved target against the 26-week horizon',async()=>{
 const saved=await existing(26),id=saved.game.id,body=bulkRescheduling('future','2026-12-22T11:00');
 const response=await call('/'+id+'/series/reschedule/preview',body);expect(response.status).toBe(400);expect((await response.json()).code).toBe('outside_schedule_window');expect(count('game_schedule_reschedule_targets')).toBe(0);cleanContexts();
});
it('keeps bulk clock times across spring DST and preserves elapsed durations',async()=>{
 const response=await create({...input(3,[1]),startLocal:'2027-03-01T10:00',timeZone:'America/New_York'}),saved=await response.json(),id=saved.game.id,body=bulkRescheduling('future','2027-03-02T11:00'),p=await reschedulePreview(id,body);
 expect(p.affected.map((g:any)=>new Date(g.newStart).toISOString())).toEqual(['2027-03-02T16:00:00.000Z','2027-03-09T16:00:00.000Z','2027-03-16T15:00:00.000Z']);expect(p.affected.every((g:any)=>g.newEnd-g.newStart===3600000)).toBe(true);
 expect((await call('/'+id+'/series/reschedule/apply',{...body,planHash:p.planHash})).status).toBe(201);cleanContexts();
});
it('rejects the whole plan if a non-anchor target lands in a DST gap',async()=>{
 const response=await create({...input(3,[7]),startLocal:'2027-03-07T10:00',timeZone:'America/New_York'}),saved=await response.json(),id=saved.game.id;
 const gap=await call('/'+id+'/series/reschedule/preview',bulkRescheduling('future','2027-03-07T02:30'));expect(gap.status).toBe(400);expect((await gap.json()).code).toBe('nonexistent_local_time');expect(count('game_schedule_reschedule_targets')).toBe(0);cleanContexts();
});
it('does not permit a stale bulk preview after cancellation or organizer transfer',async()=>{
 const {saved,other}=await organizerSeries(),id=saved.game.id,body=bulkRescheduling('future','2026-12-07T11:00'),p=await reschedulePreview(id,body,other);
 db.beforeBatch=async()=>{expect((await membershipAction('remove',{playerId:'other'})).status).toBe(200);};
 expect((await call('/'+id+'/series/reschedule/apply',{...body,planHash:p.planHash},other)).status).toBe(409);expect(count('game_schedule_reschedule_targets')).toBe(0);expect(orderedGames().every(g=>g.organizer_id==='host')).toBe(true);cleanContexts();
});

it('moves all 182 games from a maximum new series atomically without losing IDs',async()=>{
 const saved=await existing(26,[1,2,3,4,5,6,7]),id=saved.game.id,before=orderedGames(),body=bulkRescheduling('future','2026-12-05T11:00'),p=await reschedulePreview(id,body);expect(p.affectedCount).toBe(182);
 const response=await call('/'+id+'/series/reschedule/apply',{...body,planHash:p.planHash});expect(response.status,await response.clone().text()).toBe(201);expect(db.lastBatchSize).toBe(189);expect(orderedGames().map(g=>g.id)).toEqual(before.map(g=>g.id));expect(orderedGames().every((g,j)=>g.starts_at===before[j].starts_at+3600000)).toBe(true);cleanContexts();
});
it('rejects a selection above 512 without silently truncating lifetime history',async()=>{
 const saved=await existing(26,[1,2,3,4,5,6,7]);vi.mocked(Date.now).mockReturnValue(Date.parse('2027-06-04T18:00Z'));
 let body=extension(26),p=await extendPreview(saved.game.id,body);expect((await call('/'+saved.game.id+'/series/extend/apply',{...body,planHash:p.planHash})).status).toBe(201);
 vi.mocked(Date.now).mockReturnValue(Date.parse('2027-12-03T18:00Z'));body=extension(26,2);p=await extendPreview(saved.game.id,body);expect((await call('/'+saved.game.id+'/series/extend/apply',{...body,planHash:p.planHash})).status).toBe(201);
 const start=Date.parse('2027-12-08T10:00Z');seedScheduleException(`UPDATE games SET starts_at=${start}+(SELECT ordinal FROM game_schedule_occurrences m WHERE m.game_id=games.id)*3600000,ends_at=${start+3600000}+(SELECT ordinal FROM game_schedule_occurrences m WHERE m.game_id=games.id)*3600000,series_exception=1`);
 const response=await call('/'+saved.game.id+'/series/reschedule/preview',bulkRescheduling('future','2027-12-09T12:00',3,false));expect(response.status).toBe(409);expect(await response.json()).toMatchObject({code:'schedule_selection_too_large',limit:512});expect(count('games')).toBe(546);expect(count('game_schedule_reschedule_targets')).toBe(0);expect(db.sqlite.prepare('SELECT version FROM game_schedule_series').get().version).toBe(3);cleanContexts();
});
it('rejects an unaffected-date collision introduced after bulk validation',async()=>{
 const saved=await existing(3),rows=orderedGames(),id=rows[2].id,body=bulkRescheduling('future','2026-12-15T11:00'),p=await reschedulePreview(id,body);
 db.beforeBatch=()=>seedScheduleException(`UPDATE games SET starts_at=${Date.parse('2026-12-15T11:00Z')},ends_at=${Date.parse('2026-12-15T12:00Z')},series_exception=1 WHERE id='${rows[0].id}'`);
 expect((await call('/'+id+'/series/reschedule/apply',{...body,planHash:p.planHash})).status).toBe(409);expect(orderedGames().slice(2)).toEqual(rows.slice(2));expect(count('game_schedule_reschedule_targets')).toBe(0);expect(db.sqlite.prepare('SELECT version FROM game_schedule_series').get().version).toBe(1);cleanContexts();
});
it('keeps mixed-case bulk previews read-only and rejects replay after authority is revoked',async()=>{
 const saved=await existing(2),id=saved.game.id,body=bulkRescheduling(),p=await reschedulePreview(id,body);
 expect((await call('/'+id+'/SERIES/RESCHEDULE/PREVIEW',{...body,planHash:p.planHash})).status).toBe(200);expect(count('game_schedule_reschedule_targets')).toBe(0);
 expect((await call('/'+id+'/series/reschedule/apply',{...body,planHash:p.planHash})).status).toBe(201);db.sqlite.exec('UPDATE auth_sessions SET revoked_at=1');
 expect((await call('/'+id+'/series/reschedule/apply',{...body,planHash:p.planHash})).status).toBe(401);expect(count('game_schedule_reschedule_targets')).toBe(4);cleanContexts();
});
it('lets a native co-owner move the bulk series with actual-actor notifications and one recipient per game',async()=>{
 group();const created=await create({...input(2,[2,3]),groupId}),saved=await created.json(),id=saved.game.id,native=await credentials('other',true);
 db.sqlite.prepare("INSERT INTO group_memberships(group_id,player_id,role,assigned_role,status,created_at,updated_at) VALUES (?,'other','member','coowner','active',?,?)").run(groupId,Date.now(),Date.now());
 const body=bulkRescheduling(),p=await reschedulePreview(id,body,native);expect((await call('/'+id+'/series/reschedule/apply',{...body,planHash:p.planHash},native)).status).toBe(201);
 const notices=db.sqlite.prepare('SELECT game_id,recipient_id,actor_id FROM game_schedule_notifications').all();expect(notices).toHaveLength(4);expect(new Set(notices.map(n=>n.game_id)).size).toBe(4);expect(notices.every(n=>n.recipient_id==='host'&&n.actor_id==='other')).toBe(true);cleanContexts();
});
it.each(['target','game'])('rejects a silently ignored bulk %s write rather than committing a partial change',async ignored=>{
 const saved=await existing(2),rows=orderedGames(),id=saved.game.id,body=bulkRescheduling(),p=await reschedulePreview(id,body);
 db.sqlite.exec(ignored==='target'?`CREATE TRIGGER synthetic_ignored_target BEFORE INSERT ON game_schedule_reschedule_targets WHEN NEW.game_id='${rows[1].id}' BEGIN SELECT RAISE(IGNORE); END`:`CREATE TRIGGER synthetic_ignored_game BEFORE UPDATE OF starts_at ON games WHEN OLD.id='${rows[1].id}' BEGIN SELECT RAISE(IGNORE); END`);
 expect((await call('/'+id+'/series/reschedule/apply',{...body,planHash:p.planHash})).status).toBe(409);expect(orderedGames()).toEqual(rows);expect(count('game_schedule_reschedule_targets')).toBe(0);expect(db.sqlite.prepare('SELECT version FROM game_schedule_series').get().version).toBe(1);cleanContexts();
});

async function seriesPage(id:string,query='',options:{cookie?:string;bearer?:string}={}){
 const response=await call('/'+id+'/series/schedule'+query,undefined,options);expect(response.status,await response.clone().text()).toBe(200);return response.json();
}
it('returns accurate lifetime counts and original positions without changing stored legacy labels',async()=>{
 const old=await legacy(4),id=old.game.id,a=adoption(id),ap=await adoptPreview(id,a);expect((await call('/'+id+'/series/adopt/apply',{...a,planHash:ap.planHash})).status).toBe(201);
 const ext=extension(4),p=await extendPreview(id,ext);expect((await call('/'+id+'/series/extend/apply',{...ext,planHash:p.planHash})).status).toBe(201);
 const before=db.sqlite.prepare('SELECT id,series_week,series_weeks FROM games ORDER BY id').all(),page=await seriesPage(id);
 expect(page.summary).toMatchObject({storedOccurrences:8,scheduled:8,upcoming:8,coveredWeeks:8});expect(page.games.map((g:any)=>g.original.week)).toEqual([1,2,3,4,5,6,7,8]);expect(page.nextCursor).toBeNull();expect(page.compatibility).toEqual({legacyManagementAvailable:false,labels:'original-lifetime-position'});
 expect(db.sqlite.prepare('SELECT id,series_week,series_weeks FROM games ORDER BY id').all()).toEqual(before);expect((await call('/'+id+'/series')).status).toBe(409);cleanContexts();
});
it('pages every lifetime occurrence beyond 52 weeks once, using fixed-size original-order pages',async()=>{
 const saved=await existing(26,[1,2,3,4,5,6,7]),id=saved.game.id;vi.mocked(Date.now).mockReturnValue(Date.parse('2027-06-04T18:00Z'));
 let ext=extension(26),p=await extendPreview(id,ext);expect((await call('/'+id+'/series/extend/apply',{...ext,planHash:p.planHash})).status).toBe(201);
 vi.mocked(Date.now).mockReturnValue(Date.parse('2027-12-03T18:00Z'));ext=extension(26,2);p=await extendPreview(id,ext);expect((await call('/'+id+'/series/extend/apply',{...ext,planHash:p.planHash})).status).toBe(201);
 const first=await seriesPage(id);expect(first.summary).toMatchObject({coveredWeeks:78,storedOccurrences:546,scheduled:546,pastOrStarted:364,upcoming:182});expect(first.games).toHaveLength(20);expect(first.games[0].editable).toBe(false);
 const ids:string[]=[],ordinals:number[]=[];let page=first,requests=0;
 for(;;){requests++;expect(page.games.length).toBeLessThanOrEqual(20);for(const game of page.games){ids.push(game.id);ordinals.push(game.original.ordinal);}if(!page.nextCursor)break;page=await seriesPage(id,'?cursor='+encodeURIComponent(page.nextCursor));expect(page.summary).toEqual(first.summary);}
 expect(requests).toBe(28);expect(new Set(ids).size).toBe(546);expect(ordinals).toEqual(Array.from({length:546},(_,j)=>j+1));expect(page.games.at(-1).original.week).toBe(78);cleanContexts();
});
it('keeps moved original ordering while reporting actual dates and cancellation counts',async()=>{
 const saved=await existing(3),rows=orderedGames(),id=saved.game.id;
 const body=rescheduling('2026-12-25T11:00'),p=await reschedulePreview(id,body);expect((await call('/'+id+'/series/reschedule/apply',{...body,planHash:p.planHash})).status).toBe(201);expect((await cancel(rows[1].id,'single',2)).status).toBe(201);
 const page=await seriesPage(id);expect(page.summary).toMatchObject({storedOccurrences:6,scheduled:5,cancelled:1,upcoming:5,exceptions:2});expect(page.games[0]).toMatchObject({id,startsAt:'2026-12-25T11:00:00.000Z',startLocal:'2026-12-25T11:00',original:{ordinal:1,week:1,weekday:2,localDate:'2026-12-08'},exception:true});expect(page.games[1]).toMatchObject({status:'cancelled',editable:false});cleanContexts();
});
it('filters upcoming games with a captured as-of time and preserves that cutoff across pages',async()=>{
 const saved=await existing(26),id=saved.game.id;const first=await seriesPage(id,'?filter=upcoming');expect(first.games).toHaveLength(20);
 vi.mocked(Date.now).mockReturnValue(Date.parse('2026-12-04T18:10Z'));const second=await seriesPage(id,'?filter=upcoming&cursor='+encodeURIComponent(first.nextCursor));expect(second.asOf).toBe(first.asOf);expect(second.summary).toEqual(first.summary);expect(second.games[0].original.ordinal).toBe(21);cleanContexts();
});
it.each(['tampered','expired','filter','anchor','extra','duplicate','empty'])('rejects %s pagination input without accepting a mixed page',async change=>{
 const saved=await existing(26),id=saved.game.id,first=await seriesPage(id),other=orderedGames()[1].id;let query='?cursor='+encodeURIComponent(first.nextCursor),anchor=id;
 if(change==='tampered')query='?cursor='+encodeURIComponent(first.nextCursor.slice(0,-8)+'ABCDEFGH');
 if(change==='expired')vi.mocked(Date.now).mockReturnValue(Date.parse('2026-12-04T18:16Z'));
 if(change==='filter')query+='&filter=upcoming';if(change==='anchor')anchor=other;if(change==='extra')query+='&after=20';if(change==='duplicate')query+='&cursor='+encodeURIComponent(first.nextCursor);if(change==='empty')query='?cursor=';
 expect((await call('/'+anchor+'/series/schedule'+query)).status).toBe(400);cleanContexts();
});
it('rejects stale cursors after rescheduling and weekday pattern changes',async()=>{
 const saved=await existing(26),id=saved.game.id,first=await seriesPage(id),body=rescheduling(),p=await reschedulePreview(id,body);expect((await call('/'+id+'/series/reschedule/apply',{...body,planHash:p.planHash})).status).toBe(201);
 expect((await call('/'+id+'/series/schedule?cursor='+encodeURIComponent(first.nextCursor))).status).toBe(409);
 const fresh=await seriesPage(id);expect(fresh.version).toBe(2);expect((await cancel(id,'weekday',2)).status).toBe(201);expect((await call('/'+id+'/series/schedule?cursor='+encodeURIComponent(fresh.nextCursor))).status).toBe(409);cleanContexts();
});
it('binds cursors to the current actor even when another actor can manage the same series',async()=>{
 group();const created=await create({...input(26),groupId}),saved=await created.json(),id=saved.game.id,native=await credentials('other',true);
 db.sqlite.prepare("INSERT INTO group_memberships(group_id,player_id,role,assigned_role,status,created_at,updated_at) VALUES (?,'other','member','coowner','active',?,?)").run(groupId,Date.now(),Date.now());
 const first=await seriesPage(id);expect((await call('/'+id+'/series/schedule?cursor='+encodeURIComponent(first.nextCursor),undefined,native)).status).toBe(400);
 const own=await seriesPage(id,'',native);expect(own.summary.storedOccurrences).toBe(52);db.sqlite.prepare("UPDATE group_memberships SET assigned_role='member' WHERE player_id='other'").run();expect((await call('/'+id+'/series/schedule?cursor='+encodeURIComponent(own.nextCursor),undefined,native)).status).toBe(404);cleanContexts();
});
it('does not include inaccessible games or counts from a different group in a mixed synthetic series',async()=>{
 group();const created=await create({...input(2),groupId}),saved=await created.json(),id=saved.game.id,other=await credentials('other');
 db.sqlite.prepare("INSERT INTO group_memberships(group_id,player_id,role,assigned_role,status,created_at,updated_at) VALUES (?,'other','member','coowner','active',?,?)").run(groupId,Date.now(),Date.now());
 db.sqlite.prepare("INSERT INTO tennis_groups(id,owner_id,visibility,name,general_location,request_id,created_at,updated_at) VALUES ('20000000-0000-4000-8000-000000000002','host','private','Other private group','Fairfax','private',?,?)").run(Date.now(),Date.now());
 const hidden=orderedGames().at(-1);db.sqlite.prepare("UPDATE games SET group_id='20000000-0000-4000-8000-000000000002',title='Do not expose private game' WHERE id=?").run(hidden.id);
 const page=await seriesPage(id,'',other);expect(page.summary.storedOccurrences).toBe(3);expect(page.games).toHaveLength(3);expect(JSON.stringify(page)).not.toContain(hidden.id);expect(JSON.stringify(page)).not.toContain('Do not expose');cleanContexts();
});
it('does not expose a non-anchor game rejected for the current viewer',async()=>{
 group();const created=await create({...input(2),groupId}),saved=await created.json(),id=saved.game.id,other=await credentials('other');
 db.sqlite.prepare("INSERT INTO group_memberships(group_id,player_id,role,assigned_role,status,created_at,updated_at) VALUES (?,'other','member','coowner','active',?,?)").run(groupId,Date.now(),Date.now());
 const hidden=orderedGames()[2];db.sqlite.prepare("INSERT INTO game_join_requests(game_id,player_id,status,created_at,updated_at) VALUES (?,'other','rejected',?,?)").run(hidden.id,Date.now(),Date.now());
 const page=await seriesPage(id,'',other);expect(page.summary.storedOccurrences).toBe(3);expect(page.games.map((g:any)=>g.id)).not.toContain(hidden.id);cleanContexts();
});
it('rejects a series revision changed while rows are being read',async()=>{
 const saved=await existing(26),id=saved.game.id,prepare=db.prepare.bind(db);let changed=false;
 vi.spyOn(db,'prepare').mockImplementation(sql=>{const statement=prepare(sql);if(sql.includes('ORDER BY m.ordinal LIMIT ?')){const all=statement.all;statement.all=async<T>()=>{if(!changed){changed=true;expect((await cancel(id,'single')).status).toBe(201);}return all<T>();};}return statement;});
 expect((await call('/'+id+'/series/schedule')).status).toBe(409);cleanContexts();
});
it('rechecks session authorization after loading the page rather than returning data to a revoked session',async()=>{
 const saved=await existing(26),id=saved.game.id,prepare=db.prepare.bind(db);let revoked=false;
 vi.spyOn(db,'prepare').mockImplementation(sql=>{const statement=prepare(sql);if(sql.includes('ORDER BY m.ordinal LIMIT ?')){const all=statement.all;statement.all=async<T>()=>{const rows=await all<T>();if(!revoked){revoked=true;db.sqlite.exec('UPDATE auth_sessions SET revoked_at=1');}return rows;};}return statement;});
 expect((await call('/'+id+'/series/schedule')).status).toBe(401);cleanContexts();
});
it('counts guests accurately on a page without changing any saved series records',async()=>{
 const saved=await existing(2),id=saved.game.id;db.sqlite.prepare("UPDATE game_participants SET guest_count=2 WHERE game_id=?").run(id);
 const games=db.sqlite.prepare('SELECT * FROM games ORDER BY id').all(),operations=count('game_schedule_operations'),page=await seriesPage(id);expect(page.games[0]).toMatchObject({playerCount:3,capacity:4});expect(db.sqlite.prepare('SELECT * FROM games ORDER BY id').all()).toEqual(games);expect(count('game_schedule_operations')).toBe(operations);cleanContexts();
});
it('requires metadata and manager access, and retains the localhost gate and no-store responses',async()=>{
 const saved=await existing(2),id=saved.game.id,other=await credentials('other');
 expect((await call('/'+id+'/series/schedule',undefined,other)).status).toBe(404);expect((await call('/'+id+'/series/schedule',undefined,{cookie:''})).status).toBe(401);expect((await call('/'+id+'/series/schedule',{})).status).toBe(405);
 const old=await legacy(2);expect((await call('/'+old.game.id+'/series/schedule')).status).toBe(409);
 const response=await call('/'+id+'/series/schedule');expect(response.headers.get('Cache-Control')).toContain('no-store');env.RECURRING_SCHEDULE_LOCAL_TEST=undefined;expect((await call('/'+id+'/series/schedule')).status).toBe(404);cleanContexts();
});

it('keeps the management route unavailable without 0045 while legacy reads still work',async()=>{
 db.sqlite.close();db=new DB('0044zz');env.COURTS_DB=db;
 db.sqlite.prepare("INSERT INTO players(id,display_name,created_at,updated_at) VALUES ('host','Host',?,?)").run(Date.now(),Date.now());
 db.sqlite.prepare("INSERT INTO auth_sessions(id,player_id,token_hash,csrf_token,created_at,expires_at) VALUES ('session','host',?,'csrf',?,?)").run(await hashToken(token),Date.now(),Date.now()+86400000);
 const saved=await legacy(2),id=saved.game.id;
 expect((await call('/'+id+'/series/schedule')).status).toBe(409);expect((await call('/'+id+'/series')).status).toBe(200);expect(db.sqlite.prepare("SELECT COUNT(*) n FROM sqlite_master WHERE name='game_schedule_series'").get().n).toBe(0);
});
it('invalidates a revision-bound cursor when a same-series extension adds later occurrences',async()=>{
 const saved=await existing(26),id=saved.game.id;vi.mocked(Date.now).mockReturnValue(Date.parse('2027-06-04T18:00Z'));
 const first=await seriesPage(id),body=extension(1),p=await extendPreview(id,body);expect((await call('/'+id+'/series/extend/apply',{...body,planHash:p.planHash})).status).toBe(201);
 expect((await call('/'+id+'/series/schedule?cursor='+encodeURIComponent(first.nextCursor))).status).toBe(409);const fresh=await seriesPage(id);expect(fresh.summary).toMatchObject({coveredWeeks:27,storedOccurrences:54,upcoming:2});cleanContexts();
});
it('returns an empty upcoming page with accurate retained-history counts when every game is past',async()=>{
 const saved=await existing(2);vi.mocked(Date.now).mockReturnValue(Date.parse('2027-01-10T18:00Z'));const page=await seriesPage(saved.game.id,'?filter=upcoming');
 expect(page.games).toEqual([]);expect(page.nextCursor).toBeNull();expect(page.summary).toMatchObject({storedOccurrences:4,scheduled:4,pastOrStarted:4,upcoming:0});cleanContexts();
});

it('pages all 182 dates through discovery, feed and personal map without losing the final week',async()=>{
 await existing(26,[1,2,3,4,5,6,7]);
 const expected=orderedGames().map(g=>g.id);
 for(const path of ['?','/feed?','/mine?view=upcoming&include=map&']){
  const ids:string[]=[];let cursor:string|null=null,pages=0;
  do{
   const response=await call(path+(cursor?'cursor='+encodeURIComponent(cursor):''));expect(response.status,await response.clone().text()).toBe(200);
   const page=await response.json();ids.push(...page.games.map((g:{id:string})=>g.id));
   const details=page.mapGames??page.games;
   for(const game of details){expect(game.seriesWeeks).toBe(26);expect(game.seriesWeek).toBeGreaterThanOrEqual(1);expect(game.schedule).toMatchObject({version:1,coveredWeeks:26,management:'new-flow-required'});}
   cursor=page.nextCursor;expect(++pages).toBeLessThan(12);
  }while(cursor);
  expect(ids).toEqual(expected);expect(new Set(ids).size).toBe(182);
 }
 expect(db.maxParameters).toBeLessThanOrEqual(100);
});
it('pages more than 100 waitlisted occurrences with authorized map metadata and bounded bindings',async()=>{
 group();db.sqlite.prepare("INSERT INTO group_memberships(group_id,player_id,role,status,created_at,updated_at) VALUES (?,'other','member','active',?,?)").run(groupId,Date.now(),Date.now());
 const body={...input(26,[1,2,3,4]),groupId};const response=await create(body);expect(response.status,await response.clone().text()).toBe(201);
 db.sqlite.exec("UPDATE game_participants SET guest_count=3");
 db.sqlite.prepare("INSERT INTO game_waitlist(game_id,player_id,status,created_at) SELECT id,'other','waiting',? FROM games").run(Date.now());
 const auth=await credentials('other');const ids:string[]=[];let cursor:string|null=null;
 do{
  const response=await call('/mine?view=waitlisted&include=map'+(cursor?'&cursor='+encodeURIComponent(cursor):''),undefined,auth);expect(response.status,await response.clone().text()).toBe(200);
  const page=await response.json();expect(page.games.length).toBeLessThanOrEqual(50);expect(page.mapGames.map((g:{id:string})=>g.id)).toEqual(page.games.map((g:{id:string})=>g.id));
  expect(page.mapGames.every((g:{seriesWeeks:number})=>g.seriesWeeks===26)).toBe(true);ids.push(...page.games.map((g:{id:string})=>g.id));cursor=page.nextCursor;expect(ids.length).toBeLessThanOrEqual(104);
 }while(cursor);
 expect(ids).toEqual(orderedGames().map(g=>g.id));expect(new Set(ids).size).toBe(104);expect(db.maxParameters).toBeLessThanOrEqual(100);
 for(const invalid of ['', 'broken',btoa(JSON.stringify([-1,crypto.randomUUID()]))])expect((await call('/mine?view=waitlisted&cursor='+encodeURIComponent(invalid),undefined,auth)).status).toBe(400);
});
it('uses original week labels after moves and lifetime totals after legacy adoption and extension',async()=>{
 const saved=await existing(2),id=saved.game.id,move=rescheduling('2026-12-20T10:00'),mp=await reschedulePreview(id,move);
 expect((await call('/'+id+'/series/reschedule/apply',{...move,planHash:mp.planHash})).status).toBe(201);
 const moved=(await (await call('/'+id)).json()).game;expect(moved.seriesWeek).toBe(1);expect(moved.schedule).toMatchObject({originalWeek:1,exception:true,coveredWeeks:2});
 const old=await legacy(2),oldId=old.game.id,a=adoption(oldId),ap=await adoptPreview(oldId,a);
 expect((await call('/'+oldId+'/series/adopt/apply',{...a,planHash:ap.planHash})).status).toBe(201);
 const e=extension(1),ep=await extendPreview(oldId,e);expect((await call('/'+oldId+'/series/extend/apply',{...e,planHash:ep.planHash})).status).toBe(201);
 const native=await credentials('host',true),detail=await call('/'+oldId,undefined,native);expect(detail.status).toBe(200);
 const game=(await detail.json()).game;expect(game.seriesWeek).toBe(1);expect(game.seriesWeeks).toBe(3);expect(game.schedule).toMatchObject({originalWeek:1,coveredWeeks:3});
 expect(db.sqlite.prepare('SELECT series_weeks FROM games WHERE id=?').get(oldId).series_weeks).toBe(2);
});

it('preserves general detail/feed/map contracts with the current schedule schema',async()=>{
 db.sqlite.close();db=new DB();env.COURTS_DB=db;
 db.sqlite.prepare("INSERT INTO players(id,display_name,created_at,updated_at) VALUES ('host','Host',?,?)").run(Date.now(),Date.now());
 db.sqlite.prepare("INSERT INTO auth_sessions(id,player_id,token_hash,csrf_token,created_at,expires_at) VALUES ('session','host',?,'csrf',?,?)").run(await hashToken(token),Date.now(),Date.now()+86400000);
 const saved=await legacy(2),id=saved.game.id;
 const detail=(await (await call('/'+id)).json()).game;expect(detail).toMatchObject({seriesWeek:1,seriesWeeks:2});expect(detail.schedule).toBeUndefined();
 for(const path of ['','/feed','/mine?view=upcoming&include=map']){
  const response=await call(path);expect(response.status,await response.clone().text()).toBe(200);const page=await response.json();const games=page.mapGames??page.games;expect(games).toHaveLength(2);expect(games.every((g:Record<string,unknown>)=>g.seriesWeeks===2&&g.schedule===undefined)).toBe(true);
 }
});
it('does not expose private recurring metadata through public lists or revoked personal maps',async()=>{
 group();const response=await create({...input(2,[2,3]),groupId});expect(response.status).toBe(201);const id=(await response.json()).game.id;
 const other=await credentials('other');
 for(const path of ['', '/feed','/mine?view=upcoming&include=map']){
  const response=await call(path,undefined,other);expect(response.status).toBe(200);const page=await response.json();expect(page.games).toEqual([]);expect(page.mapGames??[]).toEqual([]);
 }
 expect((await call('/'+id,undefined,other)).status).toBe(404);
 db.sqlite.prepare("INSERT INTO group_memberships(group_id,player_id,role,status,created_at,updated_at) VALUES (?,'other','member','active',?,?)").run(groupId,Date.now(),Date.now());
 db.sqlite.prepare("INSERT INTO game_participants(game_id,player_id,joined_at) SELECT id,'other',? FROM games").run(Date.now());
 const visible=await call('/mine?view=upcoming&include=map',undefined,other);expect(visible.status).toBe(200);expect((await visible.json()).mapGames).toHaveLength(4);
 db.sqlite.prepare("UPDATE group_memberships SET status='left' WHERE player_id='other'").run();
 const revoked=await call('/mine?view=upcoming&include=map',undefined,other);expect(revoked.status).toBe(200);expect((await revoked.json()).mapGames).toEqual([]);
});
it('runs the reviewed website map loader across a real 182-date API schedule',async()=>{
 await existing(26,[1,2,3,4,5,6,7]);
 const {loadMapGames}=await import('../src/games-map-data');let calls=0;
 const fetchMock=vi.spyOn(globalThis,'fetch').mockImplementation(async(url)=>{
  calls++;const path=String(url);
  if(path==='/api/auth/me')return new Response(JSON.stringify({player:{id:'host'},csrfToken:'csrf'}),{headers:{'Content-Type':'application/json'}});
  expect(path.startsWith('/api/games')).toBe(true);return call(path.slice('/api/games'.length));
 });
 try{
  for(const [source,query] of [['search',''],['feed','filter=mine'],['mine','view=upcoming']] as const){
   const result=await loadMapGames(source,query,new AbortController().signal);expect(result.games.map(g=>g.id)).toEqual(orderedGames().map(g=>g.id));expect(result.games.every(g=>g.seriesWeeks===26)).toBe(true);
  }
  expect(calls).toBe(26); // Reviewed website uses projected map pages, without per-game detail fanout.
 }finally{fetchMock.mockRestore();}
});

function reminderEvents(){return db.sqlite.prepare("SELECT * FROM notification_events WHERE source='game_reminders' ORDER BY entity_id,recipient_id,kind").all() as Delivery[];}
function clock(value:string){vi.mocked(Date.now).mockReturnValue(Date.parse(value));}
async function reminderInbox(actor='host'){return (await notificationInbox(db,actor)).filter(row=>String(row.kind).startsWith('game_reminder_'));}
it('queues independent weekday reminders only for confirmed participants and deduplicates both lead times',async()=>{
 await existing(2,[2,3]);const games=orderedGames();
 db.sqlite.prepare("INSERT INTO game_participants(game_id,player_id,joined_at) VALUES (?,'other',?)").run(games[0].id,Date.now());
 clock('2026-12-07T10:00Z');expect(await enqueueGameReminders(db)).toBe(2);expect(await enqueueGameReminders(db)).toBe(0);
 expect(reminderEvents().map(e=>e.entity_id)).toEqual([games[0].id,games[0].id]);expect(await reminderInbox('other')).toHaveLength(1);
 clock('2026-12-08T07:00Z');expect(await enqueueGameReminders(db)).toBe(2);expect(await enqueueGameReminders(db)).toBe(0);
 clock('2026-12-08T10:00Z');expect(await enqueueGameReminders(db)).toBe(1);
 expect(reminderEvents().filter(e=>e.entity_id===games[1].id).map(e=>e.recipient_id)).toEqual(['host']);
 expect(db.sqlite.prepare('SELECT COUNT(*) n FROM game_reminder_notifications').get().n).toBe(5);
});
it('suppresses queued reminders after single cancellation without cancelling another weekday',async()=>{
 const saved=await existing(2,[2,3]);clock('2026-12-07T10:00Z');expect(await enqueueGameReminders(db)).toBe(1);const queued=reminderEvents()[0];expect(await eventStillVisible(db,queued,Date.now())).toBe(true);
 await cancel(saved.game.id,'single');expect(await eventStillVisible(db,queued,Date.now())).toBe(false);expect(await reminderInbox()).toHaveLength(0);
 clock('2026-12-08T10:00Z');expect(await enqueueGameReminders(db)).toBe(1);expect(reminderEvents().filter(e=>e.entity_id!==saved.game.id)).toHaveLength(1);cleanContexts();
});
it('invalidates the old captured start after rescheduling and queues a fresh reminder for the same game ID',async()=>{
 const saved=await existing(2,[2,3]),id=saved.game.id;clock('2026-12-07T10:00Z');expect(await enqueueGameReminders(db)).toBe(1);const old=reminderEvents()[0];
 const body=rescheduling('2026-12-10T10:00'),p=await reschedulePreview(id,body);expect((await call('/'+id+'/series/reschedule/apply',{...body,planHash:p.planHash})).status).toBe(201);
 expect(await eventStillVisible(db,old,Date.now())).toBe(false);expect(await reminderInbox()).toHaveLength(0);
 clock('2026-12-09T10:00Z');await enqueueGameReminders(db);expect(await enqueueGameReminders(db)).toBe(0);
 const fresh=reminderEvents().filter(e=>e.entity_id===id&&e.source_id!==old.source_id);expect(fresh).toHaveLength(1);expect(await eventStillVisible(db,fresh[0],Date.now())).toBe(true);expect((await reminderInbox()).map(n=>n.gameId)).toEqual([id]);
 expect(db.sqlite.prepare('SELECT original_weekday FROM game_schedule_occurrences WHERE game_id=?').get(id).original_weekday).toBe(2);cleanContexts();
});
it('weekday stop suppresses queued and future reminders while retaining the other weekday',async()=>{
 const saved=await existing(2,[2,3]);clock('2026-12-07T10:00Z');await enqueueGameReminders(db);const queued=reminderEvents()[0];await cancel(saved.game.id,'weekday');expect(await eventStillVisible(db,queued,Date.now())).toBe(false);
 clock('2026-12-14T10:00Z');expect(await enqueueGameReminders(db)).toBe(0);
 clock('2026-12-15T10:00Z');expect(await enqueueGameReminders(db)).toBe(1);const latest=reminderEvents().find(e=>e.created_at===Date.now());expect(latest).toBeDefined();expect(db.sqlite.prepare('SELECT original_weekday FROM game_schedule_occurrences WHERE game_id=?').get(latest!.entity_id).original_weekday).toBe(3);cleanContexts();
});
it('generates reminders for extended lifetime weeks using actual starts rather than original series labels',async()=>{
 const saved=await existing(26,[2,3]);clock('2027-03-05T18:00Z');const body=extension(13),p=await extendPreview(saved.game.id,body);expect((await call('/'+saved.game.id+'/series/extend/apply',{...body,planHash:p.planHash})).status).toBe(201);
 const extended=db.sqlite.prepare('SELECT g.id,g.starts_at,m.original_week FROM games g JOIN game_schedule_occurrences m ON m.game_id=g.id WHERE m.original_week=27 ORDER BY m.ordinal LIMIT 1').get();
 vi.mocked(Date.now).mockReturnValue(extended.starts_at-86400000);await enqueueGameReminders(db);expect(await enqueueGameReminders(db)).toBe(0);
 const events=reminderEvents().filter(e=>e.entity_id===extended.id);expect(events).toHaveLength(1);expect(events[0].kind).toBe('game_reminder_24h');expect(await eventStillVisible(db,events[0],Date.now())).toBe(true);
 expect((await reminderInbox()).some(n=>n.gameId===extended.id)).toBe(true);cleanContexts();
});

it.each(['archive','transfer'])('handles a 546-game lifetime %s without truncation and retains original mappings',async action=>{
 group();const other=await credentials('other');
 db.sqlite.prepare("INSERT INTO group_memberships(group_id,player_id,role,assigned_role,status,created_at,updated_at) VALUES (?,'other','member','coowner','active',?,?)").run(groupId,Date.now(),Date.now());
 const body={...input(26,[1,2,3,4,5,6,7]),groupId},p=await call('/schedule-preview',body,other);expect(p.status).toBe(200);
 const created=await call('',{...body,planHash:(await p.json()).planHash},other);expect(created.status).toBe(201);const id=(await created.json()).game.id;
 for(const [time,version] of [['2027-06-04T18:00Z',1],['2027-12-03T18:00Z',2]] as const){clock(time);const e=extension(26,version),ep=await extendPreview(id,e);expect((await call('/'+id+'/series/extend/apply',{...e,planHash:ep.planHash})).status).toBe(201);}
 expect(count('games')).toBe(546);
 // Explicit synthetic move history makes all retained games eligible at once.
 const start=Date.parse('2027-12-08T10:00Z');seedScheduleException(`UPDATE games SET starts_at=${start}+(SELECT ordinal FROM game_schedule_occurrences m WHERE m.game_id=games.id)*3600000,ends_at=${start+3600000}+(SELECT ordinal FROM game_schedule_occurrences m WHERE m.game_id=games.id)*3600000,series_exception=1`);
 const mappings=db.sqlite.prepare('SELECT * FROM game_schedule_occurrences ORDER BY ordinal').all(),ids=orderedGames().map(g=>g.id);
 const response=action==='archive'?await archiveGroup():await membershipAction('role',{playerId:'other',role:'member'});expect(response.status,await response.clone().text()).toBe(200);
 expect(orderedGames().map(g=>g.id)).toEqual(ids);expect(db.sqlite.prepare('SELECT * FROM game_schedule_occurrences ORDER BY ordinal').all()).toEqual(mappings);
 if(action==='archive'){expect(orderedGames().every(g=>g.status==='cancelled')).toBe(true);expect(db.sqlite.prepare('SELECT status,version FROM game_schedule_series').get()).toEqual({status:'closed',version:4});}
 else{expect(orderedGames().every(g=>g.organizer_id==='host'&&g.status==='scheduled')).toBe(true);expect(db.sqlite.prepare('SELECT organizer_id,version FROM game_schedule_series').get()).toEqual({organizer_id:'host',version:4});}
 expect(count('game_participants')).toBe(546);cleanContexts();
});

function hostedScheduleRequest(host: string, path: string, body?: unknown) {
 return handleGames(new Request(host+'/api/games'+path,{method:body?'POST':'GET',headers:{Origin:host,Cookie:'__Host-oc_session='+token,'X-CSRF-Token':'csrf','Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})}),env);
}
it('enables recurring schedule preview on the explicitly configured, fully migrated hosted Preview only',async()=>{
 const hosted='https://feature-play-together.opencourts.pages.dev';
 Object.assign(env,{AUTH_ORIGIN:hosted,PLAY_TOGETHER_ENVIRONMENT:'development',CF_PAGES_BRANCH:'feature/play-together',RECURRING_SCHEDULE_LOCAL_TEST:undefined,RECURRING_SCHEDULE_PREVIEW_ENABLED:'true'});
 const caps=await(await hostedScheduleRequest(hosted,'/scheduling-capabilities')).json();expect(caps.weekly.enabled).toBe(true);expect(caps.extension.enabled).toBe(true);
 const body=input(2,[1,2]),previewResponse=await hostedScheduleRequest(hosted,'/schedule-preview',body);expect(previewResponse.status,await previewResponse.clone().text()).toBe(200);
 expect(count('games')).toBe(0);
});
it('keeps hosted Preview schedule capabilities disabled when any exact-environment gate differs',async()=>{
 const hosted='https://feature-play-together.opencourts.pages.dev';
 for(const override of [{PLAY_TOGETHER_ENVIRONMENT:'production'},{CF_PAGES_BRANCH:'main'},{RECURRING_SCHEDULE_PREVIEW_ENABLED:undefined},{AUTH_ORIGIN:'https://elsewhere.opencourts.pages.dev'}]){
  Object.assign(env,{AUTH_ORIGIN:hosted,PLAY_TOGETHER_ENVIRONMENT:'development',CF_PAGES_BRANCH:'feature/play-together',RECURRING_SCHEDULE_LOCAL_TEST:undefined,RECURRING_SCHEDULE_PREVIEW_ENABLED:'true'},override);
  const response=await hostedScheduleRequest(hosted,'/scheduling-capabilities');
  if(response.status===200)expect((await response.json()).weekly.enabled).toBe(false);
  else expect([401,404]).toContain(response.status);
  expect(count('games')).toBe(0);
 }
});
it('enables production schedule previews only with the separate exact-origin production flag',async()=>{
 const hosted='https://opencourts.us';
 Object.assign(env,{AUTH_ORIGIN:hosted,PLAY_TOGETHER_ENVIRONMENT:'production',PLAY_TOGETHER_PRODUCTION_ENABLED:'true',CF_PAGES_BRANCH:'main',RECURRING_SCHEDULE_LOCAL_TEST:undefined,RECURRING_SCHEDULE_PREVIEW_ENABLED:undefined,RECURRING_SCHEDULE_PRODUCTION_ENABLED:'false'});
 const disabled=await hostedScheduleRequest(hosted,'/scheduling-capabilities');expect((await disabled.json()).weekly.enabled).toBe(false);
 env.RECURRING_SCHEDULE_PRODUCTION_ENABLED='true';
 const enabled=await hostedScheduleRequest(hosted,'/scheduling-capabilities');expect((await enabled.json()).weekly.enabled).toBe(true);
 const body=input(2,[1,2]),previewResponse=await hostedScheduleRequest(hosted,'/schedule-preview',body);expect(previewResponse.status,await previewResponse.clone().text()).toBe(200);
 expect(count('games')).toBe(0);
});
