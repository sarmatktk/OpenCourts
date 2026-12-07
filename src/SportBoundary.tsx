import {useEffect, useState, type ReactNode} from 'react';
import {selectedSport, rememberSport} from './sport';
export default function SportBoundary({children}:{children:ReactNode}) {
  const [state,setState]=useState(selectedSport()==='tennis'?'ready':'loading');
  useEffect(()=>{
    if(selectedSport()==='tennis')return;
    const controller=new AbortController();
    void fetch('/api/auth/me',{credentials:'same-origin',cache:'no-store',signal:controller.signal,headers:{'X-OpenCourts-Sports':'tennis,pickleball'}}).then(async response=>{
      if(!response.ok)throw Error();
      const account=await response.json();
      if(!controller.signal.aborted)setState(account.supportedSports?.includes('pickleball')?'ready':'unavailable');
    }).catch(()=>{if(!controller.signal.aborted)setState('unavailable');});
    return()=>controller.abort();
  },[]);
  if(state==='ready')return <>{children}</>;
  return <main className="pt-panel"><p role="status">{state==='loading'?'Checking sport support…':'Pickleball is unavailable on this version of the service. Your preferences have not changed.'}</p>{state==='unavailable'&&<button onClick={()=>{rememberSport('tennis');location.reload();}}>Continue with tennis</button>}</main>;
}
