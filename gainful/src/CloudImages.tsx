import React,{createContext,useContext,useEffect,useState} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {AppState} from 'react-native';
import {cloud} from './cloud';
import {CloudImage,parseCatalog,cloudMatch} from './cloudImageCatalog';
import type {Exercise} from './model';
const key='gainful.approved-images.v1';
const Context=createContext<CloudImage[]>([]);
export function CloudImagesProvider({children}:{children:React.ReactNode}){
 const [rows,setRows]=useState<CloudImage[]>([]);
 useEffect(()=>{let alive=true,busy=false;async function sync(){if(!cloud||busy)return;busy=true;try{const url=cloud.storage.from('exercise-images').getPublicUrl('catalog.json').data.publicUrl;const response=await fetch(url,{headers:{'Cache-Control':'no-cache'}});if(!response.ok)throw Error('Catalog unavailable');const next=parseCatalog(await response.json());if(alive){setRows(next);await AsyncStorage.setItem(key,JSON.stringify(next));}}catch{/* keep last known catalog */}finally{busy=false;}}
 AsyncStorage.getItem(key).then(raw=>{if(alive&&raw&&cloud)setRows(parseCatalog(JSON.parse(raw)));}).catch(()=>{}).finally(()=>{if(alive)void sync();});
 const sub=AppState.addEventListener('change',state=>{if(state==='active')void sync();});return()=>{alive=false;sub.remove();};},[]);
 return <Context.Provider value={rows}>{children}</Context.Provider>;
}
export function useCloudCatalog(){return useContext(Context);}
export function useCloudImage(e:Exercise){const row=cloudMatch(e,useCloudCatalog());return row&&cloud?cloud.storage.from('exercise-images').getPublicUrl(row.path).data.publicUrl:undefined;}
