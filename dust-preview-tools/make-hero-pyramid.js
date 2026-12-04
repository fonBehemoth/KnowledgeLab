// Home first screen picture (owner, 2026-12-04): the MINDI glass pyramid (mindi-preview/assets/art-01.png)
// with its tiers drawn as business floors on which staff and AI agents walk and talk to each other.
// Writes two layers of the same size (1000x750), used together as the background of .dust-floor-host
// (see mindi-theme.css): static/landing/home/mindi-pyramid.jpg (cropped photo) and
// static/landing/home/mindi-pyramid-floors.svg (floors, people, agents; SMIL animation, no text).
// Usage (from output/github-web-demo): node dust-preview-tools/make-hero-pyramid.js   (needs magick)
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const root=path.resolve(__dirname,'..');
const OUT=path.join(root,'dust-preview/static/landing/home');
execFileSync('magick',[path.join(root,'mindi-preview/assets/art-01.png'),'-crop','800x600+437+245','+repage','-resize','1000x750','-quality','88',path.join(OUT,'mindi-pyramid.jpg')]);

const BLUE='#0F89F6',ORANGE='#F58A24',INK='#364854',CYAN='#4AC7DB',LINE='#B9DBEA';
// pyramid corners in the cropped photo: apex, left, front, right base corners; back corner derived
// (measured on a 1000x750 crop at +340+150; the picture now uses a closer 800x600 crop at +437+245, scaled to 1000x750)
const Z=p=>[(p[0]-97)*1.25,(p[1]-95)*1.25];
const A=Z([497,140]),L=Z([240,550]),F=Z([497,652]),R=Z([757,548]),B=[L[0]+R[0]-F[0],L[1]+R[1]-F[1]];
const lerp=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
const r1=v=>Math.round(v*10)/10;
// floors: horizontal sections of the pyramid at a share t of its height
const LEVELS=[0.38,0.6,0.8,0.985];
const floor=t=>({L:lerp(A,L,t),F:lerp(A,F,t),R:lerp(A,R,t),B:lerp(A,B,t)});
// point on a floor: u along the left-front edge, v along the left-back edge (0..1)
const at=(f,u,v)=>[r1(f.L[0]+(f.F[0]-f.L[0])*u+(f.B[0]-f.L[0])*v),r1(f.L[1]+(f.F[1]-f.L[1])*u+(f.B[1]-f.L[1])*v)];
const pts=a=>a.map(p=>p.join(',')).join(' ');
const out=[];
out.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 750" width="1000" height="750">');
out.push('<defs>'+
  '<symbol id="p" viewBox="0 0 20 20"><circle cx="10" cy="6" r="3.2"/><path d="M3 18v-2a7 7 0 0 1 14 0v2z"/></symbol>'+
  '<symbol id="r" viewBox="0 0 20 20"><rect x="2" y="6" width="16" height="12" rx="4"/><path d="M10 6V2" stroke="currentColor" stroke-width="1.6"/><circle cx="10" cy="2" r="1.4"/><circle fill="#fff" cx="7" cy="11.5" r="1.6"/><circle fill="#fff" cx="13" cy="11.5" r="1.6"/></symbol>'+
  // speech bubble with three dots (drawn shapes, no text)
  '<symbol id="b" viewBox="0 0 34 26" overflow="visible"><path d="M4 0h26a4 4 0 0 1 4 4v11a4 4 0 0 1-4 4H14l-6 6v-6H4a4 4 0 0 1-4-4V4a4 4 0 0 1 4-4z" fill="#fff" stroke="'+LINE+'" stroke-width="1.2"/><circle cx="10" cy="9.5" r="2.2"/><circle cx="17" cy="9.5" r="2.2"/><circle cx="24" cy="9.5" r="2.2"/></symbol>'+
  '</defs>');
// floor planes
LEVELS.forEach((t,i)=>{const f=floor(t);
  // slab edge (floor thickness) and floor surface
  const dn=p=>[p[0],r1(p[1]+7)];
  out.push(`<polygon points="${pts([f.L,f.F,f.R,dn(f.R),dn(f.F),dn(f.L)])}" fill="${BLUE}" fill-opacity=".22"/>`);
  out.push(`<polygon points="${pts([f.L,f.F,f.R,f.B])}" fill="#DFF1FB" fill-opacity="${i===LEVELS.length-1?0.45:0.55}" stroke="${BLUE}" stroke-opacity=".6" stroke-width="1.6"/>`);
  out.push(`<polyline points="${pts([f.L,f.F,f.R])}" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="1.2"/>`);
});
// links between floors with moving dots (work handed between floors)
const links=[[0,1,[0.5,0.45],[0.35,0.35]],[1,2,[0.6,0.3],[0.55,0.45]],[2,3,[0.3,0.4],[0.35,0.3]],[0,1,[0.3,0.25],[0.7,0.2]],[1,2,[0.25,0.5],[0.2,0.35]],[2,3,[0.75,0.25],[0.7,0.35]]];
links.forEach(([a,b,ua,ub],i)=>{const p=at(floor(LEVELS[a]),...ua),q=at(floor(LEVELS[b]),...ub);const d=`M${p} L${q}`;
  out.push(`<path d="${d}" stroke="${BLUE}" stroke-opacity=".45" stroke-width="1.1" stroke-dasharray="3 4"/>`);
  out.push(`<circle r="2.6" fill="${ORANGE}"><animateMotion dur="${2.4+i*0.37}s" begin="${-i*0.6}s" repeatCount="indefinite" path="${d}${i%2?'':' L'+p}"/></circle>`);
});
// a node: person or agent in a white circle
const node=(kind,ring,size)=>{const s=size,h=s/2;return `<circle r="${h+3}" fill="#fff" stroke="${ring}" stroke-width="1.8"/><use href="#${kind}" x="${-h*0.72}" y="${-h*0.72}" width="${s*0.72}" height="${s*0.72}" fill="${kind==='r'?BLUE:INK}" color="${BLUE}"/>`};
// walkers: closed paths on a floor (u,v points)
const walkers=[
  // floor 0 (top): leader walks between two points
  [0,'p',ORANGE,[[0.25,0.25],[0.75,0.3],[0.6,0.7]],14],
  // floor 1
  [1,'r',BLUE,[[0.2,0.2],[0.8,0.2],[0.8,0.6],[0.3,0.6]],16],
  [1,'p',CYAN,[[0.85,0.75],[0.4,0.85],[0.15,0.5]],22],
  // floor 2
  [2,'p',CYAN,[[0.15,0.15],[0.85,0.15],[0.85,0.45]],18],
  [2,'r',BLUE,[[0.9,0.85],[0.5,0.9],[0.2,0.6],[0.6,0.55]],20],
  [2,'r',BLUE,[[0.4,0.3],[0.2,0.85],[0.7,0.7]],25],
  // floor 3 (base)
  [3,'p',CYAN,[[0.1,0.12],[0.6,0.08],[0.9,0.2],[0.5,0.35]],24],
  [3,'r',BLUE,[[0.92,0.55],[0.6,0.9],[0.3,0.75]],21],
  [3,'p',CYAN,[[0.3,0.3],[0.15,0.6],[0.5,0.55]],19],
  [3,'r',BLUE,[[0.7,0.35],[0.85,0.8],[0.55,0.7]],23]
];
const sizes=[19,21,23,25];
walkers.forEach(([lv,kind,ring,uv,dur],i)=>{const f=floor(LEVELS[lv]);const P=uv.map(([u,v])=>at(f,u,v));
  const d='M'+P.map(p=>p.join(',')).join(' L')+' Z';
  out.push(`<g>${node(kind,ring,sizes[lv])}<animateMotion dur="${dur}s" begin="${-i*1.7}s" repeatCount="indefinite" path="${d}"/></g>`);
});
// pairs that stand and talk: bubbles appear in turn above each of them
const pairs=[[1,[0.45,0.4],[0.62,0.45],'p','r'],[2,[0.45,0.2],[0.62,0.25],'r','p'],[3,[0.62,0.45],[0.8,0.5],'p','r'],[3,[0.2,0.85],[0.35,0.95],'r','p']];
pairs.forEach(([lv,ua,ub,k1,k2],i)=>{const f=floor(LEVELS[lv]),s=sizes[lv];
  [[ua,k1,0],[ub,k2,1]].forEach(([uv,k,j])=>{const p=at(f,...uv);
    out.push(`<g transform="translate(${p})">${node(k,k==='r'?BLUE:CYAN,s)}</g>`);
    const begin=-(i*1.3)-(j*2.5);
    out.push(`<g transform="translate(${r1(p[0]+(j?2:-40))} ${r1(p[1]-s-32)})" opacity="0"><use href="#b" width="40" height="30" fill="${k==='r'?BLUE:ORANGE}"/><animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;.08;.4;.48;1" dur="5s" begin="${begin}s" repeatCount="indefinite"/></g>`);
  });
});
out.push('</svg>');
fs.writeFileSync(path.join(OUT,'mindi-pyramid-floors.svg'),out.join('\n')+'\n');
console.log('written',path.join(OUT,'mindi-pyramid-floors.svg'));
