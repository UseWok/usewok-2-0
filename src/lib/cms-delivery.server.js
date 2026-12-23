import { Buffer } from 'node:buffer';
import {safeUrl,ghostToken,hmac} from '@/lib/integrations-verify.server';
import {base64,wixNodes} from '@/lib/cms-format.server';
import {deliverHashnode} from '@/lib/hashnode-publish.server';

async function send(url,headers,data,method='POST',raw=false){
  const res=await fetch(safeUrl(url),{method,headers:{'content-type':'application/json',...headers},body:raw?data:JSON.stringify(data),redirect:'manual',signal:AbortSignal.timeout(18000)});
  if(!res.ok)throw Object.assign(new Error('CMS refused delivery'),{rejected:res.status>=400&&res.status<500,status:res.status});
  return res.json();
}
async function sanity(c,auth,a){
  const api=`https://${c.project}.api.sanity.io/v2024-01-01`,body=[];
  for(const {text,level,url} of a.blocks){
    const _key=crypto.randomUUID().replaceAll('-','');
    if(!url){body.push({_key,_type:'block',style:level?'h'+level:'normal',markDefs:[],children:[{_type:'span',_key:'text',marks:[],text}]});continue;}
    const img=await fetch(safeUrl(url),{redirect:'manual',signal:AbortSignal.timeout(8000)}),type=img.headers.get('content-type')||'';
    if(!img.ok||!/^image\/(png|jpeg|webp|gif)$/.test(type)||!(Number(img.headers.get('content-length'))>0&&Number(img.headers.get('content-length'))<=8000000))throw Object.assign(new Error('Image unavailable'),{rejected:true});
    const asset=await send(`${api}/assets/images/${c.dataset}`,{...auth,'content-type':type},await img.arrayBuffer(),'POST',true);
    body.push({_type:'image',_key,alt:text,asset:{_type:'reference',_ref:asset.document._id}});
  }
  const doc={_id:'usewok-'+a.id,_type:c.docType,title:a.title,slug:{_type:'slug',current:a.slug},publishedAt:new Date().toISOString(),[c.bodyField]:body};
  await send(`${api}/data/mutate/${c.dataset}`,auth,{mutations:[{createIfNotExists:doc}]});return c.blog+a.slug;
}
export async function deliver(row,a){
  const {config:c,secret,provider}=row,{title,slug,html,cover,image,markdown,id}=a;
  const auth={authorization:`Bearer ${secret}`};
  switch(provider){
    case 'hashnode':return deliverHashnode(row,a);
    case 'wordpress':{
      const r=await send(c.site+'/wp-json/wp/v2/posts',{authorization:'Basic '+base64(c.username+':'+secret)},{title,slug,content:cover+html,status:'publish'});
      return r.status==='publish'?r.link:null;
    }
    case 'ghost':{
      const r=await send(c.site+'/ghost/api/admin/posts/?source=html',{authorization:'Ghost '+await ghostToken(secret)},{posts:[{title,slug,html,feature_image:image,status:'published'}]});return r.posts?.[0]?.url;
    }
    case 'webflow':{
      const r=await send(`https://api.webflow.com/v2/collections/${c.collection}/items/live`,auth,{fieldData:{name:title,slug,[c.bodyField]:cover+html},isDraft:false,isArchived:false});return c.blog+(r.fieldData?.slug||slug);
    }
    case 'shopify':{
      const article={blogId:c.blogId,title,handle:slug,body:html,author:{name:c.author},isPublished:true,...(image?{image:{url:image,altText:title}}:{})};
      const r=await send(`https://${c.store}/admin/api/2026-10/graphql.json`,{'x-shopify-access-token':secret},{query:'mutation Publish($article:ArticleCreateInput!){articleCreate(article:$article){article{id handle} userErrors{field message}}}',variables:{article}});
      if(!r.data?.articleCreate?.article)throw Object.assign(new Error('Shopify rejected the article'),{rejected:true});return c.blog+r.data.articleCreate.article.handle;
    }
    case 'sanity':return sanity(c,auth,a);
    case 'wix':{
      const draftPost={title,slug,memberId:c.memberId,richContent:{nodes:wixNodes(a.blocks)}};
      if(Buffer.byteLength(JSON.stringify(draftPost))>400000)throw Object.assign(new Error('Wix draft exceeds 400 KB'),{rejected:true,status:413});
      const r=await send('https://www.wixapis.com/blog/v3/draft-posts',{authorization:secret,'wix-site-id':c.site_id},{publish:true,fieldsets:['URL'],draftPost});
      return r.draftPost?.url?.url||c.blog+(r.draftPost?.slug||slug);
    }
    case 'builders':{
      const filename=c.folder+'/'+slug+'.md';
      const content=`---\ntitle: ${JSON.stringify(title)}\nslug: ${JSON.stringify(slug)}\ndate: ${JSON.stringify(new Date().toISOString())}\n${image?'image: '+JSON.stringify(image)+'\n':''}---\n\n${markdown}\n`;
      await send(`https://api.github.com/repos/${c.repo}/contents/${filename}`,{...auth,'user-agent':'UseWok',accept:'application/vnd.github+json'},{branch:c.branch,message:`Publish article: ${title}`,content:base64(content)},'PUT');return c.blog+slug;
    }
    case 'framer':case 'webhook':{
      const raw=JSON.stringify({type:'usewok.article.publish',id,title,slug,markdown,html,image,sent_at:new Date().toISOString()});
      const sig=Buffer.from(await hmac(new TextEncoder().encode(secret),raw)).toString('hex');
      return (await send(c.endpoint,{'x-usewok-signature':'sha256='+sig,'idempotency-key':id},raw,'POST',true)).url;
    }
    default:throw new Error('Unknown CMS');
  }
}