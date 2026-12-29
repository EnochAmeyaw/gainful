import {useEffect,useState} from 'react';
import {cloud} from './cloud';
import {Exercise,uid} from './model';
import {pickExercisePhoto} from './profilePhoto';
export async function choosePicture(user?:string):Promise<Partial<Exercise>|null>{
 const blob=await pickExercisePhoto();if(!blob)return null;
 if(blob.size>512*1024)throw Error('Choose a smaller picture (512 KB after cropping).');
 if(!user){const imageUrl=await new Promise<string>((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(String(r.result));r.onerror=()=>reject(Error('Could not read picture'));r.readAsDataURL(blob);});return {imageUrl,personalImagePath:undefined};}
 if(!cloud)throw Error('Cloud unavailable');const auth=await cloud.auth.getUser();if(auth.data.user?.id!==user)throw Error('Please sign in again.');
 const path=`${user}/${uid()}.jpg`;const result=await cloud.storage.from('personal-exercise-images').upload(path,blob,{contentType:'image/jpeg',upsert:false});if(result.error)throw result.error;return {imageUrl:'',personalImagePath:path};
}
export function usePersonalPicture(path?:string){const [value,setValue]=useState<{path:string;url:string}>();useEffect(()=>{let live=true;if(!path||!cloud)return;const client=cloud;async function load(){const result=await client.storage.from('personal-exercise-images').createSignedUrl(path!,3600);if(live&&result.data)setValue({path:path!,url:result.data.signedUrl});}void load();const timer=setInterval(()=>void load(),45*60*1000);return()=>{live=false;clearInterval(timer);};},[path]);return value?.path===path?value?.url:undefined;}
