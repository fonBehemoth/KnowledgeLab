(()=>{if(!document.querySelector('link[href$="mindi-theme.css"]')){const l=document.createElement('link');l.rel='stylesheet';l.href='/KnowledgeLab/dust-preview/mindi-theme.css';document.head.append(l)}})();
(async()=>{
 const base='/KnowledgeLab/dust-preview/',url=new URL(location.href);
 const lang=url.searchParams.get('lang')||localStorage.getItem('dust-preview-lang')||'en';
 const valid=['ru','uk','en'].includes(lang)?lang:'en';localStorage.setItem('dust-preview-lang',valid);
 if(document.getElementById('__NEXT_DATA__')){
  const started=Date.now();while(!window.next?.router?.isReady&&Date.now()-started<3500)await new Promise(r=>setTimeout(r,40));
 }
 const box=document.createElement('aside');box.dataset.previewTools='';box.style.cssText='position:fixed;right:12px;bottom:12px;z-index:2147483647;background:white;color:#20252a;padding:6px 10px;border:1px solid #ccc;border-radius:10px;font:13px/1.4 system-ui';
 box.append('Dust · Preview ');const picker=document.createElement('select');picker.setAttribute('aria-label','Language');for(const [key,label] of [['en','English'],['ru','Русский'],['uk','Українська']])picker.add(new Option(label,key,false,key===valid));box.append(picker);document.body.append(box);picker.onchange=()=>{url.searchParams.set('lang',picker.value);location.assign(url)};
 document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||a.hash&&a.pathname===location.pathname)return;
 const u=new URL(a.href);if(u.origin===location.origin&&!u.pathname.startsWith(base)){u.pathname=base+u.pathname.slice(1);a.href=u.href}
 if(u.pathname.startsWith(base)){e.stopImmediatePropagation();if(a.target!=='_blank'&&!e.ctrlKey&&!e.metaKey){e.preventDefault();location.assign(a.href)}}},true);
 if(valid==='en')return;
 document.documentElement.lang=valid;
 const dict=new Map(Object.entries(await (await fetch(base+valid+'.json')).json()));const allowed=new Set(await (await fetch(base+'public-strings.json')).json());const seen=new Set(),queue=[];let work=false,timer;
 function scan(){clearTimeout(timer);const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);for(let n;n=w.nextNode();){if(!n.parentElement||n.parentElement.closest('[data-preview-tools],script,style,textarea,pre,code,svg,[contenteditable]'))continue;
 const s=n.data.trim().replace(/\s+/g,' ');if(!s)continue;const t=dict.get(s);if(t&&t!==s)n.data=n.data.replace(n.data.trim(),()=>t);else if(!seen.has(s)&&allowed.has(s)&&!dict.has(s)){seen.add(s);queue.push(s)}}if(!work&&queue.length)translate()}
 async function translate(){work=true;while(queue.length){const items=[];let len=0;while(queue.length&&items.length<24&&(len+queue[0].length<1000||!items.length)){const s=queue.shift();items.push(s);len+=s.length}
 try{const q=new URLSearchParams({client:'gtx',sl:'en',tl:valid,dt:'t',q:items.map(s=>s.replace(/\bDust\b/g,'DUSTBRAND')).join('\n')});const r=await fetch('https://translate.googleapis.com/translate_a/single?'+q,{credentials:'omit'});const data=await r.json(),lines=data[0].map(row=>row[0]).join('').trim().split(/\s*\n\s*/);if(lines.length===items.length)items.forEach((s,i)=>dict.set(s,lines[i].replace(/DUSTBRAND/gi,'Dust')));else if(items.length>1){for(const s of items){const single=new URLSearchParams(q);single.set('q',s.replace(/\bDust\b/g,'DUSTBRAND'));const v=await(await fetch('https://translate.googleapis.com/translate_a/single?'+single,{credentials:'omit'})).json();dict.set(s,v[0].map(x=>x[0]).join('').replace(/DUSTBRAND/gi,'Dust'))}}scan()}catch{break}}work=false}
 new MutationObserver(()=>{clearTimeout(timer);timer=setTimeout(scan,120)}).observe(document.body,{subtree:true,childList:true,characterData:true});scan();
})();
