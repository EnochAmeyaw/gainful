import React,{useEffect,useRef,useState} from 'react';
import {Keyboard,Modal,Pressable,ScrollView,StyleSheet,Text,View} from 'react-native';
import type {AlertButton} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {usePalette} from './theme';
import {subscribeAlerts,DialogRequest} from './crossPlatformAlert';
export default function AlertHost(){
 const c=usePalette();const [queue,setQueue]=useState<DialogRequest[]>([]);const handled=useRef<DialogRequest|null>(null);
 useEffect(()=>subscribeAlerts(request=>{Keyboard.dismiss();setQueue(q=>[...q,request]);}),[]);
 const request=queue[0];if(!request)return null;
 const cancel=request.buttons.find(b=>b.style==='cancel');const destructive=request.buttons.some(b=>b.style==='destructive');
 const success=/saved|success|updated|completed/i.test(request.title)&&!request.title.includes('?');
 const warning=/failed|could not|error|enter |invalid/i.test(request.title);
 const danger=c.bg==='#0E1411'?'#FCA5A5':'#B91C1C';
 const choose=(button?:AlertButton)=>{if(handled.current===request)return;handled.current=request;setQueue(q=>q.filter(x=>x!==request));if(button)button.onPress?.();else request.options?.onDismiss?.();};
 const dismiss=()=>{if(cancel)choose(cancel);else if(request.buttons.length===1&&!request.buttons[0].onPress)choose();else if(request.options?.cancelable)choose();};
 const ordered=[...request.buttons].sort((a,b)=>Number(b.style==='cancel'&&destructive)-Number(a.style==='cancel'&&destructive)||Number(a.style==='cancel'&&!destructive)-Number(b.style==='cancel'&&!destructive));
 return <Modal visible transparent animationType="fade" onRequestClose={dismiss}><View style={{flex:1,justifyContent:'center',alignItems:'center',padding:24}}><Pressable accessibilityLabel="Close popup" onPress={dismiss} style={[StyleSheet.absoluteFill,{backgroundColor:'rgba(0,0,0,0.65)'}]}/><View accessibilityViewIsModal style={{width:'100%',maxWidth:380,maxHeight:'85%',backgroundColor:c.surface,borderColor:c.border,borderWidth:1,borderRadius:20,padding:22,gap:14}}><ScrollView bounces={false} contentContainerStyle={{gap:14}}><View style={{alignSelf:'center',width:52,height:52,borderRadius:26,backgroundColor:c.raised,alignItems:'center',justifyContent:'center'}}><Ionicons name={destructive?'trash-outline':warning?'warning-outline':success?'checkmark-circle-outline':'information-circle-outline'} size={28} color={destructive?danger:warning?c.warning:c.accent}/></View><Text accessibilityRole="header" style={{fontSize:24,fontWeight:'800',color:c.text,textAlign:'center'}}>{request.title}</Text>{!!request.message&&<Text style={{color:c.muted,textAlign:'center',fontSize:15,lineHeight:22}}>{request.message}</Text>}{ordered.map((button,i)=>{const red=button.style==='destructive';const primary=!red&&(destructive?button.style==='cancel':button.style!=='cancel');return <Pressable key={i} accessibilityRole="button" onPress={()=>choose(button)} style={{minHeight:48,padding:12,borderRadius:14,justifyContent:'center',alignItems:'center',backgroundColor:primary?c.accent:red?c.surface:c.raised,borderWidth:red?1:0,borderColor:danger}}><Text style={{fontWeight:'700',fontSize:15,color:red?danger:primary?c.bg:c.text}}>{button.text||'OK'}</Text></Pressable>;})}</ScrollView></View></View></Modal>;
}
