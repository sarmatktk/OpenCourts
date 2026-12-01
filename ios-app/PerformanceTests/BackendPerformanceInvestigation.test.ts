// Local performance regression/research: actual helpers, synthetic in-memory SQLite.
import {expect, it, vi} from 'vitest';
import {createRequire} from 'node:module';
import {readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {hashToken, type AuthDatabase, type AuthStatement} from '../../functions/lib/auth';
import {handleGames} from '../../functions/lib/games';
import {notificationInbox, notificationBadgeCount} from '../../functions/lib/notification-inbox';
import {myWaitlistedGames, refreshWaitlist, waitlistNotifications} from '../../functions/lib/game-waitlist';
import {moderateUserContent} from '../../functions/lib/content-moderation';
import {myGames} from '../../functions/lib/my-games';
import {scheduleMapGames} from '../../functions/lib/schedule-map';

const {DatabaseSync} = createRequire(import.meta.url)('node:sqlite');
class InvestigationDB implements AuthDatabase {
    sqlite = new DatabaseSync(':memory:');
    calls: {sql: string; method: string; changes?: number}[] = [];
    constructor() {
        this.sqlite.exec('PRAGMA foreign_keys=ON');
        for (const file of readdirSync('functions/db/migrations').filter(f => f.endsWith('.sql')).sort()) {
            this.sqlite.exec(readFileSync('functions/db/migrations/' + file, 'utf8'));
        }
    }
    prepare(sql: string): AuthStatement {
        let args: unknown[] = [];
        const statement: AuthStatement = {
            bind(...values) { args = values; return statement; },
            first: async <T>() => {
                this.calls.push({sql, method: 'first'});
                return (this.sqlite.prepare(sql).get(...args) ?? null) as T | null;
            },
            all: async <T>() => {
                this.calls.push({sql, method: 'all'});
                return {results: this.sqlite.prepare(sql).all(...args) as T[]};
            },
            run: async () => {
                const changes = Number(this.sqlite.prepare(sql).run(...args).changes);
                this.calls.push({sql, method: 'run', changes});
                return {meta: {changes}};
            }
        };
        return statement;
    }
    async batch(statements: AuthStatement[]) {
        this.sqlite.exec('BEGIN');
        try {
            const results = [];
            for (const statement of statements) results.push(await statement.run());
            this.sqlite.exec('COMMIT');
            return results;
        } catch (error) { this.sqlite.exec('ROLLBACK'); throw error; }
    }
}

const gameID = (index: number) => '10000000-0000-4000-8000-' + String(index).padStart(12, '0');
function seed(db: InvestigationDB, count: number, full = true) {
    const now = Date.now();
    for (const id of ['host', 'actor', 'other']) {
        db.sqlite.prepare('INSERT INTO players(id,display_name,discoverable,created_at,updated_at) VALUES (?,?,1,?,?)').run(id, id, now, now);
    }
    db.sqlite.prepare("INSERT INTO tennis_groups(id,owner_id,visibility,name,general_location,request_id,created_at,updated_at) VALUES ('group','host','private','Synthetic','Synthetic','seed',?,?)").run(now, now);
    for (const id of ['host', 'actor', 'other']) {
        db.sqlite.prepare("INSERT INTO group_memberships(group_id,player_id,role,status,created_at,updated_at) VALUES ('group',?,'member','active',?,?)").run(id, now, now);
    }
    for (let i = 0; i < count; i++) {
        const id = gameID(i);
        db.sqlite.prepare("INSERT INTO games(id,organizer_id,visibility,group_id,title,court_id,court_name,court_lat,court_lon,court_access,starts_at,ends_at,time_zone,format,capacity,request_id,request_hash,created_at,updated_at) VALUES (?,'host','group','group','Synthetic','court','Court',38,-77,'public',?,?,'UTC','doubles',4,?,'hash',?,?)").run(id, now + 86400000, now + 90000000, id, now, now);
        db.sqlite.prepare('INSERT INTO game_participants(game_id,player_id,joined_at) VALUES (?,\'host\',?)').run(id, now);
        if (full) db.sqlite.prepare("UPDATE game_participants SET guest_count=3 WHERE game_id=? AND player_id='host'").run(id);
        db.sqlite.prepare("INSERT INTO game_waitlist(game_id,player_id,status,created_at) VALUES (?,'other','waiting',?)").run(id, now);
    }
}

it('measures unrelated waitlist maintenance in an otherwise empty Inbox', async () => {
    const results = [];
    for (const games of [0, 10, 100]) {
        const db = new InvestigationDB();
        try {
            seed(db, games);
            const inbox = await notificationInbox(db, 'actor');
            expect(inbox).toEqual([]);
            const writes = db.calls.filter(c => c.method === 'run');
            expect(writes).toHaveLength(0);
            expect(writes.every(c => c.changes === 0)).toBe(true);
            const inboxStatements = db.calls.length;
            const selector = db.calls.find(c => c.sql.startsWith('SELECT w.game_id'))!.sql;
            const plan = db.sqlite.prepare('EXPLAIN QUERY PLAN ' + selector).all('actor', 'actor', Date.now());
            db.calls = [];
            const own = await (await myWaitlistedGames(db, 'actor')).json();
            expect(own.games).toEqual([]);
            expect(db.calls.filter(c => c.method === 'run')).toHaveLength(0);
            results.push({games, actorWaitlistEntries: 0, inboxItems: inbox.length, inboxStatements,
                noOpWrites: writes.length, ownWaitlistStatements: db.calls.length, selectorPlan: plan});
        } finally { db.sqlite.close(); }
    }
    writeFileSync('/private/tmp/opencourts-backend-investigation.json', JSON.stringify(results, null, 2));
    console.log('Synthetic Inbox results:', JSON.stringify(results));
});

it('retains atomic promotion and measures one successful promotion plus a stopping probe', async () => {
    const db = new InvestigationDB();
    try {
        seed(db, 1, false);
        await refreshWaitlist(db, gameID(0));
        expect(db.calls).toHaveLength(4);
        expect(db.calls.map(c => c.changes)).toEqual([0, 0, 1, 0]);
        expect(db.sqlite.prepare('SELECT status FROM game_waitlist').get().status).toBe('offered');
    } finally { db.sqlite.close(); }
});

it('does not let 100 unrelated games starve an actor queue, and preserves earlier players', async () => {
    const db = new InvestigationDB();
    try {
        seed(db, 101);
        const id = gameID(100), now = Date.now();
        db.sqlite.prepare("UPDATE game_participants SET guest_count=2 WHERE game_id=?").run(id);
        db.sqlite.prepare("INSERT INTO game_waitlist(game_id,player_id,status,created_at) VALUES (?,'actor','waiting',?)").run(id, now + 1000);
        expect(await waitlistNotifications(db, 'actor')).toEqual([]);
        expect(db.sqlite.prepare("SELECT status FROM game_waitlist WHERE game_id=? AND player_id='other'").get(id).status).toBe('offered');
        expect(db.sqlite.prepare("SELECT status FROM game_waitlist WHERE game_id=? AND player_id='actor'").get(id).status).toBe('waiting');
        expect(db.calls.filter(c => c.method === 'run')).toHaveLength(4);
        // Releasing capacity advances the actor without refreshing unrelated games.
        db.sqlite.prepare("UPDATE game_participants SET guest_count=1 WHERE game_id=?").run(id);
        expect(await waitlistNotifications(db, 'actor')).toHaveLength(1);
        const own = db.sqlite.prepare("SELECT offer_expires_at FROM game_waitlist WHERE game_id=? AND player_id='actor'").get(id);
        expect(own.offer_expires_at).toBeGreaterThan(now);
        // A competing participant cannot take places reserved by either offer.
        expect(() => db.sqlite.prepare("INSERT INTO game_participants(game_id,player_id,joined_at) VALUES (?,'actor',?)").run(id, now)).not.toThrow();
        expect(() => db.sqlite.prepare("UPDATE game_participants SET guest_count=3 WHERE game_id=? AND player_id='host'").run(id)).toThrow();
    } finally { db.sqlite.close(); }
});

it.each(['expired', 'blocked', 'removed', 'rejected', 'cancelled', 'past', 'group-archived'])(
    'does not return an invalid offer: %s', async mode => {
    const db = new InvestigationDB();
    try {
        seed(db, 1, false);
        const id = gameID(0), now = Date.now();
        db.sqlite.prepare("INSERT INTO game_waitlist(game_id,player_id,status,created_at,offered_at,offer_expires_at) VALUES (?,'actor','offered',?,?,?)").run(id, now, now, mode === 'expired' ? now - 1 : now + 60000);
        if (mode === 'blocked') db.sqlite.prepare("INSERT INTO player_blocks(blocker_id,blocked_id,created_at) VALUES ('host','actor',?)").run(now);
        if (mode === 'removed') db.sqlite.exec("UPDATE group_memberships SET status='removed' WHERE player_id='actor'");
        if (mode === 'rejected') db.sqlite.prepare("INSERT INTO game_join_requests(game_id,player_id,status,created_at,updated_at) VALUES (?,'actor','rejected',?,?)").run(id, now, now);
        if (mode === 'cancelled') db.sqlite.prepare("UPDATE games SET status='cancelled' WHERE id=?").run(id);
        if (mode === 'past') db.sqlite.prepare('UPDATE games SET starts_at=?,ends_at=? WHERE id=?').run(now - 7200000, now - 3600000, id);
        if (mode === 'group-archived') db.sqlite.exec("UPDATE tennis_groups SET status='archived'");
        expect(await waitlistNotifications(db, 'actor')).toEqual([]);
    } finally { db.sqlite.close(); }
});

it('refreshes once before group participation availability and offer state', async () => {
    const db = new InvestigationDB();
    try {
        seed(db, 1, false);
        const id = gameID(0), now = Date.now(), token = 'synthetic-session-token-with-enough-entropy';
        db.sqlite.prepare("INSERT INTO auth_sessions(id,player_id,token_hash,csrf_token,created_at,expires_at) VALUES ('session','other',?,'csrf',?,?)").run(await hashToken(token), now, now + 86400000);
        const origin = 'http://127.0.0.1:8788';
        const response = await handleGames(new Request(origin + '/api/games/' + id + '/participation', {headers: {Cookie: 'oc_session=' + token}}), {COURTS_DB: db, AUTH_ORIGIN: origin, PLAY_TOGETHER_ENABLED: 'true'});
        expect(response.status).toBe(200);
        expect(await response.json()).toMatchObject({availablePlaces: 2, waitlist: {status: 'offered'}});
        expect(db.calls.filter(c => c.method === 'run' && /^(DELETE FROM|UPDATE) game_waitlist/.test(c.sql))).toHaveLength(4);
    } finally { db.sqlite.close(); }
});

it('counts moderation reservations without contacting either provider', async () => {
    const results = [];
    for (const mode of ['primary', 'fallback', 'unavailable']) {
        const db = new InvestigationDB();
        let primaryCalls = 0, fallbackCalls = 0;
        vi.stubGlobal('fetch', async () => {
            primaryCalls++;
            return mode === 'primary' ? Response.json({results: [{flagged: false}]}) : new Response('', {status: 503});
        });
        const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
        try {
            const operation = moderateUserContent(db, {
                OPENAI_API_KEY: 'synthetic-not-a-key',
                AI: {run: async () => {
                    fallbackCalls++;
                    if (mode === 'unavailable') throw new Error('Synthetic unavailable');
                    return {response: 'SAFE'};
                }}
            }, 'synthetic-actor', ['Meet at court two.']);
            if (mode === 'unavailable') await expect(operation).rejects.toMatchObject({status: 503});
            else await operation;
            expect(primaryCalls).toBe(1);
            expect(fallbackCalls).toBe(mode === 'primary' ? 0 : 1);
            expect(db.calls.filter(c => c.method === 'run')).toHaveLength(mode === 'primary' ? 4 : 7);
            results.push({mode, primaryCalls, fallbackCalls, reservations: db.calls.length});
        } finally { db.sqlite.close(); warning.mockRestore(); vi.unstubAllGlobals(); }
    }
    writeFileSync('/private/tmp/opencourts-moderation-investigation.json', JSON.stringify(results, null, 2));
});

it('projects 100 My Games map entries in two pages and four SQL statements', async () => {
    const db = new InvestigationDB();
    try {
        seed(db, 100);
        const baseline = await (await myGames(new Request('http://localhost/api/games/mine?view=upcoming'), db, 'host')).json();
        expect(baseline.mapGames).toBeUndefined();
        db.calls = [];
        const first = await (await myGames(new Request('http://localhost/api/games/mine?view=upcoming&include=map'), db, 'host')).json();
        expect(first.games).toEqual(baseline.games);
        expect(first.nextCursor).toBe(baseline.nextCursor);
        const second = await (await myGames(new Request('http://localhost/api/games/mine?view=upcoming&include=map&cursor=' + encodeURIComponent(first.nextCursor)), db, 'host')).json();
        expect(first.mapGames).toHaveLength(50);
        expect(second.mapGames).toHaveLength(50);
        expect(second.nextCursor).toBeNull();
        expect(db.calls).toHaveLength(4);
        expect(new Set([...first.mapGames, ...second.mapGames].map(g => g.id)).size).toBe(100);
        expect(first.mapGames.map(g => g.id)).toEqual(first.games.map(g => g.id));
        expect(first.mapGames[0]).toMatchObject({court: {lat: 38, lon: -77}, playerCount: 4, organizer: {displayName: 'host'}});
        expect(first.mapGames[0].notes).toBeUndefined();
        expect(first.mapGames[0].organizer.id).toBeUndefined();
    } finally { db.sqlite.close(); }
});

it('projects waitlisted games without changing queue status or the legacy response', async () => {
    const db = new InvestigationDB();
    try {
        seed(db, 1);
        const baseline = await (await myWaitlistedGames(db, 'other')).json();
        const projected = await (await myWaitlistedGames(db, 'other', true)).json();
        expect(projected.games).toEqual(baseline.games);
        expect(projected.mapGames.map(g => g.id)).toEqual(baseline.games.map(g => g.id));
        expect(projected.games[0].waitlistStatus).toBe('waiting');
    } finally { db.sqlite.close(); }
});

it.each(['membership', 'inactive-host', 'rejected', 'unlisted', 'inactive-actor'])(
    'fails closed if map detail authorization changes: %s', async mode => {
    const db = new InvestigationDB();
    try {
        seed(db, 1);
        const id = gameID(0);
        if (mode === 'membership') db.sqlite.exec("UPDATE group_memberships SET status='removed' WHERE player_id='actor'");
        if (mode === 'inactive-host') db.sqlite.exec("UPDATE players SET status='disabled' WHERE id='host'");
        if (mode === 'inactive-actor') db.sqlite.exec("UPDATE players SET status='disabled' WHERE id='actor'");
        if (mode === 'unlisted') db.sqlite.prepare("UPDATE games SET visibility='unlisted',group_id=NULL WHERE id=?").run(id);
        if (mode === 'rejected') db.sqlite.prepare("INSERT INTO game_join_requests(game_id,player_id,status,created_at,updated_at) VALUES (?,'actor','rejected',?,?)").run(id, Date.now(), Date.now());
        await expect(scheduleMapGames(db, 'actor', [{id}])).rejects.toMatchObject({status: 404});
    } finally { db.sqlite.close(); }
});

it('keeps exact newest-100 badge semantics with smaller D1/result payloads', async () => {
    const db = new InvestigationDB();
    try {
        seed(db, 1);
        const id = gameID(0), now = Date.now();
        // Interleaved categories and equal timestamps exercise the shared tie ordering.
        for (let i = 0; i < 110; i++) {
            db.sqlite.prepare("INSERT INTO game_notifications(id,game_id,recipient_id,actor_id,kind,reason,places_released,created_at,read_at) VALUES (?,?,'actor','other','approved',?,0,?,?)")
                .run('notice-' + i, id, 'Synthetic display text '.repeat(10), now + Math.floor(i / 2), i % 3 === 0 ? now : null);
            db.sqlite.prepare("INSERT INTO group_notifications(id,group_id,recipient_id,actor_id,kind,created_at,read_at) VALUES (?,'group','actor','other','group_active',?,?)")
                .run('group-' + i, now + Math.floor(i / 2), i % 4 === 0 ? now : null);
        }
        // Archived unread invitation remains in the top 100 but must not count.
        db.sqlite.prepare("UPDATE games SET status='cancelled' WHERE id=?").run(id);
        db.sqlite.prepare("INSERT INTO player_game_invitations(id,game_id,sender_id,recipient_id,created_at) VALUES ('archived',?,'host','actor',?)").run(id, now + 100);
        const full = await notificationInbox(db, 'actor');
        db.calls = [];
        const compact = await notificationInbox(db, 'actor', true);
        const projectionCalls = db.calls.length;
        expect(compact.map(n => [n.id, n.createdAt, n.readAt, n.archived])).toEqual(full.map(n => [n.id, n.createdAt, n.readAt, n.archived]));
        expect(compact).toHaveLength(100);
        expect(await notificationBadgeCount(db, 'actor')).toBe(full.filter(n => n.readAt == null && n.archived !== true).length);
        const fullBytes = Buffer.byteLength(JSON.stringify(full)), compactBytes = Buffer.byteLength(JSON.stringify(compact));
        expect(compactBytes).toBeLessThan(fullBytes / 2);
        expect(compact.every(n => !('gameTitle' in n) && !('displayName' in n) && !('reason' in n))).toBe(true);
        writeFileSync('/private/tmp/opencourts-badge-investigation.json', JSON.stringify({fullBytes, compactBytes, projectionCalls, visible: compact.length}, null, 2));
        db.sqlite.exec("UPDATE group_memberships SET status='removed' WHERE player_id='actor'");
        expect(await notificationBadgeCount(db, 'actor')).toBe((await notificationInbox(db, 'actor')).filter(n => n.readAt == null && n.archived !== true).length);
    } finally { db.sqlite.close(); }
});

it.each(['primary', 'fallback', 'unsafe', 'unavailable'])(
    'shares only concurrent identical moderation, preserving independent actor quotas: %s', async mode => {
    const db = new InvestigationDB();
    let release!: () => void;
    const gate = new Promise<void>(resolve => { release = resolve; });
    let primary = 0, fallback = 0;
    vi.stubGlobal('fetch', async () => {
        primary++;
        await gate;
        return mode === 'primary' || mode === 'unsafe'
            ? Response.json({results: [{flagged: mode === 'unsafe'}]}) : new Response('', {status: 503});
    });
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const env = {OPENAI_API_KEY: 'synthetic', AI: {run: async () => {
        fallback++;
        if (mode === 'unavailable') throw new Error('Synthetic failure');
        return {response: 'SAFE'};
    }}};
    try {
        const operations = [1, 2].map(() => moderateUserContent(db, env, 'actor', ['Same exact text.']));
        const completed = Promise.allSettled(operations);
        await vi.waitFor(() => expect(primary).toBe(1));
        await new Promise(resolve => setTimeout(resolve, 10));
        expect(primary).toBe(1);
        release();
        const results = await completed;
        expect(results.every(r => r.status === (['unsafe', 'unavailable'].includes(mode) ? 'rejected' : 'fulfilled'))).toBe(true);
        expect(fallback).toBe(['fallback', 'unavailable'].includes(mode) ? 1 : 0);
        const actorUsage = db.sqlite.prepare("SELECT requests FROM content_moderation_usage WHERE scope='actor:actor:minute'").get();
        expect(actorUsage.requests).toBe(2);
        expect(db.calls.filter(c => c.method === 'run')).toHaveLength(fallback ? 9 : 6);
        // No completed verdict cache: a later attempt must classify again.
        await moderateUserContent(db, env, 'actor', ['Same exact text.']).catch(() => {});
        expect(primary).toBe(2);
    } finally { release(); db.sqlite.close(); warning.mockRestore(); vi.unstubAllGlobals(); }
});

it('does not share moderation across actors, content or environment objects', async () => {
    const db = new InvestigationDB();
    let release!: () => void;
    const gate = new Promise<void>(resolve => { release = resolve; });
    let calls = 0;
    vi.stubGlobal('fetch', async () => { calls++; await gate; return Response.json({results: [{flagged: false}]}); });
    try {
        const env = {OPENAI_API_KEY: 'synthetic'};
        const result = Promise.all([
            moderateUserContent(db, env, 'actor', ['Text one']),
            moderateUserContent(db, env, 'other', ['Text one']),
            moderateUserContent(db, env, 'actor', ['Text two']),
            moderateUserContent(db, {...env}, 'actor', ['Text one'])
        ]);
        await vi.waitFor(() => expect(calls).toBe(4));
        release(); await result;
    } finally { release(); db.sqlite.close(); vi.unstubAllGlobals(); }
});

it('emits only opt-in bounded moderation timing fields without text, actor or key', async () => {
    const db = new InvestigationDB();
    vi.stubGlobal('fetch', async () => Response.json({results: [{flagged: false}]}));
    const log = vi.spyOn(console, 'info').mockImplementation(() => {});
    try {
        await moderateUserContent(db, {OPENAI_API_KEY: 'private-key'}, 'private-actor', ['Private submitted text']);
        expect(log).not.toHaveBeenCalled();
        await moderateUserContent(db, {OPENAI_API_KEY: 'private-key', CONTENT_MODERATION_TIMING_ENABLED: 'true'}, 'private-actor', ['Private submitted text']);
        expect(log).toHaveBeenCalledWith('Content moderation timing', {provider: 'openai', outcome: 'safe', durationMs: expect.any(Number)});
        expect(JSON.stringify(log.mock.calls)).not.toMatch(/private-key|private-actor|Private submitted/);
    } finally { db.sqlite.close(); log.mockRestore(); vi.unstubAllGlobals(); }
});

it.each(['all', 'upcoming', 'requests', 'past', 'cancelled'])(
    'keeps schedule scope and cursor identical with a map projection: %s', async view => {
    const db = new InvestigationDB();
    try {
        seed(db, 3);
        db.sqlite.prepare("UPDATE games SET status='cancelled' WHERE id=?").run(gameID(1));
        db.sqlite.prepare('UPDATE games SET starts_at=?,ends_at=? WHERE id=?').run(Date.now() - 7200000, Date.now() - 3600000, gameID(2));
        const url = 'http://localhost/api/games/mine?view=' + view;
        const full = await (await myGames(new Request(url), db, 'host')).json();
        const map = await (await myGames(new Request(url + '&include=map'), db, 'host')).json();
        expect(map.games).toEqual(full.games);
        expect(map.nextCursor).toBe(full.nextCursor);
        expect(map.mapGames.map(g => g.id)).toEqual(full.games.map(g => g.id));
        await expect(myGames(new Request(url + '&include=map&cursor=invalid'), db, 'host')).rejects.toMatchObject({status: 400});
    } finally { db.sqlite.close(); }
});

it('keeps public, own unlisted and reinvited map details equivalent to authorized detail DTOs', async () => {
    const db = new InvestigationDB();
    try {
        seed(db, 2);
        db.sqlite.prepare("UPDATE games SET visibility='public',group_id=NULL WHERE id=?").run(gameID(0));
        db.sqlite.prepare("UPDATE games SET visibility='unlisted',group_id=NULL WHERE id=?").run(gameID(1));
        const token = 'synthetic-host-session-with-enough-entropy', now = Date.now();
        db.sqlite.prepare("INSERT INTO auth_sessions(id,player_id,token_hash,csrf_token,created_at,expires_at) VALUES ('host-session','host',?,'csrf',?,?)").run(await hashToken(token), now, now + 86400000);
        const map = await scheduleMapGames(db, 'host', [{id: gameID(0)}, {id: gameID(1)}]);
        for (const projected of map) {
            const detail = await (await handleGames(new Request('http://127.0.0.1:8788/api/games/' + projected.id, {headers: {Cookie: 'oc_session=' + token}}), {COURTS_DB: db, AUTH_ORIGIN: 'http://127.0.0.1:8788', PLAY_TOGETHER_ENABLED: 'true'})).json();
            const {notes, isHost, ...dto} = detail.game;
            expect(projected).toEqual(dto);
        }
        db.sqlite.prepare("UPDATE games SET visibility='public' WHERE id=?").run(gameID(1));
        db.sqlite.prepare("INSERT INTO game_join_requests(game_id,player_id,status,created_at,updated_at) VALUES (?,'actor','rejected',?,?)").run(gameID(1), now, now);
        await expect(scheduleMapGames(db, 'actor', [{id: gameID(1)}])).rejects.toMatchObject({status: 404});
        db.sqlite.prepare("INSERT INTO player_game_invitations(id,game_id,sender_id,recipient_id,created_at) VALUES ('reinvite',?,'host','actor',?)").run(gameID(1), now + 1000);
        expect(await scheduleMapGames(db, 'actor', [{id: gameID(1)}])).toHaveLength(1);
    } finally { db.sqlite.close(); }
});

it('does not inherit an in-flight verdict after credential or AI binding rotation', async () => {
    const db = new InvestigationDB();
    let release!: () => void;
    const gate = new Promise<void>(resolve => { release = resolve; });
    let calls = 0;
    vi.stubGlobal('fetch', async () => { calls++; await gate; return Response.json({results: [{flagged: false}]}); });
    try {
        const env = {OPENAI_API_KEY: 'first', AI: {run: async () => ({response: 'SAFE'})}};
        const first = moderateUserContent(db, env, 'actor', ['Exact text']);
        await vi.waitFor(() => expect(calls).toBe(1));
        env.OPENAI_API_KEY = 'second';
        const second = moderateUserContent(db, env, 'actor', ['Exact text']);
        await vi.waitFor(() => expect(calls).toBe(2));
        env.AI = {run: async () => ({response: 'SAFE'})};
        const third = moderateUserContent(db, env, 'actor', ['Exact text']);
        await vi.waitFor(() => expect(calls).toBe(3));
        release(); await Promise.all([first, second, third]);
    } finally { release(); db.sqlite.close(); vi.unstubAllGlobals(); }
});

it('does not let shared classification bypass the actor rate limit', async () => {
    const db = new InvestigationDB();
    const now = Date.now(), start = Math.floor(now / 60000) * 60000;
    db.sqlite.prepare("INSERT INTO content_moderation_usage(scope,window_start,requests,units) VALUES ('actor:actor:minute',?,19,19)").run(start);
    let calls = 0;
    vi.stubGlobal('fetch', async () => { calls++; return Response.json({results: [{flagged: false}]}); });
    try {
        const env = {OPENAI_API_KEY: 'synthetic'};
        const results = await Promise.allSettled([1, 2].map(() => moderateUserContent(db, env, 'actor', ['Exact text'], now)));
        expect(results.filter(r => r.status === 'fulfilled')).toHaveLength(1);
        const rejected = results.find(r => r.status === 'rejected') as PromiseRejectedResult;
        expect(rejected.reason).toMatchObject({status: 429});
        expect(calls).toBe(1);
    } finally { db.sqlite.close(); vi.unstubAllGlobals(); }
});
