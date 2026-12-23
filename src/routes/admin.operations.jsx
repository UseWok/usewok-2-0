import {createFileRoute} from '@tanstack/react-router';
import AdminArea from '@/v2/AdminArea';
export const Route=createFileRoute('/admin/operations')({ssr:false,head:()=>({meta:[{title:'AI operations | UseWok'},{name:'robots',content:'noindex'}]}),component:AdminArea});