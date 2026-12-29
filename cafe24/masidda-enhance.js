/* MASIDDA Phase 1 — opt-in enhancement, never replaces Cafe24 product/order modules.
   Deploy only after masidda.html and /web/upload/masidda/ assets are staged. */
(function () {
  'use strict';
  const assets = '/web/upload/masidda/';
  const path = location.pathname;
  const skin = path.match(/^\/skin-skin\d+\//)?.[0] || '/';
  const brand = skin + 'masidda.html';
  const img = (file, alt) => {
    const el = document.createElement('img');
    el.src = assets + file; el.alt = alt; el.decoding = 'async';
    return el;
  };
  const anchor = (href, text) => {
    const a=document.createElement('a'); a.href=href; a.textContent=text;
    return a;
  };
  function start() {
    const logo = document.querySelector('#header .kd-logo');
    const nativeHome = logo?.querySelector('a');
    const nav = document.querySelector('#header .kd-top-category ul');
    if (!logo || !nativeHome || !nav) return; // unsupported layout: fail closed
    if (document.documentElement.classList.contains('msd-enhanced')) return;
    document.documentElement.classList.add('msd-enhanced');
    // Retain existing link and image node until replacement logo loads.
    const oldImage=nativeHome.querySelector('img');
    const superwa=img('superwa-logo.svg','슈퍼와');
    superwa.addEventListener('load',()=>{if(oldImage?.isConnected){oldImage.replaceWith(superwa);nativeHome.setAttribute('aria-label','슈퍼와 쇼핑몰 홈')}},{once:true});
    nativeHome.classList.add('msd-parent-logo');
    const brandLink=anchor(brand,'마시따'); brandLink.className='msd-brand-logo';
    brandLink.setAttribute('aria-label','마시따 브랜드관');
    const masidda=img('masidda-logo-pink.svg','마시따');
    masidda.addEventListener('load',()=>{brandLink.replaceChildren(masidda)},{once:true});
    logo.append(brandLink); // existing menu, cart, logo URL remain intact
    if(!nav.querySelector('.msd-nav-entry')){
      const li=document.createElement('li'); li.className='msd-nav-entry';
      const a=anchor(brand,'마시따'); if(path.endsWith('/masidda.html'))a.setAttribute('aria-current','page');
      li.append(a); const home=nav.querySelector("li:first-child"); if(home) home.after(li); else nav.prepend(li);
    }
    // Home-only introductory panel; no changes to carousel or native products.
    const isHome=path===skin||path===skin+'index.html';
    if(isHome){
      const contents=document.querySelector('#contents');
      if(contents&&!document.getElementById('msd-home-intro')){
        const panel=document.createElement('section'); panel.className='msd-home-intro'; panel.id='msd-home-intro';
        const h=document.createElement('h2'); h.textContent='맛의 차이가 있다, 마시따.';
        const p=document.createElement('p'); p.textContent='좋은 과일을 고르는 기준';
        const a=anchor(brand,'마시따 바로가기'); a.className='msd-action';
        const wordmark=img('masidda-logo-white.svg','마시따');
        wordmark.className='msd-home-wordmark';
        panel.append(wordmark,h,p,a);
        // Insert at the actual mid-page boundary after the recommendations.
        // Existing banner manager slots, hero and product modules remain intact.
        const recommendation=contents.querySelector('.xans-product-listmain-1');
        const category=contents.querySelector('.kd-bncate-wrap');
        (recommendation || category)?.after(panel);
        if(!panel.isConnected) contents.append(panel);
      }
    }
    // Localized title only. Do not alter any option, amount, cart, checkout or payment nodes.
    // Do not modify the existing native detail pages, including SUPERWA titles.
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
