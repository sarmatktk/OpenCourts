import ModeratorLink from './ModeratorLink';
import SiteBrand from './SiteBrand';
import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useTheme } from './useTheme';
import PlayTogetherHeader from './PlayTogetherHeader';
import {hrefWithSport, type Sport} from './sport';
import { PlatformStoreBadge } from './StoreBadge';
import './play-together.css';
export default function PlayTogetherShell({children,home=false,backHref,backLabel,hideBack=false,showMobileBack=false,pageSport}:{pageSport?:Sport;children:ReactNode;home?:boolean;backHref?:string;backLabel?:string;hideBack?:boolean;showMobileBack?:boolean}){
  const {dark}=useTheme();
  return <div className={dark?'app dark':'app'}><PlayTogetherHeader pageSport={pageSport}/><main className="pt-page">{!hideBack&&<a className={showMobileBack?"pt-back pt-back-mobile":"pt-back"} href={hrefWithSport(backHref??(home?'/':'/play-together#search'))}><ArrowLeft size={16}/>{backLabel??(home?'Back to courts':'Back to games')}</a>}<ModeratorLink/>{children}<footer className="pt-footer"><SiteBrand footer/><nav className="pt-footer-links" aria-label="Footer"><a href="/privacy">Privacy policy</a><a href="/terms">Terms</a><a href="/support">Support</a><a href="/play-together-help">Help &amp; safety</a></nav><span>Find courts, Find players. Play more.</span><PlatformStoreBadge/></footer></main></div>;
}
