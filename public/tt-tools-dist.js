(function(){
// Free Tools, category 3: distribution on Substack, Medium, Reddit, X, LinkedIn (tools 11, 13, 14, 15).
var T=window.ttTW;if(!T)return;
var d=document,q=T.q,qa=T.qa,esc=T.esc,S=T.S,I=T.I;
var IC={
  md:S('<rect x="1.75" y="3.75" width="14.5" height="10.5" rx="2"/><path d="M4.5 11.25v-4.5l2 2.25 2-2.25v4.5M12.25 6.75v4.5M10.75 9.75l1.5 1.5 1.5-1.5"/>'),
  hook:S('<path d="M15.25 8.75c0 3.3-2.8 5.75-6.25 5.75-.9 0-1.75-.15-2.5-.45l-3.75 1.2 1.15-3.2a5.4 5.4 0 0 1-1.15-3.3C2.75 5.45 5.55 3 9 3s6.25 2.45 6.25 5.75z"/><path d="M6.25 8.75h.01M9 8.75h.01M11.75 8.75h.01"/>',1.75),
  thread:S('<rect x="3.25" y="2.25" width="11.5" height="4.5" rx="1.5"/><rect x="3.25" y="11.25" width="11.5" height="4.5" rx="1.5"/><path d="M6.25 6.75v4.5"/>'),
  link:S('<path d="M7.5 10.5a3 3 0 0 0 4.24 0l2.5-2.5a3 3 0 0 0-4.24-4.24l-.75.75"/><path d="M10.5 7.5a3 3 0 0 0-4.24 0l-2.5 2.5a3 3 0 0 0 4.24 4.24l.75-.75"/>'),
  rich:S('<path d="M3.75 4.25h10.5M3.75 7.75h6.5M3.75 11.25h10.5M3.75 14.75h6.5"/>')
};
function cap(s){return s?s.charAt(0).toUpperCase()+s.slice(1):s;}
function seg(name,opts,on){return '<div class=tw-seg role=group aria-label="'+esc(name)+'">'+opts.map(function(o){return '<button type=button data-'+name+'="'+o[0]+'" aria-pressed='+(o[0]===on)+'>'+esc(o[1])+'</button>';}).join('')+'</div>';}
function segOn(el,name,v){qa('[data-'+name+']',el).forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-'+name)===v?'true':'false');});}

// tiny Markdown to HTML, used for previews and rich-text copy
function inl(s){var cd=[];s=esc(s).replace(/`([^`]+)`/g,function(_,c){cd.push(c);return '\u0000'+(cd.length-1)+'\u0000';});
  s=s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g,'<img alt="$1" src="$2">').replace(/\[([^\]]+)\]\(([^)\s]+)\)/g,'<a href="$2">$1</a>').replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?!\*)/g,'$1<em>$2</em>').replace(/~~([^~]+)~~/g,'<s>$1</s>').replace(/==([^=]+)==/g,'<mark>$1</mark>').replace(/&lt;(\/?(?:mark|figcaption|u|s|sup))&gt;/g,'<$1>');
  return s.replace(/\u0000(\d+)\u0000/g,function(_,i){return '<code>'+cd[+i]+'</code>';});}
function mdToHtml(src){var A=String(src||'').split('\n'),o=[],i=0;
  function cells(r){return r.trim().replace(/^\||\|$/g,'').split('|').map(function(c){return c.trim();});}
  while(i<A.length){var l=A[i];
    if(/^```/.test(l)){var b=[];i++;while(i<A.length&&!/^```/.test(A[i]))b.push(A[i++]);i++;o.push('<pre><code>'+esc(b.join('\n'))+'</code></pre>');continue;}
    if(!l.trim()){i++;continue;}
    var h=l.match(/^(#{1,6})\s+(.*)/);if(h){o.push('<h'+h[1].length+'>'+inl(h[2])+'</h'+h[1].length+'>');i++;continue;}
    if(/^\s*(\*\s*\*\s*\*|-{3,}|_{3,}|\*{3,})\s*$/.test(l)){o.push('<hr>');i++;continue;}
    if(/^\{%/.test(l)){o.push('<p class=tw-liq>'+esc(l)+'</p>');i++;continue;}
    var im=l.match(/^!\[([^\]]*)\]\(([^)\s]+)\)\s*$/);if(im){var fc='';if(A[i+1]&&/^(\*[^*].*\*|<figcaption>.*<\/figcaption>)$/.test(A[i+1].trim())){fc=A[i+1].trim().replace(/^\*|\*$/g,'').replace(/<\/?figcaption>/g,'');i++;}o.push('<figure><img alt="'+esc(im[1])+'" src="'+esc(im[2])+'">'+(fc?'<figcaption>'+inl(fc)+'</figcaption>':'')+'</figure>');i++;continue;}
    if(/^\s*\|/.test(l)&&A[i+1]&&/^\s*\|?\s*:?-{2,}/.test(A[i+1])){var rows=[];while(i<A.length&&/^\s*\|/.test(A[i]))rows.push(A[i++]);o.push('<table><thead><tr>'+cells(rows[0]).map(function(c){return '<th>'+inl(c)+'</th>';}).join('')+'</tr></thead><tbody>'+rows.slice(2).map(function(r){return '<tr>'+cells(r).map(function(c){return '<td>'+inl(c)+'</td>';}).join('')+'</tr>';}).join('')+'</tbody></table>');continue;}
    if(/^>\s?/.test(l)){var qb=[];while(i<A.length&&/^>\s?/.test(A[i]))qb.push(A[i++].replace(/^>\s?/,''));o.push('<blockquote>'+mdToHtml(qb.join('\n'))+'</blockquote>');continue;}
    var UL=/^\s*[-*+]\s+/,OL=/^\s*\d+[.)]\s+/;
    if(UL.test(l)||OL.test(l)){var isO=OL.test(l),re=isO?OL:UL,it=[];while(i<A.length&&re.test(A[i]))it.push('<li>'+inl(A[i++].replace(re,'').replace(/^\[ \]\s/,'☐ ').replace(/^\[x\]\s/i,'☑ '))+'</li>');o.push((isO?'<ol>':'<ul>')+it.join('')+(isO?'</ol>':'</ul>'));continue;}
    var p=[l];i++;while(i<A.length&&A[i].trim()&&!/^(#{1,6}\s|>|```|\s*[-*+]\s+|\s*\d+[.)]\s+|\s*\||!\[|\{%)/.test(A[i]))p.push(A[i++]);o.push('<p>'+p.map(inl).join('<br>')+'</p>');}
  return o.join('\n');}

// ---------- 11. Multi-platform Markdown formatter ----------
var MD_EX="# How we cut onboarding time by 40%\n\n<aside>\n💡 TL;DR: we removed 3 steps and added a checklist.\n</aside>\n\nOur onboarding had ==too many steps==. Here is what changed.\n\n## The checklist\n\n- [x] Connect your data\n- [ ] Invite your team\n    - Send the invite link\n- [ ] Publish your first report\n\n<details>\n<summary>Why a checklist?</summary>\nPeople finish what they can see.\n</details>\n\n---\n\n## The numbers\n\n| Metric | Before | After |\n| --- | --- | --- |\n| Time to value | 12 min | 7 min |\n| Activation | 21% | 38% |\n\n```js\nconst steps = ['connect', 'invite', 'publish'];\n```\n\n![Onboarding checklist](https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b)\n\nRead the full post-mortem in our [Notion doc](https://www.notion.so/acme/post-mortem-123)[^1].\n\n[^1]: Internal data, Q1 2026.";
function convert(src,tg){var log=[],t=String(src||'').replace(/\r\n?/g,'\n'),n;
  function L(k,c){if(c)log.push([k,c]);}
  n=(t.match(/[\u200b\u200c\u200d\ufeff]/g)||[]).length+(t.match(/\u00a0/g)||[]).length;t=t.replace(/[\u200b\u200c\u200d\ufeff]/g,'').replace(/\u00a0/g,' ');L('Invisible characters removed',n);
  var codes=[];t=t.replace(/^```([\w+-]*)[^\n]*\n([\s\S]*?)\n```[ \t]*$/gm,function(_,lang,body){codes.push([lang,body]);return '\u0000C'+(codes.length-1)+'\u0000';});
  t=t.replace(/[ \t]+$/gm,'');
  n=0;t=t.replace(/<aside>\s*([\s\S]*?)\s*<\/aside>/g,function(_,b){n++;return b.trim().split('\n').map(function(x){return '> '+x.trim();}).join('\n>\n');});L('Notion callouts turned into quotes',n);
  n=0;t=t.replace(/<details>\s*<summary>([\s\S]*?)<\/summary>\s*([\s\S]*?)\s*<\/details>/g,function(_,s,b){n++;return tg==='devto'?'{% details '+s.trim()+' %}\n'+b.trim()+'\n{% enddetails %}':'**'+s.trim()+'**\n\n'+b.trim();});L(tg==='devto'?'Toggles turned into {% details %} blocks':'Toggles unfolded (no toggle support)',n);
  var title='',m=t.match(/^\s*# (.+)\n/);if(m){title=m[1].trim();t=t.slice(m[0].length);L('First H1 moved to the post title',1);}
  n=0;t=t.replace(/^(#{1,6}) /gm,function(_,h){var lv=h.length,nl=lv;if(lv===1)nl=2;if(tg==='medium'&&lv>3)nl=3;if(nl!==lv)n++;return '#'.repeat(nl)+' ';});L(tg==='medium'?'Headings mapped to Medium’s 2 levels':'Extra H1 headings demoted to H2',n);
  n=0;t=t.replace(/^\s*([-*_])(?:\s*\1){2,}\s*$/gm,function(){n++;return tg==='medium'?'* * *':'---';});L('Dividers normalized',n);
  n=0;t=t.replace(/==([^=\n]+)==/g,function(_,x){n++;return tg==='devto'?'<mark>'+x+'</mark>':'**'+x+'**';});L(tg==='devto'?'Highlights turned into <mark>':'Highlights turned into bold',n);
  if(tg==='medium'){n=0;t=t.replace(/~~([^~\n]+)~~/g,function(_,x){n++;return x;});L('Strikethrough removed (not supported on Medium)',n);}
  n=0;t=t.replace(/^(\s*[-*+]\s+)\[( |x|X)\]\s+/gm,function(_,b,c){n++;return tg==='devto'?b+'['+(c===' '?' ':'x')+'] ':b+(c===' '?'☐ ':'☑ ');});L(tg==='devto'?'Task lists kept':'Checkboxes turned into ☐ / ☑',n);
  n=0;t=t.replace(/^([ \t]+)([-*+]|\d+[.)])\s+/gm,function(_,ind,b){n++;if(tg==='medium')return '- ';var lv=Math.max(1,Math.round(ind.replace(/\t/g,'    ').length/4));return '  '.repeat(lv)+b+' ';});L(tg==='medium'?'Nested bullets flattened (one level on Medium)':'Nested bullets re-indented',n);
  if(tg!=='devto'){n=0;t=t.replace(/(^\|.*\|[ \t]*\n\|[ \t:|-]+\|[ \t]*\n(?:\|.*\|[ \t]*\n?)*)/gm,function(tb){n++;var R=tb.trim().split('\n').map(function(r){return r.trim().replace(/^\||\|$/g,'').split('|').map(function(c){return c.trim();});}),H=R[0];
    return R.slice(2).map(function(r){return '- **'+r[0]+'**: '+H.slice(1).map(function(h,i){return h+' '+(r[i+1]||'—');}).join(' · ');}).join('\n')+'\n';});L('Tables turned into lists (no tables on '+(tg==='medium'?'Medium':'Substack')+')',n);}
  n=0;t=t.replace(/^(!\[([^\]]*)\]\(([^)\s]+)\))[ \t]*$/gm,function(all,img,alt,url,off,str){var next=str.slice(off+all.length).replace(/^\n/,'').split('\n')[0]||'';if(!alt.trim()||/^\*[^*].*\*$/.test(next.trim())||/<figcaption>/.test(next))return all;n++;return img+'\n'+(tg==='devto'?'<figcaption>'+alt.trim()+'</figcaption>':'*'+alt.trim()+'*');});L('Image captions added under images',n);
  var local=(t.match(/!\[[^\]]*\]\((?!https?:)[^)]+\)/g)||[]).length;
  var fn={},fc=0;t=t.replace(/^\[\^([^\]]+)\]:\s*(.+)$/gm,function(_,k,v){fn[k]=v;return '\u0000F';}).replace(/\n?\u0000F/g,'');
  var keys=Object.keys(fn);if(keys.length){t=t.replace(/\[\^([^\]]+)\]/g,function(_,k){if(!fn[k])return _;fc++;return tg==='devto'?'<sup>'+(keys.indexOf(k)+1)+'</sup>':'['+(keys.indexOf(k)+1)+']';});t=t.trimEnd()+'\n\n---\n\n'+keys.map(function(k,i){return (i+1)+'. '+fn[k];}).join('\n');L('Footnotes moved to a notes list',keys.length);}
  n=0;t=t.replace(/\$\$([\s\S]+?)\$\$/g,function(_,x){n++;return tg==='devto'?'{% katex %}'+x.trim()+'{% endkatex %}':'`'+x.trim()+'`';});L(tg==='devto'?'Math turned into {% katex %}':'Math turned into inline code (no math support)',n);
  if(tg==='devto'){n=0;t=t.replace(/^(https?:\/\/(?:www\.)?(?:youtube\.com|youtu\.be|twitter\.com|x\.com|github\.com|codepen\.io|codesandbox\.io)\/\S+)$/gm,function(u){n++;return '{% embed '+u+' %}';});L('Bare links turned into embeds',n);}
  var notion=(t.match(/\]\(https?:\/\/(?:www\.)?notion\.(?:so|site)\/[^)]+\)/g)||[]).length;
  var lost=0;t=t.replace(/\u0000C(\d+)\u0000/g,function(_,i){var c=codes[+i];if(c[0]&&tg!=='devto')lost++;return '```'+(tg==='devto'?c[0]:'')+'\n'+c[1]+'\n```';});L('Code languages removed (no syntax highlighting)',lost);
  if(codes.length)L('Code blocks preserved',codes.length);
  t=t.replace(/\n{3,}/g,'\n\n').replace(/([^\n])\n(#{2,6} )/g,'$1\n\n$2').trim()+'\n';
  var warn=[];if(local)warn.push({s:'bad',t:local+' local image'+(local>1?'s':''),d:'Notion exports images as local files. Upload them on the platform, links to your computer will break.'});
  if(notion)warn.push({s:'warn',t:notion+' link'+(notion>1?'s':'')+' to Notion pages',d:'Readers without access to your workspace will hit a login wall. Link to public pages instead.'});
  return {md:t,title:title,log:log,warn:warn};}
function mountMdfmt(el){
  var st={tg:'medium',view:'md'};
  el.innerHTML='<div class=tw-2><div class=tw-col><div class=tw-box><div class=tw-h><span>Markdown from Notion, Obsidian or Google Docs</span><button type=button class="tw-btn s sm" data-ex>'+I.wand+'Try an example</button></div><textarea class="tw-ta mono" data-src style=min-height:360px placeholder="Paste your Markdown export here…"></textarea></div><div class=tw-box><h3>What we fixed</h3><div data-log></div></div></div>'+
    '<div class="tw-sticky tw-col"><div class=tw-box><div class=tw-h><span>Target platform</span>'+seg('tg',[['medium','Medium'],['substack','Substack'],['devto','Dev.to']],'medium')+'</div><div data-title></div><div class=tw-h style="margin-top:4px"><span>Result</span>'+seg('view',[['md','Markdown'],['pv','Preview']],'md')+'</div><div data-out></div><div class=tw-row style="margin-top:12px;justify-content:space-between;align-items:center" data-rich><span class=tw-hint style=margin:0 data-tip></span><button type=button class=tw-btn data-copyrich>'+IC.rich+'<span>Copy as rich text</span></button></div></div></div></div>';
  var src=q('[data-src]',el),out=q('[data-out]',el),logE=q('[data-log]',el),res=null;
  var TIP={medium:'Paste into the Medium editor: headings, quotes, lists and code keep their format.',substack:'Paste into the Substack editor: formatting is kept, no Markdown symbols left behind.',devto:'Dev.to reads Markdown natively: copy the Markdown and paste it into the editor.'};
  function run(){res=convert(src.value,st.tg);
    q('[data-title]',el).innerHTML=res.title?'<div class=tw-ttl data-tt-notr><span>Post title</span><b>'+esc(res.title)+'</b>'+T.copyV(res.title)+'</div>':'';
    out.innerHTML=!src.value.trim()?'<div class=tw-ghost><b>Your clean Markdown appears here</b>Callouts, toggles, dividers, captions and code blocks fixed for the platform you pick.</div>':st.view==='md'?T.codeBox(st.tg+'-ready.md',res.md,1):'<div class="tw-reader tw-pv" data-tt-notr data-tg="'+st.tg+'">'+(res.title?'<h1>'+esc(res.title)+'</h1>':'')+mdToHtml(res.md)+'</div>';
    logE.innerHTML=!src.value.trim()?'<p class=tw-hint style=margin:0>Every conversion is listed here.</p>':T.checks(res.warn.concat(res.log.map(function(x){return {s:'ok',t:x[0],d:x[1]+' change'+(x[1]>1?'s':'')};})).concat(res.log.length||res.warn.length?[]:[{s:'ok',t:'Nothing to fix',d:'This Markdown is already clean for '+st.tg+'.'}]));
    q('[data-tip]',el).textContent=TIP[st.tg];q('[data-copyrich]',el).hidden=st.tg==='devto';}
  src.addEventListener('input',T.debounce(run,150));
  el.addEventListener('click',function(e){var b;
    if((b=e.target.closest('[data-tg]'))){st.tg=b.getAttribute('data-tg');segOn(el,'tg',st.tg);run();return;}
    if((b=e.target.closest('[data-view]'))){st.view=b.getAttribute('data-view');segOn(el,'view',st.view);run();return;}
    if(e.target.closest('[data-ex]')){src.value=MD_EX;run();return;}
    if((b=e.target.closest('[data-copyrich]'))&&res){var html=(res.title?'<h1>'+esc(res.title)+'</h1>':'')+mdToHtml(res.md),sp=q('span',b);
      var done=function(){sp.textContent='Copied';clearTimeout(b._t);b._t=setTimeout(function(){sp.textContent='Copy as rich text';},1500);};
      if(window.ClipboardItem&&navigator.clipboard&&navigator.clipboard.write)navigator.clipboard.write([new ClipboardItem({'text/html':new Blob([html],{type:'text/html'}),'text/plain':new Blob([res.md],{type:'text/plain'})})]).then(done,function(){navigator.clipboard.writeText(res.md).then(done);});
      else if(navigator.clipboard)navigator.clipboard.writeText(res.md).then(done);}});
  run();
}

// ---------- 13. Reddit / Hacker News hook creator ----------
var PROMO=/\b(best|ultimate|amazing|revolutionary|game[- ]?changer|must[- ]have|launch(ed|ing)?|introducing|check out|sign up|discount|% off|sale|free trial|try it|our new|we built the|incredible|insane|crazy)\b/i;
var BAIT=/\b(you won['’]t believe|this one trick|secret|shocking|nobody talks about|will blow your mind)\b/i;
function checkTitle(t,pf,brand){var C=[],len=t.length,max=pf==='hn'?80:300;
  if(!t.trim())return [];
  C.push(len>max?{s:'bad',t:len+' characters',d:pf==='hn'?'Hacker News cuts titles at 80 characters.':'Too long for Reddit.'}:len>(pf==='hn'?70:140)?{s:'warn',t:len+' characters',d:'Shorter titles get more clicks. Aim for '+(pf==='hn'?'60 to 70':'60 to 120')+'.'}:{s:'ok',t:len+' characters',d:'A comfortable length for '+(pf==='hn'?'Hacker News':'Reddit')+'.'});
  if(brand&&t.toLowerCase().indexOf(brand.toLowerCase())>-1)C.push({s:'bad',t:'Your brand is in the title',d:'Moderators read it as self-promotion. Put the brand in your first comment with a disclosure.'});
  if(/https?:\/\/|www\.|\b[a-z0-9-]+\.(com|io|ai|app|co|net|org|dev|xyz|so)\b/i.test(t))C.push({s:'bad',t:'Link in the title',d:'Links in titles are a fast track to removal.'});
  if(PROMO.test(t))C.push({s:'warn',t:'Promotional wording: “'+t.match(PROMO)[0]+'”',d:'Swap it for what happened. Communities upvote stories, not pitches.'});
  if(BAIT.test(t))C.push({s:'bad',t:'Clickbait pattern',d:'Clickbait gets flagged on HN and downvoted on Reddit.'});
  if(/!/.test(t))C.push({s:'warn',t:'Exclamation mark',d:'Reads like an ad. A period or nothing at all works better.'});
  if(/\b[A-Z]{4,}\b/.test(t.replace(/\b(SaaS|API|SEO|AI|B2B|B2C|CRM|HN)\b/g,'')))C.push({s:'warn',t:'Words in capitals',d:'Shouting in titles looks spammy.'});
  if(/\p{Extended_Pictographic}/u.test(t))C.push({s:'warn',t:'Emoji in the title',d:pf==='hn'?'HN strips emoji anyway.':'Emoji make titles look like marketing.'});
  if(pf==='hn'&&/^show hn/i.test(t))C.push({s:'warn',t:'“Show HN” prefix',d:'Only for something people can try right now. Blog posts are not Show HN.'});
  if(/\b(I|we|our|my)\b/i.test(t)&&/\d/.test(t))C.push({s:'ok',t:'First-hand and specific',d:'A personal story with a number reads like experience, not advertising.'});
  return C;}
function mountHooks(el){
  var st={pf:'reddit',ang:'exp'};
  el.innerHTML='<div class=tw-2><div class=tw-col><div class=tw-box><div class=tw-f><label class=tw-lbl>Community</label>'+seg('pf',[['reddit','Reddit'],['hn','Hacker News']],'reddit')+'</div>'+
    '<div class=tw-f><label class=tw-lbl>What you did <span>past tense</span></label><input class=tw-in data-k=did placeholder="rewrote our onboarding emails"></div>'+
    '<div class=tw-f><label class=tw-lbl>Topic <span>a noun</span></label><input class=tw-in data-k=topic placeholder="onboarding emails"></div>'+
    '<div class=tw-fg><div class=tw-f><label class=tw-lbl>Result</label><input class=tw-in data-k=res placeholder="activation went from 21% to 38%"></div><div class=tw-f><label class=tw-lbl>Timeframe</label><input class=tw-in data-k=tf placeholder="6 weeks"></div></div>'+
    '<div class=tw-fg><div class=tw-f><label class=tw-lbl>Lessons <span>number</span></label><input class=tw-in data-k=n placeholder="5" inputmode=numeric></div><div class=tw-f><label class=tw-lbl>Your brand <span>kept out of titles</span></label><input class=tw-in data-k=brand placeholder="UseWok"></div></div>'+
    '<button type=button class="tw-btn s sm" data-ex>'+I.wand+'Try an example</button></div>'+
    '<div class=tw-box><h3>Anti-ban title check</h3><input class=tw-in data-chk placeholder="Paste any title to check it" style=width:100%><div data-chkres style=margin-top:12px></div></div></div>'+
    '<div class="tw-sticky tw-col"><div class=tw-box><div class=tw-h><span>Discussion angles</span>'+seg('ang',[['exp','Experience'],['fail','Failure'],['lesson','Lesson learned'],['data','Raw data']],'exp')+'</div><div data-out></div></div><div data-cm></div></div></div>';
  function g(k){return (q('[data-k='+k+']',el).value||'').trim();}
  function titles(){var did=g('did')||'changed how we work',tp=g('topic')||'our process',rs=g('res')||'the numbers moved',tf=g('tf')||'a few weeks',n=g('n')||'5',hn=st.pf==='hn';
    var A={exp:hn?['What we learned when we '+did,tf+' after we '+did+': '+rs,'We '+did+'. Here is what happened','Notes from '+tf+' of working on '+tp]:['I '+did+' over '+tf+'. Here’s what actually changed',cap(tf)+' after we '+did+': '+rs,'What happened when we '+did+' ('+rs+')','We '+did+'. Notes on what worked and what didn’t'],
      fail:hn?[cap(tp)+': a post-mortem','We '+did+' and it did not go as planned','What we got wrong about '+tp,'Mistakes we made with '+tp+' ('+tf+')']:['We '+did+' and it didn’t go as planned. Post-mortem','Our '+tp+' experiment: '+tf+', '+rs+', and the mistakes behind it','Where I got '+tp+' wrong, and what it taught me','Things I’d do differently about '+tp],
      lesson:hn?['Lessons from '+tf+' of '+tp,n+' things we learned about '+tp,'Ask HN: How do you approach '+tp+'?','The one change behind '+rs]:[n+' lessons from '+tf+' working on '+tp,'Lessons learned after we '+did,'The one change behind '+rs,'What nobody told me about '+tp],
      data:hn?['We '+did+'. The data',cap(tp)+' after '+tf+': '+rs,'Measuring '+tp+' for '+tf,'Our '+tp+' numbers, unpolished']:['Raw numbers: we '+did+', '+rs,'We tracked '+tp+' for '+tf+'. Here’s the data',cap(rs)+': a breakdown after '+tf,'Sharing our '+tp+' data, no spin']};
    return A[st.ang].map(function(t){return t.replace(/\s+/g,' ').replace(/\s([,.:])/g,'$1');});}
  function run(){var L=titles(),hn=st.pf==='hn',br=g('brand');
    q('[data-out]',el).innerHTML='<ul class=tw-tl data-tt-notr>'+L.map(function(t,i){var C=checkTitle(t,st.pf,br),bad=C.some(function(c){return c.s==='bad';}),wn=C.some(function(c){return c.s==='warn';});
      return '<li style="animation-delay:'+(i*40)+'ms"><div><p>'+esc(t)+'</p><span>'+T.pill(bad?'bad':wn?'warn':'ok',bad?'Risky':wn?'Check wording':'Safe to post')+'<em>'+t.length+(hn?' / 80':'')+' characters</em></span></div>'+T.copyV(t)+'</li>';}).join('')+'</ul>'+
      '<p class=tw-hint>'+(hn?'HN favors plain, factual titles. Post the article link, then add context as the first comment.':'Pick a subreddit where this is on-topic, read its rules, and post as text with the link at the end, not as a link post.')+'</p>';
    var did=g('did')||'changed how we work',rs=g('res')||'the numbers moved',tf=g('tf')||'a few weeks',tp=g('topic')||'our process';
    var cm='Some context: over '+tf+' we '+did+'. The short version: '+rs+'.\n\nWhat we did:\n1. …\n2. …\n3. …\n\nWhat surprised us: …\n\nWhat I’d do differently: …\n\n'+(br?'Disclosure: I work at '+br+'. Happy to share the raw numbers, no links needed.\n\n':'')+'Curious how others handle '+tp+'. What worked for you?';
    q('[data-cm]',el).innerHTML='<div class=tw-box><h3>First comment</h3>'+T.codeBox('first-comment.txt',cm)+'<p class=tw-hint>The first comment carries the context and the disclosure, so the title can stay a story.</p></div>';chk();}
  function chk(){var v=q('[data-chk]',el).value;q('[data-chkres]',el).innerHTML=v.trim()?T.checks(checkTitle(v,st.pf,g('brand'))):'<p class=tw-hint style=margin:0>We check length, links, brand mentions, hype words, capitals, emoji and clickbait.</p>';}
  el.addEventListener('input',T.debounce(run,120));
  el.addEventListener('click',function(e){var b;
    if((b=e.target.closest('[data-pf]'))){st.pf=b.getAttribute('data-pf');segOn(el,'pf',st.pf);run();return;}
    if((b=e.target.closest('[data-ang]'))){st.ang=b.getAttribute('data-ang');segOn(el,'ang',st.ang);run();return;}
    if(e.target.closest('[data-ex]')){var ex={did:'rewrote our onboarding emails',topic:'onboarding emails',res:'activation went from 21% to 38%',tf:'6 weeks',n:'5',brand:'UseWok'};Object.keys(ex).forEach(function(k){q('[data-k='+k+']',el).value=ex[k];});run();}});
  run();
}

// ---------- 14. Article to X thread & LinkedIn carousel ----------
function xLen(t){var n=0;t.replace(/https?:\/\/\S+/g,function(){n+=23;return '';}).replace(/[\s\S]/gu,function(c){n+=/[\u1100-\uFFFF]|\p{Extended_Pictographic}/u.test(c)&&!/[\u2000-\u206F\u2190-\u21FF]/.test(c)?2:1;return '';});return n;}
function clip(t,max){if(xLen(t)<=max)return t;var w=t.split(' '),o='';for(var i=0;i<w.length;i++){var nx=o?o+' '+w[i]:w[i];if(xLen(nx+'…')>max)break;o=nx;}return o.replace(/[,;:]$/,'')+'…';}
function sections(txt){var L=String(txt||'').replace(/\r/g,'').split('\n'),title='',secs=[],cur={h:'',p:[]};
  L.forEach(function(l,i){var m=l.match(/^(#{1,3})\s+(.+)/),t=l.trim();
    if(m&&m[1].length===1&&!title){title=m[2].trim();return;}
    var headish=!m&&t&&t.length<70&&!/[.!?:,]$/.test(t)&&(L[i+1]||'').trim()&&i>0&&!(L[i-1]||'').trim()&&!/^[-*>|\d]/.test(t);
    if((m&&m[1].length>1)||headish){if(cur.h||cur.p.length)secs.push(cur);cur={h:(m?m[2]:t).replace(/[*_`#]/g,'').trim(),p:[]};return;}
    if(t&&!/^(!\[|```|\|)/.test(t))cur.p.push(t.replace(/^[-*>]\s+/,'').replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/[*_`]/g,''));});
  if(cur.h||cur.p.length)secs.push(cur);
  if(!title){var f=secs[0];if(f&&!f.h&&f.p.length){title=f.p[0].length<90?f.p.shift():'';}else if(f&&f.h){title=f.h;}}
  return {title:title,secs:secs.filter(function(s){return s.h||s.p.length;})};}
function bestSent(ps){var S0=[];ps.forEach(function(p){T.sentences(p).forEach(function(s){S0.push(s);});});
  var sc=function(s){var v=0,n=s.length;if(/\d/.test(s))v+=3;if(n>=50&&n<=200)v+=2;else if(n>240)v-=2;if(/^(in this|in today|let['’]s|this article|we will)/i.test(s))v-=3;if(/\b(because|so|which means|that is why)\b/i.test(s))v+=.5;return v;};
  return S0.sort(function(a,b){return sc(b)-sc(a);})[0]||'';}
var TH_EX="# How we got cited by ChatGPT in 30 days\n\nMost SaaS blogs are invisible to AI assistants. We tested what changes that, on 40 articles, for 30 days.\n\n## Answer first, context second\n\nPages that state the answer in the first two sentences were cited 2.4x more often than pages with a long intro. We rewrote our top 10 intros to 42 words.\n\n## Comparison tables win\n\nPerplexity pulled 7 of our 9 tables straight into its answers. Articles without a table were almost never shown as a summary.\n\n## Fresh pages get quoted\n\n71% of the pages ChatGPT cited for our keywords were updated in the last 90 days. We now refresh our best articles every quarter.\n\n## Third-party mentions matter more than your own blog\n\nWe earned 12 mentions on Reddit threads and roundups that models already cite. That alone moved our share of voice from 8% to 19%.\n\n## What we would do again\n\nStart with the five pages that already get traffic, rewrite them answer-first, add one table each, then earn mentions where AI already looks.";
function mountThread(el){
  var st={tab:'x',tw:[],li:'',open:false};
  el.innerHTML='<div class=tw-2><div class=tw-col><div class=tw-box><div class=tw-h><span>Your article <em class=tw-wc data-wc>0 words</em></span><button type=button class="tw-btn s sm" data-ex>'+I.wand+'Try an example</button></div><textarea class=tw-ta data-src style=min-height:300px placeholder="Paste a full article. Markdown headings (##) work best, plain text works too."></textarea></div>'+
    '<div class=tw-box><div class=tw-fg><div class=tw-f><label class=tw-lbl>Article link</label><input class=tw-in data-k=url placeholder="https://yourbrand.com/blog/post"></div><div class=tw-f><label class=tw-lbl>Display name</label><input class=tw-in data-k=name placeholder="Antoine Valton"></div></div><div class=tw-f><label class=tw-lbl>Handle</label><input class=tw-in data-k=handle placeholder="@usewok"></div></div></div>'+
    '<div class="tw-sticky tw-col"><div class=tw-box><div class=tw-h><span data-hd>Thread</span>'+seg('tab',[['x','X thread'],['li','LinkedIn post'],['car','Carousel']],'x')+'</div><div data-out></div></div></div></div>';
  var src=q('[data-src]',el),out=q('[data-out]',el),A=null;
  function g(k){return (q('[data-k='+k+']',el).value||'').trim();}
  function build(){A=sections(src.value);var url=g('url'),secs=A.secs.filter(function(s){return s.h;}),nug=(secs.length?secs:A.secs).slice(0,4);
    var all=[];A.secs.forEach(function(s){all=all.concat(s.p);});var hookS=bestSent(all);
    var tw=[clip((A.title||'What I learned')+'\n\n'+hookS,250)+'\n\nA thread 🧵'];
    nug.forEach(function(s,i){var b=bestSent(s.p);tw.push(clip((i+1)+'/ '+(s.h?s.h+'\n\n':'')+b,280));});
    tw.push(clip('That’s the short version.\n\n'+(url?'Full article with every number: '+url+'\n\n':'')+'If this was useful, repost the first post so others see it.',280));st.tw=tw;
    var hook=clip(A.title||'What I learned',140),pts=nug.map(function(s){var b=bestSent(s.p);return '→ '+(s.h?s.h+': ':'')+clip(b,150);});
    var words={};all.join(' ').toLowerCase().replace(/[^\p{L}\s]/gu,' ').split(/\s+/).forEach(function(w){if(w.length>5&&!/^(because|before|without|another|through|should|there|their|about|which|would|could|after|these|those|almost|always)$/.test(w))words[w]=(words[w]||0)+1;});
    var tags=Object.keys(words).sort(function(a,b){return words[b]-words[a];}).slice(0,3).map(function(w){return '#'+cap(w);});
    st.li=hook+'\n\n'+clip(hookS,220)+'\n\nHere is what mattered most:\n\n'+pts.join('\n\n')+'\n\n'+(url?'Full article in the first comment.':'What would you add?')+'\n\n'+tags.join(' ');}
  function ringC(n,max){var r=9,L=2*Math.PI*r,p=Math.min(1,n/max),c=n>max?'var(--tw-bad)':n>max*.9?'var(--tw-warn)':'var(--tw-brand)';return '<svg class=tw-cc viewBox="0 0 24 24"><circle cx=12 cy=12 r=9 class=bg /><circle cx=12 cy=12 r=9 stroke="'+c+'" stroke-dasharray="'+L+'" stroke-dashoffset="'+(L*(1-p))+'"/></svg>';}
  function av(){var n=g('name')||'Your Name';return '<span class=tw-av>'+esc(n.trim().split(/\s+/).map(function(w){return w[0];}).join('').slice(0,2).toUpperCase())+'</span>';}
  function draw(){var hd=q('[data-hd]',el);if(!src.value.trim()){out.innerHTML='<div class=tw-ghost><b>Your thread appears here</b>We pick a hook, 4 key points from your H2 sections and a call to action, all within the character limits.</div>';return;}
    var nm=esc(g('name')||'Your Name'),hd2=esc(g('handle')||'@yourhandle');
    if(st.tab==='x'){hd.textContent=st.tw.length+' posts';out.innerHTML='<div class=tw-x data-tt-notr>'+st.tw.map(function(t,i){var n=xLen(t);return '<div class=tw-xp>'+av()+'<div class=b><div class=n><b>'+nm+'</b><span>'+hd2+' · '+(i+1)+'/'+st.tw.length+'</span></div><textarea data-tw='+i+' rows=3 spellcheck=false>'+esc(t)+'</textarea><div class=f><span data-cnt='+i+'>'+ringC(n,280)+'<em>'+(280-n)+'</em></span>'+T.copyV(t)+'</div></div></div>';}).join('')+'</div>'+
      '<div class=tw-row data-all style="margin-top:12px;justify-content:flex-end">'+T.copyV(st.tw.join('\n\n---\n\n'),'Copy the whole thread')+'</div>';qa('textarea',out).forEach(grow);return;}
    if(st.tab==='li'){var n=st.li.length,cut=st.li.length>210?st.li.slice(0,210).replace(/\s+\S*$/,''):st.li;hd.textContent=n+' / 3,000 characters';
      out.innerHTML='<div class=tw-lip data-tt-notr><div class=h>'+av()+'<div><b>'+nm+'</b><span>Founder · 1st</span><span>Now · 🌐</span></div></div><div class=t data-litext>'+esc(st.open?st.li:cut)+(st.open||st.li.length<=210?'':'<button type=button data-more>…see more</button>')+'</div><div class=r><span>👍 ❤️ 💡</span><span>Comment · Repost · Send</span></div></div>'+
        '<div style="margin-top:12px">'+T.codeBox('linkedin-post.txt',st.li)+'</div><p class=tw-hint>LinkedIn shows about 210 characters before “see more”. Your hook has to land there.</p>';return;}
    var slides=[{k:'Cover',t:A.title||'Your title',s:'Swipe →'}].concat(A.secs.filter(function(s){return s.h;}).slice(0,6).map(function(s,i){return {k:'Slide '+(i+2),t:s.h,s:clip(bestSent(s.p),120)};}),[{k:'Last slide',t:'Want the full breakdown?',s:g('url')?'Link in the comments':'Follow for more'}]);
    hd.textContent=slides.length+' slides';
    out.innerHTML='<div class=tw-car data-tt-notr>'+slides.map(function(s,i){return '<div class=tw-sl'+(i===0?' data-cover':'')+'><em>'+esc(s.k)+'</em><b>'+esc(s.t)+'</b><span>'+esc(s.s)+'</span><i>'+(i+1)+'/'+slides.length+'</i></div>';}).join('')+'</div>'+
      '<div style="margin-top:12px">'+T.codeBox('carousel-outline.txt',slides.map(function(s,i){return (i+1)+'. '+s.t+'\n   '+s.s;}).join('\n\n'))+'</div><p class=tw-hint>One idea per slide, under 25 words. Export at 1080 × 1350 for the best reach.</p>';}
  function grow(t){t.style.height='auto';t.style.height=t.scrollHeight+'px';}
  function run(){q('[data-wc]',el).textContent=T.num(T.words(src.value))+' words';build();draw();}
  src.addEventListener('input',T.debounce(run,180));
  qa('[data-k]',el).forEach(function(i){i.addEventListener('input',T.debounce(run,180));});
  out.addEventListener('input',function(e){var t=e.target;if(!t.hasAttribute('data-tw'))return;var i=+t.getAttribute('data-tw');st.tw[i]=t.value;grow(t);var n=xLen(t.value),c=q('[data-cnt="'+i+'"]',out);c.innerHTML=ringC(n,280)+'<em>'+(280-n)+'</em>';c.closest('.f').querySelector('[data-copyv]').setAttribute('data-copyv',t.value);var all=q('[data-all] [data-copyv]',out);if(all)all.setAttribute('data-copyv',st.tw.join('\n\n---\n\n'));});
  el.addEventListener('click',function(e){var b;
    if((b=e.target.closest('[data-tab]'))){st.tab=b.getAttribute('data-tab');segOn(el,'tab',st.tab);draw();return;}
    if(e.target.closest('[data-more]')){st.open=true;draw();return;}
    if(e.target.closest('[data-ex]')){src.value=TH_EX;q('[data-k=url]',el).value='https://usewok.io/blog/cited-by-chatgpt';run();}});
  run();
}

// ---------- 15. UTM & clean campaign link builder ----------
var SRC=['medium','substack','devto','reddit','linkedin','x','newsletter','producthunt','directory'];
var MED={medium:'referral',substack:'referral',devto:'referral',reddit:'social',linkedin:'social',x:'social',newsletter:'email',producthunt:'referral',directory:'referral'};
function slug(v){return String(v||'').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9._-]+/g,'_').replace(/^_+|_+$/g,'');}
function mountUtm(el){
  var st={src:['medium'],tests:{}};
  el.innerHTML='<div class=tw-2><div class=tw-col><div class=tw-box><div class=tw-f><label class=tw-lbl>Destination URL</label><input class=tw-in data-k=url placeholder="https://yourbrand.com/pricing" inputmode=url spellcheck=false></div>'+
    '<div class=tw-f><label class=tw-lbl>Sources <span>pick one or several</span></label><div class=tw-tgs>'+SRC.map(function(s){return '<button type=button data-src="'+s+'" aria-pressed='+(s==='medium')+'>'+s+'</button>';}).join('')+'</div><input class=tw-in data-k=custom placeholder="Custom source, e.g. g2" style="margin-top:8px"></div>'+
    '<div class=tw-fg><div class=tw-f><label class=tw-lbl>Medium <span>auto per source</span></label><input class=tw-in data-k=med placeholder="referral"></div><div class=tw-f><label class=tw-lbl>Campaign</label><input class=tw-in data-k=camp placeholder="brand_studio"></div></div>'+
    '<div class=tw-fg><div class=tw-f><label class=tw-lbl>Content <span>optional</span></label><input class=tw-in data-k=cont placeholder="author_bio"></div><div class=tw-f><label class=tw-lbl>Term <span>optional</span></label><input class=tw-in data-k=term placeholder="ai_visibility"></div></div><div class=tw-msg></div></div>'+
    '<div class=tw-box><h3>Tagging hygiene</h3><div data-hyg></div></div></div><div class="tw-sticky tw-col"><div class=tw-box><div class=tw-h><span>Your tracked links</span><button type=button class="tw-btn sm" data-test>'+I.globe+'Test all links</button></div><div data-out></div></div></div></div>';
  var out=q('[data-out]',el);
  function g(k){return (q('[data-k='+k+']',el).value||'').trim();}
  function links(){var base=T.normUrl(g('url'));if(!base)return [];var srcs=st.src.slice(),cu=slug(g('custom'));if(cu&&srcs.indexOf(cu)<0)srcs.push(cu);
    return srcs.map(function(s){var u=new URL(base),p=u.searchParams;['utm_source','utm_medium','utm_campaign','utm_content','utm_term'].forEach(function(k){p.delete(k);});
      p.set('utm_source',s);p.set('utm_medium',slug(g('med'))||MED[s]||'referral');if(g('camp'))p.set('utm_campaign',slug(g('camp')));if(g('cont'))p.set('utm_content',slug(g('cont')));if(g('term'))p.set('utm_term',slug(g('term')));
      return {s:s,u:u.href,short:u.hostname.replace(/^www\./,'')+(u.pathname==='/'?'':u.pathname)+'?…'+s};});}
  function pretty(u){var x=new URL(u),qs=[];x.searchParams.forEach(function(v,k){qs.push('<span class=k>'+esc(k)+'</span>=<span class=v>'+esc(v)+'</span>');});return '<span class=h>'+esc(x.origin)+'</span><span class=p>'+esc(x.pathname)+'</span>'+(qs.length?'?'+qs.join('<i>&amp;</i>'):'')+(x.hash?'<span class=p>'+esc(x.hash)+'</span>':'');}
  function hyg(){var C=[],raw=[g('med'),g('camp'),g('cont'),g('term'),g('custom')];
    if(!g('url'))C.push({s:'warn',t:'Add a destination URL',d:'We keep its existing parameters and its #anchor in the right place.'});else if(!T.normUrl(g('url')))C.push({s:'bad',t:'This URL looks invalid',d:'Use a full address like https://yourbrand.com/page.'});
    if(raw.some(function(v){return /[A-Z]/.test(v);}))C.push({s:'warn',t:'Capitals lowercased',d:'Analytics treats “Medium” and “medium” as two sources. We lowercase everything.'});
    if(raw.some(function(v){return /\s/.test(v);}))C.push({s:'warn',t:'Spaces turned into underscores',d:'Spaces become %20 in reports and split your data.'});
    if(!g('camp'))C.push({s:'warn',t:'No campaign name',d:'Without utm_campaign, Analytics and Stripe can’t group these visits.'});else C.push({s:'ok',t:'Campaign: '+slug(g('camp')),d:'Consistent snake_case names keep reports clean.'});
    if(g('med')&&['referral','social','email','cpc','paid_social','affiliate','display','organic_social'].indexOf(slug(g('med')))<0)C.push({s:'warn',t:'Non-standard medium “'+slug(g('med'))+'”',d:'GA4 maps channels from the medium. Use referral, social, email or cpc so visits land in the right channel.'});
    q('[data-hyg]',el).innerHTML=T.checks(C);}
  function draw(){hyg();var L=links();if(!L.length){out.innerHTML='<div class=tw-ghost><b>Your links appear here</b>One clean, tracked link per source, with a live check that each one answers HTTP 200 and keeps its UTM tags.</div>';return;}
    out.innerHTML='<div class=tw-utms data-tt-notr>'+L.map(function(l){var r=st.tests[l.u];return '<div class=tw-utm><div class=tw-utm__h><b>'+esc(l.s)+'</b><span class=tw-short>'+esc(l.short)+'</span>'+(r?r==='…'?'<span class=tw-pill style="box-shadow:inset 0 0 0 1px var(--border);color:var(--muted-foreground)"><span class=tw-spin2></span>Testing</span>':T.pill(r.s,r.t):'')+T.copyV(l.u)+'</div><div class=tw-url>'+pretty(l.u)+'</div>'+(r&&r.d?'<p class=tw-hint style="margin:6px 0 0">'+esc(r.d)+'</p>':'')+'</div>';}).join('')+'</div>'+
      (L.length>1?'<div class=tw-row style="margin-top:12px;justify-content:flex-end">'+T.copyV(L.map(function(l){return l.u;}).join('\n'),'Copy all links')+'</div>':'');}
  function test(){var L=links();if(!L.length)return;var b=q('[data-test]',el);T.busy(b,true,'Testing…');var left=L.length;
    L.forEach(function(l){st.tests[l.u]='…';});draw();
    L.forEach(function(l){T.grab(l.u,'browser').then(function(r){var res;if(!r.ok)res={s:'bad',t:'Unreachable',d:T.errMsg(r)};
      else{var kept=false;try{kept=new URL(r.url).searchParams.get('utm_source')===l.s;}catch(e){}
        res=r.status===200?(kept?{s:'ok',t:'HTTP 200 · '+r.ms+' ms'}:{s:'warn',t:'HTTP 200, tags lost',d:'A redirect strips your UTM parameters. Link to the final URL: '+r.url}):{s:r.status<400?'warn':'bad',t:'HTTP '+r.status,d:r.status<400?'Redirects to '+r.url:'This page answers with an error. Fix the URL before sharing it.'};}
      st.tests[l.u]=res;if(--left===0)T.busy(b,false);draw();});});}
  el.addEventListener('input',T.debounce(function(){st.tests={};draw();},120));
  el.addEventListener('click',function(e){var b;
    if((b=e.target.closest('[data-src]'))){var s=b.getAttribute('data-src'),i=st.src.indexOf(s);if(i>-1){if(st.src.length>1||g('custom'))st.src.splice(i,1);}else st.src.push(s);qa('[data-src]',el).forEach(function(x){x.setAttribute('aria-pressed',st.src.indexOf(x.getAttribute('data-src'))>-1);});draw();return;}
    if(e.target.closest('[data-test]'))test();});
  draw();
}

T.add([
  {id:'mdfmt',cat:'dist',k:'Distribution',icon:IC.md,t:'Multi-Platform Markdown Formatter',badge:'Medium · Substack · Dev.to',m:'One click',
   d:'Clean and adapt Markdown from Notion to what Medium, Substack and Dev.to actually support: callouts, code blocks, dividers and image captions included.',
   sub:'Markdown pasted from Notion breaks callouts, code blocks, separators and captions. Pick a platform, we rewrite every block it can’t render.'},
  {id:'hooks',cat:'dist',k:'Distribution',icon:IC.hook,t:'Reddit & Hacker News Hook Creator',badge:'Anti-ban',hot:1,m:'16 angles',
   d:'Get discussion titles built on experience, failure, lessons learned or raw data that spark debate without looking like an ad. Every title is checked against ban triggers.',
   sub:'A promotional title on Reddit or Hacker News gets you banned. Tell us what you did and what happened, we write titles communities actually upvote.'},
  {id:'thread',cat:'dist',k:'Distribution',icon:IC.thread,t:'Article to X Thread & LinkedIn Carousel',badge:'Within limits',m:'From any article',
   d:'Turn a 1,500-word article into a hook, 4 key points and a call to action for X, plus an airy LinkedIn post and a slide-by-slide carousel outline.',
   sub:'Recycling a long article into posts takes hours. We extract your H2 sections and strongest sentences, then fit them to each platform’s character limits.'},
  {id:'utm',cat:'dist',k:'Distribution',icon:IC.link,t:'Clean UTM & Campaign Link Builder',badge:'Live HTTP 200',m:'Batch ready',
   d:'Build tracked links (utm_source=medium, utm_medium=referral, utm_campaign=brand_studio) for every channel, with readable previews and a live HTTP 200 test.',
   sub:'Badly tagged links in articles and directories skew Google Analytics and Stripe. Build them clean once, test that each one works and keeps its tags.'}
],{mdfmt:mountMdfmt,hooks:mountHooks,thread:mountThread,utm:mountUtm});
})();
