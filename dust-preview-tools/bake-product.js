// Bakes Russian text and MINDI branding into the replica page home/product (2026-12-03).
// Usage (from output/github-web-demo): node dust-preview-tools/bake-product.js
// Source: dust-preview-tools/orig/product.html (the original English page) and the original
// page chunk. Writes dust-preview/home/product/index.html and a product-only Russian copy of
// the page chunk. Header/footer use the Russian shared chunks made by bake-home.js
// (1477-home-ru.js, 1245-home-ru.js): run bake-home.js first.
// Dictionary: product.ru.json on top of home.ru.json (nav, footer, cookie banner).
const fs=require('fs'),path=require('path');const {fixHtml}=require('./site-fixes.js');const {lits}=require('./tok.js');
const root=path.resolve(__dirname,'..','dust-preview');const CH=path.join(root,'_next/static/chunks');
const load=f=>{const d=JSON.parse(fs.readFileSync(path.join(__dirname,f),'utf8'));delete d._note;return d};
const dictRaw={...load('home.ru.json'),...load('product.ru.json')};
const plain=new Map(),ctx=new Map();
for(const [k,v] of Object.entries(dictRaw)){const i=k.lastIndexOf('|');if(i>0&&/^[a-z]+$/.test(k.slice(i+1)))ctx.set(k,v);else plain.set(k,v)}
const productKeys=new Set(Object.keys(load('product.ru.json')));
const LOGO='/KnowledgeLab/dust-preview/static/mindi-logo.png';
const OG='https://fonbehemoth.github.io/KnowledgeLab/dust-preview/static/mindi-logo.png';
const SKIP=/(variant|id|ref|type|key|startRoom|as|className|accent|shape|colorClass|rel|strategy|side|href|src|case|===|==|!==|!=)\s*:?\s*$/;
const log=[],used=new Set();

// Rotating word in the hero: "Многопользовательский ИИ для …" needs the genitive case,
// so the word list is replaced as a whole here (the same English words elsewhere stay nominative).
const WORDS_EN=['RevOps','Support','GTM Ops','Marketing'];
const WORDS_RU=['RevOps','поддержки','GTM-операций','маркетинга'];
const longest=a=>a.reduce((e,t)=>t.length>e.length?t:e);

const PAGE='pages/home/product-9305c20d8df3eed0.js',PAGE_RU='pages/home/product-ru.js';
{
  let src=fs.readFileSync(path.join(CH,PAGE),'utf8');
  const raw=[
    ['let g='+JSON.stringify(WORDS_EN)+',','let g='+JSON.stringify(WORDS_RU)+','],
    // product overview video of Dust (external player): section removed
    ['(0,r.jsx)(k,{}),',''],
    // models block: vendor list video -> picture of the local model
    ['videoSrc:"/KnowledgeLab/dust-preview/static/landing/home/features/best-model.mp4"','imageSrc:"/KnowledgeLab/dust-preview/static/landing/product/local-model.svg"'],
    // owner 2026-12-04 (make-program-pictures.js): program screen and a presentation-style background in
    // «Объедините команды и системы…», analytics screen in «Управляйте использованием ИИ…», program videos
    // in the two capability cards («Подробнее» opens the gallery of program videos, mindi-gallery.js)
    ['/KnowledgeLab/dust-preview/static/landing/product/product-screen-chat.png','/KnowledgeLab/dust-preview/static/landing/product/product-screen-mindi.jpg'],
    ['/KnowledgeLab/dust-preview/static/landing/product/ai-system-panel-texture.png','/KnowledgeLab/dust-preview/static/landing/product/mindi-section-bg.jpg'],
    ['/KnowledgeLab/dust-preview/static/landing/product/govern-ai-usage.svg','/KnowledgeLab/dust-preview/static/landing/product/govern-mindi.jpg'],
    ['videoSrc:"/KnowledgeLab/dust-preview/static/landing/product/PODS_Website-asset%201.mp4"','imageSrc:"/KnowledgeLab/dust-preview/static/landing/product/mindi-gallery-mail.jpg"'],
    ['videoSrc:"/KnowledgeLab/dust-preview/static/landing/product/Self-improving%20Skills.mp4"','imageSrc:"/KnowledgeLab/dust-preview/static/landing/product/mindi-gallery-agents.jpg"'],
    // "Learn more" led to Dust documentation and the Dust blog
    ['ctaHref:"https://docs.dust.tt/docs/user-documentation/pods/overview"','ctaHref:"#"'],
    ['ctaHref:"https://dust.tt/blog/introducing-self-improving-skills-reusable-ai-capabilities"','ctaHref:"#"'],
    ['"https://dust.tt/static/og_image.png"',JSON.stringify(OG)]
  ];
  for(const [a,b] of raw){const n=src.split(a).length-1;if(n!==1)throw new Error('page chunk: expected 1 match, got '+n+': '+a);src=src.split(a).join(b);log.push('page | RAW [['+a.slice(0,70)+']]')}
  const L=lits(src).filter(l=>!l.partial&&l.value!=null);let out='',pos=0;
  for(const l of L){const before=src.slice(Math.max(0,l.start-40),l.start);
    if(!plain.has(l.value)||SKIP.test(before))continue;const ru=plain.get(l.value);used.add(l.value);if(ru===l.value)continue;
    out+=src.slice(pos,l.start)+JSON.stringify(ru);pos=l.end;log.push('page | '+before.slice(-24).replace(/\n/g,' ')+' [['+l.value.slice(0,50)+']]')}
  src=out+src.slice(pos);
  fs.writeFileSync(path.join(CH,PAGE_RU),src);
}

// ---------- HTML ----------
let h=fs.readFileSync(path.join(__dirname,'orig/product.html'),'utf8');
function must(re,rep,label){const n=(h.match(re)||[]).length;if(!n)throw new Error('html: not found '+label);h=h.replace(re,rep);log.push('html | '+label+' x'+n)}
// hero: invisible sizer holds the longest rotating word
must('<span class="invisible" aria-hidden="true">'+longest(WORDS_EN)+'<!-- -->|</span>','<span class="invisible" aria-hidden="true">'+longest(WORDS_RU)+'<!-- -->|</span>','hero word sizer');
// product overview video (empty frame filled by the external player): section removed
must(/<section class="w-full bg-background py-14 lg:py-24"><div class="mx-auto w-full max-w-\[1180px\] px-6"><div class="home-reveal home-reveal-up"><div class="relative w-full rounded-2xl pt-\[56\.25%\]"><\/div><\/div><\/div><\/section>/g,'','overview video section');
must(/<video src="\/KnowledgeLab\/dust-preview\/static\/landing\/home\/features\/best-model\.mp4"[^>]*>[\s\S]*?<\/video>/g,'<img src="/KnowledgeLab/dust-preview/static/landing/product/local-model.svg" alt="Security" class="absolute inset-0 h-full w-full object-cover"/>','vendor video -> local model picture');
must(/\/static\/landing\/product\/product-screen-chat\.png/g,'/static/landing/product/product-screen-mindi.jpg','chat screenshot');
must(/\/static\/landing\/product\/ai-system-panel-texture\.png/g,'/static/landing/product/mindi-section-bg.jpg','section background');
must(/\/static\/landing\/product\/govern-ai-usage\.svg/g,'/static/landing/product/govern-mindi.jpg','governance picture');
// card videos of the replica -> program pictures (markup as React renders imageSrc; alt translated below)
must(/<video src="\/KnowledgeLab\/dust-preview\/static\/landing\/product\/PODS_Website-asset%201\.mp4"[^>]*>[\s\S]*?<\/video>/g,'<img src="/KnowledgeLab/dust-preview/static/landing/product/mindi-gallery-mail.jpg" alt="Pods" class="absolute inset-0 h-full w-full object-cover"/>','card 1 picture');
must(/<video src="\/KnowledgeLab\/dust-preview\/static\/landing\/product\/Self-improving%20Skills\.mp4"[^>]*>[\s\S]*?<\/video>/g,'<img src="/KnowledgeLab/dust-preview/static/landing/product/mindi-gallery-agents.jpg" alt="Self-improving skills" class="absolute inset-0 h-full w-full object-cover"/>','card 2 picture');
must(/href="https:\/\/docs\.dust\.tt\/docs\/user-documentation\/pods\/overview"/g,'href="#"','pods link');
must(/href="\/KnowledgeLab\/dust-preview\/blog\/introducing-self-improving-skills-reusable-ai-capabilities\/"/g,'href="#"','skills link');
must(/https:\/\/dust\.tt\/static\/og_image\.png/g,OG,'og:image');
must(/<li><a role="menuitem"[^>]*href="[^"]*\/chrome-extension\/">Chrome Extension<\/a><\/li>/g,'','chrome menu item');
must(/<a href="[^"]*\/chrome-extension\/">(?:<span[^>]*>)+Chrome Extension(?:<\/span>)+<\/a>/g,'','chrome footer link');

const dec=s=>s.replace(/&#x27;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&');
const encT=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const encA=s=>encT(s).replace(/"/g,'&quot;');
const miss=new Set();
const parts=h.split(/(<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>)/);
for(let p=0;p<parts.length;p+=2){
  parts[p]=parts[p].replace(/>([^<]+)</g,(m,t)=>{const d=dec(t),tr=d.trim();if(!tr)return m;
    let ru=plain.get(tr);if(ru===undefined)ru=plain.get(tr.replace(/\s+/g,' '));
    if(tr==='Legal')ru=undefined;
    if(ru===undefined){if(/[A-Za-z]{3}/.test(tr))miss.add(tr);return m}
    used.add(tr);return '>'+encT(d.replace(tr,()=>ru))+'<'});
  parts[p]=parts[p].replace(/ (alt|aria-label|title|placeholder|content)="([^"]*)"/g,(m,a,v)=>{const d=dec(v);const ru=plain.get(d);if(ru===undefined){if(a!=='content'&&/[A-Za-z]{3}/.test(d))miss.add('@'+a+': '+d);return m}used.add(d);return ' '+a+'="'+encA(ru)+'"'});
}
h=parts.join('');
// <title> is a text node in head: translated above. "Legal": nav item vs footer heading
h=h.replace(/(href="[^"]*solutions\/legal[^"]*"[^>]*>(?:<[^>]+>)*)Legal</g,'$1'+ctx.get('Legal|nav')+'<');
h=h.replace(/>Legal</g,'>'+ctx.get('Legal|footer')+'<');
h=h.replace(/<svg xmlns="http:\/\/www.w3.org\/2000\/svg" width="1em" height="1em" fill="none" viewBox="0 0 96 24" class="([^"]*)">[\s\S]*?<\/svg>/g,(m,cls)=>'<img src="'+LOGO+'" alt="MINDI" class="'+cls+' mindi-logo"/>');
for(const [a,b] of [['1477-876c99518da833d2.js','1477-home-ru.js'],['1245-488ebae8f3628f46.js','1245-home-ru.js'],['pages/home/product-9305c20d8df3eed0.js',PAGE_RU]]){
  if(!fs.existsSync(path.join(CH,b)))throw new Error('missing '+b+' (run bake-home.js first)');
  const n=h.split('/_next/static/chunks/'+a).length-1;if(n!==1)throw new Error('script tag for '+a+': '+n);h=h.split('/_next/static/chunks/'+a).join('/_next/static/chunks/'+b)}
if(!h.includes('mindi-theme.css'))h=h.replace('</head>','<link rel="stylesheet" href="/KnowledgeLab/dust-preview/mindi-theme.css"/></head>');
// gallery of program videos opened by «Подробнее» in the capability cards (owner 2026-12-04)
if(!h.includes('mindi-gallery.js'))h=h.replace('</body>','<script src="/KnowledgeLab/dust-preview/mindi-gallery.js" defer=""></script></body>');
if(!h.includes('<html>'))throw new Error('html tag');h=h.replace('<html>','<html lang="ru" data-preview-baked="ru">');
fs.writeFileSync(path.join(root,'home/product/index.html'),fixHtml(h));
console.log(log.join('\n'));
console.log('\n--- HTML text not translated:\n'+[...miss].join('\n'));
console.log('\n--- product.ru.json keys never used:\n'+[...productKeys].filter(k=>!used.has(k)).join('\n'));
