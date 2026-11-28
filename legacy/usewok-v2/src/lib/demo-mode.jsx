import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useSupabaseSession } from '@/lib/usewok-auth';
import { createDemoData, requestDemoPayout, reviewDemoDeliverable } from '@/lib/demo-data';
import campaignPhoto from '@/assets/campaign-photography.jpg';

const DemoContext = React.createContext({enabled:false,loading:false,data:null,user:null});
export function DemoProvider({children}) {
  const {user,loading:authLoading}=useSupabaseSession();
  const setting=useQuery({queryKey:['demo-mode',user?.id],enabled:Boolean(user?.id),staleTime:60000,retry:false,queryFn:async()=>{
    const {data,error}=await supabase.from('account_demo_settings').select('enabled').eq('user_id',user.id).maybeSingle();
    if(error)throw error;
    return data?.enabled===true;
  }});
  const [data,setData]=React.useState(null);
  React.useEffect(()=>{setData(setting.data===true&&user?createDemoData(user.id,Date.now(),campaignPhoto):null);},[setting.data,user?.id]);
  const enabled=setting.data===true;
  const loading=authLoading||setting.isPending||(enabled&&data?.order.customer_id!==user?.id);
  const value=React.useMemo(()=>({enabled,loading,error:setting.error,data,user,
    review:(id,decision)=>setData(d=>d?{...d,rows:reviewDemoDeliverable(d.rows,id,decision)}:d),
    saveDraft:(id,content)=>setData(d=>d?{...d,rows:d.rows.map(r=>r.id===id?{...r,content,version:r.version+1,approved_version:null,status:'needs_review'}:r)}:d),
    saveBrief:(patch)=>setData(d=>d?{...d,brief:{...d.brief,...patch}}:d),
    savePayoutDetails:(method)=>setData(d=>d?{...d,referral:{...d.referral,payout_method:method,payout_summary:`${method==='wise'?'Wise':'Bank'} account · demonstration`}}:d),
    requestPayout:()=>setData(d=>d?{...d,referral:requestDemoPayout(d.referral)}:d)
  }),[enabled,loading,setting.error,data,user]);
  if(setting.error)return <div className="p-6 text-muted-foreground" role="alert">Demonstration settings could not be loaded. <a href="/app">Try again</a></div>;
  if(loading)return <div className="min-h-dvh" aria-busy="true" />;
  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}
export const useDemoMode=()=>React.useContext(DemoContext);