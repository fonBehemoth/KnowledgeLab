// 2026-12-05 (owner): «Связаться с отделом продаж» is cut off at 100% zoom -> «Связаться с нами» on every page;
// partner's Safari keeps showing the old Dust tab icon -> icon links point to a new file name (mindi-icon-32.png).
// Usage (from output/github-web-demo): node dust-preview-tools/header-favicon-fix.js   (idempotent)
const fs=require('fs'),path=require('path');const root=path.resolve(__dirname,'../dust-preview');
const st=path.join(root,'static');if(!fs.existsSync(path.join(st,'mindi-icon-32.png')))fs.copyFileSync(path.join(st,'favicon.png'),path.join(st,'mindi-icon-32.png'));
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]);
let n=0;for(const f of walk(root).filter(f=>/(\/|\\)index\.html$|1477-home-ru\.js$/.test(f))){const s=fs.readFileSync(f,'utf8');
  const t=s.replace(/Связаться с отделом продаж/g,'Связаться с нами').replace(/static\/favicon\.png\?v=mindi2/g,'static/mindi-icon-32.png?v=mindi3').replace(/(AppIcon(?:_\d+)?\.png)\?v=mindi2/g,'$1?v=mindi3');
  if(t!==s){fs.writeFileSync(f,t);n++;}}
console.log('files changed:',n);
