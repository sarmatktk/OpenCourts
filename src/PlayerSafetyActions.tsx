import {Shield} from 'lucide-react';
import {useState} from 'react';
import ContentActions from './ContentActions';
import BlockPlayerConfirmation from './BlockPlayerConfirmation';
import {gameApi} from './game-api';
import ReportContent from './ReportContent';

export default function PlayerSafetyActions({id,csrf,displayName}:{id:string;csrf:string;displayName:string}){
 const [message,setMessage]=useState(''),[busy,setBusy]=useState(false);
 const [confirmBlock,setConfirmBlock]=useState(false);
 async function block(){
  setBusy(true);
  try{
   await gameApi('players/block',{method:'POST',headers:{'X-CSRF-Token':csrf},body:JSON.stringify({playerId:id})});
   setMessage('Player blocked. Shared group memberships remain unchanged. Manage blocks in player safety settings.');
  }catch(e){
   setMessage((e as Error).message);
  }finally{
   setConfirmBlock(false);
   setBusy(false);
  }
 }
 return <div className="pt-player-safety">
  <ReportContent type="player" id={id} renderTrigger={openReport=><ContentActions
   label={'Safety options for '+displayName}
   triggerContent={<><Shield size={14} aria-hidden="true"/>Safety</>}
   actions={[
    {label:'Block player',danger:true,disabled:busy,onSelect:()=>setConfirmBlock(true)},
    {label:'Report player',onSelect:openReport},
   ]}
  />}/>
  {confirmBlock&&<BlockPlayerConfirmation displayName={displayName} busy={busy} onCancel={()=>setConfirmBlock(false)} onConfirm={()=>void block()}/>}
  {message&&<p role="status" className="pt-help">{message}</p>}
 </div>;
}
