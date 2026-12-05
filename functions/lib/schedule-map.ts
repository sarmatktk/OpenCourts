import {AuthError,type AuthDatabase} from './auth';
import {gameProjection,gameDto,type GameRow} from './game-projection';
import {groupEventViewSql} from './group-game-access';
import {unlistedAccessSql} from './game-sharing';

/** One bounded projection per page; reauthorize every returned game, without N detail calls. */
export async function scheduleMapGames(db:AuthDatabase,actor:string,rows:Record<string,unknown>[]){
 const ids=[...new Set(rows.map(row=>String(row.id)))];
 if(!ids.length)return [];
 if(ids.length>99)throw new AuthError(400,'Too many map games.');
 const projection=await gameProjection(db);
 const found=(await db.prepare(`WITH viewer(id) AS (SELECT ?) SELECT ${projection}
 FROM games g JOIN players p ON p.id=g.organizer_id
 WHERE g.id IN (${ids.map(()=>'?').join(',')}) AND p.status='active' AND g.removed_from_schedule_at IS NULL
 AND EXISTS(SELECT 1 FROM players actor WHERE actor.id=(SELECT id FROM viewer) AND actor.status='active')
 AND (g.visibility='public' OR (g.visibility='unlisted' AND ${unlistedAccessSql('g','(SELECT id FROM viewer)')}) OR (g.visibility='group' AND ${groupEventViewSql('g','(SELECT id FROM viewer)')}))
 AND NOT EXISTS(SELECT 1 FROM game_join_requests d WHERE d.game_id=g.id AND d.player_id=(SELECT id FROM viewer) AND d.status='rejected' AND NOT EXISTS(SELECT 1 FROM player_game_invitations i WHERE i.game_id=d.game_id AND i.recipient_id=d.player_id AND i.sender_id=g.organizer_id AND i.created_at>d.updated_at))`).bind(actor,...ids).all<GameRow>()).results;
 const byID=new Map(found.map(row=>[row.id,row]));
 // A revoked/missing detail fails the whole load just as the legacy detail path does.
 if(byID.size!==ids.length)throw new AuthError(404,'A game is no longer available.');
 return ids.map(id=>{
  const row=byID.get(id);
  if(!row)throw new AuthError(404,'A game is no longer available.');
  return gameDto(row);
 });
}
