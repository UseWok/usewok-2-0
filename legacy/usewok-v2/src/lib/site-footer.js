export const FOOTER_GROUPS = [
  { title: "UseWok", links: [["Pricing", "/#pricing"], ["Sources", "/#sources"], ["Directory", "/directory"], ["Login", "/login"]] },
  { title: "Support", links: [["Documentation", "https://usewok.com/docs"], ["Blog", "/blog"]] },
  { title: "Company", links: [["Affiliate", "/docs/account-affiliate-program"], ["LinkedIn", "https://www.linkedin.com/in/antoine-valton-3b8277374/"]] },
];
export function validFooterUrl(value) {
  if (typeof value !== "string" || /[\s\\]/.test(value) || value.length>1000) return false;
  if (value === "/" || /^\/[^/]/.test(value) || /^#[A-Za-z0-9_-]+$/.test(value)) return true;
  if (/^mailto:[^@\s]+@[^\s]+$/.test(value)) return true;
  try {const url=new URL(value);return ["https:","http:"].includes(url.protocol) && Boolean(url.hostname);}catch{return false;}
}
export function validFooterColumns(columns) {return Array.isArray(columns)&&columns.length>=1&&columns.length<=8&&columns.every(c=>typeof c.title==="string"&&c.title.trim().length>0&&c.title.length<=60&&Array.isArray(c.links)&&c.links.length<=20&&c.links.every(l=>Array.isArray(l)&&l.length===2&&typeof l[0]==="string"&&l[0].trim().length>0&&l[0].length<=80&&validFooterUrl(l[1])));}
export function moveFooterLink(columns,from,index,to) {
  if (from===to || !columns[from]?.links[index] || !columns[to] || columns[to].links.length>=20) return columns;
  const next=columns.map(c=>({...c,links:c.links.map(l=>[...l])}));
  const [link]=next[from].links.splice(index,1);next[to].links.push(link);return next;
}