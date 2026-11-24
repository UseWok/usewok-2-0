(function(){
// Automatic logo for each AI discussion, picked locally (no AI call) from the first message.
function P(p){return p;}
var IC={
  spark:P('<path d="M8 2.75l1.2 3.3a1.5 1.5 0 0 0 .9.9l3.3 1.2-3.3 1.2a1.5 1.5 0 0 0-.9.9L8 13.55l-1.2-3.3a1.5 1.5 0 0 0-.9-.9l-3.3-1.2 3.3-1.2a1.5 1.5 0 0 0 .9-.9z"/><path d="M14 11.75v3.5M12.25 13.5h3.5"/>'),
  globe:P('<circle cx="9" cy="9" r="6.5"/><path d="M2.5 9h13M9 2.5c1.75 1.8 2.6 4 2.6 6.5S10.75 13.7 9 15.5C7.25 13.7 6.4 11.5 6.4 9S7.25 4.3 9 2.5z"/>'),
  chart:P('<path d="M2.75 15.25h12.5M5 12.5V9M9 12.5V5M13 12.5V7.5"/>'),
  search:P('<circle cx="8" cy="8" r="5"/><path d="M15.25 15.25l-3.7-3.7"/>'),
  doc:P('<path d="M10.25 2.25H5.5A1.5 1.5 0 0 0 4 3.75v10.5a1.5 1.5 0 0 0 1.5 1.5h7a1.5 1.5 0 0 0 1.5-1.5V6z"/><path d="M10.25 2.25V6H14M6.75 9.75h4.5M6.75 12.25h3"/>'),
  code:P('<path d="M6.25 5.5L2.75 9l3.5 3.5M11.75 5.5l3.5 3.5-3.5 3.5"/>'),
  bolt:P('<path d="M9.75 2.25L4 10h4.5l-1 5.75L13.25 8h-4.5z"/>'),
  list:P('<path d="M7.75 4.75h7.5M7.75 9h7.5M7.75 13.25h7.5"/><path d="M2.75 4.75l.9.9 1.6-1.65M2.75 9l.9.9 1.6-1.65M2.75 13.25l.9.9 1.6-1.65"/>'),
  chat:P('<path d="M15.25 8.75c0 3.3-2.8 5.75-6.25 5.75-.9 0-1.75-.15-2.5-.45l-3.75 1.2 1.15-3.2a5.4 5.4 0 0 1-1.15-3.3C2.75 5.45 5.55 3 9 3s6.25 2.45 6.25 5.75z"/>'),
  cart:P('<path d="M2.25 3h1.6l1.6 8.25h8.3l1.5-6H4.4"/><circle cx="6.5" cy="14.5" r="1"/><circle cx="12.75" cy="14.5" r="1"/>'),
  store:P('<path d="M2.75 6.75l1-3.5h10.5l1 3.5a2 2 0 0 1-4 0 2.1 2.1 0 0 1-4.25 0 2 2 0 0 1-4.25 0z"/><path d="M3.75 8.5v6.25h10.5V8.5M7.25 14.75v-3.5h3.5v3.5"/>'),
  tag:P('<path d="M2.75 8.6V3.75a1 1 0 0 1 1-1H8.6a1 1 0 0 1 .7.3l6 6a1 1 0 0 1 0 1.4l-4.85 4.85a1 1 0 0 1-1.4 0l-6-6a1 1 0 0 1-.3-.7z"/><circle cx="6" cy="6" r=".9"/>'),
  up:P('<path d="M2.75 12.75l4-4 3 3 5.5-5.5"/><path d="M11.25 6.25h4v4"/>'),
  down:P('<path d="M2.75 5.25l4 4 3-3 5.5 5.5"/><path d="M11.25 11.75h4v-4"/>'),
  pie:P('<path d="M9 2.75V9h6.25A6.25 6.25 0 0 0 9 2.75z"/><path d="M15.25 10.5A6.25 6.25 0 1 1 7.5 2.9"/>'),
  target:P('<circle cx="9" cy="9" r="6.5"/><circle cx="9" cy="9" r="3.5"/><circle cx="9" cy="9" r=".75"/>'),
  rocket:P('<path d="M7 11l-2.5-.5L6.5 8c1-2.75 4-5.25 8.75-5.25 0 4.75-2.5 7.75-5.25 8.75L7.5 13.5z"/><circle cx="11.25" cy="6.75" r="1.25"/><path d="M4.75 12.25c-.75.5-1.5 2.25-1.5 2.5s1.75-.75 2.5-1.5"/>'),
  mail:P('<rect x="2.25" y="3.75" width="13.5" height="10.5" rx="2"/><path d="M2.75 5l6.25 4.5L15.25 5"/>'),
  mega:P('<path d="M3.75 6.75h2l6.5-3.5v11.5l-6.5-3.5h-2a1.5 1.5 0 0 1-1.5-1.5v-1.5a1.5 1.5 0 0 1 1.5-1.5z"/><path d="M5.75 11.25l1 3.5M15.25 7.5v3"/>'),
  users:P('<circle cx="7" cy="6" r="2.5"/><path d="M2.75 14.75c.6-2.3 2.3-3.5 4.25-3.5s3.65 1.2 4.25 3.5M11.5 3.9a2.5 2.5 0 0 1 0 4.2M12.75 11.4c1.2.5 2.1 1.6 2.5 3.35"/>'),
  user:P('<circle cx="9" cy="6" r="3"/><path d="M3.75 15.25c.7-2.6 2.8-4 5.25-4s4.55 1.4 5.25 4"/>'),
  heart:P('<path d="M9 15s-6.25-3.6-6.25-8.1A3.4 3.4 0 0 1 9 5a3.4 3.4 0 0 1 6.25 1.9C15.25 11.4 9 15 9 15z"/>'),
  star:P('<path d="M9 2.5l1.95 4 4.3.6-3.12 3.03.74 4.3L9 12.4l-3.87 2.03.74-4.3L2.75 7.1l4.3-.6z"/>'),
  video:P('<rect x="2.25" y="4.25" width="9.5" height="9.5" rx="2"/><path d="M11.75 7.5l4-2.25v7.5l-4-2.25"/>'),
  image:P('<rect x="2.75" y="2.75" width="12.5" height="12.5" rx="2.5"/><circle cx="6.75" cy="6.75" r="1.25"/><path d="M15.25 11.5l-3.5-3.5-7.5 7.25"/>'),
  pen:P('<path d="M11.9 3.1a1.6 1.6 0 0 1 2.25 0l.75.75a1.6 1.6 0 0 1 0 2.25L6.5 14.5l-3.75.75.75-3.75z"/><path d="M10.5 4.5l3 3"/>'),
  book:P('<path d="M2.75 3.75h4a2.25 2.25 0 0 1 2.25 2.25v9a1.75 1.75 0 0 0-1.75-1.75h-4.5zM15.25 3.75h-4A2.25 2.25 0 0 0 9 6v9a1.75 1.75 0 0 1 1.75-1.75h4.5z"/>'),
  bulb:P('<path d="M6.75 13.25h4.5M7.25 15.75h3.5"/><path d="M9 2.25a4.75 4.75 0 0 0-2.75 8.6c.4.3.5.65.5 1.15v1.25h4.5V12c0-.5.1-.85.5-1.15A4.75 4.75 0 0 0 9 2.25z"/>'),
  shield:P('<path d="M9 2.25l5.25 2v4.1c0 3.3-2.2 6.1-5.25 7.4-3.05-1.3-5.25-4.1-5.25-7.4v-4.1z"/><path d="M6.75 9l1.6 1.6 3-3.2"/>'),
  lock:P('<rect x="3.75" y="8" width="10.5" height="7.25" rx="2"/><path d="M6 8V5.75a3 3 0 0 1 6 0V8"/>'),
  clock:P('<circle cx="9" cy="9" r="6.5"/><path d="M9 5.5V9l2.25 1.5"/>'),
  cal:P('<rect x="2.75" y="3.75" width="12.5" height="11.5" rx="2"/><path d="M2.75 7.25h12.5M6 2.25v3M12 2.25v3"/>'),
  coin:P('<circle cx="9" cy="9" r="6.5"/><path d="M11 6.9c-.4-.6-1.1-1-2-1-1.2 0-2 .65-2 1.5 0 2 4 1 4 3 0 .85-.8 1.5-2 1.5-.9 0-1.6-.4-2-1M9 4.75v1.15M9 12.1v1.15"/>'),
  card:P('<rect x="2.25" y="4.25" width="13.5" height="9.5" rx="2"/><path d="M2.25 7.5h13.5M5 11h2.5"/>'),
  box:P('<path d="M15.25 5.5L9 2.25 2.75 5.5v7L9 15.75l6.25-3.25z"/><path d="M2.75 5.5L9 8.75l6.25-3.25M9 8.75v7"/>'),
  truck:P('<path d="M1.75 4.25h8.5v8h-8.5zM10.25 7h3l2.5 2.75v2.5h-5.5"/><circle cx="5" cy="13.5" r="1.25"/><circle cx="13" cy="13.5" r="1.25"/>'),
  phone:P('<rect x="5" y="1.75" width="8" height="14.5" rx="2"/><path d="M8 13.25h2"/>'),
  screen:P('<rect x="2.25" y="3.25" width="13.5" height="9" rx="1.5"/><path d="M6.5 15.25h5M9 12.25v3"/>'),
  bot:P('<rect x="3.25" y="5.75" width="11.5" height="8.5" rx="2.5"/><path d="M9 2.75v3M2 9.5v2M16 9.5v2"/><circle cx="6.75" cy="9.75" r=".9"/><circle cx="11.25" cy="9.75" r=".9"/>'),
  compass:P('<circle cx="9" cy="9" r="6.5"/><path d="M11.75 6.25l-1.5 4-4 1.5 1.5-4z"/>'),
  pin:P('<path d="M9 15.75s-5-4.25-5-8.5a5 5 0 0 1 10 0c0 4.25-5 8.5-5 8.5z"/><circle cx="9" cy="7.25" r="1.75"/>'),
  flag:P('<path d="M3.75 15.75V2.75M3.75 3.25h9.5l-2 3 2 3h-9.5"/>'),
  trophy:P('<path d="M5.75 2.75h6.5v4.5a3.25 3.25 0 0 1-6.5 0z"/><path d="M5.75 4.25H3.25a2.25 2.25 0 0 0 2.6 3.1M12.25 4.25h2.5a2.25 2.25 0 0 1-2.6 3.1M9 10.5v2.5M6.25 15.25h5.5l-.5-2.25h-4.5z"/>'),
  gift:P('<rect x="2.25" y="5.25" width="13.5" height="3.5" rx="1"/><path d="M3.75 8.75v5.5a2 2 0 0 0 2 2h6.5a2 2 0 0 0 2-2v-5.5M9 5.25v11M9 5.25S8.25 2 6 2c-1.24 0-1.75.9-1.75 1.5 0 1.6 4.75 1.75 4.75 1.75zM9 5.25S9.75 2 12 2c1.24 0 1.75.9 1.75 1.5 0 1.6-4.75 1.75-4.75 1.75z"/>'),
  link:P('<path d="M7.6 10.4a2.75 2.75 0 0 0 3.9 0l2.4-2.4a2.75 2.75 0 0 0-3.9-3.9l-.85.85"/><path d="M10.4 7.6a2.75 2.75 0 0 0-3.9 0L4.1 10a2.75 2.75 0 0 0 3.9 3.9l.85-.85"/>'),
  sliders:P('<path d="M2.75 5.25h6.5M12.25 5.25h3M2.75 12.75h3M8.75 12.75h6.5"/><circle cx="10.75" cy="5.25" r="1.5"/><circle cx="7.25" cy="12.75" r="1.5"/>'),
  layers:P('<path d="M9 2.75l6.25 3.25L9 9.25 2.75 6z"/><path d="M2.75 9L9 12.25 15.25 9M2.75 12L9 15.25 15.25 12"/>'),
  palette:P('<path d="M9 2.75a6.25 6.25 0 0 0 0 12.5c1 0 1.5-.6 1.5-1.35 0-.9-.75-1.15-.75-2 0-.75.6-1.4 1.4-1.4h1.6a2.5 2.5 0 0 0 2.5-2.5C15.25 5.1 12.45 2.75 9 2.75z"/><circle cx="6" cy="8.25" r=".8"/><circle cx="8.5" cy="5.75" r=".8"/><circle cx="11.75" cy="6.5" r=".8"/>'),
  leaf:P('<path d="M3.25 14.75C3.25 7.5 7.5 3.25 14.75 3.25 14.75 10.5 10.5 14.75 3.25 14.75z"/><path d="M3.25 14.75l6-6"/>'),
  coffee:P('<path d="M3.25 6.75h9v4.5a3.5 3.5 0 0 1-3.5 3.5h-2a3.5 3.5 0 0 1-3.5-3.5z"/><path d="M12.25 8h1.25a1.75 1.75 0 0 1 0 3.5h-1.25M6 2.25v2M9 2.25v2"/>'),
  music:P('<path d="M6.75 13.25V4.25l8-1.5v9"/><circle cx="5" cy="13.25" r="1.75"/><circle cx="13" cy="11.75" r="1.75"/>'),
  plane:P('<path d="M15.6 2.4l-6.85 13-1.65-5.5-5.5-1.65z"/><path d="M15.6 2.4L7.1 9.9"/>'),
  home:P('<path d="M2.75 8L9 2.75 15.25 8v6.25a1 1 0 0 1-1 1h-3v-4h-4.5v4h-3a1 1 0 0 1-1-1z"/>'),
  eye:P('<path d="M1.75 9S4.5 3.75 9 3.75 16.25 9 16.25 9 13.5 14.25 9 14.25 1.75 9 1.75 9z"/><circle cx="9" cy="9" r="2.25"/>'),
  hash:P('<path d="M7.25 2.75l-1.5 12.5M12.25 2.75l-1.5 12.5M3.25 6.5h12M2.75 11.5h12"/>'),
  school:P('<path d="M9 3.25L1.75 6.75 9 10.25l7.25-3.5z"/><path d="M4.75 8.25v3.5c1.2 1.1 2.6 1.75 4.25 1.75s3.05-.65 4.25-1.75v-3.5M16.25 6.75v4"/>'),
  help:P('<circle cx="9" cy="9" r="6.5"/><path d="M6.9 7a2.15 2.15 0 0 1 4.2.6c0 1.4-2.1 1.9-2.1 3"/><circle cx="9" cy="13" r=".5"/>'),
  sun:P('<circle cx="9" cy="9" r="3"/><path d="M9 1.75v1.5M9 14.75v1.5M1.75 9h1.5M14.75 9h1.5M3.9 3.9l1.05 1.05M13.05 13.05l1.05 1.05M3.9 14.1l1.05-1.05M13.05 4.95l1.05-1.05"/>')
};
// keywords (English + French, accents removed)
var KW=[
  ['bot','\\b(ia|ai|chatgpt|gpt|llm|gemini|claude|perplexity|copilot|chatbot|agent|prompt)'],
  ['eye','visib|\\bvu\\b|\\bseen|awareness|notoriete'],
  ['search','\\bseo\\b|search|recherch|keyword|mot.?cle|google|rank|classement|serp'],
  ['target','compet|concurren|benchmark|\\bvs\\b|versus|rival|beat|battre'],
  ['store','shop|store|boutique|e-?commerce|shopify|magasin'],
  ['cart','\\bcart|panier|checkout|\\bvente|\\bsales?\\b|conversion'],
  ['tag','price|pricing|\\bprix|tarif|discount|promo|coupon|solde|remise'],
  ['chart','traffic|trafic|analytic|statist|\\bdata|donnee|metric|kpi|dashboard|tableau de bord|report'],
  ['up','grow|croiss|trend|tendance|increase|augment|boost|scale|improv|amelior'],
  ['down','drop|baisse|decline|chute|lost|perte|decrease'],
  ['rocket','launch|lanc|startup|mvp|go.?to.?market'],
  ['mail','e-?mail|\\bmail|newsletter|courriel|inbox'],
  ['mega','\\bads?\\b|advert|\\bpubs?\\b|publicit|campaign|campagne|marketing|annonce'],
  ['users','audience|customer|client|team|equipe|communit|followers|abonnes'],
  ['user','persona|profil|\\bme\\b|\\bmoi\\b|founder|fondateur'],
  ['heart','loyal|fidel|retention|love|adore|satisf'],
  ['star','review|\\bavis\\b|rating|testimon|temoign|\\bnote\\b'],
  ['video','video|youtube|tiktok|\\breels?\\b|film|stream'],
  ['image','image|photo|visual|visuel|instagram|picture|pinterest'],
  ['pen','writ|ecri|article|blog|copy|redac|content|contenu|post\\b'],
  ['book','guide|learn|apprend|tutorial|tuto|cours|course|explain|explique'],
  ['bulb','idea|idee|brainstorm|inspir|creative|creatif'],
  ['shield','secur|privacy|rgpd|gdpr|protect|trust|confiance'],
  ['lock','password|mot de passe|login|access|acces'],
  ['clock','\\btime\\b|temps|deadline|delai|hour|heure|minute'],
  ['cal','calend|week|semaine|month|mois|event|evenement|schedul|planning'],
  ['coin','money|revenue|revenu|profit|budget|\\bcost|\\bcout|\\broi\\b|argent|earn|gagner|income'],
  ['card','payment|paiement|stripe|invoice|factur|billing|subscription|abonnement'],
  ['box','product|produit|inventor|stock|catalog'],
  ['truck','shipping|livraison|deliver|logisti|dropship'],
  ['phone','mobile|\\bapps?\\b|iphone|android|ios\\b'],
  ['screen','website|\\bsite|landing|\\bweb\\b|page'],
  ['code','code|\\bapi\\b|\\bdev|javascript|python|html|schema|json|script'],
  ['globe','international|global|countr|\\bpays|language|langue|tradu|translat|world|monde'],
  ['pin','\\blocal|city|ville|\\bmap|adress|near|proche'],
  ['trophy','\\bwin|best|meilleur|\\btop\\b|success|succes|leader'],
  ['gift','gift|cadeau|referr|parrain|\\boffer|\\boffre'],
  ['link','\\blinks?\\b|\\blien|backlink|\\burl'],
  ['layers','strateg|framework|structur|roadmap|feuille de route'],
  ['palette','design|logo|colou?r|couleur|branding|identit|\\bui\\b|\\bux\\b'],
  ['leaf','\\beco|green|vert\\b|sustain|durable|\\bbio\\b|organic'],
  ['coffee','coffee|cafe|food|restaurant|recipe|recette|cuisine'],
  ['music','music|musique|podcast|audio|song|chanson'],
  ['plane','travel|voyage|trip|tourism'],
  ['home','real estate|immobili|house|maison|apartment|appartement'],
  ['hash','hashtag|social|twitter|linkedin|reddit|facebook|threads|reseaux'],
  ['school','school|ecole|student|etudiant|educat|formation'],
  ['list','\\blist|checklist|todo|step|etape|plan d.action|action plan'],
  ['doc','\\bdoc|rapport|\\bpdf|summary|resume|audit'],
  ['bolt','fast|quick|rapide|speed|vitesse|perform|optimi'],
  ['sliders','setting|config|option|parametr|setup'],
  ['compass','explor|discover|decouvr|niche|market|marche'],
  ['flag','goal|objectif|milestone|mission'],
  ['pie','share of|part de|split|repartition|percent|pourcent'],
  ['sun','summer|ete\\b|morning|matin|weather|meteo'],
  ['help','\\bwhy\\b|pourquoi|\\bhow\\b|comment|what is|qu.est.ce']
].map(function(k){return [k[0],new RegExp(k[1],'g')];});
var FALL=['spark','chat','bulb','compass','layers','star','bolt','flag'];
var N=6; // soft colours
function norm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');}
function hash(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function pick(text){var t=norm(text),best=null,bs=0;
  KW.forEach(function(k,ix){var m=t.match(k[1]),s=m?m.length*10-ix*.01:0;if(s>bs){bs=s;best=k[0];}});
  var h=hash(t||'chat');return {i:best||FALL[h%FALL.length],c:h%N};}
function svg(i){return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(IC[i]||IC.spark)+'</svg>';}
function html(lg,size,radius,cls){lg=lg||pick('');size=size||24;
  return '<span class="tt-lg'+(cls?' '+cls:'')+'" data-c="'+(lg.c%N)+'" aria-hidden="true" style="width:'+size+'px;height:'+size+'px;border-radius:'+(radius==null?Math.round(size/4):radius)+'px;--tt-lg-i:'+Math.round(size*.58)+'px">'+svg(lg.i)+'</span>';}
var st=document.createElement('style');st.textContent=
'.tt-lg{display:inline-flex;flex-shrink:0;align-items:center;justify-content:center;background:var(--lg-b);color:var(--lg-f);box-shadow:inset 0 0 0 1px var(--lg-r)}'+
'.tt-lg svg{width:var(--tt-lg-i);height:var(--tt-lg-i);flex-shrink:0}'+
'.tt-lg[data-c="0"]{--lg-b:#efebff;--lg-f:#6b4ff0;--lg-r:rgba(107,79,240,.12)}'+
'.tt-lg[data-c="1"]{--lg-b:#e7f0ff;--lg-f:#2f6bd8;--lg-r:rgba(47,107,216,.12)}'+
'.tt-lg[data-c="2"]{--lg-b:#e2f5f2;--lg-f:#14877a;--lg-r:rgba(20,135,122,.12)}'+
'.tt-lg[data-c="3"]{--lg-b:#fff2db;--lg-f:#b26b0a;--lg-r:rgba(178,107,10,.12)}'+
'.tt-lg[data-c="4"]{--lg-b:#ffe8ee;--lg-f:#cf3d63;--lg-r:rgba(207,61,99,.12)}'+
'.tt-lg[data-c="5"]{--lg-b:#f6e8fb;--lg-f:#a23fbd;--lg-r:rgba(162,63,189,.12)}'+
'html.dark .tt-lg[data-c="0"],.surface-inverted .tt-lg[data-c="0"]{--lg-b:rgba(124,98,255,.2);--lg-f:#bcadff;--lg-r:rgba(188,173,255,.14)}'+
'html.dark .tt-lg[data-c="1"],.surface-inverted .tt-lg[data-c="1"]{--lg-b:rgba(70,135,245,.2);--lg-f:#9cc0ff;--lg-r:rgba(156,192,255,.14)}'+
'html.dark .tt-lg[data-c="2"],.surface-inverted .tt-lg[data-c="2"]{--lg-b:rgba(30,180,160,.18);--lg-f:#7fdccd;--lg-r:rgba(127,220,205,.14)}'+
'html.dark .tt-lg[data-c="3"],.surface-inverted .tt-lg[data-c="3"]{--lg-b:rgba(240,160,40,.18);--lg-f:#f6c873;--lg-r:rgba(246,200,115,.14)}'+
'html.dark .tt-lg[data-c="4"],.surface-inverted .tt-lg[data-c="4"]{--lg-b:rgba(240,80,120,.18);--lg-f:#ffa3ba;--lg-r:rgba(255,163,186,.14)}'+
'html.dark .tt-lg[data-c="5"],.surface-inverted .tt-lg[data-c="5"]{--lg-b:rgba(190,90,220,.2);--lg-f:#e2a9f3;--lg-r:rgba(226,169,243,.14)}';
document.head.appendChild(st);
window.ttLogo={pick:pick,html:html,icons:Object.keys(IC)};
})();
