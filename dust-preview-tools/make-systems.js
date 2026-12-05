// Home, «MINDI в действии» (owner, 2026-12-04): picture with the company's accounting and analytics
// systems around MINDI instead of the Zendesk flow. Category glyphs are drawn shapes (no brand logos,
// no text symbols as icons); system names are text labels. Writes
// dust-preview/static/landing/home/mindi-systems.svg (880x840, the size of the picture it replaces).
// Usage (from output/github-web-demo): node dust-preview-tools/make-systems.js   (needs magick)
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const root=path.resolve(__dirname,'..');
const BLUE='#0F89F6',ORANGE='#F58A24',GOLD='#D99A41',CYAN='#4AC7DB',INK='#364854',MUTED='#687985',LINE='#D6E1E8';
// MINDI symbol, embedded (an SVG shown through <img> cannot load other files)
const sym=execFileSync('magick',[path.join(root,'mindi/assets/mindi-symbol.png'),'-trim','+repage','-resize','220x','png:-']);
const symUri='data:image/png;base64,'+sym.toString('base64');
const [sw,sh]=execFileSync('magick',['png:-','-format','%w %h','info:'],{input:sym}).toString().split(' ').map(Number);
// category glyphs, 24x24, stroke drawings
const G={
  mail:'<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M4 7.5l8 6 8-6"/>',
  crm:'<circle cx="9" cy="8.5" r="3.2"/><path d="M3 19c.6-3.6 3-5.4 6-5.4s5.4 1.8 6 5.4"/><circle cx="17" cy="9.5" r="2.4"/><path d="M16.5 14.2c2.4.2 4 1.7 4.5 4.8"/>',
  erp:'<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>',
  wms:'<path d="M3 20V9l9-5 9 5v11"/><rect x="7" y="13" width="4.5" height="4" rx=".6"/><rect x="12.5" y="13" width="4.5" height="4" rx=".6"/><rect x="9.8" y="8.8" width="4.5" height="4" rx=".6"/>',
  ledger:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8.5 8h7M8.5 12h7M8.5 16h4"/>',
  bi:'<path d="M4 20h16"/><rect x="6" y="11" width="3" height="7" rx=".8"/><rect x="10.5" y="6" width="3" height="12" rx=".8"/><rect x="15" y="9" width="3" height="9" rx=".8"/>',
  docs:'<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>',
  store:'<path d="M4 9l1.5-5h13L20 9"/><path d="M4 9h16v2.5a2.7 2.7 0 0 1-5.3 0 2.7 2.7 0 0 1-5.4 0 2.7 2.7 0 0 1-5.3 0z"/><path d="M5.5 13v7h13v-7"/>'
};
// [name, glyph, colour, x, y, width]. 2026-12-05 (partner Вацлав via owner): types of systems by their
// abbreviations, no product names («конкретные не нужно указывать, типо 1С»). Mail stays (not a product).
// Two columns on each side of MINDI (5 rows each), one tile above and one below.
const TH=72,TW=150,COLS=[8,166,564,722],rows=[24,190,356,522,688];
const T=[
  ['ERP','erp',BLUE],['MRP','erp',CYAN],['MRP II','erp',BLUE],['MES','erp',CYAN],['APS','bi',GOLD],
  ['EAM','docs',ORANGE],['PLM','erp',BLUE],['WMS','wms',GOLD],['TMS','wms',CYAN],['YMS','wms',BLUE],
  ['SCM','wms',ORANGE],['OMS','store',CYAN],['CRM','crm',ORANGE],['SRM','crm',BLUE],['PIM','store',GOLD],
  ['POS','store',CYAN],['HRM','crm',GOLD],['ECM/СЭД','docs',CYAN],['BPM','ledger',ORANGE],['BI','bi',BLUE]
];
const SYS=T.map(([n,g,c],i)=>[n,g,c,COLS[Math.floor(i/5)],rows[i%5],TW]);
SYS.push(['Почта','mail',BLUE,365,20,TW],['MDM','ledger',GOLD,365,742,TW]);
// owner 2026-12-05: on hover a tile shows what the abbreviation means. Works where the SVG is embedded as
// <object> (the home block); in an <img> only the picture is shown.
const TIPS={
  'ERP':['Enterprise Resource Planning','Планирование ресурсов предприятия'],
  'MRP':['Material Requirements Planning','Планирование потребности в материалах'],
  'MRP II':['Manufacturing Resource Planning','Планирование производственных ресурсов'],
  'MES':['Manufacturing Execution System','Управление производственными процессами'],
  'APS':['Advanced Planning and Scheduling','Планирование и составление графиков'],
  'EAM':['Enterprise Asset Management','Управление основными фондами'],
  'PLM':['Product Lifecycle Management','Управление жизненным циклом продукции'],
  'WMS':['Warehouse Management System','Управление складом'],
  'TMS':['Transportation Management System','Управление перевозками'],
  'YMS':['Yard Management System','Управление складским двором'],
  'SCM':['Supply Chain Management','Управление цепочками поставок'],
  'OMS':['Order Management System','Управление заказами'],
  'CRM':['Customer Relationship Management','Управление отношениями с клиентами'],
  'SRM':['Supplier Relationship Management','Управление отношениями с поставщиками'],
  'PIM':['Product Information Management','Управление информацией о товарах'],
  'POS':['Point of Sale','Кассовые системы и точки продаж'],
  'HRM':['Human Resource Management System','Управление персоналом (HRM / HRMS)'],
  'ECM/СЭД':['Enterprise Content Management','Электронный документооборот'],
  'BPM':['Business Process Management','Управление бизнес-процессами'],
  'BI':['Business Intelligence','Бизнес-аналитика и отчёты'],
  'MDM':['Master Data Management','Управление нормативно-справочными данными'],
  'Почта':['','Корпоративная почта']
};
const W=880,H=840,cx=440,cy=420;
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
const o=[];
o.push(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${W} ${H}" width="100%" height="100%" font-family="'DIN Pro','Segoe UI',Arial,sans-serif">`);
o.push(`<defs><filter id="sh" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="3" stdDeviation="5" flood-color="${INK}" flood-opacity=".12"/></filter></defs>`);
// connections with data moving towards MINDI
SYS.forEach(([,,,x,y,TW],i)=>{const tx=x+TW/2,ty=y+TH/2;
  const d=`M${tx},${ty} L${cx},${cy}`;
  o.push(`<path d="${d}" stroke="${BLUE}" stroke-opacity=".35" stroke-width="1.6" stroke-dasharray="4 6"/>`);
  o.push(`<circle r="4" fill="${i%3===1?ORANGE:BLUE}"><animateMotion dur="${2.6+(i%5)*0.35}s" begin="${-(i*0.45)}s" repeatCount="indefinite" path="${d}" keyPoints="0;1" keyTimes="0;1" calcMode="linear"/></circle>`);
});
// hub
o.push(`<circle cx="${cx}" cy="${cy}" r="118" fill="${BLUE}" fill-opacity=".07"><animate attributeName="r" values="114;128;114" dur="4s" repeatCount="indefinite"/></circle>`);
o.push(`<circle cx="${cx}" cy="${cy}" r="100" fill="#fff" stroke="${LINE}" stroke-width="1.5" filter="url(#sh)"/>`);
const iw=140,ih=Math.round(iw*sh/sw);
o.push(`<image href="${symUri}" x="${cx-iw/2}" y="${cy-ih/2-14}" width="${iw}" height="${ih}"/>`);
o.push(`<text x="${cx}" y="${cy+ih/2+18}" text-anchor="middle" font-size="24" font-weight="700" letter-spacing="3" fill="${INK}">MINDI</text>`);
// system tiles
SYS.forEach(([name,g,c,x,y,TW],i)=>{
  o.push(`<g id="t${i}" style="cursor:help" transform="translate(${x} ${y})" filter="url(#sh)"><title>${esc(name+' — '+(TIPS[name]||['',''])[1])}</title><rect width="${TW}" height="${TH}" rx="16" fill="#fff" stroke="${LINE}" stroke-width="1.2"/>`+
    `<rect x="10" y="14" width="44" height="44" rx="12" fill="${c}" fill-opacity=".14"/>`+
    `<g transform="translate(17 21) scale(1.25)" fill="none" stroke="${c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${G[g]}</g>`+
    `<text x="64" y="${TH/2+8}" font-size="${name.length>6?17:26}" font-weight="700" fill="${INK}">${esc(name)}</text></g>`);
});
// caption under MINDI (owner 2026-12-04: the connections are set up for each customer)
const CAP='Подключаем под заказчика',cw=262,cyc=568;
o.push(`<g filter="url(#sh)"><rect x="${cx-cw/2}" y="${cyc}" width="${cw}" height="40" rx="20" fill="#fff" stroke="${BLUE}" stroke-opacity=".5" stroke-width="1.2"/></g>`);
o.push(`<text x="${cx}" y="${cyc+26}" text-anchor="middle" font-size="18" font-weight="600" fill="${BLUE}">${CAP}</text>`);
// hover explanations, drawn last so no tile covers them
SYS.forEach(([name,,,x,y,TW],i)=>{const [en,ru]=TIPS[name]||['',''];if(!ru)return;
  const w=Math.round(Math.max(en.length*15,ru.length*15.6))+40,h=en?96:58;
  let bx=Math.max(6,Math.min(W-6-w,x+TW/2-w/2));const by=y>=H/2?y-h-8:y+TH+8;
  o.push(`<g opacity="0" pointer-events="none"><rect x="${bx}" y="${by}" width="${w}" height="${h}" rx="12" fill="${INK}"/>`+
    (en?`<text x="${bx+20}" y="${by+38}" font-size="26" font-weight="700" fill="#fff">${esc(en)}</text>`:'')+
    `<text x="${bx+20}" y="${by+(en?76:38)}" font-size="25" fill="#E2E7EB">${esc(ru)}</text>`+
    `<set attributeName="opacity" to="1" begin="t${i}.mouseover" end="t${i}.mouseout"/></g>`);
});
o.push('</svg>');
const out=path.join(root,'dust-preview/static/landing/home/mindi-systems.svg');
fs.writeFileSync(out,o.join('\n')+'\n');console.log('written',out,fs.statSync(out).size,'bytes');
