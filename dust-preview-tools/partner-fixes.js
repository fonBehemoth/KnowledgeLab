// Partner's remarks of 2026-12-05 (Вацлав, passed on by the owner), applied to the baked pages.
// Idempotent; run after bake-home.js / bake-product.js: node dust-preview-tools/partner-fixes.js
// 1) No «Запросить демо» / «Попробовать бесплатно» / «Связаться с отделом продаж» / «Попробовать MINDI» buttons
//    in the page body where they repeat the header (home first screen, product first screen).
// 2) Home card 01 and «MINDI в действии»: types of systems, no product names (1С, SAP, Битрикс24 …).
// 3) Home «Командная работа»: the client testimonial placeholder removed.
// 4) Product «Многопользовательский ИИ для реальной работы между отделами»: our picture instead of the
//    replica's English one (make-program-pictures.js step 5).
const fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..','dust-preview');
const F=p=>path.join(root,p);
let changed=0;
function edit(file,fn){const p=F(file),s=fs.readFileSync(p,'utf8'),t=fn(s);if(t!==s){fs.writeFileSync(p,t);changed++;console.log('changed',file)}}
// remove the whole HTML element that starts at index i (balanced by tag name)
function dropEl(h,i){const tag=h.slice(i+1).match(/^\w+/)[0];const re=new RegExp('<'+tag+'[\\s>]|</'+tag+'>','g');re.lastIndex=i;let d=0,m;
  while((m=re.exec(h))){if(m[0][1]==='/'){d--;if(!d)return h.slice(0,i)+h.slice(m.index+m[0].length)}else d++}throw new Error('unbalanced '+tag)}
function dropAll(h,marker,parentLevels=0){let i;while((i=h.indexOf(marker))>=0){for(let k=0;k<parentLevels;k++)i=h.lastIndexOf('<div',i-1);h=dropEl(h,i)}return h}
function rep(s,a,b){return s.split(a).join(b)}

const CARD01_OLD='Подключите MINDI к учётным и рабочим системам компании: 1С, SAP, ERP, WMS, CRM, Битрикс24, amoCRM, МойСклад, почте, хранилищам документов и BI.';
const CARD01_NEW='Подключите MINDI к учётным и рабочим системам компании: ERP, MRP, MES, WMS, TMS, SCM, CRM, SRM, POS, HRM, СЭД, BI и другим, а также к почте и хранилищам документов.';
const FLOW_OLD='почте, CRM, ERP, WMS, 1С, бухгалтерии, BI и хранилищах документов';
const FLOW_NEW='почте, ERP, CRM, WMS, SCM, HRM, BI, системах документооборота и хранилищах документов';
const DEP_IMG='/KnowledgeLab/dust-preview/static/landing/product/mindi-departments.jpg';

edit('_next/static/chunks/942-home-ru.js',s=>{
  s=rep(s,',(0,a.jsx)(r.t,{delay:160,children:(0,a.jsxs)("div",{className:"flex flex-row flex-wrap justify-start gap-3",children:[(0,a.jsx)(v(),{href:"/home/contact",children:(0,a.jsx)(s.zx,{variant:"highlight",size:"md",label:"Запросить демо",onClick:(0,w.v8)(w.H4.HOME,"hero_book_demo")})}),(0,a.jsx)(s.zx,{variant:"ghost-secondary",size:"md",label:"Попробовать бесплатно →",onClick:(0,w.v8)(w.H4.HOME,"hero_start_free",e)})]})})','');
  const a=s.indexOf(',(0,a.jsx)(c.t,{as:"figure",delay:240');
  if(a>=0){const end='n.role})]})]})]})})';const b=s.indexOf(end,a);if(b<0)throw new Error('figure end');s=s.slice(0,a)+s.slice(b+end.length)}
  s=rep(s,CARD01_OLD,CARD01_NEW);s=rep(s,FLOW_OLD,FLOW_NEW);return s});
edit('home/index.html',h=>{
  h=dropAll(h,'<div class="home-reveal home-reveal-up"><div class="flex flex-row flex-wrap justify-start gap-3">');
  h=dropAll(h,'<figure class="home-reveal home-reveal-up  m-0 mt-4 w-full">');
  h=rep(h,CARD01_OLD,CARD01_NEW);h=rep(h,FLOW_OLD,FLOW_NEW);return h});
edit('_next/static/chunks/pages/home/product-ru.js',s=>{
  s=s.replace(/,\(0,r\.jsx\)\(i\.t,\{delay:160,children:\(0,r\.jsxs\)\("div",\{className:"mt-4 flex flex-row justify-center gap-4",children:\[.*?label:"Попробовать MINDI",icon:x\.Z\}\)\}\)\]\}\)\}\)/,'');
  s=rep(s,'features:p.I,accordionTitle:"Многопользовательский ИИ для реальной работы между отделами"}','features:p.I,imageSrc:"'+DEP_IMG+'",accordionTitle:"Многопользовательский ИИ для реальной работы между отделами"}');
  return s});
edit('home/product/index.html',h=>{
  h=dropAll(h,'<div class="mt-4 flex flex-row justify-center gap-4">',0);
  h=rep(h,'/KnowledgeLab/dust-preview/static/landing/product/models.svg',DEP_IMG);return h});
// 5) owner 2026-12-05: «MINDI в действии» shows what each system abbreviation means on hover: the picture is
//    embedded as <iframe> (an SVG in <img> gets no mouse events; <object> is blocked by the page's CSP object-src 'none').
const SYS_SVG='/KnowledgeLab/dust-preview/static/landing/home/mindi-systems.svg',SYS_ALT='Учётные и аналитические системы компании, подключённые к MINDI';
const SYS_OBJ_CLASS='m-auto block h-auto w-full max-w-[420px]';
edit('_next/static/chunks/942-home-ru.js',s=>rep(s,'(0,a.jsx)(I(),{src:"'+SYS_SVG+'",alt:"'+SYS_ALT+'",width:880,height:840,className:"m-auto h-auto w-full max-w-[420px] object-contain",priority:!1})',
  '(0,a.jsx)("iframe",{src:"'+SYS_SVG+'",title:"'+SYS_ALT+'",loading:"lazy",scrolling:"no",className:"'+SYS_OBJ_CLASS+'",style:{aspectRatio:"880 / 840",border:0,background:"transparent"}})'));
edit('home/index.html',h=>h.replace(/<img alt="Учётные и аналитические системы компании, подключённые к MINDI"[^>]*>/,
  '<iframe src="'+SYS_SVG+'" title="'+SYS_ALT+'" loading="lazy" scrolling="no" class="'+SYS_OBJ_CLASS+'" style="aspect-ratio:880 / 840;border:0;background:transparent"></iframe>'));
// 6) owner 2026-12-05: the testimonial placeholder carousel shows three usage scenarios with AI-generated
//    portraits of non-existent people (JPEG wrapped in SVG: next/image sends a JPEG to its optimiser, absent on static hosting). Not presented as client quotes: role instead of a name, third person.
const P='/KnowledgeLab/dust-preview/static/landing/people/';
const SCEN=[
  ['Разбор расходов по магазинам за минуту, со ссылками на документы.','Финансовый директор','Розничная сеть','scenario-1.svg',''],
  ['Остатки, сроки поставщиков и претензии в одном ответе перед заказом.','Менеджер по закупкам','Дистрибуция','scenario-2.svg',',bg:"bg-violet-50"'],
  ['Продажи, отпуска и задачи по новой точке в сводке к утренней планёрке.','Директор сети магазинов','Розничная сеть','scenario-3.svg','']
];
const OLD_ET='let et=[{quote:"Здесь будет отзыв клиента.",authorName:"Имя Фамилия",authorRole:"Должность, компания",imageSrc:"/KnowledgeLab/dust-preview/static/landing/people/client-placeholder.svg",imageAlt:"Место для фото клиента"},{quote:"Здесь будет отзыв клиента.",authorName:"Имя Фамилия",authorRole:"Должность, компания",imageSrc:"/KnowledgeLab/dust-preview/static/landing/people/client-placeholder.svg",imageAlt:"Место для фото клиента",bg:"bg-violet-50"}];';
const NEW_ET='let et=['+SCEN.map(([q,n,r,img,bg])=>'{quote:'+JSON.stringify(q)+',authorName:'+JSON.stringify(n)+',authorRole:'+JSON.stringify(r)+',imageSrc:"'+P+img+'",imageAlt:'+JSON.stringify(n)+bg+'}').join(',')+'];';
edit('_next/static/chunks/942-home-ru.js',s=>rep(s,OLD_ET,NEW_ET));
edit('home/index.html',h=>{let k=0;h=h.replace(/Здесь будет отзыв клиента\./g,()=>{const q=SCEN[Math.min(k++,2)%3][0];return q});
  k=0;h=h.replace(/Имя Фамилия/g,()=>SCEN[Math.min(k++,2)%3][1]);k=0;h=h.replace(/Должность, компания/g,()=>SCEN[Math.min(k++,2)%3][2]);
  h=h.replace(/(<img alt=")Место для фото клиента("[^>]*src="\/KnowledgeLab\/dust-preview\/static\/landing\/people\/)client-placeholder\.svg"/,'$1'+SCEN[0][1]+'$2scenario-1.svg"');
  return h});
// 7) owner 2026-12-05: department tabs had no pictures (Dust's .jpg were never copied); program screenshots
// as SVG wrappers made by make-program-pictures.js step 6.
edit('_next/static/chunks/942-home-ru.js',s=>s.replace(/(static\/landing\/functions\/(?:customersupport|sales|marketing|data))\.jpg/g,'$1.svg'));
console.log('files changed:',changed);
// 8) owner 2026-12-05 (partner's «больше всплывающих тезисов»): more rotating words in the Продукт hero,
// company departments instead of Dust's RevOps/GTM.
const WORDS='["руководителя","финансов","продаж","закупок","склада","логистики","бухгалтерии","персонала","поддержки","маркетинга"]';
edit('_next/static/chunks/pages/home/product-ru.js',s=>s.replace(/let g=\[[^\]]*\],v=g\.reduce/,'let g='+WORDS+',v=g.reduce'));
edit('home/product/index.html',h=>h.replace(/(>)RevOps(<)/g,'$1руководителя$2'));
// 9) owner 2026-12-05: scenario photos had faces cut off (Dust aligned the photo to the bottom) -> align near the top.
edit('_next/static/chunks/942-home-ru.js',s=>s.replace(/className:"object-cover object-bottom",sizes:"\(min-width: 1024px\) 429px, 100vw"/g,'className:"object-cover",style:{objectPosition:"50% 15%"},sizes:"(min-width: 1024px) 429px, 100vw"'));
edit('home/index.html',h=>h.replace(/(<img[^>]*?)class="object-cover object-bottom"([^>]*?style="[^"]*?)"/g,'$1class="object-cover"$2;object-position:50% 15%"'));
// 10) owner 2026-12-05: «Разработка» tab picture was broken (next/image sends .jpg to the missing /_next/image)
// -> SVG wrapper; cookie banner no longer names the analytics vendor.
{const j=F('media/engineering-mindi.jpg'),sv=F('media/engineering-mindi.svg');if(fs.existsSync(j)&&!fs.existsSync(sv))
  fs.writeFileSync(sv,`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1120 1120" width="1120" height="1120"><image href="data:image/jpeg;base64,${fs.readFileSync(j).toString('base64')}" width="1120" height="1120"/></svg>`);}
for(const f of ['_next/static/chunks/942-home-ru.js','home/index.html'])edit(f,s=>s.replace(/media\/engineering-mindi\.jpg/g,'media/engineering-mindi.svg'));
edit('_next/static/chunks/1477-home-ru.js',s=>s.replace(/запись сеансов PostHog/g,'запись сеансов').replace(/ до отправки в PostHog/g,' до отправки'));
