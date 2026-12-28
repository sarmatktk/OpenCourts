import {Shield} from 'lucide-react';
import {useState} from 'react';
import ContentActions from './ContentActions';
import FocusedConfirmation from './FocusedConfirmation';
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
    {label:'Block player',disabled:busy,onSelect:()=>setConfirmBlock(true)},
    {label:'Report player',onSelect:openReport},
   ]}
  />}/>
  {confirmBlock&&<FocusedConfirmation label={'Block '+displayName+'?'}>
   <h2>Block {displayName}?</h2>
   <p>You can unblock this player in player safety settings. Shared group memberships stay in place.</p>
   <button type="button" className="pt-secondary" disabled={busy} data-dialog-initial-focus onClick={()=>setConfirmBlock(false)}>Cancel</button>
   <button type="button" className="pt-primary" disabled={busy} onClick={()=>void block()}>{busy?'Blocking…':'Block player'}</button>
  </FocusedConfirmation>}
  {message&&<p role="status" className="pt-help">{message}</p>}
 </div>;
}
