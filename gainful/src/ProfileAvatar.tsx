import React,{useState} from 'react';
import {Image,View} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {usePalette} from './theme';
export function ProfileAvatar({uri,size}:{uri?:string;size:number}){const c=usePalette();const [failed,setFailed]=useState<string>();return <View style={{width:size,height:size,borderRadius:size/2,overflow:'hidden',backgroundColor:c.button,alignItems:'center',justifyContent:'center'}}>{uri&&failed!==uri?<Image key={uri} source={{uri}} onError={()=>setFailed(uri)} style={{width:size,height:size}} resizeMode="cover"/>:<Ionicons name="person-outline" size={size*.48} color={c.accent}/>}</View>}
