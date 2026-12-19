(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarsePointer = window.matchMedia('(pointer: coarse)').matches || window.matchMedia('(hover: none)').matches;

  const menu = document.querySelector('.menu');
  const nav = document.querySelector('.nav');
  if (menu && nav) {
    const closeMenu = () => {
      nav.classList.remove('open');
      menu.setAttribute('aria-expanded', 'false');
      menu.setAttribute('aria-label', 'باز کردن منو');
    };
    menu.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      menu.setAttribute('aria-expanded', String(open));
      menu.setAttribute('aria-label', open ? 'بستن منو' : 'باز کردن منو');
    });
    nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeMenu();
    });
  }

  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  const revealTargets = document.querySelectorAll(
    '.hero-copy,.hero-art,.section > .kicker,.intro-grid,.principles article,.service-grid article,.project,.process .steps article,.founder-visual,.founder-copy > *,.story-chapter,.gallery-card,.media-card,.contact > *'
  );
  if (!reducedMotion && 'IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    revealTargets.forEach((element) => {
      element.classList.add('reveal');
      revealObserver.observe(element);
    });
  } else {
    revealTargets.forEach((element) => element.classList.add('visible'));
  }

  // Telegram media is loaded only after an explicit click, keeping initial page weight low.
  document.querySelectorAll('.media-load[data-telegram-post]').forEach((button) => {
    button.addEventListener('click', () => {
      const targetId = button.getAttribute('data-embed-target');
      const target = targetId ? document.getElementById(targetId) : null;
      const post = button.getAttribute('data-telegram-post');
      if (!target || !post || button.dataset.loaded === 'true') return;
      button.dataset.loaded = 'true';
      button.disabled = true;
      button.textContent = 'در حال بارگذاری…';
      target.classList.add('is-loading');
      const widget = document.createElement('script');
      widget.async = true;
      widget.src = 'https://telegram.org/js/telegram-widget.js?24';
      widget.setAttribute('data-telegram-post', post);
      widget.setAttribute('data-width', '100%');
      widget.setAttribute('data-color', '1b2c42');
      widget.setAttribute('data-dark', '1');
      widget.onload = () => {
        target.classList.remove('is-loading');
        target.classList.add('is-loaded');
        button.textContent = 'پیش‌نمایش بارگذاری شد';
      };
      widget.onerror = () => {
        target.classList.remove('is-loading');
        button.disabled = false;
        button.dataset.loaded = 'false';
        button.textContent = 'تلاش دوباره';
        target.textContent = 'پیش‌نمایش تلگرام بارگذاری نشد؛ از لینک مستقیم پست استفاده کن.';
      };
      target.appendChild(widget);
    });
  });

  const progress = document.getElementById('scroll-progress');
  const parallaxItems = reducedMotion ? [] : Array.from(document.querySelectorAll('[data-parallax]'));
  const sections = Array.from(document.querySelectorAll('main section[id]'));
  const navLinks = nav ? Array.from(nav.querySelectorAll('a[href^="#"]')) : [];
  let scrollRaf = 0;
  let latestScrollY = window.scrollY;

  const updateScrollEffects = () => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, latestScrollY / maxScroll));
    if (progress) progress.style.transform = 'scaleX(' + ratio + ')';
    if (parallaxItems.length) {
      const viewportCenter = window.innerHeight * 0.5;
      parallaxItems.forEach((element) => {
        const rect = element.getBoundingClientRect();
        if (rect.bottom < -100 || rect.top > window.innerHeight + 100) return;
        const factor = Number(element.dataset.parallax || 0);
        const offset = (viewportCenter - (rect.top + rect.height * 0.5)) * factor;
        element.style.setProperty('--parallax-offset', offset.toFixed(2) + 'px');
      });
    }
    scrollRaf = 0;
  };
  const requestScrollEffects = () => {
    latestScrollY = window.scrollY;
    if (!scrollRaf) scrollRaf = requestAnimationFrame(updateScrollEffects);
  };
  window.addEventListener('scroll', requestScrollEffects, { passive: true });
  window.addEventListener('resize', requestScrollEffects, { passive: true });
  requestScrollEffects();

  if ('IntersectionObserver' in window && navLinks.length) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => {
          if (link.getAttribute('href') === '#' + entry.target.id) {
            link.setAttribute('aria-current', 'location');
          } else {
            link.removeAttribute('aria-current');
          }
        });
      });
    }, { rootMargin: '-38% 0px -52% 0px', threshold: 0 });
    sections.forEach((section) => navObserver.observe(section));
  }

  const chapters = document.querySelectorAll('.story-chapter');
  if ('IntersectionObserver' in window && chapters.length && !reducedMotion) {
    const chapterObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          chapters.forEach((chapter) => chapter.classList.toggle('is-current', chapter === entry.target));
        }
      });
    }, { rootMargin: '-42% 0px -42% 0px', threshold: 0 });
    chapters.forEach((chapter) => chapterObserver.observe(chapter));
  } else if (chapters[0]) {
    chapters[0].classList.add('is-current');
  }

  const cursor = document.getElementById('physics-cursor');
  if (cursor && !coarsePointer && !reducedMotion) {
    const ring = cursor.querySelector('.cursor-ring');
    const core = cursor.querySelector('.cursor-core');
    const trail = Array.from({ length: 7 }, (_, index) => {
      const node = document.createElement('span');
      node.className = 'cursor-trail';
      node.style.opacity = String(0.42 - index * 0.045);
      node.style.width = (8 - index * 0.55) + 'px';
      node.style.height = (8 - index * 0.55) + 'px';
      cursor.appendChild(node);
      return { element: node, x: -100, y: -100 };
    });
    const target = { x: -100, y: -100 };
    const head = { x: -100, y: -100 };
    let cursorRaf = 0;
    let active = false;
    const move = (event) => {
      if (event.pointerType !== 'mouse') return;
      target.x = event.clientX;
      target.y = event.clientY;
      if (!active) {
        head.x = target.x;
        head.y = target.y;
        trail.forEach((point) => { point.x = target.x; point.y = target.y; });
        document.body.classList.add('has-physics-cursor');
        active = true;
      }
      if (!cursorRaf) cursorRaf = requestAnimationFrame(drawCursor);
    };
    const drawCursor = () => {
      head.x += (target.x - head.x) * 0.34;
      head.y += (target.y - head.y) * 0.34;
      ring.style.transform = 'translate3d(' + head.x + 'px,' + head.y + 'px,0) translate3d(-50%,-50%,0)';
      core.style.transform = 'translate3d(' + target.x + 'px,' + target.y + 'px,0) translate3d(-50%,-50%,0)';
      let previous = head;
      trail.forEach((point, index) => {
        const ease = 0.33 - index * 0.023;
        point.x += (previous.x - point.x) * ease;
        point.y += (previous.y - point.y) * ease;
        point.element.style.transform = 'translate3d(' + point.x + 'px,' + point.y + 'px,0) translate3d(-50%,-50%,0)';
        previous = point;
      });
      if (Math.abs(target.x - head.x) + Math.abs(target.y - head.y) > 0.2) {
        cursorRaf = requestAnimationFrame(drawCursor);
      } else {
        cursorRaf = 0;
      }
    };
    document.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerdown', () => cursor.classList.add('is-down'));
    document.addEventListener('pointerup', () => cursor.classList.remove('is-down'));
    document.addEventListener('pointerover', (event) => {
      if (event.target.closest('a,button,input,textarea,select,[role="button"]')) cursor.classList.add('is-link');
    });
    document.addEventListener('pointerout', (event) => {
      if (event.target.closest('a,button,input,textarea,select,[role="button"]')) cursor.classList.remove('is-link');
    });
    window.addEventListener('blur', () => {
      document.body.classList.remove('has-physics-cursor');
      active = false;
    });
  }
})();