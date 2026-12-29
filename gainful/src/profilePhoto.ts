import {Platform} from 'react-native';
import {cloud} from './cloud';
function pickPhoto():Promise<File|null>{return new Promise((resolve,reject)=>{const input=document.createElement('input');input.type='file';input.accept='image/*';input.style.position='fixed';input.style.left='-10000px';document.body.appendChild(input);const finish=(file:File|null)=>{input.remove();resolve(file);};input.onchange=()=>finish(input.files?.[0]||null);input.addEventListener('cancel',()=>finish(null),{once:true});try{input.click();}catch(e){input.remove();reject(e);}});}
// Web-only crop dialog. The square export matches the circular avatar preview.
async function resizePhoto(file:File,exercise=false):Promise<Blob|null>{
 if(file.size>30*1024*1024)throw Error('Choose a photo smaller than 30 MB.');
 const url=URL.createObjectURL(file);
 try{
  const image=document.createElement('img');
  await new Promise<void>((resolve,reject)=>{image.onload=()=>resolve();image.onerror=()=>reject(Error('Cannot read this photo. Try JPG, PNG or WebP.'));image.src=url;});
  return await new Promise<Blob|null>((resolve,reject)=>{
   const dialog=document.createElement('dialog');dialog.setAttribute('aria-label',exercise?'Crop exercise picture':'Crop profile photo');
   dialog.style.cssText='background:#19201C;color:#fff;border:1px solid #344139;border-radius:16px;padding:20px;width:min(340px,90vw);box-sizing:border-box;font:16px system-ui;';
   dialog.style.maxHeight='90dvh';dialog.style.overflowY='auto';
   const backdrop=document.createElement('style');backdrop.textContent='dialog[data-gainful-crop]::backdrop { background: rgba(0,0,0,.65); }';dialog.setAttribute('data-gainful-crop','');dialog.appendChild(backdrop);
   const heading=document.createElement('h2');heading.textContent=exercise?'Crop exercise picture':'Crop profile photo';heading.style.margin='0 0 12px';dialog.appendChild(heading);
   const hint=document.createElement('p');hint.textContent='Drag or use the sliders to position your photo. Zoom to adjust the crop.';dialog.appendChild(hint);
   const canvas=document.createElement('canvas');canvas.width=768;canvas.height=768;canvas.style.cssText='width:100%;aspect-ratio:1;border-radius:50%;touch-action:none;display:block;background:#fff;cursor:grab';if(exercise)canvas.style.borderRadius='12px';dialog.appendChild(canvas);
   const ctx=canvas.getContext('2d');if(!ctx){reject(Error('Photo processing unavailable.'));return;}
   const slider=(label:string,min:number,max:number,step:number,value:number)=>{const l=document.createElement('label');l.style.cssText='display:block;margin-top:12px';l.textContent=label;const i=document.createElement('input');i.type='range';i.min=String(min);i.max=String(max);i.step=String(step);i.value=String(value);i.style.cssText='display:block;width:100%;accent-color:#50D69D';l.appendChild(i);dialog.appendChild(l);return i;};
   const zoom=slider('Zoom',1,4,.01,1),x=slider('Horizontal position',0,1,.001,.5),y=slider('Vertical position',0,1,.001,.5);
   const size=()=>Math.min(image.naturalWidth,image.naturalHeight)/Number(zoom.value);
   const draw=()=>{const side=size();ctx.fillStyle='#fff';ctx.fillRect(0,0,768,768);ctx.drawImage(image,(image.naturalWidth-side)*Number(x.value),(image.naturalHeight-side)*Number(y.value),side,side,0,0,768,768);};
   [zoom,x,y].forEach(i=>i.oninput=draw);draw();
   let drag:{id:number;px:number;py:number;x:number;y:number}|null=null;
   canvas.onpointerdown=e=>{drag={id:e.pointerId,px:e.clientX,py:e.clientY,x:Number(x.value),y:Number(y.value)};canvas.setPointerCapture(e.pointerId);};
   canvas.onpointermove=e=>{if(!drag||drag.id!==e.pointerId)return;const side=size(),w=canvas.getBoundingClientRect().width;const clamp=(n:number)=>Math.max(0,Math.min(1,n));x.value=String(clamp(drag.x-(e.clientX-drag.px)*side/w/Math.max(1,image.naturalWidth-side)));y.value=String(clamp(drag.y-(e.clientY-drag.py)*side/w/Math.max(1,image.naturalHeight-side)));draw();};
   canvas.onpointerup=canvas.onpointercancel=()=>{drag=null;};
   const actions=document.createElement('div');actions.style.cssText='display:flex;gap:10px;margin-top:16px';dialog.appendChild(actions);
   const button=(text:string,primary:boolean)=>{const b=document.createElement('button');b.type='button';b.textContent=text;b.style.cssText=`flex:1;padding:12px;border:0;border-radius:10px;font:inherit;font-weight:600;background:${primary?'#50D69D':'#344139'};color:${primary?'#0E1411':'white'}`;actions.appendChild(b);return b;};
   const cancel=button('Cancel',false),save=button('Save photo',true);let finished=false;
   const finish=(blob:Blob|null,error?:Error)=>{if(finished)return;finished=true;dialog.close();dialog.remove();if(error)reject(error);else resolve(blob);};
   cancel.onclick=()=>finish(null);dialog.oncancel=e=>{e.preventDefault();finish(null);};dialog.addEventListener('click',e=>{if(e.target!==dialog)return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)finish(null);});
   save.onclick=()=>{save.disabled=true;canvas.toBlob(b=>b?finish(b):finish(null,Error('Could not prepare photo.')),'image/jpeg',.85);};
   document.body.appendChild(dialog);try{dialog.showModal();}catch(e){dialog.remove();reject(e);}
  });
 }finally{URL.revokeObjectURL(url);}
}
export async function uploadPhoto(userId:string):Promise<string|null>{if(!cloud)throw Error('Cloud unavailable');if(Platform.OS!=='web')throw Error('Photo uploads currently available on the website.');const file=await pickPhoto();if(!file)return null;const blob=await resizePhoto(file);if(!blob)return null;if(blob.size>2097152)throw Error('Prepared photo exceeds 2 MB.');const {data,error:authError}=await cloud.auth.getUser();if(authError||data.user?.id!==userId)throw Error('Please sign in again before uploading.');const path=userId+'/avatar.jpg';const {error}=await cloud.storage.from('profile-photos').upload(path,blob,{upsert:true,contentType:'image/jpeg',cacheControl:'60'});if(error)throw Error('Photo upload failed: '+error.message);return cloud.storage.from('profile-photos').getPublicUrl(path).data.publicUrl+'?v='+Date.now();}

export async function pickExercisePhoto(){if(Platform.OS!=='web')throw Error('Picture uploads are available on the website.');const file=await pickPhoto();return file?resizePhoto(file,true):null;}
