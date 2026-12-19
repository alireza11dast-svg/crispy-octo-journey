// HORUS Metal Liquid Visual Lab
// OGL 1.0.11 (Unlicense): lightweight procedural WebGL surface, no texture downloads.
(() => {
  const canvas = document.getElementById('metal-canvas');
  const stage = document.getElementById('metal-backdrop');
  const rendererStatus = document.getElementById('render-status');
  const setRendererStatus = (message, state, detail = '') => {
    if (!rendererStatus) return;
    rendererStatus.dataset.state = state;
    rendererStatus.lastChild.textContent = ' ' + message;
    rendererStatus.title = detail;
  };
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarsePointer = window.matchMedia('(pointer: coarse)').matches || window.matchMedia('(hover: none)').matches;

  const fallback = (error) => {
    if (stage) stage.classList.add('metal-fallback');
    if (canvas) canvas.hidden = true;
    const detail = error && error.message ? error.message : 'WebGL is unavailable in this browser.';
    setRendererStatus('CSS / SAFE MODE', 'fallback', detail);
  };

  const portraits = [
    {
      src: 'assets/incoming/Blue%20Japan%20Football%20Jersey%20Portrait.png',
      title: 'نمای نیم‌رخ / لباس آبی',
      label: '01 / BLUE JAPAN',
      alt: 'پرتره بنیان‌گذار HORUS با پیراهن آبی تیم ملی ژاپن، نمای نیم‌رخ'
    },
    {
      src: 'assets/incoming/Slicked-Back%20Bearded%20Man%20in%20Green%20Polo.png',
      title: 'نمای نیم‌رخ / لباس سبز و عینک',
      label: '02 / OLIVE GREEN',
      alt: 'پرتره بنیان‌گذار HORUS با عینک و پولوشرت سبز زیتونی، نمای نیم‌رخ'
    },
    {
      src: 'assets/incoming/Bearded%20Man%20Portrait%20Cutout.png',
      title: 'نمای روبه‌رو / لباس مشکی',
      label: '03 / BLACK PORTRAIT',
      alt: 'پرتره روبه‌روی بنیان‌گذار HORUS با تی‌شرت مشکی'
    }
  ];

  const image = document.getElementById('founder-portrait');
  const title = document.getElementById('portrait-title');
  const label = document.getElementById('portrait-photo-label');
  const counter = document.getElementById('portrait-counter');
  const choices = Array.from(document.querySelectorAll('[data-portrait]'));
  const next = document.getElementById('portrait-next');
  let activeIndex = 0;
  let switching = false;

  const showPortrait = (index) => {
    const nextIndex = (index + portraits.length) % portraits.length;
    const item = portraits[nextIndex];
    if (!image || !title || !label || !counter || !item || switching) return;
    if (nextIndex === activeIndex && image.classList.contains('is-active')) return;

    switching = true;
    const preloader = new Image();
    preloader.decoding = 'async';
    preloader.onload = () => {
      image.classList.remove('is-active');
      window.setTimeout(() => {
        image.src = item.src;
        image.alt = item.alt;
        title.textContent = item.title;
        label.textContent = item.label;
        counter.innerHTML = String(nextIndex + 1).padStart(2, '0') + ' <b>/</b> 03';
        image.classList.add('is-active');
        activeIndex = nextIndex;
        choices.forEach((button, i) => {
          const selected = i === activeIndex;
          button.classList.toggle('is-selected', selected);
          button.setAttribute('aria-pressed', String(selected));
        });
        switching = false;
      }, reduceMotion ? 0 : 90);
    };
    preloader.onerror = () => {
      switching = false;
      console.error('HORUS portrait could not be loaded:', item.src);
    };
    preloader.src = item.src;
  };

  choices.forEach((button) => {
    button.addEventListener('click', () => showPortrait(Number(button.dataset.portrait)));
  });
  if (next) next.addEventListener('click', () => showPortrait(activeIndex + 1));
  document.addEventListener('keydown', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowLeft') showPortrait(activeIndex + 1);
    if (event.key === 'ArrowRight') showPortrait(activeIndex - 1);
  });

  // Preserve native vertical scrolling. Scroll changes only the shader's phase.
  const setupShader = async () => {
    try {
      const ogl = await import('https://cdn.jsdelivr.net/npm/ogl@1.0.11/src/index.js');
      const { Renderer, Program, Mesh, Triangle, Vec2 } = ogl;
      const renderer = new Renderer({
        canvas,
        alpha: false,
        antialias: false,
        dpr: Math.min(window.devicePixelRatio || 1, coarsePointer ? 1 : 1.25),
        powerPreference: 'low-power'
      });
      const gl = renderer.gl;
      if (!gl || gl.isContextLost()) throw new Error('WebGL context could not be created.');
      gl.clearColor(0.035, 0.05, 0.065, 1);

      const vertex = `
        attribute vec2 position;
        varying vec2 vUv;
        void main() {
          vUv = position * 0.5 + 0.5;
          gl_Position = vec4(position, 0.0, 1.0);
        }
      `;

      const fragment = `
        precision mediump float;
        varying vec2 vUv;
        uniform vec2 uResolution;
        uniform vec2 uPointer;
        uniform float uTime;
        uniform float uScroll;

        float hash21(vec2 p) {
          p = fract(p * vec2(123.34, 456.21));
          p += dot(p, p + 45.32);
          return fract(p.x * p.y);
        }
        float noise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
            mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
            f.y
          );
        }
        float fbm(vec2 p) {
          float value = 0.0;
          float amp = 0.5;
          for (int i = 0; i < 4; i++) {
            value += noise(p) * amp;
            p = p * 2.03 + 0.07;
            amp *= 0.5;
          }
          return value;
        }
        float surfaceHeight(vec2 p, float t) {
          vec2 warp = p;
          float broad = fbm(p * 1.35 + vec2(t * 0.12, -t * 0.08));
          warp += 0.20 * vec2(
            fbm(p * 1.8 + broad + t * 0.11),
            fbm(p * 1.55 - broad - t * 0.09)
          );
          float field = fbm(warp * 2.2 + vec2(-t * 0.09, t * 0.07));
          float ridges = sin(warp.x * 4.1 + sin(warp.y * 3.0 + t * 0.17) * 0.82 + field * 3.1);
          float longWave = sin((warp.x * 0.85 - warp.y * 0.62) * 2.4 + t * 0.16);
          return field * 0.62 + ridges * 0.115 + longWave * 0.055;
        }
        void main() {
          float aspect = uResolution.x / max(1.0, uResolution.y);
          vec2 p = (vUv - 0.5) * vec2(aspect, 1.0);
          vec2 pointer = (uPointer - 0.5) * vec2(aspect, 1.0);
          float t = uTime * 0.26 + uScroll * 2.15;

          float influence = exp(-length(p - pointer) * 1.5);
          vec2 displaced = p + (pointer - p) * influence * 0.055;
          float h = surfaceHeight(displaced, t);
          float eps = 0.0045;
          float hx = surfaceHeight(displaced + vec2(eps, 0.0), t) - surfaceHeight(displaced - vec2(eps, 0.0), t);
          float hy = surfaceHeight(displaced + vec2(0.0, eps), t) - surfaceHeight(displaced - vec2(0.0, eps), t);
          vec3 normal = normalize(vec3(-hx * 18.0, -hy * 18.0, 1.0));

          vec3 viewDir = vec3(0.0, 0.0, 1.0);
          vec3 lightA = normalize(vec3(-0.48, 0.56, 0.68));
          vec3 lightB = normalize(vec3(0.68, -0.28, 0.69));
          vec3 lightC = normalize(vec3(0.08, 0.94, 0.34));
          float diffuseA = max(dot(normal, lightA), 0.0);
          float diffuseB = max(dot(normal, lightB), 0.0);
          float specA = pow(max(dot(reflect(-lightA, normal), viewDir), 0.0), 34.0);
          float specB = pow(max(dot(reflect(-lightB, normal), viewDir), 0.0), 58.0);
          float specC = pow(max(dot(reflect(-lightC, normal), viewDir), 0.0), 84.0);
          float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 2.8);

          vec3 deep = vec3(0.018, 0.030, 0.043);
          vec3 graphite = vec3(0.105, 0.145, 0.158);
          vec3 copper = vec3(0.56, 0.235, 0.145);
          vec3 teal = vec3(0.105, 0.42, 0.43);
          vec3 silver = vec3(0.56, 0.68, 0.66);

          float metalBand = smoothstep(-0.12, 0.52, h + normal.y * 0.10);
          vec3 color = mix(deep, graphite, metalBand * 0.72);
          color += copper * (specA * 0.55 + diffuseA * 0.045);
          color += teal * (specB * 0.50 + diffuseB * 0.07);
          color += silver * (specC * 0.42 + fresnel * 0.08);
          color += vec3(0.13, 0.055, 0.035) * smoothstep(0.30, 0.75, h) * 0.18;

          float grain = hash21(vUv * uResolution * 0.7 + uTime) - 0.5;
          color += grain * 0.008;
          float vignette = smoothstep(1.05, 0.18, length(p * vec2(0.72, 0.92)));
          color *= 0.64 + vignette * 0.36;
          float centerShade = smoothstep(1.15, 0.18, length(p * vec2(0.8, 1.0)));
          color *= 0.84 + centerShade * 0.16;
          gl_FragColor = vec4(color, 1.0);
        }
      `;

      const pointer = new Vec2(0.5, 0.5);
      const uniforms = {
        uResolution: { value: new Vec2(1, 1) },
        uPointer: { value: pointer },
        uTime: { value: 0 },
        uScroll: { value: 0 }
      };
      const program = new Program(gl, { vertex, fragment, uniforms });
      const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });
      const resize = () => {
        const width = Math.max(1, window.innerWidth);
        const height = Math.max(1, window.innerHeight);
        renderer.setSize(width, height);
        uniforms.uResolution.value.set(width, height);
        if (reduceMotion) renderer.render({ scene: mesh });
      };
      resize();
      renderer.render({ scene: mesh });
      const renderError = gl.getError();
      if (renderError !== gl.NO_ERROR) throw new Error('WebGL render error: ' + renderError);
      setRendererStatus('WEBGL / ACTIVE', 'active');

      let pageScroll = 0;
      const updateScroll = () => {
        const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        pageScroll = Math.min(1, Math.max(0, window.scrollY / max));
        if (reduceMotion) return;
      };
      window.addEventListener('scroll', updateScroll, { passive: true });
      window.addEventListener('resize', resize, { passive: true });
      updateScroll();

      if (!coarsePointer && !reduceMotion) {
        window.addEventListener('pointermove', (event) => {
          if (event.pointerType === 'touch') return;
          pointer.set(
            Math.min(1, Math.max(0, event.clientX / Math.max(1, window.innerWidth))),
            1 - Math.min(1, Math.max(0, event.clientY / Math.max(1, window.innerHeight)))
          );
        }, { passive: true });
      }

      if (reduceMotion) {
        renderer.render({ scene: mesh });
        return;
      }

      let frame = 0;
      let last = 0;
      let visible = true;
      const interval = coarsePointer ? 1000 / 24 : 1000 / 30;
      const draw = (now) => {
        frame = 0;
        if (document.hidden || !visible) return;
        if (now - last >= interval) {
          last = now;
          uniforms.uTime.value = now * 0.001;
          uniforms.uScroll.value = pageScroll;
          renderer.render({ scene: mesh });
        }
        frame = requestAnimationFrame(draw);
      };
      const start = () => {
        if (!frame && !document.hidden && visible) frame = requestAnimationFrame(draw);
      };
      document.addEventListener('visibilitychange', () => {
        if (document.hidden && frame) {
          cancelAnimationFrame(frame);
          frame = 0;
        } else start();
      });
      const observer = new IntersectionObserver((entries) => {
        visible = entries.some((entry) => entry.isIntersecting);
        if (visible) start();
        else if (frame) {
          cancelAnimationFrame(frame);
          frame = 0;
        }
      }, { threshold: 0.01 });
      observer.observe(stage);
      start();
    } catch (error) {
      console.error('HORUS metal liquid WebGL fallback:', error);
      fallback(error);
    }
  };

  setupShader();
  if (image && image.complete && image.naturalWidth === 0) {
    image.addEventListener('error', () => console.error('HORUS initial portrait failed to load.'));
  }
})();
