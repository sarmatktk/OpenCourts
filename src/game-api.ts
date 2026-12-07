import {sportRequest, rememberSport, type Sport} from './sport';
export interface Game {
  sport?:Sport;
  schedule?:{version:number;seriesVersion:number;originalOrdinal:number;originalWeek:number;originalWeekday:number;originalLocalDate:string;coveredWeeks:number;coverageEndLocalDate:string;exception:boolean};isHost?:boolean;visibility?:string;groupId?:string|null;groupVisibility?:'public'|'private'|null;id:string;title:string;court:{id:string;name:string;lat:number;lon:number;access:'public'|'unknown'};
  startsAt:string;endsAt:string;timeZone:string;format:'singles'|'doubles';capacity:number;courtCount?:number;seriesId?:string|null;seriesWeek?:number|null;seriesWeeks?:number|null;
  joinPolicy?:'instant'|'approval';skillPreference:string;status:'scheduled'|'cancelled';organizer:{displayName:string};organizerPlaying?:boolean;playerCount:number;notes?:string;distanceMiles?:number;
}
export interface GameCourt {id:string;name:string;lat:number;lon:number;access:'public'|'unknown';distanceMiles:number;selectionToken:string}
export interface GameAccount {player:{id:string;displayName:string}|null;csrfToken:string|null}
export class GameApiError extends Error { constructor(public status:number,message:string,public code?:string,public limit?:number,public horizonLocal?:string){super(message);this.name='GameApiError';} }
let pendingMutations=0;
export function hasInboxMutation(){return pendingMutations>0;}
export function apiMutation(phase:'start'|'end',auth=false){
 pendingMutations+=phase==='start'?1:-1;
 window.dispatchEvent(new CustomEvent('opencourts-api-mutation',{detail:{phase,auth}}));
}
let accountRead:Promise<GameAccount>|undefined;
let accountRevision=0;
export function invalidateAccountRead(){++accountRevision;accountRead=undefined;}
export async function readGameAccount(signal?:AbortSignal):Promise<GameAccount>{
 if(signal?.aborted)throw new DOMException('Aborted','AbortError');
 const revision=accountRevision;
 if(!accountRead){
  const request=gameApi<GameAccount>('auth/me');accountRead=request;
  void request.finally(()=>{if(accountRead===request)accountRead=undefined;}).catch(()=>{});
 }
 const account=await accountRead;
 if(signal?.aborted||revision!==accountRevision)throw new DOMException('Aborted','AbortError');
 return account;
}
export async function gameApi<T>(path:string,options:RequestInit={}):Promise<T>{
 ({path,options}=sportRequest(path,options));
 const mutation=(options.method??'GET').toUpperCase()!=='GET'&&(path.startsWith('auth/')||path==='games/notifications/read'||/^games\/[^/]+\/chat\/read$/.test(path)||/^(games|groups)\/[^/]+\/(approve|reject|join)$/.test(path));
 if(mutation){invalidateAccountRead();apiMutation('start',path.startsWith('auth/'));}
 try{
  const response=await fetch(`/api/${path}`,{...options,credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json','X-OpenCourts-Sports':'tennis,pickleball',...options.headers}});
  const data=await response.json().catch(()=>({}));
  if(!response.ok)throw new GameApiError(response.status,data.error??'Games are unavailable right now. Please try again.',data.code,data.limit,data.horizonLocal);
  // Resolve direct targets from the server, never from the link or selector.
  const target = data.game ?? data.group ?? data.series;
  if (/^(games|groups)\/[^/?]+$/.test(path) && (target?.sport === 'tennis' || target?.sport === 'pickleball')) rememberSport(target.sport);
  return data;
 }finally{if(mutation){invalidateAccountRead();apiMutation('end',path.startsWith('auth/'));}}
}
export function gameDate(game:Game){return new Intl.DateTimeFormat('en-US',{timeZone:game.timeZone,weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZoneName:'short'}).format(new Date(game.startsAt));}
