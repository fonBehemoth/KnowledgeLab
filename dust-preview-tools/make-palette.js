// Writes dust-preview/mindi-palette.css: the replica's colour scales re-pointed to the colours of the
// MINDI presentation (output/pdf/MINDI_BUSINESS_RU.pdf, colours from output/pdf/build_mindi_presentation.py).
// Owner's decision 2026-12-03: «все цвета по сайту нужно заменить на цвета из презентации».
// Steps between the presentation colours are mixes of those colours with white or with the
// presentation's text colour (CSS color-mix), so no new hues are introduced.
// Usage (from output/github-web-demo): node dust-preview-tools/make-palette.js
const fs=require('fs'),path=require('path');
const P={
  blue:'#0F89F6',      // BLUE: main accent, logo, links
  cyan:'#4AC7DB',      // chart colour
  orange:'#F58A24',    // highlight colour (orange bars and labels)
  gold:'#D99A41',      // GOLD
  ink:'#364854',       // INK: headings and text
  muted:'#687985',     // MUTED: secondary text
  grey:'#99AEBB',      // chart grey
  line:'#D6E1E8',      // card borders
  line2:'#E2E7EB',     // contact sheet background
  bg:'#F1F4F6',        // page background
  bg2:'#F5F7F8'        // light band
};
const mix=(a,p,b)=>`color-mix(in oklab, ${a} ${p}%, ${b})`;
const dark=mix(P.ink,70,'#000');
// chromatic scale from one presentation colour
function scale(a){return{
  50:mix(a,6,'#fff'),100:mix(a,14,'#fff'),200:mix(a,28,'#fff'),300:mix(a,45,'#fff'),400:mix(a,72,'#fff'),
  500:a,600:mix(a,85,P.ink),700:mix(a,68,P.ink),800:mix(a,50,P.ink),900:mix(a,32,P.ink),950:mix(a,20,dark)}}
// blue: the two light blues of the presentation take steps 100 and 200
const blue={...scale(P.blue),100:'#DFF1FB',200:'#B9DBEA'};
// neutral scale from the presentation greys
const neutral={25:'#FFFFFF',50:P.bg2,100:P.bg,150:P.line2,200:P.line,300:mix(P.line,50,P.grey),400:P.grey,
  500:mix(P.grey,50,P.muted),600:P.muted,650:mix(P.muted,70,P.ink),700:mix(P.muted,50,P.ink),725:mix(P.muted,40,P.ink),
  750:mix(P.muted,30,P.ink),775:mix(P.muted,20,P.ink),800:mix(P.muted,10,P.ink),850:mix(P.muted,5,P.ink),900:P.ink,950:dark};
const fam={
  blue:blue,indigo:blue,
  cyan:scale(P.cyan),teal:scale(P.cyan),green:scale(P.cyan),emerald:scale(P.cyan),lime:scale(P.cyan),
  golden:scale(P.gold),yellow:scale(P.gold),
  orange:scale(P.orange),red:scale(P.orange),rose:scale(P.orange),pink:scale(P.orange),
  purple:blue,violet:blue,
  stone:neutral,gray:neutral,slate:neutral
};
const css=fs.readFileSync(path.resolve(__dirname,'../dust-preview/_next/static/css/66683bd0b86a06ab.css'),'utf8');
const names=new Set(css.match(/--color-[a-z]+-\d+(?=:)/g));
const out=[];
for(const n of [...names].sort()){const m=n.match(/^--color-([a-z]+)-(\d+)$/);const f=fam[m[1]];if(!f)continue;
  const v=f[m[2]];if(!v)throw new Error('no step '+n);out.push(`  ${n}: ${v};`)}
// brand colours of the replica (Dust names) and other single colours
const brand={
  'brand':P.blue,'brand-hunter-green':P.blue,'brand-electric-blue':P.blue,'brand-sky-blue':blue[200],
  'brand-support-blue':blue[50],'brand-tea-green':fam.cyan[200],'brand-support-green':fam.cyan[50],
  'brand-orange-golden':P.orange,'brand-sunshine-golden':fam.golden[200],'brand-support-golden':fam.golden[50],
  'brand-red-rose':P.orange,'brand-pink-rose':fam.orange[300],'brand-support-rose':fam.orange[50],
  'brand-dark-gray':P.ink,'brand-light-gray':P.line,'brand-support-gray':P.bg2,
  'app-background':P.bg2,
  'info-muted':fam.golden[300],'success-muted':fam.cyan[300],'warning-muted':fam.orange[300],'highlight-muted':blue[300]
};
for(const [k,v] of Object.entries(brand)){if(!css.includes('--color-'+k+':'))throw new Error('missing --color-'+k);out.push(`  --color-${k}: ${v};`)}
// fixed colours written into class names (Tailwind arbitrary values such as bg-[#020618])
const ARB={
  '111418':P.ink,                     // near-black text
  '1c91ff':P.blue,                    // blue
  '96d3ff':'#B9DBEA',                 // light blue
  '090f2a':dark,'020618':dark,        // dark navy section backgrounds
  '489467':P.cyan,'e5f58d':fam.cyan[200],   // green, light lime
  'ee5338':P.orange,'ff9f1c':P.orange,'ffc4d9':fam.orange[200], // red, orange, light pink
  'ffaa0d':P.gold                     // amber gradient start
};
const PROP={bg:'background-color',text:'color',border:'border-color',from:'--tw-gradient-from',shadow:'--tw-shadow-color'};
const arb=[],seen=new Set();
for(const m of css.matchAll(/\.([a-z]+)-\\\[\\#([0-9a-fA-F]{6})\\\](?:\\\/(\d+))?(?=[{,:])/g)){
  const sel=m[0];if(seen.has(sel))continue;seen.add(sel);
  const hex=m[2].toLowerCase(),prop=PROP[m[1]];if(!prop)throw new Error('unknown utility '+sel);
  const c=ARB[hex];if(!c)throw new Error('no mapping for #'+hex);
  arb.push(`${sel} { ${prop}: ${m[3]?mix(c,+m[3],'transparent'):c} !important; }`);
}
// colours written into SVG fill/stroke attributes of the replica's own drawings (Dust brand shapes,
// illustrations). Logos of other companies (Slack, Google, GitLab...) keep their colours.
const SVG={
  '#418B5C':P.cyan,'#E2F78C':fam.cyan[200],'#FFC3DF':fam.orange[300],'#E14322':P.orange,
  '#9FDBFF':'#B9DBEA','#FFAA0D':P.gold,'#3B82F6':P.blue,'#1C91FF':P.blue,'#27303F':P.ink,'#111418':P.ink,'#F7F7F7':P.bg2,
  // home hero illustration (people and agents in rooms)
  '#4BABFF':blue[400],'#E9ECEF':P.line2,'#ECEAE3':P.line2,'#1A1D21':dark,'#1C222D':dark,'#2A3241':neutral[850]
};
// home hero illustration: its own style block in page chunk 942 (".dust-floor-host ...").
// Every declaration with a colour is repeated with the mapped colour and a stronger selector.
const HERO={
  '#F7F7F7':P.bg2,'#EEEEEF':P.bg,'#DFE0E2':P.line2,'#D3D5D9':P.line,'#364153':P.ink,'#2A3241':neutral[850],
  '#1C222D':dark,'#111418':P.ink,'#9FDBFF':'#B9DBEA','#4BABFF':blue[400],'#1C91FF':P.blue,'#E2F78C':fam.cyan[200],
  '#596170':P.muted,'#FAFAFA':P.bg2,'#E9ECEF':P.line2,'#3BA55D':P.cyan,'#FAA81A':P.gold,'#ED4245':P.orange,
  '#B2B6BD':P.grey,'#FDFCF7':P.bg2,'#1A1D21':P.ink,'#6A7078':P.muted,'#0F5CB3':blue[700],'#F1F4F8':P.bg,
  '#4A5058':neutral[700],'#FAFAF8':P.bg2,'#FFC3DF':fam.orange[300],'#3B82F6':P.blue,'#EFEEE9':P.bg,
  '#E5E4DE':P.line2,'#EAE9E3':P.line2,'#ECEAE3':P.line2,'#FFFFFF':'#FFFFFF'
};
const RGBA={'17,20,24':P.ink,'28,145,255':P.blue};
const chunk942=fs.readFileSync(path.resolve(__dirname,'../dust-preview/_next/static/chunks/942-b17bc0fb140a3e40.js'),'utf8');
const heroCss=((chunk942.match(/textContent='(\\n\.dust-floor-host \{(?:\\.|[^'\\])*)'/)||[])[1]||'').replace(/\\'/g,"'");
if(!heroCss)throw new Error('hero style block not found in chunk 942');
const hero=[];
for(const m of heroCss.replace(/\\n/g,'\n').replace(/\/\*[\s\S]*?\*\//g,'').matchAll(/([^{}@]+)\{([^{}]*)\}/g)){
  const sel=m[1].trim();if(!sel.startsWith('.dust-floor-host'))continue;
  const decl=m[2].split(';').map(d=>d.trim()).filter(d=>/#[0-9A-Fa-f]{6}|rgba\((17,20,24|28,145,255),/.test(d)).map(d=>{
    d=d.replace(/#[0-9A-Fa-f]{6}/g,h=>{const c=HERO[h.toUpperCase()];if(!c)throw new Error('hero colour '+h);return c});
    d=d.replace(/rgba\((17,20,24|28,145,255),\s*([\d.]+)\)/g,(x,k,a)=>mix(RGBA[k],Math.round(+a*100),'transparent'));
    return d+' !important'});
  if(decl.length)hero.push(sel.split(',').map(s=>'html body '+s.trim()).join(', ')+' { '+decl.join('; ')+'; }');
}
if(hero.length<20)throw new Error('hero rules: '+hero.length);
arb.push('/* home hero illustration */',...hero);
for(const [h,c] of Object.entries(SVG)){
  arb.push(`[fill="${h}" i] { fill: ${c} !important; }`);
  arb.push(`[stroke="${h}" i] { stroke: ${c} !important; }`);
}
// two gradient cards (product page "Pods" and "Self-improving skills")
arb.push(`[style*="linear-gradient(125deg, #FFF1F7 0.54%, #FFC3DF 100%)" i] { background-image: linear-gradient(125deg, ${fam.orange[50]} 0.54%, ${fam.orange[300]} 100%) !important; }`);
arb.push(`[style*="linear-gradient(125deg, #E9F7FF 0.54%, #9FDBFF 100%)" i] { background-image: linear-gradient(125deg, ${blue[50]} 0.54%, #B9DBEA 100%) !important; }`);
const head=`/* MINDI palette for the dust-preview replica. Generated by dust-preview-tools/make-palette.js — do not edit by hand.
   Source: colours of the MINDI presentation (output/pdf/build_mindi_presentation.py), 2026-12-03.
   Mapping: blue, indigo, purple, violet -> ${P.blue}; green, emerald, lime, teal, cyan -> ${P.cyan};
   golden, yellow -> ${P.gold}; orange, red, rose, pink -> ${P.orange}; stone, gray, slate -> presentation greys
   (${[P.bg2,P.bg,P.line2,P.line,P.grey,P.muted,P.ink].join(', ')}). */\n`;
// site-wide layout fix kept here because this file is linked by every page of the replica:
// on phones the header "try for free" button did not fit and was cut off on the right (owner 2026-12-04:
// «кнопку исправить»). Below 880px it is hidden (between 560 and 880px the sales button was cut off too); "Sign in" and the menu stay. Desktop unchanged.
const LAYOUT=`\n/* site-wide layout: phone header without the cut-off "try for free" button (owner, 2026-12-04) */
@media (max-width: 879px) { div.flex-grow.justify-end.xs\\:gap-4 > button { display: none !important; } }\n`;
// light theme only (owner 2026-12-03: no dark theme); the replica layout also removes the "dark" class
fs.writeFileSync(path.resolve(__dirname,'../dust-preview/mindi-palette.css'),head+'/* the site is shown in the light theme only (owner, 2026-12-03) */\n:root { color-scheme: light; }\n\n:root {\n'+out.join('\n')+'\n}\n\n/* fixed colours in class names */\n'+arb.join('\n')+'\n'+LAYOUT);
console.log('variables:',out.length,'class rules:',arb.length);
