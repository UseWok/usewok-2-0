import { createFileRoute } from "@tanstack/react-router";
import { badRequest, currentUser, readJson, unauthorized } from "@/lib/account.server";
import { canManage, membership } from "@/lib/workspace.server";
import { publishArticle } from '@/lib/cms-publish.server';
import { approveContent, clearDemo, contentBodies, contentBody, loadStrategist, moveToFolder, ownsContent, setReview, unpublishContent, visibleFolders } from "@/lib/strategist.server";
import { clearExplorerDemo } from "@/lib/explorer-demo.server";
import {isPreview,sampleAudits} from '@/lib/workspace-preview.server';
import {sampleStrategy} from '@/lib/strategist.server';
const folderIcon = (v) => (typeof v === "string" && /^[a-z0-9-]{1,32}$/.test(v) ? v : "");
const NO_STORE = { headers: { "cache-control": "no-store" } };
const notFound = () => Response.json({ error: "Workspace not found." }, { status: 404 });
const forbidden = () => Response.json({ error: "Only workspace owners and admins can do this." }, { status: 403 });

// Strategist data of one workspace. The workspace id from the browser is only used after checking that the
// caller belongs to it; any other workspace answers 404.
export const Route = createFileRoute("/api/strategist")({
  server: {
    handlers: {
      GET: async ({ request, context }) => {
        const user = await currentUser(context);
        if (!user) return unauthorized();
        const params = new URL(request.url).searchParams;
        let m = await membership(context, user, params.get("ws"));
        // a workspace id kept by the browser from an earlier session: the caller's first workspace answers instead of a 404
        if (!m && !params.has("content") && !params.has("bodies")) {
          const [first] = await context.getBase44().asServiceRole.entities.WorkspaceMember.filter({ user_id: user.id }, "created_date", 1);
          if (first) m = await membership(context, user, first.workspace_id);
        }
        if (!m) return notFound();
        if(isPreview(request,user)){
          const sample=await sampleStrategy(m.workspace,params,sampleAudits());
          return sample?Response.json(sample,NO_STORE):notFound();
        }
        // texts of the first contents of the list, fetched ahead of a click
        if (params.has("bodies")) {
          const bodies = await contentBodies(context, m.workspace, String(params.get("bodies") || "").split(",").slice(0, 16));
          return Response.json({ bodies }, NO_STORE);
        }
        // one content's text, asked for when the content opens
        if (params.has("content")) {
          const doc = await contentBody(context, m.workspace, params.get("content"));
          return doc ? Response.json(doc, NO_STORE) : Response.json({ error: "Content not found." }, { status: 404 });
        }
        const data = await loadStrategist(context, m.workspace);
        return Response.json({ ...data, folders: visibleFolders(m.workspace), canManage: canManage(m.role) }, NO_STORE);
      },
      POST: async ({ request, context }) => {
        const user = await currentUser(context);
        if (!user) return unauthorized();
        if(isPreview(request,user))return forbidden();
        const body = await readJson(request, 18000);
        if (!body || typeof body.action !== "string") return badRequest();
        const m = await membership(context, user, body.ws);
        if (!m) return notFound();
        const ws = m.workspace;
        if (body.action === 'publish-cms' || body.action === 'check-live') {
          if (!canManage(m.role)) return forbidden();
          const result = await publishArticle(context,m,{id:body.id,provider:body.provider,publicUrl:body.url,verifyOnly:body.action==='check-live'});
          if(result.error)return badRequest(result.error);
          return Response.json({...(await loadStrategist(context,ws)),folders:visibleFolders(ws),canManage:true,notice:result.notice},NO_STORE);
        }
        if (body.action === "approve") {
          if (!(await approveContent(context, ws, body.id))) return badRequest("This content is not waiting for approval.");
        } else if (body.action === "review") {
          if (!canManage(m.role)) return forbidden();
          await setReview(context, ws, body.on === true, Number(body.hours));
        } else if (body.action === "clear-demo") {
          if (!canManage(m.role)) return forbidden();
          await clearDemo(context, ws);
          await clearExplorerDemo(context.getBase44().asServiceRole.entities, ws.id);
        } else if (body.action === 'folder-update') {
          const list=ws.content_folders||[], ids=new Set(Array.isArray(body.ids)?body.ids:[body.id]);
          if(!ids.size||ids.size>30||[...ids].some(id=>!list.some(f=>f.id===id&&f.name)))return badRequest('Folder not found.');
          const patch={edited:new Date().toISOString()};
          for(const key of ['favorite','archived'])if(typeof body[key]==='boolean')patch[key]=body[key];
          if(typeof body.description==='string')patch.description=body.description.trim().slice(0,2000);
          if(typeof body.name==='string'&&body.name.trim())patch.name=body.name.trim().slice(0,40);
          if(folderIcon(body.icon))patch.icon=body.icon;
          if(typeof body.parent==='string'){
            const seen=new Set(ids);let cursor=body.parent;
            while(cursor){const f=list.find(x=>x.id===cursor&&x.name);if(!f||seen.has(cursor))return badRequest('Choose a different parent folder.');seen.add(cursor);cursor=f.parent;}
            patch.parent=body.parent;
          }
          ws.content_folders=list.map(f=>ids.has(f.id)?{...f,...patch}:f);
          await context.getBase44().asServiceRole.entities.Workspace.update(ws.id,{content_folders:ws.content_folders});
        } else if (body.action === "folder") {
          const name = typeof body.name === "string" ? body.name.trim().slice(0, 40) : "";
          const list = ws.content_folders || [];
          if (!name || list.length >= 30) return badRequest("Choose a folder name.");
          // created from a content's menu: the folder holds that content only (taken out of its previous folder)
          const withContent = typeof body.id === "string" && (await ownsContent(context, ws, body.id));
          const rest = withContent ? list.map((f) => ({ ...f, content_ids: (f.content_ids || []).filter((x) => x !== body.id) })) : list;
          const icon = folderIcon(body.icon);
          const plain = withContent || body.empty === true;
          // the browser may pick the id so the folder shows at once; any clash falls back to a fresh one
          const askedId = typeof body.fid === "string" && /^[a-z0-9]{8}$/.test(body.fid) && !list.some((f) => f.id === body.fid) ? body.fid : "";
          const parent=list.find(f=>f.id===body.parent&&f.name)?.id||'';
          const original=list.find(f=>f.id===body.duplicate&&f.name);
          ws.content_folders = [...rest, { id: askedId || crypto.randomUUID().slice(0, 8), name, parent, description:typeof body.description==='string'?body.description.trim().slice(0,2000):'', edited:new Date().toISOString(),query:original?.query||(plain?'':name),content_ids:original?.content_ids||(withContent?[body.id]:[]),...(icon?{icon}:{}) }];
          await context.getBase44().asServiceRole.entities.Workspace.update(ws.id, { content_folders: ws.content_folders });
        } else if (body.action === "folder-rename") {
          const name = typeof body.name === "string" ? body.name.trim().slice(0, 40) : "";
          const id = typeof body.id === "string" ? body.id : "";
          const icon = folderIcon(body.icon);
          if (!name || !(ws.content_folders || []).some((f) => f.id === id && f.name)) return badRequest("This folder no longer exists.");
          ws.content_folders = (ws.content_folders || []).map((f) => (f.id === id ? { ...f, name, ...(icon ? { icon } : {}) } : f));
          await context.getBase44().asServiceRole.entities.Workspace.update(ws.id, { content_folders: ws.content_folders });
        } else if (body.action === "folder-set") {
          // the exact contents of one folder, chosen in its Manage window; each content stays in one folder only
          const id = typeof body.id === "string" ? body.id : "";
          if (!(ws.content_folders || []).some((f) => f.id === id && f.name)) return badRequest("This folder no longer exists.");
          const asked = Array.isArray(body.ids) ? body.ids.filter((x) => typeof x === "string").slice(0, 500) : [];
          const owned = asked.length ? await context.getBase44().asServiceRole.entities.Content.filter({ workspace_id: ws.id, id: { $in: asked } }) : [];
          const ids = owned.map((c) => c.id);
          ws.content_folders = (ws.content_folders || []).map((f) => (f.id === id ? { ...f, query: "", content_ids: ids } : { ...f, content_ids: (f.content_ids || []).filter((x) => !ids.includes(x)) }));
          await context.getBase44().asServiceRole.entities.Workspace.update(ws.id, { content_folders: ws.content_folders });
        } else if (body.action === "folder-move") {
          const next = await moveToFolder(context, ws, body.id, typeof body.folder === "string" ? body.folder : "");
          if (!next) return badRequest("This folder no longer exists.");
          ws.content_folders = next;
        } else if (body.action === "unpublish") {
          if (!canManage(m.role)) return forbidden();
          if (!(await unpublishContent(context, ws, body.id))) return badRequest("Only a published content can be unpublished.");
        } else if (body.action === "folder-delete") {
          const folders=ws.content_folders||[],ids=new Set(Array.isArray(body.ids)?body.ids:[body.id]);
          if(!ids.size||ids.size>30||[...ids].some(id=>typeof id!=='string'||!folders.some(f=>f.id===id&&f.name)))return badRequest('Folder not found.');
          ws.content_folders=folders.flatMap(f=>ids.has(f.id)?(f.id.startsWith('demo-')?[{id:f.id,name:'',query:'',content_ids:[]}]:[]):[ids.has(f.parent)?{...f,parent:''}:f]);
          await context.getBase44().asServiceRole.entities.Workspace.update(ws.id, { content_folders: ws.content_folders });
        } else return badRequest();
        // folder changes are already shown in the browser: answer with the folders only, without reloading every record
        if (body.lite === true && body.action.startsWith("folder")) return Response.json({ folders: visibleFolders(ws), canManage: canManage(m.role) }, NO_STORE);
        return Response.json({ ...(await loadStrategist(context, ws)), folders: visibleFolders(ws), canManage: canManage(m.role) }, NO_STORE);
      },
    },
  },
});