// Bakes the Russian translation and the MINDI logo into the replica home page.
// Usage: node bake-home.js <original-home-index.html>
// - Reads the ORIGINAL (English) chunks 942/1477 from dust-preview/_next and writes
//   home-only Russian copies next to them (other pages keep using the originals).
// - Rewrites dust-preview/home/index.html: Russian text, MINDI logo, theme CSS in <head>,
//   script tags pointing at the Russian chunks, flag that turns off runtime translation.
// Writes a review log of every JS replacement with its code context to stdout.
const fs=require('fs'),path=require('path');const {fixChunk,fixHtml}=require('./site-fixes.js');const {lits}=require('./tok.js');
const root=path.resolve(__dirname,'..','dust-preview');const CH=path.join(root,'_next/static/chunks');
const dictRaw=JSON.parse(fs.readFileSync(path.join(__dirname,'home.ru.json'),'utf8'));delete dictRaw._note;
const plain=new Map(),ctx=new Map();
for(const [k,v] of Object.entries(dictRaw)){const i=k.lastIndexOf('|');if(i>0&&/^[a-z]+$/.test(k.slice(i+1)))ctx.set(k,v);else plain.set(k,v)}
const LOGO='/KnowledgeLab/dust-preview/static/mindi-logo.png';
const SKIP=/(variant|id|ref|type|key|startRoom|as|className|accent|shape|colorClass|rel|strategy|side|href|src|case|===|==|!==|!=)\s*:?\s*$/;
const unused=new Set(Object.keys(dictRaw));const log=[];

function bakeChunk(name,outName,extra){
  let src=fs.readFileSync(path.join(CH,name),'utf8');
  // 1) string literals
  const L=lits(src).filter(l=>!l.partial&&l.value!=null);let out='',pos=0;
  for(const l of L){
    const before=src.slice(Math.max(0,l.start-40),l.start),after=src.slice(l.end,l.end+30);
    let ru;
    if(l.value==='Legal'){ru=after.startsWith(',href:')?ctx.get('Legal|nav'):ctx.get('Legal|footer');unused.delete('Legal|nav');unused.delete('Legal|footer')}
    else if(l.value==='running'){if(/children:\s*$/.test(before)){ru=ctx.get('running|children');unused.delete('running|children')}}
    else if(plain.has(l.value)&&!SKIP.test(before)){ru=plain.get(l.value);unused.delete(l.value)}
    if(ru===undefined||ru===l.value)continue;
    out+=src.slice(pos,l.start)+JSON.stringify(ru);pos=l.end;
    log.push(name.slice(0,4)+' | '+before.slice(-28).replace(/\n/g,'\\n')+' [['+l.value.slice(0,50).replace(/\n/g,'\\n')+']]');
  }
  src=out+src.slice(pos);
  // 2) raw substrings inside HTML/SVG strings
  for(const [a,b] of extra){if(a instanceof RegExp){if(!a.test(src))throw new Error('raw not found in '+name+': '+a);src=src.replace(a,()=>b);log.push(name.slice(0,4)+' | RAW re [['+a.source.slice(0,40)+']]');continue}const n=src.split(a).length-1;if(n<1)throw new Error('raw not found in '+name+': '+a);src=src.split(a).join(b);log.push(name.slice(0,4)+' | RAW x'+n+' [['+a+']]')}
  fs.writeFileSync(path.join(CH,outName),fixChunk(src));
}

// Logo component in 1477: <svg viewBox="0 0 96 24"> -> <img mindi-logo>
function replaceLogoComponent(file){
  let src=fs.readFileSync(file,'utf8');
  const re=/(\w+)\.createElement\("svg",\{xmlns:"http:\/\/www\.w3\.org\/2000\/svg",width:"1em",height:"1em",fill:"none",viewBox:"0 0 96 24",\.\.\.(\w+)\}/g;
  let m,count=0;
  while(m=re.exec(src)){
    const s=m.index,R=m[1],P=m[2];
    // find the end of this createElement(...) call
    let i=s+R.length+'.createElement'.length,d=0;
    for(;i<src.length;i++){const c=src[i];if(c==='"'||c==="'"){const q=c;i++;while(src[i]!==q){if(src[i]==='\\')i++;i++}continue}if(c==='(')d++;else if(c===')'){d--;if(d===0){i++;break}}}
    const rep=R+'.createElement("img",{src:"'+LOGO+'",alt:"MINDI",className:(('+P+'&&'+P+'.className)||"")+" mindi-logo"})';
    src=src.slice(0,s)+rep+src.slice(i);re.lastIndex=s+rep.length;count++;
  }
  if(!count)throw new Error('logo component not found in '+file);
  fs.writeFileSync(file,src);log.push(path.basename(file)+' | LOGO component -> img x'+count);
}

// «MINDI в действии»: company accounting/analytics systems around MINDI (owner 2026-12-04, make-systems.js).
// An SVG: next/image does not send it to the image optimiser, which does not exist on static hosting.
const FLOW='/KnowledgeLab/dust-preview/static/landing/home/mindi-systems.svg';
// «Командная работа»: screenshots of the MINDI program (owner 2026-12-04, make-program-pictures.js)
const COLLAB='/static/landing/home/team-mindi-program.jpg';
// own security page instead of the Dust Trust Center (owner 2026-12-04)
const SECURITY='/KnowledgeLab/dust-preview/home/security/';
// tab "Engineering": picture with the @engHelp agent, Dust logo replaced by MINDI (2026-12-03)
const ENG='/KnowledgeLab/dust-preview/media/engineering-mindi.jpg';
const PH='/KnowledgeLab/dust-preview/static/landing/people/client-placeholder.svg';
const LOGO_PH='/KnowledgeLab/dust-preview/static/landing/home/client-logo-placeholder.svg';
const LOGOS=Array.from({length:12},()=>({name:'Логотип клиента',src:LOGO_PH,width:600,height:300,caseStudyUrl:null}));
const PEOPLE=['quote-testimonial.png','shashank-khanna.png','ryan-wang.png','matthieu-birach.jpg'];
// fallback press list in chunk 942 (used when the page has no news data)
const PRESS_FALLBACK=/let T=\[\{source:"VIBESCALING PODCAST"[\s\S]*?\}\];/;
const C942='942-b17bc0fb140a3e40.js',C1477='1477-876c99518da833d2.js',R942='942-home-ru.js',R1477='1477-home-ru.js';
bakeChunk(C942,R942,[
  // link-preview image used by next/head after hydration (2026-12-03)
  ['"https://dust.tt/static/og_image.png"','"https://fonbehemoth.github.io/KnowledgeLab/dust-preview/static/mindi-logo.png"'],
  ['class="room-label" x="14" y="3">Engineering<','class="room-label" x="14" y="3">Разработка<'],
  ['class="room-label" x="14" y="3">Marketing<','class="room-label" x="14" y="3">Маркетинг<'],
  ['class="room-label" x="14" y="3">Support<','class="room-label" x="14" y="3">Поддержка<'],
  ['class="room-label" x="14" y="3">Product \\xb7 Sales<','class="room-label" x="14" y="3">Продукт \\xb7 Продажи<'],
  ['</span>just now\'','</span>только что\''],
  ['/static/landing/home/agent-dust.png','/static/landing/home/agent-mindi.png'],
  ['startRoom:"office-t",label:"@Dust"','startRoom:"office-t",label:"@MINDI"'],
  // owner's remarks 2026-12-02: diagram with the MINDI symbol, MINDI collaboration picture,
  // neutral photo placeholder instead of real people, press fallback list without real outlets
  ['/KnowledgeLab/dust-preview/static/landing/home/coordinated-flow.png',FLOW],
  ['/KnowledgeLab/dust-preview/static/landing/functions/engineering.jpg',ENG],
  ['/static/landing/home/team-sport-collab.svg',COLLAB],
  // security block (owner 2026-12-04): own security page instead of the Dust Trust Center;
  // data storage on the customer's own servers added to card 01
  ['href:"https://dust.tt/security"','href:"'+SECURITY+'"'],
  ['"Хранение данных в США или ЕС",','"Хранение данных в США или ЕС","Хранение данных на ваших серверах",'],
  // site address used by next/head for og:url after hydration
  ['"https://dust.tt".concat(','"https://fonbehemoth.github.io/KnowledgeLab/dust-preview".concat('],
  ...PEOPLE.map(p=>['/KnowledgeLab/dust-preview/static/landing/people/'+p,PH]),
  // client logo strip: neutral placeholders instead of real company logos (owner 2026-12-03)
  ['function p(){let{query:e}=(0,u.useRouter)(),{geoData:t}=(0,i.Z)(),o="string"==typeof e.geo?e.geo.toUpperCase():void 0,a=null!=o?o:null==t?void 0:t.countryCode,n=(0,r.$O)(a);return(0,l.S)(n,(0,r.NP)((0,r.rJ)(n)))}','function p(){return '+JSON.stringify(LOGOS)+'}'],
  [PRESS_FALLBACK,'let T=['+[1,2,3].map(()=>'{source:"Источник",title:"Здесь будут новости компании",date:"Дата",href:"#"}').join(',')+'];']
].filter(([a])=>typeof a!=='string'||a.indexOf('@Dust')<0));
// MINDI is a desktop app: no Chrome extension item in the header Product menu or the footer
bakeChunk(C1477,R1477,[['{title:"Chrome Extension",href:"/home/chrome-extension"},','']]);
replaceLogoComponent(path.join(CH,R1477));
// header logo lives in chunk 1245
const C1245='1245-488ebae8f3628f46.js',R1245='1245-home-ru.js';
fs.copyFileSync(path.join(CH,C1245),path.join(CH,R1245));
replaceLogoComponent(path.join(CH,R1245));

// ---------- HTML ----------
const srcHtml=process.argv[2];let h=fs.readFileSync(srcHtml,'utf8');
// owner's remarks 2026-12-02 (applied to the English source before translation)
function must(re,rep,label){const n=(h.match(re)||[]).length;if(!n)throw new Error('html: not found '+label);h=h.replace(re,rep);log.push('html | '+label+' x'+n)}
// no Chrome extension: header Product menu item and footer link
must(/<li><a role="menuitem"[^>]*href="[^"]*\/chrome-extension\/">Chrome Extension<\/a><\/li>/g,'','chrome menu item');
must(/<a href="[^"]*\/chrome-extension\/">(?:<span[^>]*>)+Chrome Extension(?:<\/span>)+<\/a>/g,'','chrome footer link');
// Zendesk diagram with the MINDI symbol
must(/(<img alt="Engineering team workflow[^"]*"[^>]*?) sizes="[^"]*" srcset="[^"]*" src="[^"]*"/g,'$1 src="'+ENG+'"','engineering tab picture');
must(/(<img alt="Dust coordinating a Zendesk ticket[^>]*?) srcset="[^"]*" src="[^"]*"/g,'$1 src="'+FLOW+'"','flow diagram');
// collaboration picture without Dust
must(/\/static\/landing\/home\/team-sport-collab\.svg/g,COLLAB,'collab picture');
// security block (owner 2026-12-04): own security page; data storage on the customer's own servers
must(/href="https:\/\/dust\.tt\/security"/g,'href="'+SECURITY+'"','security page link');
must(/(<li [^>]*><span aria-hidden="true" [^>]*><\/span><span [^>]*>)Data residency in the US or EU(<\/span><\/li>)/g,(m,a,b)=>m+a+'Хранение данных на ваших серверах'+b,'own servers item');
// page description for search engines and link previews = the first-screen text (owner 2026-12-03:
// local model instead of "different models"); React sets the same text after hydration
{const d=plain.get('Dust connects your company knowledge, tools, and teams so you can create, share, and run agents across real workflows. Use different models for different tasks, with people in control.');
 if(!d)throw new Error('no hero description');
 must(/(<meta (?:name="description"|property="og:description") content=")[^"]*"/g,(m,a)=>a+d.replace(/&/g,'&amp;').replace(/"/g,'&quot;')+'"','page description');}
// photos of real people -> neutral placeholder (SVG: next/image renders it without srcset)
must(/<img (?=[^>]*(?:quote-testimonial|shashank-khanna|ryan-wang|matthieu-birach))[^>]*>/g,t=>t.replace(/ srcset="[^"]*"/,'').replace(/ sizes="[^"]*"/,'').replace(/ src="[^"]*"/,' src="'+PH+'"'),'people photos');
h=h.replace(/<link [^>]*(?:quote-testimonial|shashank-khanna|ryan-wang|matthieu-birach)[^>]*>/g,'');
// client logo strip: same markup React renders for a logo without a case study link
{const open='<div class="home-trusted-track flex w-max items-end gap-x-16 sm:gap-x-20 lg:gap-x-24">';const i=h.indexOf(open);if(i<0)throw new Error('html: logo track not found');
 let j=i+open.length,d=1;const tag=/<(\/?)div\b[^>]*>/g;tag.lastIndex=j;let m;while(d&&(m=tag.exec(h))){d+=m[1]?-1:1;j=tag.lastIndex}
 const item=(hidden)=>'<div class="home-trusted-item flex flex-shrink-0 flex-col items-center gap-1" aria-hidden="'+hidden+'"><div class="flex h-12 items-center justify-center opacity-70 transition-opacity duration-150 ease-in-out [.home-trusted-item:hover_&amp;]:opacity-100 md:h-14"><img alt="'+(hidden?'':'Логотип клиента')+'" loading="lazy" width="600" height="300" decoding="async" data-nimg="1" class="h-auto w-auto max-h-full max-w-full object-contain grayscale" style="color:transparent" src="'+LOGO_PH+'"/></div><div class="flex h-4 items-center justify-center"></div></div>';
 h=h.slice(0,i)+open+LOGOS.map(()=>item(false)).join('')+LOGOS.map(()=>item(true)).join('')+'</div>'+h.slice(j);log.push('html | logo strip -> placeholders x'+LOGOS.length*2)}
// press items: no links to real outlets
must(/href="https:\/\/(?:sifted\.eu|www\.axios\.com|www\.forbes\.com)\/[^"]*"/g,'href="#"','press links');
const dec=s=>s.replace(/&#x27;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&nbsp;/g,'\u00a0').replace(/&amp;/g,'&');
const encT=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const encA=s=>encT(s).replace(/"/g,'&quot;');
const htmlMiss=new Set();
// split off <script>/<style> blocks
const parts=h.split(/(<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>)/);
for(let p=0;p<parts.length;p+=2){
  parts[p]=parts[p].replace(/>([^<]+)</g,(m,t)=>{const d=dec(t),tr=d.trim();if(!tr)return m;
    let ru=plain.get(tr);if(ru===undefined)ru=plain.get(tr.replace(/\s+/g,' '));
    if(tr==='Legal')ru=undefined;// handled below by context
    if(tr==='running')ru=ctx.get('running|children');
    if(ru===undefined){if(/[A-Za-z]{3}/.test(tr))htmlMiss.add(tr);return m}
    unused.delete(tr);return '>'+encT(d.replace(tr,()=>ru))+'<'});
  parts[p]=parts[p].replace(/ (alt|aria-label|title|placeholder)="([^"]*)"/g,(m,a,v)=>{const d=dec(v);const ru=plain.get(d);if(ru===undefined){if(/[A-Za-z]{3}/.test(d))htmlMiss.add('@'+a+': '+d);return m}return ' '+a+'="'+encA(ru)+'"'});
}
h=parts.join('');
// "Legal" in HTML: footer heading (the nav item is a link to /solutions/legal)
h=h.replace(/(href="[^"]*solutions\/legal[^"]*"[^>]*>(?:<[^>]+>)*)Legal</g,'$1'+ctx.get('Legal|nav')+'<');
h=h.replace(/>Legal</g,'>'+ctx.get('Legal|footer')+'<');
// Dust logo SVGs -> MINDI img
h=h.replace(/<svg xmlns="http:\/\/www.w3.org\/2000\/svg" width="1em" height="1em" fill="none" viewBox="0 0 96 24" class="([^"]*)">[\s\S]*?<\/svg>/g,(m,cls)=>'<img src="'+LOGO+'" alt="MINDI" class="'+cls+' mindi-logo"/>');
// chunks, theme css, language flag
h=h.split('/_next/static/chunks/'+C942).join('/_next/static/chunks/'+R942).split('/_next/static/chunks/'+C1477).join('/_next/static/chunks/'+R1477).split('/_next/static/chunks/'+C1245).join('/_next/static/chunks/'+R1245);
if(!h.includes('mindi-theme.css'))h=h.replace('</head>','<link rel="stylesheet" href="/KnowledgeLab/dust-preview/mindi-theme.css"/></head>');
h=h.replace('<html>','<html lang="ru" data-preview-baked="ru">');
// __NEXT_DATA__ news (press block)
h=h.replace(/(<script id="__NEXT_DATA__" type="application\/json">)([\s\S]*?)(<\/script>)/,(m,a,j,b)=>{const data=JSON.parse(j);
  for(const n of data.props.pageProps.news||[]){for(const k of ['source','title','date'])if(plain.has(n[k])){unused.delete(n[k]);n[k]=plain.get(n[k])}n.href='#'}
  const ll=data.props.pageProps.logoLists||{};for(const k in ll)ll[k]=ll[k].map(()=>({name:'Логотип клиента',src:LOGO_PH,width:600,height:300,caseStudyUrl:null}));
  return a+JSON.stringify(data).replace(/</g,'\\u003c').replace(/>/g,'\\u003e').replace(/&/g,'\\u0026')+b});
fs.writeFileSync(path.join(root,'home/index.html'),fixHtml(h));
console.log(log.join('\n'));
console.log('\n--- HTML text not translated:\n'+[...htmlMiss].join('\n'));
console.log('\n--- dictionary keys never used:\n'+[...unused].join('\n'));
