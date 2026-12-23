(function(){
// Defense: the missions of the eight agents, read only from the workspace's own records (the Strategist data:
// contents, the prompts they target, publications and the sources AI answers cite). Every mission says what the
// agent saw, what it decided, what it did and the proof it left. Nothing here is invented: a record that does not
// exist gives no mission, and the next run of an agent is shown only when a record schedules it.
if(window.ttDfModel)return;
var MIN=6e4;
var AGENTS=[
 {k:'research',n:'Researcher',role:'Reads every AI answer about you',sq:1},
 {k:'strategy',n:'Strategist',role:'Turns gaps into a content plan',sq:1},
 {k:'writer',n:'Writer',role:'Drafts the articles and posts',sq:1},
 {k:'promoter',n:'Promoter',role:'Publishes on your own channels',sq:1},
 {k:'techseo',n:'Technical SEO',role:'Keeps every copy canonical'},
 {k:'visibility',n:'AI Visibility',role:'Measures you on each assistant'},
 {k:'community',n:'Community Growth',role:'Answers where buyers ask'},
 {k:'authority',n:'Brand Authority',role:'Earns citations that name you'}];
var ENAME={chatgpt:'ChatGPT',perplexity:'Perplexity',gemini:'Gemini',claude:'Claude',copilot:'Copilot',grok:'Grok',deepseek:'DeepSeek',google:'Google AI Mode'};
var ELOGO={chatgpt:'/models/chatgpt.png',perplexity:'/models/perplexity.png',gemini:'/models/gemini.png',claude:'/models/claude.png',copilot:'/models/copilot.svg',grok:'/models/grok.png',deepseek:'/models/deepseek.png',google:'/models/google-ai.svg'};
var PNAME={blog:'Blog',medium:'Medium',substack:'Substack',linkedin:'LinkedIn',hashnode:'Hashnode',quora:'Quora',x:'X',mastodon:'Mastodon',reddit:'Reddit',devto:'DEV',facebook:'Facebook',instagram:'Instagram',youtube:'YouTube',tiktok:'TikTok',threads:'Threads',linkedin_article:'LinkedIn Article',bluesky:'Bluesky',pinterest:'Pinterest',wordpress:'WordPress'};
var PLOGO={medium:'/models/medium.png',substack:'/models/substack.png',linkedin:'/models/linkedin.svg',linkedin_article:'/models/linkedin.svg',hashnode:'/models/hashnode.png',quora:'/models/quora.svg',x:'/models/x.svg',mastodon:'/models/mastodon.svg'};
var PDOM={reddit:'reddit.com',devto:'dev.to',facebook:'facebook.com',instagram:'instagram.com',youtube:'youtube.com',tiktok:'tiktok.com',threads:'threads.net',bluesky:'bsky.app',pinterest:'pinterest.com',wordpress:'wordpress.com'};
var COMM={reddit:1,linkedin:1,x:1,bluesky:1,mastodon:1,devto:1,quora:1,threads:1,facebook:1,pinterest:1,instagram:1,tiktok:1,youtube:1};
function logo(dom){return dom?'/api/logo?domain='+encodeURIComponent(dom):'';}
function host(u){try{return new URL(u).hostname.replace(/^www\./,'');}catch(e){return '';}}
function path(u){try{var p=new URL(u).pathname;return p.length>1?p:'';}catch(e){return '';}}
function eng(k){return {img:ELOGO[k]||'',label:ENAME[k]||k};}
function plat(p,url){return {img:PLOGO[p]||logo(url?host(url):PDOM[p]),label:PNAME[p]||p};}
function dom(x){return {img:logo(x),label:x,fav:1};}
// a platform's logo shown on a step (where a copy lives), not a tool the agent connected
function at(p,url){var c=plat(p,url);c.x=1;return c;}
function ms(v){var t=Date.parse(v||'');return isFinite(t)?t:null;}
function q(t){t=String(t||'');return '“'+(t.length>90?t.slice(0,88)+'…':t)+'”';}
function plural(n,w){return n+' '+w+(n===1?'':'s');}
function count(list,f){var m={};list.forEach(function(x){var k=f(x);if(k)m[k]=(m[k]||0)+1;});return Object.keys(m).map(function(k){return [k,m[k]];}).sort(function(a,b){return b[1]-a[1]||a[0].localeCompare(b[0]);});}

function build(S){var now=Date.now(),out={},byC={},prOf={},pubOf={},srcOf={};
  AGENTS.forEach(function(a){out[a.k]=[];});
  var C=(S&&S.contents)||[],P=(S&&S.prompts)||[],PB=(S&&S.publications)||[],SR=(S&&S.sources)||[];
  C.forEach(function(c){byC[c.id]=c;});P.forEach(function(p){(prOf[p.content_id]=prOf[p.content_id]||[]).push(p.prompt);});
  PB.forEach(function(p){(pubOf[p.content_id]=pubOf[p.content_id]||[]).push(p);});
  SR.forEach(function(s){if(s.prompt)(srcOf[s.prompt]=srcOf[s.prompt]||[]).push(s);});
  function add(k,m){m.agent=k;m.id=k+':'+m.id;m.status=m.status||(m.start>now?'scheduled':m.end&&m.end>now?'live':'done');out[k].push(m);}

  // ---------- scans: one run per hour of answers read ----------
  var runs={};SR.forEach(function(s){var t=ms(s.scanned_at);if(t==null)return;var k=String(s.scanned_at).slice(0,13);(runs[k]=runs[k]||{k:k,list:[],t0:t,t1:t}).list.push(s);if(t<runs[k].t0)runs[k].t0=t;if(t>runs[k].t1)runs[k].t1=t;});
  var R=Object.keys(runs).map(function(k){return runs[k];}).sort(function(a,b){return a.t0-b.t0;});
  R.forEach(function(r){var L=r.list,engs=count(L,function(s){return s.engine;}),prompts=count(L,function(s){return s.prompt;}),own=L.filter(function(s){return s.is_own;}),
      rivals=count(L.filter(function(s){return !s.is_own;}),function(s){return s.domain;}),won={};own.forEach(function(s){won[s.prompt]=1;});
    var gaps=prompts.filter(function(p){return !won[p[0]];}),urls=L.filter(function(s){return s.url;}).slice(0,4);
    // each assistant on its own: how many questions it answered, how many cite you, who it cites most
    var perE=engs.map(function(e){var Ls=L.filter(function(s){return s.engine===e[0];}),ow={};Ls.forEach(function(s){if(s.is_own)ow[s.prompt]=1;});
      var rv=count(Ls.filter(function(s){return !s.is_own;}),function(s){return s.domain;});return {k:e[0],q:count(Ls,function(s){return s.prompt;}).length,own:Object.keys(ow).length,top:rv[0]&&rv[0][0]};});
    var web=rivals.slice(0,8).map(function(x){var u=L.filter(function(s){return s.domain===x[0]&&s.url;})[0];return {domain:x[0],n:x[1],url:u&&u.url,title:u&&path(u.url)};});
    var steps=[{k:'search',t:'Asked '+plural(engs.length,'assistant')+' '+plural(prompts.length,'buyer question'),chips:engs.slice(0,6).map(function(e){return eng(e[0]);}),
        sub:perE.map(function(p){return {t:ENAME[p.k]||p.k,d:plural(p.q,'question')+' · cites you on '+p.own+(p.top?' · most cited: '+p.top:''),chips:[eng(p.k)]};}),
        fork:perE.length>1?perE.slice(0,4).map(function(p){return {label:ENAME[p.k]||p.k,steps:[{k:'search',t:'Asked '+plural(p.q,'question'),chips:[eng(p.k)]},
          {k:p.own?'proof':'observe',t:p.own?'Cites you on '+p.own+' of '+p.q:'Does not cite you yet',d:p.top?'Most cited: '+p.top:'',chips:p.top?[dom(p.top)]:[]}]};}):null},
      {k:'search',t:'Read '+plural(L.length,'cited source')+' across the answers',chips:rivals.slice(0,4).map(function(x){return dom(x[0]);}),web:web}];
    if(rivals.length)steps.push(pg('rivals','Read the Competitors ranking in Explorer',plural(rivals.length,'site')+' cited next to you, side by side'));
    var wonN=Object.keys(won).length;
    steps.push({k:'think',t:(rivals[0]?rivals[0][0]+' takes '+rivals[0][1]+' of the '+L.length+' citations. ':'')+'You are cited on '+wonN+' of '+plural(prompts.length,'question')+
      (gaps.length?(gaps.length===1?', so the other one is':', so the '+gaps.length+' others are')+' where a page of yours could take the place of the sources cited today.':': there is no gap to hand over this time.')});
    if(rivals[0])steps.push({k:'observe',t:rivals[0][0]+' is the site AI cites most',d:plural(rivals[0][1],'citation')+' in this run',
      sub:prompts.filter(function(p){return L.some(function(s){return s.prompt===p[0]&&s.domain===rivals[0][0];});}).slice(0,4).map(function(p){return {t:q(p[0]),d:'Cites '+rivals[0][0]};})});
    if(gaps.length)steps.push({k:'decide',t:'Flagged '+plural(gaps.length,'question')+' where you are not cited',d:q(gaps[0][0]),
      sub:gaps.slice(0,6).map(function(g){var cs=count(L.filter(function(s){return s.prompt===g[0]&&!s.is_own;}),function(s){return s.domain;});
        return {t:q(g[0]),d:cs.length?'Cited instead: '+cs.slice(0,3).map(function(x){return x[0];}).join(', '):'No source cited',chips:cs.slice(0,3).map(function(x){return dom(x[0]);})};})});
    else steps.push({k:'decide',t:'No new gap: you are cited on every question read',d:'Nothing to hand to the Strategist'});
    steps.push({k:'proof',t:'Run stored: '+plural(L.length,'citation')+' from '+plural(engs.length,'assistant'),url:urls[0]&&urls[0].url});
    add('research',{id:r.k,title:'Scan of '+plural(prompts.length,'buyer question'),start:r.t0,end:Math.max(r.t1,r.t0+MIN),sched:r.t0,
      why:'AI answers change every day. Each scan shows where your brand is cited and where rivals take your place.',
      deliverable:gaps.length?'Gap list · '+plural(gaps.length,'question'):'Citation report',steps:steps,stats:{cites:L.length,own:own.length,gaps:gaps.length,prompts:prompts.length,eng:engs.map(function(e){return e[0];})},proofs:urls.map(function(s){return {label:s.domain,url:s.url,sub:ENAME[s.engine]||s.engine};})});
    // AI Visibility: the same answers, read per assistant
    var per=engs.map(function(e){var o={};own.forEach(function(s){if(s.engine===e[0])o[s.prompt]=1;});return [e[0],Object.keys(o).length];}).sort(function(a,b){return b[1]-a[1];});
    if(per.length){var vs=[{k:'observe',t:'Measured your presence on '+plural(per.length,'assistant'),chips:per.slice(0,6).map(function(e){return eng(e[0]);}),
      sub:per.map(function(e){return {t:ENAME[e[0]]||e[0],d:e[1]+' of '+prompts.length+' questions cite you',chips:[eng(e[0])]};}),
      fork:per.length>1?per.slice(0,4).map(function(e){return {label:ENAME[e[0]]||e[0],steps:[{k:e[1]?'proof':'observe',t:e[1]?'Cites you on '+e[1]+' of '+prompts.length:'Does not cite you yet',chips:[eng(e[0])]}]};}):null}];
      vs.push(pg('prompts','Read the prompt overviews in Explorer','Visibility and rank of each buyer question'),pg('sentiment','Read the Sentiment page in Explorer','How each assistant talks about you'));
      per.slice(0,2).forEach(function(e){vs.push({k:'action',t:(ENAME[e[0]]||e[0])+' cites you on '+e[1]+' of '+prompts.length+' questions',chips:[eng(e[0])]});});
      var low=per[per.length-1];
      if(per.length>1)vs.push({k:'think',t:(ENAME[per[0][0]]||per[0][0])+' cites you on '+per[0][1]+' of '+prompts.length+' questions, '+(ENAME[low[0]]||low[0])+' on '+low[1]+'. Each one reads different sources: the gap between them shows where to push next.'});
      if(per.length>1)vs.push({k:'decide',t:'Weakest assistant: '+(ENAME[low[0]]||low[0]),d:low[1]?low[1]+' of '+prompts.length+' questions cite you':'No question cites you there yet',chips:[eng(low[0])]});
      vs.push({k:'proof',t:'Presence logged for '+plural(per.length,'assistant')});
      add('visibility',{id:r.k,title:'Presence check on '+plural(per.length,'assistant'),start:r.t0,end:Math.max(r.t1,r.t0+MIN),sched:r.t0,why:'Each assistant reads different sources. Measuring them one by one shows where to push next.',
        deliverable:'Presence by assistant',steps:vs,proofs:[]});}
    // Brand Authority: the citations that name you
    if(own.length){var ou=count(own,function(s){return s.url||s.domain;});
      add('authority',{id:r.k,title:plural(own.length,'citation')+' earned',start:r.t0,end:Math.max(r.t1,r.t0+MIN),sched:r.t0,why:'A page AI keeps citing makes your brand the reference on the question.',
        deliverable:plural(own.length,'citation')+' naming you',steps:[{k:'observe',t:'You were cited '+plural(own.length,'time')+' in this scan',chips:count(own,function(s){return s.engine;}).slice(0,6).map(function(e){return eng(e[0]);})}].concat(
          ou.slice(0,3).map(function(u){var h=host(u[0])||u[0];return {k:'proof',t:h+(path(u[0])?' '+path(u[0]):''),d:plural(u[1],'citation'),url:/^https?:/.test(u[0])?u[0]:'',chips:[dom(h)]};}),
          [{k:'think',t:plural(ou.length,'page')+(ou.length===1?' carries the ':' carry the ')+plural(own.length,'citation')+' naming you'+(ou[0]?', '+(host(ou[0][0])||ou[0][0])+' first with '+ou[0][1]:'')+'. If they go stale, assistants will cite someone else.'},
           {k:'decide',t:'Keep these pages current: they carry your authority'}]),
        proofs:ou.slice(0,6).map(function(u){return {label:host(u[0])||u[0],url:/^https?:/.test(u[0])?u[0]:'',sub:plural(u[1],'citation')};})});}});
  // the next scan, when past runs show their rhythm
  if(R.length>1){var gaps2=[];for(var i=1;i<R.length;i++)gaps2.push(R[i].t0-R[i-1].t0);gaps2.sort(function(a,b){return a-b;});var step=gaps2[Math.floor(gaps2.length/2)],nx=R[R.length-1].t0+step;
    if(step>=30*MIN){while(nx<now)nx+=step;['research','visibility','authority'].forEach(function(k){if(k==='authority'&&!out.authority.length)return;
      add(k,{id:'next',title:k==='research'?'Next scan of your buyer questions':k==='visibility'?'Next presence check':'Next citation review',start:nx,end:nx+2*MIN,sched:nx,expected:true,status:'scheduled',
        why:'Expected from the rhythm of your past scans.',deliverable:'',steps:[],proofs:[]});});}}

  // ---------- contents ----------
  C.forEach(function(c){var pr=prOf[c.id]||[],pubs=(pubOf[c.id]||[]).slice().sort(function(a,b){return (ms(a.published_at)||0)-(ms(b.published_at)||0);}),cr=ms(c.created_date),up=ms(c.updated_date)||cr,kind=c.kind==='post'?'post':'article';
    if(cr==null)return;var rv=count([].concat.apply([],pr.map(function(p){return (srcOf[p]||[]).filter(function(s){return !s.is_own;});})),function(s){return s.domain;});
    // Strategist: the brief
    var ss=[];if(pr.length)ss.push({k:'observe',t:plural(pr.length,'buyer question')+' without a page that answers them',d:q(pr[0]),sub:pr.slice(0,6).map(function(p){return {t:q(p)};})});
    if(rv.length)ss.push({k:'search',t:'Checked who AI cites on these questions today',chips:rv.slice(0,4).map(function(x){return dom(x[0]);}),
      web:rv.slice(0,8).map(function(x){var u=[].concat.apply([],pr.map(function(p){return srcOf[p]||[];})).filter(function(s){return s.domain===x[0]&&s.url;})[0];return {domain:x[0],n:x[1],url:u&&u.url,title:u&&path(u.url)};})});
    if(rv.length)ss.push(pg('rivals','Read who AI names instead of you in Explorer',rv.slice(0,3).map(function(x){return x[0];}).join(', ')));
    if(pr.length)ss.push({k:'think',t:(rv.length?'AI cites '+rv.slice(0,2).map(function(x){return x[0];}).join(' and ')+' on these questions today. ':'No source answers these questions well today. ')+
      (kind==='post'?'A post':'An article')+' that answers '+q(pr[0])+' directly gives assistants a better source to cite.'});
    ss.push({k:'decide',t:'Chose '+(kind==='post'?'a post':'an article')+(c.slice?' for '+c.slice:''),d:c.primary_platform?'Canonical home: '+(PNAME[c.primary_platform]||c.primary_platform):''});
    ss.push({k:'event',t:'Created the brief '+q(c.title)});
    if((c.keywords||[]).length)ss.push({k:'proof',t:'Angle: '+c.keywords.slice(0,4).join(' · ')});
    add('strategy',{id:c.id,title:'Brief: '+c.title,start:cr,end:Math.max(cr+MIN,Math.min(up,cr+20*MIN)),sched:cr,why:pr.length?'AI cites rivals on '+q(pr[0])+'. A page answering it directly gives assistants a better source.':'Planned to extend your coverage on '+(c.slice||'your market')+'.',
      deliverable:'Brief · '+c.title,steps:ss,proofs:[],content:c.id});
    // Writer: the draft
    if(c.status!=='planned'){var ws=[{k:'observe',t:'Brief received: '+q(c.title)},pg('verbatim','Read what assistants already say about you','Their own words, in Explorer')];
      if((c.keywords||[]).length)ws.push({k:'search',t:'Researched '+c.keywords.slice(0,3).join(', '),chips:rv.slice(0,3).map(function(x){return dom(x[0]);}),web:rv.slice(0,6).map(function(x){return {domain:x[0],n:x[1]};}),
        sub:pr.slice(0,4).map(function(p){return {t:q(p),d:'Question the text answers'};})});
      if(pr.length)ws.push({k:'think',t:'The text has to answer '+plural(pr.length,'buyer question')+(rv[0]?' better than '+rv[0][0]+', the source AI cites most on them':'')+', with every claim backed by a source.'});
      ws.push({k:'action',t:c.words?'Wrote '+c.words.toLocaleString('en-US')+' words':'Wrote the '+kind});
      if(c.visual_total)ws.push({k:'event',t:'Added '+plural(c.visual_total,'visual')});
      ws.push(c.status==='in_review'?{k:'decide',t:'Sent to you for approval',d:'It is scheduled on its own if the review window ends'}:{k:'decide',t:'Approved, handed to the Promoter'});
      ws.push({k:'proof',t:'Draft saved in Strategy'});
      add('writer',{id:c.id,title:'Draft: '+c.title,start:cr,end:Math.max(cr+MIN,up),sched:cr,status:c.status==='in_review'?'waiting':undefined,why:'The brief is ready: the answer has to exist before assistants can cite it.',
        deliverable:(kind==='post'?'Post':'Article')+(c.words?' · '+c.words.toLocaleString('en-US')+' words':''),steps:ws,proofs:[],content:c.id});}
    // Promoter and Community Growth: publications, split by channel
    [['promoter',pubs.filter(function(p){return !COMM[p.platform];})],['community',pubs.filter(function(p){return COMM[p.platform];})]].forEach(function(g){var L=g[1];
      if(!L.length){if(g[0]==='promoter'&&c.status==='scheduled'&&ms(c.scheduled_at)>now)add('promoter',{id:c.id,title:'Publish '+q(c.title),start:ms(c.scheduled_at),end:ms(c.scheduled_at)+3*MIN,sched:ms(c.scheduled_at),status:'scheduled',
        why:'Approved and waiting for its publication slot.',deliverable:'Live '+kind,steps:[],proofs:[],content:c.id});return;}
      var t0=ms(L[0].published_at)||up,t1=ms(L[L.length-1].published_at)||t0,ps=[{k:'observe',t:'Ready to ship: '+q(c.title),chips:L.slice(0,6).map(function(p){return at(p.platform,p.url);})}],fail=L.filter(function(p){return p.status==='failed';}),later=L.filter(function(p){return p.status==='scheduled';});
      L.forEach(function(p){ps.push({k:'connector',t:'Connected to '+(PNAME[p.platform]||p.platform),chips:[plat(p.platform,p.url)]});
        if(p.status==='live')ps.push({k:'publish',t:'Published on '+(PNAME[p.platform]||p.platform)+(p.canonical?' · canonical':''),url:p.url,chips:p.url?[dom(host(p.url))]:[]});
        else if(p.status==='failed')ps.push({k:'error',t:'Publishing on '+(PNAME[p.platform]||p.platform)+' failed',d:'Kept in the queue for the next run'});
        else ps.push({k:'event',t:'Queued on '+(PNAME[p.platform]||p.platform),d:p.published_at?'Slot: '+new Date(p.published_at).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):''});});
      var live=L.filter(function(p){return p.status==='live'&&p.url;});
      ps.splice(1,0,{k:'think',t:'This content goes out on '+plural(L.length,'channel')+': '+L.map(function(p){return PNAME[p.platform]||p.platform;}).join(', ')+'. A live copy on a channel assistants read is a page they can cite.'});
      if(live.length)ps.push({k:'proof',t:plural(live.length,'copy','')+' live',url:live[0].url,chips:live.slice(0,6).map(function(p){return at(p.platform,p.url);})});
      add(g[0],{id:c.id,title:(g[0]==='community'?'Seed ':'Publish ')+q(c.title),start:t0,end:Math.max(t1,t0+MIN),sched:ms(c.scheduled_at)||t0,status:fail.length?'failed':later.length&&t0>now?'scheduled':undefined,
        why:g[0]==='community'?'Buyers ask in communities, and assistants read them. A useful answer there brings citations back to you.':'A live page on channels assistants trust is what they can cite.',
        deliverable:live.length?plural(live.length,'live copy',''):fail.length?'Not published':'Queued copies',steps:ps,proofs:live.map(function(p){return {label:host(p.url),url:p.url,sub:PNAME[p.platform]||p.platform};}),content:c.id});});
    // Technical SEO: one canonical copy among the live ones
    var lv=pubs.filter(function(p){return p.status==='live';});
    if(lv.length){var can=lv.filter(function(p){return p.canonical;})[0],t0b=ms(lv[0].published_at)||up,t1b=ms(lv[lv.length-1].published_at)||t0b;
      var ts=[{k:'observe',t:plural(lv.length,'live copy','')+' of '+q(c.title),chips:lv.slice(0,6).map(function(p){return at(p.platform,p.url);})}];
      if(lv.length>1)ts.push({k:'think',t:'The same text lives in '+lv.length+' places. Without one declared original, assistants can split the citations between the copies.'});
      if(can){var oth=lv.filter(function(p){return p!==can;});ts.push({k:'decide',t:'Canonical copy: '+(PNAME[can.platform]||can.platform),d:host(can.url),chips:[at(can.platform,can.url)]});
        if(oth.length)ts.push({k:'action',t:'Pointed '+plural(oth.length,'other copy','')+' to it',chips:oth.slice(0,6).map(function(p){return at(p.platform,p.url);})});ts.push({k:'proof',t:'Canonical live on '+(PNAME[can.platform]||can.platform),url:can.url,chips:[at(can.platform,can.url)]});}
      else ts.push({k:'error',t:'No canonical copy declared',d:'Duplicates can split the citations between copies',chips:lv.slice(0,6).map(function(p){return at(p.platform,p.url);})});
      add('techseo',{id:c.id,title:'Canonical check: '+c.title,start:t0b,end:Math.max(t1b,t0b+MIN),sched:t0b,status:can?undefined:'failed',why:'When the same text lives in several places, assistants must know which copy is the original.',
        deliverable:can?'Canonical set':'Canonical missing',steps:ts,proofs:can&&can.url?[{label:host(can.url),url:can.url,sub:'Canonical'}]:[],content:c.id});}});
  // ---------- Technical SEO: the daily audit of the site (43+ checks) and the weekly audit of the competitors ----------
  // A mission takes the time real work takes: the steps appear one by one over its first half hour.
  var AU=((S&&S.audits)||[]).slice().sort(function(a,b){return ms(a.checked_at)-ms(b.checked_at);}),seenR={};
  function paced(steps,t0,t1){if(now>=t1)return steps;var f=Math.max(0,(now-t0)/(t1-t0));return steps.slice(0,Math.max(1,Math.ceil(f*steps.length)));}
  AU.forEach(function(a){var t0=ms(a.checked_at);if(!t0)return;var t1=t0+Math.max(a.duration_ms||0,34*MIN),f=a.facts||{},h=a.domain,b=a.bots||{};
    var st=[{k:f.robots?'observe':'error',t:'Read robots.txt on '+h,d:f.robots?'Found, rules parsed for every AI crawler':'No robots.txt: crawlers get no rules',chips:[dom(h)]},
      {k:f.sitemap?'observe':'error',t:'Read the sitemap',d:f.sitemap?plural(f.sitemap,'address')+' declared':'No sitemap found'},
      {k:'observe',t:'Checked llms.txt',d:f.llms?'Found: assistants get a summary of the site':'Not found'},
      {k:'action',t:'Opened the home page as a browser'+(f.https?' over HTTPS':''),d:f.home_ms!=null?'Answered in '+f.home_ms+' ms':''},
      {k:'search',t:'Crawled '+plural(a.pages,'page')+' with the identity of the main AI crawlers',d:plural(a.found||a.pages,'address')+' found on the site'},
      {k:b.blocked?'error':'action',t:'Tested 54 AI crawlers against robots.txt',d:b.allowed+' allowed · '+b.partial+' partial · '+b.blocked+' blocked'},
      {k:'observe',t:'Ran '+a.total+' readiness checks',d:a.pass+' pass · '+(a.total-a.pass)+' to fix'}];
    (a.issues||[]).slice(0,2).forEach(function(i){st.push({k:i.sev==='error'?'error':'observe',t:i.name,d:plural(i.count,'occurrence')});});
    st.push({k:'think',t:a.fails&&a.fails.length?'Level '+(a.level+1)+(a.next_name?' ('+a.next_name+')':'')+' is held back by: '+a.fails.join(', ')+'.':'Every scored check passes up to level '+a.level+'.'});
    st.push({k:'decide',t:'Agent readiness: level '+a.level+' · '+a.level_name,d:a.pass+' of '+a.total+' checks pass'});
    st.push({k:'proof',t:'Audit stored'+(a.health!=null?' · AI search health '+a.health+'/100':'')});
    add('techseo',{id:a.id,title:'Daily technical check · '+a.total+' checks',start:t0,end:t1,sched:t0,why:'Assistants only cite what they can reach and read. Checking the site every day catches a blocked crawler or a broken page before it costs citations.',
      deliverable:'Level '+a.level+' · '+a.pass+'/'+a.total+' checks',steps:paced(st,t0,t1),proofs:[{label:h,url:'https://'+h+'/',sub:'Level '+a.level}],page:'techseo'});
    var rt=ms(a.rivals_at);if(rt&&a.rivals.length&&!seenR[a.rivals_at]){seenR[a.rivals_at]=1;var r1=rt+Math.max(a.rivals.length*6,24)*MIN,best=a.rivals.slice().sort(function(x,y){return y.level-x.level;})[0];
      var rs=[{k:'observe',t:'Picked '+plural(a.rivals.length,'competitor')+' to audit',chips:a.rivals.map(function(r){return dom(r.domain);})}].concat(a.rivals.map(function(r){return {k:'search',t:'Audited '+r.domain,d:'Agent readiness level '+r.level,chips:[dom(r.domain)]};}),
        [{k:'think',t:best&&best.level>a.level?best.domain+' is one level ahead at '+best.level+': assistants reach and read its pages more easily than yours.':'No competitor is ahead of you on agent readiness this week.'},{k:'proof',t:'Competitor levels stored for the week'}]);
      add('techseo',{id:'r'+rt,title:'Weekly competitor audit · '+plural(a.rivals.length,'site'),start:rt,end:r1,sched:rt,why:'Knowing which competitor assistants read more easily shows what to fix first.',deliverable:'Competitor levels',steps:paced(rs,rt,r1),proofs:a.rivals.map(function(r){return {label:r.domain,url:'https://'+r.domain+'/',sub:'Level '+r.level};})});}});
  if(AU.length){var la=AU[AU.length-1],nd=ms(la.checked_at)+864e5;while(nd<now)nd+=864e5;
    add('techseo',{id:'next',title:'Next daily technical check',start:nd,end:nd+34*MIN,sched:nd,status:'scheduled',expected:true,why:'Every day: robots.txt, sitemap, home page, every page, 54 AI crawlers.',deliverable:'',steps:[],proofs:[]});}

  // ---------- trends: what people search right now (Google Trends) and what rises in your stored AI answers ----------
  var TR=S&&S.trends,sr=TR&&TR.search;
  if(sr&&sr.read_at&&(sr.items||[]).length){var items=sr.items,rel=items.filter(function(x){return x.relevant;}),t1=ms(sr.read_at)||now,ai=TR.ai||{},
      CN={us:'United States',gb:'United Kingdom',fr:'France',de:'Germany',es:'Spain',it:'Italy',nl:'Netherlands',be:'Belgium',ch:'Switzerland',ca:'Canada',au:'Australia',br:'Brazil',pt:'Portugal',in:'India',jp:'Japan',mx:'Mexico'},
      cn=function(g){return CN[g]||String(g).toUpperCase();},GT={img:logo('trends.google.com'),label:'Google Trends',x:1},
      srch=function(n){return n+(n===1?' search':' searches');},news=function(x){var n=(x.news||[])[0];return n&&n.url?{img:logo(host(n.url)),label:n.source||host(n.url),x:1}:null;};
    var ts=[{k:'search',t:'Read what people search on Google right now in '+(sr.countries||[]).map(cn).join(', '),d:srch(items.length)+' rising today · source: Google Trends',chips:[GT],
      sub:items.slice(0,6).map(function(x){var nc=news(x);return {t:x.title,d:[x.traffic?x.traffic+' searches':'',cn(x.geo),(x.news&&x.news[0]&&x.news[0].source)||''].filter(Boolean).join(' · '),chips:nc?[nc]:[]};}),
      web:[].concat.apply([],(rel.length?rel:items).slice(0,4).map(function(x){return (x.news||[]).filter(function(n){return n.url;}).slice(0,2).map(function(n){return {domain:host(n.url),url:n.url,title:n.title};});})).slice(0,6)}];
    if(rel.length){var r0=rel[0];ts.push({k:'decide',t:rel.length+(rel.length===1?' trending search shares':' trending searches share')+' words with your topics',d:'\u201c'+r0.title+'\u201d'+(r0.traffic?' · '+r0.traffic+' searches':''),
        sub:rel.slice(0,6).map(function(x){return {t:x.title,d:'Shares: '+(x.matches||[]).join(', ')+(x.traffic?' · '+x.traffic+' searches':'')+' · '+cn(x.geo)};})});
      ts.push({k:'think',t:'People search \u201c'+r0.title+'\u201d right now'+(r0.traffic?' ('+r0.traffic+' searches in '+cn(r0.geo)+')':'')+' and it shares \u201c'+((r0.matches||[])[0]||'')+'\u201d with your questions. A page that answers it while it rises is a page assistants can cite before the others.'});}
    else ts.push({k:'think',t:'None of today\u2019s '+srch(items.length)+' shares a word with your tracked questions, audience or rivals. Nothing here is worth a page yet: the trends are read again on the next visit.'});
    if((ai.topics||[]).length)ts.push({k:'observe',t:'Rising in your AI answers this week',d:ai.answers+' answers this week · '+ai.before+' the week before',
      sub:ai.topics.slice(0,6).map(function(x){return {t:'\u201c'+x.t+'\u201d',d:x.now+' answers this week · '+x.before+' the week before'};})});
    if((ai.sources||[]).length)ts.push({k:'observe',t:'Sources assistants cite more often',chips:ai.sources.slice(0,4).map(function(x){return dom(x.domain);}),
      sub:ai.sources.slice(0,6).map(function(x){return {t:x.domain+(x.own?' · your site':''),d:x.now+' answers citing it this week · '+x.before+' the week before',chips:[{img:logo(x.domain),label:x.domain,x:1}]};})});
    ts.push({k:'proof',t:'Trends shared with the Strategist and the Writer',d:'Read '+new Date(t1).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})});
    add('research',{id:'trends:'+String(sr.read_at).slice(0,13),title:'Trends of the day',start:t1-45000,end:t1,sched:t1-45000,
      why:'What people search right now, and what assistants talk about more, tell the team which page to write before the others.',
      deliverable:rel.length?plural(rel.length,'trend')+' for your topics':'Trend report',steps:ts,
      proofs:rel.slice(0,4).map(function(x){var n=(x.news||[]).filter(function(y){return y.url;})[0];return n?{label:host(n.url),url:n.url,sub:'Trending: '+x.title}:null;}).filter(Boolean)});}

  if(S?.preview)AGENTS.forEach(function(a,i){
    var title=['Reviewing buyer questions','Planning next week’s topics','Editing the buyer’s guide','Preparing social posts','Checking page indexing','Comparing AI answers','Drafting a community reply','Reviewing citation sources'][i];
    function example(id,start,end){add(a.k,{id:'sample-'+id,title:title,start:start,end:end,sched:start,why:'Demonstration only. No external work is performed.',deliverable:'Sample workflow',steps:[{k:'observe',t:'Review the sample workspace'},{k:'action',t:title}],proofs:[]});}
    example('now',now-(i+1)*60000,now+3600000);
    for(var day=0;day<7;day++)if(i<[4,7,3,6,5,8,4][day])example(day,now-day*86400000-1200000,now-day*86400000-600000);
  });
  AGENTS.forEach(function(a){out[a.k].sort(function(x,y){return y.start-x.start;});});
  var all=[].concat.apply([],AGENTS.map(function(a){return out[a.k];})).sort(function(x,y){return y.start-x.start;});
  return {agents:AGENTS.map(function(a){var L=out[a.k],nx=L.filter(function(m){return m.status==='scheduled';}).sort(function(x,y){return x.start-y.start;})[0];
    return Object.assign({},a,{missions:L,live:L.some(function(m){return m.status==='live';}),next:nx||null,last:L.filter(function(m){return m.status!=='scheduled';})[0]||null});}),all:all,now:now,
    contents:byC,pubsOf:pubOf,runs:R,sources:SR,trends:TR||null,review:!(S&&S.review===false),reviewHours:(S&&S.review_hours)||48,canManage:!!(S&&S.canManage)};}
// a workspace page the agent read (any page its members can open): shown in its reasoning with a link to it
function pg(tab,t,d){return {k:'observe',t:t,d:d,page:tab};}
// "copy" → "copies"
var _pl=plural;plural=function(n,w,x){if(x==='')return n+' '+(n===1?w:w.replace(/y$/,'ie')+'s');return _pl(n,w);};
var K={think:'Reasoning',observe:'Observed',search:'Web search',decide:'Decided',action:'Action',connector:'Connector',publish:'Published',event:'Event',error:'Error',proof:'Proof',shift:'Off shift'};
window.ttDfModel={build:build,agents:AGENTS,kinds:K,names:ENAME,logos:ELOGO,plat:plat,eng:eng,host:host};
})();
