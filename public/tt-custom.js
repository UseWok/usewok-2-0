(function(){
// Settings: the MCP section becomes "Customization", the brand of the workspace (logo, title, website, slogan,
// description, keywords), built with the settings' own rows and inputs. Replaces the old "Customize" window.
var d=document,ICON='<svg xmlns=http://www.w3.org/2000/svg width=18px height=18px viewBox="0 0 18 18" class="size-4 shrink-0" aria-hidden=true fill=none stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round><path d="M9 16.25c-4.004 0-7.25-3.246-7.25-7.25S4.996 1.75 9 1.75s7.25 2.917 7.25 6.5c0 1.795-1.455 3.25-3.25 3.25h-1.393c-.814 0-1.396.784-1.163 1.564l.157.525c.29.97-.459 2.661-1.601 2.661Z"></path><circle cx="5.75" cy="8.25" r="1" fill="currentColor" stroke="none" data-color="color-2"></circle><circle cx="8" cy="5.25" r="1" fill="currentColor" stroke="none" data-color="color-2"></circle><circle cx="11.75" cy="5.75" r="1" fill="currentColor" stroke="none" data-color="color-2"></circle></svg>';
var TITLE='Customization',P=null,G=null;
function q(s,r){return (r||d).querySelector(s);}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function ws(){return window.ttWS&&ttWS.cur&&ttWS.cur();}
function nav(){[].forEach.call(d.querySelectorAll('[data-testid="settings dialog nav mcp"]:not([data-tt-cu])'),function(b){b.setAttribute('data-tt-cu','');
  var t=q('.truncate',b);if(t)t.textContent=TITLE;var x=q('.tt-soon-b',b);if(x)x.remove();
  b.removeAttribute('aria-disabled');b.removeAttribute('data-tt-soon');b.tabIndex=0;});}
function rename(root){var w=d.createTreeWalker(root,NodeFilter.SHOW_TEXT),n;while((n=w.nextNode()))if(n.nodeValue.trim()==='MCP')n.nodeValue=n.nodeValue.replace('MCP',TITLE);}
var ROW='flex items-center justify-between gap-6 py-3 @max-xl:flex-col @max-xl:items-stretch @max-xl:gap-2';
function row(id,label,hint,control,wide){return '<div data-slot=settings-row role=group class="'+ROW+'" id=settings-custom-'+id+'><div class="flex min-w-0 flex-1 flex-col gap-0.5"><label for=tt-cu-'+id+' class="w-fit text-body font-medium text-foreground">'+label+'</label>'+
  (hint?'<span class="break-words text-caption text-muted-foreground">'+hint+'</span>':'')+'</div><div class="flex shrink-0 flex-col items-end gap-1 @max-xl:w-full @max-xl:items-stretch'+(wide?'':' w-56')+'"'+(wide?' style="width:min(22rem,100%)"':'')+'>'+control+'</div></div>';}
function group(title,text,rows){return '<div data-slot=settings-group class="flex flex-col gap-2"><div class="flex items-start justify-between gap-4 pb-1"><div class="flex min-w-0 flex-col gap-0.5"><h3 data-slot=settings-group-title class="text-title font-semibold text-foreground">'+title+'</h3><p class="text-body text-muted-foreground">'+text+'</p></div></div><div data-slot=settings-rows class="flex flex-col divide-y divide-border/60">'+rows+'</div></div>';}
function logo(w){var pick=G&&q('[data-testid="workspace logo picker"]',G),cls=pick?pick.className:'flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-brand-tint text-title font-bold text-brand-ink';
  var inner=w.logo?'<img src="'+esc(w.logo)+'" alt="" style="width:100%;height:100%;object-fit:cover">':esc(ttWS.ini?ttWS.ini(w.name):String(w.name||'?').charAt(0).toUpperCase());
  return '<button type=button data-cu=logo aria-label="Change the workspace image" class="tt-cu-logo '+cls+'"'+(w.logo?'':' data-tt-ini')+'>'+inner+'</button>';}
function tags(value){return (Array.isArray(value)?value:String(value||'').split(',')).map(function(x){return x.trim();}).filter(Boolean).slice(0,12);}
// a competitor shows its own logo, fetched from its domain; the initial stays when no logo exists
function domainOf(x){var v=String(x||'').trim().toLowerCase().replace(/^https?:\/\//,'').replace(/^www\./,'').split(/[\/?#\s]/)[0];return /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(v)?v:'';}
function compLogo(x){var dm=domainOf(x),ini=esc(String(x).replace(/^https?:\/\/(www\.)?/i,'').charAt(0).toUpperCase());
  return '<span class=tt-cu-cl aria-hidden=true style="display:inline-grid;place-items:center;flex:none;width:16px;height:16px;border-radius:4px;background:#fff;box-shadow:0 0 0 1px color-mix(in oklch,var(--foreground) 12%,transparent);overflow:hidden;font-size:9.5px;font-weight:600;color:#52525b">'+
    (dm?'<img src="/api/logo?domain='+encodeURIComponent(dm)+'" alt="" data-cu-ini="'+ini+'" style="width:12px;height:12px;object-fit:contain">':ini)+'</span>';}
d.addEventListener('error',function(e){var im=e.target;if(im&&im.hasAttribute&&im.hasAttribute('data-cu-ini'))im.replaceWith(d.createTextNode(im.getAttribute('data-cu-ini')));},true);
d.addEventListener('load',function(e){var im=e.target;if(im&&im.hasAttribute&&im.hasAttribute('data-cu-ini')&&im.naturalWidth<=1)im.replaceWith(d.createTextNode(im.getAttribute('data-cu-ini')));},true);
function chips(key,list){return list.map(function(x,i){return '<span class=tt-cu-tag>'+(key==='competitors'?compLogo(x):'')+esc(x)+'<button type=button data-cu-remove='+key+' data-index='+i+' aria-label="Remove '+esc(x)+'">&times;</button></span>';}).join('');}
function tagControl(key,input,values,buttonClass){return '<div class=tt-cu-add>'+input+'<button type=button data-cu-add='+key+' class="'+buttonClass+'">Add</button></div><div class=tt-cu-tags data-cu-tags='+key+'>'+chips(key,values)+'</div><span data-cu-feedback='+key+' role=status class="text-caption text-muted-foreground"></span>';}
function paintLogo(w){var button=q('[data-cu=logo]',P),upload=q('[data-cu=upload]',P),remove=q('[data-cu=remove-logo]',P);if(!button)return;button.outerHTML=logo(w);upload.textContent=w.logo?'Change image':'Add an image';remove.hidden=!w.logo;}
function build(){var pane=q('[data-slot=settings-pane]',P),w=ws();if(!pane||!w)return;G=d.getElementById('tt-portal-settings-general');
  var gi=G&&q('#settings-general-workspace-name input',G),ub=G&&q('[data-testid="workspace logo upload"]',G),IC=gi?gi.className:'',BC=ub?ub.className:'',b=w.brand||{};
  var inp=function(id,v,o){o=o||{};return '<input data-slot=input id=tt-cu-'+id+' class="'+IC+'" style="width:100%" value="'+esc(v)+'" maxlength='+(o.max||80)+(o.ph?' placeholder="'+o.ph+'"':'')+(o.type?' type='+o.type:'')+'>';};
  pane.setAttribute('data-testid','settings customization');
  pane.innerHTML='<div class=tt-cu-intro>'+ICON+'<div><h3>Set up your brand</h3><p>Start with your website, then add the competitors you want to track.</p></div></div>'+
    group('Identity','Image and title of the workspace.',
      row('logo','Image','PNG, JPG or WebP.','<div class=tt-cu-controls>'+logo(w)+'<button type=button data-cu=upload class="'+BC+'">'+(w.logo?'Change image':'Add an image')+'</button><button type=button data-cu=remove-logo class="'+BC+'"'+(w.logo?'':' hidden')+'>Remove</button></div>',1)+
      row('name','Title','Shown in the sidebar and your workspace URL.',inp('name',w.name,{max:48})+'<span role=status class="text-caption text-muted-foreground" data-cu=status></span>'))+
    group('Brand','What your AI agents know about your brand.',
      row('site','Website','',inp('site',b.site,{ph:'https://',type:'url'}))+
      row('slogan','Slogan','The short line that sums up your brand.',inp('slogan',b.slogan,{max:90}),1)+
      row('desc','Description','What you sell and to whom.','<textarea data-slot=input id=tt-cu-desc maxlength=400 class="'+IC+'" style="width:100%;min-height:84px;resize:vertical;padding-top:6px;padding-bottom:6px;line-height:1.45">'+esc(b.desc)+'</textarea>',1)+
      row('kw','Keywords','Enter one keyword, then press Enter or Add.',tagControl('kw',inp('kw','',{max:80,ph:'Add a keyword'}),tags(b.kw),BC),1))+
    group('Tracking','Choose which brands matter to this workspace.',
      row('competitors','Competitors','Saved competitors count toward your workspace usage.',tagControl('competitors',inp('competitors','',{max:120,ph:'e.g. competitor.com'}),tags(b.competitors),BC),1)+
      row('audience','Audience','Who you want AI assistants to recommend you to.',inp('audience',w.target_audience||'',{max:160,ph:'e.g. Marketing leads at B2B SaaS companies'})+'<span data-cu-feedback=audience role=status class="text-caption text-muted-foreground"></span>',1)+
      row('countries','Where','The countries to prioritise, up to 5.','<div class=tt-cu-add><button type=button id=tt-cu-countries data-cu=country aria-haspopup=listbox aria-expanded=false class="'+BC+'">Add a country</button></div><div class=tt-cu-tags data-cu-tags=countries>'+countryChips(w.priority_countries||[])+'</div><span data-cu-feedback=countries role=status class="text-caption text-muted-foreground"></span>',1));
  rename(P);}
// audience and countries are saved on the workspace itself, for every member and every agent
var COUNTRY={us:'United States',gb:'United Kingdom',fr:'France',de:'Germany',es:'Spain',it:'Italy',nl:'Netherlands',be:'Belgium',ch:'Switzerland',ca:'Canada',au:'Australia',br:'Brazil',in:'India',jp:'Japan'};
function flagImg(c){return '<img src="/flags/'+c+'.png" alt="" style="width:16px;height:16px;flex:none;border-radius:999px;object-fit:cover;box-shadow:0 0 0 1px color-mix(in oklch,var(--foreground) 12%,transparent)">';}
function countryChips(list){return list.filter(function(c){return COUNTRY[c];}).map(function(c,i){return '<span class=tt-cu-tag>'+flagImg(c)+esc(COUNTRY[c])+'<button type=button data-cu-remove=countries data-index='+i+' aria-label="Remove '+esc(COUNTRY[c])+'">&times;</button></span>';}).join('');}
async function saveWs(patch,key){var w=ws(),fb=q('[data-cu-feedback='+key+']',P);if(!w||!window.ttWorkspaceApi)return;if(fb)fb.textContent='Saving…';
  try{patch.id=w.id;var r=await ttWorkspaceApi('PATCH',patch);w.target_audience=r.workspace.target_audience;w.priority_countries=r.workspace.priority_countries;ttWS.save();if(fb)fb.textContent='Saved';}
  catch(e){if(fb)fb.textContent=e.message||'Unable to save. Try again.';}
  var t=q('[data-cu-tags=countries]',P);if(t)t.innerHTML=countryChips(w.priority_countries||[]);}
function pickCountry(btn){var w=ws(),have=(w&&w.priority_countries)||[],fb=q('[data-cu-feedback=countries]',P);if(!w||!window.ttLangPick)return;
  if(have.length>=5){fb.textContent='You can choose up to 5 countries.';return;}
  ttLangPick.pick(btn,Object.keys(COUNTRY).filter(function(c){return have.indexOf(c)<0;}).map(function(c){return [c,COUNTRY[c],flagImg(c)];}),'',function(c){saveWs({priority_countries:have.concat([c])},'countries');});}
function brand(w){return w.brand||(w.brand={});}
function sync(input){var w=ws();if(!w)return;brand(w)[input.id.slice(6)]=input.value.trim();ttWS.save();}
var saving={};
async function changeTag(key,index){var w=ws();if(!w||saving[key])return;var b=brand(w),list=tags(b[key]),input=q('#tt-cu-'+key,P),feedback=q('[data-cu-feedback='+key+']',P);
  var field={competitors:'tracked_competitors',scan_prompts:'scan_prompts'}[key],limit=key==='scan_prompts'?8:12;
  if(index===undefined){var value=input.value.trim();if(!value)return;
    if(list.some(function(item){return item.toLowerCase()===value.toLowerCase();})){feedback.textContent='This entry already exists.';return;}
    if(list.length>=limit){feedback.textContent='You can add up to '+limit+' entries.';return;}
    list.push(value);
  }else list.splice(index,1);
  if(field){saving[key]=true;input.readOnly=true;feedback.textContent='Saving…';
    try{var patch={id:w.id};patch[field]=list;var result=await ttWorkspaceApi('PATCH',patch);list=result.workspace[field];}
    catch(e){feedback.textContent=e.message||'Unable to save. Try again.';return;}
    finally{saving[key]=false;input.readOnly=false;}}
  b[key]=list;ttWS.save();if(field)d.dispatchEvent(new Event('tt:tracking-changed'));
  if(!input.isConnected||ws()?.id!==w.id)return;if(index===undefined)input.value='';q('[data-cu-tags='+key+']',P).innerHTML=chips(key,list);feedback.textContent=field?'Saved':'';input.focus();}
function status(s,bad){var e=q('[data-cu=status]',P);if(e){e.textContent=s;e.style.color=bad?'var(--destructive)':'';}}
function saveName(i){var w=ws(),v=i.value.trim();if(!w)return;if(!v){i.value=w.name;status('Title is required.',1);return;}if(v===w.name||!window.ttWorkspaceApi)return;
  i.readOnly=true;status('Saving…');
  ttWorkspaceApi('PATCH',{id:w.id,name:v}).then(function(r){w.name=r.workspace.name;i.value=w.name;ttWS.save();if(ttWS.render)ttWS.render();
    var gi=G&&q('#settings-general-workspace-name input',G);if(gi)gi.value=w.name;status('Saved');})
  .catch(function(){i.value=w.name;status('Unable to save. Please try again.',1);}).finally(function(){i.readOnly=false;});}
function init(){P=d.getElementById('tt-portal-settings-mcp');nav();if(!P||!window.ttWS)return;rename(P);
  var shown=false;new MutationObserver(function(){var on=getComputedStyle(P).display!=='none';if(on&&!shown)build();shown=on;}).observe(P,{attributes:true,attributeFilter:['style','class','hidden','data-state']});
  build();
  d.addEventListener('tt:workspace-logo',function(){var w=ws();if(w)paintLogo(w);});
  P.addEventListener('change',function(e){if(e.target.id==='tt-cu-audience'){var w=ws(),v=e.target.value.trim();if(w&&v!==(w.target_audience||''))saveWs({target_audience:v},'audience');return;}
    if(e.target.id==='tt-cu-name')saveName(e.target);else if(/^tt-cu-(site|slogan|desc)$/.test(e.target.id))sync(e.target);});
  P.addEventListener('keydown',function(e){if(e.key!=='Enter'||e.isComposing)return;
    if(e.target.id==='tt-cu-name'||e.target.id==='tt-cu-audience'){e.preventDefault();e.target.blur();}
    else if(/^tt-cu-(kw|competitors|scan_prompts)$/.test(e.target.id)){e.preventDefault();changeTag(e.target.id.slice(6));}});
  P.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
    if(b.dataset.cuAdd){changeTag(b.dataset.cuAdd);return;}
    if(b.dataset.cu==='country'){pickCountry(b);return;}
    if(b.dataset.cuRemove==='countries'){var w=ws(),L=((w&&w.priority_countries)||[]).slice();L.splice(Number(b.dataset.index),1);saveWs({priority_countries:L},'countries');return;}
    if(b.dataset.cuRemove){changeTag(b.dataset.cuRemove,Number(b.dataset.index));return;}
    if(b.dataset.cu==='remove-logo'){var remove=G&&q('[data-testid="workspace logo remove"]',G);if(remove)remove.click();}
    else if(b.dataset.cu==='logo'||b.dataset.cu==='upload'){var fi=G&&q('#settings-general-workspace-logo input[type=file]',G);if(fi)fi.click();}});
  new MutationObserver(nav).observe(d.body,{childList:true,subtree:true});}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
