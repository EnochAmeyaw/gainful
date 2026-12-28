#!/usr/bin/env bash
set -euo pipefail
test -f package.json && test -f app.json
node -e 'if(process.versions.node.split(".")[0]!=="26") console.warn("Expected Node 26 for this compatibility test")'
cp package.json package.json.pre-migration
cp app.json app.json.pre-migration
if [ -f package-lock.json ]; then cp package-lock.json package-lock.json.pre-migration; fi
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
npm pack expo@~58.0.0 --pack-destination "$tmp" --silent
tar -xzf "$tmp"/expo-*.tgz -C "$tmp" package/bundledNativeModules.json
node - "$tmp/package/bundledNativeModules.json" <<'NODE'
const fs=require('fs');
const p=JSON.parse(fs.readFileSync('package.json','utf8'));
const versions=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
for(const name of ['react','react-native','@expo/vector-icons','expo-font','@react-native-async-storage/async-storage','react-native-safe-area-context']){
  if(!versions[name]) throw Error('Expo version map missing '+name+'; no changes written');
  p.dependencies[name]=versions[name];
}
p.dependencies.expo='~58.0.0';
p.devDependencies['@types/react']=versions['@types/react'] || '~19.3.0';
p.version='0.9.6';
fs.writeFileSync('package.json',JSON.stringify(p,null,2)+'\n');
NODE
rm -rf node_modules package-lock.json .expo
npm install
npx expo install --fix
node -e 'const fs=require("fs");const a=JSON.parse(fs.readFileSync("app.json","utf8"));a.expo.version="0.9.6";fs.writeFileSync("app.json",JSON.stringify(a,null,2)+"\n")'
npx expo-doctor
