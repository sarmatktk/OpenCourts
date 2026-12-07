import {AuthError} from './auth';
import type {Sport} from './sport';
export function cursorContext(params:URLSearchParams,route:string) {
 const entries=[...params.entries()].filter(([k])=>!['cursor','before','after','sport'].includes(k)).sort(([a,av],[b,bv])=>a.localeCompare(b)||av.localeCompare(bv));
 return encodeURIComponent(JSON.stringify([route,entries]));
}
export function encodeSportCursor(value:unknown,sport:Sport,context:string){return btoa(JSON.stringify({v:1,sport,context,value}));}
export function decodeSportCursor(raw:string|null,sport:Sport,context:string):unknown {
 if(!raw)return null;
 if(raw.length>4000)throw new AuthError(400,'Invalid pagination cursor for this search.');
 try {const obj=JSON.parse(atob(raw));if(obj?.v===1){if(obj.sport!==sport||obj.context!==context)throw new Error();return obj.value;}if(sport==='tennis')return obj;throw new Error();}
 catch {throw new AuthError(400,'Invalid pagination cursor for this search.');}
}
