import { Buffer } from 'node:buffer';
import React from 'react';
import Markdown from 'react-markdown';
import {renderToStaticMarkup} from 'react-dom/server';
import {safeUrl} from '@/lib/integrations-verify.server';

export function articleData(c){
  const title=c.title.trim(), markdown=c.body.trim(), image=c.image_url?safeUrl(c.image_url).href:null;
  const slug=(title.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').slice(0,80).replace(/^-|-$/g,'')||'article')+'-'+c.id.slice(-8);
  const html=renderToStaticMarkup(React.createElement(Markdown,{skipHtml:true,urlTransform:u=>/^https:\/\//i.test(u)?safeUrl(u).href:''},markdown)).replace(/<link\b[^>]*>/g,'');
  const cover=image?renderToStaticMarkup(React.createElement('img',{src:image,alt:title,loading:'lazy'})):'';
  const blocks=[];
  if(image)blocks.push({url:image,text:title});
  for(const line of markdown.split(/\r?\n/)){
    for(const part of line.split(/(!\[[^\]]*\]\(https:\/\/[^)]+\))/g)){
      const pic=part.match(/^!\[([^\]]*)\]\((https:\/\/[^)]+)\)$/);
      if(pic){blocks.push({url:safeUrl(pic[2]).href,text:pic[1]});continue;}
      const level=part.match(/^(#{1,6}) /)?.[1].length;
      const text=part.replace(/^#{1,6} /,'').replace(/\*\*/g,'').trim();
      if(text)blocks.push({text,level});
    }
  }
  return {title,slug,markdown,image,html,cover,blocks,id:c.id,keywords:c.keywords};
}
export function wixNodes(blocks){return blocks.map(({url,text,level},i)=>{
  const id='node'+i;
  if(url)return {id,type:'IMAGE',nodes:[],imageData:{image:{src:{url}},altText:text}};
  return {id,type:level?'HEADING':'PARAGRAPH',...(level?{headingData:{level}}:{paragraphData:{}}),nodes:[{id:'',type:'TEXT',nodes:[],textData:{text,decorations:[]}}]};
});}
export function base64(text){return Buffer.from(text,'utf8').toString('base64');}