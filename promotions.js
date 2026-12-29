// Shared preview banner data. Source images and destination URLs are from the
// existing brand assets / public Superwa storefront; no production edit.
(() => {
  const rail = document.querySelector('[data-promotions]');
  if (!rail) return;
  const root = 'https://superwa1.cafe24.com/skin-skin1/';
  const groups = [
    {
      label: '제철 과일', delay: 6000, type: 'fruit',
      slides: [
        { name: '마시따 부사사과', img: 'https://nineworksdatabase.planus253.workers.dev/cdn/uncategorized/20261110-045407-2026-11-10-1-50-19-5f9f5aec.webp', alt: '마시따 분홍 선물 상자에 담긴 사과', href: './product.html?item=apple' },
        { name: '제주 감귤', img: 'https://ecimg.cafe24img.com/pg2387b95914431016/superwa1/web/product/medium/20261202/f55b71364469b999f7dd4a0be465a12b.png', alt: '제주 감귤밭과 손에 든 감귤', href: 'https://superwa1.cafe24.com/product/%EC%8A%88%ED%8D%BC%EC%99%80-%EC%A0%9C%EC%A3%BC-%ED%96%87%EC%82%B4-%EB%8B%B4%EC%9D%80-12%EB%B8%8C%EB%A6%AD%EC%8A%A4%EC%9D%B4%EC%83%81-%EA%B0%90%EA%B7%A4-25kg-3kg-5kg/327/category/1/display/3/?icid=MAIN.product_listmain_2' }
      ]
    },
    {
      label: '회원 혜택', delay: 7500, type: 'benefit',
      slides: [
        { name: '신규가입 혜택', className: 'join', amount: '3,000', unit: '원', description: '쿠폰 증정', cta: '회원가입', href: root + 'member/agreement.html' },
        { name: '리뷰 작성 혜택', className: 'review', prefix: '최대', amount: '1,500', unit: '원', description: '적립금 지급', cta: '상품후기', href: root + 'review/list.html' }
      ]
    }
  ];
  const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13m-5-5 5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const pauseIcon = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 4v8m4-8v8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
  const playIcon = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 4 6 4-6 4Z" fill="currentColor"/></svg>';
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  groups.forEach(group => {
    const wrap = document.createElement('section');
    wrap.className = 'promo-carousel promo-carousel-' + group.type;
    wrap.setAttribute('aria-label', group.label);
    wrap.setAttribute('aria-roledescription', '캐러셀');
    wrap.innerHTML = group.slides.map((slide, i) => group.type === 'fruit'
      ? `<a class="promo-slide promo-fruit${i === 0 ? ' is-active' : ''}" href="${slide.href}" aria-label="${slide.name} 상품 보기"><img class="promo-fruit-img" src="${slide.img}" alt="${slide.alt}" decoding="async"><span class="promo-fruit-caption"><strong>${slide.name}</strong><span>상품 보기 ${arrow}</span></span></a>`
      : `<a class="promo-slide promo-benefit promo-${slide.className}${i === 0 ? ' is-active' : ''}" href="${slide.href}" aria-label="${slide.name}, ${slide.prefix || ''} ${slide.amount}원 ${slide.description}"><div class="promo-benefit-brand"><img src="./assets/masidda-logo-${slide.className === 'join' ? 'white' : 'pink'}.svg" alt="MASIDDA"></div><span class="promo-benefit-name">${slide.name}</span><span class="promo-ticket">${slide.prefix ? '<span class="promo-ticket-prefix">'+slide.prefix+'</span>' : ''}<span class="promo-amount">${slide.amount}<small>${slide.unit}</small></span><span class="promo-ticket-desc">${slide.description}</span></span><span class="promo-benefit-link">${slide.cta} ${arrow}</span></a>`).join('') +
      `<div class="promo-controls" aria-label="${group.label} 배너 선택">${group.slides.map((s,i)=>`<button type="button" class="promo-dot${i===0?' is-active':''}" aria-label="${s.name} 배너" aria-pressed="${i===0}"><span></span></button>`).join('')}<button class="promo-pause" type="button" aria-label="${group.label} 자동 이동 정지" aria-pressed="false">${pauseIcon}</button></div>`;
    rail.append(wrap);
    const slides = [...wrap.querySelectorAll('.promo-slide')];
    const dots = [...wrap.querySelectorAll('.promo-dot')];
    const pause = wrap.querySelector('.promo-pause');
    let active=0, manualPaused=false, hover=false, focus=false, timer;
    function show(index) {
      active=(index+slides.length)%slides.length;
      slides.forEach((slide, i) => {
        const current=i===active;
        slide.classList.toggle('is-active',current);
        slide.setAttribute('aria-hidden',String(!current));
        slide.tabIndex=current?0:-1;
        if ('inert' in slide) slide.inert=!current;
      });
      dots.forEach((dot,i)=>{
        dot.classList.toggle('is-active',i===active);
        dot.setAttribute('aria-pressed',String(i===active));
      });
    }
    function schedule() {
      clearTimeout(timer);
      if (!manualPaused && !hover && !focus && !motion.matches && !document.hidden && wrap.getClientRects().length) {
        timer=setTimeout(()=>{show(active+1);schedule()},group.delay);
      }
    }
    function refreshPause() {
      pause.hidden=motion.matches;
      pause.setAttribute('aria-pressed',String(manualPaused));
      pause.setAttribute('aria-label',group.label+' 자동 이동 '+(manualPaused?'재생':'정지'));
      pause.innerHTML=manualPaused?playIcon:pauseIcon;
    }
    show(0); refreshPause();
    dots.forEach((dot,i)=>dot.addEventListener('click',()=>{show(i);schedule()}));
    pause.addEventListener('click',()=>{manualPaused=!manualPaused;refreshPause();schedule()});
    wrap.addEventListener('mouseenter',()=>{hover=true;schedule()});
    wrap.addEventListener('mouseleave',()=>{hover=false;schedule()});
    wrap.addEventListener('focusin',()=>{focus=true;schedule()});
    wrap.addEventListener('focusout',event=>{if(!wrap.contains(event.relatedTarget)){focus=false;schedule()}});
    // Touch users can still swipe or use the two buttons.
    let startX=0,startY=0;
    wrap.addEventListener('touchstart',e=>{startX=e.touches[0].clientX;startY=e.touches[0].clientY},{passive:true});
    wrap.addEventListener('touchend',e=>{
      const dx=e.changedTouches[0].clientX-startX,dy=e.changedTouches[0].clientY-startY;
      if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.4){show(active+(dx<0?1:-1));schedule()}
    },{passive:true});
    motion.addEventListener('change',()=>{refreshPause();schedule()});
    document.addEventListener('visibilitychange',schedule);
    rail.addEventListener('promo-layout',()=>{hover=false;focus=wrap.contains(document.activeElement);schedule()});
    schedule();
  });
  // Same two groups on desktop and on the home/brand mobile strip.
  const mobile = document.querySelector('[data-mobile-promotions]');
  const desktop = document.createComment('desktop promotion rail');
  rail.before(desktop);
  const narrow = matchMedia('(max-width: 950px)');
  function place(){
    if(mobile&&narrow.matches)mobile.append(rail);
    else desktop.after(rail);
    rail.dispatchEvent(new Event('promo-layout'));
  }
  narrow.addEventListener('change',place);
  place();
})();
