import * as THREE from '../../three/build/three.module.js';

/**
 * Unified Real-Time Photorealistic Rendering Controller (Routes 1, 2, 3, 4):
 * - Route 1: Blender Cycles Baked Lightmap (UV1) + PBR Material Enhancement
 * - Route 2: WebGL2 Real-Time Path Tracing (three-gpu-pathtracer)
 * - Route 3: 3D Gaussian Splatting (.splat binary loader + camera dataset export)
 * - Route 4: Unreal Engine 5 Lumen + Pixel Streaming WebRTC Bridge
 */

export async function applyBakedLightmapToGroup(group, lightmapUrl, intensity = 1.15) {
  if (!group || !lightmapUrl) return { ok: false, reason: 'missing group or url' };
  const loader = new THREE.TextureLoader();
  const tex = await loader.loadAsync(lightmapUrl);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.flipY = false;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;

  let applied = 0;
  group.traverse((obj) => {
    if (!obj.isMesh || !obj.geometry) return;
    const uv1 = obj.geometry.getAttribute('uv1') || obj.geometry.getAttribute('uv2');
    if (!uv1) return;
    if (!obj.geometry.getAttribute('uv1') && obj.geometry.getAttribute('uv2')) {
      obj.geometry.setAttribute('uv1', obj.geometry.getAttribute('uv2'));
    }
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const m of mats) {
      if (!m || !('lightMap' in m)) continue;
      m.lightMap = tex;
      m.lightMapIntensity = intensity;
      m.needsUpdate = true;
      applied += 1;
    }
  });
  return { ok: true, applied, lightmapUrl };
}

export function createRealtimePathTracerController({ renderer, scene, camera, controls, onProgress }) {
  let pt = null;
  let enabled = false;
  let dirty = true;
  let ptModulePromise = null;

  async function ensureInit() {
    if (pt) return pt;
    if (!ptModulePromise) {
      ptModulePromise = import('../../three-gpu-pathtracer/build/index.module.js');
    }
    const { WebGLPathTracer } = await ptModulePromise;
    pt = new WebGLPathTracer(renderer);
    pt.bounces = 4;
    pt.renderScale = Math.min(1.0, window.devicePixelRatio > 1 ? 0.65 : 0.85);
    pt.tiles.set(2, 2);
    pt.multipleImportanceSampling = true;
    pt.dynamicLowRes = true;
    pt.lowResScale = 0.35;
    await pt.setSceneAsync(scene, camera, {
      onProgress: (v) => onProgress && onProgress(Math.round(v * 100)),
    });
    if (controls) {
      controls.addEventListener('change', () => {
        if (enabled && pt) pt.updateCamera();
      });
    }
    return pt;
  }

  async function setEnabled(next) {
    enabled = Boolean(next);
    if (enabled) {
      await ensureInit();
      pt.updateCamera();
      dirty = false;
    }
    return enabled;
  }

  function renderFrame() {
    if (!enabled || !pt) return false;
    if (dirty) {
      pt.updateCamera();
      dirty = false;
    }
    pt.renderSample();
    return true;
  }

  return {
    isEnabled: () => enabled,
    setEnabled,
    markSceneDirty: () => { dirty = true; if (enabled && pt) pt.setScene(scene, camera); },
    updateCamera: () => { if (enabled && pt) pt.updateCamera(); },
    renderFrame,
    getSamples: () => (pt ? Math.floor(pt.samples) : 0),
    dispose: () => { if (pt && pt.dispose) pt.dispose(); pt = null; enabled = false; },
  };
}

export function createGaussianSplatBridge({ scene }) {
  let splatPoints = null;

  async function loadSplatUrl(url) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status} loading ${url}`);
    const buf = await res.arrayBuffer();
    // Standard antimatter15 .splat binary record = 32 bytes:
    // float32[3] pos, float32[3] scale, uint8[4] rgba, uint8[4] quat
    const stride = 32;
    const count = Math.floor(buf.byteLength / stride);
    const f32 = new Float32Array(buf);
    const u8 = new Uint8Array(buf);

    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const fBase = i * 8;
      const bBase = i * 32;
      positions[i * 3 + 0] = f32[fBase + 0];
      positions[i * 3 + 1] = -f32[fBase + 1];
      positions[i * 3 + 2] = -f32[fBase + 2];
      colors[i * 3 + 0] = u8[bBase + 24] / 255;
      colors[i * 3 + 1] = u8[bBase + 25] / 255;
      colors[i * 3 + 2] = u8[bBase + 26] / 255;
    }

    if (splatPoints) scene.remove(splatPoints);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const mat = new THREE.PointsMaterial({ size: 0.035, vertexColors: true, transparent: true, opacity: 0.92 });
    splatPoints = new THREE.Points(geo, mat);
    splatPoints.name = '3DGS_GaussianCloud';
    scene.add(splatPoints);
    return { ok: true, count };
  }

  function clear() {
    if (splatPoints) {
      scene.remove(splatPoints);
      splatPoints.geometry.dispose();
      splatPoints.material.dispose();
      splatPoints = null;
    }
  }

  return { loadSplatUrl, clear, hasSplats: () => Boolean(splatPoints) };
}

export function createUE5PixelStreamingClient({ videoEl, wsUrl = 'ws://127.0.0.1:88', onStatus }) {
  let ws = null;
  let pc = null;

  function setStatus(s) {
    if (onStatus) onStatus(s);
  }

  async function connect(customUrl) {
    const url = customUrl || wsUrl;
    disconnect();
    setStatus('connecting');
    ws = new WebSocket(url);

    ws.onmessage = async (evt) => {
      const msg = JSON.parse(evt.data);
      if (msg.type === 'config') {
        pc = new RTCPeerConnection(msg.peerConnectionOptions || { iceServers: [] });
        pc.ontrack = (e) => {
          if (videoEl && e.streams && e.streams[0]) {
            videoEl.srcObject = e.streams[0];
            videoEl.play().catch(() => {});
            setStatus('streaming');
          }
        };
        pc.onicecandidate = (e) => {
          if (e.candidate && ws && ws.readyState === 1) {
            ws.send(JSON.stringify({ type: 'iceCandidate', candidate: e.candidate }));
          }
        };
      } else if (msg.type === 'offer') {
        await pc.setRemoteDescription(new RTCSessionDescription(msg));
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        ws.send(JSON.stringify({ type: 'answer', sdp: answer.sdp }));
      } else if (msg.type === 'iceCandidate' && pc) {
        await pc.addIceCandidate(new RTCIceCandidate(msg.candidate));
      }
    };

    ws.onerror = () => setStatus('error');
    ws.onclose = () => setStatus('disconnected');
  }

  function sendCameraPose(pos, lookAt) {
    if (!ws || ws.readyState !== 1) return false;
    ws.send(JSON.stringify({
      type: 'uiInteraction',
      descriptor: JSON.stringify({ cmd: 'setCamera', pos, lookAt }),
    }));
    return true;
  }

  function disconnect() {
    if (pc) { pc.close(); pc = null; }
    if (ws) { ws.close(); ws = null; }
    if (videoEl) videoEl.srcObject = null;
    setStatus('disconnected');
  }

  return { connect, disconnect, sendCameraPose };
}
