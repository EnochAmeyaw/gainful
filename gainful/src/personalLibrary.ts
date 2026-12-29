import {Exercise,State,splits} from './model';
import {seed} from './seed';
import {equipmentKey,normalizeImageName,matchedImageId} from './imageMatching';
export type MasterExercise=Exercise & {aliases?:string[]};
export function parseMaster(value:unknown):MasterExercise[]{
 if(!Array.isArray(value)||value.length>5000)throw Error('Invalid master library');
 const ids=new Set<string>();
 return value.map(raw=>{const e=raw as MasterExercise;if(!e||typeof e.id!=='string'||!/^master-[a-z0-9-]+$/.test(e.id)||ids.has(e.id)||typeof e.name!=='string'||!e.name.trim()||typeof e.equipment!=='string'||!e.equipment.trim()||!Array.isArray(e.muscles)||!e.muscles.length||!e.muscles.every(x=>typeof x==='string')||!Array.isArray(e.splits)||!e.splits.length||!e.splits.every(x=>splits.includes(x))||!['weight','reps','time'].includes(e.mode)||![e.sets,e.reps,e.minutes].every(x=>Number.isFinite(x)&&x>0)|| (e.aliases!==undefined&&(!Array.isArray(e.aliases)||!e.aliases.every(x=>typeof x==='string'))))throw Error('Invalid master exercise');ids.add(e.id);return {...e,imageUrl:typeof e.imageUrl==='string'&&/^https:\/\//i.test(e.imageUrl)?e.imageUrl:'',preference:'neutral',masterId:e.id,personalImagePath:undefined,retired:e.retired===true};});
}
export const official=(e:Exercise)=>!!e.masterId||seed.exercises.some(x=>x.id===e.id);
export function reconcileLibrary(state:State,remote:MasterExercise[]):State{
 const rows=[...seed.exercises,...remote];const exercises=[...state.exercises];
 for(const m of rows){
  if(exercises.some(e=>e.id===m.id||e.masterId===m.id))continue;
  const candidates=exercises.filter(e=>!official(e)&&e.mode===m.mode&&equipmentKey(e.equipment)===equipmentKey(m.equipment)&&([m.name,...((m as MasterExercise).aliases??[])].some(n=>normalizeImageName(n)===normalizeImageName(e.name))||matchedImageId(e)===m.id));
  if(candidates.length===1){const i=exercises.indexOf(candidates[0]);exercises[i]={...candidates[0],masterId:m.id,officialImageUrl:m.imageUrl};}
  else exercises.push({...m,masterId:m.id,imageUrl:'',officialImageUrl:m.imageUrl});
 }
 // Existing IDs and personal fields are immutable during reconciliation. Refresh official artwork only.
 const next=exercises.map(e=>{const m=rows.find(x=>x.id===(e.masterId??e.id));
 if(!m)return e;
 // Older catalogs could leave an official storage URL in the personal URL slot.
 // Only migrate URLs from the official bucket, never private or external pictures.
 const legacyOfficial=!!e.imageUrl&&/\/storage\/v1\/object\/public\/exercise-images\//i.test(e.imageUrl);
 const officialImageUrl=m.imageUrl||undefined;
 return legacyOfficial||e.officialImageUrl!==officialImageUrl||!!e.retired!==!!m.retired?{...e,imageUrl:legacyOfficial?'':e.imageUrl,officialImageUrl,retired:!!m.retired}:e;});
 return next.length===state.exercises.length&&next.every((e,i)=>e===state.exercises[i])?state:{...state,exercises:next};
}
