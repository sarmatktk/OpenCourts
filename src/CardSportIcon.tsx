import {SportMark} from './SportSelector';
import {sportName,type Sport} from './sport';
export default function CardSportIcon({sport='tennis'}:{sport?:Sport}) {
 return <span className="pt-card-sport-icon" role="img" aria-label={sportName(sport)}>{sport==='pickleball'?<SportMark sport={sport}/>:<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><g transform="rotate(35 12 12)"><ellipse cx="12" cy="8" rx="5.5" ry="7"/><path d="M10 14.5v7h4v-7M9 3v10M12 1v14M15 3v10M7 6h10M7 10h10"/></g></svg>}</span>;
}
