const live = window.SuperwaLive;
document.getElementById('closeNotice')?.addEventListener('click',()=>document.querySelector('.top-notice')?.remove());
const overlay=document.getElementById('searchOverlay'), searchInput=document.getElementById('searchInput');
let lastSearchTrigger;
function toggleSearch(open, trigger){
  if(!overlay)return;
  if(open)lastSearchTrigger=trigger||document.activeElement;
  overlay.hidden=!open;
  document.body.classList.toggle('search-open',open);
  if(open)searchInput?.focus();else lastSearchTrigger?.focus();
}
document.querySelectorAll('.search-toggle').forEach(el=>el.addEventListener('click',()=>toggleSearch(true,el)));
document.querySelector('.search-close')?.addEventListener('click',()=>toggleSearch(false));
overlay?.addEventListener('click',e=>{if(e.target===overlay)toggleSearch(false)});
document.addEventListener('keydown',e=>{
  if(!overlay||overlay.hidden)return;
  if(e.key==='Escape')toggleSearch(false);
  if(e.key==='Tab'){
    const focusable=[...overlay.querySelectorAll('button,input,a[href]')];
    if(e.shiftKey&&document.activeElement===focusable[0]){e.preventDefault();focusable.at(-1)?.focus()}
    else if(!e.shiftKey&&document.activeElement===focusable.at(-1)){e.preventDefault();focusable[0]?.focus()}
  }
});
document.getElementById('searchForm')?.addEventListener('submit',e=>{
  e.preventDefault();const query=(searchInput?.value||'').trim();if(query)location.assign(live.search(query));
});
const pathname=location.pathname.split('/').pop()||'index.html';
const active=pathname==='index.html'?'home':pathname==='deals.html'?'deals':['recommend.html','new.html','best.html','season.html','masidda.html','superwa.html'].includes(pathname)?'category':null;
if(active){const item=document.querySelector('.bottom-navigation-item[data-nav="'+active+'"]');item?.classList.add('active');item?.setAttribute('aria-current','page')}
const track=document.getElementById('heroTrack'),number=document.getElementById('slideNumber'),dots=[...document.querySelectorAll('[data-slide]')];
if(track&&number&&dots.length){
  let slide=0,paused=false,xStart=0;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  function setSlide(n){
    slide=(n+dots.length)%dots.length;
    track.style.transform='translateX(-'+slide*100+'%)';
    number.textContent=String(slide+1).padStart(2,'0')+' — '+String(dots.length).padStart(2,'0');
    dots.forEach((b,i)=>{b.classList.toggle('active',i===slide);b.setAttribute('aria-pressed',String(i===slide))});
  }
  setSlide(0);
  dots.forEach(b=>b.addEventListener('click',()=>setSlide(Number(b.dataset.slide))));
  track.addEventListener('touchstart',e=>{xStart=e.touches[0].clientX},{passive:true});
  track.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-xStart;if(Math.abs(dx)>45)setSlide(slide+(dx<0?1:-1))},{passive:true});
  const hero=track.closest('.hero');
  hero?.addEventListener('mouseenter',()=>paused=true);
  hero?.addEventListener('mouseleave',()=>paused=false);
  hero?.addEventListener('focusin',()=>paused=true);
  hero?.addEventListener('focusout',e=>{if(!hero.contains(e.relatedTarget))paused=false});
  setInterval(()=>{if(!document.hidden&&!paused&&!reduce.matches)setSlide(slide+1)},5500);
}
const categoryNav=document.querySelector('.main-nav'), selectedCategory=document.querySelector('.main-nav a[aria-current="page"]');
if(categoryNav&&selectedCategory){categoryNav.scrollLeft=Math.max(0,selectedCategory.offsetLeft-categoryNav.offsetLeft-categoryNav.clientWidth/2+selectedCategory.clientWidth/2)}
