// OGL 1.0.11 shader field. A CSS gradient remains as the no-WebGL fallback.
(async () => {
  const stage = document.getElementById('horus-scene-stage');
  const canvas = document.getElementById('horus-scene');
  if (!stage || !canvas) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
  try {
    const ogl = await import('https://cdn.jsdelivr.net/npm/ogl@1.0.11/src/index.js');
    const Renderer = ogl.Renderer, Program = ogl.Program, Mesh = ogl.Mesh, Triangle = ogl.Triangle, Vec2 = ogl.Vec2;
    const renderer = new Renderer({
      canvas: canvas,
      alpha: true,
      antialias: false,
      dpr: Math.min(window.devicePixelRatio || 1, coarsePointer ? 1 : 1.35),
      powerPreference: 'low-power'
    });
    const gl = renderer.gl;
    gl.clearColor(0, 0, 0, 0);

    const vertex = [
      'attribute vec2 position;',
      'varying vec2 vUv;',
      'void main() {',
      '  vUv = position * 0.5 + 0.5;',
      '  gl_Position = vec4(position, 0.0, 1.0);',
      '}'
    ].join('\n');

    const fragment = [
      'precision highp float;',
      'varying vec2 vUv;',
      'uniform vec2 uResolution;',
      'uniform vec2 uPointer;',
      'uniform float uTime;',
      'uniform float uScroll;',
      'float hash21(vec2 p) {',
      '  p = fract(p * vec2(123.34, 456.21));',
      '  p += dot(p, p + 45.32);',
      '  return fract(p.x * p.y);',
      '}',
      'float noise(vec2 p) {',
      '  vec2 i = floor(p);',
      '  vec2 f = fract(p);',
      '  f = f * f * (3.0 - 2.0 * f);',
      '  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x), mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x), f.y);',
      '}',
      'float fbm(vec2 p) {',
      '  float value = 0.0;',
      '  float amplitude = 0.5;',
      '  for (int i = 0; i < 4; i++) { value += noise(p) * amplitude; p *= 2.02; amplitude *= 0.5; }',
      '  return value;',
      '}',
      'void main() {',
      '  float aspect = uResolution.x / max(1.0, uResolution.y);',
      '  vec2 p = (vUv - 0.5) * vec2(aspect, 1.0);',
      '  vec2 pointer = (uPointer - 0.5) * vec2(aspect, 1.0);',
      '  float time = uTime * 0.075 + uScroll * 0.42;',
      '  float n1 = fbm(p * 1.25 + vec2(time, -time * 0.68));',
      '  float n2 = fbm(p * 2.1 + vec2(-time * 0.48, time * 0.58) + n1);',
      '  vec2 warp = p + 0.19 * vec2(fbm(p * 1.45 + n2 + time * 0.22), fbm(p * 1.7 - n1 - time * 0.17));',
      '  float pointerField = exp(-length(p - pointer) * 2.2);',
      '  warp += (pointer - p) * pointerField * 0.13;',
      '  float fluid = fbm(warp * 2.25 + vec2(time * 0.18, -time * 0.12));',
      '  float copperGlow = exp(-length(warp - vec2(-0.45, 0.18)) * 2.7);',
      '  float iceGlow = exp(-length(warp - vec2(0.48, -0.22)) * 2.4);',
      '  float horizon = smoothstep(-0.62, 0.52, warp.y + (fluid - 0.5) * 0.45);',
      '  vec3 navy = vec3(0.055, 0.085, 0.145);',
      '  vec3 deep = vec3(0.075, 0.13, 0.19);',
      '  vec3 copper = vec3(0.38, 0.19, 0.14);',
      '  vec3 ice = vec3(0.22, 0.38, 0.42);',
      '  vec3 color = mix(navy, deep, horizon * 0.58 + fluid * 0.16);',
      '  color += copper * copperGlow * (0.18 + fluid * 0.12);',
      '  color += ice * iceGlow * (0.19 + fluid * 0.10);',
      '  color += vec3(0.10, 0.15, 0.18) * pointerField * 0.12;',
      '  float vignette = smoothstep(1.35, 0.18, length(p * vec2(0.78, 0.9)));',
      '  color *= 0.78 + vignette * 0.22;',
      '  color += (hash21(vUv * uResolution + uTime) - 0.5) * 0.007;',
      '  gl_FragColor = vec4(color, 0.78);',
      '}'
    ].join('\n');

    const pointer = new Vec2(0.5, 0.5);
    const program = new Program(gl, {
      vertex: vertex,
      fragment: fragment,
      transparent: true,
      uniforms: {
        uResolution: { value: new Vec2(1, 1) },
        uPointer: { value: pointer },
        uTime: { value: 0 },
        uScroll: { value: 0 }
      }
    });
    const mesh = new Mesh(gl, { geometry: new Triangle(gl), program: program });
    const updateSize = () => {
      const width = Math.max(1, window.innerWidth);
      const height = Math.max(1, window.innerHeight);
      renderer.setSize(width, height);
      program.uniforms.uResolution.value.set(width, height);
    };
    updateSize();
    window.addEventListener('resize', updateSize, { passive: true });

    let scrollRatio = 0;
    let lastFrame = 0;
    let frameId = 0;
    const frameInterval = coarsePointer ? 1000 / 24 : 1000 / 32;
    const renderFrame = (now) => {
      frameId = requestAnimationFrame(renderFrame);
      if (document.hidden || now - lastFrame < frameInterval) return;
      lastFrame = now;
      program.uniforms.uTime.value = reducedMotion ? 0 : now * 0.001;
      program.uniforms.uScroll.value = scrollRatio;
      renderer.render({ scene: mesh });
      if (reducedMotion) {
        cancelAnimationFrame(frameId);
        frameId = 0;
      }
    };

    window.addEventListener('scroll', () => {
      const range = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollRatio = Math.min(1, Math.max(0, window.scrollY / range));
    }, { passive: true });
    window.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch') return;
      pointer.set(event.clientX / Math.max(1, window.innerWidth), 1 - event.clientY / Math.max(1, window.innerHeight));
    }, { passive: true });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && !frameId) frameId = requestAnimationFrame(renderFrame);
    });
    frameId = requestAnimationFrame(renderFrame);
  } catch (error) {
    stage.classList.add('scene-fallback');
    canvas.hidden = true;
    console.warn('HORUS shader scene fallback:', error);
  }
})();