import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const html = readFileSync('metal-liquid-preview.html', 'utf8');
const css = readFileSync('metal-liquid-preview.css', 'utf8');
const js = readFileSync('metal-liquid-preview.js', 'utf8');

const requiredAssets = [
  'assets/incoming/Blue Japan Football Jersey Portrait.png',
  'assets/incoming/Slicked-Back Bearded Man in Green Polo.png',
  'assets/incoming/Bearded Man Portrait Cutout.png'
];

assert.match(html, /id="metal-canvas"/, 'preview canvas exists');
assert.match(html, /id="render-status"/, 'live renderer status exists');
assert.match(html, /id="portrait-window"/, 'portrait frame exists');
assert.match(html, /data-portrait="0"/, 'portrait control 1 exists');
assert.match(html, /data-portrait="1"/, 'portrait control 2 exists');
assert.match(html, /data-portrait="2"/, 'portrait control 3 exists');

for (const asset of requiredAssets) {
  assert.ok(existsSync(asset), `missing preview portrait: ${asset}`);
  assert.ok(html.includes(encodeURI(asset).replaceAll('#', '%23').replaceAll("'", '%27').replaceAll('"', '%22')) ||
    js.includes(encodeURI(asset).replaceAll('#', '%23').replaceAll("'", '%27').replaceAll('"', '%22')) ||
    html.includes(asset.split('/').pop().replaceAll(' ', '%20')) ||
    js.includes(asset.split('/').pop().replaceAll(' ', '%20')),
    `portrait is not referenced by preview: ${asset}`);
}

assert.match(js, /ogl@1\.0\.11/, 'OGL version is pinned');
assert.match(js, /prefers-reduced-motion/, 'reduced-motion preference is handled');
assert.match(js, /IntersectionObserver/, 'off-screen rendering is paused');
assert.match(js, /visibilitychange/, 'hidden-tab rendering is paused');
assert.match(js, /pointermove/, 'desktop pointer interaction exists');
assert.match(js, /ArrowLeft/, 'keyboard portrait navigation exists');
assert.match(js, /preloader\.onerror/, 'portrait load failure is handled');
assert.match(js, /metal-fallback/, 'CSS fallback exists');
assert.match(css, /@media\(max-width:760px\)/, 'tablet/mobile responsive rules exist');
assert.match(css, /@media\(max-width:420px\)/, 'small mobile responsive rules exist');
assert.match(css, /@media\(prefers-reduced-motion:reduce\)/, 'reduced-motion styles exist');
assert.match(css, /object-fit:contain/, 'portraits are not cropped');
assert.match(css, /metal-fallback-flow/, 'metallic CSS fallback exists');
assert.match(css, /metal-fallback-ribbons/, 'fallback liquid ribbons exist');
assert.match(js, /WEBGL \/ ACTIVE/, 'WebGL active state is announced');
assert.match(js, /CSS \/ SAFE MODE/, 'CSS fallback state is announced');
console.log('Metal Liquid Visual Lab: all static, responsive, accessibility, and asset checks passed.');
