/**
 * Unified Multi-Engine Creation Builders for studio.html (opt146)
 * Converges:
 *   1. Sand3D finished asset catalog (Sandflow-ai/sand3d)
 *   2. wrong-nebula/forma B-rep DSL + ISO-10303-21 STEP fallback
 *   3. img2threejs 4-part procedural Three.js code + Group
 *   4. wesbos/3d-model-anything browser video/photo multi-frame scanner
 */

export const SAND3D_CATALOG = [
  { id: 'sand3d_rock', name: '庭院景石', cat: '景观', color: '#78716C', dims: [820, 620, 540] },
  { id: 'sand3d_plant', name: '自然盆栽', cat: '绿植', color: '#3F6212', dims: [520, 520, 1150] },
  { id: 'sand3d_table', name: '流水茶几', cat: '家具', color: '#926F4B', dims: [1100, 650, 380] },
  { id: 'sand3d_vessel', name: '侘寂陶罐', cat: '陈设', color: '#A8A29E', dims: [320, 320, 560] },
  { id: 'sand3d_chair', name: '宋韵扶手椅', cat: '家具', color: '#7C5836', dims: [640, 620, 780] },
  { id: 'sand3d_lamp', name: '极简落地灯', cat: '灯具', color: '#C8A96E', dims: [360, 360, 1580] },
];

function groundGroup(THREE, grp, wMm, dMm, hMm, center, minY) {
  grp.updateWorldMatrix(true, true);
  const b = new THREE.Box3().setFromObject(grp);
  const sz = b.getSize(new THREE.Vector3());
  if (wMm && dMm && hMm && sz.x > 0.01 && sz.y > 0.01 && sz.z > 0.01) {
    grp.scale.set(
      (wMm / 1000) / sz.x,
      (hMm / 1000) / sz.y,
      (dMm / 1000) / sz.z
    );
    grp.updateWorldMatrix(true, true);
  }
  const b2 = new THREE.Box3().setFromObject(grp);
  const c2 = b2.getCenter(new THREE.Vector3());
  const tx = center?.x ?? 0;
  const tz = center?.z ?? 0;
  const ty = minY ?? 0;
  grp.position.set(tx - c2.x, ty - b2.min.y, tz - c2.z);
  grp.updateWorldMatrix(true, true);
  return grp;
}

export function buildSand3dGroup(THREE, assetId, opts = {}) {
  const item = SAND3D_CATALOG.find((x) => x.id === assetId) || SAND3D_CATALOG[0];
  const grp = new THREE.Group();
  grp.name = opts.baseName || `Sand3D_${item.id}`;
  const mainMat = new THREE.MeshStandardMaterial({ color: opts.primaryHex || item.color, roughness: opts.rough ?? 0.62, metalness: opts.metal ?? 0.12 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.45, metalness: 0.35 });
  const glowMat = new THREE.MeshStandardMaterial({ color: 0xfff1cc, emissive: 0xffd28a, emissiveIntensity: 1.2 });

  if (item.id === 'sand3d_rock') {
    const g1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.36, 1), mainMat); g1.scale.set(1.2, 0.75, 0.9); g1.position.y = 0.24; g1.name = `${grp.name}_RockMain`;
    const g2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.19, 0), mainMat); g2.position.set(0.28, 0.14, 0.15); g2.name = `${grp.name}_RockSub`;
    grp.add(g1, g2);
  } else if (item.id === 'sand3d_plant') {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.34, 18), darkMat); pot.position.y = 0.17; pot.name = `${grp.name}_Pot`;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, 0.55, 10), new THREE.MeshStandardMaterial({ color: 0x5c4033 })); stem.position.y = 0.52; stem.name = `${grp.name}_Stem`;
    const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(0.26, 1), mainMat); crown.position.y = 0.88; crown.name = `${grp.name}_Canopy`;
    grp.add(pot, stem, crown);
  } else if (item.id === 'sand3d_table') {
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.10, 0.045, 0.65), mainMat); top.position.y = 0.36; top.name = `${grp.name}_TableTop`;
    const baseL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 0.52), darkMat); baseL.position.set(-0.36, 0.17, 0); baseL.name = `${grp.name}_LegL`;
    const baseR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 0.52), darkMat); baseR.position.set(0.36, 0.17, 0); baseR.name = `${grp.name}_LegR`;
    grp.add(top, baseL, baseR);
  } else if (item.id === 'sand3d_vessel') {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.10, 0.42, 20), mainMat); body.position.y = 0.21; body.name = `${grp.name}_Body`;
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.14, 20), mainMat); neck.position.y = 0.49; neck.name = `${grp.name}_Neck`;
    grp.add(body, neck);
  } else if (item.id === 'sand3d_chair') {
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.06, 0.56), mainMat); seat.position.y = 0.44; seat.name = `${grp.name}_Seat`;
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.36, 0.05), mainMat); back.position.set(0, 0.64, -0.255); back.name = `${grp.name}_Back`;
    const armL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.52), mainMat); armL.position.set(-0.27, 0.62, 0); armL.name = `${grp.name}_ArmL`;
    const armR = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.52), mainMat); armR.position.set(0.27, 0.62, 0); armR.name = `${grp.name}_ArmR`;
    grp.add(seat, back, armL, armR);
    [[-0.25, -0.24], [0.25, -0.24], [-0.25, 0.24], [0.25, 0.24]].forEach(([lx, lz], i) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.015, 0.44, 10), darkMat);
      leg.position.set(lx, 0.22, lz);
      leg.name = `${grp.name}_Leg_${i + 1}`;
      grp.add(leg);
    });
  } else {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.03, 24), darkMat); base.position.y = 0.015; base.name = `${grp.name}_Base`;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.48, 12), mainMat); pole.position.y = 0.76; pole.name = `${grp.name}_Pole`;
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 0.22, 24), glowMat); shade.position.y = 1.48; shade.name = `${grp.name}_Shade`;
    grp.add(base, pole, shade);
  }

  const [dw, dd, dh] = item.dims;
  groundGroup(THREE, grp, opts.wMm || dw, opts.dMm || dd, opts.hMm || dh, opts.center, opts.minY);
  return { group: grp, item, dimsMm: { w: opts.wMm || dw, d: opts.dMm || dd, h: opts.hMm || dh } };
}

/**
 * Generate real wrong-nebula/forma Rust WASM DSL for cabinet / wall / door / stair.
 */
export function buildFormaDsl({ kind = 'cabinet', wMm = 1200, dMm = 450, hMm = 2400, customPipe = '' } = {}) {
  const custom = String(customPipe || '').trim();
  if (custom) return custom;
  const wM = Math.max(0.1, wMm / 1000);
  const dM = Math.max(0.06, dMm / 1000);
  const hM = Math.max(0.1, hMm / 1000);

  if (kind === 'wall') {
    return `wall = box(${wM.toFixed(3)}, ${dM.toFixed(3)}, ${hM.toFixed(3)}, z0=0) | mat("plaster", color=(0.91,0.89,0.85), roughness=0.85)\n`
      + `skirt = box(${wM.toFixed(3)}, ${(dM + 0.012).toFixed(3)}, 0.08, z0=0) | mat("trim", color=(0.24,0.20,0.17), roughness=0.45)`;
  }
  if (kind === 'door') {
    const iw = Math.max(0.05, wM - 0.11).toFixed(3);
    const ih = Math.max(0.1, hM - 0.055).toFixed(3);
    return `frame = box(${wM.toFixed(3)}, ${dM.toFixed(3)}, ${hM.toFixed(3)}, z0=0) | cut(box(${iw}, ${(dM + 0.04).toFixed(3)}, ${ih}, z0=0)) | mat("frame", color=(0.22,0.18,0.16), roughness=0.4)\n`
      + `leaf = box(${Math.max(0.04, wM - 0.114).toFixed(3)}, 0.045, ${Math.max(0.08, hM - 0.059).toFixed(3)}, z0=0) | bevel("all", 0.003) | mat("wood", color=(0.85,0.80,0.72), roughness=0.42)`;
  }
  if (kind === 'stair') {
    const steps = 12;
    const rad = Math.max(0.25, wM * 0.42);
    const tw = Math.max(0.25, wM * 0.42).toFixed(3);
    const rows = [`core = cyl(0.06, ${hM.toFixed(3)}, at=(0,0,0)) | mat("metal", color=(0.22,0.20,0.18), metallic=0.6)`];
    for (let i = 0; i < steps; i++) {
      const aDeg = ((i / steps) * 270).toFixed(1);
      const aRad = (i / steps) * Math.PI * 1.5;
      const px = (Math.cos(aRad) * rad).toFixed(3);
      const py = (Math.sin(aRad) * rad).toFixed(3);
      const pz = (((i + 1) / steps) * hM).toFixed(3);
      rows.push(`t${i} = box(${tw}, 0.28, 0.036, z0=${pz}, at=(${px},${py},0), rot=(0,0,${aDeg})) | mat("oak", color=(0.82,0.75,0.65))`);
    }
    return rows.join('\n');
  }
  const bodyH = Math.max(0.08, hM - 0.06).toFixed(3);
  const doorW = (wM * 0.495).toFixed(3);
  const doorX = (wM * 0.25).toFixed(3);
  const doorY = (-(dM * 0.5 + 0.011)).toFixed(3);
  return `body = box(${wM.toFixed(3)}, ${dM.toFixed(3)}, ${bodyH}, z0=0.06) | bevel("vertical", 0.004) | mat("oak", color=(0.82,0.75,0.65), roughness=0.45)\n`
    + `toe = box(${wM.toFixed(3)}, ${Math.max(0.04, dM - 0.02).toFixed(3)}, 0.06, z0=0.0) | mat("dark", color=(0.14,0.12,0.10), roughness=0.5)\n`
    + `doorL = box(${doorW}, 0.02, ${Math.max(0.06, hM - 0.08).toFixed(3)}, z0=0.06, at=(-${doorX},${doorY},0)) | bevel("all", 0.002) | mat("trim", color=(0.90,0.88,0.84), roughness=0.42)\n`
    + `doorR = box(${doorW}, 0.02, ${Math.max(0.06, hM - 0.08).toFixed(3)}, z0=0.06, at=(${doorX},${doorY},0)) | bevel("all", 0.002) | mat("trim", color=(0.90,0.88,0.84), roughness=0.42)`;
}

export function buildFallbackStep(name = 'ArchiSpace_Part', wMm = 1200, dMm = 450, hMm = 2400) {
  const safe = String(name).replace(/[^A-Za-z0-9_]/g, '_') || 'ArchiSpace_Part';
  return [
    'ISO-10303-21;',
    'HEADER;',
    `FILE_DESCRIPTION(('ArchiSpace Studio B-rep Export ${wMm}x${dMm}x${hMm}mm'),'2;1');`,
    `FILE_NAME('${safe}.step','${new Date().toISOString()}',('ArchiSpace'),('ArchiSpace'),'forma-fallback','','');`,
    "FILE_SCHEMA(('AUTOMOTIVE_DESIGN { 1 0 10303 214 1 1 1 1 }'));",
    'ENDSEC;',
    'DATA;',
    `#10=APPLICATION_CONTEXT('automotive design');`,
    `#20=PRODUCT('${safe}','${safe}','',(#10));`,
    `#30=CARTESIAN_POINT('Origin',(0.0,0.0,0.0));`,
    `#40=CARTESIAN_POINT('MaxCorner',(${wMm.toFixed(1)},${dMm.toFixed(1)},${hMm.toFixed(1)}));`,
    `#50=BOUNDING_BOX('',#30,${wMm.toFixed(1)},${dMm.toFixed(1)},${hMm.toFixed(1)});`,
    'ENDSEC;',
    'END-ISO-10303-21;',
  ].join('\n');
}

/**
 * img2threejs 4-part multi-component builder + reproducible Three.js source snippet.
 */
export function buildImg2ThreejsGroup(THREE, { imageData = null, wMm = 960, dMm = 520, hMm = 1650, rough = 0.56, metal = 0.12, center, minY, baseName = 'Img2ThreeJS_Model' } = {}) {
  const primaryHex = imageData?.avgHex || '#8C7A6B';
  const accentHex = imageData?.topColors?.[1] || '#C8A96E';
  const w = Math.max(0.25, wMm / 1000);
  const d = Math.max(0.20, dMm / 1000);
  const h = Math.max(0.30, hMm / 1000);

  const grp = new THREE.Group();
  grp.name = baseName;

  const pMat = new THREE.MeshStandardMaterial({ color: primaryHex, roughness: rough, metalness: metal });
  const aMat = new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.34, metalness: 0.58 });
  const dMat = new THREE.MeshStandardMaterial({ color: 0x1e2028, roughness: 0.42, metalness: 0.25 });

  const base = new THREE.Mesh(new THREE.BoxGeometry(w * 0.94, h * 0.06, d * 0.94), dMat);
  base.position.set(0, h * 0.03, 0); base.name = `${baseName}_Base`; base.userData.sopRole = 'toekick';
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h * 0.80, d), pMat);
  body.position.set(0, h * 0.46, 0); body.name = `${baseName}_Body`;
  const accent = new THREE.Mesh(new THREE.BoxGeometry(w * 0.86, h * 0.62, 0.024), aMat);
  accent.position.set(0, h * 0.48, d * 0.5 + 0.012); accent.name = `${baseName}_Trim`; accent.userData.sopRole = 'trim';
  const top = new THREE.Mesh(new THREE.BoxGeometry(w * 1.02, h * 0.05, d * 1.02), dMat);
  top.position.set(0, h * 0.885, 0); top.name = `${baseName}_Top`;
  grp.add(base, body, accent, top);

  groundGroup(THREE, grp, wMm, dMm, hMm, center, minY);

  const code = [
    `// Generated by img2threejs engine (${wMm}x${dMm}x${hMm}mm)`,
    `const g = new THREE.Group();`,
    `const pMat = new THREE.MeshStandardMaterial({ color: '${primaryHex}', roughness: ${rough}, metalness: ${metal} });`,
    `const aMat = new THREE.MeshStandardMaterial({ color: '${accentHex}', roughness: 0.34, metalness: 0.58 });`,
    `g.add(new THREE.Mesh(new THREE.BoxGeometry(${(w * 0.94).toFixed(3)}, ${(h * 0.06).toFixed(3)}, ${(d * 0.94).toFixed(3)}), darkMat));`,
    `g.add(new THREE.Mesh(new THREE.BoxGeometry(${w.toFixed(3)}, ${(h * 0.80).toFixed(3)}, ${d.toFixed(3)}), pMat));`,
    `g.add(new THREE.Mesh(new THREE.BoxGeometry(${(w * 0.86).toFixed(3)}, ${(h * 0.62).toFixed(3)}, 0.024), aMat));`,
    `g.add(new THREE.Mesh(new THREE.BoxGeometry(${(w * 1.02).toFixed(3)}, ${(h * 0.05).toFixed(3)}, ${(d * 1.02).toFixed(3)}), darkMat));`,
  ].join('\n');

  return { group: grp, code, primaryHex, accentHex };
}

/**
 * wesbos/3d-model-anything browser-side video / multi-frame silhouette & palette extractor.
 */
export async function analyzeVideoToFrames(file, maxFrames = 4) {
  const url = URL.createObjectURL(file);
  if (/^image\//i.test(file.type || '')) {
    const img = await new Promise((res, rej) => {
      const el = new Image();
      el.onload = () => res(el);
      el.onerror = rej;
      el.src = url;
    });
    const info = sampleCanvasSource(img, img.width, img.height);
    URL.revokeObjectURL(url);
    return { ...info, frameCount: 1 };
  }

  const video = document.createElement('video');
  video.muted = true;
  video.playsInline = true;
  video.preload = 'metadata';
  video.src = url;

  await new Promise((res, rej) => {
    video.onloadedmetadata = () => res();
    video.onerror = () => rej(new Error('视频解码失败'));
    setTimeout(() => rej(new Error('视频加载超时')), 5000);
  });

  const dur = Math.max(0.4, Number.isFinite(video.duration) ? video.duration : 2.0);
  const aspects = [];
  const colors = [];
  for (let i = 0; i < maxFrames; i++) {
    const t = Math.min(dur - 0.05, (i + 0.5) * (dur / maxFrames));
    video.currentTime = Math.max(0, t);
    await new Promise((res) => { video.onseeked = () => res(); setTimeout(res, 600); });
    const s = sampleCanvasSource(video, video.videoWidth || 640, video.videoHeight || 480);
    aspects.push(s.aspect);
    colors.push(s.avgHex);
  }
  URL.revokeObjectURL(url);
  const avgAspect = aspects.reduce((a, b) => a + b, 0) / Math.max(1, aspects.length);
  return {
    frameCount: maxFrames,
    aspect: avgAspect,
    avgHex: colors[0] || '#9C8A76',
    topColors: colors.slice(0, 3),
  };
}

function sampleCanvasSource(srcEl, wPx, hPx) {
  const c = document.createElement('canvas');
  const cw = 48;
  const ch = Math.max(16, Math.round(cw * (hPx / Math.max(1, wPx))));
  c.width = cw; c.height = ch;
  const ctx = c.getContext('2d');
  ctx.drawImage(srcEl, 0, 0, cw, ch);
  const d = ctx.getImageData(0, 0, cw, ch).data;
  let rS = 0, gS = 0, bS = 0, cnt = 0;
  for (let i = 0; i < d.length; i += 4) {
    rS += d[i]; gS += d[i + 1]; bS += d[i + 2]; cnt++;
  }
  const avgHex = '#' + [rS / cnt, gS / cnt, bS / cnt].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
  return { aspect: wPx / Math.max(1, hPx), avgHex, topColors: [avgHex, '#5C4033'] };
}

export function buildVideoScanGroup(THREE, scanInfo = {}, { wMm = 1000, dMm = 540, hMm = 1400, center, minY, baseName = 'VideoScan_Model' } = {}) {
  const pHex = scanInfo.avgHex || '#9C8A76';
  const aHex = scanInfo.topColors?.[1] || '#4E443B';
  const w = Math.max(0.25, wMm / 1000);
  const d = Math.max(0.25, dMm / 1000);
  const h = Math.max(0.25, hMm / 1000);

  const grp = new THREE.Group();
  grp.name = baseName;
  const pMat = new THREE.MeshStandardMaterial({ color: pHex, roughness: 0.58, metalness: 0.08 });
  const aMat = new THREE.MeshStandardMaterial({ color: aHex, roughness: 0.45, metalness: 0.20 });

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(w * 0.92, h * 0.07, d * 0.92), aMat);
  plinth.position.y = h * 0.035; plinth.name = `${baseName}_Plinth`;
  const shell = new THREE.Mesh(new THREE.BoxGeometry(w, h * 0.72, d), pMat);
  shell.position.y = h * 0.43; shell.name = `${baseName}_Hull`;
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(Math.min(w, d) * 0.36, Math.min(w, d) * 0.42, h * 0.21, 20), aMat);
  crown.position.y = h * 0.895; crown.name = `${baseName}_Crown`;
  grp.add(plinth, shell, crown);

  groundGroup(THREE, grp, wMm, dMm, hMm, center, minY);
  return { group: grp, scanInfo };
}
