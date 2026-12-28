import * as WebBrowser from 'expo-web-browser';
import {cloud} from './cloud';
import {Platform} from 'react-native';
import Constants from 'expo-constants';

const redirectTo = 'gainful://auth/callback';
export async function signInWithGoogle(): Promise<boolean> {
  if (!cloud) throw Error('Configure Supabase first.');
  if (Platform.OS === 'web' || Constants.appOwnership === 'expo') {
    throw Error('Google sign-in requires a native Gainful development build, not Expo Go.');
  }
  const {data,error} = await cloud.auth.signInWithOAuth({provider:'google',options:{redirectTo,skipBrowserRedirect:true}});
  if (error) throw error;
  if (!data.url) throw Error('Google sign-in URL unavailable.');
  const result = await WebBrowser.openAuthSessionAsync(data.url,redirectTo);
  if (result.type !== 'success') return false;
  const callback = new URL(result.url);
  if (callback.protocol !== 'gainful:' || callback.hostname !== 'auth' || callback.pathname !== '/callback') throw Error('Unexpected sign-in redirect.');
  if (callback.searchParams.has('error')) throw Error('Google sign-in was not completed.');
  const code = callback.searchParams.get('code');
  if (!code) throw Error('Sign-in code missing. Please retry.');
  const {error:exchangeError} = await cloud.auth.exchangeCodeForSession(code);
  if (exchangeError) throw exchangeError;
  return true;
}
