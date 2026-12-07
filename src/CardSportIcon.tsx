import {SportMark} from './SportSelector';
import {sportName,type Sport} from './sport';
export default function CardSportIcon({sport='tennis'}:{sport?:Sport}) {
 return <span className="pt-card-sport-icon" role="img" aria-label={sportName(sport)}><SportMark sport={sport}/></span>;
}
