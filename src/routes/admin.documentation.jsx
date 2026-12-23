import {createFileRoute} from '@tanstack/react-router';
import AdminArea from '@/v2/AdminArea';
export const Route=createFileRoute('/admin/documentation')({ssr:false,head:()=>({meta:[{title:'Documentation | UseWok'},{name:'robots',content:'noindex'}]}),component:AdminArea});