import {useMutation} from '@tanstack/react-query';
import {useServerFn} from '@tanstack/react-start';
import {checkHashnode} from '@/lib/admin-connections';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
export default function HashnodeCheck(){
 const verify=useServerFn(checkHashnode);
 const check=useMutation({mutationFn:form=>verify({data:Object.fromEntries(new FormData(form))}),gcTime:0});
 return <form className="session-record-block grid gap-3 rounded-xl border p-4" onSubmit={e=>{e.preventDefault();const form=e.currentTarget;check.mutate(form,{onSettled:()=>{form.elements.token.value=''}})}}>
  <strong>Test Hashnode access</strong><p className="text-muted-foreground">Read-only check. No token is saved and nothing is published.</p>
  <Input required name="publicationId" aria-label="Publication ID or blog domain" placeholder="Publication ID or blog domain"/>
  <Input required type="password" autoComplete="new-password" aria-label="Personal access token" name="token" placeholder="Personal access token"/>
  <Button variant="outline" disabled={check.isPending}>{check.isPending?'Checking…':'Verify publication'}</Button>
  <p role="status">{check.data?.error||check.error?.message||(check.data&&`Verified: ${check.data.account} · ${check.data.blog}`)}</p>
 </form>;
}