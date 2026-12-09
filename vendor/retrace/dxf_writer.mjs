/**
 * R12 (AC1009) DXF Writer + Real 3D -> 4-View Orthographic Projection Kernel (opt147)
 * Verified against CADCraft (storytold/cadcraft, pure Rust) & R12 AC1009 standard.
 */

const BASE_LAYER_COLORS = {
  '0': 7,
  'A-WALL': 7,
  'A-WALL-NEW': 1,
  'A-WALL-DEMO': 8,
  'A-FURN': 3,
  'A-FURN-ISO': 6,
  'A-DOOR': 4,
  'A-WIND': 5,
  'A-DIM': 2,
  'A-ANNO': 2,
  'A-ANNO-TTLB': 7,
  'A-ANNO-TEXT': 2,
};

function sanitizeDxfText(str) {
  return String(str ?? '').replace(/[\r\n]+/g, ' ').trim();
}

export function buildR12Dxf(lines = [], texts = []) {
  let minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
  const cleanLines = [];
  for (const l of (lines || [])) {
    if (!Number.isFinite(l?.x1) || !Number.isFinite(l?.y1) || !Number.isFinite(l?.x2) || !Number.isFinite(l?.y2)) continue;
    cleanLines.push(l);
    minX = Math.min(minX, l.x1, l.x2);
    minY = Math.min(minY, l.y1, l.y2);
    maxX = Math.max(maxX, l.x1, l.x2);
    maxY = Math.max(maxY, l.y1, l.y2);
  }
  const cleanTexts = [];
  for (const t of (texts || [])) {
    if (!Number.isFinite(t?.x) || !Number.isFinite(t?.y)) continue;
    cleanTexts.push(t);
    minX = Math.min(minX, t.x);
    minY = Math.min(minY, t.y);
    maxX = Math.max(maxX, t.x);
    maxY = Math.max(maxY, t.y);
  }
  if (!cleanLines.length && !cleanTexts.length) {
    minX = 0; minY = 0; maxX = 3000; maxY = 3000;
  }

  const pad = 400;
  const xMin = minX - pad, yMin = minY - pad;
  const xMax = maxX + pad, yMax = maxY + pad;
  const cx = (xMin + xMax) / 2;
  const cy = (yMin + yMax) / 2;
  const vh = Math.max(1000, yMax - yMin);

  const layerNames = new Set(Object.keys(BASE_LAYER_COLORS));
  for (const l of cleanLines) if (l.layer) layerNames.add(String(l.layer));
  for (const t of cleanTexts) if (t.layer) layerNames.add(String(t.layer));

  const out = [];
  const p = (...args) => { for (const v of args) out.push(String(v)); };

  p(0, 'SECTION', 2, 'HEADER');
  p(9, '$ACADVER', 1, 'AC1009');
  p(9, '$MEASUREMENT', 70, 1);
  p(9, '$EXTMIN', 10, xMin.toFixed(2), 20, yMin.toFixed(2), 30, '0.0');
  p(9, '$EXTMAX', 10, xMax.toFixed(2), 20, yMax.toFixed(2), 30, '0.0');
  p(9, '$LIMMIN', 10, xMin.toFixed(2), 20, yMin.toFixed(2));
  p(9, '$LIMMAX', 10, xMax.toFixed(2), 20, yMax.toFixed(2));
  p(0, 'ENDSEC');

  p(0, 'SECTION', 2, 'TABLES');
  p(0, 'TABLE', 2, 'VPORT', 70, 1);
  p(
    0, 'VPORT', 2, '*ACTIVE', 70, 0,
    10, '0.0', 20, '0.0', 11, '1.0', 21, '1.0',
    12, cx.toFixed(2), 22, cy.toFixed(2),
    13, '0.0', 23, '0.0', 14, '10.0', 24, '10.0', 15, '10.0', 25, '10.0',
    16, '0.0', 26, '0.0', 36, '1.0',
    17, '0.0', 27, '0.0', 37, '0.0',
    40, vh.toFixed(2), 41, '1.5', 42, '50.0', 43, '0.0', 44, '0.0',
    50, '0.0', 51, '0.0',
    71, 0, 72, 100, 73, 1, 74, 3, 75, 0, 76, 0, 77, 0, 78, 0
  );
  p(0, 'ENDTAB');

  p(0, 'TABLE', 2, 'LTYPE', 70, 1);
  p(0, 'LTYPE', 2, 'CONTINUOUS', 70, 0, 3, 'Solid line', 72, 65, 73, 0, 40, '0.0');
  p(0, 'ENDTAB');

  p(0, 'TABLE', 2, 'LAYER', 70, layerNames.size);
  for (const ln of layerNames) {
    p(0, 'LAYER', 2, ln, 70, 0, 62, BASE_LAYER_COLORS[ln] ?? 7, 6, 'CONTINUOUS');
  }
  p(0, 'ENDTAB');

  p(0, 'TABLE', 2, 'STYLE', 70, 1);
  p(0, 'STYLE', 2, 'STANDARD', 70, 0, 40, '0.0', 41, '1.0', 50, '0.0', 71, 0, 42, '120.0', 3, 'txt', 4, '');
  p(0, 'ENDTAB');
  p(0, 'ENDSEC');

  p(0, 'SECTION', 2, 'BLOCKS', 0, 'ENDSEC');

  p(0, 'SECTION', 2, 'ENTITIES');
  for (const l of cleanLines) {
    p(
      0, 'LINE', 8, l.layer || 'A-FURN',
      10, l.x1.toFixed(2), 20, l.y1.toFixed(2), 30, '0.0',
      11, l.x2.toFixed(2), 21, l.y2.toFixed(2), 31, '0.0'
    );
  }
  for (const t of cleanTexts) {
    p(
      0, 'TEXT', 8, t.layer || 'A-ANNO',
      10, t.x.toFixed(2), 20, t.y.toFixed(2), 30, '0.0',
      40, (t.h || 110).toFixed(1),
      7, 'STANDARD',
      1, sanitizeDxfText(t.txt)
    );
  }
  p(0, 'ENDSEC', 0, 'EOF');
  return out.join('\r\n') + '\r\n';
}

/**
 * Project real Three.js meshes/groups to deduplicated 2D engineering views (mm).
 */
export function projectObjectToOrthoViews(THREE, targetObjs, { edgeAngleDeg = 14, maxSegsPerView = 1600 } = {}) {
  const roots = Array.isArray(targetObjs) ? targetObjs.filter(Boolean) : [targetObjs].filter(Boolean);
  const meshes = [];
  const box = new THREE.Box3();
  for (const root of roots) {
    root.updateWorldMatrix(true, true);
    root.traverse((ch) => {
      if (!ch.isMesh || !ch.geometry?.attributes?.position) return;
      meshes.push(ch);
      box.expandByObject(ch);
    });
  }
  if (!meshes.length || box.isEmpty()) {
    return {
      dimsMm: { w: 1200, d: 450, h: 2400 },
      partCount: 0,
      front: [{ x1: 0, y1: 0, x2: 1200, y2: 0 }, { x1: 1200, y1: 0, x2: 1200, y2: 2400 }, { x1: 1200, y1: 2400, x2: 0, y2: 2400 }, { x1: 0, y1: 2400, x2: 0, y2: 0 }],
      side: [{ x1: 0, y1: 0, x2: 450, y2: 0 }, { x1: 450, y1: 0, x2: 450, y2: 2400 }, { x1: 450, y1: 2400, x2: 0, y2: 2400 }, { x1: 0, y1: 2400, x2: 0, y2: 0 }],
      plan: [{ x1: 0, y1: 0, x2: 1200, y2: 0 }, { x1: 1200, y1: 0, x2: 1200, y2: 450 }, { x1: 1200, y1: 450, x2: 0, y2: 450 }, { x1: 0, y1: 450, x2: 0, y2: 0 }],
      iso: [],
      isoDims: { w: 1200, h: 2400 },
    };
  }

  const sz = box.getSize(new THREE.Vector3());
  const w = Math.max(10, Math.round(sz.x * 1000));
  const h = Math.max(10, Math.round(sz.y * 1000));
  const d = Math.max(10, Math.round(sz.z * 1000));
  const ox = box.min.x, oy = box.min.y, oz = box.min.z;

  const front = [], side = [], plan = [], isoRaw = [];
  const seenFront = new Set(), seenSide = new Set(), seenPlan = new Set(), seenIso = new Set();
  const a = new THREE.Vector3(), b = new THREE.Vector3();
  const COS30 = Math.cos(Math.PI / 6);
  const SIN30 = 0.5;

  const pushUnique = (arr, seen, x1, y1, x2, y2) => {
    if (arr.length >= maxSegsPerView) return;
    if (Math.hypot(x2 - x1, y2 - y1) < 2) return;
    const q = (v) => Math.round(v / 2) * 2;
    const kx1 = q(x1), ky1 = q(y1), kx2 = q(x2), ky2 = q(y2);
    const key = (kx1 < kx2 || (kx1 === kx2 && ky1 <= ky2))
      ? `${kx1},${ky1},${kx2},${ky2}`
      : `${kx2},${ky2},${kx1},${ky1}`;
    if (seen.has(key)) return;
    seen.add(key);
    arr.push({ x1, y1, x2, y2 });
  };

  for (const ch of meshes) {
    const edges = new THREE.EdgesGeometry(ch.geometry, edgeAngleDeg);
    const pos = edges.attributes.position;
    for (let i = 0; i + 1 < pos.count; i += 2) {
      a.fromBufferAttribute(pos, i).applyMatrix4(ch.matrixWorld);
      b.fromBufferAttribute(pos, i + 1).applyMatrix4(ch.matrixWorld);
      const ax = (a.x - ox) * 1000, ay = (a.y - oy) * 1000, az = (a.z - oz) * 1000;
      const bx = (b.x - ox) * 1000, by = (b.y - oy) * 1000, bz = (b.z - oz) * 1000;

      pushUnique(front, seenFront, ax, ay, bx, by);
      pushUnique(side, seenSide, az, ay, bz, by);
      pushUnique(plan, seenPlan, ax, d - az, bx, d - bz);

      const ix1 = (ax - az) * COS30, iy1 = ay - (ax + az) * SIN30 + d * 0.6;
      const ix2 = (bx - bz) * COS30, iy2 = by - (bx + bz) * SIN30 + d * 0.6;
      pushUnique(isoRaw, seenIso, ix1, iy1, ix2, iy2);
    }
    edges.dispose();
  }

  // Normalize iso bounds to [0..isoW, 0..isoH]
  let iMinX = 1e9, iMinY = 1e9, iMaxX = -1e9, iMaxY = -1e9;
  for (const s of isoRaw) {
    iMinX = Math.min(iMinX, s.x1, s.x2);
    iMinY = Math.min(iMinY, s.y1, s.y2);
    iMaxX = Math.max(iMaxX, s.x1, s.x2);
    iMaxY = Math.max(iMaxY, s.y1, s.y2);
  }
  const iso = isoRaw.map((s) => ({
    x1: s.x1 - (iMinX < 1e8 ? iMinX : 0),
    y1: s.y1 - (iMinY < 1e8 ? iMinY : 0),
    x2: s.x2 - (iMinX < 1e8 ? iMinX : 0),
    y2: s.y2 - (iMinY < 1e8 ? iMinY : 0),
  }));
  const isoDims = {
    w: Math.max(100, Math.round((iMaxX > -1e8 ? iMaxX - iMinX : w))),
    h: Math.max(100, Math.round((iMaxY > -1e8 ? iMaxY - iMinY : h))),
  };

  return { dimsMm: { w, d, h }, partCount: meshes.length, front, side, plan, iso, isoDims };
}

function escXml(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function renderSegPath(segs, tx, ty, sc, viewH, flipY = true) {
  return segs.map((s) => {
    const x1 = (tx + s.x1 * sc).toFixed(1);
    const y1 = (ty + (flipY ? (viewH - s.y1 * sc) : s.y1 * sc)).toFixed(1);
    const x2 = (tx + s.x2 * sc).toFixed(1);
    const y2 = (ty + (flipY ? (viewH - s.y2 * sc) : s.y2 * sc)).toFixed(1);
    return `M${x1} ${y1}L${x2} ${y2}`;
  }).join('');
}

/**
 * Render real-geometry 4-view orthographic CAD SVG (Front / Side / Plan / Iso).
 */
export function renderOrthoFourViewSvg(proj, meta = {}) {
  const { w, d, h } = proj.dimsMm;
  const isoW = proj.isoDims?.w || w;
  const isoH = proj.isoDims?.h || h;
  const maxSpan = Math.max(w, d, h, isoW, isoH, 350);
  const sc = Math.min(200 / maxSpan, 0.24);
  const fw = w * sc, fh = h * sc;
  const sw = d * sc, sh = h * sc;
  const pw = w * sc, pd = d * sc;
  const iw = isoW * sc, ih = isoH * sc;

  const name = escXml(meta.objectName || '选中构件');
  const floor = escXml(meta.floor || '1F');
  const matInfo = escXml(meta.subtitle || `${w}×${d}×${h}mm`);

  const pFront = renderSegPath(proj.front, 70, 95, sc, fh, true);
  const pSide = renderSegPath(proj.side, 460, 95, sc, sh, true);
  const pPlan = renderSegPath(proj.plan, 70, 355, sc, pd, true);
  const pIso = renderSegPath(proj.iso, 460, 345, sc, ih, true);

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 920 620" style="width:100%;max-width:960px;margin:0 auto;display:block;background:#131722;border:1px solid rgba(255,255,255,0.1);border-radius:12px;">
      <defs>
        <pattern id="cadRealGrid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(148,163,184,0.06)" stroke-width="1"/>
        </pattern>
      </defs>
      <rect width="920" height="620" fill="url(#cadRealGrid)"/>
      <text x="28" y="34" fill="#F2F1ED" font-size="14" font-family="sans-serif" font-weight="600">${floor} · ${name} · 真实构件四视图 CAD (mm)</text>
      <text x="28" y="54" fill="#94A3B8" font-size="11" font-family="monospace">实体零件 ${proj.partCount} 件 | 投影边线 ${proj.front.length + proj.side.length + proj.plan.length} 条 | ${matInfo}</text>

      <text x="70" y="82" fill="#E6CFA0" font-size="11" font-family="monospace">正立面 FRONT (${w} × ${h})</text>
      <path d="${pFront}" fill="none" stroke="#E6CFA0" stroke-width="1.25" stroke-linecap="round"/>
      <line x1="70" y1="${(107 + fh).toFixed(1)}" x2="${(70 + fw).toFixed(1)}" y2="${(107 + fh).toFixed(1)}" stroke="#38BDF8" stroke-width="0.9"/>
      <text x="${(70 + fw / 2).toFixed(1)}" y="${(121 + fh).toFixed(1)}" text-anchor="middle" fill="#7DD3FC" font-size="10.5" font-family="monospace">W = ${w} mm</text>
      <text x="58" y="${(95 + fh / 2).toFixed(1)}" text-anchor="end" fill="#7DD3FC" font-size="10.5" font-family="monospace">${h}</text>

      <text x="460" y="82" fill="#E6CFA0" font-size="11" font-family="monospace">侧立面 SIDE (${d} × ${h})</text>
      <path d="${pSide}" fill="none" stroke="#E6CFA0" stroke-width="1.25" stroke-linecap="round"/>
      <line x1="460" y1="${(107 + sh).toFixed(1)}" x2="${(460 + sw).toFixed(1)}" y2="${(107 + sh).toFixed(1)}" stroke="#38BDF8" stroke-width="0.9"/>
      <text x="${(460 + sw / 2).toFixed(1)}" y="${(121 + sh).toFixed(1)}" text-anchor="middle" fill="#7DD3FC" font-size="10.5" font-family="monospace">D = ${d} mm</text>

      <text x="70" y="342" fill="#7DD3FC" font-size="11" font-family="monospace">平面俯视 PLAN (${w} × ${d})</text>
      <path d="${pPlan}" fill="none" stroke="#7DD3FC" stroke-width="1.25" stroke-linecap="round"/>
      <text x="${(70 + pw / 2).toFixed(1)}" y="${(374 + pd).toFixed(1)}" text-anchor="middle" fill="#7DD3FC" font-size="10.5" font-family="monospace">${w} × ${d} mm</text>

      <text x="460" y="332" fill="#C4B5FD" font-size="11" font-family="monospace">等轴测透视 ISO (${proj.iso.length} 边)</text>
      <path d="${pIso}" fill="none" stroke="#C4B5FD" stroke-width="1.1" stroke-linecap="round"/>

      <rect x="28" y="576" width="864" height="28" rx="6" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.08)"/>
      <text x="42" y="594" fill="#94A3B8" font-size="10.5" font-family="monospace">ARCHISPACE 4D STUDIO · R12 AC1009 1:1 MM · REAL MESH EDGE PROJECTION (${Math.round(iw)}×${Math.round(ih)}px preview)</text>
    </svg>
  `;
}

/**
 * Convert real projected 4-view segments into CADCraft-compatible (storytold/cadcraft, pure Rust) R12 AC1009 DXF.
 */
export function buildObjectFourViewDxf(proj, meta = {}) {
  const { w, d, h } = proj.dimsMm;
  const gap = 600;
  const lines = [];
  const texts = [];

  // Front elevation at X: [0..w], Y: [0..h]
  for (const s of proj.front) lines.push({ layer: 'A-FURN', ...s });
  // Plan view below front at Y: [-(gap + d)..-gap]
  for (const s of proj.plan) lines.push({ layer: 'A-FURN', x1: s.x1, y1: s.y1 - gap - d, x2: s.x2, y2: s.y2 - gap - d });
  // Side elevation right of front at X: [w + gap .. w + gap + d]
  for (const s of proj.side) lines.push({ layer: 'A-FURN', x1: s.x1 + w + gap, y1: s.y1, x2: s.x2 + w + gap, y2: s.y2 });
  // Iso projection below side at X: [w + gap ..], Y: [-(gap + isoH)..-gap]
  const isoH = proj.isoDims?.h || h;
  for (const s of proj.iso) lines.push({ layer: 'A-FURN-ISO', x1: s.x1 + w + gap, y1: s.y1 - gap - isoH, x2: s.x2 + w + gap, y2: s.y2 - gap - isoH });

  // Outer dimension lines
  lines.push(
    { layer: 'A-DIM', x1: 0, y1: -160, x2: w, y2: -160 },
    { layer: 'A-DIM', x1: -160, y1: 0, x2: -160, y2: h }
  );

  const label = meta.safeLabel || `${meta.floor || '1F'} ${meta.objectName || 'OBJECT'}`;
  texts.push(
    { layer: 'A-ANNO', x: 0, y: h + 240, h: 110, txt: `${label} ${w}x${d}x${h}mm (PARTS:${proj.partCount})` },
    { layer: 'A-DIM', x: w * 0.42, y: -280, h: 80, txt: `W=${w}` },
    { layer: 'A-DIM', x: -340, y: h * 0.48, h: 80, txt: `H=${h}` },
    { layer: 'A-ANNO', x: 0, y: -gap - d - 180, h: 80, txt: `PLAN ${w}x${d}` },
    { layer: 'A-ANNO', x: w + gap, y: h + 140, h: 80, txt: `SIDE ${d}x${h}` },
    { layer: 'A-ANNO', x: w + gap, y: -gap - isoH - 180, h: 80, txt: 'ISOMETRIC VIEW' }
  );

  return buildR12Dxf(lines, texts);
}
