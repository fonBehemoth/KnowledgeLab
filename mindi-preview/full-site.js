const menus = [...document.querySelectorAll('.catalog-menu')];
for (const menu of menus) {
  menu.addEventListener('toggle', () => {
    if (menu.open) menus.filter(other => other !== menu).forEach(other => { other.open = false; });
  });
  menu.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !menu.open) return;
    event.stopPropagation();
    menu.open = false;
    menu.querySelector('summary').focus();
  });
}
document.addEventListener('click', event => {
  for (const menu of menus) {
    if (menu.open && !menu.contains(event.target)) menu.open = false;
  }
});

const videoVisibility = new IntersectionObserver(entries => {
  for (const {target: video, intersectionRatio} of entries) {
    if (intersectionRatio < 0.55) {
      video.pause();
      continue;
    }
    video.play().catch(() => {
      // Native controls remain available if the browser blocks autoplay.
    });
  }
}, { threshold: 0.55 });

document.querySelectorAll('main video:not(.cap-preview video)').forEach(video => videoVisibility.observe(video));

for (const link of document.querySelectorAll('[data-animation]')) {
  const image = link.querySelector('img');
  const label = link.querySelector('span');
  const stop = {ru:'Остановить анимацию',uk:'Зупинити анімацію',en:'Stop animation'}[document.documentElement.lang];
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const playing = link.dataset.playing === 'true';
    link.dataset.playing = String(!playing);
    image.src = playing ? link.dataset.still : link.dataset.animation;
    label.textContent = playing ? label.dataset.play : stop;
  });
}
for (const chooser of document.querySelectorAll('.team-options')) {
  const buttons=Array.from(chooser.querySelectorAll('button'));
  for (const button of buttons) button.addEventListener('click',()=>{
    for(const item of buttons) {
      const active=item===button;
      item.setAttribute('aria-pressed',String(active));
      document.getElementById(item.getAttribute('aria-controls')).hidden=!active;
    }
  });
}
for (const item of document.querySelectorAll('.cap-item')) {
  const preview=item.querySelector('.cap-preview');
  const video=preview?.querySelector('video');
  item.addEventListener('pointermove',event=>{
    if(event.pointerType!=='mouse')return;
    const bounds=item.getBoundingClientRect();
    preview.style.setProperty('--cursor-x',(event.clientX-bounds.left)+'px');
    preview.style.setProperty('--cursor-y',(event.clientY-bounds.top)+'px');
  });
  item.addEventListener('toggle',()=>{
    if(!video)return;
    if(item.open)video.play().catch(()=>{});
    else video.pause();
  });  item.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') item.open = true;
  });
  item.addEventListener('pointerleave', event => {
    if (event.pointerType === 'mouse') item.open = false;
  });
  item.addEventListener('keydown', event => {
    if (event.key === 'Escape') item.open = false;
  });
}
for(const button of document.querySelectorAll('.rail-arrow')){
 button.addEventListener('click',()=>{
  const strip=button.parentElement.querySelector('.team-options');
  strip.scrollBy({left:Number(button.dataset.slide)*strip.clientWidth*.8,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 });
}
const logoWindow=document.querySelector('.logo-window');
if(logoWindow&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 const strip=logoWindow.querySelector('.logo-strip');
 const duplicate=strip.cloneNode(true);
 duplicate.setAttribute('aria-hidden','true');
 duplicate.inert=true;
 logoWindow.append(duplicate);
 logoWindow.classList.add('moving-logos');
}
