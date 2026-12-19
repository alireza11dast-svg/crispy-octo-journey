/* HORUS persistent portrait controller: lightweight, accessible, no autoplay */
(() => {
  const mini = document.querySelector('[data-persistent-founder-mini]');
  const heroPortrait = document.querySelector('[data-hero-founder-portrait] img');
  if (!mini) return;
  const image = mini.querySelector('img');
  const label = mini.querySelector('[data-mini-label]');
  const pictures = [
    {src:'assets/optimized/founder-blue-480.webp',alt:'پرتره بنیان‌گذار HORUS با پیراهن آبی',label:'HORUS · 01'},
    {src:'assets/optimized/founder-green-480.webp',alt:'پرتره بنیان‌گذار HORUS با پولوشرت سبز زیتونی',label:'HORUS · 02'},
    {src:'assets/optimized/founder-black-480.webp',alt:'پرتره روبه‌روی بنیان‌گذار HORUS با لباس مشکی',label:'HORUS · 03'},
    {src:'assets/optimized/founder-mirror-480.webp',alt:'پرتره آرشیوی آینه‌ای بنیان‌گذار HORUS',label:'HORUS · 04'}
  ];
  let active = 0;
  let founderInView = false;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const setPicture = (index) => {
    const next = (index + pictures.length) % pictures.length;
    if (next === active && image.getAttribute('src') === pictures[next].src) return;
    active = next;
    image.classList.add('is-changing');
    const preload = new Image();
    preload.onload = () => {
      image.src = pictures[next].src;
      image.alt = pictures[next].alt;
      if (label) label.textContent = pictures[next].label;
      requestAnimationFrame(() => image.classList.remove('is-changing'));
    };
    preload.onerror = () => image.classList.remove('is-changing');
    preload.src = pictures[next].src;
  };
  const showAfterHero = () => {
    const threshold = Math.max(220, Math.min(420, window.innerHeight * .42));
    mini.classList.toggle('is-visible', window.scrollY > threshold);
  };
  const heroObserver = new IntersectionObserver(([entry]) => {
    if (heroPortrait) heroPortrait.closest('[data-hero-founder-portrait]')?.classList.toggle('is-past', !entry.isIntersecting);
  }, {threshold:0});
  const hero = document.querySelector('.hero');
  if (hero) heroObserver.observe(hero);
  const chapters = [...document.querySelectorAll('.story-chapter')];
  if ('IntersectionObserver' in window) {
    const chapterObserver = new IntersectionObserver((entries) => {
      const visible = entries.filter(entry => entry.isIntersecting)
        .sort((a,b) => Math.abs(a.boundingClientRect.top-window.innerHeight*.46)-Math.abs(b.boundingClientRect.top-window.innerHeight*.46));
      if (visible[0]) {
        founderInView = true;
        const idx = chapters.indexOf(visible[0].target);
        if (idx >= 0) setPicture(idx);
      }
    }, {rootMargin:'-34% 0px -48% 0px',threshold:0});
    chapters.forEach(chapter => chapterObserver.observe(chapter));
    const sectionMap = {about:0,services:1,work:2,process:3,founder:0,contact:2};
    const sectionObserver = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting)
        .sort((a,b)=>Math.abs(a.boundingClientRect.top-window.innerHeight*.35)-Math.abs(b.boundingClientRect.top-window.innerHeight*.35));
      if (!visible[0]) return;
      const id = visible[0].target.id;
      founderInView = id === 'founder';
      if (!founderInView && Object.prototype.hasOwnProperty.call(sectionMap,id)) setPicture(sectionMap[id]);
    }, {rootMargin:'-32% 0px -56% 0px',threshold:0});
    document.querySelectorAll('main section[id]').forEach(section=>sectionObserver.observe(section));
  }
  let raf = 0;
  window.addEventListener('scroll', () => {
    if (raf) return;
    raf = requestAnimationFrame(() => { showAfterHero(); raf = 0; });
  }, {passive:true});
  window.addEventListener('resize', showAfterHero, {passive:true});
  showAfterHero();
  setPicture(0);
  if (reduced) mini.classList.add('motion-reduced');
})();