import {useEffect,useState} from 'react';
// Static V2 pages already include /uw-site-config.js. This hook only confirms
// that file is served by the current origin. It does not call a live backend.
export function useLocalSiteConfig(){
 const [state,setState]=useState({token:null,error:''});
 const [attempt,retry]=useState(0);
 useEffect(()=>{
  let alive=true;
  (async()=>{
    try{
      if(!['127.0.0.1','localhost','[::1]'].includes(location.hostname))throw Error('Local V2 preview only.');
      const response=await fetch('/uw-site-config.js',{cache:'no-store'});
      if(!response.ok)throw Error('Local configuration unavailable ('+response.status+').');
      if(alive)setState({token:'static',error:''});
    }catch(e){if(alive)setState({token:null,error:e.message||'Local preview unavailable.'});}
  })();
  return()=>{alive=false};
 },[attempt]);
 return {...state,retry:()=>retry(n=>n+1)};
}
