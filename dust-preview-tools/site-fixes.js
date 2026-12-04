// Site-wide fixes for the dust-preview replica (2026-12-03, owner's decision).
// 1) Links to the Dust documentation and the Dust blog in the nav "Resources" menu and the footer:
// the blog points to the replica's own /blog page, the documentation links (no own page) to "#".
// 2) Every page links mindi-palette.css (MINDI presentation colours).
// Usage: node dust-preview-tools/site-fixes.js  (from output/github-web-demo; idempotent)
// bake-home.js and bake-product.js call fixHtml/fixChunk on the pages they write.
const fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..','dust-preview');

// page chunk with the nav/footer link lists (original and the Russian copy made by bake-home.js)
const CHUNK_RAW=[
  ['href:"https://docs.dust.tt/docs/intro",isExternal:!0','href:"#"'],
  ['href:"https://docs.dust.tt/docs/use-cases",isExternal:!0','href:"#"'],
  ['href:"https://dust.tt/blog",isExternal:!0','href:"/blog"'],
  ['href:"https://docs.dust.tt",isExternal:!0','href:"#"'],
  // owner 2026-12-04 («ссылка в Центр доверия идёт на Даст»): footer Trust Center -> own security page;
  // header "Sign in" led to the Dust login -> no target yet
  ['href:"https://trust.dust.com",isExternal:!0','href:"/home/security",isExternal:!1'],
  ['href:(0,P.rI)("/api/workos/login?returnTo=".concat(encodeURIComponent(a)))','href:"#"']
];
function fixChunk(src){for(const [a,b] of CHUNK_RAW)src=src.split(a).join(b);return src}

// server-rendered HTML: the same links as React renders them after the change
// (internal links have no target attribute; "#" is not prefixed with the base path)
function fixHtml(h){
  h=h.replace(/<a target="_blank" (role="menuitem" class="[^"]*") href="https:\/\/docs\.dust\.tt\/docs\/(?:intro|use-cases)">/g,'<a $1 href="#">');
  h=h.replace(/<a target="_blank" (role="menuitem" class="[^"]*") href="\/KnowledgeLab\/dust-preview\/blog\/">/g,'<a $1 href="/KnowledgeLab/dust-preview/blog/">');
  h=h.replace(/<a target="_blank" href="https:\/\/docs\.dust\.tt">/g,'<a href="#">');
  h=h.replace(/<a target="_blank" href="https:\/\/trust\.dust\.com">/g,'<a href="/KnowledgeLab/dust-preview/home/security/">');
  h=h.replace(/( aria-label="Войти"| aria-label="Sign in")? href="https:\/\/dust\.tt\/api\/workos\/login\?returnTo=%2Fapi%2Flogin"/g,'$1 href="#"');
  // Dust's Datadog monitoring loader (loads a third-party script; its config lists dust.tt addresses)
  h=h.replace(/<script id="datadog-rum"[\s\S]*?<\/script>/,'');
  // MINDI presentation colours (dust-preview/mindi-palette.css, made by make-palette.js), after the site CSS
  if(!h.includes('mindi-palette.css')&&h.includes('</head>'))h=h.replace('</head>','<link rel="stylesheet" href="/KnowledgeLab/dust-preview/mindi-palette.css"/></head>');
  return h;
}
module.exports={fixChunk,fixHtml};

if(require.main===module){
  const CH=path.join(root,'_next/static/chunks');let n=0;
  for(const f of fs.readdirSync(CH).filter(f=>/^1477-.*\.js$/.test(f))){
    const p=path.join(CH,f),s=fs.readFileSync(p,'utf8'),t=fixChunk(s);if(t!==s){fs.writeFileSync(p,t);console.log('chunk',f)}}
  const walk=d=>{for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);
    if(e.isDirectory()){if(e.name!=='_next'&&e.name!=='static')walk(p)}
    else if(e.name.endsWith('.html')){const s=fs.readFileSync(p,'utf8'),t=fixHtml(s);if(t!==s){fs.writeFileSync(p,t);n++}}}};
  walk(root);console.log('html files changed:',n);
}
