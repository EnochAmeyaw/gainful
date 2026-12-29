import {unzipSync} from 'fflate';
import type {MasterExercise} from './personalLibrary';
export const missing=(rows:MasterExercise[])=>rows.filter(e=>!e.retired&&!e.imageUrl);
export function exportBatch(rows:MasterExercise[]){
 const exercises=missing(rows).slice(0,5).map(({id,name,equipment,muscles,instructions})=>({id,name,equipment,muscles,instructions,filename:`${id}.webp`}));
 const url=URL.createObjectURL(new Blob([JSON.stringify({version:1,exercises},null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='gainful-generation-batch.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export function chooseZip():Promise<File|null>{return new Promise(resolve=>{const input=document.createElement('input');input.type='file';input.accept='.zip';input.onchange=()=>resolve(input.files?.[0]??null);input.oncancel=()=>resolve(null);input.click();});}
export async function readBatch(file:File,rows:MasterExercise[]){
 if(file.size>12*1024*1024)throw Error('ZIP exceeds 12 MB');let total=0,count=0;
 const files=unzipSync(new Uint8Array(await file.arrayBuffer()),{filter:f=>{total+=f.originalSize;count++;if(total>12*1024*1024||count>30)throw Error('Archive exceeds limits');return f.name==='manifest.json'||/^master-[a-z0-9-]+\.webp$/.test(f.name);}});
 if(!files['manifest.json'])throw Error('Missing manifest.json');const manifest=JSON.parse(new TextDecoder().decode(files['manifest.json']));
 if(manifest.version!==1||!Array.isArray(manifest.exercises)||manifest.exercises.length<1||manifest.exercises.length>5)throw Error('Invalid manifest');
 const seen=new Set<string>();const result:{id:string;name:string;blob:Blob}[]=[];
 for(const item of manifest.exercises){const e=rows.find(r=>r.id===item.id&&!r.retired&&!r.imageUrl);if(!e||seen.has(e.id)||item.name!==e.name||item.equipment!==e.equipment||item.filename!==`${e.id}.webp`||item.reviewStatus!=='ready-for-review')throw Error('Unknown, changed, duplicate or already illustrated exercise: '+item.id);seen.add(e.id);const bytes=files[item.filename];if(!bytes||bytes.length>2*1024*1024||bytes.length<12||new TextDecoder().decode(bytes.slice(0,4))!=='RIFF'||new TextDecoder().decode(bytes.slice(8,12))!=='WEBP')throw Error('Invalid WebP: '+item.filename);const blob=new Blob([new Uint8Array(bytes)],{type:'image/webp'});const bitmap=await createImageBitmap(blob);const valid=bitmap.width===768&&bitmap.height===768;bitmap.close();if(!valid)throw Error('Expected 768 × 768: '+item.filename);result.push({id:e.id,name:e.name,blob});}return result;
}
