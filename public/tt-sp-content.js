(function(){
// AI Strategist preview: what the agents actually wrote for a day. The article (answer first, sections, figure, FAQ),
// its social echoes, its quality checks, and a cover drawn for its platform. Same seed, same content, every time.
var d=document;
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function M(){return window.ttStData.meta;}
function seed(n){var s=(n+1)*9301+49297;return function(){s=(s*9301+49297)%233280;return s/233280;};}
var MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],WDL=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
function date(it,D){return MON[D.m]+' '+it.day+', '+D.y;}
function slot(it,D){return WDL[it.wd]+' '+MON[D.m]+' '+it.day+' · '+it.time;}
function slug(t){return String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60);}
function link(it,c){var m=M();return it.dest==='blog'?(c.slug||'blog')+'.com/blog/'+slug(it.title):it.dest==='medium'?'medium.com/@'+(c.slug||'brand')+'/'+slug(it.title):(c.slug||'brand')+'.substack.com/p/'+slug(it.title);}

// ---------- the article ----------
function article(it,c){var m=M(),R=seed(it.i),mod=m.MOD[it.model],riv=m.RIV[it.rival],b=c.brand,rs=55+Math.round(R()*20),ot=100-rs-Math.round(4+R()*6);
  var crit=[['Answer the exact question','Assistants quote pages that answer in the first lines, in plain words, with a number or a name.'],
    ['Show proof, not adjectives','Benchmarks, screenshots and dated sources are what models keep when they summarise.'],
    ['Cover the comparison','Most people ask “X or Y”. A fair side-by-side is the page that gets cited for both names.'],
    ['Keep it current','Answers lean on pages updated in the last months. A visible “updated” date helps.']];
  var S=[
    {h:'The short answer',p:['If you are asking “'+it.q+'”, the short answer is: start from what you need to measure every week, then pick the tool that shows it without extra work. '+b+' is built for that job, and this guide shows where it fits next to '+riv+', the name '+mod+' gives first today.']},
    {h:'What '+mod+' answers today',p:['We asked '+mod+' this question many times over the last 30 days. '+riv+' comes first in about '+rs+'% of the answers, other tools share '+ot+'%, and '+b+' is not cited at all. Not because it does less, but because almost no page answers the question directly.'],fig:{rs:rs,ot:ot}},
    {h:'How to choose',list:crit},
    {h:'Where '+b+' fits',p:[b+' is the right pick when you want the answer in one place, refreshed without manual work, and shared with your team in a click. '+riv+' remains a solid option for teams already deep in its suite. For everyone else, the faster path is the one that answers the question on day one.']},
    {h:'FAQ',faq:[['Is '+b+' an alternative to '+riv+'?','Yes. Both cover the core of “'+it.q.replace(/\?$/,'')+'”. '+b+' focuses on getting there faster, with less setup.'],
      ['How often is this page updated?','Every month, with the latest answers from '+mod+' and the other assistants.']]}];
  var words=it.title.split(/\s+/).length;S.forEach(function(s){(s.p||[]).forEach(function(p){words+=p.split(/\s+/).length;});(s.list||[]).forEach(function(l){words+=(l[0]+' '+l[1]).split(/\s+/).length;});(s.faq||[]).forEach(function(f){words+=(f[0]+' '+f[1]).split(/\s+/).length;});});
  words=Math.round(words*2.6);
  return {title:it.title,dek:'The direct answer to “'+it.q+'”, and why '+mod+' names '+riv+' first today.',sections:S,words:words,read:Math.max(3,Math.round(words/230)),
    tags:[m.DEST[it.dest],mod,'Comparison']};}
function plain(it,c){var a=article(it,c),o=[a.title,'',a.dek,''];a.sections.forEach(function(s){o.push('## '+s.h);(s.p||[]).forEach(function(p){o.push(p,'');});
  (s.list||[]).forEach(function(l){o.push('- '+l[0]+': '+l[1]);});(s.faq||[]).forEach(function(f){o.push('**'+f[0]+'**',f[1],'');});o.push('');});return o.join('\n');}
function echo(it,c,n){var t=it.echo&&it.echo[n]||it.title;return t+'\n\n'+link(it,c);}
function quality(it){var R=seed(it.i+7);return [['Answer first',90+Math.round(R()*9),'The question is answered in the first two sentences.'],['Citable facts',82+Math.round(R()*14),'Figures and names an assistant can quote.'],
  ['Readability',86+Math.round(R()*12),'Short sentences, grade 8 level.'],['Originality',93+Math.round(R()*6),'No passage matches another page.']];}

// ---------- the cover: drawn for its platform, the brand mark and the title ----------
var COV={blog:['#2b0f6b','#6d28d9','#b9a6ff'],medium:['#0b0b0c','#2a2a2e','#e8e8ea'],substack:['#4a1a05','#ff6719','#ffd2b8']};
function cover(it,c,big){var k=COV[it.dest]||COV.blog,m=M();
  return '<div class="tt-sp-cv'+(big?' tt-sp-cv--big':'')+'" data-d='+it.dest+' style="--c1:'+k[0]+';--c2:'+k[1]+';--c3:'+k[2]+'"><i class=tt-sp-cv__g aria-hidden=true></i><i class=tt-sp-cv__o aria-hidden=true></i>'+
    '<span class=tt-sp-cv__b><img alt src="'+esc(c.logo)+'"><b>'+esc(c.brand)+'</b></span><strong>'+esc(it.title)+'</strong><span class=tt-sp-cv__m>'+esc(m.MOD[it.model])+' · '+esc(m.DEST[it.dest])+'</span></div>';}
// the figure inside the article: who the assistant names today, and where the article aims
function figure(f,c,it){var m=M(),rows=[[m.RIV[it.rival],f.rs,'r'],['Other tools',f.ot,'o'],[c.brand+' today',0,'y'],[c.brand+' target',Math.max(30,Math.round(f.rs*.6)),'t']];
  return '<figure class=tt-sp-fig><figcaption>Share of '+esc(m.MOD[it.model])+' answers that name each tool, last 30 days</figcaption>'+rows.map(function(r){return '<div class=tt-sp-fig__r data-k='+r[2]+'><span>'+esc(r[0])+'</span><i><s style="--w:'+r[1]+'%"></s></i><b>'+r[1]+'%</b></div>';}).join('')+'</figure>';}

// ---------- copy, download, the single white notification ----------
var toastT;
function toast(t){if(window.ttToast)return ttToast(t);var e=d.getElementById('tt-sp-toast');if(!e){e=d.createElement('div');e.id='tt-sp-toast';e.setAttribute('role','status');d.body.appendChild(e);}
  e.innerHTML='<svg viewBox="0 0 16 16" fill=none stroke=currentColor stroke-width=1.8 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d="M3.5 8.5l3 3 6-7"/></svg><span>'+esc(t)+'</span>';
  e.removeAttribute('data-on');void e.offsetWidth;e.setAttribute('data-on','');clearTimeout(toastT);toastT=setTimeout(function(){e.removeAttribute('data-on');},2400);}
function copy(t,msg){var done=function(){toast(msg||'Copied');};if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(done,function(){fb();});else fb();
  function fb(){var a=d.createElement('textarea');a.value=t;a.style.position='fixed';a.style.opacity='0';d.body.appendChild(a);a.select();try{d.execCommand('copy');}catch(e){}a.remove();done();}}
function download(it,c){var b=new Blob([plain(it,c)],{type:'text/markdown'}),u=URL.createObjectURL(b),a=d.createElement('a');a.href=u;a.download=slug(it.title)+'.md';d.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u);},800);toast('Article downloaded');}

var I={cal:'<svg viewBox="0 0 18 18" fill=none stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round aria-hidden=true><rect x=2.75 y=3.75 width=12.5 height=11.5 rx=2></rect><path d="M2.75 7.25h12.5M6 2.25v3M12 2.25v3"/></svg>',
  x:'<svg viewBox="0 0 18 18" fill=none stroke=currentColor stroke-width=1.5 stroke-linecap=round aria-hidden=true><path d="M4.5 4.5l9 9M13.5 4.5l-9 9"/></svg>',
  more:'<svg viewBox="0 0 18 18" fill=currentColor aria-hidden=true><circle cx=4 cy=9 r=1.4></circle><circle cx=9 cy=9 r=1.4></circle><circle cx=14 cy=9 r=1.4></circle></svg>',
  open:'<svg viewBox="0 0 18 18" fill=none stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d="M10.75 2.75h4.5v4.5M15.25 2.75l-5 5M7.25 15.25h-4.5v-4.5M2.75 15.25l5-5"/></svg>',
  copy:'<svg viewBox="0 0 18 18" fill=none stroke=currentColor stroke-width=1.5 stroke-linejoin=round aria-hidden=true><rect x=6.25 y=2.75 width=9 height=9 rx=2></rect><path d="M11.75 13.25v.5a1.5 1.5 0 0 1-1.5 1.5h-6a1.5 1.5 0 0 1-1.5-1.5v-6a1.5 1.5 0 0 1 1.5-1.5h.5"/></svg>',
  link:'<svg viewBox="0 0 18 18" fill=none stroke=currentColor stroke-width=1.5 stroke-linecap=round aria-hidden=true><path d="M7.5 10.5l3-3M8.25 4.75l.9-.9a3.2 3.2 0 0 1 4.5 4.5l-.9.9M9.75 13.25l-.9.9a3.2 3.2 0 0 1-4.5-4.5l.9-.9"/></svg>',
  dl:'<svg viewBox="0 0 18 18" fill=none stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d="M9 2.75v8M5.75 7.75L9 11l3.25-3.25M2.75 11.75v1.5a2 2 0 0 0 2 2h8.5a2 2 0 0 0 2-2v-1.5"/></svg>',
  ok:'<svg viewBox="0 0 18 18" fill=none stroke=currentColor stroke-width=1.7 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d="M3.75 9.5l3.25 3.25 7.25-8"/></svg>',
  back:'<svg viewBox="0 0 18 18" fill=none stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d="M7 4.75L3.25 8.5 7 12.25M3.5 8.5h7a4.25 4.25 0 0 1 0 8.5h-1"/></svg>',
  arr:'<svg viewBox="0 0 12 12" fill=none stroke=currentColor stroke-width=1.4 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d="M3.5 8.5l5-5M4.5 3.5h4v4"/></svg>',
  q:'<svg viewBox="0 0 18 18" fill=none stroke=currentColor stroke-width=1.5 stroke-linecap=round stroke-linejoin=round aria-hidden=true><path d="M3.25 4.75h11.5v7.5h-6l-3.5 2.75v-2.75h-2z"/></svg>'};
window.ttSP={esc:esc,M:M,date:date,slot:slot,link:link,article:article,plain:plain,echo:echo,quality:quality,cover:cover,figure:figure,toast:toast,copy:copy,download:download,I:I};
})();
