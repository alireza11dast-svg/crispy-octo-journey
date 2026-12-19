// HORUS static premium textured backdrop.
// A single Canvas 2D draw on load/resize: no pointer, scroll, or animation listeners.
(() => {
  const stage = document.getElementById('horus-scene-stage');
  const canvas = document.getElementById('horus-scene');
  if (!stage || !canvas) return;

  const status = document.getElementById('horus-scene-status');
  const setRenderState = (state, message) => {
    stage.dataset.renderState = state;
    document.documentElement.dataset.horusRenderer = state;
    if (status) status.textContent = message;
  };

  stage.classList.add('scene-css-ready');
  const context = canvas.getContext('2d', { alpha: false, desynchronized: true });
  if (!context) {
    stage.classList.add('scene-fallback');
    canvas.hidden = true;
    setRenderState('fallback', 'پس‌زمینه بافت‌دار جایگزین فعال است.');
    return;
  }

  // One small deterministic grain tile is generated once and reused.
  const tile = document.createElement('canvas');
  tile.width = 192;
  tile.height = 192;
  const tileContext = tile.getContext('2d');
  const pixels = tileContext.createImageData(tile.width, tile.height);
  let seed = 0x484f5255;
  const random = () => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return (seed >>> 0) / 4294967295;
  };
  for (let i = 0; i < pixels.data.length; i += 4) {
    const grain = Math.round(112 + random() * 31);
    pixels.data[i] = grain;
    pixels.data[i + 1] = grain + 2;
    pixels.data[i + 2] = grain;
    pixels.data[i + 3] = 255;
  }
  tileContext.putImageData(pixels, 0, 0);
  const grainPattern = context.createPattern(tile, 'repeat');

  const draw = () => {
    const width = Math.max(1, window.innerWidth);
    const height = Math.max(1, window.innerHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    context.setTransform(dpr, 0, 0, dpr, 0, 0);

    context.fillStyle = '#081211';
    context.fillRect(0, 0, width, height);

    const jade = context.createRadialGradient(width * .18, height * .22, 0, width * .18, height * .22, Math.max(width, height) * .72);
    jade.addColorStop(0, 'rgba(24,78,64,.48)');
    jade.addColorStop(.48, 'rgba(13,43,37,.22)');
    jade.addColorStop(1, 'rgba(8,18,17,0)');
    context.fillStyle = jade;
    context.fillRect(0, 0, width, height);

    const bronze = context.createRadialGradient(width * .84, height * .72, 0, width * .84, height * .72, Math.max(width, height) * .56);
    bronze.addColorStop(0, 'rgba(111,73,43,.23)');
    bronze.addColorStop(.5, 'rgba(49,39,29,.11)');
    bronze.addColorStop(1, 'rgba(8,18,17,0)');
    context.fillStyle = bronze;
    context.fillRect(0, 0, width, height);

    if (grainPattern) {
      context.save();
      context.globalAlpha = .115;
      context.globalCompositeOperation = 'soft-light';
      context.fillStyle = grainPattern;
      context.fillRect(0, 0, width, height);
      context.restore();
    }

    context.save();
    context.globalAlpha = .035;
    context.strokeStyle = '#b7c8bb';
    context.lineWidth = .55;
    for (let x = 0; x < width; x += 54) {
      context.beginPath(); context.moveTo(x, 0); context.lineTo(x, height); context.stroke();
    }
    for (let y = 0; y < height; y += 54) {
      context.beginPath(); context.moveTo(0, y); context.lineTo(width, y); context.stroke();
    }
    context.restore();

    const vignette = context.createRadialGradient(width * .5, height * .42, Math.min(width, height) * .18, width * .5, height * .48, Math.max(width, height) * .76);
    vignette.addColorStop(0, 'rgba(0,0,0,0)');
    vignette.addColorStop(1, 'rgba(0,0,0,.48)');
    context.fillStyle = vignette;
    context.fillRect(0, 0, width, height);
  };

  let resizeFrame = 0;
  const resize = () => {
    if (resizeFrame) cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(() => { resizeFrame = 0; draw(); });
  };
  draw();
  setRenderState('active', 'پس‌زمینه تیره با بافت ثابت و سبک فعال است.');
  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('scroll', updateScroll, { passive: true });
})();
