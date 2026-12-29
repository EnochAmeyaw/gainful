// Run after Expo web export. No dependencies required.
const fs = require('node:fs');
const path = require('node:path');
const dist = path.resolve(__dirname, '../dist');
const file = path.join(dist, 'index.html');
if (!fs.existsSync(file)) throw new Error('Run npx expo export --platform web first.');
const reserve = !process.argv.includes('--no-badge-space');
let html = fs.readFileSync(file, 'utf8');
html = html.replace(/<!-- gainful-web-start -->[\s\S]*?<!-- gainful-web-end -->/g, '');
html = html.replace(/<meta\b[^>]*\bname\s*=\s*["'](?:viewport|theme-color|apple-mobile-web-app-capable|apple-mobile-web-app-status-bar-style|apple-mobile-web-app-title|mobile-web-app-capable)["'][^>]*>/gi, '');
html = html.replace(/<link\b[^>]*\brel\s*=\s*["'](?:manifest|apple-touch-icon)["'][^>]*>/gi, '');
const block = `<!-- gainful-web-start -->
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#0E1411">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Gainful">
<link rel="manifest" href="/gainful.webmanifest">
<link rel="apple-touch-icon" href="/gainful-icon-180.png">
<style>
html, body, #root { background-color: #0E1411; }
html { color-scheme: dark; }
@media (prefers-color-scheme: light) { html { color-scheme: light; } html, body, #root { background-color: #f3f7f4; } }
${reserve ? '#root { box-sizing: border-box; padding-bottom: calc(76px + env(safe-area-inset-bottom, 0px)); }' : ''}
</style>
<!-- gainful-web-end -->`;
if (!/<\/head>/i.test(html)) throw new Error('Missing HTML head');
html = html.replace(/<\/head>/i, block+'\n</head>');
fs.writeFileSync(file, html);
for (const size of [180,192,512]) fs.copyFileSync(path.resolve(__dirname, `../assets/pwa/icon-${size}.png`),path.join(dist,`gainful-icon-${size}.png`));
fs.writeFileSync(path.join(dist,'gainful.webmanifest'),JSON.stringify({id:'/',name:'Gainful',short_name:'Gainful',start_url:'/',scope:'/',display:'standalone',background_color:'#0E1411',theme_color:'#0E1411',icons:[192,512].map(size=>({src:`/gainful-icon-${size}.png`,sizes:`${size}x${size}`,type:'image/png',purpose:'any'}))},null,2));
console.log('Gainful web metadata prepared. Badge space: '+(reserve?'enabled':'disabled'));
