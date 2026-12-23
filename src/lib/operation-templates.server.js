import {MASTER_EDITORIAL_SYSTEM} from '@/lib/ops/masterEditorialSystem';
import {MARC_LOU_POST_SYSTEM} from '@/lib/ops/marclouPostSystem';
import archive from '@/v2/admin-preview/directory-prompts.json';
import {agents,images} from '@/lib/operation-slots';
export const directories=archive.directories.map(({directory,current_catalog})=>({name:directory,...current_catalog}));
export const directorySlot=name=>'directory:'+name;
export async function directoryCatalog(db){
 const overrides=await db.OperationProfile.filter({slot:{$in:directories.map(d=>directorySlot(d.name))}},'-updated_date',150);
 return directories.map(d=>{
  const row=overrides.find(x=>x.slot===directorySlot(d.name));
  return {...d,prompt_template:row?.instructions||d.prompt_template,enabled:row?.enabled!==false,revision:row?.updated_date||''};
 });
}
export function archiveFor(name){return archive.directories.find(d=>d.directory===name);}
const roles={research:'Check primary sources and separate facts from hypotheses.',strategy:'Prioritize measurable opportunities and propose a sequence of actions.',writer:'Draft precise, evidence-based editorial copy.',promoter:'Plan distribution across approved channels and avoid duplicate placements.',techseo:'Analyze indexing, canonical URLs, structured data and AI crawler access.',visibility:'Assess share of voice, visibility and citation gaps.',community:'Draft helpful, transparent answers appropriate to the community.',authority:'Evaluate trustworthy citations, directory listings and brand references.'};
export const templates={
 ...Object.fromEntries(Object.entries(agents).map(([id,label])=>[id,`You are the UseWok ${label}. ${roles[id]}`])),
 chat:'Use concise, actionable answers grounded in the current workspace.',article:MASTER_EDITORIAL_SYSTEM,post:MARC_LOU_POST_SYSTEM,
 directory:'Prepare a directory submission for human review. Return a field-by-field draft, missing information and constraints. Never assert a submission has taken place.',
 ...Object.fromEntries(Object.entries(images).map(([k,label])=>[k,`${label}. An original editorial illustration of the specific workflow in the brief. No text, invented UI or logos. Keep one clear focal point.`]))
};