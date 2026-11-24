export function publicPublicationUrl(value) {
  try { const u=new URL(value);return ['https:','http:'].includes(u.protocol)&&!u.username&&!u.password&&!u.port&&!/^(localhost|127\.|10\.|192\.168\.|169\.254\.|0\.)/i.test(u.hostname)&&u.hostname.includes('.')&&!/\.(local|internal|supabase\.co|lovable\.app)$/i.test(u.hostname)&&!/(preview|temporary|token=|signature=|\/app(?:\/|$)|\/admin(?:\/|$))/i.test(u.href); }catch{return false;}
}
export function deliveryRegression(current,patch) {
  const protectedState=['approved','scheduled','published','live'].includes(current.status)||Boolean(current.public_url);
  const changed=['content','title','description','image_url'].some(k=>Object.hasOwn(patch,k)&&patch[k]!==current[k]);
  if(protectedState&&!changed&&patch.status&&patch.status!==current.status&&['planned','preparing','processing','drafting','in_review','needs_review','failed'].includes(patch.status))return 'A replay cannot regress approved, scheduled or published work.';
  if(current.public_url&&Object.hasOwn(patch,'public_url')&&patch.public_url!==current.public_url)return 'Existing publication evidence cannot be replaced or cleared by a synchronization update.';
  return null;
}