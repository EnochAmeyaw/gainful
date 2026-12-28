import type {Exercise} from './model';
import {seed} from './seed';
export const normalizeImageName=(s:string)=>s.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const aliases:Record<string,string[]>={e1:['barbell bench press','flat barbell bench press'],e2:['incline db press','incline dumbbell bench press'],e3:['barbell overhead press','standing barbell overhead press'],e4:['dumbbell lateral raise','db lateral raise'],e5:['cable triceps pushdown','tricep pushdown'],e6:['lat pull down','cable lat pulldown'],e7:['seated cable row'],e8:['cable face pull'],e9:['db curl','dumbbell biceps curl','dumbbell curls'],e10:['dumbbell hammer curl','hammer curls'],e11:['barbell squat','barbell back squat'],e12:['rdl','barbell romanian deadlift'],e13:['machine leg press'],e14:['machine leg curl'],e15:['machine calf raise'],e16:['push ups','pushup','pushups'],e17:['pull ups','pullup','pullups'],e18:['crunches'],e19:['forearm plank'],e20:['dumbbell wrist curl'],e21:['treadmill walking'],e22:['exercise bike','stationary cycling'],e23:['jumping jack'],e24:['mountain climbers']};
export function equipmentKey(s:string){const n=normalizeImageName(s);return ({db:'dumbbells',dumbbell:'dumbbells',bb:'barbell', 'body weight':'bodyweight','cable machine':'cable','stationary bike':'bike','exercise bike':'bike'} as Record<string,string>)[n]??n;}
export function matchedImageId(e:Pick<Exercise,'id'|'name'|'equipment'>):string|undefined{
 const name=normalizeImageName(e.name), equipment=equipmentKey(e.equipment);
 const matches=seed.exercises.filter(x=>equipmentKey(x.equipment)===equipment&&[x.name,...(aliases[x.id]??[])].some(a=>normalizeImageName(a)===name));
 return matches.length===1?matches[0].id:undefined;
}
