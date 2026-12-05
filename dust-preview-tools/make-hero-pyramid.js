// Home first screen picture (owner, 2026-12-04): the stepped MINDI pyramid of the presentation
// (mindi-preview/assets/art-05.png, owner's choice: «пирамида ступенчатая из презентации») with its tiers drawn
// as business floors on which staff and AI agents walk and talk. No floor labels (owner: «подписывать не нужно»);
// short lines in the speech bubbles (owner: «реплики добавить … напиши сам»).
// Writes two layers of the same size (1000x750), used together as the background of .dust-floor-host
// (see mindi-theme.css): static/landing/home/mindi-pyramid.jpg (cropped picture) and
// static/landing/home/mindi-pyramid-floors.svg (floors, people, agents, bubbles; SMIL animation).
// Usage (from output/github-web-demo): node dust-preview-tools/make-hero-pyramid.js   (needs magick)
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const root=path.resolve(__dirname,'..');
const OUT=path.join(root,'dust-preview/static/landing/home');
if(!process.argv.includes('--svg-only'))execFileSync('magick',[path.join(root,'mindi-preview/assets/art-05.png'),'-crop','860x645+410+165','+repage','-resize','1000x750','-quality','88',path.join(OUT,'mindi-pyramid.jpg')]);

const BLUE='#0F89F6',ORANGE='#F58A24',INK='#364854',CYAN='#4AC7DB',LINE='#B9DBEA';
// owner 2026-12-05: AI agents are orange on the site (people keep blue/cyan rings)
const AGENT=ORANGE;
const r1=v=>Math.round(v*10)/10;
const lerp=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
// tier corners measured on the 1000x750 crop: left, front and right corners of the top and the base of each tier
const MID={top:{L:[360,250],F:[500,262],R:[640,250]},base:{L:[200,435],F:[500,468],R:[800,435]}};
const LOW={top:{L:[145,470],F:[500,498],R:[855,466]},base:{L:[55,640],F:[500,715],R:[945,640]}};
const plane=(L,F,R)=>({L,F,R,B:[L[0]+R[0]-F[0],L[1]+R[1]-F[1]]});
const cut=(tier,t)=>plane(lerp(tier.top.L,tier.base.L,t),lerp(tier.top.F,tier.base.F,t),lerp(tier.top.R,tier.base.R,t));
// floors from the top: top of the middle tier, middle of the middle tier, top of the lower tier, ground
const FLOORS=[cut(MID,0),cut(MID,0.55),cut(LOW,0),cut(LOW,1)];
// 2026-12-05 (partner Вацлав via owner): people as photos in the circles, a bit larger text, more lines;
// an agent's line starts with the MINDI symbol. Photos: AI-generated portraits of non-existent people
// (owner's choice, generated in his Figma file «MINDI — портреты для сайта»), static/landing/home/people/p01..p12.jpg.
// Embedded as data URIs: an SVG used as a CSS background cannot load other files.
const SIZES=[30,34,38,42];
const uri=(f,t)=>'data:'+t+';base64,'+fs.readFileSync(path.join(OUT,f)).toString('base64');
const PHOTOS=Array.from({length:12},(_,i)=>uri('people/p'+String(i+1).padStart(2,'0')+'.jpg','image/jpeg'));
const SYM=uri('mindi-symbol-44.png','image/png');let photoNo=0;
// point on a floor: u along the left-front edge, v along the left-back edge (0..1)
const at=(f,u,v)=>[r1(f.L[0]+(f.F[0]-f.L[0])*u+(f.B[0]-f.L[0])*v),r1(f.L[1]+(f.F[1]-f.L[1])*u+(f.B[1]-f.L[1])*v)];
const pts=a=>a.map(p=>p.map(r1).join(',')).join(' ');
const out=[];
out.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 750" width="1000" height="750">');
out.push('<defs>'+
  '<symbol id="p" viewBox="0 0 20 20"><circle cx="10" cy="6" r="3.2"/><path d="M3 18v-2a7 7 0 0 1 14 0v2z"/></symbol>'+
  '<symbol id="r" viewBox="0 0 20 20"><rect x="2" y="6" width="16" height="12" rx="4"/><path d="M10 6V2" stroke="currentColor" stroke-width="1.6"/><circle cx="10" cy="2" r="1.4"/><circle fill="#fff" cx="7" cy="11.5" r="1.6"/><circle fill="#fff" cx="13" cy="11.5" r="1.6"/></symbol>'+
  '</defs>');
// floor planes: glass slab with a thin edge
FLOORS.forEach((f,i)=>{
  const dn=p=>[p[0],p[1]+6];
  out.push(`<polygon points="${pts([f.L,f.F,f.R,dn(f.R),dn(f.F),dn(f.L)])}" fill="${BLUE}" fill-opacity=".2"/>`);
  out.push(`<polygon points="${pts([f.L,f.F,f.R,f.B])}" fill="#DFF1FB" fill-opacity="${i===3?0.4:0.55}" stroke="${BLUE}" stroke-opacity=".6" stroke-width="1.5"/>`);
  out.push(`<polyline points="${pts([f.L,f.F,f.R])}" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="1.2"/>`);
});
// links between floors with moving dots (work handed between floors)
const links=[[0,1,[0.5,0.5],[0.4,0.3]],[1,2,[0.7,0.3],[0.55,0.5]],[2,3,[0.25,0.4],[0.3,0.3]],[1,2,[0.2,0.5],[0.3,0.25]],[2,3,[0.8,0.2],[0.7,0.45]],[0,1,[0.6,0.2],[0.75,0.5]]];
links.forEach(([a,b,ua,ub],i)=>{const p=at(FLOORS[a],...ua),q=at(FLOORS[b],...ub);const d=`M${p} L${q}`;
  out.push(`<path d="${d}" stroke="${BLUE}" stroke-opacity=".45" stroke-width="1.1" stroke-dasharray="3 4"/>`);
  out.push(`<circle r="2.6" fill="${ORANGE}"><animateMotion dur="${2.4+i*0.37}s" begin="${-i*0.6}s" repeatCount="indefinite" path="${d}${i%2?'':' L'+p}"/></circle>`);
});
// a node: person or agent in a white circle
const node=(kind,ring,s)=>{const h=s/2;
  if(kind==='p'){const id='c'+(photoNo++);const ph=PHOTOS[photoNo%PHOTOS.length];
    return `<clipPath id="${id}"><circle r="${h+1}"/></clipPath><circle r="${h+3}" fill="#fff" stroke="${ring}" stroke-width="2"/><image href="${ph}" x="${-h-1}" y="${-h-1}" width="${s+2}" height="${s+2}" clip-path="url(#${id})" preserveAspectRatio="xMidYMid slice"/>`}
  return `<circle r="${h+3}" fill="#fff" stroke="${ring}" stroke-width="1.8"/><use href="#${kind}" x="${-h*0.72}" y="${-h*0.72}" width="${s*0.72}" height="${s*0.72}" fill="${AGENT}" color="${AGENT}"/>`};
// walkers: closed paths on a floor (u,v points)
const walkers=[
  [0,'p',CYAN,[[0.2,0.3],[0.8,0.5],[0.5,0.8]],14],
  [1,'r',AGENT,[[0.15,0.2],[0.9,0.15],[0.85,0.7],[0.3,0.6]],16],
  [2,'p',CYAN,[[0.1,0.1],[0.6,0.05],[0.9,0.3],[0.45,0.35]],18],
  [2,'r',AGENT,[[0.9,0.85],[0.55,0.9],[0.3,0.7]],20],
  [3,'p',CYAN,[[0.08,0.1],[0.5,0.05],[0.95,0.15],[0.55,0.3]],24],
  [3,'r',AGENT,[[0.92,0.6],[0.6,0.95],[0.3,0.8]],21],
  [3,'r',AGENT,[[0.35,0.35],[0.15,0.65],[0.5,0.6]],19]
];
walkers.forEach(([lv,kind,ring,uv,dur],i)=>{const P=uv.map(([u,v])=>at(FLOORS[lv],u,v));
  out.push(`<g>${node(kind,ring,SIZES[lv])}<animateMotion dur="${dur}s" begin="${-i*1.7}s" repeatCount="indefinite" path="M${P.join(' L')} Z"/></g>`);
});
// pairs that stand and talk: a person (p) and an agent (r) say one line each, in turn.
// Pairs follow each other every STEP seconds; neighbours in this list stand on different floors.
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
const pairs=[
  [0,[0.12,0.15],[0.85,0.85],'p','r','Что важно сегодня?','Сводка уже у вас'],
  [3,[0.55,0.5],[0.7,0.55],'r','p','Расходы выше плана','Покажи источники'],
  [1,[0.3,0.45],[0.6,0.5],'p','r','Подготовь отчёт за неделю','Готово, отчёт в проекте'],
  [2,[0.25,0.55],[0.4,0.6],'r','p','Черновик ответа готов','Проверю и отправлю'],
  [3,[0.2,0.85],[0.35,0.95],'p','r','Что с задачей по поставке?','В работе, срок — пятница'],
  [2,[0.6,0.45],[0.75,0.5],'p','r','Проверь договор, пожалуйста','Нашёл два спорных пункта'],
  [0,[0.2,0.75],[0.75,0.3],'p','r','Сколько товара на складе?','Хватит на 12 дней'],
  [3,[0.7,0.2],[0.85,0.3],'p','r','Кто в отпуске на неделе?','Двое из отдела продаж'],
  [1,[0.65,0.2],[0.8,0.35],'p','r','Сверь счета поставщика','Расхождений нет'],
  [2,[0.15,0.2],[0.3,0.25],'p','r','Как продажи за месяц?','Выросли на 8%'],
  [3,[0.45,0.75],[0.6,0.85],'p','r','Напомни о днях рождения','Завтра у Клары, идеи подарка готовы']
];
// the cycle ends after the last line of the last pair
const STEP=3.6,SAY=3.1,CYCLE=Math.ceil((pairs.length-1)*STEP+2*SAY+0.6),FS=26;
const bubbles=[];
const kt=v=>Math.round(v/CYCLE*1e4)/1e4;
pairs.forEach(([lv,ua,ub,k1,k2,t1,t2],i)=>{const f=FLOORS[lv],s=SIZES[lv];
  [[ua,k1,t1,0],[ub,k2,t2,1]].forEach(([uv,k,text,j])=>{const p=at(f,...uv);
    out.push(`<g transform="translate(${p})">${node(k,k==='r'?AGENT:CYAN,s)}</g>`);
    // bubble: to the left of the first speaker, to the right of the second, tail pointing at the speaker
    const ic=k==='r'?34:0,w=Math.round(text.length*FS*0.57+28+ic),h=48;
    let x=j?p[0]-14:p[0]-w+14;x=Math.max(6,Math.min(994-w,x));
    const y=r1(p[1]-s/2-h-14),tx=Math.max(x+10,Math.min(x+w-22,p[0]-6));
    const a=i*STEP+j*(SAY+0.2),b=a+SAY;
    const col=k==='r'?AGENT:BLUE;
    bubbles.push(`<g opacity="0"><path d="M${x+8},${y}h${w-16}a8 8 0 0 1 8 8v${h-16}a8 8 0 0 1-8 8H${tx+14}l-6 9-4-9H${x+8}a8 8 0 0 1-8-8v-${h-16}a8 8 0 0 1 8-8z" fill="#fff" stroke="${col}" stroke-opacity=".7" stroke-width="1.4"/>`+
      (ic?`<image href="${SYM}" x="${x+12}" y="${r1(y+h/2-7.5)}" width="31" height="15"/>`:'')+
      `<text x="${r1(x+ic/2+w/2)}" y="${r1(y+h/2+7)}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="${FS}" fill="${INK}">${esc(text)}</text>`+
      `<animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;${kt(a)};${kt(a+0.3)};${kt(b-0.3)};${kt(b)};1" dur="${CYCLE}s" repeatCount="indefinite"/></g>`);
  });
});
// bubbles last, so no person or agent covers them
out.push(...bubbles);
out.push('</svg>');
fs.writeFileSync(path.join(OUT,'mindi-pyramid-floors.svg'),out.join('\n')+'\n');
console.log('written',path.join(OUT,'mindi-pyramid-floors.svg'));
