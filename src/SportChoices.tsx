import {SportMark} from './SportSelector';
import {sportName, type Sport} from './sport';
export default function SportChoices({value,onChange,disabled=false,pickleballEnabled=true}:{value:Sport;onChange:(sport:Sport)=>void;disabled?:boolean;pickleballEnabled?:boolean}) {
  return <fieldset className="pt-sport-choices" disabled={disabled}><legend>Sport</legend><div>{(['tennis','pickleball'] as const).map(sport=><label key={sport} className={value===sport?'selected':''}><input type="radio" name="creation-sport" value={sport} disabled={sport==='pickleball'&&!pickleballEnabled} checked={value===sport} onChange={()=>onChange(sport)}/><SportMark sport={sport}/><span>{sportName(sport)}</span></label>)}</div><p className="pt-help">Choose one sport. It stays fixed after creation.</p></fieldset>;
}
