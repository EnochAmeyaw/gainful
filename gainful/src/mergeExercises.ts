import {State,Exercise} from './model';
import {official} from './personalLibrary';
import {equipmentKey} from './imageMatching';
import {convert,profile} from './progression';
export function mergeCandidates(d:State,source:Exercise){return d.exercises.filter(e=>e.id!==source.id&&official(e)&&!e.retired&&e.mode===source.mode&&equipmentKey(e.equipment)===equipmentKey(source.equipment));}
export function mergeExercises(d:State,sourceId:string,targetId:string):State{
 if(d.active)throw Error('Finish your active workout before merging.');
 const source=d.exercises.find(e=>e.id===sourceId),target=d.exercises.find(e=>e.id===targetId);
 if(!source||!target||official(source)||!mergeCandidates(d,source).some(e=>e.id===targetId))throw Error('These exercises cannot be merged.');
 const remap=(id:string)=>id===sourceId?targetId:id;
 const merged={...target,preference:source.preference==='neutral'?target.preference:source.preference,instructions:source.instructions||target.instructions,...(source.imageUrl||source.personalImagePath?{imageUrl:source.imageUrl,personalImagePath:source.personalImagePath}:{})};
 const sessions=d.sessions.map(s=>({...s,entries:s.entries.map(e=>({...e,exerciseId:remap(e.exerciseId)}))}));
 const routines=d.routines.map(r=>({...r,exerciseIds:r.exerciseIds.map(remap),items:r.items?.map(i=>({...i,exerciseId:remap(i.exerciseId)}))}));
 const next={...d,sessions,routines,exercises:d.exercises.filter(e=>e.id!==sourceId).map(e=>e.id===targetId?merged:e),performance:d.performance.filter(p=>p.exerciseId!==sourceId&&p.exerciseId!==targetId)};
 if(target.mode!=='weight')return next;
 const chronological={...next,sessions:[...sessions].sort((a,b)=>a.date.localeCompare(b.date))};
 const p=profile(chronological,merged);const old=d.performance.filter(p=>p.exerciseId===sourceId||p.exerciseId===targetId);
 const latest=[...d.sessions].sort((a,b)=>b.date.localeCompare(a.date)).find(s=>s.entries.some(e=>e.completed&&(e.exerciseId===sourceId||e.exerciseId===targetId)))?.entries.filter(e=>e.completed&&(e.exerciseId===sourceId||e.exerciseId===targetId)).slice(-1)[0]?.exerciseId;
 const prior=old.find(p=>p.exerciseId===latest)||old.find(p=>p.exerciseId===targetId)||old[0];
 const history=old.flatMap(p=>(p.history||[]).map(h=>({...h,from:convert(h.from,p.unit,'lb'),to:convert(h.to,p.unit,'lb')}))).sort((a,b)=>a.date.localeCompare(b.date));
 return {...next,performance:[...next.performance,{...p,workingWeight:prior?convert(prior.workingWeight,prior.unit,'lb'):p.workingWeight,previousWeight:prior?convert(prior.previousWeight,prior.unit,'lb'):p.previousWeight,maxWeight:Math.max(p.maxWeight,...old.map(x=>convert(x.maxWeight,x.unit,'lb'))),estimatedMax:Math.max(p.estimatedMax||0,...old.map(x=>convert(x.estimatedMax||0,x.unit,'lb'))),history,pending:undefined}]};
}
