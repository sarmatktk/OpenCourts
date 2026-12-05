import {useEffect,useSyncExternalStore} from 'react';
import {gameApi,readGameAccount,invalidateAccountRead,hasInboxMutation,type GameAccount} from './game-api';

export type InboxNote={postId?:string;oldStart?:number;newStart?:number;timeZone?:string;id:string;gameId?:string;gameTitle?:string;groupId?:string;groupName?:string;expiresAt?:number|null;displayName?:string|null;kind:string;reason?:string;placesReleased?:number;guestCount?:number;createdAt:number;readAt:number|null;actionPlayerId?:string|null;requestStatus?:string|null;invitationStatus?:string;archived?:boolean};
type Snapshot={account:GameAccount|null;notes:InboxNote[];loaded:boolean;error:string};
const empty:Snapshot={account:null,notes:[],loaded:false,error:''};
let snapshot=empty,revision=0;
let pending:{controller:AbortController;promise:Promise<void>}|undefined;
const listeners=new Set<()=>void>();
function publish(next:Snapshot){snapshot=next;listeners.forEach(listener=>listener());}
function invalidate(clear=false){++revision;pending?.controller.abort();pending=undefined;if(clear)publish(empty);}

// Only overlapping work is reused. There is no persisted or completed-response cache.
export function refreshInbox():Promise<void>{
 if(document.hidden||hasInboxMutation()||!listeners.size)return Promise.resolve();
 if(pending)return pending.promise;
 const controller=new AbortController(),ticket=revision;
 const current=()=>ticket===revision&&!controller.signal.aborted;
 const promise=(async()=>{
  try{
   const account=await readGameAccount(controller.signal);
   if(!current())return;
   if(account.player?.id!==snapshot.account?.player?.id)publish({...empty,account});
   if(!account.player){publish({account,notes:[],loaded:true,error:'Sign in to view notifications.'});return;}
   const result=await gameApi<{notifications:InboxNote[]}>('games/notifications',{signal:controller.signal});
   if(!current())return;
   const seen=new Set<string>();
   publish({account,notes:result.notifications.filter(note=>!seen.has(note.id)&&Boolean(seen.add(note.id))),loaded:true,error:''});
  }catch(error){if(current())publish({account:null,notes:[],loaded:true,error:(error as Error).message});}
 })();
 const task={controller,promise};pending=task;
 void promise.finally(()=>{if(pending===task)pending=undefined;});
 return promise;
}
function changed(){invalidate();void refreshInbox();}
function visibility(){invalidateAccountRead();invalidate(true);if(!document.hidden)void refreshInbox();}
function mutation(event:Event){
 const {auth}=(event as CustomEvent<{phase:'start'|'end';auth:boolean}>).detail;
 invalidate(auth);
 if(!hasInboxMutation())void refreshInbox();
}
function subscribe(listener:()=>void){listeners.add(listener);return()=>listeners.delete(listener);}
let owners=0,timer:ReturnType<typeof setInterval>|undefined;
export function useNotificationInbox(){
 const state=useSyncExternalStore(subscribe,()=>snapshot,()=>empty);
 useEffect(()=>{
  if(++owners===1){
   window.addEventListener('focus',refreshInbox);document.addEventListener('visibilitychange',visibility);
   window.addEventListener('opencourts-notifications-changed',changed);
   window.addEventListener('opencourts-api-mutation',mutation);
   timer=setInterval(()=>void refreshInbox(),30000);
  }
  void refreshInbox();
  return()=>{if(--owners===0){
   clearInterval(timer);window.removeEventListener('focus',refreshInbox);document.removeEventListener('visibilitychange',visibility);
   window.removeEventListener('opencourts-notifications-changed',changed);window.removeEventListener('opencourts-api-mutation',mutation);
   invalidate(true);
  }};
 },[]);
 return state;
}
