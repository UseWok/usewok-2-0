import {AlertDialog,AlertDialogContent,AlertDialogTitle,AlertDialogDescription,AlertDialogFooter,AlertDialogCancel,AlertDialogAction} from '@/components/ui/alert-dialog';
export default function GuideConfirm({request,clear}){
 return <AlertDialog open={!!request} onOpenChange={open=>{if(!open)clear()}}>
  <AlertDialogContent>
   <AlertDialogTitle>{request?.title}</AlertDialogTitle>
   <AlertDialogDescription>{request?.description}</AlertDialogDescription>
   <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={request?.action}>{request?.label}</AlertDialogAction></AlertDialogFooter>
  </AlertDialogContent>
 </AlertDialog>;
}