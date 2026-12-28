import React,{createContext,useContext} from 'react';
export type Mode='dark'|'light';
export const palettes={dark:{bg:'#101714',surface:'#1b2620',raised:'#26362e',border:'#34433a',text:'#f4faf6',muted:'#a7b6ad',accent:'#55dba1',button:'#24563f',selected:'#176b4b',warning:'#ffba86'},light:{bg:'#f3f7f4',surface:'#ffffff',raised:'#e5eee8',border:'#b7c9bd',text:'#14271d',muted:'#50665a',accent:'#176b4b',button:'#d1e8da',selected:'#a9d9bf',warning:'#98420e'}};
export type Palette=typeof palettes.dark;
export const ThemeContext=createContext<Palette>(palettes.dark);
export const usePalette=()=>useContext(ThemeContext);
