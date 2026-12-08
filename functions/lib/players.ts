import {sportCode,supportsBothSports,requireSportCapability} from './sport';
import {cursorContext,encodeSportCursor,decodeSportCursor} from './sport-cursor';
import {discussionReportQueue} from './group-discussions';
import {chatReportQueue} from './chat-moderation';
import {moderation as moderate} from './moderation';
import {invitableGames,invitePlayer,gameInvitees} from './player-game-invitations';
import {playerSearchLocation} from './player-search-location';
import {AuthError,assertEnvironment,session,requireSession,checkOrigin,checkCsrf,json,readJson,type AuthEnv} from './auth';
import {canViewUnlisted} from './game-sharing';
import {groupGameAccess} from './group-game-access';
type Env=AuthEnv&{MODERATOR_PLAYER_IDS?:string};
const plain=(v:unknown,max:number)=>typeof v==='string'&&v.length<=max&&!/[\u0000-\u001f\u007f]/.test(v);
function activityStatus(lastActiveAt:unknown,now=Date.now()):string|null{
 if(typeof lastActiveAt!=='number')return 'unknown';
 const age=Math.max(0,now-lastActiveAt);
 if(age<=60*60_000)return 'recent';
 if(age<=24*60*60_000)return 'today';
 if(age<=48*60*60_000)return 'yesterday';
 if(age<=7*24*60*60_000)return 'week';
 return 'older';
}
export async function handlePlayers(request:Request,env:Env){try{
 const {db,origin}=assertEnvironment(request,env),actor=requireSession(await session(request,db,origin,env)),url=new URL(request.url),path=url.pathname.replace(/^\/api\/players\/?/,'').replace(/\/$/,'');const moderator=(env.MODERATOR_PLAYER_IDS??'').split(',').map(x=>x.trim()).includes(actor.id);
 if(path.startsWith('moderation/'))return await moderate(request,db,origin,actor,path.slice('moderation/'.length),(env.MODERATOR_PLAYER_IDS??'').split(',').map(s=>s.trim()));
 if(request.method==='GET'){
 if(path===''){
  const sport=sportCode(url.searchParams.get('sport')??undefined),context=cursorContext(url.searchParams,'players');
  const q=url.searchParams.get('q')??'',name=url.searchParams.get('name')??'',skill=url.searchParams.get('skill')??'any',rawAfter=url.searchParams.get('after')??'';
  let after='';if(rawAfter){try{after=String(decodeSportCursor(rawAfter,sport,context)??'');}catch(e){if(sport==='tennis'&&!rawAfter.startsWith('eyJ2Ijo'))after=rawAfter;else throw e;}}
  if(!plain(q,100)||!plain(name,60)||!plain(after,100)||!['any','unspecified','beginner','intermediate','advanced'].includes(skill))throw new AuthError(400,'Invalid player search.');
  const location=await playerSearchLocation(q,origin);
  let rows:Record<string,unknown>[];
  let next:string|null=null;
  if(location.latitude!==null&&location.longitude!==null){
   const lat=location.latitude,lon=location.longitude,longitudeScale=Math.cos(lat*Math.PI/180),radiusKey=(25/69.0)**2;
   const cursor=after?after.split('|'):[];
   if(after&&(cursor.length!==2||!/^\d+(?:\.\d+)?$/.test(cursor[0])||!plain(cursor[1],64)))throw new AuthError(400,'Invalid player search.');
   const cursorKey=after?Number(cursor[0]):-1,cursorId=after?cursor[1]:'';
   const sql=`WITH located AS (
    SELECT p.id,p.display_name AS displayName,p.general_location AS generalLocation,${sport==='tennis'?'p.skill_level':"COALESCE((SELECT skill_level FROM player_sport_preferences ps WHERE ps.player_id=p.id AND ps.sport='pickleball'),'unspecified')"} AS skillLevel,p.bio,p.last_active_at AS lastActiveAt,p.discoverable AS tennisDiscoverable,EXISTS(SELECT 1 FROM player_sport_preferences ps WHERE ps.player_id=p.id AND ps.sport='pickleball' AND ps.discoverable=1) AS pickleballDiscoverable,
     ((p.general_location_lat-?)*(p.general_location_lat-?)+((p.general_location_lon-?)*?)*((p.general_location_lon-?)*?)) AS locationSort
    FROM players p WHERE p.status='active' AND ${sport==='tennis'?'p.discoverable=1':"EXISTS(SELECT 1 FROM player_sport_preferences ps WHERE ps.player_id=p.id AND ps.sport='pickleball' AND ps.discoverable=1)"} AND p.id!=?
     AND p.general_location_lat IS NOT NULL AND p.general_location_lon IS NOT NULL
     AND instr(lower(p.display_name),lower(?))>0 AND (?='any' OR ${sport==='tennis'?'p.skill_level':"COALESCE((SELECT skill_level FROM player_sport_preferences ps WHERE ps.player_id=p.id AND ps.sport='pickleball'),'unspecified')"}=?)
     AND NOT EXISTS(SELECT 1 FROM player_blocks b WHERE (b.blocker_id=? AND b.blocked_id=p.id) OR (b.blocker_id=p.id AND b.blocked_id=?))
   ) SELECT * FROM located WHERE locationSort<=? AND (?='' OR locationSort>? OR (locationSort=? AND id>?)) ORDER BY locationSort,id LIMIT 26`;
   rows=(await db.prepare(sql).bind(lat,lat,lon,longitudeScale,lon,longitudeScale,actor.id,name,skill,skill,actor.id,actor.id,radiusKey,after,cursorKey,cursorKey,cursorId).all<Record<string,unknown>>()).results;
   if(rows.length>25){const row=rows[24];next=`${Number(row.locationSort).toFixed(12)}|${String(row.id)}`;}
  }else{
   const matchTerms=Array.from(new Set([...(q?[q]:[]),...location.terms]));
   const locationMatch=matchTerms.length?`(${matchTerms.map(()=>"instr(lower(p.general_location),lower(?))>0").join(' OR ')})`:'1=1';
   const nameMatch=name?"instr(lower(p.display_name),lower(?))>0":'1=1';
   const rowsResult=await db.prepare(`SELECT p.id,p.display_name AS displayName,p.general_location AS generalLocation,${sport==='tennis'?'p.skill_level':"COALESCE((SELECT skill_level FROM player_sport_preferences ps WHERE ps.player_id=p.id AND ps.sport='pickleball'),'unspecified')"} AS skillLevel,p.bio,p.last_active_at AS lastActiveAt,p.discoverable AS tennisDiscoverable,EXISTS(SELECT 1 FROM player_sport_preferences ps WHERE ps.player_id=p.id AND ps.sport='pickleball' AND ps.discoverable=1) AS pickleballDiscoverable FROM players p WHERE p.status='active' AND ${sport==='tennis'?'p.discoverable=1':"EXISTS(SELECT 1 FROM player_sport_preferences ps WHERE ps.player_id=p.id AND ps.sport='pickleball' AND ps.discoverable=1)"} AND p.id!=? AND p.id>? AND ${locationMatch} AND ${nameMatch} AND (?='any' OR ${sport==='tennis'?'p.skill_level':"COALESCE((SELECT skill_level FROM player_sport_preferences ps WHERE ps.player_id=p.id AND ps.sport='pickleball'),'unspecified')"}=?) AND NOT EXISTS(SELECT 1 FROM player_blocks b WHERE (b.blocker_id=? AND b.blocked_id=p.id) OR (b.blocker_id=p.id AND b.blocked_id=?)) ORDER BY p.id LIMIT 26`).bind(actor.id,after,...matchTerms,...(name?[name]:[]),skill,skill,actor.id,actor.id).all<Record<string,unknown>>();
   rows=rowsResult.results;
   if(rows.length>25)next=String(rows[24].id);
  }
  const players=rows.slice(0,25).map(({lastActiveAt,locationSort,tennisDiscoverable,pickleballDiscoverable,...player})=>({...player,sports:[...(Number(tennisDiscoverable)===1?['tennis']:[]),...(Number(pickleballDiscoverable)===1?['pickleball']:[])],activityStatus:activityStatus(lastActiveAt)}));
  return json({viewerId:actor.id,players,next:next?encodeSportCursor(next,sport,context):null,resolvedLocation:location.resolvedLocation});
 }
 if(path==='game-invitees'){const id=url.searchParams.get('gameId')??'',q=url.searchParams.get('q')??'';if(!/^[0-9a-f-]{36}$/i.test(id)||!plain(q,100))throw new AuthError(400,'Invalid invitation search.');const target=await db.prepare('SELECT sport FROM games WHERE id=? AND organizer_id=?').bind(id,actor.id).first<{sport:'tennis'|'pickleball'}>();if(target)requireSportCapability(request,target.sport);const location=await playerSearchLocation(q,origin);return json({...await gameInvitees(db,actor.id,id,q,location.terms,location),resolvedLocation:location.resolvedLocation});}
 if(path==='invitable-games'){const playerId=url.searchParams.get('playerId')??'';if(!plain(playerId,64)||!playerId)throw new AuthError(400,'Choose a player.');return json({games:await invitableGames(db,actor.id,playerId,supportsBothSports(request))});}
 if(path==='blocks')return json({players:(await db.prepare('SELECT p.id,p.display_name AS displayName FROM player_blocks b JOIN players p ON p.id=b.blocked_id WHERE b.blocker_id=? ORDER BY b.created_at DESC LIMIT 200').bind(actor.id).all()).results,moderator});
 if(path==='reports'){if(!moderator)throw new AuthError(403,'Moderator access required.');const rows=(await db.prepare("SELECT r.id,r.reporter_id AS reporterId,r.subject_type AS subjectType,r.subject_id AS subjectId,r.category,r.details,r.status,r.created_at AS createdAt,COALESCE(p.display_name,g.name,t.title,'Unavailable content') AS subjectName,p.status AS playerStatus FROM safety_reports r LEFT JOIN players p ON r.subject_type='player' AND p.id=r.subject_id LEFT JOIN tennis_groups g ON r.subject_type='group' AND g.id=r.subject_id LEFT JOIN games t ON r.subject_type='game' AND t.id=r.subject_id AND t.visibility='public' WHERE r.status='open' ORDER BY r.created_at LIMIT 100").all<Record<string,unknown>>()).results;return json({reports:[...rows,...await chatReportQueue(db),...await discussionReportQueue(db)].sort((a,b)=>Number(a.createdAt)-Number(b.createdAt)).slice(0,100)});}
 throw new AuthError(404,'Not found.');}
 if(request.method!=='POST')throw new AuthError(405,'Method not allowed.');checkOrigin(request,origin);checkCsrf(request,actor);const body=await readJson(request,4096),now=Date.now();
 if(path==='invite-game'){if(!plain(body.playerId,64)||!body.playerId||typeof body.gameId!=='string'||!/^[0-9a-f-]{36}$/i.test(body.gameId))throw new AuthError(400,'Choose a player and a game.');const target=await db.prepare('SELECT sport FROM games WHERE id=? AND organizer_id=?').bind(body.gameId,actor.id).first<{sport:'tennis'|'pickleball'}>();if(target)requireSportCapability(request,target.sport);await invitePlayer(db,actor.id,body.playerId as string,body.gameId);return json({ok:true});}
 if(path==='block'||path==='unblock'){if(typeof body.playerId!=='string'||body.playerId===actor.id)throw new AuthError(400,'Choose another player.');if(path==='unblock')await db.prepare('DELETE FROM player_blocks WHERE blocker_id=? AND blocked_id=?').bind(actor.id,body.playerId).run();else{const target=await db.prepare("SELECT 1 FROM players p WHERE id=? AND status='active' AND (discoverable=1 OR EXISTS(SELECT 1 FROM game_participants gp JOIN game_participants mine ON mine.game_id=gp.game_id WHERE gp.player_id=p.id AND mine.player_id=?) OR EXISTS(SELECT 1 FROM group_memberships m JOIN group_memberships mine ON mine.group_id=m.group_id WHERE m.player_id=p.id AND m.status='active' AND mine.player_id=? AND mine.status='active'))").bind(body.playerId,actor.id,actor.id).first();if(!target)throw new AuthError(404,'Player unavailable.');await db.prepare('INSERT INTO player_blocks VALUES (?,?,?) ON CONFLICT DO NOTHING').bind(actor.id,body.playerId,now).run();}return json({ok:true});}
 if(path==='report'){
 if(!['player','game','group'].includes(String(body.subjectType))||!plain(body.subjectId,64)||!['harassment','spam','unsafe','privacy','other'].includes(String(body.category))||typeof body.details!=='string'||body.details.length>1000||!body.details.trim()||/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(body.details))throw new AuthError(400,'Choose a report category and explain what happened in up to 1000 characters.');
 let allowed=false;if(body.subjectType==='player')allowed=!!await db.prepare("SELECT 1 FROM players p WHERE id=? AND id!=? AND status='active' AND (discoverable=1 OR EXISTS(SELECT 1 FROM player_blocks WHERE blocker_id=? AND blocked_id=p.id) OR EXISTS(SELECT 1 FROM group_memberships m JOIN group_memberships mine ON m.group_id=mine.group_id WHERE m.player_id=p.id AND m.status='active' AND mine.player_id=? AND mine.status='active') OR EXISTS(SELECT 1 FROM game_participants gp JOIN game_participants mine ON mine.game_id=gp.game_id WHERE gp.player_id=p.id AND mine.player_id=?))").bind(body.subjectId,actor.id,actor.id,actor.id,actor.id).first();
 if(body.subjectType==='group')allowed=!!await db.prepare("SELECT 1 FROM tennis_groups WHERE id=? AND status='active'").bind(body.subjectId).first();
 if(body.subjectType==='game'){const g=await db.prepare('SELECT visibility,group_id FROM games WHERE id=?').bind(body.subjectId).first<{visibility:string;group_id:string}>();allowed=!!g&&(g.visibility==='public'||(g.visibility==='unlisted'&&await canViewUnlisted(db,String(body.subjectId),actor.id))||(g.visibility==='group'&&(await groupGameAccess(db,g.group_id,actor.id)).canView));}
 if(!allowed)throw new AuthError(404,'Content unavailable.');const result=await db.prepare("INSERT INTO safety_reports(id,reporter_id,subject_type,subject_id,category,details,created_at) SELECT ?,?,?,?,?,?,? WHERE (SELECT COUNT(*) FROM safety_reports WHERE reporter_id=? AND created_at>?)<5 AND NOT EXISTS(SELECT 1 FROM safety_reports WHERE reporter_id=? AND subject_type=? AND subject_id=? AND status='open')").bind(crypto.randomUUID(),actor.id,body.subjectType,body.subjectId,body.category,(body.details as string).trim(),now,actor.id,now-3600000,actor.id,body.subjectType,body.subjectId).run();if(!result.meta.changes)throw new AuthError(429,'A report is already open, or the hourly report limit was reached.');return json({ok:true},201);
 }
 if(path==='review-report'){if(!moderator)throw new AuthError(403,'Moderator access required.');if(!['reviewed','resolved'].includes(String(body.status))||typeof body.id!=='string')throw new AuthError(400,'Choose a report status.');await db.prepare('UPDATE safety_reports SET status=?,reviewed_at=? WHERE id=?').bind(body.status,now,body.id).run();return json({ok:true});}
 throw new AuthError(404,'Not found.');
 }catch(e){return json({error:e instanceof AuthError?e.message:'Player service unavailable.'},e instanceof AuthError?e.status:503);}}
