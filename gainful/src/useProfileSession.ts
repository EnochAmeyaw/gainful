import {useEffect,useState} from 'react';
import type {Session} from '@supabase/supabase-js';
import {cloud} from './cloud';
export function useProfileSession(){const [session,setSession]=useState<Session|null>(null);useEffect(()=>{if(!cloud)return;let live=true,changed=false;const {data:{subscription}}=cloud.auth.onAuthStateChange((_event,s)=>{changed=true;if(live)setSession(s);});void cloud.auth.getSession().then(({data})=>{if(live&&!changed)setSession(data.session);});return()=>{live=false;subscription.unsubscribe();};},[]);return session;}
