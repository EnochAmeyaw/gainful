import {useEffect,useState} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {AppState} from 'react-native';
import {cloud} from './cloud';
import {MasterExercise,parseMaster} from './personalLibrary';
const listeners=new Set<(rows:MasterExercise[])=>void>();
export function notifyMasterPublished(rows:MasterExercise[]){for(const listener of listeners)listener(rows);}
export async function readPublishedMaster(){if(!cloud)throw Error('Cloud unavailable');const url=cloud.storage.from('exercise-images').getPublicUrl('library.json').data.publicUrl;const res=await fetch(url+'?v='+Date.now()+'-'+Math.random().toString(36).slice(2),{cache:'no-store'});if(!res.ok)throw Error('Catalog read failed: '+res.status);return parseMaster(await res.json());}
export function useMasterLibrary(){const [rows,setRows]=useState<MasterExercise[]>([]);useEffect(()=>{let live=true,busy=false,revision=0;const key='gainful.master-library.v1';const receive=(next:MasterExercise[])=>{revision++;if(live){setRows(next);void AsyncStorage.setItem(key,JSON.stringify(next)).catch(()=>{});}};listeners.add(receive);async function sync(){if(!cloud||busy)return;busy=true;try{const version=revision;const next=await readPublishedMaster();if(live&&version===revision)receive(next);}catch{/* retain last valid library */}finally{busy=false;}}AsyncStorage.getItem(key).then(raw=>{if(live&&revision===0&&raw)setRows(parseMaster(JSON.parse(raw)));}).catch(()=>{}).finally(()=>void sync());const sub=AppState.addEventListener('change',s=>{if(s==='active')void sync();});const timer=setInterval(()=>void sync(),300000);return()=>{live=false;listeners.delete(receive);sub.remove();clearInterval(timer);};},[]);return rows;}
