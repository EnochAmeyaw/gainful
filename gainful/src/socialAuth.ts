import * as WebBrowser from 'expo-web-browser';
import {cloud} from './cloud';
import {Platform} from 'react-native';
import Constants from 'expo-constants';
export function redirectUrl(){return Platform.OS==='web'?globalThis.location.origin+'/':'gainful://auth/callback';}
export async function socialAuth(provider:'google',link=false){if(!cloud)throw Error('Configure Supabase first.');if(Platform.OS!=='web'&&Constants.appOwnership==='expo')throw Error('Use the website or a native development build.');const redirectTo=redirectUrl();const options={redirectTo,skipBrowserRedirect:Platform.OS!=='web'};const {data,error}=link?await cloud.auth.linkIdentity({provider,options}):await cloud.auth.signInWithOAuth({provider,options});if(error)throw error;if(Platform.OS==='web')return false;if(!data.url)throw Error('Missing sign-in URL');const result=await WebBrowser.openAuthSessionAsync(data.url,redirectTo);if(result.type!=='success')return false;const callback=new URL(result.url);if(callback.protocol!=='gainful:'||callback.hostname!=='auth'||callback.pathname!=='/callback')throw Error('Unexpected callback');const code=callback.searchParams.get('code');if(!code)throw Error('Missing authorization code');const {error:err}=await cloud.auth.exchangeCodeForSession(code);if(err)throw err;return true;}
export const signInWithGoogle=()=>socialAuth('google');
