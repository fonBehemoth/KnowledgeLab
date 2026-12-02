(()=>{if(!document.querySelector('link[href$="mindi-theme.css"]')){const l=document.createElement('link');l.rel='stylesheet';l.href='/KnowledgeLab/dust-preview/mindi-theme.css';document.head.append(l)}})();
(async()=>{
 const base='/KnowledgeLab/dust-preview/',url=new URL(location.href);
 // Russian only: the lang URL parameter and localStorage are ignored.
 const valid='ru';
 if(document.getElementById('__NEXT_DATA__')){
  const started=Date.now();while(!window.next?.router?.isReady&&Date.now()-started<3500)await new Promise(r=>setTimeout(r,40));
 }
 document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||a.hash&&a.pathname===location.pathname)return;
 const u=new URL(a.href);if(u.origin===location.origin&&!u.pathname.startsWith(base)){u.pathname=base+u.pathname.slice(1);a.href=u.href}
 if(u.pathname.startsWith(base)){e.stopImmediatePropagation();if(a.target!=='_blank'&&!e.ctrlKey&&!e.metaKey){e.preventDefault();location.assign(a.href)}}},true);
 document.documentElement.lang=valid;
 // Pages with Russian text baked into their files (data-preview-baked) need no runtime translation.
 if(document.documentElement.hasAttribute('data-preview-baked'))return;
 const dict=new Map(Object.entries(await (await fetch(base+valid+'.json')).json()));const allowed=new Set(await (await fetch(base+'public-strings.json')).json());const seen=new Set(),queue=[];let work=false,timer;const orig=new Map();
 // Brand: replace the word Dust with MINDI in visible text after translation.
 // EXCEPTION pending the user's decision: customer quotes (blockquote, figure, the quote
 // carousel with .home-quote-slide) and the press block ("In the press" / "News and
 // announcements") are left as they are. Remove isExempt() once the user decides.
 const rb=v=>v.replace(/\bDust\b/g,'MINDI');
 const pressLabels=new Set(['In the press','В прессе','News and announcements','Новости и объявления']);
 function isExempt(el){if(!el)return false;if(el.closest('blockquote,figure'))return true;const sec=el.closest('section');if(!sec)return false;
  if(sec.querySelector('.home-quote-slide'))return true;
  for(const x of sec.querySelectorAll('span,h2'))if(pressLabels.has(x.textContent.trim()))return true;return false}
 function brandAttrs(){for(const el of document.querySelectorAll('[alt],[title],[aria-label]'))if(!isExempt(el))for(const a of ['alt','title','aria-label']){const v=el.getAttribute(a);if(v&&/\bDust\b/.test(v))el.setAttribute(a,rb(v))}
  brandTitle()}
 function brandTitle(){const t=dict.get(document.title.trim());if(t&&t!==document.title)document.title=t;if(/\bDust\b/.test(document.title))document.title=rb(document.title)}
 function scan(){clearTimeout(timer);const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);for(let n;n=w.nextNode();){if(!n.parentElement||n.parentElement.closest('[data-preview-tools],script,style,textarea,pre,code,svg,[contenteditable]')){
  // SVG text (e.g. "@Dust" labels) is not translated, but the brand is still replaced.
  if(n.parentElement&&n.parentElement.closest('svg')&&!n.parentElement.closest('script,style')&&/\bDust\b/.test(n.data)&&!isExempt(n.parentElement))n.data=rb(n.data);continue}
 let s=n.data.trim().replace(/\s+/g,' ');if(!s)continue;if(!dict.has(s)&&orig.has(s))s=orig.get(s);const t=dict.get(s);let translated=false;if(t&&t!==s){n.data=n.data.replace(n.data.trim(),()=>t);translated=true}else if(!seen.has(s)&&allowed.has(s)&&!dict.has(s)){seen.add(s);queue.push(s)}
 // Untranslated text (still waiting for translation or never translated) is branded too;
 // orig keeps the English source so the translation can still be applied later.
 if(/\bDust\b/.test(n.data)&&!isExempt(n.parentElement)){if(!translated)orig.set(rb(s),s);n.data=rb(n.data)}}brandAttrs();if(!work&&queue.length)translate()}
 async function translate(){work=true;while(queue.length){const items=[];let len=0;while(queue.length&&items.length<24&&(len+queue[0].length<1000||!items.length)){const s=queue.shift();items.push(s);len+=s.length}
 try{const q=new URLSearchParams({client:'gtx',sl:'en',tl:valid,dt:'t',q:items.map(s=>s.replace(/\bDust\b/g,'DUSTBRAND')).join('\n')});const r=await fetch('https://translate.googleapis.com/translate_a/single?'+q,{credentials:'omit'});const data=await r.json(),lines=data[0].map(row=>row[0]).join('').trim().split(/\s*\n\s*/);if(lines.length===items.length)items.forEach((s,i)=>dict.set(s,lines[i].replace(/DUSTBRAND/gi,'Dust')));else if(items.length>1){for(const s of items){const single=new URLSearchParams(q);single.set('q',s.replace(/\bDust\b/g,'DUSTBRAND'));const v=await(await fetch('https://translate.googleapis.com/translate_a/single?'+single,{credentials:'omit'})).json();dict.set(s,v[0].map(x=>x[0]).join('').replace(/DUSTBRAND/gi,'Dust'))}}scan()}catch{break}}work=false}
 new MutationObserver(()=>{clearTimeout(timer);timer=setTimeout(scan,120)}).observe(document.body,{subtree:true,childList:true,characterData:true});
 // The page framework may reset document.title later; keep it translated and branded.
 new MutationObserver(brandTitle).observe(document.head,{subtree:true,childList:true,characterData:true});scan();
})();
