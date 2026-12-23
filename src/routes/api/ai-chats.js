import { createFileRoute } from "@tanstack/react-router";
import { badRequest, currentUser, readJson, unauthorized } from "@/lib/account.server";

import {AGENT_KEYS} from '@/lib/workspace.server';
const MAX_CHATS = 40;
const MAX_BYTES = 400000;

// Each account's AI conversations, so they follow it on every device. Private to the account.
async function archive(context, user) {
  const db = context.getBase44().asServiceRole.entities.AiChatArchive;
  const [found] = await db.filter({ user_id: user.id }, "-created_date", 1);
  return { db, found };
}

async function authorizedChats(context,user,chats){
  if(!Array.isArray(chats))return [];
  const valid=chats.filter(c=>typeof c?.ws==='string'&&c.ws.length>0&&c.ws.length<=64&&typeof c.id==='string'&&Array.isArray(c.msgs)).slice(0,MAX_CHATS);
  if(!valid.length)return [];
  const members=await context.getBase44().asServiceRole.entities.WorkspaceMember.filter({user_id:user.id,workspace_id:{$in:[...new Set(valid.map(c=>c.ws))]}},'created_date',100);
  const ids=new Set(members.map(m=>m.workspace_id));
  return valid.filter(c=>ids.has(c.ws));
}
export const Route = createFileRoute("/api/ai-chats")({
  server: {
    handlers: {
      GET: async ({ context }) => {
        const user = await currentUser(context);
        if (!user) return unauthorized();
        const { found } = await archive(context, user);
        let chats = [];
        try {
          chats = found?.chats ? JSON.parse(found.chats) : [];
        } catch {
          chats = [];
        }
        return Response.json({ chats: await authorizedChats(context,user,chats) }, { headers: { "cache-control": "no-store" } });
      },
      PUT: async ({ request, context }) => {
        const user = await currentUser(context);
        if (!user) return unauthorized();
        const body = await readJson(request, 2000000);
        if (!body || !Array.isArray(body.chats)) return badRequest();
        // images attached in chats stay on the device; only the text history is kept
        const chats = (await authorizedChats(context,user,body.chats)).map((c) => ({
          id:c.id,ws:c.ws,agent:AGENT_KEYS.includes(c.agent)?c.agent:'chat',title:String(c.title||'').slice(0,100),ts:Number(c.ts),
          msgs:c.msgs.slice(-60).filter(m=>m&&['u','a'].includes(m.r)).map(m=>({r:m.r,t:String(m.t||''),secs:m.secs,steps:Array.isArray(m.steps)?m.steps:[],err:m.err})),
        }));
        let text = JSON.stringify(chats);
        while (text.length > MAX_BYTES && chats.length > 1) {
          chats.pop();
          text = JSON.stringify(chats);
        }
        if(text.length>MAX_BYTES)return badRequest('Conversation too long.');
        const { db, found } = await archive(context, user);
        if (found) await db.update(found.id, { chats: text });
        else await db.create({ user_id: user.id, chats: text });
        return Response.json({ ok: true });
      },
    },
  },
});