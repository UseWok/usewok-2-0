import {z} from 'zod';
import {defineAdminTool,administrativeCall} from '../context';
export default defineAdminTool({name:'list_invitations',title:'List invitations',description:'Read private startup invitation codes and redemption statuses as an administrator.',inputSchema:{offset:z.number().int().min(0).max(100000).optional()},enabled:({appContext})=>appContext.admin,annotations:{readOnlyHint:true,openWorldHint:false},handler:(input,ctx)=>administrativeCall(ctx,'invitations.list',input)});
