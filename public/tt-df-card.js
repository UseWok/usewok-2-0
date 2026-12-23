(function(){
// Defense: the result widget ("Delivered"). One design for everything an agent hands back: a scan and its results,
// a draft, a content published, a content waiting for your review, an alert. Its buttons open the content preview
// (the Strategist's own drawer), approve a content or open the mission's workflow.
if(window.ttDfCard)return;
var MD=window.ttDfModel;
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function S(p){return '<svg xmlns=http://www.w3.org/2000/svg width=18 height=18 viewBox="0 0 18 18" fill=none stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round aria-hidden=true>'+p+'</svg>';}
var IC={flow:S('<rect x="1.75" y="2.25" width="6" height="4.5" rx="1.5"/><rect x="10.25" y="11.25" width="6" height="4.5" rx="1.5"/><path d="M4.75 6.75v3a2 2 0 0 0 2 2h3.5"/>'),
  eye:S('<path d="M1.75 9S4.5 3.75 9 3.75 16.25 9 16.25 9 13.5 14.25 9 14.25 1.75 9 1.75 9z"/><circle cx="9" cy="9" r="2.25"/>'),
  check:S('<path d="M14.75 5.25L7.25 12.75 3.5 9"/>'),doc:S('<path d="M10.25 2.25H5.5A1.5 1.5 0 0 0 4 3.75v10.5a1.5 1.5 0 0 0 1.5 1.5h7a1.5 1.5 0 0 0 1.5-1.5V6z"/><path d="M10.25 2.25V6H14"/>')};
function hm(t){return t?new Date(t).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}):'';}
function day(t){var x=new Date(t),n=new Date(),y=new Date(n);y.setDate(n.getDate()-1);return x.toDateString()===n.toDateString()?'Today':x.toDateString()===y.toDateString()?'Yesterday':x.toLocaleDateString('en-US',{month:'short',day:'numeric'});}
function ago(t){var s=Math.max(0,(Date.now()-t)/1e3);return s<60?'just now':s<3600?Math.round(s/60)+' min ago':s<86400?Math.round(s/3600)+' h ago':Math.round(s/86400)+' d ago';}
function ord(n){return n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th');}
function logos(L,max){L=(L||[]).filter(function(c){return c&&c.img;});var seen={};L=L.filter(function(c){if(seen[c.img])return false;seen[c.img]=1;return true;});
  return L.length?'<span class=tt-dfk-lg>'+L.slice(0,max||5).map(function(c){return '<img src="'+esc(c.img)+'" alt="'+esc(c.label)+'" title="'+esc(c.label)+'" loading=lazy decoding=async>';}).join('')+(L.length>(max||5)?'<em>+'+(L.length-(max||5))+'</em>':'')+'</span>':'';}
function chips(m){var o=[];(m.steps||[]).forEach(function(s){(s.chips||[]).forEach(function(c){o.push(c);});});return o;}
function btn(attr,icon,label,ghost){return '<button type=button class="tt-dfs-go'+(ghost?' tt-dfs-go-s':'')+'" '+attr+' title="'+esc(label)+'">'+icon+'<span>'+esc(label)+'</span></button>';}
function thumb(c){return '<span class=tt-dfk-th'+(c&&c.image_url?' data-img':'')+'>'+(c&&c.image_url?'<img src="'+esc(c.image_url)+'" alt="" loading=lazy decoding=async>':IC.doc)+'</span>';}
function box(o){return '<div class=tt-dfs-card'+(o.tone?' data-tone='+o.tone:'')+'>'+(o.lead||'')+'<div class=tt-dfs-card-t>'+(o.label?'<span class="text-caption text-muted-foreground">'+esc(o.label)+'</span>':'')+'<b class="text-body">'+esc(o.title)+'</b>'+
  (o.meta?'<span class="tt-dfk-meta text-caption text-muted-foreground">'+o.meta+'</span>':'')+'</div>'+(o.acts?'<div class=tt-dfk-acts>'+o.acts+'</div>':'')+'</div>';}
// a pass of the day: "2nd scan today"
function pass(model,m){var t=new Date(m.start).toDateString(),n=model.all.filter(function(x){return x.agent===m.agent&&x.status!=='scheduled'&&new Date(x.start).toDateString()===t&&x.start<=m.start;}).length;
  return ord(n)+' pass '+(day(m.start)==='Today'?'today':day(m.start)==='Yesterday'?'yesterday':'on '+day(m.start));}
function mission(model,m){if(!m||m.status==='scheduled'||!(m.steps||[]).length)return '';
  var c=m.content&&model.contents&&model.contents[m.content],flow=btn('data-df-flow="'+esc(m.id)+'"',IC.flow,'Open workflow'),pv=c?btn('data-df-preview="'+esc(c.id)+'"',IC.eye,'Preview',true):'',st=m.stats;
  if(m.status==='failed')return box({tone:'bad',label:'Stopped on an error · '+hm(m.end||m.start),title:m.deliverable||m.title,meta:logos(chips(m)),lead:c?thumb(c):'',acts:pv+flow});
  if(m.status==='waiting'&&c){var due=(Date.parse(c.updated_date||c.created_date||'')||m.end)+(model.reviewHours||48)*36e5;
    return box({tone:'wait',label:'Awaiting your review',title:c.title,meta:'<span>'+(due>Date.now()?'Scheduled on its own in '+Math.max(1,Math.round((due-Date.now())/36e5))+' h':'Scheduled at the next run')+'</span>',lead:thumb(c),
      acts:(model.canManage?btn('data-df-approve="'+esc(c.id)+'"',IC.check,'Approve'):'')+btn('data-df-preview="'+esc(c.id)+'"',IC.eye,'Preview',!!model.canManage)});}
  if(st)return box({label:pass(model,m)+' · '+hm(m.start),title:m.deliverable||m.title,meta:logos(st.eng.map(MD.eng),6)+'<span><b>'+st.own+'</b> of '+st.cites+' citations name you</span>'+(st.gaps?'<span>· <b>'+st.gaps+'</b> '+(st.gaps===1?'gap':'gaps')+'</span>':''),acts:flow});
  if(c&&(m.agent==='promoter'||m.agent==='community')&&(m.proofs||[]).length)return box({label:'Published · '+hm(m.end||m.start),title:c.title,meta:logos(chips(m).filter(function(x){return !x.fav;}))+'<span>'+esc(m.deliverable)+'</span>',lead:thumb(c),acts:pv+flow});
  // the cover, the title and its actions say it all: no type label, no extra line
  if(c)return box({title:c.title,lead:thumb(c),acts:pv+flow});
  return box({label:'Delivered · '+hm(m.end||m.start),title:m.deliverable||m.title,meta:logos((m.proofs||[]).filter(function(p){return p.label;}).map(function(p){return {img:'/api/logo?domain='+encodeURIComponent(p.label),label:p.label};})),acts:flow});}
// the agent's own short answer once a mission ends, written from what it really did (its steps, the sites it read,
// its figures and what it delivered): a plain summary, never a fixed sentence
function list(L){L=L.filter(Boolean);return L.length<2?L.join(''):L.slice(0,-1).join(', ')+' and '+L[L.length-1];}
function summary(m){if(!m||m.status==='live'||m.status==='scheduled'||!(m.steps||[]).length)return '';
  var W=m.steps.filter(function(s){return s.k!=='think';}),st=m.stats,out=[],q=function(t){return '\u201c'+String(t).replace(/\.$/,'')+'\u201d';};
  if(m.status==='failed'){var e=W.filter(function(s){return s.k==='error';}).pop()||W[W.length-1];
    out.push('I stopped on '+q(e?e.t:m.title)+(e&&e.d?': '+e.d.replace(/\.?$/,'.'):'.'));
    out.push('Nothing is lost: the mission stays in the queue and runs again on the next pass.');return out.join(' ');}
  if(st){var en=list((st.eng||[]).map(function(k){var c=MD.eng(k);return c&&c.label;}));
    out.push('I read '+st.cites+(st.cites===1?' citation':' citations')+(en?' from '+en:'')+'.');
    out.push(st.own?st.own+(st.own===1?' of them names you':' of them name you')+(st.cites?' ('+Math.round(st.own/st.cites*100)+'%).':'.'):'None of them name you yet.');
    if(st.gaps)out.push('I flagged '+st.gaps+(st.gaps===1?' gap':' gaps')+' worth a new content.');}
  else if(W.length>1)out.push('I went through '+W.length+' steps, from '+q(W[0].t)+' to '+q(W[W.length-1].t)+'.');
  else if(W[0])out.push('I took care of '+q(W[0].t)+'.');
  var seen={};W.forEach(function(s){(s.web||[]).forEach(function(w){if(w&&w.domain)seen[w.domain]=1;});});var sites=Object.keys(seen);
  if(sites.length)out.push('Along the way I checked '+sites.length+(sites.length===1?' site':' sites')+' ('+sites.slice(0,3).join(', ')+(sites.length>3?', \u2026':'')+').');
  if(m.deliverable&&!st)out.push('Result: '+m.deliverable.replace(/\.?$/,'.'));
  if(m.status==='waiting')out.push('It now waits for your approval before anything goes live.');
  return out.join(' ');}
window.ttDfCard={mission:mission,summary:summary,box:box,btn:btn,thumb:thumb,logos:logos,icons:IC,h:{esc:esc,hm:hm,day:day,ago:ago}};
})();
