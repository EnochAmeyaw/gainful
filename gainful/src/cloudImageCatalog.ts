import type {Exercise} from './model';
import {normalizeImageName,equipmentKey} from './imageMatching';
export type CloudImage={name:string;equipment:string;path:string};
export function parseCatalog(value:unknown):CloudImage[]{
 if(!Array.isArray(value)||value.length>10000)throw Error('Invalid catalog');
 return value.map(v=>{if(!v||typeof v.name!=='string'||!v.name.trim()||typeof v.equipment!=='string'||!v.equipment.trim()||typeof v.path!=='string'||!/^approved\/[a-zA-Z0-9_-]+\.webp$/.test(v.path))throw Error('Invalid catalog entry');return {name:v.name,equipment:v.equipment,path:v.path};});
}
export function cloudMatch(e:Pick<Exercise,'name'|'equipment'>,rows:CloudImage[]){const matches=rows.filter(r=>normalizeImageName(r.name)===normalizeImageName(e.name)&&equipmentKey(r.equipment)===equipmentKey(e.equipment));return matches.length===1?matches[0]:undefined;}
