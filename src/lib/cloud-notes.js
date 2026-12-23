import {base44} from '@/api/base44Client';
import {initialProfile,slots} from '@/lib/operation-slots';

// OperationProfile is restricted to administrators for all four operations.
export async function readNotes(slot){
 if(!Object.hasOwn(slots,slot))throw Error('Unknown operation.');
 const [row]=await base44.entities.OperationProfile.filter({slot},'-updated_date',1);
 return {...initialProfile(slot),...row};
}
export async function saveNotes(profile,draft){
 const {slot}=profile,current=await readNotes(slot);
 if(current.id!==profile.id||current.updated_date!==profile.updated_date)throw Error('Notes changed elsewhere. Save a local copy and reload first.');
 const notes={memory:draft.memory??'',instructions:draft.instructions??''};
 if(notes.memory.length>6000||notes.instructions.length>18000)throw Error('Notes exceed the allowed length.');
 const db=base44.entities.OperationProfile;
 const saved=current.id?await db.update(current.id,notes):await db.create({...initialProfile(slot),...notes});
 return {...current,...saved,...notes};
}