/* HORUS media portfolio: scroll-aware Telegram embeds and accessible reveal */
(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const embeds = Array.from(document.querySelectorAll('.telegram-embed[data-telegram-post]'));

  const loadEmbed = (host) => {
    if (!host || host.dataset.telegramLoaded === 'true') return;
    host.dataset.telegramLoaded = 'true';
    host.classList.add('is-loading');

    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://telegram.org/js/telegram-widget.js?24';
    script.dataset.telegramPost = host.dataset.telegramPost;
    script.dataset.width = '100%';
    script.dataset.userpic = 'false';
    script.dataset.dark = '1';

    const status = host.querySelector('.embed-status');
    const fail = () => {
      host.classList.remove('is-loading');
      host.classList.add('is-embed-error');
      if (status) status.textContent = 'نمایش درون‌صفحه‌ای در دسترس نیست؛ لینک اصلی تلگرام را باز کنید.';
    };
    script.onerror = fail;

    const frameObserver = new MutationObserver(() => {
      const frame = host.querySelector('iframe');
      if (frame) {
        frame.title = 'پست رسانه‌ای کانال HORUS';
        frame.setAttribute('loading', 'lazy');
        host.classList.remove('is-loading');
        host.classList.add('is-loaded');
        const fallback = host.querySelector('.embed-fallback');
        if (fallback) fallback.remove();
        frameObserver.disconnect();
      }
    });
    frameObserver.observe(host, { childList: true, subtree: true });
    host.appendChild(script);

    window.setTimeout(() => {
      if (!host.querySelector('iframe')) {
        host.classList.remove('is-loading');
        if (status && !host.classList.contains('is-embed-error')) {
          status.textContent = 'بارگذاری طول کشید؛ لینک تلگرام همچنان در دسترس است.';
        }
      }
    }, 18000);
  };

  embeds.forEach((host) => {
    const button = host.querySelector('.load-telegram');
    if (button) button.addEventListener('click', () => loadEmbed(host));
  });

  if ('IntersectionObserver' in window) {
    const embedObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          loadEmbed(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '460px 0px', threshold: 0.01 });
    embeds.forEach((host) => embedObserver.observe(host));
  }

  const cards = Array.from(document.querySelectorAll('.media-project-card'));
  if (!reducedMotion && 'IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
    cards.forEach((card) => {
      card.classList.add('portfolio-reveal');
      revealObserver.observe(card);
    });
  } else {
    cards.forEach((card) => card.classList.add('is-visible'));
  }
})();
