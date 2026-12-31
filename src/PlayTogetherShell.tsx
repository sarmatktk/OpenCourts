import ModeratorLink from './ModeratorLink';
import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useTheme } from './useTheme';
import PlayTogetherHeader from './PlayTogetherHeader';
import {hrefWithSport, type Sport} from './sport';
import PlayTogetherFooter from './PlayTogetherFooter';
import './play-together.css';
export default function PlayTogetherShell({children,home=false,backHref,backLabel,hideBack=false,showMobileBack=false,pageSport}:{pageSport?:Sport;children:ReactNode;home?:boolean;backHref?:string;backLabel?:string;hideBack?:boolean;showMobileBack?:boolean}){
  const {dark}=useTheme();
  return <div className={dark?'app dark':'app'}><PlayTogetherHeader pageSport={pageSport}/><main className="pt-page">{!hideBack&&<a className={showMobileBack?"pt-back pt-back-mobile":"pt-back"} href={hrefWithSport(backHref??(home?'/':'/play-together#search'))}><ArrowLeft size={16}/>{backLabel??(home?'Back to courts':'Back to games')}</a>}<ModeratorLink/>{children}<PlayTogetherFooter/></main></div>;
}
