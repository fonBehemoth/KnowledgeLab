// Recolours one hue range of a raster image to a MINDI presentation colour, keeping lightness and
// saturation, so the content (text, UI, photos) is not redrawn (2026-12-03, owner: images in the
// presentation palette). Needs ImageMagick (magick) on PATH.
// Usage: node recolor-image.js <in> <out> <hueFrom> <hueTo> <targetHex> [minSat] [x0,y0,x1,y1 to skip ...]
//   pixels whose HSL hue is in [hueFrom, hueTo] and saturation >= minSat (default 0.12) get the hue
//   (and, for light pixels, the tint) of targetHex; rectangles listed after minSat are left untouched.
const {execFileSync}=require('child_process');
const [inp,out,h0,h1,hex,minSatArg,...skipArgs]=process.argv.slice(2);
const minSat=minSatArg?+minSatArg:0.12;
const skip=skipArgs.map(s=>s.split(',').map(Number));
const [w,h]=execFileSync('magick',['identify','-format','%w %h',inp+'[0]']).toString().split(' ').map(Number);
const buf=execFileSync('magick',[inp+'[0]','-depth','8','rgba:-'],{maxBuffer:1<<30});
const toHsl=(r,g,b)=>{r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2;let hh=0,s=0;
  if(mx!==mn){const d=mx-mn;s=l>0.5?d/(2-mx-mn):d/(mx+mn);hh=mx===r?((g-b)/d+(g<b?6:0)):mx===g?((b-r)/d+2):((r-g)/d+4);hh*=60}return[hh,s,l]};
const toRgb=(hh,s,l)=>{const k=n=>(n+hh/30)%12,a=s*Math.min(l,1-l),f=n=>l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)));return[f(0),f(8),f(4)].map(v=>Math.round(v*255))};
const [tr,tg,tb]=[0,2,4].map(i=>parseInt(hex.replace('#','').slice(i,i+2),16));const [th,ts]=toHsl(tr,tg,tb);
let changed=0;
for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  if(skip.some(([a,b,c,d])=>x>=a&&x<c&&y>=b&&y<d))continue;
  const i=(y*w+x)*4;const [hh,s,l]=toHsl(buf[i],buf[i+1],buf[i+2]);
  if(s<minSat||hh<+h0||hh>+h1)continue;
  // keep lightness; saturation follows the target colour, scaled by how saturated the pixel was
  const [r,g,b]=toRgb(th,Math.min(1,ts*Math.min(1,s/0.9)),l);buf[i]=r;buf[i+1]=g;buf[i+2]=b;changed++;
}
const ext=out.split('.').pop().toLowerCase();
const args=['-size',w+'x'+h,'-depth','8','rgba:-'];
if(ext==='jpg'||ext==='jpeg')args.push('-background','white','-alpha','remove','-quality','92');
if(ext==='webp')args.push('-quality','92');
execFileSync('magick',[...args,out],{input:buf,maxBuffer:1<<30});
console.log(out,'pixels changed:',changed,'of',w*h);
