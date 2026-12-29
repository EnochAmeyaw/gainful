import {Platform} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {createClient} from '@supabase/supabase-js';
import 'react-native-url-polyfill/auto';
const url=process.env.EXPO_PUBLIC_SUPABASE_URL;
const anon=process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
export const cloud=url&&anon?createClient(url,anon,{auth:{storage:AsyncStorage,persistSession:true,autoRefreshToken:true,detectSessionInUrl:Platform.OS==='web',flowType:'pkce'}}):null;
