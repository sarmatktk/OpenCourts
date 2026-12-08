import SignInLink from './SignInLink';
import GameSettings from './GameSettings';
import PushSettings from './PushSettings';
import HostWaitlist from './HostWaitlist';
import FocusedConfirmation from './FocusedConfirmation';
import GameGuests from './GameGuests';
import {useEffect,useRef,useState} from 'react';
import {gameApi,type Game,type GameAccount} from './game-api';
type State={isOrganizer:boolean;isGameOrganizer?:boolean;canRequestAgain?:boolean;joined:boolean;requestStatus:string|null;joinPolicy:string;isGroupMember?:boolean;version:number;availablePlaces?:number;waitlist?:{status:string;position:number|null;expiresAt:number|null}|null};
type Person={id:string;displayName:string;guestCount?:number;requestedAt?:number};
export default function GameParticipation({game,onChange}:{game:Game;onChange:()=>Promise<void>}){
 const [cancellations,setCancellations]=useState<{displayName:string;reason?:string;cancelledAt:number;kind?:string;guestCount?:number}[]>([]);
 const [leaveOpen,setLeaveOpen]=useState(false),[reason,setReason]=useState('');
 const [account,setAccount]=useState<GameAccount|null>(null),[state,setState]=useState<State|null>(null),[people,setPeople]=useState<Person[]>([]),[requests,setRequests]=useState<Person[]>([]),[error,setError]=useState(''),[busy,setBusy]=useState(false),[loaded,setLoaded]=useState(false),[confirm,setConfirm]=useState(false),[notice,setNotice]=useState('');
 const [managementOpen,setManagementOpen]=useState(false);
 const generation=useRef(0);
 async function reload(){const ticket=++generation.current;try{const a=await gameApi<GameAccount>('auth/me');const s=a.player?await gameApi<State>(`games/${game.id}/participation`):null;const [cancelled,confirmed,pending]=(s?.isOrganizer||s?.isGroupMember)?await Promise.all([gameApi<{players:typeof cancellations}>(`games/${game.id}/cancellations`),gameApi<{players:Person[]}>(`games/${game.id}/participants`),s?.isOrganizer?gameApi<{players:Person[]}>(`games/${game.id}/requests`):Promise.resolve({players:[]})]):[{players:[]},{players:[]},{players:[]}];if(ticket!==generation.current)return;setAccount(a);setState(s);setCancellations(cancelled.players);setPeople(confirmed.players);setRequests(pending.players);setError('');}catch(e){if(ticket===generation.current){setAccount(null);setState(null);setPeople([]);setRequests([]);setCancellations([]);setError((e as Error).message);}}finally{if(ticket===generation.current)setLoaded(true);}}
 useEffect(()=>{void reload();return()=>{++generation.current;};},[game]);
 async function act(action:string,body:Record<string,unknown>={}){setBusy(true);setError('');setNotice('');try{await gameApi(`games/${game.id}/${action}`,{method:'POST',headers:{'X-CSRF-Token':account?.csrfToken??''},body:JSON.stringify(body)});if(action==='cancel')setNotice('Game cancelled successfully. It is no longer scheduled.');await reload();await onChange();window.dispatchEvent(new CustomEvent('opencourts-game-updated',{detail:{gameId:game.id}}));if((action==='join'&&!state?.isGameOrganizer)||action==='join-waitlist')setPushContext(action==='join'?'join':'waitlist');setConfirm(false);setLeaveOpen(false);setReason('');setNotice(action==='join'?(state?.joinPolicy==='instant'?'Your place is confirmed.':'Your request was sent to the organizer.'):action==='leave'?(state?.isOrganizer?'Your playing place is released. The game continues and you can still manage it.':'You have left this game or withdrawn your request.'):action==='join-waitlist'?'You joined the waitlist.':action==='leave-waitlist'?'You left the waitlist.':action==='accept-waitlist'?'Your place is confirmed.':action==='cancel'?'Game cancelled successfully. It is no longer scheduled.':'Game updated.');}catch(e){setError((e as Error).message);}finally{setBusy(false);}}
 const [pushContext,setPushContext]=useState<'join'|'waitlist'|'created'|undefined>(undefined);
 useEffect(()=>{if(new URLSearchParams(location.search).get('created')==='1'&&state?.isOrganizer)setPushContext('created');},[state?.isOrganizer]);
 const closed=game.status==='cancelled'||Date.parse(game.startsAt)<=Date.now();
 return <section aria-label="Game participation">
  <h3>{state?.isOrganizer ? 'Your game' : 'Play in this game'}</h3>
  {error && <p className="pt-message pt-error" role="alert">{error}</p>}
  {notice && <p className="pt-message" role="status">{notice}</p>}
  {!loaded ? <p role="status">Checking participation...</p> : !account?.player ? <SignInLink/> : state?.isOrganizer ? <>
   <section aria-label="Your attendance" className="pt-game-attendance">
    <h3>Your attendance</h3>
    <p>{state.joined ? 'You have a confirmed playing place.' : 'You are managing this game without a playing place.'}</p>
    {!closed && <>
     {state.joined ? <button type="button" className="pt-secondary" disabled={busy} onClick={() => setLeaveOpen(true)}>I'm not playing</button> : <button type="button" className="pt-secondary" disabled={busy || (state.availablePlaces ?? (game.capacity - game.playerCount)) <= 0} onClick={() => void act('join')}>Join as a player</button>}
     {!state.joined && <p className="pt-help">You can still manage requests and the schedule. Rejoining requires an available place; waitlist reservations are respected.</p>}
     {leaveOpen && <FocusedConfirmation><p>Release your playing place? The game will continue, other players keep their places, and you will still be able to manage the game.</p><button type="button" className="pt-secondary" disabled={busy} onClick={() => void act('leave')}>Release my place</button><button type="button" className="pt-secondary" disabled={busy} onClick={() => setLeaveOpen(false)}>Keep my place</button></FocusedConfirmation>}
    </>}
   </section>
   {!managementOpen && <button type="button" className="pt-secondary" aria-expanded="false" aria-controls="game-management-controls" onClick={() => setManagementOpen(true)}>Manage game</button>}
   {managementOpen && <div id="game-management-controls" className="pt-game-management-controls">
    <div className="pt-game-management-header"><button type="button" className="pt-secondary pt-cancel-action" aria-expanded="true" aria-controls="game-management-controls" onClick={() => setManagementOpen(false)}>Close management</button></div>
    <a className="pt-secondary" href={'/play-together/manage-series?id=' + game.id}>{game.seriesId ? 'Manage series' : 'Change date or time'}</a>
    <p>{game.visibility === 'group' ? 'Group members can join immediately.' : 'Approve requests to add players; pending requests do not occupy places.'}</p>
    {!closed && <>
     <GameSettings game={game} version={state.version} csrf={account.csrfToken ?? ''} busy={busy} onSave={body => act('edit', body)}/>
     {game.schedule ? <a className="pt-secondary pt-cancel-action" href={'/play-together/manage-series?id=' + game.id}>Cancel game or series</a> : <button className="pt-secondary pt-cancel-action pt-game-cancel" disabled={busy} onClick={() => setConfirm(true)}>Cancel game</button>}
     {confirm && <FocusedConfirmation><p>Cancel this game for all participants? It will be removed from upcoming discovery.</p><button className="pt-secondary pt-cancel-action" disabled={busy} onClick={() => void act('cancel')}>Confirm cancellation</button><button className="pt-secondary" onClick={() => setConfirm(false)}>Keep game</button></FocusedConfirmation>}
    </>}
   </div>}
   <section className="pt-game-host-roster" aria-label="Players and requests">
    <h3>Confirmed players</h3>
    <ul className="pt-management-list">{people.map(person => <li key={person.id}><span>{person.displayName}{person.guestCount ? ` + ${person.guestCount} guests` : ''}</span>{person.id !== account.player?.id && !closed && <button className="pt-secondary" disabled={busy} onClick={() => void act('remove', {playerId: person.id})}>Remove {person.displayName}</button>}</li>)}</ul>
    {game.visibility === 'group' && <HostWaitlist key={String(game.playerCount) + String(state.version) + notice} gameId={game.id}/>}
    <h3>Join requests</h3>
    {requests.length === 0 ? <p>No pending requests.</p> : <ul className="pt-management-list pt-request-list">{requests.map(person => <li key={person.id}><span className="pt-request-person"><span className="pt-request-avatar" aria-hidden="true">{person.displayName.slice(0, 1).toLocaleUpperCase()}</span><span>{person.displayName}{person.requestedAt && <> <time dateTime={new Date(person.requestedAt).toISOString()}>Requested {new Date(person.requestedAt).toLocaleString()}</time></>}</span></span><div className="pt-request-actions" role="group" aria-label={'Decisions for ' + person.displayName}><button aria-label={'Approve ' + person.displayName} className="pt-primary pt-accept-action" disabled={busy || closed || (state.availablePlaces ?? (game.capacity - game.playerCount)) <= 0} onClick={() => void act('approve', {playerId: person.id})}>Approve</button><button aria-label={'Decline ' + person.displayName} className="pt-secondary pt-reject-action" disabled={busy || closed} onClick={() => void act('reject', {playerId: person.id})}>Decline</button></div></li>)}</ul>}
    {cancellations.length > 0 && <><h3>Player cancellations</h3><ul>{cancellations.map((item, index) => <li key={index}>{item.kind === 'guests' ? `${item.displayName}: ${item.guestCount} guest places cancelled` : `${item.displayName}: ${item.reason || 'No reason provided'}`}</li>)}</ul></>}
   </section>
  </> : closed ? <p>This game is closed.</p> : state?.joined ? <>
   <p>Your place is confirmed.</p><button className="pt-secondary" disabled={busy} onClick={() => setLeaveOpen(true)}>Leave game</button>
   {leaveOpen && <form className="pt-form" onSubmit={event => {event.preventDefault(); void act('leave', {reason});}}><label>Reason for cancelling (optional)<input maxLength={500} value={reason} onChange={event => setReason(event.target.value)}/></label><p className="pt-help">Only the organizer can see your reason. You can leave without providing one. Your place will be released immediately.</p><button className="pt-primary" disabled={busy} type="submit">Confirm leaving</button><button className="pt-secondary" type="button" disabled={busy} onClick={() => setLeaveOpen(false)}>Keep my place</button></form>}
  </> : state?.waitlist && state.waitlist.status !== 'expired' ? <>
   <p>{state.waitlist.status === 'offered' ? 'A place is reserved for you until ' + new Date(state.waitlist.expiresAt!).toLocaleString() : `You are number ${state.waitlist.position} on the waitlist.`}</p>
   {state.waitlist.status === 'offered' && <button className="pt-primary" disabled={busy} onClick={() => void act('accept-waitlist')}>Accept place</button>}
   <p className="pt-help">The organizer may confirm waiting players automatically when increasing capacity.</p><button className="pt-secondary" disabled={busy} onClick={() => void act('leave-waitlist')}>Leave waitlist</button>
  </> : state?.requestStatus === 'pending' ? <><p>Your request is awaiting organizer approval.</p><button className="pt-secondary" disabled={busy} onClick={() => void act('leave')}>Withdraw request</button></> : state?.requestStatus === 'rejected' ? <>
   {state.canRequestAgain ? <><p>The host invited you to request a place again. The usual approval and capacity rules apply.</p><button className="pt-primary" disabled={busy || ((state.availablePlaces ?? (game.capacity - game.playerCount)) <= 0 && !state.isGroupMember)} onClick={() => void act((state.availablePlaces ?? (game.capacity - game.playerCount)) <= 0 && state.isGroupMember ? 'join-waitlist' : 'join')}>{state.joinPolicy === 'instant' ? 'Join game' : 'Request to join again'}</button></> : <p>The organizer declined participation in this game.</p>}
  </> : state?.requestStatus === 'removed' ? <p>The organizer removed you from this game.</p> : <>
   <p>{state?.joinPolicy === 'instant' ? 'Approved group members can join immediately.' : 'The organizer must approve your request. A request does not reserve a place.'}</p><button className="pt-primary" disabled={busy || ((state?.availablePlaces ?? (game.capacity - game.playerCount)) <= 0 && !state?.isGroupMember)} onClick={() => void act((state?.availablePlaces ?? (game.capacity - game.playerCount)) <= 0 && state?.isGroupMember ? 'join-waitlist' : 'join')}>{(state?.availablePlaces ?? (game.capacity - game.playerCount)) <= 0 ? (state?.isGroupMember ? 'Join waitlist' : 'Game full') : state?.joinPolicy === 'instant' ? 'Join group game' : 'Request to join'}</button>
  </>}
  {state?.isGroupMember && !state.isOrganizer && <section aria-label="Group game players"><h3>Confirmed players</h3>{people.length ? <ul className="pt-management-list">{people.map(person => <li key={person.id}><span>{person.displayName}{person.guestCount ? ` + ${person.guestCount} guests` : ''}</span></li>)}</ul> : <p>No confirmed players.</p>}<HostWaitlist key={String(game.playerCount) + notice} gameId={game.id}/><h3>Player cancellations</h3>{cancellations.length ? <ul className="pt-management-list">{cancellations.map((item, index) => <li key={index}><span>{item.kind === 'guests' ? `${item.displayName}: ${item.guestCount} guest places cancelled` : item.displayName}</span><time dateTime={new Date(item.cancelledAt).toISOString()}>{new Date(item.cancelledAt).toLocaleString()}</time></li>)}</ul> : <p>No player cancellations.</p>}<p className="pt-help">Player lists are read-only. Cancellation reasons are private to the organizer.</p></section>}
  {account?.player && pushContext && <PushSettings key={account.player.id} csrf={account.csrfToken ?? ''} playerId={account.player.id} context={pushContext}/>}
  <GameGuests key={String(state?.joined)} gameId={game.id} closed={closed} onChange={async () => {await reload(); await onChange();}}/>
 </section>;
}
