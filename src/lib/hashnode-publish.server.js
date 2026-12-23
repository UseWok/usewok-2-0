const ENDPOINT = 'https://gql-beta.hashnode.com';
const ACCOUNT = `query ConnectPublication($id:ObjectId,$host:String){me{id} publication(id:$id,host:$host){id title url author{id}}}`;
const PUBLISH = `mutation PublishPost($input:PublishPostInput!){publishPost(input:$input){post{id title slug url}}}`;

async function graphql(token, query, variables) {
  const res = await fetch(ENDPOINT, {method:'POST', redirect:'manual', signal:AbortSignal.timeout(25000),
    headers:{authorization:`Bearer ${token}`,'content-type':'application/json',accept:'application/json'},
    body:JSON.stringify({query,variables})});
  const result = await res.json().catch(() => null);
  if (result?.errors?.some(e => /moving to a paid offering|pro subscription|upgrade.*pro/i.test(e.message || ''))) {
    throw Object.assign(new Error('Hashnode requires an eligible paid plan for this API operation.'), {rejected:true, status:403, hashnodePlan:true});
  }
  if (!res.ok || !result?.data || result.errors?.length) {
    const codes = (result?.errors || []).map(e => e.extensions?.code);
    const status = res.ok ? codes.includes('UNAUTHENTICATED') ? 401 : codes.includes('NOT_FOUND') ? 404 : codes.includes('FORBIDDEN') ? 403 : codes.some(c => ['BAD_USER_INPUT','GRAPHQL_VALIDATION_FAILED'].includes(c)) ? 422 : 0 : res.status;
    throw Object.assign(new Error('Hashnode did not confirm the request.'), {status,rejected:[400,401,403,422,429].includes(status)});
  }
  return result.data;
}

export async function verifyHashnode({ publicationId, token }) {
  const ref=publicationId.trim(), key=token.trim().replace(/^Bearer\s+/i,'');
  if(!key || /\s/.test(key)) throw Error('Enter a valid personal access token.');
  const id=ref.match(/^(?:https:\/\/hashnode\.com\/(?:blog|publication)\/)?([a-f0-9]{24})(?:\/.*)?$/i)?.[1];
  const host=ref.replace(/^https?:\/\//i,'').replace(/\/$/,'').toLowerCase();
  if(!id && !/^(?:[a-z0-9-]+\.)+[a-z]{2,63}$/.test(host))throw Error('Enter a 24-character publication ID or your public blog domain, not a profile URL.');
  let data;
  try {data=await graphql(key,ACCOUNT,id?{id}:{host});}
  catch(e){
    if(e.hashnodePlan)throw e;
    const messages={401:'Hashnode rejected the personal access token.',403:'Hashnode denied access. Check API access and publication permissions.',404:'Publication not found. Check the blog domain or publication ID.',422:'Hashnode rejected the lookup. Verify the publication identifier.',429:'Hashnode rate limit reached. Try again later.'};
    throw Error(messages[e.status]||'Hashnode did not confirm the lookup. No credentials were saved. Retry later.');
  }
  const {me,publication}=data;
  if(!publication?.id||!publication.url)throw Error('No public blog found for this publication.');
  if(!me?.id||publication.author?.id!==me.id)throw Error('Use a personal access token from the owner of this publication.');
  return {account:publication.title||publication.url,config:{publicationId:publication.id,blog:publication.url},secret:key};
}

export async function deliverHashnode({config,secret}, article) {
  const tags = new Map();
  for (const name of article.keywords || []) {
    const label = String(name).trim().slice(0,50);
    const slug = label.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
    if (slug && !tags.has(slug)) tags.set(slug,{name:label,slug});
    if (tags.size === 5) break;
  }
  const contentMarkdown = article.markdown.replace(/^#\s+([^\n]+)\r?\n+/, (match,title) => title.trim() === article.title ? '' : match).trim();
  const image = article.image || article.blocks.find(b => b.url)?.url;
  const data = await graphql(secret,PUBLISH,{input:{publicationId:config.publicationId,title:article.title,slug:article.slug,contentMarkdown,tags:[...tags.values()],...(image?{coverImage:image,ogImage:image}:{})}});
  const post = data.publishPost?.post;
  if (!post?.id || !post.url) throw new Error('Hashnode did not return a public article URL.');
  return post.url;
}