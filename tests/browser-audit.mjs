import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import { PNG } from 'pngjs';

const baseURL = process.env.HORUS_BASE_URL || 'https://alireza11dast-svg.github.io/crispy-octo-journey/';
const artifactDir = 'artifacts';
await mkdir(artifactDir, { recursive: true });

const viewports = [
  { name: 'desktop-1440', width: 1440, height: 960, isMobile: false, hasTouch: false },
  { name: 'laptop-short-1024', width: 1024, height: 700, isMobile: false, hasTouch: false },
  { name: 'tablet-768', width: 768, height: 1024, isMobile: true, hasTouch: true },
  { name: 'mobile-390', width: 390, height: 844, isMobile: true, hasTouch: true },
  { name: 'mobile-narrow-320', width: 320, height: 740, isMobile: true, hasTouch: true }
];

const browser = await chromium.launch({ headless: true });
const report = { url: baseURL, generatedAt: new Date().toISOString(), viewports: [], accessibility: [], pageErrors: [] };
let failed = false;

try {
  for (const viewport of viewports) {
    const context = await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
      deviceScaleFactor: 1,
      isMobile: viewport.isMobile,
      hasTouch: viewport.hasTouch
    });
    const page = await context.newPage();

    page.on('pageerror', error => report.pageErrors.push({ viewport: viewport.name, message: error.message }));
    await page.goto(baseURL, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForSelector('#founder-portrait-frame', { timeout: 15000 });
    await page.evaluate(async () => {
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
    });
    await page.waitForFunction(() => {
      const stage = document.querySelector('#horus-scene-stage');
      return !stage || stage.dataset.renderState !== 'loading';
    }, { timeout: 15000 }).catch(() => {});

    // Verify that the WebGL canvas contributes visible pixels; opacity may be intentionally moderated for text contrast.
    if (viewport.width > 850) {
      const sceneVisualAudit = await page.evaluate(async () => {
        const canvas = document.querySelector('#horus-scene');
        const stage = document.querySelector('#horus-scene-stage');
        if (!canvas || !stage || stage.dataset.renderState !== 'active' || canvas.hidden) {
          return { passed: false, reason: 'WebGL scene is not active and visible in the DOM.' };
        }
        const style = getComputedStyle(canvas);
        const rect = canvas.getBoundingClientRect();
        return {
          passed: style.display !== 'none' && style.visibility !== 'hidden' &&
            Number.parseFloat(style.opacity) >= 0.5 && rect.width >= innerWidth - 2 &&
            rect.height >= innerHeight - 2,
          opacity: style.opacity,
          display: style.display,
          visibility: style.visibility,
          blendMode: style.mixBlendMode,
          rect: { width: rect.width, height: rect.height },
          stageState: stage.dataset.renderState
        };
      });
      const visibleCanvas = await page.screenshot({ type: 'png', animations: 'disabled' });
      const hideCanvasStyle = await page.addStyleTag({ content: '#horus-scene-stage{visibility:hidden!important}' });
      await page.waitForTimeout(80);
      const canvasHidden = await page.screenshot({ type: 'png', animations: 'disabled' });
      await hideCanvasStyle.evaluate(element => element.remove());
      const visiblePng = PNG.sync.read(visibleCanvas);
      const canvasOnlyStyle = await page.addStyleTag({ content: '#horus-scene{visibility:hidden!important}' });
      await page.waitForTimeout(80);
      const canvasHiddenOnly = await page.screenshot({ type: 'png', animations: 'disabled' });
      await canvasOnlyStyle.evaluate(element => element.remove());
      const canvasPng = PNG.sync.read(canvasHiddenOnly);
      const hiddenPng = PNG.sync.read(canvasHidden);
      const measurePixelDifference = (left, right) => {
        let changedPixels = 0;
        let totalPixels = 0;
        const stride = 4;
        for (let y = 0; y < left.height; y += 3) {
          for (let x = 0; x < left.width; x += 3) {
            const offset = (y * left.width + x) * stride;
            const difference = Math.abs(left.data[offset] - right.data[offset]) +
              Math.abs(left.data[offset + 1] - right.data[offset + 1]) +
              Math.abs(left.data[offset + 2] - right.data[offset + 2]);
            if (difference > 18) changedPixels++;
            totalPixels++;
          }
        }
        return totalPixels ? changedPixels / totalPixels : 0;
      };
      const stageChangedRatio = measurePixelDifference(visiblePng, hiddenPng);
      const canvasChangedRatio = measurePixelDifference(visiblePng, canvasPng);
      sceneVisualAudit.stageChangedPixelRatio = Number(stageChangedRatio.toFixed(4));
      sceneVisualAudit.canvasChangedPixelRatio = Number(canvasChangedRatio.toFixed(4));
      sceneVisualAudit.passed = sceneVisualAudit.passed && stageChangedRatio > 0.015 && canvasChangedRatio > 0.005;
      report.sceneVisualAudit = report.sceneVisualAudit || [];
      report.sceneVisualAudit.push({ viewport: viewport.name, ...sceneVisualAudit });
      if (!sceneVisualAudit.passed) {
        failed = true;
        report.pageErrors.push({ viewport: viewport.name, message: 'The background stage or WebGL canvas does not produce enough visible pixel difference over the page.', sceneVisualAudit });
      }
      await page.evaluate(() => document.querySelector('#horus-scene-stage').style.removeProperty('visibility'));
    }
    // Verify that pointer and scroll input actually move the layered background.
    const parallaxAudit = await page.evaluate(() => {
      const stage = document.querySelector('#horus-scene-stage');
      const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
      return {
        reducedMotion,
        beforeTransform: getComputedStyle(stage, '::before').transform,
        afterTransform: getComputedStyle(stage, '::after').transform,
        initialScrollShift: stage.style.getPropertyValue('--horus-scroll-shift')
      };
    });
    if (!parallaxAudit.reducedMotion) {
      if (viewport.width > 850) {
        await page.mouse.move(Math.round(viewport.width * 0.88), Math.round(viewport.height * 0.18));
        await page.waitForTimeout(60);
      }
      await page.evaluate(() => window.scrollTo(0, Math.min(360, document.documentElement.scrollHeight - innerHeight)));
      await page.waitForTimeout(80);
      const parallaxAfter = await page.evaluate(() => {
        const stage = document.querySelector('#horus-scene-stage');
        return {
          pointerShiftX: stage.style.getPropertyValue('--horus-shift-x'),
          inversePointerShiftX: stage.style.getPropertyValue('--horus-inverse-shift-x'),
          scrollShift: stage.style.getPropertyValue('--horus-scroll-shift'),
          beforeTransform: getComputedStyle(stage, '::before').transform,
          afterTransform: getComputedStyle(stage, '::after').transform
        };
      });
      const hasPointerMotion = viewport.width <= 850 ||
        (Math.abs(Number.parseFloat(parallaxAfter.pointerShiftX)) > 1 &&
         Math.abs(Number.parseFloat(parallaxAfter.inversePointerShiftX)) > 1);
      const hasScrollMotion = Math.abs(Number.parseFloat(parallaxAfter.scrollShift)) > 1;
      const hasLayerTransforms = parallaxAfter.beforeTransform !== 'none' && parallaxAfter.afterTransform !== 'none';
      report.parallaxAudit = report.parallaxAudit || [];
      report.parallaxAudit.push({ viewport: viewport.name, ...parallaxAudit, ...parallaxAfter, hasPointerMotion, hasScrollMotion, hasLayerTransforms });
      if (!hasPointerMotion || !hasScrollMotion || !hasLayerTransforms) {
        failed = true;
        report.pageErrors.push({ viewport: viewport.name, message: 'Interactive background parallax did not respond to pointer/scroll or a CSS transform was invalid.', parallaxAudit, parallaxAfter });
      }
    }

    // Load the portfolio identity assets intentionally so the audit checks the images, not merely their HTML references.
    await page.locator('#work').scrollIntoViewIfNeeded();
    await page.evaluate(() => {
      document.querySelectorAll('.media-logo,[data-channel-avatar]').forEach(image => { image.loading = 'eager'; });
    });
    const mediaAssetsLoaded = await page.waitForFunction(() => {
      const logos = Array.from(document.querySelectorAll('.media-logo'));
      const avatar = document.querySelector('[data-channel-avatar]');
      return logos.length === 14 && logos.every(image => image.complete && image.naturalWidth > 0) &&
        avatar && avatar.complete && avatar.naturalWidth > 0;
    }, null, { timeout: 15000 }).then(() => true).catch(() => false);
    if (!mediaAssetsLoaded) {
      failed = true;
      report.pageErrors.push({ viewport: viewport.name, message: 'One or more media identity marks or the Telegram avatar failed to load.' });
    }

    if (viewport.width <= 850) {
      const menuButton = page.locator('.menu');
      await menuButton.click();
      if (await menuButton.getAttribute('aria-expanded') !== 'true') {
        failed = true;
        report.pageErrors.push({ viewport: viewport.name, message: 'Mobile navigation did not open.' });
      }
      await page.locator('#nav a[href="#founder"]').click();
      if (await menuButton.getAttribute('aria-expanded') !== 'false') {
        failed = true;
        report.pageErrors.push({ viewport: viewport.name, message: 'Mobile navigation did not close after selecting a section.' });
      }
    } else {
      await page.locator('.topbar .nav a[href="#founder"]').click();
    }
    await page.waitForFunction(() => window.location.hash === '#founder', null, { timeout: 5000 });
    const founderAnchorLanded = await page.waitForFunction(() => {
      const founder = document.querySelector('#founder');
      const header = document.querySelector('.topbar');
      if (!founder || !header || window.scrollY < 1) return false;
      const targetTop = founder.getBoundingClientRect().top;
      const headerBottom = header.getBoundingClientRect().bottom;
      return targetTop >= headerBottom - 2 && targetTop <= headerBottom + 48;
    }, null, { timeout: 12000 }).then(() => true).catch(() => false);
    await page.waitForTimeout(120);

    const metrics = await page.evaluate(() => {
      const rect = element => {
        if (!element) return null;
        const r = element.getBoundingClientRect();
        return { x: r.x, y: r.y, top: r.top, right: r.right, bottom: r.bottom, left: r.left, width: r.width, height: r.height };
      };
      const overlaps = (a, b) => !!a && !!b &&
        Math.min(a.right, b.right) > Math.max(a.left, b.left) + 1 &&
        Math.min(a.bottom, b.bottom) > Math.max(a.top, b.top) + 1;

      const founder = document.querySelector('#founder');
      const visual = document.querySelector('.founder-visual');
      const copy = document.querySelector('.founder-copy');
      const frame = document.querySelector('#founder-portrait-frame');
      const activeImage = document.querySelector('.founder-slide.is-active img');
      const canvas = document.querySelector('#horus-scene');
      const sceneStage = document.querySelector('#horus-scene-stage');
      const header = rect(document.querySelector('.topbar'));
      const founderTop = rect(founder)?.top ?? null;
      const root = document.documentElement;
      const scrollY = window.scrollY;
      const overflowElements = Array.from(document.querySelectorAll('body *')).map(element => {
        const r = element.getBoundingClientRect();
        return { tag: element.tagName, id: element.id, className: typeof element.className === 'string' ? element.className : '', left: Math.round(r.left), right: Math.round(r.right), width: Math.round(r.width), position: getComputedStyle(element).position };
      }).filter(item => item.width > innerWidth + 2 || item.left < -2 || item.right > innerWidth + 2).slice(0, 30);
      const columns = founder ? getComputedStyle(founder).gridTemplateColumns.trim().split(/\s+/).length : 0;
      const visualRect = rect(visual);
      const copyRect = rect(copy);
      const frameRect = rect(frame);
      const controls = Array.from(document.querySelectorAll('[data-portrait-prev],[data-portrait-next],[data-portrait-index]')).map(rect);
      const controlsOutsideViewport = controls.some(r => !r || r.left < -1 || r.right > innerWidth + 1);
      const sceneState = sceneStage?.dataset.renderState || 'missing';

      return {
        viewport: { width: innerWidth, height: innerHeight, devicePixelRatio },
        scrollY,
        documentWidth: root.scrollWidth,
        bodyWidth: document.body.scrollWidth,
        clientWidth: root.clientWidth,
        overflowElements,
        horizontalOverflow: root.scrollWidth > root.clientWidth + 1,
        founder: { columns, top: founderTop, rect: rect(founder), visual: visualRect, copy: copyRect, frame: frameRect, overlaps: overlaps(visualRect, copyRect) },
        activeImage: { loaded: !!activeImage && activeImage.complete && activeImage.naturalWidth > 0, naturalWidth: activeImage?.naturalWidth || 0 },
        controlsOutsideViewport: controlsOutsideViewport,
        gallery: {
          slideCount: document.querySelectorAll('[data-portrait-slide]').length,
          activeSlide: document.querySelector('.founder-slide.is-active')?.dataset.portraitSlide ?? null,
          tabCount: document.querySelectorAll('[data-portrait-index]').length
        },
        header,
        renderer: {
          state: sceneState,
          canvasInDom: !!canvas && canvas.isConnected,
          canvasHidden: canvas?.hidden ?? null,
          canvasWidth: canvas?.width ?? 0,
          canvasHeight: canvas?.height ?? 0
        }
      };
    });

    if (metrics.horizontalOverflow) {
      failed = true;
      report.pageErrors.push({ viewport: viewport.name, message: 'Horizontal document overflow: ' + metrics.documentWidth + 'px > ' + metrics.clientWidth + 'px' });
    }
    if (!metrics.activeImage.loaded || metrics.gallery.slideCount !== 4 || metrics.gallery.tabCount !== 4) {
      failed = true;
      report.pageErrors.push({ viewport: viewport.name, message: 'Founder gallery image or controls failed to load.' });
    }
    const mediaLogos = await page.locator('.media-logo').evaluateAll(images => images.map(image => ({src:image.getAttribute('src'), loaded:image.complete && image.naturalWidth > 0})));
    const missingMediaLogos = mediaLogos.filter(image => !image.loaded);
    if (mediaLogos.length !== 14 || missingMediaLogos.length) {
      failed = true;
      report.pageErrors.push({ viewport: viewport.name, message: 'Portfolio logo artwork failed to load.', total: mediaLogos.length, missing: missingMediaLogos });
    }
    const adminLink = page.locator('.media-admin-link');
    if (await adminLink.getAttribute('href') !== 'https://t.me/hrus_ad' || !(await adminLink.isVisible())) {
      failed = true;
      report.pageErrors.push({ viewport: viewport.name, message: 'Administrator contact link is missing or points to the wrong Telegram account.' });
    }
    const channelAvatar = await page.locator('[data-channel-avatar]').evaluate(image => ({loaded:image.complete && image.naturalWidth > 0,src:image.getAttribute('src')}));
    if (!channelAvatar.loaded) {
      failed = true;
      report.pageErrors.push({ viewport: viewport.name, message: 'Telegram channel avatar and local fallback both failed to load.', src: channelAvatar.src });
    }
    if (metrics.founder.overlaps) {
      failed = true;
      report.pageErrors.push({ viewport: viewport.name, message: 'Founder portrait and story columns overlap.' });
    }
    const headerBottom = metrics.header?.bottom ?? 0;
    if (!founderAnchorLanded || metrics.founder.top === null || metrics.founder.top < headerBottom - 2 || metrics.founder.top > headerBottom + 48) {
      failed = true;
      report.pageErrors.push({ viewport: viewport.name, message: 'Founder anchor did not land cleanly below the sticky header.', founderTop: metrics.founder.top, headerBottom });
    }
    if (viewport.width > 850 && metrics.founder.columns < 2) {
      failed = true;
      report.pageErrors.push({ viewport: viewport.name, message: 'Desktop founder section did not use two columns.' });
    }
    if (viewport.width <= 850 && metrics.founder.columns !== 1) {
      failed = true;
      report.pageErrors.push({ viewport: viewport.name, message: 'Tablet/mobile founder section did not stack into one column.' });
    }
    if (metrics.controlsOutsideViewport) {
      failed = true;
      report.pageErrors.push({ viewport: viewport.name, message: 'Portrait controls extend beyond the viewport.' });
    }
    if (metrics.renderer.state === 'active' && metrics.renderer.canvasHidden) {
      failed = true;
      report.pageErrors.push({ viewport: viewport.name, message: 'Renderer reports active while the WebGL canvas is hidden.' });
    }

    // Exercise the real scroll-reveal path for every portfolio card before taking full-page evidence.
    const mediaCards = page.locator('.media-card');
    const mediaCardCount = await mediaCards.count();
    const revealedMediaCards = [];
    for (let cardIndex = 0; cardIndex < mediaCardCount; cardIndex++) {
      const card = mediaCards.nth(cardIndex);
      await card.scrollIntoViewIfNeeded();
      const revealed = await page.waitForFunction((index) => {
        const cardElement = document.querySelectorAll('.media-card')[index];
        return !!cardElement && cardElement.classList.contains('visible') &&
          Number.parseFloat(getComputedStyle(cardElement).opacity) >= 0.98;
      }, cardIndex, { timeout: 5000 }).then(() => true).catch(() => false);
      revealedMediaCards.push({ index: cardIndex + 1, visible: revealed });
      if (!revealed) {
        failed = true;
        report.pageErrors.push({ viewport: viewport.name, message: 'A portfolio card did not reveal during normal user scrolling.', cardIndex: cardIndex + 1 });
      }
    }
    if (mediaCardCount !== 14) {
      failed = true;
      report.pageErrors.push({ viewport: viewport.name, message: 'Expected exactly 14 portfolio cards during scroll-reveal QA.', mediaCardCount });
    }
    report.portfolioRevealAudit = report.portfolioRevealAudit || [];
    report.portfolioRevealAudit.push({ viewport: viewport.name, mediaCardCount, revealedMediaCards });
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await page.waitForTimeout(140);
    await page.screenshot({ path: artifactDir + '/' + viewport.name + '-viewport.png', fullPage: false, animations: 'disabled' });
    await page.screenshot({ path: artifactDir + '/' + viewport.name + '-full.png', fullPage: true, animations: 'disabled' });

    const axeResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    const violations = axeResults.violations.map(item => ({
      id: item.id,
      impact: item.impact,
      help: item.help,
      nodes: item.nodes.map(node => ({ target: node.target, summary: node.failureSummary }))
    }));
    report.accessibility.push({ viewport: viewport.name, violations });
    if (violations.some(item => item.impact === 'critical' || item.impact === 'serious')) failed = true;

    if (viewport.width <= 850) {
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      await page.waitForTimeout(120);
      const menuDiagnostics = await page.evaluate(() => {
        const menu = document.querySelector('.menu');
        const header = document.querySelector('header.topbar');
        const main = document.querySelector('main#main');
        const r = menu.getBoundingClientRect();
        const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return {
          menuRect: { left: r.left, top: r.top, width: r.width, height: r.height },
          hitTag: hit?.tagName || null,
          hitClass: typeof hit?.className === 'string' ? hit.className : '',
          hitIsMenu: !!hit && (hit === menu || menu.contains(hit)),
          headerZ: getComputedStyle(header).zIndex,
          mainZ: getComputedStyle(main).zIndex
        };
      });
      metrics.menuDiagnostics = menuDiagnostics;
      if (!menuDiagnostics.hitIsMenu) {
        failed = true;
        report.pageErrors.push({ viewport: viewport.name, message: 'Mobile menu hit target is blocked.', diagnostics: menuDiagnostics });
      } else {
        const menu = page.locator('.menu');
        await menu.click({ timeout: 5000 });
        const opened = await menu.getAttribute('aria-expanded');
        await page.keyboard.press('Escape');
        const closed = await menu.getAttribute('aria-expanded');
        if (opened !== 'true' || closed !== 'false') {
          failed = true;
          report.pageErrors.push({ viewport: viewport.name, message: 'Mobile navigation did not open and close accessibly.' });
        }
      }
    }

    const founderImagesLoaded = await page.locator('[data-portrait-slide] img').evaluateAll(async (images) => {
      const results = await Promise.all(images.map(async (image) => {
        image.loading = 'eager';
        if (!image.complete) {
          await new Promise((resolve) => {
            image.addEventListener('load', resolve, { once: true });
            image.addEventListener('error', resolve, { once: true });
          });
        }
        if (typeof image.decode === 'function' && image.naturalWidth > 0) {
          await image.decode().catch(() => {});
        }
        return { src: image.getAttribute('src'), loaded: image.complete && image.naturalWidth > 0 };
      }));
      return results;
    });
    if (founderImagesLoaded.length !== 4 || founderImagesLoaded.some(image => !image.loaded)) {
      failed = true;
      report.pageErrors.push({ viewport: viewport.name, message: 'One or more founder portrait files failed to load.', images: founderImagesLoaded });
    }

    const transparencyAudit = await page.evaluate(async () => {
      const images = Array.from(document.querySelectorAll('[data-portrait-slide] img'));
      const results = [];
      for (const image of images) {
        const response = await fetch(image.currentSrc || image.src, { cache: 'no-store' });
        if (!response.ok) throw new Error('Portrait asset fetch failed: ' + image.src);
        const bytes = new Uint8Array(await response.arrayBuffer());
        const png = bytes.length > 26 &&
          bytes[0] === 137 && bytes[1] === 80 && bytes[2] === 78 && bytes[3] === 71;
        const webp = bytes.length > 16 &&
          String.fromCharCode(...bytes.slice(0,4)) === 'RIFF' &&
          String.fromCharCode(...bytes.slice(8,12)) === 'WEBP';
        const colorType = png ? bytes[25] : (webp ? 'WEBP' : null);
        const bitmap = await createImageBitmap(new Blob([bytes], { type: response.headers.get('content-type') || (webp ? 'image/webp' : 'image/png') }));
        const canvas = document.createElement('canvas');
        canvas.width = bitmap.width;
        canvas.height = bitmap.height;
        const context = canvas.getContext('2d', { willReadFrequently: true });
        context.drawImage(bitmap, 0, 0);
        const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
        const patchSize = Math.max(12, Math.round(Math.min(canvas.width, canvas.height) * 0.012));
        // Founder subjects naturally touch the lower canvas edge; sample the two upper corners,
        // which stay outside the hair/shoulder silhouettes, rather than treating body pixels as a background defect.
        const topCornerOrigins = [
          [0, 0],
          [canvas.width - patchSize, 0]
        ];
        const topCornerOpaqueRatio = topCornerOrigins.map(([originX, originY]) => {
          let opaque = 0;
          for (let y = originY; y < originY + patchSize; y++) {
            for (let x = originX; x < originX + patchSize; x++) {
              if (pixels[(y * canvas.width + x) * 4 + 3] > 8) opaque++;
            }
          }
          return Number((opaque / (patchSize * patchSize)).toFixed(4));
        });
        let transparent = 0;
        for (let i = 3; i < pixels.length; i += 4) {
          if (pixels[i] <= 8) transparent++;
        }
        const transparentRatio = transparent / (canvas.width * canvas.height);
        const hasAlphaChannel = (png && (colorType === 4 || colorType === 6)) || (webp && transparentRatio > 0.05);
        bitmap.close();
        results.push({
          src: new URL(image.currentSrc || image.src).pathname,
          format: png ? 'PNG' : (webp ? 'WebP' : 'unknown'),
          width: canvas.width,
          height: canvas.height,
          colorType,
          hasAlphaChannel,
          cornerPatchSize: patchSize,
          topCornerOpaqueRatio,
          transparentRatio: Number(transparentRatio.toFixed(4))
        });
      }
      return results;
    });
    report.transparencyAudit = transparencyAudit;
    const nonWebpPortraits = transparencyAudit.filter(asset => asset.format !== 'WebP');
    if (nonWebpPortraits.length) {
      failed = true;
      report.pageErrors.push({ viewport: viewport.name, message: 'Responsive portrait images must be served as alpha-preserving WebP.', assets: nonWebpPortraits });
    }
    for (const asset of transparencyAudit) {
      if (!asset.hasAlphaChannel || asset.topCornerOpaqueRatio.some(ratio => ratio > 0.12) || asset.transparentRatio < 0.05) {
        failed = true;
        report.pageErrors.push({
          viewport: viewport.name,
          message: 'Portrait asset is not a genuine transparent cutout.',
          asset
        });
      }
    }

    const galleryMotionValues = [];
    for (let chapterIndex = 1; chapterIndex <= 3; chapterIndex++) {
      await page.evaluate(() => {
        const neutral = document.querySelector('#contact');
        if (neutral) window.scrollTo({ top: neutral.getBoundingClientRect().top + window.scrollY, behavior: 'instant' });
      });
      await page.waitForFunction(() => {
        const chapters = Array.from(document.querySelectorAll('.story-chapter'));
        const center = window.innerHeight * 0.5;
        return chapters.every(chapter => {
          const rect = chapter.getBoundingClientRect();
          return rect.bottom < center - 40 || rect.top > center + 40;
        });
      }, null, { timeout: 5000 });
      await page.evaluate((index) => {
        const chapter = document.querySelector('.story-chapter[data-chapter="' + String(index).padStart(2, '0') + '"]');
        if (!chapter) throw new Error('Missing founder story chapter ' + index);
        const rect = chapter.getBoundingClientRect();
        const target = window.scrollY + rect.top + rect.height / 2 - window.innerHeight / 2;
        window.scrollTo({ top: Math.max(0, target), behavior: 'instant' });
      }, chapterIndex);
      const chapterSynchronized = await page.waitForFunction((index) => {
        const chapter = document.querySelector('.story-chapter[data-chapter="' + String(index).padStart(2, '0') + '"]');
        const active = document.querySelector('.founder-slide.is-active');
        return !!chapter && chapter.classList.contains('is-current') &&
          active?.dataset.portraitSlide === String(index - 1);
      }, chapterIndex, { timeout: 12000 }).then(() => true).catch(() => false);
      if (!chapterSynchronized) {
        const diagnostics = await page.evaluate((index) => {
          const chapter = document.querySelector('.story-chapter[data-chapter="' + String(index).padStart(2, '0') + '"]');
          const active = document.querySelector('.founder-slide.is-active');
          const rect = chapter?.getBoundingClientRect();
          return {
            scrollY: window.scrollY,
            viewportHeight: window.innerHeight,
            chapterRect: rect ? {top:rect.top,bottom:rect.bottom,height:rect.height} : null,
            chapterCurrent: chapter?.classList.contains('is-current') ?? false,
            activeSlide: active?.dataset.portraitSlide ?? null,
            expectedSlide: String(index - 1),
            chapterObserverPresent: typeof IntersectionObserver !== 'undefined'
          };
        }, chapterIndex);
        failed = true;
        report.pageErrors.push({ viewport: viewport.name, message: 'Founder story chapter and portrait did not synchronize after scrolling.', chapterIndex, diagnostics });
        break;
      }
      const motion = await page.locator('.founder-gallery-shell').evaluate(element => ({
        shiftX: getComputedStyle(element).getPropertyValue('--gallery-shift-x').trim(),
        tilt: getComputedStyle(element).getPropertyValue('--gallery-scroll').trim(),
        depth: getComputedStyle(element).getPropertyValue('--portal-depth').trim()
      }));
      galleryMotionValues.push(motion);
    }
    const uniqueShifts = new Set(galleryMotionValues.map(value => value.shiftX));
    if (uniqueShifts.size < 2) {
      failed = true;
      report.pageErrors.push({ viewport: viewport.name, message: 'Vertical scroll did not produce visible portrait frame motion.', galleryMotionValues });
    }
    report.galleryScrollSync = { chapters: [1,2,3], motion: galleryMotionValues };

    const portraitTab = page.locator('[data-portrait-index="2"]');
    await portraitTab.click();
    await page.waitForTimeout(120);
    let activeSlide = await page.locator('.founder-slide.is-active').getAttribute('data-portrait-slide');
    const portraitCounter = await page.locator('#founder-portrait-count').evaluate(element => ({
      direction: getComputedStyle(element).direction,
      text: element.textContent.replace(/\s+/g, '')
    }));
    if (portraitCounter.direction !== 'ltr' || portraitCounter.text !== '03/04') {
      failed = true;
      report.pageErrors.push({ viewport: viewport.name, message: 'Portrait counter direction/order is incorrect.', portraitCounter });
    }
    const portraitImageFit = await page.locator('.founder-slide.is-active img').evaluate(image => ({
      objectFit: getComputedStyle(image).objectFit
    }));
    if (portraitImageFit.objectFit !== 'contain') {
      failed = true;
      report.pageErrors.push({ viewport: viewport.name, message: 'Active founder portrait is not fitted with contain.', portraitImageFit });
    }

    if (activeSlide !== '2') {
      failed = true;
      report.pageErrors.push({ viewport: viewport.name, message: 'Direct portrait selection failed or was overwritten by scroll synchronization.' });
    }
    await portraitTab.focus();
    await page.keyboard.press('ArrowRight');
    activeSlide = await page.locator('.founder-slide.is-active').getAttribute('data-portrait-slide');
    if (activeSlide !== '1') {
      failed = true;
      report.pageErrors.push({ viewport: viewport.name, message: 'RTL keyboard portrait navigation failed.' });
    }

    if (viewport.width <= 850) {
      const stage = page.locator('#founder-portrait-stage');
      await stage.evaluate((element) => {
        const rect = element.getBoundingClientRect();
        const startX = rect.left + rect.width * 0.72;
        const endX = rect.left + rect.width * 0.28;
        const y = rect.top + rect.height * 0.5;
        element.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 7, pointerType: 'touch', clientX: startX, clientY: y, button: 0 }));
        element.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 7, pointerType: 'touch', clientX: endX, clientY: y, button: 0 }));
      });
      const swipedTo = await page.locator('.founder-slide.is-active').getAttribute('data-portrait-slide');
      if (swipedTo !== '2') {
        failed = true;
        report.pageErrors.push({ viewport: viewport.name, message: 'Horizontal touch swipe did not advance the portrait gallery.', actual: swipedTo });
      }
    }

    const sound = page.locator('#sound-toggle');
    await sound.click();
    const soundOn = await sound.getAttribute('aria-pressed');
    await sound.click();
    const soundOff = await sound.getAttribute('aria-pressed');
    if (soundOn !== 'true' || soundOff !== 'false') {
      failed = true;
      report.pageErrors.push({ viewport: viewport.name, message: 'Sound toggle state failed.' });
    }

    report.viewports.push({ name: viewport.name, metrics });
    await context.close();
  }
} catch (error) {
  failed = true;
  report.pageErrors.push({ viewport: 'harness', message: error?.stack || String(error) });
} finally {
  await browser.close();
  await writeFile(artifactDir + '/responsive-audit.json', JSON.stringify(report, null, 2));
}

console.log(JSON.stringify({
  failed,
  viewports: report.viewports.map(item => ({
    name: item.name,
    viewport: item.metrics.viewport,
    columns: item.metrics.founder.columns,
    overflow: item.metrics.horizontalOverflow,
    renderer: item.metrics.renderer.state
  })),
  accessibility: report.accessibility.map(item => ({
    viewport: item.viewport,
    violations: item.violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.length }))
  })),
  sceneVisualAudit: report.sceneVisualAudit,
  parallaxAudit: report.parallaxAudit,
  pageErrors: report.pageErrors
}, null, 2));

if (failed) process.exitCode = 1;
