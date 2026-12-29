import type {AlertButton, AlertOptions} from 'react-native';
export type DialogRequest={title:string;message?:string;buttons:AlertButton[];options?:AlertOptions};
let listener:((request:DialogRequest)=>void)|undefined;
const pending:DialogRequest[]=[];
export function subscribeAlerts(fn:(request:DialogRequest)=>void){listener=fn;pending.splice(0).forEach(fn);return ()=>{if(listener===fn)listener=undefined;};}
export function showAlert(title:string,message?:string,buttons?:AlertButton[],options?:AlertOptions):void{
 const request={title,message,buttons:buttons?.length?buttons:[{text:'OK'}],options};
 if(listener)listener(request);else pending.push(request);
}
