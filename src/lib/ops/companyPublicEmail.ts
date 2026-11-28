// @ts-nocheck
// Ported verbatim from usewok-operations (base44/shared); do not reword prompts.
const address=/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9.-]+\.[a-z]{2,63}$/i;
const role=/^(support|contact|help|hello|info|service|assistance)([._+-][a-z0-9-]+)?$/i;
export function publicEmails(markup,clean){
 const result=[];
 const add=(email,evidence)=>{email=String(email).trim();if(address.test(email)&&role.test(email.split('@')[0])&&!result.some(e=>e.email===email))result.push({email,evidence:String(evidence).slice(0,500)});};
 for(const match of markup.matchAll(/<a\b[^>]*href\s*=\s*["']mailto:([^"'?]+)(?:\?[^"']*)?["'][^>]*>[\s\S]*?<\/a>/gi)){let email;try{email=decodeURIComponent(match[1]);}catch{continue;}add(email,match[0]);}
 const text=clean(markup.replace(/<(script|style|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi,' ').replace(/<[^>]+>/g,' '));
 for(const match of text.matchAll(/[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9.-]+\.[a-z]{2,63}/gi))add(match[0],text.slice(Math.max(0,match.index-100),match.index+match[0].length+100));
 return result.slice(0,10);
}
export function companySupportEmail(pages){
 // Prefer explicit support over generic contact. Only observed public role addresses; never infer an address.
 const candidates=pages.flatMap(page=>(page.public_emails||[]).map(candidate=>({...candidate,source_url:page.url})));
 return candidates.find(c=>/^support@/i.test(c.email))||candidates.find(c=>/^contact@/i.test(c.email))||candidates[0]||null;
}