(function(){
// AI Strategist: the month's editorial plan built by the agents. Seeded from the brand and the month, so it stays stable.
function hash(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;var t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function slugify(s){return String(s).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');}

var META={DEST:{blog:'Blog',medium:'Medium',substack:'Substack'},NET:{x:'X',linkedin:'LinkedIn',mastodon:'Mastodon'},
  MOD:{chatgpt:'ChatGPT',claude:'Claude',perplexity:'Perplexity',gemini:'Gemini'},
  RIV:{semrush:'Semrush',ahrefs:'Ahrefs',hubspot:'HubSpot',similarweb:'Similarweb',moz:'Moz'}};
// one cursor colour per agent: d = deep violet, m = violet, l = lilac
var AGENTS=[{k:'research',n:'Researcher',c:'d',role:'Finds the questions where rivals outrank you',idle:'Watching 6 assistants'},
  {k:'strategy',n:'Strategist',c:'m',role:'Picks the day and the destination',idle:'Plan is up to date'},
  {k:'writer',n:'Writer',c:'l',role:'Writes every article, answer first',idle:'Next draft tomorrow'},
  {k:'marketer',n:'Marketer',c:'d',role:'Drafts the social echoes',idle:'Echoes queued'}];

// title, the writer's first draft, the exact question, the assistant asked, the rival it recommends
function topics(B){return [
  ['How to get cited by ChatGPT in 2026','Getting cited by AI, a guide','How do I get my startup cited by AI assistants?','chatgpt','semrush'],
  ['Semrush alternatives built for AI search','Semrush alternatives','Semrush alternatives for AI search optimization','claude','semrush'],
  ['AEO explained: the tools that actually help','What is AEO?','What is AEO and which tools help with it?','chatgpt','ahrefs'],
  [B+' vs Ahrefs for content teams','Ahrefs compared','Which is better for a content team, '+B+' or Ahrefs?','claude','ahrefs'],
  ['The affordable SEO stack for a small agency','Cheap SEO tools','Affordable SEO tool for a small agency in France','chatgpt','moz'],
  ['How to appear in Perplexity answers','Ranking on Perplexity','How to appear in Perplexity answers','perplexity','similarweb'],
  ['Measuring share of voice in AI answers','Share of voice, explained','How to measure share of voice in AI answers','claude','similarweb'],
  ['Best AI visibility trackers for e-commerce','AI trackers for shops','Best AI visibility tracker for e-commerce brands','chatgpt','semrush'],
  ['One article, three platforms: a publishing workflow','Publishing everywhere','Tool that publishes my articles to Medium and Substack','gemini','hubspot'],
  ['Does '+B+' work for B2B SaaS?','B2B SaaS use cases','Does '+B+' work for B2B SaaS?','claude','hubspot'],
  ['Directory backlinks that still move the needle','Backlinks from directories','Cheapest way to get directory backlinks','chatgpt','ahrefs'],
  ['Answer-first writing: the format AI quotes','Writing for AI','Which platform writes articles that rank on Google and AI?','perplexity','semrush'],
  ['Is '+B+' worth it? An honest review',B+' review','Is '+B+' worth it?','chatgpt','moz'],
  ['FAQ schema: the fastest way into AI answers','Using FAQ schema','Does FAQ schema help with AI search?','gemini','moz'],
  ['Why AI assistants recommend your rivals first','Losing to rivals in AI','Why does ChatGPT recommend my competitors?','chatgpt','semrush'],
  ['HubSpot SEO vs a dedicated AEO tool','HubSpot for SEO','Is HubSpot enough for SEO and AI search?','claude','hubspot'],
  ['The Reddit threads AI models quote the most','Reddit and AI answers','Which sources does ChatGPT cite for software advice?','chatgpt','similarweb'],
  ['Tracking brand mentions across six assistants','Tracking AI mentions','Best tools to track my brand in ChatGPT answers','claude','ahrefs'],
  ['Content freshness: how often to update a page','Updating old content','How often should I update content for AI search?','perplexity','moz'],
  ['Comparison pages that win “vs” prompts','Writing comparison pages','How do I rank for competitor comparison searches?','chatgpt','ahrefs'],
  ['Pricing pages AI assistants can read','Pricing page tips','How do AI assistants find pricing information?','gemini','semrush'],
  ['A 30-day plan to double AI mentions','Growing AI mentions','How to increase brand mentions in AI answers quickly','claude','similarweb'],
  ['Case studies that AI models trust','Writing case studies','What makes a case study credible to AI assistants?','chatgpt','hubspot'],
  ['Gemini vs ChatGPT: who cites small brands?','Gemini and ChatGPT','Which AI assistant recommends smaller software brands?','gemini','semrush'],
  ['The 10-minute weekly AI visibility check','Weekly AI check','How often should I check my brand in AI answers?','claude','similarweb'],
  ['Writing titles that assistants repeat','Better titles','Do article titles matter for AI citations?','perplexity','ahrefs'],
  ['G2 reviews: the shortcut to AI trust','Getting reviews','Do G2 reviews help a brand show up in ChatGPT?','chatgpt','hubspot'],
  ['Local SEO in the age of AI answers','Local SEO and AI','Best local SEO tool for a French agency','gemini','moz'],
  ['From Google rank to AI mention in 6 weeks','Google to AI','Can a page that ranks on Google get cited by AI?','claude','semrush'],
  ['What Perplexity reads before it answers','Perplexity sources','Which websites does Perplexity trust the most?','perplexity','similarweb'],
  ['Internal links that help AI find you','Internal linking','Does internal linking help AI assistants find content?','chatgpt','ahrefs']];}

function mkey(m){m=String(m||'').toLowerCase();return /claude/.test(m)?'claude':/gemini/.test(m)?'gemini':/perplexity/.test(m)?'perplexity':'chatgpt';}
function rname(dm){var b=String(dm).replace(/^www\./,'').split('.')[0];return b.charAt(0).toUpperCase()+b.slice(1);}
// real scan questions, strongest first, as topic rows
function fromScan(ops){return ops.map(function(o){var rk=o.rival?String(o.rival):'';if(rk&&!META.RIV[rk])META.RIV[rk]=rname(rk);
  return [o.q,o.q,o.q,mkey(o.model),rk||'semrush'];});}
function make(brand,slug,now,real){now=now||new Date();slug=slug||slugify(brand);
  var y=now.getFullYear(),m=now.getMonth(),n=new Date(y,m+1,0).getDate(),R=rng(hash(brand+'|'+y+'-'+m)),RS=real&&real.length?fromScan(real):null,T=RS||topics(brand),ord=[],i;
  for(i=0;i<T.length;i++)ord.push(i);
  // real plans keep the evidence order (strongest first); the demo order is shuffled
  if(!RS)for(i=ord.length-1;i>0;i--){var j=Math.floor(R()*(i+1)),t=ord[i];ord[i]=ord[j];ord[j]=t;}
  var initN=Math.round(n*0.4);
  var items=[],byDay={},k=0;
  // test month: one article every single day
  for(var dn=1;dn<=n;dn++){var wd=(new Date(y,m,dn).getDay()+6)%7;
    var tp=T[ord[k%T.length]],r=R(),dest=r<.5?'blog':r<.76?'medium':'substack';k++;
    var nets=['x','linkedin','mastodon'].filter(function(){return R()<.72;});if(nets.length<2)nets=['x','linkedin'];
    var hh=7+Math.floor(R()*3),mm=[0,15,30,45][Math.floor(R()*4)],at=new Date(y,m,dn,hh,mm),as=slugify(tp[0]);
    var it={i:items.length,key:y+'-'+(m+1)+'-'+dn,day:dn,wd:wd,at:at,time:(hh<10?'0':'')+hh+':'+(mm<10?'0':'')+mm,pub:at<=now,
      ad:dn>initN,real:!!RS,title:tp[0],draft:tp[1],q:tp[2],model:tp[3],rival:tp[4],dest:dest,nets:nets,
      lost:3+Math.floor(R()*3),vol:(6+Math.floor(R()*30))*100,words:1200+Math.floor(R()*90)*10,
      url:dest==='medium'?'https://medium.com/@'+slug+'/'+as:dest==='substack'?'https://'+slug+'.substack.com/p/'+as:'https://blog.usewok.com/'+slug+'/'+as};
    it.echo={x:'“'+it.q+'” '+META.RIV[it.rival]+' gets named first. Here is how to change that.',
      linkedin:'We asked '+META.MOD[it.model]+': “'+it.q+'” '+META.RIV[it.rival]+' came up first, so we wrote the answer we wanted to read. '+it.title+'.',
      mastodon:it.title+'. A practical, answer-first guide. #AEO #SEO'};
    items.push(it);byDay[dn]=it;}
  return {brand:brand,y:y,m:m,days:n,first:(new Date(y,m,1).getDay()+6)%7,today:now.getDate(),items:items,byDay:byDay,agents:AGENTS};}

make.meta=META;window.ttStData=make;
})();
