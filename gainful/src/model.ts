export const splits = ['Push','Pull','Legs','Upper','Lower','Chest & Back','Arms','Calisthenics','Cardio','HIIT'] as const;
export type Split = typeof splits[number];
export type Preference = 'favorite'|'neutral'|'disliked'|'excluded';
export type Exercise = {id:string; name:string; muscles:string[]; splits:Split[]; equipment:string; imageUrl:string; masterId?:string; retired?:boolean; officialImageUrl?:string; personalImagePath?:string; instructions?:string; preference:Preference; sets:number; reps:number; minutes:number; mode:'weight'|'reps'|'time'};
export type Settings = {unit:'lb'|'kg'; goal:string; duration:number; streakGoal?:number; schedule:Partial<Record<number,Split>>};
export type Entry = {exerciseId:string; weight:number; reps:number; completed:boolean; mode?:Exercise['mode']; unit?:Settings['unit']; exerciseName?:string; setId?:string};
export type Session = {id:string; date:string; split:Split; entries:Entry[]; durationSeconds?:number; name?:string};
export type Routine = {id:string; name:string; split:Split; exerciseIds:string[]; items?:PlanItem[]; favorite?:boolean};
export type Performance = {exerciseId:string; workingWeight:number; maxWeight:number; previousWeight:number; estimatedMax?:number; increment?:number; lastIncreaseWeek?:string; pending?:{weight:number;afterWeek:string}; history?:{date:string;from:number;to:number;reason:string}[]; unit:'lb'|'kg'};
export type State = {exercises:Exercise[]; settings:Settings; sessions:Session[]; routines:Routine[]; performance:Performance[]; active?:ActiveWorkout};
export const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,9);
export function localDate(d=new Date()){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}

export type PlanItem = {id:string; exerciseId:string; sets:number; reps:number; rest:number};
export type ActiveWorkout = {id:string; name:string; split:Split; startedAt:number; items:PlanItem[]; entries:Entry[]; restUntil:number; cursorId?:string; progressReady?:string[]; unit:Settings["unit"]};
