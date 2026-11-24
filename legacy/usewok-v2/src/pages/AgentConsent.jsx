import React from 'react';
import {useSearchParams,useNavigate} from 'react-router-dom';
import {ShieldCheck,Loader2} from 'lucide-react';
import {Button} from '@/components/ui/button';
import AuthShell from '@/components/auth/AuthShell';
import AuthCard,{AuthHeading} from '@/components/auth/AuthCard';
import {supabase} from '@/integrations/supabase/client';
import {loginPath} from '@/lib/auth-intent';
export default function AgentConsent(){
 const [params]=useSearchParams(), navigate=useNavigate(); const authorizationId=params.get('authorization_id')||'';
 const [details,setDetails]=React.useState(null),[error,setError]=React.useState(''),[busy,setBusy]=React.useState(false),[account,setAccount]=React.useState('');
 React.useEffect(()=>{let alive=true;(async()=>{
  if(!authorizationId){setError('This authorization link is missing or expired.');return;}
  const {data:auth,error:authError}=await supabase.auth.getUser();
  if(authError||!auth.user){navigate(loginPath(window.location.pathname+window.location.search),{replace:true});return;}
  if(alive)setAccount(auth.user.email||'Your UseWok account');
  const {data:admin,error:roleError}=await supabase.rpc('has_role',{_user_id:auth.user.id,_role:'admin'});
  if(!alive)return;
  if(roleError||!admin){setError('Only a UseWok administrator can authorize administrative agents.');return;}
  const {data,error}=await supabase.auth.oauth.getAuthorizationDetails(authorizationId);
  if(!alive)return;if(error){setError(error.message);return;}
  const redirect=data?.redirect_url||data?.redirect_to;
  if(redirect&&!data?.client){window.location.assign(redirect);return;}
  setDetails(data);
 })().catch(()=>alive&&setError('This authorization request could not be loaded. Reconnect from your assistant.'));return()=>{alive=false;};},[authorizationId,navigate]);
 async function decide(approve){setBusy(true);setError('');try{
  const {data,error}=approve?await supabase.auth.oauth.approveAuthorization(authorizationId):await supabase.auth.oauth.denyAuthorization(authorizationId);
  if(error)throw error;const redirect=data?.redirect_url||data?.redirect_to;if(!redirect)throw new Error('No return destination was supplied. Reconnect from your assistant.');window.location.assign(redirect);
 }catch(e){setError(e.message||'Authorization failed. Please try again.');setBusy(false);}}
 return <AuthShell><AuthCard><span className='mb-5 flex justify-center text-foreground'><ShieldCheck size={30}/></span><AuthHeading title={details?`Connect ${details.client?.name||'your assistant'} to UseWok`:'Authorize agent access'} subtitle='Administrative access uses your verified UseWok permissions.'/>{error?<p role='alert' className='mt-5 text-sm text-destructive'>{error}</p>:null}{details?<><dl className='mt-5 grid gap-3 text-sm'><div><dt className='text-muted-foreground'>Signed in as</dt><dd className='break-all'>{account}</dd></div>{details.redirect_uri?<div><dt className='text-muted-foreground'>Client destination</dt><dd className='break-all'>{details.redirect_uri}</dd></div>:null}{details.scope?<div><dt className='text-muted-foreground'>Identity permissions</dt><dd>{String(details.scope).split(' ').filter(Boolean).map(scope=>({openid:'Basic identity',email:'Email address',profile:'Profile'}[scope]||`Additional permission: ${scope}`)).join(' · ')}</dd></div>:null}</dl><p className='mt-5 text-sm leading-relaxed text-muted-foreground'>This assistant can manage invitations, complimentary activations, startup information and approved documentation as you. Stripe charges and account roles are not exposed through these tools. Your UseWok permissions still apply.</p><div className='mt-7 flex gap-3'><Button variant='outline' className='flex-1' disabled={busy} onClick={()=>decide(false)}>Deny</Button><Button className='flex-1' disabled={busy} onClick={()=>decide(true)}>{busy?<Loader2 className='animate-spin'/>:null}Approve</Button></div></>:!error?<div className='mt-6 flex justify-center'><Loader2 className='animate-spin'/></div>:null}</AuthCard></AuthShell>;
}
