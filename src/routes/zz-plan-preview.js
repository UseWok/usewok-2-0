import { createFileRoute } from "@tanstack/react-router";
import { serveStaticPage } from "@/lib/static-page";
import { WORKSPACE_PAGE } from "@/lib/workspace-page";

// Temporary visual check of gated pages without the sign-in gate.
export const Route = createFileRoute("/zz-plan-preview")({
  server: {
    handlers: {
      GET: async ({ request, context }) => {
        const ws = new URL(request.url).searchParams.get("p") === "ws";
        const res = ws
          ? await serveStaticPage(request, "/workspace.html", { ...WORKSPACE_PAGE, version: "zz" })
          : await serveStaticPage(request, "/onboarding-plan.html", { version: "zz" });
        let html = (await res.text())
          .replace(/<script src="?\/(tt-gate|tt-session|usewok-session)\.js[^>]*><\/script>/g, "")
          .replace(/<html([^>]*)>/i, "<html$1><script>window.ttAuthReady=Promise.resolve({answers:{},step:4,completed:true,user:{id:'zz',email:'zz@x.com'}});window.ttSession=function(){return {access_token:'x',user:{id:'zz'}}};window.ttToken=function(){return 'x'};</script>");
        const stWs = import.meta.env.DEV ? new URL(request.url).searchParams.get("st") : null;
        if (stWs) {
          const { loadStrategist, ensureExampleFolder, visibleFolders } = await import("@/lib/strategist.server");
          const w = await context.getBase44().asServiceRole.entities.Workspace.get(stWs);
          if (new URL(request.url).searchParams.get("reseed")) await (await import("@/lib/strategist.server")).seedDemo(context, w, "");
          const { homeMetricsPayload } = await import("@/lib/home-metrics-payload.server");
          const sd = await loadStrategist(context, w);
          await ensureExampleFolder(context, w, sd.contents);
          const data = JSON.stringify({ ...sd, folders: visibleFolders(w), canManage: true }).replace(/</g, "\\u003c");
          const hm = JSON.stringify(await homeMetricsPayload(context, w, { profile: null, isAdmin: true })).replace(/</g, "\\u003c");
          const { homeCardsPayload } = await import("@/lib/home-cards.server");
          const hc = JSON.stringify(await homeCardsPayload(context, w.id)).replace(/</g, "\\u003c");
          html = html.replace(/<html([^>]*)>/i, `<html$1><script>(function(){var D=${data},H=${hm},C=${hc},f=window.fetch;window.fetch=function(u,o){if(String(u).indexOf('/api/home-cards')===0)return Promise.resolve(new Response(JSON.stringify(C),{status:200,headers:{'content-type':'application/json'}}));if(String(u).indexOf('/api/strategist')===0)return Promise.resolve(new Response(JSON.stringify(D),{status:200,headers:{'content-type':'application/json'}}));if(String(u).indexOf('/api/home-metrics')===0)return Promise.resolve(new Response(JSON.stringify(H),{status:200,headers:{'content-type':'application/json'}}));return f.apply(this,arguments);};setInterval(function(){if(window.ttWS&&!(ttWS.cur&&ttWS.cur()&&ttWS.cur().id==='${w.id}')){ttWS.cur=function(){return {id:'${w.id}',name:'Demo',slug:'demo'};};}},50);})();</script>`);
        }
        if (stWs) html += `<script>window.onerror=function(m,s,l,c,e){(window.__errs=window.__errs||[]).push(m+' @'+s+':'+l);};setTimeout(function(){var S=window.ttST&&ttST.S,p=document.createElement('pre');p.style.cssText='position:fixed;bottom:0;left:90px;right:0;z-index:99999;background:#000;color:#0f0;font-size:11px;max-height:300px;overflow:auto;white-space:pre-wrap';p.textContent=JSON.stringify({hits:window.__hits,pop:!!document.querySelector('.tt-st2-pop'),popH:(document.querySelector('.tt-st2-pop>*')||{offsetHeight:-1}).offsetHeight,st:!!window.ttST,tabs:window.ttST&&Object.keys(ttST.tabs),ws:S&&S.ws,busy:S&&S.busy,err:S&&S.error,n:S&&S.data&&S.data.contents.length,cur:window.ttWS&&ttWS.cur&&ttWS.cur(),errs:window.__errs});document.body.appendChild(p);},10000)</script>`;
        if (new URL(request.url).searchParams.get("light")) html += `<script>setInterval(function(){var H=document.documentElement;if(!H.classList.contains('dark'))return;H.classList.remove('dark');H.classList.add('light');H.style.colorScheme='light';},300)</script>`;
        const drag = import.meta.env.DEV ? new URL(request.url).searchParams.get("drag") : null;
        if (drag) html += `<script>setTimeout(function(){var th=document.querySelector(${JSON.stringify(drag)});if(!th)return;var r=th.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,o={bubbles:true,button:0,pointerId:1,clientX:x,clientY:y};th.dispatchEvent(new PointerEvent('pointerdown',o));var i=0,t=setInterval(function(){i++;window.dispatchEvent(new PointerEvent('pointermove',{bubbles:true,pointerId:1,clientX:x+i*8,clientY:y}));if(i>=+(new URL(location.href).searchParams.get('steps')||30))clearInterval(t);},16);},9000)</script>`;
        const modal = new URL(request.url).searchParams.get("modal");
        if (modal) html += `<script>setTimeout(function(){window.ttGo&&ttGo({modal:${JSON.stringify(modal.replace(/[^a-z-]/g, ""))}});},6000)</script>`;
        const click = new URL(request.url).searchParams.get("click");
        const sel = import.meta.env.DEV ? new URL(request.url).searchParams.get("sel") : null;
        if (sel) html += `<script>(function(){var L=${JSON.stringify(sel.split("|")).replace(/</g, "\\u003c")},i=0;function nx(){if(i>=L.length)return;var s=L[i++],ty=s.charAt(0)==='~'?'hover':s.charAt(0)==='!'?'ctx':s.charAt(0)==='='?'type':'click';if(ty!=='click')s=s.slice(1);if(ty==='type'){var p=s.split('::'),el=document.querySelector(p[0]);if(el){el.focus();el.value=p[1]||'';el.dispatchEvent(new Event('input',{bubbles:true}));}}else{var b=document.querySelector(s);if(b){var r=b.getBoundingClientRect(),o={bubbles:true,cancelable:true,clientX:r.left+r.width/2,clientY:r.top+r.height/2,pointerType:'mouse',button:ty==='ctx'?2:0},hit=document.elementFromPoint(o.clientX,o.clientY);(window.__hits=window.__hits||[]).push(s+' => '+(hit?(hit.tagName+'.'+String(hit.className&&hit.className.baseVal!=null?hit.className.baseVal:hit.className).slice(0,60)+' testid='+(hit.closest('[data-testid]')||{getAttribute:function(){return ''}}).getAttribute('data-testid')+' inside='+b.contains(hit)):'none'));if(hit&&!b.contains(hit)&&!new URL(location.href).searchParams.get('direct'))b=hit;if(ty==='hover'){b.dispatchEvent(new PointerEvent('pointerover',o));b.dispatchEvent(new PointerEvent('pointermove',o));b.dispatchEvent(new MouseEvent('mouseover',o));}else if(ty==='ctx'){b.dispatchEvent(new PointerEvent('pointerdown',o));b.dispatchEvent(new MouseEvent('contextmenu',o));}else{b.dispatchEvent(new PointerEvent('pointerdown',o));b.dispatchEvent(new MouseEvent('mousedown',o));b.focus&&b.focus();b.dispatchEvent(new PointerEvent('pointerup',o));b.dispatchEvent(new MouseEvent('mouseup',o));b.dispatchEvent(new MouseEvent('click',o));}}}setTimeout(function(){window.__hits&&window.__hits.push('  open='+!!document.querySelector('.tt-st2-pop')+' h='+((document.querySelector('.tt-st2-pop>*')||{}).offsetHeight||0));},400);setTimeout(nx,900);}setTimeout(nx,+(new URL(location.href).searchParams.get("delay")||8000));})();</script>`;
        const extra = click ? `<script>setTimeout(function(){var b=document.querySelector('[data-testid="${click.replace(/[^a-z ]/g, "")}"]');if(b)b.click();},+(new URL(location.href).searchParams.get("delay")||3500))</script>` : "";
        return new Response(html + extra, { headers: { "content-type": "text/html; charset=utf-8" } });
      },
    },
  },
});