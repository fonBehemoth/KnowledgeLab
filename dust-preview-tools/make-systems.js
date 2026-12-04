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
// [name, glyph, colour, x, y, width]: two side columns of five, two tiles above and two below MINDI
// (the picture is shown about 420px wide, so labels are large)
const L=12,C=325,R=598,WS=270,WC=230,TH=84,rows=[20,185,350,515,680];
const SYS=[
  ['Почта','mail',BLUE,C,20,WC],['CRM','crm',ORANGE,C,120,WC],
  ['ERP','erp',CYAN,L,rows[0],WS],['SAP','erp',BLUE,L,rows[1],WS],['Microsoft Dynamics','erp',CYAN,L,rows[2],WS],
  ['Бухгалтерия','ledger',ORANGE,L,rows[3],WS],['Power BI','bi',GOLD,L,rows[4],WS],
  ['WMS','wms',GOLD,R,rows[0],WS],['МойСклад','store',CYAN,R,rows[1],WS],['Битрикс24','crm',BLUE,R,rows[2],WS],
  ['amoCRM','crm',GOLD,R,rows[3],WS],['Tableau','bi',BLUE,R,rows[4],WS],
  ['1С','ledger',ORANGE,C,636,WC],['Документы','docs',CYAN,C,736,WC]
];
const W=880,H=840,cx=440,cy=420;
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
const o=[];
o.push(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="'DIN Pro','Segoe UI',Arial,sans-serif">`);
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
SYS.forEach(([name,g,c,x,y,TW])=>{
  o.push(`<g transform="translate(${x} ${y})" filter="url(#sh)"><rect width="${TW}" height="${TH}" rx="18" fill="#fff" stroke="${LINE}" stroke-width="1.2"/>`+
    `<rect x="14" y="16" width="52" height="52" rx="14" fill="${c}" fill-opacity=".14"/>`+
    `<g transform="translate(22 24) scale(1.5)" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${G[g]}</g>`+
    `<text x="80" y="${TH/2+8}" font-size="${name.length>12?19:24}" font-weight="600" fill="${INK}">${esc(name)}</text></g>`);
});
// caption under MINDI (owner 2026-12-04: the connections are set up for each customer)
const CAP='Подключаем под заказчика',cw=262,cyc=568;
o.push(`<g filter="url(#sh)"><rect x="${cx-cw/2}" y="${cyc}" width="${cw}" height="40" rx="20" fill="#fff" stroke="${BLUE}" stroke-opacity=".5" stroke-width="1.2"/></g>`);
o.push(`<text x="${cx}" y="${cyc+26}" text-anchor="middle" font-size="18" font-weight="600" fill="${BLUE}">${CAP}</text>`);
o.push('</svg>');
const out=path.join(root,'dust-preview/static/landing/home/mindi-systems.svg');
fs.writeFileSync(out,o.join('\n')+'\n');console.log('written',out,fs.statSync(out).size,'bytes');
