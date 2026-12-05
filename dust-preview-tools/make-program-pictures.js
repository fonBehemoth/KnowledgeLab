// Pictures and videos of the MINDI program for the replica (owner, 2026-12-04: «пример … должен быть наш -
// взять из программы»). Sources are screenshots and short videos of the program already in the project
// (mindi/assets, mindi-preview/assets, mindi-review) and the presentation art (output/pdf/mindi-presentation-assets).
// Screens are cropped to the work area: the older screenshots carry an outdated subtitle under the logo.
// Usage (from output/github-web-demo): node dust-preview-tools/make-program-pictures.js   (needs magick)
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const root=path.resolve(__dirname,'..');const R=p=>path.join(root,p);
const tmp=fs.mkdtempSync(path.join(require('os').tmpdir(),'mindi-pics-'));const T=f=>path.join(tmp,f);
const mg=a=>execFileSync('magick',a,{maxBuffer:1<<28});
const rounded=(src,w,h,r,out)=>mg([src,'-resize',w+'x'+h+'!','(','+clone','-alpha','extract','-fill','black','-draw','color 0,0 reset','-fill','white','-draw',`roundrectangle 0,0 ${w-1},${h-1} ${r},${r}`,')','-alpha','off','-compose','CopyOpacity','-composite',out]);
const shadowed=(src,x,y)=>['(',src,'(','+clone','-background','#364854','-shadow','26x18+0+10',')','+swap','-background','none','-layers','merge','+repage',')','-geometry',`+${x}+${y}`,'-composite'];
const OUT_HOME=R('dust-preview/static/landing/home'),OUT_PROD=R('dust-preview/static/landing/product');

// 1) Home «Командная работа» (plain <img>, 4:5, object-cover): workspace chat with an agent chain in front
// 2026-12-05 (partner Вацлав via owner): the workspace answer shows good news (costs went down), not a cost
// increase. mindi/assets/chat-positive.png is chat.png with the answer, totals and table rows redrawn.
mg([R('mindi/assets/chat-positive.png'),'-crop','1300x941+372+0','+repage',T('chat-area.png')]);
rounded(T('chat-area.png'),1300,941,28,T('chat-r.png'));
rounded(R('../mindi-review/financial-chain-running.png'),447,778,24,T('agent-r.png'));
mg(['-size','1120x1400','gradient:#DFF1FB-#F5F7F8',...shadowed(T('chat-r.png'),130,110),...shadowed(T('agent-r.png'),40,560),'-quality','86',path.join(OUT_HOME,'team-mindi-program.jpg')]);

// 2) Product «Объедините команды и системы…»: background in the presentation style and a program screen
mg([R('../pdf/mindi-presentation-assets/art-03.png'),'-resize','1920x1080^','-gravity','center','-extent','1920x1080','-quality','85',path.join(OUT_PROD,'mindi-section-bg.jpg')]);
// shown at 2:1 from the top: widened with the screen background so the question box at the bottom stays visible
mg([T('chat-area.png'),'-background','#FDFDFD','-gravity','center','-extent','1882x941','-quality','90',path.join(OUT_PROD,'product-screen-mindi.jpg')]);

// 3) Product «Управляйте использованием ИИ и затратами» (square, object-cover): analytics screen and chart
mg([R('mindi/assets/analytics-light.png'),'-crop','1010x720+270+0','+repage',T('analytics-area.png')]);
rounded(T('analytics-area.png'),1010,720,26,T('analytics-r.png'));
rounded(R('../pdf/mindi-presentation-assets/interface-chart-bar.png'),560,247,20,T('chart-r.png'));
mg(['-size','1052x1052','gradient:#DFF1FB-#F5F7F8',...shadowed(T('analytics-r.png'),110,90),...shadowed(T('chart-r.png'),40,700),'-quality','86',path.join(OUT_PROD,'govern-mindi.jpg')]);

// 4) Product «Возможности для ИИ-операторов»: card pictures and gallery pictures (mindi-gallery.js).
// The gallery videos are the MINDI tours already published in mindi-preview/assets (not copied: 45 MB).
// The former mindi-preview/assets/feature-0..3.mp4 were byte-identical copies of the replica's original
// feature videos, not videos of MINDI; removed with them on 2026-12-04 (owner: «да, убрать»).
const G=[['gallery-workspace.jpg',T('chat-area.png')],['gallery-agents.jpg',R('../pdf/mindi-presentation-assets/interface-specialists.png')],
  ['gallery-structure.jpg',R('mindi/assets/hierarchy.png')],['gallery-mail.jpg',R('mindi/assets/mail.png')],['gallery-analytics.jpg',R('mindi/assets/analytics-light.png')]];
for(const [n,src] of G)mg([src,'-resize','1600x900>','-quality','86',path.join(OUT_PROD,'mindi-'+n)]);

// 5) Product «Многопользовательский ИИ для реальной работы между отделами» (2026-12-05, partner Вацлав via owner:
// the replica's English picture replaced with ours): company structure screen and an agent chain in front.
mg([R('mindi/assets/hierarchy.png'),'-crop','1010x720+270+0','+repage',T('hier-area.png')]);
rounded(T('hier-area.png'),900,642,26,T('hier-r.png'));
rounded(R('../mindi-review/financial-chain-running.png'),330,574,24,T('chain-r.png'));
mg(['-size','1052x1052','gradient:#DFF1FB-#F5F7F8',...shadowed(T('hier-r.png'),110,60),...shadowed(T('chain-r.png'),40,420),'-quality','86',path.join(OUT_PROD,'mindi-departments.jpg')]);
fs.rmSync(tmp,{recursive:true,force:true});
console.log('done');

// 6) Home «Решения по отделам» tabs (2026-12-05, owner: «нету фото, нужно поставить наши из программы»):
// support = mail, sales = enterprise figures (light theme, mindi/assets/sales-light.png from the web demo release), marketing = workspace chat (costs down), data = analytics. Square like engineering-mindi.jpg.
const OUT_FN=R('dust-preview/static/landing/functions');fs.mkdirSync(OUT_FN,{recursive:true});
[['customersupport.jpg',R('mindi/assets/mail.png'),'960x700+16+16','#E3F0FB-#F5F7F8'],
 ['sales.jpg',R('mindi/assets/sales-light.png'),'960x530+300+85','#E2F4EA-#F5F7F8'],
 ['marketing.jpg',R('mindi/assets/chat-positive.png'),'1300x941+372+0','#FBEBDD-#F5F7F8'],
 ['data.jpg',R('mindi/assets/analytics-light.png'),'1010x720+270+0','#E8E6F8-#F5F7F8']].forEach(([out,src,crop,grad],i)=>{
  mg([src,'-crop',crop,'+repage',T('fn'+i+'.png')]);
  const [w,h]=crop.split('+')[0].split('x').map(Number);const W=1000,H=Math.round(h*W/w);
  rounded(T('fn'+i+'.png'),W,H,26,T('fnr'+i+'.png'));
  mg(['-size','1120x1120','gradient:'+grad,...shadowed(T('fnr'+i+'.png'),60,Math.round((1120-H)/2)-10),'-quality','86',path.join(OUT_FN,out)]);
});
// next/image sends .jpg through /_next/image (missing on static hosting), so the tabs use SVG wrappers.
['customersupport','sales','marketing','data'].forEach(n=>{const b=fs.readFileSync(path.join(OUT_FN,n+'.jpg')).toString('base64');
  fs.writeFileSync(path.join(OUT_FN,n+'.svg'),`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1120 1120" width="1120" height="1120"><image href="data:image/jpeg;base64,${b}" width="1120" height="1120"/></svg>`);});
