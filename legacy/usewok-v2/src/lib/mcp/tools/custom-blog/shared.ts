import {z} from 'zod';
export const blogId=z.string().uuid().describe('Custom blog id from list_custom_blogs.');
export const postId=z.string().uuid().describe('Article id from list_custom_blog_posts.');
const https=z.string().url().max(2000).refine(v=>v.startsWith('https://'),'Must be an https URL');
export const postFields={
 title:z.string().trim().min(1).max(300).describe('Article title (H1).'),
 body:z.string().max(120000).describe('Full article in Markdown (## headings, lists, links, ![alt](url) images).'),
 slug:z.string().max(120).optional().describe('URL slug; derived from the title when omitted. Renaming a live slug keeps a 301 from the old address.'),
 description:z.string().max(400).optional().describe('Meta description, 140–160 characters ideally.'),
 image:https.nullable().optional().describe('Hero image https URL (use import_custom_blog_image or generate_custom_blog_image first).'),
 tags:z.array(z.string().max(40)).max(8).optional(),
 faq:z.array(z.object({q:z.string().max(300),a:z.string().max(2000)})).max(20).optional().describe('Questions and answers shown under the article.'),
 sources:z.array(z.object({title:z.string().max(300).optional(),url:https})).max(30).optional().describe('Clickable sources shown under the article.'),
 publish:z.boolean().optional().describe('true = online (default on create), false = draft.'),
 published_at:z.string().datetime({offset:true}).optional().describe('ISO date with timezone, e.g. 2026-11-11T09:00:00+01:00.'),
};
export const optionalPostFields={...postFields,title:postFields.title.optional(),body:postFields.body.optional()};
export const edits=z.array(z.union([
 z.object({find:z.string().min(1).max(20000),replace:z.string().max(60000),all:z.boolean().optional()}),
 z.object({append:z.string().min(1).max(60000)}),
 z.object({prepend:z.string().min(1).max(60000)}),
 z.object({replace_section:z.string().min(1).max(200).describe('Heading text, without #'),content:z.string().max(60000)}),
])).min(1).max(50);
export function pick<T extends Record<string,unknown>>(input:T,keys:readonly string[]){const out:Record<string,unknown>={};for(const k of keys)if(input[k]!==undefined)out[k]=input[k];return out;}
export const POST_KEYS=['title','body','slug','description','image','tags','faq','sources','publish','published_at'] as const;
