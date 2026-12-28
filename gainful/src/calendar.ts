import {Session,localDate} from './model';
export function shift(date:string,days:number){const d=new Date(date+'T12:00:00');d.setDate(d.getDate()+days);return localDate(d);}
export function monday(date:string){const d=new Date(date+'T12:00:00');return shift(date,-((d.getDay()+6)%7));}
export function consistency(sessions:Session[],today=localDate()){
 const days=new Set(sessions.filter(s=>s.date<=today&&s.entries.some(e=>e.completed)).map(s=>s.date));
 const counts=new Map<string,number>();for(const d of days){const w=monday(d);counts.set(w,(counts.get(w)||0)+1);}
 const currentWeek=monday(today), qualified=[...counts].filter(([,n])=>n>=3).map(([w])=>w).sort();
 let longest=0,run=0,previous='';for(const w of qualified){run=previous&&shift(previous,7)===w?run+1:1;longest=Math.max(longest,run);previous=w;}
 let cursor=(counts.get(currentWeek)||0)>=3?currentWeek:shift(currentWeek,-7),current=0;while((counts.get(cursor)||0)>=3){current++;cursor=shift(cursor,-7);}
 return {current,longest,weekDays:counts.get(currentWeek)||0,days,currentWeek};
}
export function monthly(sessions:Session[],month:string,today=localDate()){
 const rows=sessions.filter(s=>s.date.startsWith(month)&&s.date<=today&&s.entries.some(e=>e.completed));return {workouts:rows.length,days:new Set(rows.map(s=>s.date)).size,seconds:rows.reduce((n,s)=>n+(s.durationSeconds||0),0)};
}
