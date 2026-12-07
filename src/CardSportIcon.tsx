import {sportArtwork} from './sport-artwork';
import {sportName,type Sport} from './sport';
export default function CardSportIcon({sport='tennis'}:{sport?:Sport}) {
 return <span className="pt-card-sport-icon" role="img" aria-label={sportName(sport)}><svg viewBox="0 0 24 24" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML={{__html:sportArtwork(sport)}}/></span>;
}
