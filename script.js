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
    nav.querySelectorAll('a[href^="#"]').forEach((link) => link.addEventListener('click', (event) => {
      const targetId = decodeURIComponent(link.hash.slice(1));
      const target = targetId ? document.getElementById(targetId) : null;
      if (!target) {
        closeMenu();
        return;
      }

      event.preventDefault();
      const wasOpen = nav.classList.contains('open');
      closeMenu();

      if (window.location.hash !== link.hash) {
        window.history.pushState(null, '', link.hash);
      }

      const headerHeight = document.querySelector('.topbar')?.getBoundingClientRect().height || 0;
      const targetTop = window.scrollY + target.getBoundingClientRect().top - headerHeight;
      window.scrollTo({ top: Math.max(0, targetTop), behavior: reducedMotion ? 'auto' : 'smooth' });

      if (wasOpen && window.matchMedia('(max-width: 850px)').matches) {
        const heading = target.querySelector('h1,h2,h3') || target;
        if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1');
        const focusAfterScroll = () => heading.focus({ preventScroll: true });
        const focusFallback = window.setTimeout(focusAfterScroll, reducedMotion ? 0 : 850);
        if ('onscrollend' in window) {
          window.addEventListener('scrollend', () => {
            window.clearTimeout(focusFallback);
            focusAfterScroll();
          }, { once: true });
        }
      }
    }));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && nav.classList.contains('open')) {
        closeMenu();
        menu.focus();
      }
    });
  }


  // Optional synthesized UI sound. It stays OFF until the visitor explicitly enables it.
  const soundToggle = document.getElementById('sound-toggle');
  let soundEnabled = false;
  let audioContext = null;
  const getAudioContext = () => {
    if (audioContext) return audioContext;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    audioContext = new AudioContextClass();
    return audioContext;
  };
  const playUiTone = (kind = 'click') => {
    if (!soundEnabled || !audioContext || audioContext.state !== 'running') return;
    try {
      const now = audioContext.currentTime;
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      const filter = audioContext.createBiquadFilter();
      const settings = kind === 'hover'
        ? { start: 720, end: 620, duration: 0.055, volume: 0.006 }
        : kind === 'portrait'
          ? { start: 470, end: 710, duration: 0.16, volume: 0.014 }
          : { start: 540, end: 430, duration: 0.095, volume: 0.011 };
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(settings.start, now);
      oscillator.frequency.exponentialRampToValueAtTime(settings.end, now + settings.duration);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1800, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(settings.volume, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + settings.duration);
      oscillator.connect(filter);
      filter.connect(gain);
      gain.connect(audioContext.destination);
      oscillator.start(now);
      oscillator.stop(now + settings.duration + 0.02);
      oscillator.onended = () => {
        oscillator.disconnect();
        filter.disconnect();
        gain.disconnect();
      };
    } catch (error) {
      console.warn('HORUS UI sound unavailable:', error);
    }
  };

  if (soundToggle) {
    soundToggle.addEventListener('click', () => {
      soundEnabled = !soundEnabled;
      soundToggle.setAttribute('aria-pressed', String(soundEnabled));
      soundToggle.dataset.state = soundEnabled ? 'on' : 'off';
      soundToggle.setAttribute('aria-label', soundEnabled ? 'صدا: روشن؛ خاموش کردن صدای تعامل‌ها' : 'صدا: خاموش؛ فعال کردن صدای تعامل‌ها');
      soundToggle.title = soundEnabled ? 'صدای تعامل‌ها روشن است' : 'صدای تعامل‌ها خاموش است';
      const label = soundToggle.querySelector('.sound-toggle-label');
      if (label) label.textContent = soundEnabled ? 'صدا: روشن' : 'صدا: خاموش';
      if (soundEnabled) {
        const context = getAudioContext();
        if (context && context.state === 'suspended') {
          context.resume().then(() => playUiTone('click')).catch(() => {});
        } else {
          playUiTone('click');
        }
      }
    });
  }

  const soundTargets = 'a,button,[role="button"],.project,.service-grid article';
  document.addEventListener('pointerover', (event) => {
    if (!soundEnabled || event.pointerType !== 'mouse') return;
    const target = event.target.closest(soundTargets);
    if (!target || target.contains(event.relatedTarget)) return;
    playUiTone('hover');
  }, { passive: true });
  document.addEventListener('click', (event) => {
    if (!soundEnabled || !event.target.closest('a,button,[role="button"]')) return;
    playUiTone('click');
  }, true);

  // One founder gallery, embedded in the founder section. It also follows the story chapters.
  const portraitGallery = document.querySelector('[data-portrait-gallery]');
  const portraitSlides = portraitGallery ? Array.from(portraitGallery.querySelectorAll('[data-portrait-slide]')) : [];
  const portraitTabs = portraitGallery ? Array.from(portraitGallery.querySelectorAll('[data-portrait-index]')) : [];
  const portraitTitle = document.getElementById('founder-portrait-title');
  const portraitCount = document.getElementById('founder-portrait-count');
  const portraitTitles = ['نمای نیم‌رخ / لباس آبی', 'نمای نیم‌رخ / لباس سبز و عینک', 'نمای روبه‌رو / لباس مشکی', 'پرتره آرشیوی / نمای آینه'];
  let activePortrait = 0;
  let manualPortraitLockY = null;
  const setFounderPortrait = (nextIndex, options = {}) => {
    if (!options.fromScroll) manualPortraitLockY = window.scrollY;
    if (!portraitSlides.length) return;
    const index = (nextIndex + portraitSlides.length) % portraitSlides.length;
    const changed = index !== activePortrait;
    activePortrait = index;
    portraitSlides.forEach((slide, i) => {
      const active = i === index;
      slide.classList.toggle('is-active', active);
      slide.setAttribute('aria-hidden', String(!active));
    });
    portraitTabs.forEach((tab, i) => {
      const active = i === index;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-pressed', String(active));
    });
    if (portraitTitle) portraitTitle.textContent = portraitTitles[index];
    if (portraitCount) portraitCount.innerHTML = String(index + 1).padStart(2, '0') + ' <b>/</b> ' + String(portraitSlides.length).padStart(2, '0');
    if (portraitGallery) portraitGallery.dataset.currentPortrait = String(index);
    if (changed && !options.fromScroll) playUiTone('portrait');
  };

  if (portraitGallery && portraitSlides.length === 4 && portraitTabs.length === portraitSlides.length) {
    portraitTabs.forEach((tab) => tab.addEventListener('click', () => {
      setFounderPortrait(Number(tab.dataset.portraitIndex));
    }));
    const previous = portraitGallery.querySelector('[data-portrait-prev]');
    const next = portraitGallery.querySelector('[data-portrait-next]');
    if (previous) previous.addEventListener('click', () => setFounderPortrait(activePortrait - 1));
    if (next) next.addEventListener('click', () => setFounderPortrait(activePortrait + 1));

    const stage = document.getElementById('founder-portrait-stage');
    let pointerStart = null;
    if (stage) {
      stage.addEventListener('pointerdown', (event) => {
        if (event.pointerType === 'mouse' && event.button !== 0) return;
        pointerStart = { x: event.clientX, y: event.clientY };
      }, { passive: true });
      stage.addEventListener('pointerup', (event) => {
        if (!pointerStart) return;
        const dx = event.clientX - pointerStart.x;
        const dy = event.clientY - pointerStart.y;
        pointerStart = null;
        if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.25) {
          setFounderPortrait(activePortrait + (dx < 0 ? 1 : -1));
        }
      }, { passive: true });
      stage.addEventListener('pointercancel', () => { pointerStart = null; }, { passive: true });
      if (!coarsePointer && !reducedMotion) {
        stage.addEventListener('pointermove', (event) => {
          if (event.pointerType !== 'mouse') return;
          const rect = stage.getBoundingClientRect();
          const x = Math.min(100, Math.max(0, ((event.clientX - rect.left) / rect.width) * 100));
          const y = Math.min(100, Math.max(0, ((event.clientY - rect.top) / rect.height) * 100));
          portraitGallery.style.setProperty('--portrait-pointer-x', x.toFixed(1) + '%');
          portraitGallery.style.setProperty('--portrait-pointer-y', y.toFixed(1) + '%');
          const tilt = ((x - 50) / 50) * 2.2;
          const tiltY = -((y - 50) / 50) * 1.4;
          const frame = document.getElementById('founder-portrait-frame');
          if (frame) {
            frame.style.setProperty('--frame-tilt', tilt.toFixed(2) + 'deg');
            frame.style.setProperty('--frame-tilt-y', tiltY.toFixed(2) + 'deg');
          }
          portraitGallery.style.setProperty('--subject-x', (((x - 50) / 50) * -10).toFixed(1) + 'px');
          portraitGallery.style.setProperty('--subject-y', (((y - 50) / 50) * -7).toFixed(1) + 'px');
        }, { passive: true });
        stage.addEventListener('pointerleave', () => {
          const frame = document.getElementById('founder-portrait-frame');
          if (frame) {
            frame.style.setProperty('--frame-tilt', '0deg');
            frame.style.setProperty('--frame-tilt-y', '0deg');
          }
          portraitGallery.style.setProperty('--portrait-pointer-x', '50%');
          portraitGallery.style.setProperty('--portrait-pointer-y', '40%');
          portraitGallery.style.setProperty('--subject-x', '0px');
          portraitGallery.style.setProperty('--subject-y', '0px');
        }, { passive: true });
      }
    }
    portraitGallery.addEventListener('keydown', (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.target && event.target.closest('input,textarea,select,[contenteditable="true"]')) return;
      // The gallery is RTL: ArrowRight means previous, ArrowLeft means next.
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        setFounderPortrait(activePortrait - 1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        setFounderPortrait(activePortrait + 1);
      } else if (event.key === 'Home') {
        event.preventDefault();
        setFounderPortrait(0);
      } else if (event.key === 'End') {
        event.preventDefault();
        setFounderPortrait(portraitSlides.length - 1);
      }
    });

    setFounderPortrait(0, { fromScroll: true });
  }

  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  const revealTargets = document.querySelectorAll(
    '.hero-copy,.hero-art,.section > .kicker,.intro-grid,.principles article,.service-grid article,.project,.process .steps article,.founder-visual,.founder-copy > *,.story-chapter,.media-card,.contact > *'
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

  // Use the real public Telegram avatar first, with a local HORUS mark if Telegram's CDN is unavailable.
  document.querySelectorAll('[data-channel-avatar]').forEach((avatar) => {
    avatar.addEventListener('error', () => {
      const fallback = avatar.getAttribute('data-fallback');
      if (fallback && !avatar.dataset.fallbackUsed) {
        avatar.dataset.fallbackUsed = 'true';
        avatar.src = fallback;
      }
    }, { once: true });
  });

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
  const chapters = Array.from(document.querySelectorAll('.story-chapter'));
  const storyTrack = document.querySelector('.story-track');
  let scrollRaf = 0;
  let latestScrollY = window.scrollY;

  const updateScrollEffects = () => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, latestScrollY / maxScroll));
    if (progress) progress.style.transform = 'scaleX(' + ratio + ')';
    if (portraitGallery) {
      const rect = portraitGallery.getBoundingClientRect();
      let travel = Math.min(1, Math.max(0, (window.innerHeight - rect.top) / (window.innerHeight + rect.height)));
      if (chapters.length && storyTrack) {
        const trackRect = storyTrack.getBoundingClientRect();
        const trackVisible = trackRect.bottom > 0 && trackRect.top < window.innerHeight;
        if (trackVisible) {
          const readingLine = window.innerHeight * 0.5;
          let activeChapterIndex = 0;
          let nearestDistance = Infinity;
          let activeChapterRect = null;
          chapters.forEach((chapter, index) => {
            const chapterRect = chapter.getBoundingClientRect();
            const chapterCenter = (chapterRect.top + chapterRect.bottom) * 0.5;
            const distance = Math.abs(chapterCenter - readingLine);
            if (distance < nearestDistance) {
              nearestDistance = distance;
              activeChapterIndex = index;
              activeChapterRect = chapterRect;
            }
          });
          if (manualPortraitLockY !== null && Math.abs(window.scrollY - manualPortraitLockY) > 90) {
            manualPortraitLockY = null;
          }
          if (manualPortraitLockY === null) {
            chapters.forEach((chapter, index) => chapter.classList.toggle('is-current', index === activeChapterIndex));
            setFounderPortrait(activeChapterIndex, { fromScroll: true });
          }
          const chapterProgress = activeChapterRect
            ? Math.min(1, Math.max(0, (readingLine - activeChapterRect.top) / Math.max(1, activeChapterRect.height)))
            : 0.5;
          travel = (activeChapterIndex + chapterProgress) / Math.max(1, chapters.length);
        }
      }
      if (!reducedMotion) {
        portraitGallery.style.setProperty('--gallery-scroll', ((travel - 0.5) * 12).toFixed(2) + 'deg');
        portraitGallery.style.setProperty('--gallery-shift-x', ((travel - 0.5) * 20).toFixed(2) + 'px');
        portraitGallery.style.setProperty('--portal-depth', ((travel - 0.5) * 10).toFixed(2) + 'px');
      } else {
        portraitGallery.style.setProperty('--gallery-scroll', '0deg');
        portraitGallery.style.setProperty('--gallery-shift-x', '0px');
        portraitGallery.style.setProperty('--portal-depth', '0px');
      }
    }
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

  if (chapters.length) {
    chapters[0].classList.add('is-current');
    setFounderPortrait(0, { fromScroll: true });
    requestScrollEffects();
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