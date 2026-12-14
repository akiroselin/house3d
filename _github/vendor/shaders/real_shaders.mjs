/**
 * Zero-build Browser Shader Pipeline for ArchiSpace Real Mode (实景)
 * Integrates mature open browser GLSL ecosystems:
 *   - ashima/webgl-noise (2D/3D Simplex & FBM noise)
 *   - stegu/psrdnoise (Periodic 2D gradient flow-noise water caustics)
 *   - patriciogonzalezvivo/lygia (Atmospheric Rayleigh scattering & ACES filmic grading)
 *   - gokayfem/glsl-studies (Full-screen triangle multi-pass post-processing)
 *   - tangrams/ProceduralTextures (World-space stone/plaster/wood micro-grain)
 */
import * as THREE from 'three';

const NOISE_GLSL = /* glsl */ `
vec3 mod289_v3(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289_v4(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute_v4(vec4 x) { return mod289_v4(((x * 34.0) + 10.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

// ashima/webgl-noise 3D Simplex
float snoise3(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i  = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289_v3(i);
  vec4 p = permute_v4(permute_v4(permute_v4(
             i.z + vec4(0.0, i1.z, i2.z, 1.0))
           + i.y + vec4(0.0, i1.y, i2.y, 1.0))
           + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.5 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
  m = m * m;
  return 105.0 * dot(m * m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
}

// stegu/psrdnoise 2D periodic flow noise
float psrdnoise2(vec2 x, vec2 period, float alpha, out vec2 gradient) {
  vec2 uv = vec2(x.x + x.y * 0.5, x.y);
  vec2 i0 = floor(uv);
  vec2 f0 = fract(uv);
  float cmp = step(f0.y, f0.x);
  vec2 o1 = vec2(cmp, 1.0 - cmp);
  vec2 i1 = i0 + o1;
  vec2 i2 = i0 + vec2(1.0, 1.0);
  vec2 v0 = vec2(i0.x - i0.y * 0.5, i0.y);
  vec2 v1 = vec2(v0.x + o1.x - o1.y * 0.5, v0.y + o1.y);
  vec2 v2 = vec2(v0.x + 0.5, v0.y + 1.0);
  vec2 x0 = x - v0;
  vec2 x1 = x - v1;
  vec2 x2 = x - v2;
  vec3 iu, iv;
  if (any(greaterThan(period, vec2(0.0)))) {
    vec4 xw = vec4(v0.x, v1.x, v2.x, 0.0);
    vec4 yw = vec4(v0.y, v1.y, v2.y, 0.0);
    if (period.x > 0.0) xw.xyz = mod(vec3(v0.x, v1.x, v2.x), period.x);
    if (period.y > 0.0) yw.xyz = mod(vec3(v0.y, v1.y, v2.y), period.y);
    iu = floor(xw.xyz + 0.5 * yw.xyz + 0.5);
    iv = floor(yw.xyz + 0.5);
  } else {
    iu = vec3(i0.x, i1.x, i2.x);
    iv = vec3(i0.y, i1.y, i2.y);
  }
  vec3 hash = mod(iu, 289.0);
  hash = mod((hash * 51.0 + 2.0) * hash + iv, 289.0);
  hash = mod((hash * 34.0 + 10.0) * hash, 289.0);
  vec3 psi = hash * 0.07482 + alpha;
  vec3 gx = cos(psi);
  vec3 gy = sin(psi);
  vec2 g0 = vec2(gx.x, gy.x);
  vec2 g1 = vec2(gx.y, gy.y);
  vec2 g2 = vec2(gx.z, gy.z);
  vec3 w = 0.8 - vec3(dot(x0, x0), dot(x1, x1), dot(x2, x2));
  w = max(w, 0.0);
  vec3 w2 = w * w;
  vec3 w4 = w2 * w2;
  vec3 gdotx = vec3(dot(g0, x0), dot(g1, x1), dot(g2, x2));
  float n = dot(w4, gdotx);
  vec3 w3 = w2 * w;
  vec3 dw = -8.0 * w3 * gdotx;
  vec2 dn0 = w4.x * g0 + dw.x * x0;
  vec2 dn1 = w4.y * g1 + dw.y * x1;
  vec2 dn2 = w4.z * g2 + dw.z * x2;
  gradient = 10.9 * (dn0 + dn1 + dn2);
  return 10.9 * n;
}
`;

export const SHADER_PRESETS = {
  cinema:   { key: 'cinema',   label: '胶片光影', bloom: 0.22, warmth: 0.14, exposure: 1.06, contrast: 1.06, vignette: 0.18 },
  daylight: { key: 'daylight', label: '质感日光', bloom: 0.10, warmth: 0.04, exposure: 1.08, contrast: 1.02, vignette: 0.08 },
  dusk:     { key: 'dusk',     label: '暮光暖灯', bloom: 0.34, warmth: 0.30, exposure: 1.04, contrast: 1.08, vignette: 0.24 },
  basic:    { key: 'basic',    label: '标准光照', bloom: 0.00, warmth: 0.00, exposure: 1.00, contrast: 1.00, vignette: 0.00 },
};

const WATER_NAME_RE = /(water_trough|fishpond_water|fishpond_aqua|garden_water|waterfall|onsen|hotspring|hot_spring|waterripple|pool_water)/i;

export function detectShaderCapabilities() {
  const hasWebGPU = typeof navigator !== 'undefined' && Boolean(navigator.gpu);
  return { webgl2: true, webgpu: hasWebGPU };
}

export function createSkyDomeMesh() {
  const uniforms = {
    uTime: { value: 0 },
    uSunDir: { value: new THREE.Vector3(0.45, 0.72, 0.52).normalize() },
    uNightMix: { value: 0.0 },
    uWarmth: { value: 0.14 },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: /* glsl */ `
      varying vec3 vWorldDir;
      void main() {
        vWorldDir = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform float uNightMix;
      uniform float uWarmth;
      varying vec3 vWorldDir;
      ${NOISE_GLSL}

      void main() {
        vec3 dir = normalize(vWorldDir);
        float h = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);
        float up = clamp(dir.y, 0.0, 1.0);

        // Day Rayleigh gradient + Dusk horizon glow + Night twilight
        vec3 dayZenith  = vec3(0.16, 0.34, 0.62);
        vec3 dayHorizon = mix(vec3(0.72, 0.80, 0.88), vec3(0.86, 0.68, 0.48), uWarmth * 1.4);
        vec3 dayCol = mix(dayHorizon, dayZenith, pow(up, 0.55));

        vec3 nightZenith  = vec3(0.025, 0.038, 0.075);
        vec3 nightHorizon = vec3(0.08, 0.11, 0.18);
        vec3 nightCol = mix(nightHorizon, nightZenith, pow(up, 0.6));

        vec3 col = mix(dayCol, nightCol, uNightMix);

        // Mie sun halo
        float sunAmt = max(dot(dir, normalize(uSunDir)), 0.0);
        vec3 sunTint = mix(vec3(1.0, 0.94, 0.82), vec3(1.0, 0.62, 0.34), clamp(uWarmth * 1.8, 0.0, 1.0));
        col += sunTint * (pow(sunAmt, 14.0) * 0.35 + pow(sunAmt, 160.0) * 0.85) * (1.0 - uNightMix * 0.85);

        // Ashima FBM drifting clouds above horizon
        if (dir.y > 0.02) {
          vec2 cloudUv = dir.xz / (dir.y + 0.24) * 0.85 + vec2(uTime * 0.008, uTime * 0.004);
          float c = 0.5 * snoise3(vec3(cloudUv, uTime * 0.012))
                  + 0.25 * snoise3(vec3(cloudUv * 2.1, uTime * 0.02));
          float cloudMask = smoothstep(0.08, 0.58, c) * smoothstep(0.02, 0.22, dir.y);
          vec3 cloudCol = mix(vec3(0.96, 0.95, 0.92), vec3(0.18, 0.22, 0.32), uNightMix);
          col = mix(col, cloudCol, cloudMask * 0.36);
        }

        // Ground bounce darkening below horizon
        if (dir.y < 0.0) {
          col = mix(col, vec3(0.06, 0.07, 0.09), smoothstep(0.0, -0.35, dir.y));
        }

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(95, 36, 20), mat);
  mesh.name = '__real_shader_skydome__';
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  return mesh;
}

export function createWaterCausticMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uSunDir: { value: new THREE.Vector3(0.45, 0.72, 0.52).normalize() },
      uNightMix: { value: 0.0 },
    },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      varying vec3 vWorldPos;
      varying vec3 vNormalW;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        vNormalW = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform float uNightMix;
      varying vec3 vWorldPos;
      varying vec3 vNormalW;
      ${NOISE_GLSL}

      void main() {
        vec2 g1, g2;
        vec2 p = vWorldPos.xz * 2.2;
        float n1 = psrdnoise2(p + vec2(uTime * 0.18, uTime * 0.11), vec2(8.0), uTime * 0.7, g1);
        float n2 = psrdnoise2(p * 1.9 - vec2(uTime * 0.14, -uTime * 0.16), vec2(12.0), -uTime * 0.9, g2);
        vec2 grad = g1 * 0.55 + g2 * 0.35;

        vec3 nrm = normalize(vNormalW + vec3(grad.x, 0.0, grad.y) * 0.16);
        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        float fresnel = pow(1.0 - max(dot(nrm, viewDir), 0.0), 3.0);

        float caustic = pow(clamp(1.0 - abs(n1 + n2) * 0.7, 0.0, 1.0), 4.0);
        vec3 deepCol = mix(vec3(0.06, 0.30, 0.36), vec3(0.03, 0.14, 0.22), uNightMix);
        vec3 skyRefl = mix(vec3(0.55, 0.74, 0.84), vec3(0.18, 0.26, 0.38), uNightMix);
        vec3 spec = vec3(1.0, 0.95, 0.86) * pow(max(dot(reflect(-normalize(uSunDir), nrm), viewDir), 0.0), 48.0);

        vec3 col = mix(deepCol, skyRefl, fresnel * 0.65)
                 + vec3(0.45, 0.88, 0.92) * caustic * 0.38
                 + spec * (0.7 - uNightMix * 0.45);
        gl_FragColor = vec4(col, 0.78);
      }
    `,
  });
}

function buildFullScreenTriangle() {
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.BufferAttribute(new Float32Array([
    -1, -1, 0,
     3, -1, 0,
    -1,  3, 0,
  ]), 3));
  geom.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([
    0, 0,
    2, 0,
    0, 2,
  ]), 2));
  return geom;
}

export function createRealShaderController({ renderer, scene, sunLight, floorGroups, maxDpr = 1.5 }) {
  const skyDome = createSkyDomeMesh();
  const waterMat = createWaterCausticMaterial();
  const savedMaterials = new WeakMap();
  const waterMeshes = new Set();
  const grainMeshes = new Set();

  let activePreset = 'basic';
  let renderTarget = null;
  let postScene = null;
  let postCam = null;
  let postMat = null;

  function ensurePostPass() {
    if (renderTarget) return;
    const w = Math.max(2, Math.floor(window.innerWidth * Math.min(window.devicePixelRatio || 1, maxDpr)));
    const h = Math.max(2, Math.floor(window.innerHeight * Math.min(window.devicePixelRatio || 1, maxDpr)));
    renderTarget = new THREE.WebGLRenderTarget(w, h, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      depthBuffer: true,
    });
    postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    postMat = new THREE.ShaderMaterial({
      uniforms: {
        tDiffuse: { value: renderTarget.texture },
        uTexelSize: { value: new THREE.Vector2(1 / w, 1 / h) },
        uBloom: { value: 0.22 },
        uWarmth: { value: 0.14 },
        uExposure: { value: 1.06 },
        uContrast: { value: 1.06 },
        uVignette: { value: 0.18 },
      },
      depthTest: false,
      depthWrite: false,
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D tDiffuse;
        uniform vec2 uTexelSize;
        uniform float uBloom;
        uniform float uWarmth;
        uniform float uExposure;
        uniform float uContrast;
        uniform float uVignette;
        varying vec2 vUv;

        // lygia ACES Filmic curve
        vec3 tonemapACES(vec3 x) {
          const float a = 2.51;
          const float b = 0.03;
          const float c = 2.43;
          const float d = 0.59;
          const float e = 0.14;
          return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
        }

        void main() {
          vec2 uv = clamp(vUv, 0.0, 1.0);
          vec3 col = texture2D(tDiffuse, uv).rgb;

          // Dual-ring 9-tap soft highlight bloom
          if (uBloom > 0.001) {
            vec2 off = uTexelSize * 3.2;
            vec3 bloomAcc = vec3(0.0);
            vec2 taps[8];
            taps[0] = vec2(-1.0,  0.0); taps[1] = vec2( 1.0,  0.0);
            taps[2] = vec2( 0.0, -1.0); taps[3] = vec2( 0.0,  1.0);
            taps[4] = vec2(-1.4, -1.4); taps[5] = vec2( 1.4, -1.4);
            taps[6] = vec2(-1.4,  1.4); taps[7] = vec2( 1.4,  1.4);
            for (int i = 0; i < 8; i++) {
              vec3 s = texture2D(tDiffuse, clamp(uv + taps[i] * off, 0.0, 1.0)).rgb;
              float lum = dot(s, vec3(0.2126, 0.7152, 0.0722));
              bloomAcc += max(s - vec3(0.72), vec3(0.0)) * smoothstep(0.62, 1.15, lum);
            }
            col += (bloomAcc * 0.125) * uBloom;
          }

          // Exposure & subtle warm grading
          col *= uExposure;
          col *= mix(vec3(1.0), vec3(1.06, 1.01, 0.92), uWarmth);
          col = (col - 0.5) * uContrast + 0.5;
          col = tonemapACES(max(col, 0.0));

          // Soft architectural vignette
          vec2 centered = uv - 0.5;
          float vig = smoothstep(0.25, 0.92, dot(centered, centered));
          col *= 1.0 - vig * uVignette;

          // Subtle hash dither to prevent gradient banding
          float dither = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
          col += dither * (1.0 / 255.0);

          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    postScene = new THREE.Scene();
    postScene.add(new THREE.Mesh(buildFullScreenTriangle(), postMat));
  }

  function applySceneShaderHooks(enable) {
    Object.values(floorGroups || {}).forEach((grp) => {
      if (!grp) return;
      grp.traverse((ch) => {
        if (!ch.isMesh) return;
        const n = ch.name || '';
        if (WATER_NAME_RE.test(n)) {
          if (enable) {
            if (!savedMaterials.has(ch)) savedMaterials.set(ch, ch.material);
            ch.material = waterMat;
            waterMeshes.add(ch);
          } else if (waterMeshes.has(ch) && savedMaterials.has(ch)) {
            ch.material = savedMaterials.get(ch);
            waterMeshes.delete(ch);
          }
          return;
        }
        // Subtle procedural world-space FBM roughness micro-grain for stone/wall/wood
        if (enable && !grainMeshes.has(ch) && ch.material && !Array.isArray(ch.material) && ch.material.isMeshStandardMaterial && /(wall|stone|marble|travertine|wood|plaster|terrazzo|slab)/i.test(n)) {
          if (!savedMaterials.has(ch)) savedMaterials.set(ch, ch.material);
          const cloned = ch.material.clone();
          cloned.customProgramCacheKey = () => 'archispace_micrograin_v1';
          cloned.onBeforeCompile = (shader) => {
            shader.vertexShader = shader.vertexShader
              .replace('#include <common>', '#include <common>\nvarying vec3 vGrainWorld;')
              .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvGrainWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;');
            shader.fragmentShader = shader.fragmentShader
              .replace('#include <common>', `#include <common>\nvarying vec3 vGrainWorld;\n${NOISE_GLSL}`)
              .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\nfloat _gr = snoise3(vGrainWorld * 14.0) * 0.5 + 0.5;\nroughnessFactor = clamp(roughnessFactor + (_gr - 0.5) * 0.08, 0.06, 0.98);`);
          };
          cloned.needsUpdate = true;
          ch.material = cloned;
          grainMeshes.add(ch);
        } else if (!enable && grainMeshes.has(ch) && savedMaterials.has(ch)) {
          ch.material.dispose();
          ch.material = savedMaterials.get(ch);
          grainMeshes.delete(ch);
        }
      });
    });
  }

  function activate(presetKey = 'cinema') {
    const p = SHADER_PRESETS[presetKey] || SHADER_PRESETS.cinema;
    if (p.key === 'basic') {
      deactivate();
      return;
    }
    activePreset = p.key;
    ensurePostPass();
    postMat.uniforms.uBloom.value = p.bloom;
    postMat.uniforms.uWarmth.value = p.warmth;
    postMat.uniforms.uExposure.value = p.exposure;
    postMat.uniforms.uContrast.value = p.contrast;
    postMat.uniforms.uVignette.value = p.vignette;
    skyDome.material.uniforms.uWarmth.value = p.warmth;
    if (skyDome.parent !== scene) scene.add(skyDome);
    skyDome.visible = true;
    applySceneShaderHooks(true);
  }

  function deactivate() {
    activePreset = 'basic';
    if (skyDome.parent === scene) scene.remove(skyDome);
    skyDome.visible = false;
    applySceneShaderHooks(false);
    renderer.setRenderTarget(null);
  }

  function syncLighting(sunPos, nightMix = 0) {
    if (sunPos) {
      skyDome.material.uniforms.uSunDir.value.copy(sunPos).normalize();
      waterMat.uniforms.uSunDir.value.copy(sunPos).normalize();
    }
    skyDome.material.uniforms.uNightMix.value = nightMix;
    waterMat.uniforms.uNightMix.value = nightMix;
  }

  function resize(w, h) {
    if (!renderTarget || !postMat) return;
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    const rw = Math.max(2, Math.floor(w * dpr));
    const rh = Math.max(2, Math.floor(h * dpr));
    renderTarget.setSize(rw, rh);
    postMat.uniforms.uTexelSize.value.set(1 / rw, 1 / rh);
  }

  function render(camera, timeSec) {
    if (activePreset === 'basic' || !renderTarget) {
      renderer.setRenderTarget(null);
      renderer.render(scene, camera);
      return;
    }
    skyDome.material.uniforms.uTime.value = timeSec;
    waterMat.uniforms.uTime.value = timeSec;
    if (sunLight?.position) {
      skyDome.material.uniforms.uSunDir.value.copy(sunLight.position).normalize();
      waterMat.uniforms.uSunDir.value.copy(sunLight.position).normalize();
    }
    const prevAutoClear = renderer.autoClear;
    renderer.setRenderTarget(renderTarget);
    renderer.autoClear = true;
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.render(postScene, postCam);
    renderer.autoClear = prevAutoClear;
  }

  return {
    activate,
    deactivate,
    syncLighting,
    resize,
    render,
    isActive: () => activePreset !== 'basic',
    getPreset: () => activePreset,
    getWaterCount: () => waterMeshes.size,
  };
}
