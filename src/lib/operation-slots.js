export const agents={research:'Researcher',strategy:'Strategist',writer:'Writer',promoter:'Promoter',techseo:'Technical SEO',visibility:'AI Visibility',community:'Community Growth',authority:'Brand Authority'};
export const visuals={article:['cover','inline1','inline2'],post:['postImage']};
export const images={cover:'Featured image',inline1:'First body image',inline2:'Second body image',postImage:'Social post image'};
export const slots={...agents,chat:'Workspace assistant',article:'Article',post:'Social post',directory:'Directory listing',...images};
export const efforts=['default','none','minimal','low','medium','high','xhigh','max'];
export const imageSlot=slot=>Object.hasOwn(images,slot);
export function initialProfile(slot){
 return {slot,connection_id:'',model:imageSlot(slot)?'flux-2-pro':'gpt-5.4-mini',effort:'default',instructions:'',memory:'',search_context:'',enabled:true};
}