import { supabase } from '@/integrations/supabase/client';
export async function adminAction(action,input={}) {
 const {data,error}=await supabase.functions.invoke('admin-api',{body:{action,input}});
 if(error){let message='The administrative action failed.';try{message=(await error.context?.json())?.error||message;}catch{}throw new Error(message);}
 if(!data?.success)throw new Error(data?.error||'The administrative action failed.');
 return data.result;
}
export async function invitationAction(body) {
 const {data,error}=await supabase.functions.invoke('invitation-code',{body});
 if(error){let message='The invitation could not be processed.';try{message=(await error.context?.json())?.error||message;}catch{}throw new Error(message);}
 return data;
}
