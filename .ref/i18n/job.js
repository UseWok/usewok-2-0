
async function runLang(lang, opts){
  const fs=require('fs');
  const NAMES_L={fr:'French (France)',es:'Spanish (Spain)',pt:'European Portuguese (Portugal)',de:'German (Germany)',nl:'Dutch (Netherlands)',it:'Italian (Italy)',zh:'Simplified Chinese (Mainland China)'};
  const STYLE={
    fr:'Address the reader with "vous". Use French typography: a narrow no-break space before ; : ! ? and %, French quotes « » only where the source has quotes. Keep "UseWok" masculine ("le workspace" stays "l\'espace de travail"). Glossary: AI → IA; AI assistants → assistants IA; AI visibility → visibilité IA; prompt → prompt; brand mentions → mentions de marque; backlinks → backlinks; workspace → espace de travail; plan → offre; Monthly/Quarterly/Yearly → Mensuel/Trimestriel/Annuel; Sign up → S\'inscrire; Log in → Se connecter; Start now → Commencer; dashboard → tableau de bord; competitor → concurrent; checkout → paiement; billing → facturation; AEO/GEO stays AEO/GEO.',
    es:'Address the reader with "tú". Glossary: AI → IA; AI assistants → asistentes de IA; AI visibility → visibilidad en IA; prompt → prompt; brand mentions → menciones de marca; backlinks → backlinks; workspace → espacio de trabajo; plan → plan; Monthly/Quarterly/Yearly → Mensual/Trimestral/Anual; Sign up → Regístrate; Log in → Iniciar sesión; dashboard → panel; competitor → competidor; billing → facturación.',
    pt:'European Portuguese only (never Brazilian forms: use "tu", "ecrã", "registar", "utilizador", "equipa", "ficheiro"). Glossary: AI → IA; AI assistants → assistentes de IA; AI visibility → visibilidade em IA; prompt → prompt; brand mentions → menções da marca; workspace → espaço de trabalho; plan → plano; Monthly/Quarterly/Yearly → Mensal/Trimestral/Anual; Sign up → Registar; Log in → Iniciar sessão; billing → faturação.',
    de:'Address the reader with "du" (lowercase), as modern German SaaS does. Prefer short native words, avoid Denglisch where a common German word exists, but keep established terms. Glossary: AI → KI; AI assistants → KI-Assistenten; AI visibility → KI-Sichtbarkeit; prompt → Prompt; brand mentions → Markenerwähnungen; backlinks → Backlinks; workspace → Workspace; plan → Tarif; Monthly/Quarterly/Yearly → Monatlich/Vierteljährlich/Jährlich; Sign up → Registrieren; Log in → Anmelden; dashboard → Dashboard; competitor → Wettbewerber; billing → Abrechnung. German quotes „ “ where the source has quotes.',
    nl:'Address the reader with "je/jij". Glossary: AI → AI; AI assistants → AI-assistenten; AI visibility → AI-zichtbaarheid; prompt → prompt; brand mentions → merkvermeldingen; backlinks → backlinks; workspace → werkruimte; plan → abonnement; Monthly/Quarterly/Yearly → Maandelijks/Per kwartaal/Jaarlijks; Sign up → Registreren; Log in → Inloggen; dashboard → dashboard; competitor → concurrent; billing → facturering.',
    it:'Address the reader with "tu". Glossary: AI → IA; AI assistants → assistenti IA; AI visibility → visibilità nell\'IA; prompt → prompt; brand mentions → menzioni del brand; backlinks → backlink; workspace → workspace; plan → piano; Monthly/Quarterly/Yearly → Mensile/Trimestrale/Annuale; Sign up → Registrati; Log in → Accedi; dashboard → dashboard; competitor → concorrente; billing → fatturazione.',
    zh:'Simplified Chinese for mainland China, natural product copy (not literal). Use full-width Chinese punctuation (，。：？！“”) inside Chinese text, keep a space between Chinese and Latin words/numbers is NOT required. Glossary: AI → AI; AI assistants → AI 助手; AI visibility → AI 可见度; prompt → 提示词; brand mentions → 品牌提及; backlinks → 外链; workspace → 工作区; plan → 套餐; Monthly/Quarterly/Yearly → 月付/季付/年付; Sign up → 注册; Log in → 登录; dashboard → 控制台; competitor → 竞争对手; billing → 账单.'
  };
  const NAMES=["UseWok","ChatGPT","OpenAI","Gemini","Claude","Anthropic","Perplexity","Grok","DeepSeek","Copilot","Mistral","Llama","Meta","Google","TikTok","Facebook","Instagram","Reddit","YouTube","LinkedIn","Medium","Substack","Hashnode","Quora","Shopify","Stripe","Microsoft","Bing","Wikipedia","Trustpilot","Slack","Notion","WhatsApp","Mastodon"];
  const NAME_RE=new RegExp('\\b('+NAMES.join('|')+')\\b','g');
  const nums=s=>(s.match(/\d+(?:[.,]\d+)*/g)||[]).map(x=>x.replace(/[.,\s]/g,'')).sort().join('|');
  const keep=s=>[...(s.match(NAME_RE)||[]),...(s.match(/https?:\/\/\S+|[\w.+-]+@[\w-]+\.[\w.]+|\{[^}]+\}|[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu)||[])];
  function valid(src,t){if(typeof t!=='string'||!t.trim())return false;
    if(!keep(src).every(x=>t.includes(x)))return false;
    if(nums(src)!==nums(t)&&!(lang==='zh'))return false;
    if(lang!=='zh'&&src.length>12&&t.length>src.length*1.75+8)return false;
    if(/^\s/.test(src)!==/^\s/.test(t)&&false)return false;return true;}
  const sources=JSON.parse(fs.readFileSync('/tmp/i18n/sources.json'));
  const old=JSON.parse(fs.readFileSync('/tmp/i18n/existing.json'))[lang]||{};
  const pf='/tmp/i18n/'+lang+'.partial.json';let done={};try{done=JSON.parse(fs.readFileSync(pf));}catch(e){}
  const todo=sources.filter(s=>!(s in done));
  const batches=[];let cur=[],size=0;for(const s of todo){if(cur.length>=opts.per||size+s.length>opts.chars){batches.push(cur);cur=[];size=0;}cur.push(s);size+=s.length;}if(cur.length)batches.push(cur);
  const use=batches.slice(0,opts.max);
  const schema={type:'object',properties:{translations:{type:'array',items:{type:'string'}}},required:['translations']};
  async function one(batch){
    const prompt='You are a senior native '+NAMES_L[lang]+' localization specialist for UseWok, a premium SaaS that makes brands recommended by AI assistants (ChatGPT, Gemini, Claude, Perplexity...) through an autonomous "AI team" (AI agents that track prompts, write AEO/GEO articles, earn brand mentions and backlinks). Audience: founders and marketing teams of SaaS brands.\n\n'+
      'Localize each user-interface string below into '+NAMES_L[lang]+'.\nRules:\n'+
      '1. Exact meaning first: never add, drop or soften information; a wrong meaning is the worst possible error. Numbers, prices, percentages, units and quotas stay identical.\n'+
      '2. Sound like it was written natively by a top product copywriter: idiomatic, concise, no word-for-word calques. Keep it as short as the English or shorter; never longer than needed. Buttons stay short imperative labels. Keep the capitalization style of the source (title case only where the target language uses it; German nouns capitalized normally).\n'+
      '3. Never translate proper nouns: brand, company, product, people, place and AI model names (UseWok, ChatGPT, Gemini, Claude, Perplexity, Grok, DeepSeek, Copilot, Google, Meta, TikTok, Medium, Substack, Hashnode, Quora, LinkedIn, X, Mastodon...), plus domains, URLs, emails, code, {placeholders} and emojis: copy them exactly.\n'+
      '4. Keep leading/trailing punctuation, ellipses (…), arrows and symbols. A string that is only a name, a code or a number is returned unchanged.\n'+
      '5. Legal text (terms, privacy) must be precise and formal in tone but still address the reader consistently.\n'+
      '6. '+STYLE[lang]+'\n'+
      'Strings are independent UI fragments from the same product; keep terminology consistent across them.\n'+
      'Return {"translations": [...]} with exactly '+batch.length+' items, same order.\n\nInput (JSON array):\n'+JSON.stringify(batch);
    for(let a=0;a<2;a++){try{const r=await base44.asServiceRole.integrations.Core.InvokeLLM({prompt,response_json_schema:schema,model:opts.model});
      const out=r&&r.translations;if(Array.isArray(out)&&out.length===batch.length)return out;}catch(e){if(a===1)return null;}}
    return null;}
  const res=await Promise.all(use.map(async b=>{const out=await one(b);return [b,out];}));
  let ok=0,fallback=0,miss=0;
  for(const [b,out] of res){b.forEach((s,i)=>{const t=out&&out[i];if(valid(s,t)){done[s]=t.trim()===s.trim()?s:t;ok++;}else if(out&&valid(s,old[s])){done[s]=old[s];fallback++;}else if(out){miss++;}});}
  fs.writeFileSync(pf,JSON.stringify(done));
  return {lang,batches:batches.length,ran:use.length,ok,fallback,miss,total:Object.keys(done).length,of:sources.length};
}