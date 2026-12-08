import {ArrowLeft,MapPin,Trophy} from 'lucide-react';
import CardSportIcon from './CardSportIcon';
import {selectedSport,type Sport} from './sport';
import PlayerAvatar from './PlayerAvatar';

export type DiscoveredPlayer={
 id:string;
 displayName:string;
 generalLocation?:string;
 skillLevel?:string;
 bio?:string;
 activityStatus?:'recent'|'today'|'yesterday'|'week'|'older'|'unknown'|null;
 sports?:Sport[];
};

export default function PlayerProfile({player,onBack}:{player:DiscoveredPlayer;onBack:()=>void}){
 const skill=player.skillLevel?.trim();
 const bio=player.bio?.trim();
 const sports=[...new Set(player.sports?.length?player.sports:[selectedSport()])];
 return <section className="pt-panel pt-player-profile" aria-labelledby="pt-player-profile-title">
  <button type="button" className="pt-text-button pt-player-profile-back" onClick={onBack}><ArrowLeft size={17} aria-hidden="true"/>Back to players</button>
  <header className="pt-player-profile-heading">
   <PlayerAvatar id={player.id} name={player.displayName}/>
   <h1 id="pt-player-profile-title">{player.displayName}<span className="pt-player-profile-sports">{sports.map(sport=><CardSportIcon key={sport} sport={sport}/>)}</span></h1>
  </header>
  <div className="pt-player-profile-meta">
   <p><MapPin size={16} aria-hidden="true"/><span>{player.generalLocation||'Location not shared'}</span></p>
   {skill&&skill.toLowerCase()!=='unspecified'&&<p><Trophy size={16} aria-hidden="true"/><span>{skill.charAt(0).toUpperCase()+skill.slice(1)}</span></p>}
  </div>
  <section className="pt-player-profile-about" aria-labelledby="pt-player-profile-about-title">
   <h2 id="pt-player-profile-about-title">About</h2>
   {bio?<p>{bio}</p>:<p className="pt-help">This player hasn’t added a bio yet.</p>}
  </section>
 </section>;
}
