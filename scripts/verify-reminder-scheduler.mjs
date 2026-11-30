import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {DatabaseSync} from 'node:sqlite';

// Execute the emitted bundle, not its source map: the original incident passed
// source-level checks while the deployed entry omitted reminder generation.
const artifact = process.argv[2];
assert(artifact, 'Usage: node scripts/verify-reminder-scheduler.mjs <bundled-worker.js>');
const source = readFileSync(resolve(artifact), 'utf8');
const {default: worker} = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));
assert.equal(typeof worker.scheduled, 'function');
let requests = 0;
globalThis.fetch = async () => {
 requests++;
 throw new Error('Network access is forbidden in the scheduler artifact check.');
};

function fixture() {
 const sqlite = new DatabaseSync(':memory:');
 sqlite.exec('PRAGMA foreign_keys=ON');
 for (const file of readdirSync('functions/db/migrations').filter(file => file.endsWith('.sql')).sort()) {
  sqlite.exec(readFileSync('functions/db/migrations/' + file, 'utf8'));
 }
 const db = {
  prepare(sql) {
   let args = [];
   const statement = {
    bind(...values) { args = values; return statement; },
    async first() { return sqlite.prepare(sql).get(...args) ?? null; },
    async all() { return {results: sqlite.prepare(sql).all(...args)}; },
    async run() { return {meta: {changes: Number(sqlite.prepare(sql).run(...args).changes)}}; },
   };
   return statement;
  },
  async batch(statements) {
   sqlite.exec('BEGIN');
   try {
    const results = [];
    for (const statement of statements) results.push(await statement.run());
    sqlite.exec('COMMIT');
    return results;
   } catch (error) { sqlite.exec('ROLLBACK'); throw error; }
  },
 };
 const now = Date.now(), created = now - 48 * 3600000;
 for (const player of ['host', 'player']) {
  sqlite.prepare('INSERT INTO players(id,created_at,updated_at) VALUES(?,?,?)').run(player, created, created);
 }
 sqlite.prepare("INSERT INTO auth_sessions(id,player_id,token_hash,csrf_token,client_type,created_at,expires_at) VALUES('session','player','synthetic','synthetic','ios',?,?)").run(created, now + 86400000);
 sqlite.prepare("INSERT INTO notification_preferences VALUES('player',1,1,1,?)").run(created);
 sqlite.prepare("INSERT INTO notification_devices VALUES('device','player','session','apns','synthetic-hash','aa','','','apns:production',?,?,NULL)").run(created, created);
 sqlite.exec("INSERT INTO native_push_devices VALUES('device','synthetic-installation','production','us.opencourts.ios')");
 for (const [id, lead, shortNotice] of [['day', 24, false], ['hours', 3, false], ['short', 3, true]]) {
  const start = now + lead * 3600000 - 10 * 60000;
  const gameCreated = shortNotice ? now - 5 * 60000 : created;
  sqlite.prepare(`INSERT INTO games(id,organizer_id,visibility,title,court_id,court_name,court_lat,court_lon,court_access,starts_at,ends_at,time_zone,format,capacity,request_id,request_hash,created_at,updated_at)
   VALUES(?,'host','public','Synthetic local fixture','court','Court',38,-77,'public',?,?,'UTC','doubles',4,?,'hash',?,?)`).run(id, start, start + 3600000, id, gameCreated, gameCreated);
  for (const player of ['host', 'player']) sqlite.prepare('INSERT INTO game_participants(game_id,player_id,joined_at) VALUES(?,?,?)').run(id, player, gameCreated);
 }
 return {sqlite, db};
}

for (const environment of ['preview', 'production']) {
 const {sqlite, db} = fixture();
 try {
  const env = environment === 'preview'
   ? {AUTH_ORIGIN: 'https://feature-play-together.opencourts.pages.dev', PUSH_ENVIRONMENT: 'development'}
   : {AUTH_ORIGIN: 'https://opencourts.us', CF_PAGES_BRANCH: 'main', PLAY_TOGETHER_ENABLED: 'true', PLAY_TOGETHER_ENVIRONMENT: 'production', PLAY_TOGETHER_PRODUCTION_ENABLED: 'true'};
  // No provider credentials: verify durable fanout without sending a push.
  await worker.scheduled(null, {...env, COURTS_DB: db});
  await worker.scheduled(null, {...env, COURTS_DB: db});
  for (const table of ['notification_events', 'game_reminder_notifications']) {
   const counts = sqlite.prepare(`SELECT kind,COUNT(*) AS count FROM ${table} GROUP BY kind ORDER BY kind`).all().map(row => ({...row}));
   assert.deepEqual(counts, [{kind: 'game_reminder_24h', count: 2}, {kind: 'game_reminder_3h', count: 2}], `${environment}: emitted entry must generate both kinds once, excluding short-notice games`);
  }
  assert.equal(sqlite.prepare("SELECT COUNT(*) AS n FROM notification_deliveries WHERE channel='apns' AND status='pending' AND attempts=0").get().n, 2, 'APNs fanout must remain queued for the separate sender');
  assert.equal((await worker.fetch(new Request('https://example.invalid'))).status, 404);
 } finally { sqlite.close(); }
}
{
 const {sqlite, db} = fixture();
 try {
  await worker.scheduled(null, {COURTS_DB: db, AUTH_ORIGIN: 'https://opencourts.us'});
  assert.equal(sqlite.prepare('SELECT COUNT(*) AS n FROM notification_events').get().n, 0, 'Production gates must remain enforced');
 } finally { sqlite.close(); }
}
assert.equal(requests, 0, 'Artifact validation must never contact a push provider');
console.log('Scheduler artifact verified: both lead times, Inbox, APNs fanout, deduplication, short-notice exclusion, environment gates and no network sends.');
