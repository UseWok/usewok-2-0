import {createFileRoute} from '@tanstack/react-router';
import AdminArea from '@/v2/AdminArea';
export const Route=createFileRoute('/admin/integrations')({ssr:false,head:()=>({meta:[{title:'Integrations | UseWok'},{name:'robots',content:'noindex'}]}),component:AdminArea});