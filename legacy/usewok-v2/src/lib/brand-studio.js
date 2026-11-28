import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { supabase } from '@/integrations/supabase/client';
import { aiErrorBody, aiRequestError } from '@/lib/ai-request-error';
export { ARTICLE_FORMATS } from '../../supabase/functions/_shared/brand-studio-rules.js';

export async function studioRequest(body) {
  const { data, error } = await supabase.functions.invoke('brand-studio', { body });
  if (error) {
    // Keep the server's JSON (field, code, alternative) on the thrown error so screens can react precisely.
    const failure = new Error(await aiRequestError(error, data));
    failure.body = await aiErrorBody(error, data).catch(() => null);
    throw failure;
  }
  if (data?.error) throw new Error(data.error);
  return data;
}

export function studioSettings(brand = {}, brief = {}, prompt = '') {
  const answers = brand?.questionnaire_answers || {};
  return { topic: prompt, title: '', prompt_id: null, keyword: '', keywords: '', desired_date: '', format: 'Blog post / guide', format_detail: '', audience: brief?.audience || brand?.audience_type || answers.audience || '', market: brand?.target_market || answers.market || '', language: brief?.language || answers.language || 'English', tone: brief?.tone || answers.tone || '', length: 'Auto', words: 1000, avoid: Array.isArray(brief?.avoid) ? brief.avoid.join('\n') : brief?.avoid || '', sources: [], only_sources: false, knowledge: 'Off', channel: 'x' };
}

export function studioBody(body) { return String(body || '').replace(/^\s*#\s+[^\n]+(?:\r?\n|$)\s*/, ''); }
export function studioHtml(item) {
  const body = renderToStaticMarkup(React.createElement(ReactMarkdown, { remarkPlugins: [remarkGfm] }, studioBody(item.body)));
  const esc = s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  return `<article><h1>${esc(item.title)}</h1>${body}</article>`;
}
export function studioExport(item, format) {
  if (format === 'markdown') return `# ${item.title}\n\n${studioBody(item.body)}`;
  const html = studioHtml(item);
  if (format === 'html') return html;
  if (format === 'jsonld') {
    const schema = { '@context': 'https://schema.org', '@type': 'Article', headline: item.seo?.title || item.title, description: item.seo?.description || '', ...(item.seo?.image ? { image: item.seo.image } : {}), ...(item.public_url ? { url: item.public_url } : {}), ...(item.published_at ? { datePublished: item.published_at } : {}) };
    return `${html}\n<script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>`;
  }
  const doc = new DOMParser().parseFromString(html, 'text/html');
  doc.querySelectorAll('p,h1,h2,h3,li,blockquote,pre,tr').forEach(n => n.append('\n'));
  return doc.body.textContent.trim();
}
export async function copyStudio(item, format) {
  if (format === 'formatted' && typeof ClipboardItem !== 'undefined') {
    await navigator.clipboard.write([new ClipboardItem({ 'text/html': new Blob([studioHtml(item)], { type: 'text/html' }), 'text/plain': new Blob([studioExport(item, 'text')], { type: 'text/plain' }) })]);
  } else await copyPlain(studioExport(item, format));
}
// Phones (older iOS/Android webviews) can lack or refuse the async clipboard: fall back to a hidden textarea copy.
async function copyPlain(text) {
  try { if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(text); return; } } catch { /* fallback below */ }
  const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
  document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, text.length);
  const ok = document.execCommand('copy'); ta.remove();
  if (!ok) throw new Error('copy_failed');
}
export function downloadStudio(item, format) {
  const url = URL.createObjectURL(new Blob([studioExport(item, format)], { type: format === 'html' ? 'text/html' : 'text/markdown' }));
  const a = document.createElement('a'); a.href = url; a.download = `${item.seo?.slug || 'article'}.${format === 'html' ? 'html' : 'md'}`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
}