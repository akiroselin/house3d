/**
 * MIT EdenLive Real-Time Generative Renderer Proxy Bridge (VAST-AI-Research/EdenLive)
 * Implements the exact EdenLive proxy interface:
 *   - 1280x704 greybox/normal proxy frame capture or recording.mp4 manifest
 *   - Target first frame (`cover.png`) + `first-frame.png`
 *   - `prompts.json` (`staticPrompt` + timestamped `dynamicPrompts`)
 *   - Streaming WebSocket / HTTP inference client for remote RTX 5090 / H100 EdenLive server
 * License: MIT
 */

export const EDENLIVE_META = {
  engine: 'edenlive-proxy-bridge-mit',
  upstreamRepo: 'https://github.com/VAST-AI-Research/EdenLive',
  models: ['dit-5b (720P 24FPS+ single 5090/80GB)', 'dit-14b (480P)'],
  requiresNvidiaCuda: true,
  proxyResolution: { width: 1280, height: 704, fps: 24 },
  license: 'MIT',
};

export function buildEdenLiveManifestRow({
  id = 'tatami-2f-contemporary',
  prompt = 'Contemporary Chinese 2F bedroom and raised matte-white tatami lounge, smoked walnut millwork, celadon linen bedding, frameless glass Bogu wardrobe with cylindrical marble handles, 3500K cove lighting, photorealistic architectural interior',
  proxyVideo = 'tatami-2f/recording.mp4',
  firstFrame = 'tatami-2f/cover.png',
} = {}) {
  const safe = (s) => `"${String(s ?? '').replaceAll('"', '""')}"`;
  return {
    header: 'id,prompt,proxy_video,first_frame',
    row: [safe(id), safe(prompt), safe(proxyVideo), safe(firstFrame)].join(','),
    promptsJson: {
      staticPrompt: prompt,
      dynamicPrompts: [
        { timeSec: 0.0, prompt: `${prompt}, wide straight-on architectural framing` },
        { timeSec: 1.5, prompt: `${prompt}, subtle sunlight shift across tatami rush mat` },
      ],
    },
  };
}

export function captureThreeCanvasProxyFrame(renderer, opts = {}) {
  if (!renderer?.domElement) return null;
  const w = Number(opts.width || 1280);
  const h = Number(opts.height || 704);
  try {
    const src = renderer.domElement;
    if (typeof document === 'undefined') return null;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(src, 0, 0, w, h);
    return c.toDataURL('image/png');
  } catch (_) {
    return null;
  }
}

export async function sendToEdenLiveServer({
  endpointUrl = 'http://127.0.0.1:8000/api/edenlive/infer',
  prompt = '',
  firstFrameDataUrl = '',
  proxyFrames = [],
  modelProfile = 'dit-5b',
} = {}) {
  const res = await fetch(endpointUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: modelProfile,
      resolution: '1280x704',
      fps: 24,
      prompt,
      first_frame: firstFrameDataUrl,
      proxy_frames: proxyFrames,
    }),
  });
  if (!res.ok) {
    throw new Error(`EdenLive server ${res.status}: ${res.statusText}`);
  }
  return await res.json();
}
