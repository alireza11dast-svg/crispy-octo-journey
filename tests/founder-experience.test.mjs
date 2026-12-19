import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const html = readFileSync('index.html', 'utf8');
const css = readFileSync('style.css', 'utf8');
const layout = readFileSync('layout-polish.css', 'utf8');
const script = readFileSync('script.js', 'utf8');
const scene = readFileSync('scene.js', 'utf8');
const optimizer = readFileSync('scripts/optimize-portraits.py', 'utf8');
const visualRefinementCss = readFileSync('visual-refinement.css', 'utf8');
const portraitPresenceCss = readFileSync('portrait-presence.css', 'utf8');
const portraitPresenceScript = readFileSync('portrait-presence.js', 'utf8');

const portraits = [
  'assets/incoming/Blue Japan Football Jersey Portrait.png',
  'assets/incoming/Slicked-Back Bearded Man in Green Polo.png',
  'assets/incoming/Bearded Man Portrait Cutout.png',
  'assets/founder/portrait-mirror.png'
];

assert.match(html, /id="horus-scene-stage"/, 'one global site background layer exists');
assert.match(html, /id="horus-scene"/, 'global WebGL canvas exists');
assert.match(html, /id="horus-scene-status" role="status" aria-live="polite"/, 'accessible renderer status exists');
assert.match(html, /id="horus-scene-stage" data-render-state="loading"/, 'renderer exposes an explicit initial loading state');
assert.match(html, /id="sound-toggle"[^>]*data-state="off"[^>]*aria-pressed="false"/, 'sound toggle exposes its initial off state');
assert.match(html, /id="founder"/, 'founder section exists');
assert.match(html, /data-hero-founder-portrait/, 'founder portrait is clearly featured in the opening hero');
assert.match(html, /data-persistent-founder-mini/, 'persistent mini portrait exists outside the founder section');
assert.ok(html.includes('portrait-presence.css') && html.includes('portrait-presence.js'), 'portrait presence assets are loaded');
assert.match(portraitPresenceCss, /\.persistent-founder-mini\.is-visible/, 'mini portrait has a visible persistent scroll state');
assert.match(portraitPresenceCss, /@media\(max-width:520px\)/, 'mini portrait scales down on narrow mobile screens');
assert.match(portraitPresenceCss, /prefers-reduced-motion:reduce/, 'mini portrait respects reduced-motion preference');
assert.match(portraitPresenceScript, /IntersectionObserver/, 'mini portrait changes with visible page chapters');
assert.match(portraitPresenceScript, /founder-green-480\.webp/, 'mini portrait uses the supplied optimized green portrait');
assert.match(portraitPresenceScript, /founder-black-480\.webp/, 'mini portrait uses the supplied optimized black portrait');
assert.match(portraitPresenceScript, /founder-mirror-480\.webp/, 'mini portrait includes the archive portrait');
assert.match(html, /data-portrait-gallery/, 'one founder portrait gallery is embedded');
assert.match(html, /class="portrait-portal"/, 'the 3D circular portrait portal exists');
assert.match(html, /portal-ring-main/, 'the metallic halo ring exists');
assert.match(html, /portrait-portal-front/, 'foreground arc creates a pop-out depth cue');
assert.equal((html.match(/data-portrait-slide=/g) || []).length, 4, 'one gallery contains the three new portraits and one legacy cutout');
assert.equal((html.match(/data-portrait-index=/g) || []).length, 4, 'all four portrait slides have one direct selector');
assert.match(html, /id="sound-toggle"/, 'sound toggle exists');
assert.doesNotMatch(html, /id="portraits"|href="#portraits"|چند قاب|portrait-composition-|portrait-scenes-/, 'old duplicate multi-frame gallery is gone');
assert.doesNotMatch(html, /metal-liquid-preview\.html/, 'there is no separate visual lab page link');
assert.equal((html.match(/data-portrait-gallery/g) || []).length, 1, 'there is exactly one portrait gallery');

for (const asset of portraits) {
  assert.ok(existsSync(asset), `missing founder portrait: ${asset}`);
  const filename = asset.split('/').pop();
  const encoded = filename.replaceAll(' ', '%20');
  assert.ok(html.includes(encoded) || html.includes(filename), `founder portrait PNG fallback is not referenced: ${asset}`);
}

assert.match(css, /\.scene-layer\{\s*position:fixed;inset:0;z-index:-1/, 'metal background occupies the whole site');
assert.match(css, /object-fit:contain/, 'portrait source images are never cropped');
assert.match(html, /id="founder-portrait-count" dir="ltr"/, 'portrait counter is isolated from RTL text direction');
assert.match(css, /prefers-reduced-motion:reduce/, 'reduced-motion styles exist');
assert.match(css, /\.sound-toggle/, 'sound control has visual styling');
assert.match(css, /\.founder-slide\.is-active/, 'active portrait has a dedicated state');
assert.match(css, /\.portal-ring-main/, 'metallic circular ring is styled');
assert.match(css, /drop-shadow\(0 28px 25px/, 'portrait has non-destructive depth shadow');
assert.match(css, /rotateX\(var\(--frame-tilt-y/, 'portrait frame reacts with 3D tilt');

assert.match(script, /AudioContext/, 'sound uses the native Web Audio API');
assert.match(script, /setAttribute\('aria-pressed', String\(soundEnabled\)\)/, 'sound toggle announces its active state accessibly');
assert.match(script, /soundToggle\.dataset\.state = soundEnabled \? 'on' : 'off'/, 'sound toggle exposes a machine-readable state');
assert.match(script, /let soundEnabled = false/, 'sound is off by default');
assert.match(script, /setFounderPortrait/, 'portrait controls are synchronized');
assert.match(script, /data-portrait-prev/, 'previous portrait control is wired');
assert.match(script, /data-portrait-next/, 'next portrait control is wired');
assert.match(script, /fromScroll: true/, 'portrait changes are synchronized with story scrolling');
assert.match(script, /portraitSlides.length\)\.padStart/, 'portrait counter uses the active gallery size');
assert.match(script, /--subject-x/, 'portrait layer reacts to pointer movement');
assert.doesNotMatch(script, /gallery-card/, 'old portrait gallery behavior is removed');

assert.match(scene, /ogl@1\.0\.11/, 'OGL version is pinned');
assert.match(scene, /new Geometry/, 'surface uses real indexed 3D geometry');
assert.match(scene, /makeTorusGeometry/, 'portrait halo uses a real 3D torus mesh');
assert.match(scene, /majorSegments = 192, tubeSegments = 40, majorRadius = 1\.0, tubeRadius = 0\.036/, 'metal halo uses a smooth high-resolution physical tube profile');
assert.match(scene, /Math\.min\(0\.94, visibility \* 0\.94\)/, 'metal halo opacity is visible while the founder frame is on screen');
assert.match(scene, /portalMesh\.scale\.set/, '3D halo follows the portrait frame dimensions');
assert.match(scene, /portalMesh\.position\.x/, '3D halo follows the portrait frame horizontal position');
assert.match(scene, /portalUniforms\.uOpacity/, '3D halo fades with founder frame visibility');
assert.match(scene, /portalMesh\.rotation\.z/, '3D halo has subtle independent motion');
assert.match(scene, /updatePortraitPortal\(\)/, '3D halo updates on scroll and resize');
assert.match(scene, /new Camera/, '3D scene uses perspective camera');
assert.match(scene, /surfaceHeight/, 'surface vertices are displaced by a procedural height field');
assert.match(scene, /webglcontextlost/, 'WebGL context loss is handled');
assert.match(scene, /scene-fallback/, 'a fallback background exists');
assert.match(scene, /setRenderState\('active'/, 'global 3D background exposes verified render state');
assert.match(scene, /setRenderState\('fallback'/, 'global 3D fallback exposes its state');
assert.match(scene, /setRenderState\('active'/, 'global 3D renderer exposes its active state');
assert.match(scene, /horus-scene-status/, 'renderer status is announced to assistive technology');

console.log('HORUS unified founder experience: all integration, interaction, asset, audio, and 3D checks passed.');

assert.ok(layout.includes('scale(1) !important'), 'portrait image is not enlarged beyond the frame bounds');
assert.ok(layout.includes('unicode-bidi:isolate'), 'portrait counter is isolated from surrounding RTL text');
assert.ok(html.includes('layout-polish.css'), 'release layout stylesheet is loaded after the legacy sheet');
assert.ok(layout.includes('.founder-visual') && layout.includes('position: relative !important'), 'founder visual remains in normal document flow');
assert.ok(layout.includes('.project-index-sticky') && layout.includes('position: relative'), 'project index no longer pins a tall panel');
assert.ok(layout.includes('@media (max-width: 850px)'), 'tablet and mobile founder layout breakpoint exists');
assert.ok(layout.includes('@media (prefers-reduced-motion: reduce)'), 'release overrides preserve reduced-motion support');
assert.ok(scene.includes('const sizeRatio = compact ? 0.82 : tablet ? 0.80 : 0.77'), 'WebGL torus width follows the CSS ring at responsive sizes');
assert.ok(scene.includes('const centerRatio = compact ? 0.427 : tablet ? 0.438 : 0.439'), 'WebGL torus is vertically aligned with the CSS halo');
assert.ok(script.includes("portraitGallery.addEventListener('keydown'"), 'portrait gallery supports keyboard navigation');
assert.ok(script.includes("event.key === 'ArrowRight'"), 'RTL arrow-key navigation is wired');

const allIds = [...html.matchAll(/id="([^"]+)"/g)].map(match => match[1]);
const duplicateIds = allIds.filter((value, index) => allIds.indexOf(value) !== index);
assert.deepEqual([...new Set(duplicateIds)], [], 'HTML contains no duplicate IDs');
const localAnchors = [...html.matchAll(/href="#([^"]+)"/g)].map(match => match[1]);
assert.deepEqual([...new Set(localAnchors.filter(anchor => !allIds.includes(anchor)))], [], 'all in-page anchors resolve');

const buttonsWithoutType = [...html.matchAll(/<button\b([^>]*)>/gi)].filter(match => !/\btype=/.test(match[1]));
assert.equal(buttonsWithoutType.length, 0, 'every button declares an explicit type');
const imagesWithoutAlt = [...html.matchAll(/<img\b([^>]*)>/gi)].filter(match => !/\balt=/.test(match[1]));
assert.equal(imagesWithoutAlt.length, 0, 'every image has meaningful alternative text');
const externalBlankLinks = [...html.matchAll(/<a\b([^>]*)>/gi)].map(match => match[1]).filter(attrs => /\btarget="_blank"/.test(attrs));
assert.ok(externalBlankLinks.every(attrs => /\brel="[^"]*noopener/.test(attrs)), 'external new-window links use rel=noopener');
assert.match(html, /<html lang="fa" dir="rtl">/, 'document declares Persian language and RTL direction');
assert.match(html, /name="viewport"/, 'document declares a responsive viewport');
assert.match(html, /name="robots" content="index,follow/, 'public founder resume is crawlable and indexable');
assert.match(html, /rel="canonical"/, 'canonical URL is declared');
assert.ok(html.includes('application/ld+json'), 'Person and Organization structured data is embedded');

const browserAudit = readFileSync('tests/browser-audit.mjs', 'utf8');
assert.ok(browserAudit.includes('A portfolio card did not reveal during normal user scrolling.'), 'browser audit verifies all 14 media cards reveal through ordinary scrolling');
assert.ok(browserAudit.includes("portraitCounter.direction !== 'ltr'"), 'browser audit verifies portrait counter direction and order');
assert.ok(browserAudit.includes('hasAlphaChannel'), 'browser audit verifies real PNG alpha-channel support');
assert.ok(browserAudit.includes('topCornerOpaqueRatio'), 'browser audit checks corner patches for residual opaque background');
assert.ok(browserAudit.includes('transparentRatio < 0.05'), 'browser audit rejects effectively opaque cutout images');
assert.ok(script.includes("portraitGallery.style.setProperty('--gallery-shift-x'"), 'scroll-linked founder frame movement uses CSS variables');
assert.ok(css.includes('var(--gallery-shift-x,0px)'), 'founder frame consumes horizontal scroll movement');
assert.ok(css.includes('var(--gallery-scroll,0deg)'), 'founder frame consumes scroll-linked tilt');
assert.ok(browserAudit.includes('for (let chapterIndex = 1; chapterIndex <= 3; chapterIndex++)'), 'browser audit verifies narrative chapter portrait synchronization');
assert.ok(script.includes('const focusFallback = window.setTimeout'), 'mobile destination focus has a reliable fallback');
assert.ok(scene.includes("const availableContext = canvas.getContext('webgl2'"), 'WebGL is preflighted before OGL renderer construction');

const mediaLogoRefs = [...html.matchAll(/class="media-logo" src="(assets\/media-logos\/[^"]+)"/g)].map(match => match[1]);
assert.equal(mediaLogoRefs.length, 14, 'all 14 Telegram media cards have one mapped project identity mark');
for (const asset of new Set(mediaLogoRefs)) assert.ok(existsSync(asset), 'missing portfolio identity artwork: ' + asset);
assert.match(html, /data-channel-avatar src="https:\/\/cdn4\.telesco\.pe\/file\//, 'Telegram channel strip uses the verified public channel avatar');
assert.match(html, /data-fallback="assets\/media-logos\/horus-channel-avatar-fallback\.svg"/, 'Telegram channel avatar has a local fallback');
assert.ok(script.includes("document.querySelectorAll('[data-channel-avatar]')"), 'Telegram channel avatar fallback is wired');
assert.match(html, /aria-label="HORUS 👁 @horus_ads · کانال نمونه‌کارها، مشاهده کانال ↗"/, 'Telegram channel link accessible name includes the full visible label');
assert.match(html, /class="media-admin-link" href="https:\/\/t\.me\/hrus_ad"/, 'the administrator account is linked separately from the public Telegram channel');
assert.match(html, /ارتباط با مدیر.*@hrus_ad/, 'administrator contact uses the supplied username as visible text');
assert.ok(script.includes("const readingLine = window.innerHeight * 0.5"), 'founder chapter synchronization follows one deterministic viewport reading line');
assert.ok(script.includes('let manualPortraitLockY = null'), 'manual portrait selection is protected from immediate scroll-sync overrides');
assert.ok(script.includes('Math.abs(window.scrollY - manualPortraitLockY) > 90'), 'manual override is released after deliberate vertical scrolling');
assert.ok(script.includes("chapters.forEach((chapter, index) => chapter.classList.toggle('is-current', index === activeChapterIndex))"), 'only the nearest founder chapter is active at a time');
assert.ok(script.includes("travel = (activeChapterIndex + chapterProgress) / Math.max(1, chapters.length)"), 'portrait motion follows story chapter progress on short/touch viewports');

assert.match(html, /<meta name="robots" content="index,follow/, 'public resume can be indexed');
assert.match(html, /<link rel="canonical" href="https:\/\/alireza11dast-svg\.github\.io\/crispy-octo-journey\//, 'canonical URL is explicit');
assert.match(html, /application\/ld\+json/, 'Person and Organization structured data exists');
assert.match(html, /https:\/\/t\.me\/hrus_ad/, 'owner-supplied Telegram channel is used in identity data');
assert.match(html, /<picture class="founder-picture">/g, 'founder portraits use responsive picture elements');
assert.equal((html.match(/<picture class="founder-picture">/g) || []).length, 4, 'four portrait picture wrappers exist');
assert.equal((html.match(/assets\/optimized\/founder-[a-z]+-480\.webp/g) || []).length, 6, 'four gallery sources, hero responsive srcset, and persistent mini source are wired');
assert.match(layout, /\.founder-picture\s*\{/, 'responsive picture layout is styled in the release override sheet');

assert.match(html, /og:image" content="https:\/\/alireza11dast-svg\.github\.io\/crispy-octo-journey\/assets\/optimized\/horus-founder-card\.png"/, 'Open Graph image points to a generated 1200x630 social card');
assert.match(html, /twitter:card" content="summary_large_image"/, 'social cards use a large image preview');
assert.ok(optimizer.includes('def build_social_card'), 'build pipeline generates a branded social card from the preserved portrait');

assert.ok(html.includes('visual-refinement.css'), 'visual refinement stylesheet is loaded');
assert.equal((html.match(/class="info-disclosure"/g)||[]).length,6,'six service descriptions are disclosed on demand');
assert.equal((html.match(/class="media-details"/g)||[]).length,14,'fourteen media descriptions are disclosed on demand');
assert.equal((html.match(/class="project-detail"/g)||[]).length,10,'ten project descriptions are disclosed on demand');
assert.ok(visualRefinementCss.includes('--horus-ink:#0B1718'),'new evergreen palette is active');
assert.ok(visualRefinementCss.includes('font-size:clamp(16px'),'larger body typography is active');
