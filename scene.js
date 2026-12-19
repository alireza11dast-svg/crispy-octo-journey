// HORUS global liquid-metal environment
// OGL 1.0.11 — pinned, zero-dependency WebGL renderer; portrait identity stays in original PNGs.
(async () => {
  const stage = document.getElementById('horus-scene-stage');
  const canvas = document.getElementById('horus-scene');
  if (!stage || !canvas) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarsePointer = window.matchMedia('(pointer: coarse)').matches || window.matchMedia('(hover: none)').matches;
  const rendererStatus = document.getElementById('horus-scene-status');
  const setRenderState = (state, message) => {
    stage.dataset.renderState = state;
    document.documentElement.dataset.horusRenderer = state;
    if (rendererStatus) rendererStatus.textContent = message;
  };
  stage.classList.add('scene-css-ready');
  const fallback = (error) => {
    stage.classList.add('scene-fallback');
    canvas.hidden = true;
    setRenderState('fallback', 'پس‌زمینه سه‌بعدی روی این دستگاه در دسترس نبود؛ حالت جایگزین فعال است.');
    if (error) console.warn('HORUS liquid-metal fallback:', error);
  };

  try {
    const contextAttributes = {
      alpha: false,
      depth: true,
      stencil: false,
      antialias: !coarsePointer,
      premultipliedAlpha: false,
      preserveDrawingBuffer: false,
      powerPreference: coarsePointer ? 'low-power' : 'high-performance'
    };
    // OGL logs console.error before throwing when getContext() fails.
    // Probe the same canvas first so unsupported browsers reach the CSS fallback silently.
    const availableContext = canvas.getContext('webgl2', contextAttributes) ||
      canvas.getContext('webgl', contextAttributes);
    if (!availableContext || availableContext.isContextLost()) {
      fallback();
      return;
    }

    const ogl = await import('https://cdn.jsdelivr.net/npm/ogl@1.0.11/src/index.js');
    const { Renderer, Camera, Transform, Geometry, Program, Mesh, Vec2 } = ogl;

    const renderer = new Renderer({
      canvas,
      alpha: contextAttributes.alpha,
      depth: contextAttributes.depth,
      stencil: contextAttributes.stencil,
      antialias: contextAttributes.antialias,
      premultipliedAlpha: contextAttributes.premultipliedAlpha,
      preserveDrawingBuffer: contextAttributes.preserveDrawingBuffer,
      dpr: Math.min(window.devicePixelRatio || 1, coarsePointer ? 1.15 : 1.65),
      powerPreference: contextAttributes.powerPreference
    });
    const gl = renderer.gl;
    if (!gl || gl.isContextLost()) throw new Error('WebGL context is unavailable.');
    gl.clearColor(0.025, 0.039, 0.047, 1);

    // Dense indexed plane: actual displaced vertices create spatial surface depth.
    const columns = coarsePointer ? 118 : 176;
    const rows = coarsePointer ? 78 : 112;
    const planeWidth = 10.8;
    const planeHeight = 7.0;
    const positions = new Float32Array((columns + 1) * (rows + 1) * 3);
    const uvs = new Float32Array((columns + 1) * (rows + 1) * 2);
    const indices = new Uint16Array(columns * rows * 6);
    let vertex = 0;
    for (let y = 0; y <= rows; y++) {
      for (let x = 0; x <= columns; x++) {
        const u = x / columns;
        const v = y / rows;
        positions[vertex * 3] = (u - 0.5) * planeWidth;
        positions[vertex * 3 + 1] = (v - 0.5) * planeHeight;
        positions[vertex * 3 + 2] = 0;
        uvs[vertex * 2] = u;
        uvs[vertex * 2 + 1] = v;
        vertex++;
      }
    }
    let index = 0;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < columns; x++) {
        const a = y * (columns + 1) + x;
        const b = a + 1;
        const c = a + columns + 1;
        const d = c + 1;
        // Counter-clockwise winding keeps the liquid surface front-facing
        // for OGL's default back-face culling when viewed from the +Z camera.
        indices[index++] = a; indices[index++] = b; indices[index++] = c;
        indices[index++] = b; indices[index++] = d; indices[index++] = c;
      }
    }

    const geometry = new Geometry(gl, {
      position: { size: 3, data: positions },
      uv: { size: 2, data: uvs },
      index: { data: indices }
    });

    const vertexShader = `
      precision highp float;
      attribute vec3 position;
      attribute vec2 uv;
      uniform mat4 modelViewMatrix;
      uniform mat4 projectionMatrix;
      uniform float uTime;
      uniform float uScroll;
      uniform vec2 uPointer;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPosition;
      varying float vHeight;
      varying float vRidge;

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
        float amp = 0.52;
        for (int i = 0; i < 5; i++) {
          value += noise(p) * amp;
          p = p * 2.02 + vec2(13.7, 7.3);
          amp *= 0.48;
        }
        return value;
      }
      float surfaceHeight(vec2 p, float t) {
        vec2 flow = p;
        float broad = fbm(p * 0.78 + vec2(t * 0.10, -t * 0.07));
        flow += 0.36 * vec2(
          fbm(p * 1.08 + broad + vec2(t * 0.08, -t * 0.04)),
          fbm(p * 0.94 - broad + vec2(-t * 0.05, t * 0.09))
        );
        float fine = fbm(flow * 2.0 + vec2(-t * 0.12, t * 0.08));
        float folds = sin(flow.x * 2.45 + sin(flow.y * 2.1 + t * 0.12) * 1.25 + fine * 3.8);
        float longWave = sin((flow.x * 0.75 - flow.y * 0.6) * 1.75 + t * 0.18);
        return (fine - 0.48) * 0.72 + folds * 0.13 + longWave * 0.085;
      }

      void main() {
        float t = uTime * 0.22 + uScroll * 2.5;
        vec2 p = position.xy;
        float pointerInfluence = exp(-length(p - uPointer) * 0.72);
        vec2 deformed = p + (uPointer - p) * pointerInfluence * 0.10;
        float height = surfaceHeight(deformed, t);

        float e = 0.012;
        float dx = surfaceHeight(deformed + vec2(e, 0.0), t) - surfaceHeight(deformed - vec2(e, 0.0), t);
        float dy = surfaceHeight(deformed + vec2(0.0, e), t) - surfaceHeight(deformed - vec2(0.0, e), t);
        vec3 objectNormal = normalize(vec3(-dx * 0.46 / (2.0 * e), -dy * 0.46 / (2.0 * e), 1.0));

        vec3 displaced = position;
        displaced.xy = deformed;
        displaced.z += height * 0.46;

        vec4 mvPosition = modelViewMatrix * vec4(displaced, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        vUv = uv;
        vNormal = normalize(mat3(modelViewMatrix) * objectNormal);
        vViewPosition = -mvPosition.xyz;
        vHeight = height;
        vRidge = 0.5 + 0.5 * sin(deformed.x * 2.45 + sin(deformed.y * 2.1 + t * 0.12) * 1.25 + height * 6.0);
      }
    `;

    const fragmentShader = `
      precision highp float;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPosition;
      varying float vHeight;
      varying float vRidge;
      uniform vec2 uResolution;
      uniform float uTime;
      uniform float uScroll;

      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(vViewPosition);
        vec3 L1 = normalize(vec3(-0.54, 0.68, 0.92));
        vec3 L2 = normalize(vec3(0.78, -0.22, 0.72));
        vec3 L3 = normalize(vec3(0.10, 0.94, 0.42));

        float ndl1 = max(dot(N, L1), 0.0);
        float ndl2 = max(dot(N, L2), 0.0);
        float roughness = mix(0.22, 0.42, vRidge);
        float exponent = mix(82.0, 24.0, roughness);
        float spec1 = pow(max(dot(reflect(-L1, N), V), 0.0), exponent);
        float spec2 = pow(max(dot(reflect(-L2, N), V), 0.0), exponent * 0.72);
        float spec3 = pow(max(dot(reflect(-L3, N), V), 0.0), exponent * 1.2);
        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0);

        vec3 deep = vec3(0.012, 0.022, 0.030);
        vec3 graphite = vec3(0.074, 0.105, 0.112);
        vec3 steel = vec3(0.24, 0.34, 0.34);
        vec3 copper = vec3(0.58, 0.255, 0.15);
        vec3 teal = vec3(0.10, 0.47, 0.46);
        vec3 pearl = vec3(0.58, 0.70, 0.68);

        float heightMask = smoothstep(-0.34, 0.32, vHeight + N.y * 0.08);
        vec3 base = mix(deep, graphite, heightMask * 0.84);
        base = mix(base, steel, smoothstep(0.48, 0.88, vRidge) * 0.23);
        vec3 reflection = mix(teal, copper, smoothstep(-0.48, 0.68, N.x + N.y * 0.32));
        reflection = mix(reflection, pearl, fresnel * 0.55);

        // Broad, readable metallic lighting: preserve the sculpted liquid surface
        // while avoiding the near-black result of narrow specular-only highlights.
        vec3 ambientMetal = mix(vec3(0.035, 0.075, 0.085), vec3(0.12, 0.19, 0.20), heightMask);
        vec3 color = ambientMetal * (0.78 + ndl1 * 0.24 + ndl2 * 0.16);
        color += graphite * (0.16 + heightMask * 0.12);
        // Wider diffuse reflections keep copper and teal readable beyond tiny specular points.
        color += copper * (0.10 + spec1 * 1.42 + ndl1 * 0.29);
        color += teal * (0.08 + spec2 * 1.38 + ndl2 * 0.25);
        color += pearl * (spec3 * 1.15 + fresnel * 0.30);

        float foldedLine = pow(1.0 - abs(sin(vUv.x * 21.0 + vUv.y * 13.0 + vHeight * 17.0 + uTime * 0.07)), 18.0);
        float broadRidge = smoothstep(0.36, 0.82, vRidge) * (0.42 + 0.58 * heightMask);
        vec3 alloy = mix(teal, copper, smoothstep(-0.42, 0.58, N.x + N.y * 0.30));
        color += alloy * (0.15 + broadRidge * 0.34);
        color += reflection * foldedLine * 0.16;
        float brushed = 0.5 + 0.5 * sin(vUv.x * 410.0 + vUv.y * 165.0 + vHeight * 19.0);
        color += vec3(0.20, 0.24, 0.23) * brushed * 0.022;

        vec2 centered = vUv - 0.5;
        float vignette = smoothstep(0.92, 0.08, length(centered * vec2(1.0, 0.82)));
        color *= 0.84 + vignette * 0.16;
        float sideFade = smoothstep(1.08, 0.22, abs(centered.x) * 1.18);
        color *= 0.88 + sideFade * 0.12;
        float grain = fract(sin(dot(vUv * uResolution + uTime, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
        color += grain * 0.004;
        gl_FragColor = vec4(color, 1.0);
      }
    `;

    const camera = new Camera(gl, { fov: 38, near: 0.1, far: 80 });
    camera.position.z = 8.0;
    const scene = new Transform();
    const pointer = { x: 0, y: 0 };
    const uniforms = {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uPointer: { value: new Vec2(0, 0) },
      uResolution: { value: new Vec2(1, 1) }
    };
    const program = new Program(gl, { vertex: vertexShader, fragment: fragmentShader, uniforms });
    const mesh = new Mesh(gl, { geometry, program });
    mesh.setParent(scene);

    // A real indexed torus is rendered in the same WebGL scene behind the transparent portrait.
    const makeTorusGeometry = (majorSegments = 192, tubeSegments = 40, majorRadius = 1.0, tubeRadius = 0.036) => {
      const ringPositions = new Float32Array((majorSegments + 1) * (tubeSegments + 1) * 3);
      const ringNormals = new Float32Array((majorSegments + 1) * (tubeSegments + 1) * 3);
      const ringUvs = new Float32Array((majorSegments + 1) * (tubeSegments + 1) * 2);
      const ringIndices = new Uint16Array(majorSegments * tubeSegments * 6);
      let v = 0;
      for (let i = 0; i <= majorSegments; i++) {
        const u = (i / majorSegments) * Math.PI * 2;
        for (let j = 0; j <= tubeSegments; j++) {
          const a = (j / tubeSegments) * Math.PI * 2;
          const nx = Math.cos(a) * Math.cos(u);
          const ny = Math.cos(a) * Math.sin(u);
          const nz = Math.sin(a);
          ringPositions.set([
            (majorRadius + tubeRadius * Math.cos(a)) * Math.cos(u),
            (majorRadius + tubeRadius * Math.cos(a)) * Math.sin(u),
            tubeRadius * Math.sin(a)
          ], v * 3);
          ringNormals.set([nx, ny, nz], v * 3);
          ringUvs.set([i / majorSegments, j / tubeSegments], v * 2);
          v++;
        }
      }
      let k = 0;
      for (let i = 0; i < majorSegments; i++) {
        for (let j = 0; j < tubeSegments; j++) {
          const a = i * (tubeSegments + 1) + j;
          const b = a + tubeSegments + 1;
          ringIndices[k++] = a; ringIndices[k++] = b; ringIndices[k++] = a + 1;
          ringIndices[k++] = a + 1; ringIndices[k++] = b; ringIndices[k++] = b + 1;
        }
      }
      return new Geometry(gl, {
        position: { size: 3, data: ringPositions },
        normal: { size: 3, data: ringNormals },
        uv: { size: 2, data: ringUvs },
        index: { data: ringIndices }
      });
    };

    const portalVertex = `
      precision highp float;
      attribute vec3 position;
      attribute vec3 normal;
      attribute vec2 uv;
      uniform mat4 modelViewMatrix;
      uniform mat4 projectionMatrix;
      varying vec3 vNormal;
      varying vec3 vViewPosition;
      varying vec2 vUv;
      void main() {
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        vNormal = normalize(mat3(modelViewMatrix) * normal);
        vViewPosition = -mvPosition.xyz;
        vUv = uv;
      }
    `;
    const portalFragment = `
      precision highp float;
      varying vec3 vNormal;
      varying vec3 vViewPosition;
      varying vec2 vUv;
      uniform float uTime;
      uniform float uOpacity;
      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(vViewPosition);
        vec3 L1 = normalize(vec3(-0.45, 0.74, 0.88));
        vec3 L2 = normalize(vec3(0.82, -0.25, 0.72));
        float diffuse1 = max(dot(N, L1), 0.0);
        float diffuse2 = max(dot(N, L2), 0.0);
        float spec1 = pow(max(dot(reflect(-L1, N), V), 0.0), 52.0);
        float spec2 = pow(max(dot(reflect(-L2, N), V), 0.0), 32.0);
        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.8);
        vec3 copper = vec3(0.86, 0.39, 0.23);
        vec3 teal = vec3(0.15, 0.68, 0.67);
        vec3 silver = vec3(0.88, 0.94, 0.90);
        float sweep = smoothstep(0.04, 0.96, fract(vUv.x + uTime * 0.012));
        vec3 alloy = mix(copper, teal, smoothstep(0.12, 0.88, vUv.x + 0.12 * sin(uTime * 0.18)));
        vec3 color = alloy * (0.22 + diffuse1 * 0.24 + diffuse2 * 0.12);
        color += copper * spec1 * 0.74;
        color += teal * spec2 * 0.62;
        color += silver * fresnel * 0.34;
        color += silver * sweep * pow(max(dot(N, normalize(L1 + L2)), 0.0), 14.0) * 0.035;
        gl_FragColor = vec4(color, uOpacity * (0.78 + fresnel * 0.22));
      }
    `;
    const portalUniforms = {
      uTime: { value: 0 },
      uOpacity: { value: 0 }
    };
    const portalProgram = new Program(gl, {
      vertex: portalVertex,
      fragment: portalFragment,
      uniforms: portalUniforms,
      transparent: true,
      depthWrite: false,
      cullFace: null
    });
    const portalMesh = new Mesh(gl, {
      geometry: makeTorusGeometry(),
      program: portalProgram,
      renderOrder: 2,
      frustumCulled: false
    });
    portalMesh.setParent(scene);
    portalMesh.position.z = 0.72;
    portalMesh.rotation.x = 0.24;
    portalMesh.rotation.z = -0.22;

    const founderFrame = document.getElementById('founder-portrait-frame');
    const updatePortraitPortal = () => {
      if (!founderFrame) {
        portalUniforms.uOpacity.value = 0;
        return;
      }
      const rect = founderFrame.getBoundingClientRect();
      const visibleHeight = Math.max(0, Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0));
      const visibility = Math.min(1, visibleHeight / Math.max(1, rect.height));
      const width = Math.max(1, window.innerWidth);
      const height = Math.max(1, window.innerHeight);
      const distance = Math.max(0.1, camera.position.z - portalMesh.position.z);
      const viewHeight = 2 * Math.tan((camera.fov * Math.PI / 180) * 0.5) * distance;
      const viewWidth = viewHeight * (width / height);
      const worldPerPixel = viewWidth / width;
      const centerX = rect.left + rect.width * 0.5;
      const compact = width <= 600;
      const tablet = width <= 850;
      const sizeRatio = compact ? 0.82 : tablet ? 0.80 : 0.77;
      const centerRatio = compact ? 0.427 : tablet ? 0.438 : 0.439;
      const centerY = rect.top + rect.height * centerRatio;
      portalMesh.position.x = ((centerX / width) - 0.5) * viewWidth;
      portalMesh.position.y = (0.5 - (centerY / height)) * viewHeight;
      const diameter = Math.max(0, rect.width * sizeRatio) * worldPerPixel;
      const scale = diameter * 0.5;
      portalMesh.scale.set(scale, scale, scale);
      portalMesh.rotation.x = 0.22;
      portalMesh.rotation.z = -0.22;
      portalUniforms.uOpacity.value = Math.min(0.94, visibility * 0.94);
    };

    const resize = () => {
      const width = Math.max(1, window.innerWidth);
      const height = Math.max(1, window.innerHeight);
      renderer.setSize(width, height);
      camera.perspective({ aspect: width / height, fov: coarsePointer ? 44 : 38, near: 0.1, far: 80 });
      const dpr = Math.min(window.devicePixelRatio || 1, coarsePointer ? 1.15 : 1.65);
      uniforms.uResolution.value.set(width * dpr, height * dpr);
      updatePortraitPortal();
      if (reducedMotion) renderer.render({ scene, camera });
    };
    resize();
    renderer.render({ scene, camera });
    const firstRenderError = gl.getError();
    if (firstRenderError !== gl.NO_ERROR) throw new Error('Initial liquid-metal render failed: ' + firstRenderError);
    canvas.hidden = false;
    setRenderState('active', 'پس‌زمینه سه‌بعدی فلز مایع فعال است.');

    let scrollRatio = 0;
    const updateScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollRatio = Math.min(1, Math.max(0, window.scrollY / max));
      stage.style.setProperty('--horus-scroll', scrollRatio.toFixed(4));
      stage.style.setProperty('--horus-scroll-shift', (-48 * scrollRatio).toFixed(1) + 'px');
      updatePortraitPortal();
    };
    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', resize, { passive: true });

    if (!coarsePointer && !reducedMotion) {
      window.addEventListener('pointermove', (event) => {
        if (event.pointerType === 'touch') return;
        const aspect = window.innerWidth / Math.max(1, window.innerHeight);
        pointer.x = ((event.clientX / Math.max(1, window.innerWidth)) - 0.5) * Math.min(10.0, 5.5 * aspect);
        pointer.y = (0.5 - event.clientY / Math.max(1, window.innerHeight)) * 6.2;
        const nx = event.clientX / Math.max(1, window.innerWidth) - 0.5;
        const ny = event.clientY / Math.max(1, window.innerHeight) - 0.5;
        stage.style.setProperty('--horus-pointer-x', (nx * 100 + 50).toFixed(1) + '%');
        stage.style.setProperty('--horus-pointer-y', (ny * 100 + 50).toFixed(1) + '%');
        stage.style.setProperty('--horus-shift-x', (-nx * 22).toFixed(1) + 'px');
        stage.style.setProperty('--horus-inverse-shift-x', (nx * 26.4).toFixed(1) + 'px');
        stage.style.setProperty('--horus-shift-y', (-ny * 14).toFixed(1) + 'px');
      }, { passive: true });
    }

    let frame = 0;
    let lastFrame = 0;
    const fps = coarsePointer ? 30 : 40;
    const frameInterval = 1000 / fps;
    const renderFrame = (now) => {
      frame = requestAnimationFrame(renderFrame);
      if (document.hidden || now - lastFrame < frameInterval) return;
      lastFrame = now;
      uniforms.uTime.value = now * 0.001;
      portalUniforms.uTime.value = now * 0.001;
      portalMesh.rotation.x = 0.22 + Math.sin(now * 0.00017) * 0.025;
      portalMesh.rotation.z = -0.22 + Math.sin(now * 0.00013) * 0.035;
      uniforms.uScroll.value = scrollRatio;
      const pointerX = uniforms.uPointer.value.x + (pointer.x - uniforms.uPointer.value.x) * 0.055;
      const pointerY = uniforms.uPointer.value.y + (pointer.y - uniforms.uPointer.value.y) * 0.055;
      uniforms.uPointer.value.set(pointerX, pointerY);
      mesh.rotation.y += ((pointer.x / 5.5) * 0.018 - mesh.rotation.y) * 0.025;
      mesh.rotation.x += ((-pointer.y / 6.2) * 0.012 - mesh.rotation.x) * 0.025;
      renderer.render({ scene, camera });
    };

    if (reducedMotion) {
      uniforms.uTime.value = 0;
      renderer.render({ scene, camera });
    } else {
      frame = requestAnimationFrame(renderFrame);
      document.addEventListener('visibilitychange', () => {
        if (document.hidden && frame) {
          cancelAnimationFrame(frame);
          frame = 0;
        } else if (!document.hidden && !frame) {
          frame = requestAnimationFrame(renderFrame);
        }
      });
    }

    canvas.addEventListener('webglcontextlost', (event) => {
      event.preventDefault();
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      fallback(new Error('WebGL context lost'));
    }, false);
  } catch (error) {
    fallback(error);
  }
})();
