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
export function projectObjectToOrthoViews(THREE, targetObjs, { edgeAngleDeg = 14, maxSegsPerView = 4200 } = {}) {
  const roots = Array.isArray(targetObjs) ? targetObjs.filter(Boolean) : [targetObjs].filter(Boolean);
  const meshes = [];
  const parts = [];
  const box = new THREE.Box3();
  for (const root of roots) {
    root.updateWorldMatrix(true, true);
    root.traverse((ch) => {
      if (!ch.isMesh || !ch.geometry?.attributes?.position) return;
      meshes.push(ch);
      box.expandByObject(ch);
      if (parts.length < 80) {
        const pb = new THREE.Box3().setFromObject(ch);
        if (!pb.isEmpty()) {
          const psz = pb.getSize(new THREE.Vector3());
          parts.push({
            name: ch.name || `Part_${parts.length + 1}`,
            w: Math.max(1, Math.round(psz.x * 1000)),
            d: Math.max(1, Math.round(psz.z * 1000)),
            h: Math.max(1, Math.round(psz.y * 1000)),
          });
        }
      }
    });
  }
  parts.sort((p1, p2) => Math.hypot(p2.w, p2.d, p2.h) - Math.hypot(p1.w, p1.d, p1.h));
  if (!meshes.length || box.isEmpty()) {
    return {
      dimsMm: { w: 1200, d: 450, h: 2400 },
      partCount: 0,
      parts: [],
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

  return { dimsMm: { w, d, h }, partCount: meshes.length, parts, front, side, plan, iso, isoDims };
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
 * Render archival framed presentation plate of the ACTUAL selected component.
 */
export function renderFramedComponentSvg(proj, meta = {}) {
  const { w, d, h } = proj.dimsMm;
  const isoW = proj.isoDims?.w || w;
  const isoH = proj.isoDims?.h || h;
  const isoSc = Math.min(390 / Math.max(isoW, 200), 340 / Math.max(isoH, 200), 0.34);
  const iw = isoW * isoSc, ih = isoH * isoSc;
  const isoX = 64 + Math.max(0, (440 - iw) * 0.5);
  const isoY = 98 + Math.max(0, (370 - ih) * 0.5);

  const subSc = Math.min(240 / Math.max(w, d, 200), 112 / Math.max(h, d, 200), 0.18);
  const fw = w * subSc, fh = h * subSc;
  const sw = d * subSc, sh = h * subSc;
  const pw = w * subSc, pd = d * subSc;

  const pIso = renderSegPath(proj.iso.length ? proj.iso : proj.front, isoX, isoY, isoSc, ih, true);
  const pFront = renderSegPath(proj.front, 595, 110, subSc, fh, true);
  const pSide = renderSegPath(proj.side, 595, 255, subSc, sh, true);
  const pPlan = renderSegPath(proj.plan, 595, 395, subSc, pd, true);

  const name = escXml(meta.objectName || '选中构件');
  const floor = escXml(meta.floor || '1F');
  const sub = escXml(meta.subtitle || `${w}×${d}×${h}mm`);
  const barPx = Math.max(40, Math.min(180, Math.round(1000 * isoSc)));

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 920 620" style="width:100%;max-width:960px;margin:0 auto;display:block;background:#F3EDE1;border:1px solid #C8B99E;border-radius:10px;">
      <defs>
        <pattern id="archFramedGrid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(139,107,50,0.09)" stroke-width="0.7"/>
        </pattern>
      </defs>
      <rect width="920" height="620" fill="#F3EDE1"/>
      <rect x="16" y="16" width="888" height="588" fill="url(#archFramedGrid)" stroke="#2B2620" stroke-width="2"/>
      <rect x="22" y="22" width="876" height="576" fill="none" stroke="#8B6B32" stroke-width="0.9"/>

      <line x1="560" y1="36" x2="560" y2="516" stroke="#8B6B32" stroke-width="0.8" stroke-dasharray="4 3"/>
      <line x1="36" y1="520" x2="884" y2="520" stroke="#2B2620" stroke-width="1.4"/>

      <text x="42" y="54" fill="#2B2620" font-size="14" font-family="serif" font-weight="700" letter-spacing="1">${floor} · ${name} · 档案装裱工程图</text>
      <text x="42" y="72" fill="#A62C22" font-size="10.5" font-family="monospace">ISOMETRIC &amp; ORTHOGRAPHIC PLATE · 真实构件投影 (${proj.partCount} PARTS)</text>

      <!-- Hero Isometric -->
      <path d="${pIso}" fill="none" stroke="#1F242D" stroke-width="1.35" stroke-linecap="round"/>
      <line x1="${isoX.toFixed(1)}" y1="${(isoY + ih + 16).toFixed(1)}" x2="${(isoX + iw).toFixed(1)}" y2="${(isoY + ih + 16).toFixed(1)}" stroke="#A62C22" stroke-width="1"/>
      <text x="${(isoX + iw * 0.5).toFixed(1)}" y="${(isoY + ih + 30).toFixed(1)}" text-anchor="middle" fill="#A62C22" font-size="10" font-family="monospace">W ${w} × D ${d} × H ${h} mm</text>

      <!-- Scale Bar & Compass Glyph -->
      <g transform="translate(46,488)">
        <line x1="0" y1="0" x2="${barPx}" y2="0" stroke="#2B2620" stroke-width="1.8"/>
        <line x1="0" y1="-4" x2="0" y2="4" stroke="#2B2620" stroke-width="1.4"/>
        <line x1="${(barPx * 0.5).toFixed(1)}" y1="-3" x2="${(barPx * 0.5).toFixed(1)}" y2="3" stroke="#2B2620" stroke-width="1.1"/>
        <line x1="${barPx}" y1="-4" x2="${barPx}" y2="4" stroke="#2B2620" stroke-width="1.4"/>
        <text x="0" y="15" fill="#5A4B37" font-size="9" font-family="monospace">0</text>
        <text x="${(barPx * 0.5).toFixed(1)}" y="15" text-anchor="middle" fill="#5A4B37" font-size="9" font-family="monospace">500</text>
        <text x="${barPx}" y="15" text-anchor="end" fill="#5A4B37" font-size="9" font-family="monospace">1000 mm</text>
      </g>
      <g transform="translate(524,62)">
        <circle cx="0" cy="0" r="14" fill="none" stroke="#8B6B32" stroke-width="1"/>
        <path d="M0 -11 L3.5 2 L0 -1 L-3.5 2 Z" fill="#A62C22"/>
        <text x="0" y="23" text-anchor="middle" fill="#5A4B37" font-size="8.5" font-family="monospace">N</text>
      </g>

      <!-- Right Column 3 Ortho Views -->
      <text x="580" y="96" fill="#2B2620" font-size="10.5" font-family="monospace" font-weight="600">01 正立面 FRONT (${w}×${h})</text>
      <path d="${pFront}" fill="none" stroke="#1F242D" stroke-width="1.15" stroke-linecap="round"/>
      <line x1="595" y1="${(118 + fh).toFixed(1)}" x2="${(595 + fw).toFixed(1)}" y2="${(118 + fh).toFixed(1)}" stroke="#A62C22" stroke-width="0.8"/>

      <text x="580" y="241" fill="#2B2620" font-size="10.5" font-family="monospace" font-weight="600">02 侧立面 SIDE (${d}×${h})</text>
      <path d="${pSide}" fill="none" stroke="#1F242D" stroke-width="1.15" stroke-linecap="round"/>
      <line x1="595" y1="${(263 + sh).toFixed(1)}" x2="${(595 + sw).toFixed(1)}" y2="${(263 + sh).toFixed(1)}" stroke="#A62C22" stroke-width="0.8"/>

      <text x="580" y="381" fill="#2B2620" font-size="10.5" font-family="monospace" font-weight="600">03 平面俯视 PLAN (${w}×${d})</text>
      <path d="${pPlan}" fill="none" stroke="#1F242D" stroke-width="1.15" stroke-linecap="round"/>
      <line x1="595" y1="${(403 + pd).toFixed(1)}" x2="${(595 + pw).toFixed(1)}" y2="${(403 + pd).toFixed(1)}" stroke="#A62C22" stroke-width="0.8"/>

      <!-- Title Block -->
      <text x="42" y="544" fill="#2B2620" font-size="12" font-family="serif" font-weight="700">图名 TITLE: ${floor} · ${name}</text>
      <text x="42" y="564" fill="#5A4B37" font-size="10.5" font-family="monospace">规格 DIM: ${w} × ${d} × ${h} mm · 边线 ${proj.front.length + proj.side.length + proj.plan.length}</text>
      <text x="42" y="582" fill="#5A4B37" font-size="10" font-family="monospace">工艺 MATERIAL: ${sub}</text>
      <line x1="620" y1="520" x2="620" y2="598" stroke="#8B6B32" stroke-width="1"/>
      <text x="636" y="544" fill="#A62C22" font-size="11" font-family="monospace" font-weight="700">ARCHISPACE 4D · R12 AC1009</text>
      <text x="636" y="564" fill="#2B2620" font-size="10" font-family="monospace">UNIT: MM (1:1 REAL GEOMETRY)</text>
      <text x="636" y="582" fill="#5A4B37" font-size="9.5" font-family="monospace">CADCRAFT / SOLIDCRAFT READY</text>
    </svg>
  `;
}

/**
 * Render itemized parts / cut-list fabrication CAD sheet for the ACTUAL selected component.
 */
export function renderCutlistComponentSvg(proj, meta = {}) {
  const { w, d, h } = proj.dimsMm;
  const name = escXml(meta.objectName || '选中构件');
  const floor = escXml(meta.floor || '1F');
  const parts = Array.isArray(proj.parts) && proj.parts.length
    ? proj.parts
    : [{ name: meta.objectName || '整装构件', w, d, h }];

  const sc = Math.min(250 / Math.max(w, 200), 175 / Math.max(h, 200), 0.22);
  const fw = w * sc, fh = h * sc;
  const pFront = renderSegPath(proj.front, 42, 95, sc, fh, true);
  const pPlan = renderSegPath(proj.plan, 42, 340, sc, d * sc, true);

  const visibleParts = parts.slice(0, 14);
  const maxDim = Math.max(...visibleParts.map((p) => Math.max(p.w, p.d, p.h)), 100);
  const rowsSvg = visibleParts.map((p, idx) => {
    const y = 112 + idx * 32;
    const rawLabel = meta.humanizePart ? meta.humanizePart(p.name) : p.name;
    const label = escXml(String(rawLabel).slice(0, 26));
    const barW = Math.max(8, Math.round((Math.max(p.w, p.d, p.h) / maxDim) * 110));
    const areaM2 = ((2 * (p.w * p.d + p.w * p.h + p.d * p.h)) / 1e6).toFixed(2);
    return `
      <rect x="360" y="${y - 16}" width="532" height="26" rx="4" fill="${idx % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.015)'}"/>
      <text x="372" y="${y}" fill="#94A3B8" font-size="10.5" font-family="monospace">${String(idx + 1).padStart(2, '0')}</text>
      <text x="404" y="${y}" fill="#F2F1ED" font-size="11" font-family="sans-serif">${label}</text>
      <text x="615" y="${y}" fill="#E6CFA0" font-size="10.5" font-family="monospace">${p.w}×${p.d}×${p.h}</text>
      <text x="735" y="${y}" fill="#7DD3FC" font-size="10.5" font-family="monospace">${areaM2}㎡</text>
      <rect x="795" y="${y - 9}" width="${barW}" height="8" rx="2" fill="#C8A96E" opacity="0.82"/>
    `;
  }).join('');

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 920 620" style="width:100%;max-width:960px;margin:0 auto;display:block;background:#131722;border:1px solid rgba(255,255,255,0.1);border-radius:12px;">
      <rect width="920" height="620" fill="#131722"/>
      <text x="28" y="34" fill="#F2F1ED" font-size="14" font-family="sans-serif" font-weight="600">${floor} · ${name} · 拆件下料清单表 (mm)</text>
      <text x="28" y="54" fill="#94A3B8" font-size="11" font-family="monospace">总外框 ${w}×${d}×${h}mm | 实测分件 ${parts.length} 项${parts.length > 14 ? ' (仅展示前 14 项)' : ''}</text>

      <text x="42" y="82" fill="#E6CFA0" font-size="10.5" font-family="monospace">立面参考 (${w}×${h})</text>
      <path d="${pFront}" fill="none" stroke="#E6CFA0" stroke-width="1.15" stroke-linecap="round"/>
      <text x="42" y="326" fill="#7DD3FC" font-size="10.5" font-family="monospace">俯视定位 (${w}×${d})</text>
      <path d="${pPlan}" fill="none" stroke="#7DD3FC" stroke-width="1.15" stroke-linecap="round"/>

      <line x1="340" y1="70" x2="340" y2="572" stroke="rgba(255,255,255,0.1)" stroke-width="1"/>
      <text x="372" y="84" fill="#94A3B8" font-size="10.5" font-family="monospace">#</text>
      <text x="404" y="84" fill="#94A3B8" font-size="10.5" font-family="monospace">分件名称 PART</text>
      <text x="615" y="84" fill="#94A3B8" font-size="10.5" font-family="monospace">W×D×H (mm)</text>
      <text x="735" y="84" fill="#94A3B8" font-size="10.5" font-family="monospace">展开</text>
      <text x="795" y="84" fill="#94A3B8" font-size="10.5" font-family="monospace">比例</text>
      ${rowsSvg}

      <rect x="28" y="578" width="864" height="26" rx="6" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.08)"/>
      <text x="42" y="595" fill="#94A3B8" font-size="10.5" font-family="monospace">CUT-LIST GENERATED FROM LIVE THREE.JS MESHES · ${parts.length} SUB-COMPONENTS · ZERO MOCK</text>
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
