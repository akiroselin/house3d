/**
 * R12 (AC1009) DXF Writer + Architectural 4-View Orthographic Projection Kernel (opt150)
 * Drafting conventions aligned with generate_2f_northbed_opencab_cad.py & pure Rust CADCraft/SolidCraft.
 */

const BASE_LAYER_COLORS = {
  '0': 7,
  'A-WALL': 7,
  'A-WALL-NEW': 1,
  'A-WALL-DEMO': 8,
  'A-CAB-OUT': 4,
  'A-CAB-IN': 7,
  'A-DRW': 3,
  'A-GLAZ': 4,
  'A-STONE': 2,
  'A-LIGHT': 1,
  'A-HIDDEN': 8,
  'A-FURN': 6,
  'A-FURN-ISO': 6,
  'A-DOOR': 4,
  'A-WIND': 5,
  'A-DIM': 2,
  'A-ANNO': 7,
  'A-ANNO-TTLB': 7,
  'A-ANNO-TEXT': 2,
};

const SVG_LAYER_STYLE = {
  'A-WALL':      { stroke: '#94A3B8', width: 1.25, dash: '' },
  'A-CAB-OUT':   { stroke: '#22D3EE', width: 1.50, dash: '' },
  'A-CAB-IN':    { stroke: '#E2E8F0', width: 1.05, dash: '' },
  'A-DRW':       { stroke: '#4ADE80', width: 1.30, dash: '' },
  'A-GLAZ':      { stroke: '#38BDF8', width: 0.90, dash: '5 3' },
  'A-STONE':     { stroke: '#FACC15', width: 1.35, dash: '' },
  'A-LIGHT':     { stroke: '#F87171', width: 1.10, dash: '' },
  'A-HIDDEN':    { stroke: '#64748B', width: 0.85, dash: '5 4' },
  'A-FURN':      { stroke: '#22D3EE', width: 1.35, dash: '' },
  'A-FURN-ISO':  { stroke: '#C4B5FD', width: 1.15, dash: '' },
};

const LAYER_PRIORITY = {
  'A-DRW': 6,
  'A-STONE': 5,
  'A-LIGHT': 5,
  'A-GLAZ': 4,
  'A-CAB-OUT': 3,
  'A-CAB-IN': 2,
  'A-HIDDEN': 1,
};

function sanitizeDxfText(str) {
  return String(str ?? '').replace(/[\r\n]+/g, ' ').trim();
}

export function classifyMeshCadLayer(meshName) {
  const n = String(meshName || '');
  const leaf = n.replace(/^Sand3D_sand3d_[a-z0-9]+_/i, '');
  if (/hidden|conceal|dash|backreveal|reveal/i.test(leaf)) return 'A-HIDDEN';
  if (/drw|drawer|抽屉|indrw/i.test(leaf)) return 'A-DRW';
  if (/glaz|glass|fluted|mirror|玻璃|长虹|镜/i.test(leaf)) return 'A-GLAZ';
  if (/led|light|lamp|halo|sconce|bulb|diffuser|shade|灯/i.test(leaf)) return 'A-LIGHT';
  if (/stone|marble|onyx|travertine|teardrop|rock|boulder|pebble|plinth|gravel|counter|石|玉|台面/i.test(leaf)) return 'A-STONE';
  if (/shelf|bogustile|bogutop|bogubot|bogudiv|rod|handle|pull|inner|div|slat|cushion|pad|stretcher|apron|foil|moss|tile|层板|挂杆|拉手|隔板/i.test(leaf)) return 'A-CAB-IN';
  return 'A-CAB-OUT';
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

  const pad = 420;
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
  p(9, '$INSUNITS', 70, 4);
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

  p(0, 'TABLE', 2, 'LTYPE', 70, 2);
  p(0, 'LTYPE', 2, 'CONTINUOUS', 70, 0, 3, 'Solid line', 72, 65, 73, 0, 40, '0.0');
  p(0, 'LTYPE', 2, 'DASHED', 70, 0, 3, 'Dashed', 72, 65, 73, 2, 40, '25.0', 49, '15.0', 49, '-10.0');
  p(0, 'ENDTAB');

  p(0, 'TABLE', 2, 'LAYER', 70, layerNames.size);
  for (const ln of layerNames) {
    const lt = ln === 'A-HIDDEN' ? 'DASHED' : 'CONTINUOUS';
    p(0, 'LAYER', 2, ln, 70, 0, 62, BASE_LAYER_COLORS[ln] ?? 7, 6, lt);
  }
  p(0, 'ENDTAB');

  p(0, 'TABLE', 2, 'STYLE', 70, 1);
  p(0, 'STYLE', 2, 'STANDARD', 70, 0, 40, '0.0', 41, '1.0', 50, '0.0', 71, 0, 42, '120.0', 3, 'txt', 4, '');
  p(0, 'ENDTAB');
  p(0, 'ENDSEC');

  p(0, 'SECTION', 2, 'BLOCKS', 0, 'ENDSEC');

  p(0, 'SECTION', 2, 'ENTITIES');
  for (const l of cleanLines) {
    const lt = (l.dashed || l.layer === 'A-HIDDEN') ? 'DASHED' : 'CONTINUOUS';
    p(
      0, 'LINE', 8, l.layer || 'A-CAB-OUT',
      6, lt,
      10, l.x1.toFixed(2), 20, l.y1.toFixed(2), 30, '0.0',
      11, l.x2.toFixed(2), 21, l.y2.toFixed(2), 31, '0.0'
    );
  }
  for (const t of cleanTexts) {
    p(
      0, 'TEXT', 8, t.layer || 'A-ANNO',
      10, t.x.toFixed(2), 20, t.y.toFixed(2), 30, '0.0',
      40, (t.h || 75).toFixed(1),
      7, 'STANDARD',
      1, sanitizeDxfText(t.txt)
    );
  }
  p(0, 'ENDSEC', 0, 'EOF');
  return out.join('\r\n') + '\r\n';
}

function pickWeightedAxisBreaks(weightedSamples, span, maxBreaks = 9, mergeTol = 28) {
  if (!Number.isFinite(span) || span < 80) return [0, Math.max(10, Math.round(span || 100))];
  const edgeGuard = Math.max(mergeTol, Math.min(48, span * 0.025));
  const clean = (weightedSamples || [])
    .filter((s) => Number.isFinite(s?.pos) && Number.isFinite(s?.weight) && s.weight > 0)
    .map((s) => ({ pos: Math.max(0, Math.min(span, s.pos)), weight: s.weight }))
    .filter((s) => s.pos > edgeGuard && span - s.pos > edgeGuard)
    .sort((a, b) => a.pos - b.pos);

  if (!clean.length) return [0, Math.round(span)];

  // Merge neighboring board faces (e.g. left+right edges of 18-22mm divider) into ONE weighted centerline
  const clusters = [];
  let grp = [clean[0]];
  for (let i = 1; i < clean.length; i += 1) {
    if (clean[i].pos - grp[grp.length - 1].pos <= mergeTol) {
      grp.push(clean[i]);
    } else {
      const wSum = grp.reduce((a, b) => a + b.weight, 0);
      const pAvg = grp.reduce((a, b) => a + b.pos * b.weight, 0) / wSum;
      clusters.push({ pos: Math.round(pAvg), weight: wSum });
      grp = [clean[i]];
    }
  }
  {
    const wSum = grp.reduce((a, b) => a + b.weight, 0);
    const pAvg = grp.reduce((a, b) => a + b.pos * b.weight, 0) / wSum;
    clusters.push({ pos: Math.round(pAvg), weight: wSum });
  }

  // Pick strongest architectural axes first, dropping weak noise (< 28% of primary divider weight)
  const minSpacing = Math.max(85, span * 0.048);
  clusters.sort((a, b) => b.weight - a.weight);
  const maxWeight = clusters[0].weight;
  const weightFloor = maxWeight * 0.28;
  const picked = [];
  const limitInner = Math.max(1, maxBreaks - 2);
  for (const c of clusters) {
    if (picked.length >= limitInner) break;
    if (c.weight < weightFloor) break;
    if (c.pos < minSpacing || span - c.pos < minSpacing) continue;
    if (picked.some((p) => Math.abs(p - c.pos) < minSpacing)) continue;
    picked.push(c.pos);
  }
  picked.sort((a, b) => a - b);
  return [0, ...picked, Math.round(span)];
}

function extractSubDimensions(parts, front, side, w, h, d) {
  const CAB_LAYERS = new Set(['A-CAB-OUT', 'A-CAB-IN', 'A-GLAZ', 'A-DRW']);
  const SKIP_DIM_LAYERS = new Set(['A-HDW', 'A-LIGHT']);
  const fxSamples = [];
  const fySamples = [];
  const szSamples = [];

  for (const s of front) {
    if (SKIP_DIM_LAYERS.has(s.layer)) continue;
    const boost = CAB_LAYERS.has(s.layer) ? 1.4 : 1.0;
    const dx = Math.abs(s.x2 - s.x1);
    const dy = Math.abs(s.y2 - s.y1);
    if (dx <= 4 && dy >= h * 0.22) {
      fxSamples.push({ pos: (s.x1 + s.x2) * 0.5, weight: dy * boost });
    }
    if (dy <= 4 && dx >= w * 0.18) {
      fySamples.push({ pos: (s.y1 + s.y2) * 0.5, weight: dx * boost });
    }
  }
  for (const s of side) {
    if (SKIP_DIM_LAYERS.has(s.layer)) continue;
    const dx = Math.abs(s.x2 - s.x1);
    const dy = Math.abs(s.y2 - s.y1);
    if (dx <= 4 && dy >= h * 0.22) {
      szSamples.push({ pos: (s.x1 + s.x2) * 0.5, weight: dy });
    }
  }

  if (fxSamples.length < 2) {
    for (const p of parts) {
      if (p.w >= 35 && p.h >= h * 0.18) {
        const pw = Math.max(10, p.h * 0.6);
        fxSamples.push({ pos: p.x0, weight: pw }, { pos: p.x1, weight: pw });
      }
    }
  }
  if (fySamples.length < 2) {
    for (const p of parts) {
      if (p.h >= 35 && p.w >= w * 0.18) {
        const pw = Math.max(10, p.w * 0.6);
        fySamples.push({ pos: p.y0, weight: pw }, { pos: p.y1, weight: pw });
      }
    }
  }

  return {
    frontX: pickWeightedAxisBreaks(fxSamples, w, 9, 28),
    frontY: pickWeightedAxisBreaks(fySamples, h, 8, 28),
    sideZ: pickWeightedAxisBreaks(szSamples, d, 5, 28),
  };
}

/**
 * Project real Three.js meshes/groups to semantic-layered 2D engineering views (mm).
 */
export function projectObjectToOrthoViews(THREE, targetObjs, { edgeAngleDeg = 14, maxSegsPerView = 4800 } = {}) {
  const roots = Array.isArray(targetObjs) ? targetObjs.filter(Boolean) : [targetObjs].filter(Boolean);
  const meshes = [];
  const partsRaw = [];
  const box = new THREE.Box3();
  for (const root of roots) {
    root.updateWorldMatrix(true, true);
    root.traverse((ch) => {
      if (!ch.isMesh || !ch.geometry?.attributes?.position) return;
      if (ch.userData?._nlHidden || ch.visible === false) return;
      meshes.push(ch);
      box.expandByObject(ch);
      const pb = new THREE.Box3().setFromObject(ch);
      if (!pb.isEmpty()) {
        const psz = pb.getSize(new THREE.Vector3());
        partsRaw.push({
          name: ch.name || `Part_${partsRaw.length + 1}`,
          layer: classifyMeshCadLayer(ch.name),
          boxMin: pb.min.clone(),
          boxMax: pb.max.clone(),
          w: Math.max(1, Math.round(psz.x * 1000)),
          d: Math.max(1, Math.round(psz.z * 1000)),
          h: Math.max(1, Math.round(psz.y * 1000)),
        });
      }
    });
  }

  if (!meshes.length || box.isEmpty()) {
    return {
      dimsMm: { w: 1200, d: 450, h: 2400 },
      partCount: 0,
      parts: [],
      subDims: { frontX: [0, 1200], frontY: [0, 2400], sideZ: [0, 450] },
      front: [
        { x1: 0, y1: 0, x2: 1200, y2: 0, layer: 'A-CAB-OUT' },
        { x1: 1200, y1: 0, x2: 1200, y2: 2400, layer: 'A-CAB-OUT' },
        { x1: 1200, y1: 2400, x2: 0, y2: 2400, layer: 'A-CAB-OUT' },
        { x1: 0, y1: 2400, x2: 0, y2: 0, layer: 'A-CAB-OUT' },
      ],
      side: [
        { x1: 0, y1: 0, x2: 450, y2: 0, layer: 'A-CAB-OUT' },
        { x1: 450, y1: 0, x2: 450, y2: 2400, layer: 'A-CAB-OUT' },
        { x1: 450, y1: 2400, x2: 0, y2: 2400, layer: 'A-CAB-OUT' },
        { x1: 0, y1: 2400, x2: 0, y2: 0, layer: 'A-CAB-OUT' },
      ],
      plan: [
        { x1: 0, y1: 0, x2: 1200, y2: 0, layer: 'A-CAB-OUT' },
        { x1: 1200, y1: 0, x2: 1200, y2: 450, layer: 'A-CAB-OUT' },
        { x1: 1200, y1: 450, x2: 0, y2: 450, layer: 'A-CAB-OUT' },
        { x1: 0, y1: 450, x2: 0, y2: 0, layer: 'A-CAB-OUT' },
      ],
      iso: [],
      isoDims: { w: 1200, h: 2400 },
    };
  }

  const sz = box.getSize(new THREE.Vector3());
  const w = Math.max(10, Math.round(sz.x * 1000));
  const h = Math.max(10, Math.round(sz.y * 1000));
  const d = Math.max(10, Math.round(sz.z * 1000));
  const ox = box.min.x, oy = box.min.y, oz = box.min.z;

  const parts = partsRaw.map((p) => ({
    name: p.name,
    layer: p.layer,
    w: p.w,
    d: p.d,
    h: p.h,
    x0: Math.round((p.boxMin.x - ox) * 1000),
    x1: Math.round((p.boxMax.x - ox) * 1000),
    y0: Math.round((p.boxMin.y - oy) * 1000),
    y1: Math.round((p.boxMax.y - oy) * 1000),
    z0: Math.round((p.boxMin.z - oz) * 1000),
    z1: Math.round((p.boxMax.z - oz) * 1000),
  }));
  parts.sort((p1, p2) => Math.hypot(p2.w, p2.d, p2.h) - Math.hypot(p1.w, p1.d, p1.h));
  const trimmedParts = parts.slice(0, 80);

  const front = [], side = [], plan = [], isoRaw = [];
  const seenFront = new Map(), seenSide = new Map(), seenPlan = new Map(), seenIso = new Map();
  const a = new THREE.Vector3(), b = new THREE.Vector3();
  const COS30 = Math.cos(Math.PI / 6);
  const SIN30 = 0.5;

  const pushUnique = (arr, seenMap, x1, y1, x2, y2, layer) => {
    if (Math.hypot(x2 - x1, y2 - y1) < 2) return;
    const q = (v) => Math.round(v / 2) * 2;
    const kx1 = q(x1), ky1 = q(y1), kx2 = q(x2), ky2 = q(y2);
    const key = (kx1 < kx2 || (kx1 === kx2 && ky1 <= ky2))
      ? `${kx1},${ky1},${kx2},${ky2}`
      : `${kx2},${ky2},${kx1},${ky1}`;
    const existingIdx = seenMap.get(key);
    if (existingIdx !== undefined) {
      const prevLayer = arr[existingIdx].layer;
      if ((LAYER_PRIORITY[layer] || 1) > (LAYER_PRIORITY[prevLayer] || 1)) {
        arr[existingIdx].layer = layer;
      }
      return;
    }
    if (arr.length >= maxSegsPerView) return;
    seenMap.set(key, arr.length);
    arr.push({ x1, y1, x2, y2, layer });
  };

  for (const ch of meshes) {
    const layer = classifyMeshCadLayer(ch.name);
    const edges = new THREE.EdgesGeometry(ch.geometry, edgeAngleDeg);
    const pos = edges.attributes.position;
    for (let i = 0; i + 1 < pos.count; i += 2) {
      a.fromBufferAttribute(pos, i).applyMatrix4(ch.matrixWorld);
      b.fromBufferAttribute(pos, i + 1).applyMatrix4(ch.matrixWorld);
      const ax = (a.x - ox) * 1000, ay = (a.y - oy) * 1000, az = (a.z - oz) * 1000;
      const bx = (b.x - ox) * 1000, by = (b.y - oy) * 1000, bz = (b.z - oz) * 1000;

      pushUnique(front, seenFront, ax, ay, bx, by, layer);
      pushUnique(side, seenSide, az, ay, bz, by, layer);
      pushUnique(plan, seenPlan, ax, d - az, bx, d - bz, layer);

      const ix1 = (ax - az) * COS30, iy1 = ay - (ax + az) * SIN30 + d * 0.6;
      const ix2 = (bx - bz) * COS30, iy2 = by - (bx + bz) * SIN30 + d * 0.6;
      pushUnique(isoRaw, seenIso, ix1, iy1, ix2, iy2, layer);
    }
    edges.dispose();
  }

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
    layer: s.layer,
  }));
  const isoDims = {
    w: Math.max(100, Math.round((iMaxX > -1e8 ? iMaxX - iMinX : w))),
    h: Math.max(100, Math.round((iMaxY > -1e8 ? iMaxY - iMinY : h))),
  };

  const subDims = extractSubDimensions(trimmedParts, front, side, w, h, d);
  return { dimsMm: { w, d, h }, partCount: meshes.length, parts: trimmedParts, subDims, front, side, plan, iso, isoDims };
}

function escXml(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function renderSegPath(segs, tx, ty, sc, viewH) {
  return segs.map((s) => {
    const x1 = (tx + s.x1 * sc).toFixed(1);
    const y1 = (ty + (viewH - s.y1 * sc)).toFixed(1);
    const x2 = (tx + s.x2 * sc).toFixed(1);
    const y2 = (ty + (viewH - s.y2 * sc)).toFixed(1);
    return `M${x1} ${y1}L${x2} ${y2}`;
  }).join('');
}

function renderLayeredSvgPaths(segs, tx, ty, sc, viewH, styleMap = SVG_LAYER_STYLE) {
  const byLayer = new Map();
  for (const s of segs) {
    const lyr = s.layer || 'A-CAB-OUT';
    if (!byLayer.has(lyr)) byLayer.set(lyr, []);
    byLayer.get(lyr).push(s);
  }
  const order = ['A-WALL', 'A-HIDDEN', 'A-CAB-IN', 'A-GLAZ', 'A-CAB-OUT', 'A-DRW', 'A-STONE', 'A-LIGHT', 'A-FURN', 'A-FURN-ISO'];
  const layers = Array.from(byLayer.keys()).sort((a, b) => (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99));
  return layers.map((lyr) => {
    const st = styleMap[lyr] || styleMap['A-CAB-OUT'];
    const dAttr = renderSegPath(byLayer.get(lyr), tx, ty, sc, viewH);
    const dashAttr = st.dash ? ` stroke-dasharray="${st.dash}"` : '';
    return `<path d="${dAttr}" fill="none" stroke="${st.stroke}" stroke-width="${st.width}"${dashAttr} stroke-linecap="round"/>`;
  }).join('');
}

function svgDimH(x1, x2, yLine, yRef, label, color = '#FACC15', textAbove = true) {
  if (Math.abs(x2 - x1) < 8) return '';
  const a = Math.min(x1, x2), b = Math.max(x1, x2);
  const extOver = yLine <= yRef ? -5 : 5;
  const ty = textAbove ? yLine - 4.5 : yLine + 11.5;
  const tk = 4.2;
  return `
    <line x1="${a.toFixed(1)}" y1="${yRef.toFixed(1)}" x2="${a.toFixed(1)}" y2="${(yLine + extOver).toFixed(1)}" stroke="${color}" stroke-width="0.65" stroke-opacity="0.72"/>
    <line x1="${b.toFixed(1)}" y1="${yRef.toFixed(1)}" x2="${b.toFixed(1)}" y2="${(yLine + extOver).toFixed(1)}" stroke="${color}" stroke-width="0.65" stroke-opacity="0.72"/>
    <line x1="${(a - 3).toFixed(1)}" y1="${yLine.toFixed(1)}" x2="${(b + 3).toFixed(1)}" y2="${yLine.toFixed(1)}" stroke="${color}" stroke-width="0.9"/>
    <line x1="${(a - tk).toFixed(1)}" y1="${(yLine + tk).toFixed(1)}" x2="${(a + tk).toFixed(1)}" y2="${(yLine - tk).toFixed(1)}" stroke="${color}" stroke-width="1.25"/>
    <line x1="${(b - tk).toFixed(1)}" y1="${(yLine + tk).toFixed(1)}" x2="${(b + tk).toFixed(1)}" y2="${(yLine - tk).toFixed(1)}" stroke="${color}" stroke-width="1.25"/>
    <text x="${((a + b) * 0.5).toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="middle" fill="${color}" font-size="10" font-family="monospace" font-weight="600">${escXml(label)}</text>
  `;
}

function svgDimV(y1, y2, xLine, xRef, label, color = '#FACC15', textRight = true) {
  if (Math.abs(y2 - y1) < 8) return '';
  const a = Math.min(y1, y2), b = Math.max(y1, y2);
  const extOver = xLine >= xRef ? 5 : -5;
  const tx = textRight ? xLine + 11 : xLine - 11;
  const my = (a + b) * 0.5;
  const tk = 4.2;
  return `
    <line x1="${xRef.toFixed(1)}" y1="${a.toFixed(1)}" x2="${(xLine + extOver).toFixed(1)}" y2="${a.toFixed(1)}" stroke="${color}" stroke-width="0.65" stroke-opacity="0.72"/>
    <line x1="${xRef.toFixed(1)}" y1="${b.toFixed(1)}" x2="${(xLine + extOver).toFixed(1)}" y2="${b.toFixed(1)}" stroke="${color}" stroke-width="0.65" stroke-opacity="0.72"/>
    <line x1="${xLine.toFixed(1)}" y1="${(a - 3).toFixed(1)}" x2="${xLine.toFixed(1)}" y2="${(b + 3).toFixed(1)}" stroke="${color}" stroke-width="0.9"/>
    <line x1="${(xLine - tk).toFixed(1)}" y1="${(a + tk).toFixed(1)}" x2="${(xLine + tk).toFixed(1)}" y2="${(a - tk).toFixed(1)}" stroke="${color}" stroke-width="1.25"/>
    <line x1="${(xLine - tk).toFixed(1)}" y1="${(b + tk).toFixed(1)}" x2="${(xLine + tk).toFixed(1)}" y2="${(b - tk).toFixed(1)}" stroke="${color}" stroke-width="1.25"/>
    <text x="${tx.toFixed(1)}" y="${my.toFixed(1)}" text-anchor="middle" dominant-baseline="middle" transform="rotate(-90 ${tx.toFixed(1)} ${my.toFixed(1)})" fill="${color}" font-size="10" font-family="monospace" font-weight="600">${escXml(label)}</text>
  `;
}

function renderDatumFlag(x, y, label, color = '#38BDF8') {
  return `
    <line x1="${(x - 28).toFixed(1)}" y1="${y.toFixed(1)}" x2="${(x + 8).toFixed(1)}" y2="${y.toFixed(1)}" stroke="${color}" stroke-width="0.85"/>
    <polygon points="${(x - 14).toFixed(1)},${y.toFixed(1)} ${(x - 20).toFixed(1)},${(y - 8).toFixed(1)} ${(x - 8).toFixed(1)},${(y - 8).toFixed(1)}" fill="none" stroke="${color}" stroke-width="0.9"/>
    <text x="${(x - 26).toFixed(1)}" y="${(y - 12).toFixed(1)}" text-anchor="end" fill="${color}" font-size="9.5" font-family="monospace">${escXml(label)}</text>
  `;
}

/**
 * Render professional GB/T-aligned A3 architectural 4-view orthographic CAD sheet (viewBox 1440×940).
 */
export function renderOrthoFourViewSvg(proj, meta = {}) {
  const { w, d, h } = proj.dimsMm;
  const isoW = proj.isoDims?.w || w;
  const isoH = proj.isoDims?.h || h;
  const sub = proj.subDims || { frontX: [0, w], frontY: [0, h], sideZ: [0, d] };

  // Unified scale across Zone 01 (Front), Zone 02 (Side), and Zone 03 (Plan) with generous dim margins
  const sc = Math.min(
    415 / Math.max(w, 220),
    190 / Math.max(d, 180),
    296 / Math.max(h, 240),
    185 / Math.max(d, 180),
    0.36
  );
  const fw = w * sc, fh = h * sc;
  const sw = d * sc;
  const pd = d * sc;

  const frontX = 114 + Math.max(0, (415 - fw) * 0.42);
  const frontY = 192 + Math.max(0, (296 - fh) * 0.5);
  const sideX = 674 + Math.max(0, (190 - sw) * 0.38);
  const sideY = frontY;
  const planX = frontX;
  const planY = 616 + Math.max(0, (185 - pd) * 0.32);

  // Hero Isometric inside Zone 04 upper bay [932..1406, 78..468]
  const isoSc = Math.min(410 / Math.max(isoW, 240), 320 / Math.max(isoH, 240), 0.34);
  const iw = isoW * isoSc, ih = isoH * isoSc;
  const isoX = 944 + Math.max(0, (450 - iw) * 0.5);
  const isoY = 118 + Math.max(0, (336 - ih) * 0.5);

  const pFrontSvg = renderLayeredSvgPaths(proj.front, frontX, frontY, sc, fh);
  const pSideSvg = renderLayeredSvgPaths(proj.side, sideX, sideY, sc, fh);
  const pPlanSvg = renderLayeredSvgPaths(proj.plan, planX, planY, sc, pd);
  const pIsoSvg = renderLayeredSvgPaths(proj.iso.length ? proj.iso : proj.front, isoX, isoY, isoSc, ih);

  // Architectural axis bubbles (① ② ③ ...) aligned strictly to sub.frontX bay dividers
  let axisSvg = '';
  const axisY = frontY - 68;
  sub.frontX.forEach((axVal, idx) => {
    const cx = frontX + axVal * sc;
    const isOuter = idx === 0 || idx === sub.frontX.length - 1;
    const col = isOuter ? '#C8A96E' : '#38BDF8';
    axisSvg += `
      <line x1="${cx.toFixed(1)}" y1="${(axisY + 9).toFixed(1)}" x2="${cx.toFixed(1)}" y2="${(frontY - 2).toFixed(1)}" stroke="${col}" stroke-width="0.65" stroke-dasharray="3 3" stroke-opacity="0.34"/>
      <circle cx="${cx.toFixed(1)}" cy="${axisY.toFixed(1)}" r="8.5" fill="#0B111B" stroke="${col}" stroke-width="1"/>
      <text x="${cx.toFixed(1)}" y="${(axisY + 3.2).toFixed(1)}" text-anchor="middle" fill="${col}" font-size="9.5" font-family="monospace" font-weight="700">${idx + 1}</text>
    `;
  });

  // 2-tier Front horizontal dimensions (Tier 1 inner bays, Tier 2 total W)
  let dimsSvg = '';
  if (sub.frontX.length >= 3) {
    for (let i = 0; i < sub.frontX.length - 1; i++) {
      const a = sub.frontX[i], b = sub.frontX[i + 1];
      dimsSvg += svgDimH(frontX + a * sc, frontX + b * sc, frontY - 19, frontY, `${b - a}`, '#38BDF8', true);
    }
    dimsSvg += svgDimH(frontX, frontX + fw, frontY - 43, frontY, `总宽 ${w}`, '#FACC15', true);
  } else {
    dimsSvg += svgDimH(frontX, frontX + fw, frontY - 24, frontY, `总宽 W = ${w} mm`, '#FACC15', true);
  }

  // 2-tier Front vertical dimensions (Tier 1 inner heights, Tier 2 total H)
  if (sub.frontY.length >= 3) {
    for (let i = 0; i < sub.frontY.length - 1; i++) {
      const a = sub.frontY[i], b = sub.frontY[i + 1];
      dimsSvg += svgDimV(frontY + fh - b * sc, frontY + fh - a * sc, frontX + fw + 22, frontX + fw, `${b - a}`, '#38BDF8', true);
    }
    dimsSvg += svgDimV(frontY, frontY + fh, frontX + fw + 50, frontX + fw, `总高 ${h}`, '#FACC15', true);
  } else {
    dimsSvg += svgDimV(frontY, frontY + fh, frontX + fw + 26, frontX + fw, `总高 H = ${h} mm`, '#FACC15', true);
  }

  // Side depth dimensions (Tier 1 + Tier 2)
  if (sub.sideZ.length >= 3) {
    for (let i = 0; i < sub.sideZ.length - 1; i++) {
      const a = sub.sideZ[i], b = sub.sideZ[i + 1];
      dimsSvg += svgDimH(sideX + a * sc, sideX + b * sc, sideY - 19, sideY, `${b - a}`, '#38BDF8', true);
    }
    dimsSvg += svgDimH(sideX, sideX + sw, sideY - 43, sideY, `总深 ${d}`, '#FACC15', true);
  } else {
    dimsSvg += svgDimH(sideX, sideX + sw, sideY - 24, sideY, `深 D = ${d} mm`, '#FACC15', true);
  }

  // Plan outer dims + vertical sub-ticks echoed onto Plan for direct projection verification
  if (sub.frontX.length >= 3) {
    for (let i = 0; i < sub.frontX.length - 1; i++) {
      const a = sub.frontX[i], b = sub.frontX[i + 1];
      dimsSvg += svgDimH(planX + a * sc, planX + b * sc, planY + pd + 19, planY + pd, `${b - a}`, '#7DD3FC', false);
    }
    dimsSvg += svgDimH(planX, planX + fw, planY + pd + 42, planY + pd, `W = ${w} mm`, '#FACC15', false);
  } else {
    dimsSvg += svgDimH(planX, planX + fw, planY + pd + 24, planY + pd, `${w} mm`, '#7DD3FC', false);
  }
  dimsSvg += svgDimV(planY, planY + pd, planX - 24, planX, `D=${d}`, '#7DD3FC', false);

  // Elevation datum markers
  dimsSvg += renderDatumFlag(frontX - 10, frontY + fh, '±0.000');
  dimsSvg += renderDatumFlag(frontX - 10, frontY, `+${(h / 1000).toFixed(2)}m`);

  const baySegsX = [];
  for (let i = 0; i < sub.frontX.length - 1; i++) baySegsX.push(sub.frontX[i + 1] - sub.frontX[i]);
  const baySegsY = [];
  for (let i = 0; i < sub.frontY.length - 1; i++) baySegsY.push(sub.frontY[i + 1] - sub.frontY[i]);
  const baySummaryX = baySegsX.length ? baySegsX.join(' + ') + ' mm' : `${w} mm`;
  const baySummaryY = baySegsY.length ? baySegsY.join(' + ') + ' mm' : `${h} mm`;

  const name = escXml(meta.objectName || '选中构件');
  const floor = escXml(meta.floor || '1F');
  const matInfo = escXml(meta.subtitle || `${w}×${d}×${h}mm`);
  const ratioEst = Math.max(5, Math.round(1 / Math.max(0.01, sc * 0.28)));
  const zoomPct = Math.max(80, Math.min(260, Number(meta.zoomPct) || 100));
  const totalEdges = proj.front.length + proj.side.length + proj.plan.length;
  const scale500Px = Math.max(24, Math.min(90, Math.round(500 * sc)));

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 940" style="width:${zoomPct}%;min-width:100%;height:auto;margin:0 auto;display:block;background:#060A10;border:1px solid rgba(148,163,184,0.22);border-radius:10px;">
      <defs>
        <pattern id="cadRealGrid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(148,163,184,0.055)" stroke-width="0.75"/>
        </pattern>
        <pattern id="floorGroundHatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="8" stroke="rgba(148,163,184,0.34)" stroke-width="1"/>
        </pattern>
      </defs>
      <rect width="1440" height="940" fill="#060A10"/>
      <rect x="14" y="14" width="1412" height="912" fill="url(#cadRealGrid)" stroke="#334155" stroke-width="2"/>
      <rect x="20" y="20" width="1400" height="900" fill="none" stroke="rgba(200,169,110,0.48)" stroke-width="0.9"/>

      <!-- Sheet Header Band -->
      <rect x="20" y="20" width="1400" height="48" fill="rgba(15,23,42,0.72)"/>
      <line x1="20" y1="68" x2="1420" y2="68" stroke="rgba(200,169,110,0.38)" stroke-width="1"/>
      <text x="36" y="43" fill="#F8FAFC" font-size="15.5" font-family="PingFang SC, sans-serif" font-weight="600">${floor} · ${name} · 定制深化施工图 (1:1 MM 实测正交投影)</text>
      <text x="36" y="59" fill="#94A3B8" font-size="10" font-family="monospace">实体分件 ${proj.partCount} 件 · 投影边线 ${totalEdges} 条 · ${matInfo}</text>
      <rect x="1192" y="28" width="212" height="32" rx="4" fill="rgba(200,169,110,0.10)" stroke="rgba(200,169,110,0.45)"/>
      <text x="1298" y="48" text-anchor="middle" fill="#E6CFA0" font-size="11.5" font-family="monospace" font-weight="700">A-301 · A3 · 1:${ratioEst} · R12</text>

      <!-- Framed Viewports: Zone 01 Front, Zone 02 Side, Zone 03 Plan, Zone 04 Iso + Legend + TitleBlock -->
      <rect x="30" y="78" width="590" height="470" rx="6" fill="rgba(10,15,25,0.45)" stroke="rgba(148,163,184,0.22)"/>
      <rect x="30" y="78" width="590" height="24" rx="6" fill="rgba(30,41,59,0.52)"/>
      <text x="42" y="94" fill="#22D3EE" font-size="11.5" font-family="monospace" font-weight="700">01 正立面大样 FRONT ELEVATION (${w} × ${h} mm)</text>

      <rect x="630" y="78" width="290" height="470" rx="6" fill="rgba(10,15,25,0.45)" stroke="rgba(148,163,184,0.22)"/>
      <rect x="630" y="78" width="290" height="24" rx="6" fill="rgba(30,41,59,0.52)"/>
      <text x="642" y="94" fill="#22D3EE" font-size="11.5" font-family="monospace" font-weight="700">02 侧立面 / 剖面 SIDE (${d} × ${h})</text>

      <rect x="30" y="558" width="890" height="352" rx="6" fill="rgba(10,15,25,0.45)" stroke="rgba(148,163,184,0.22)"/>
      <rect x="30" y="558" width="890" height="24" rx="6" fill="rgba(30,41,59,0.52)"/>
      <text x="42" y="574" fill="#38BDF8" font-size="11.5" font-family="monospace" font-weight="700">03 平面俯视图 PLAN VIEW (${w} × ${d} mm · d=0 靠墙完成面基准)</text>

      <rect x="930" y="78" width="476" height="390" rx="6" fill="rgba(10,15,25,0.45)" stroke="rgba(148,163,184,0.22)"/>
      <rect x="930" y="78" width="476" height="24" rx="6" fill="rgba(30,41,59,0.52)"/>
      <text x="942" y="94" fill="#C4B5FD" font-size="11.5" font-family="monospace" font-weight="700">04 等轴测三维结构透视 ISOMETRIC (${proj.iso.length} 边)</text>

      <!-- Floor Baseline + Ground Hatch across Zone 01 & Zone 02 -->
      <line x1="48" y1="${(frontY + fh).toFixed(1)}" x2="904" y2="${(frontY + fh).toFixed(1)}" stroke="#64748B" stroke-width="1"/>
      <rect x="48" y="${(frontY + fh).toFixed(1)}" width="856" height="8" fill="url(#floorGroundHatch)"/>

      <!-- Plan Wall Backing Strip along d=0 -->
      <rect x="${(planX - 10).toFixed(1)}" y="${(planY - 8).toFixed(1)}" width="${(fw + 20).toFixed(1)}" height="8" fill="url(#floorGroundHatch)"/>
      <line x1="${(planX - 16).toFixed(1)}" y1="${planY.toFixed(1)}" x2="${(planX + fw + 16).toFixed(1)}" y2="${planY.toFixed(1)}" stroke="#94A3B8" stroke-width="1.4"/>

      <!-- Orthographic Geometry + Axes + Dimensions -->
      ${axisSvg}
      ${pFrontSvg}
      ${pSideSvg}
      ${pPlanSvg}
      ${dimsSvg}

      <!-- Section Cut Arrow A-A -->
      <line x1="${(frontX + fw * 0.5).toFixed(1)}" y1="${(frontY - 6).toFixed(1)}" x2="${(frontX + fw * 0.5).toFixed(1)}" y2="${(frontY + fh + 22).toFixed(1)}" stroke="#F87171" stroke-width="0.8" stroke-dasharray="6 4" stroke-opacity="0.7"/>
      <circle cx="${(frontX + fw * 0.5).toFixed(1)}" cy="${(frontY + fh + 26).toFixed(1)}" r="7.5" fill="#0B111B" stroke="#F87171" stroke-width="1"/>
      <text x="${(frontX + fw * 0.5).toFixed(1)}" y="${(frontY + fh + 29).toFixed(1)}" text-anchor="middle" fill="#F87171" font-size="8.5" font-family="monospace" font-weight="700">A</text>

      <!-- Isometric Geometry -->
      ${pIsoSvg}

      <!-- Zone 05: Layer Legend & Bay Schedule (930..1406, 478..682) -->
      <rect x="930" y="478" width="476" height="204" rx="6" fill="rgba(15,23,42,0.52)" stroke="rgba(148,163,184,0.24)"/>
      <text x="944" y="499" fill="#E6CFA0" font-size="11" font-family="monospace" font-weight="700">图层线型图例 &amp; 格位模数 SCHEDULE</text>
      <line x1="944" y1="518" x2="974" y2="518" stroke="#22D3EE" stroke-width="2"/><text x="982" y="522" fill="#CBD5E1" font-size="10.5" font-family="sans-serif">A-CAB-OUT 外框主轮廓</text>
      <line x1="1166" y1="518" x2="1196" y2="518" stroke="#E2E8F0" stroke-width="1.2"/><text x="1204" y="522" fill="#CBD5E1" font-size="10.5" font-family="sans-serif">A-CAB-IN 层板/格栅</text>
      <line x1="944" y1="540" x2="974" y2="540" stroke="#4ADE80" stroke-width="1.6"/><text x="982" y="544" fill="#CBD5E1" font-size="10.5" font-family="sans-serif">A-DRW 抽屉与分缝</text>
      <line x1="1166" y1="540" x2="1196" y2="540" stroke="#38BDF8" stroke-width="1.1" stroke-dasharray="5 3"/><text x="1204" y="544" fill="#CBD5E1" font-size="10.5" font-family="sans-serif">A-GLAZ 玻璃/镜门</text>
      <line x1="944" y1="562" x2="974" y2="562" stroke="#FACC15" stroke-width="1.5"/><text x="982" y="566" fill="#CBD5E1" font-size="10.5" font-family="sans-serif">A-STONE / A-DIM 标注</text>
      <line x1="1166" y1="562" x2="1196" y2="562" stroke="#F87171" stroke-width="1.3"/><text x="1204" y="566" fill="#CBD5E1" font-size="10.5" font-family="sans-serif">A-LIGHT 照明 / A-A剖面</text>
      <line x1="944" y1="582" x2="1392" y2="582" stroke="rgba(148,163,184,0.2)"/>
      <text x="944" y="601" fill="#94A3B8" font-size="9.5" font-family="monospace">X 向格位分布 (轴 ①–${sub.frontX.length}):</text>
      <text x="944" y="618" fill="#38BDF8" font-size="10.5" font-family="monospace">${escXml(baySummaryX.slice(0, 56))}</text>
      <text x="944" y="640" fill="#94A3B8" font-size="9.5" font-family="monospace">Y 向层高分段 (${sub.frontY.length - 1} 段):</text>
      <text x="944" y="657" fill="#38BDF8" font-size="10.5" font-family="monospace">${escXml(baySummaryY.slice(0, 56))}</text>

      <!-- Formal Engineering Title Block + Graphic Scale Bar (930..1406, 692..910) -->
      <rect x="930" y="692" width="476" height="218" rx="6" fill="rgba(200,169,110,0.045)" stroke="#C8A96E" stroke-width="1.15"/>
      <line x1="930" y1="730" x2="1406" y2="730" stroke="rgba(200,169,110,0.35)"/>
      <line x1="930" y1="774" x2="1406" y2="774" stroke="rgba(200,169,110,0.35)"/>
      <line x1="930" y1="818" x2="1406" y2="818" stroke="rgba(200,169,110,0.35)"/>
      <line x1="930" y1="862" x2="1406" y2="862" stroke="rgba(200,169,110,0.35)"/>
      <line x1="1168" y1="730" x2="1168" y2="910" stroke="rgba(200,169,110,0.35)"/>

      <text x="946" y="716" fill="#E6CFA0" font-size="12.5" font-family="sans-serif" font-weight="700">ARCHISPACE 4D · GB/T 14689 深化施工图签</text>
      <text x="946" y="749" fill="#94A3B8" font-size="9" font-family="monospace">工程楼层 FLOOR</text>
      <text x="946" y="765" fill="#F8FAFC" font-size="11.5" font-family="sans-serif">${floor} · 实景深化模型</text>
      <text x="1182" y="749" fill="#94A3B8" font-size="9" font-family="monospace">构件图名 TITLE</text>
      <text x="1182" y="765" fill="#F8FAFC" font-size="11.5" font-family="sans-serif">${name.slice(0, 14)}</text>

      <text x="946" y="793" fill="#94A3B8" font-size="9" font-family="monospace">外廓尺寸 W×D×H</text>
      <text x="946" y="809" fill="#FACC15" font-size="11.5" font-family="monospace" font-weight="600">${w} × ${d} × ${h} mm</text>
      <text x="1182" y="793" fill="#94A3B8" font-size="9" font-family="monospace">CAD / STEP 校验</text>
      <text x="1182" y="809" fill="#4ADE80" font-size="11" font-family="monospace">CADCraft Rust · R12</text>

      <text x="946" y="837" fill="#94A3B8" font-size="9" font-family="monospace">分格模数 GRID</text>
      <text x="946" y="853" fill="#CBD5E1" font-size="10.5" font-family="monospace">${sub.frontX.length - 1}段宽 × ${sub.frontY.length - 1}段高</text>
      <text x="1182" y="837" fill="#94A3B8" font-size="9" font-family="monospace">比例尺 SCALE BAR (MM)</text>
      <!-- Graphic 0 - 500 mm scale bar -->
      <rect x="1182" y="845" width="${(scale500Px * 0.5).toFixed(1)}" height="5" fill="#C8A96E"/>
      <rect x="${(1182 + scale500Px * 0.5).toFixed(1)}" y="845" width="${(scale500Px * 0.5).toFixed(1)}" height="5" fill="#1E293B" stroke="#C8A96E" stroke-width="0.7"/>
      <text x="1182" y="858" fill="#94A3B8" font-size="8.5" font-family="monospace">0</text>
      <text x="${(1182 + scale500Px).toFixed(1)}" y="858" fill="#C8A96E" font-size="8.5" font-family="monospace">500mm (1:${ratioEst})</text>

      <text x="946" y="891" fill="#94A3B8" font-size="10" font-family="monospace">工艺: ${matInfo.slice(0, 22)}</text>
      <text x="1182" y="891" fill="#E6CFA0" font-size="10" font-family="monospace">SHEET A-301 · UNIT: MM</text>
    </svg>
  `;
}

const ARCHIVAL_LAYER_STYLE = {
  'A-WALL':      { stroke: '#6E6556', width: 1.2, dash: '' },
  'A-CAB-OUT':   { stroke: '#1F242D', width: 1.55, dash: '' },
  'A-CAB-IN':    { stroke: '#4A4338', width: 1.0, dash: '' },
  'A-DRW':       { stroke: '#A62C22', width: 1.25, dash: '' },
  'A-GLAZ':      { stroke: '#2F6C8F', width: 0.9, dash: '5 3' },
  'A-STONE':     { stroke: '#8B6B32', width: 1.3, dash: '' },
  'A-LIGHT':     { stroke: '#C2410C', width: 1.05, dash: '' },
  'A-HIDDEN':    { stroke: '#8C8170', width: 0.85, dash: '4 3' },
  'A-FURN':      { stroke: '#1F242D', width: 1.4, dash: '' },
  'A-FURN-ISO':  { stroke: '#1F242D', width: 1.3, dash: '' },
};

/**
 * Render archival framed presentation plate (1440×940) of the ACTUAL selected component.
 */
export function renderFramedComponentSvg(proj, meta = {}) {
  const { w, d, h } = proj.dimsMm;
  const isoW = proj.isoDims?.w || w;
  const isoH = proj.isoDims?.h || h;
  const sub = proj.subDims || { frontX: [0, w], frontY: [0, h], sideZ: [0, d] };

  const isoSc = Math.min(580 / Math.max(isoW, 200), 500 / Math.max(isoH, 200), 0.42);
  const iw = isoW * isoSc, ih = isoH * isoSc;
  const isoX = 78 + Math.max(0, (660 - iw) * 0.5);
  const isoY = 126 + Math.max(0, (540 - ih) * 0.5);

  const subSc = Math.min(410 / Math.max(w, d, 200), 170 / Math.max(h, d, 200), 0.24);
  const fw = w * subSc, fh = h * subSc;
  const sw = d * subSc, sh = h * subSc;
  const pw = w * subSc, pd = d * subSc;

  const pIso = renderLayeredSvgPaths(proj.iso.length ? proj.iso : proj.front, isoX, isoY, isoSc, ih, ARCHIVAL_LAYER_STYLE);
  const pFront = renderLayeredSvgPaths(proj.front, 850, 148, subSc, fh, ARCHIVAL_LAYER_STYLE);
  const pSide = renderLayeredSvgPaths(proj.side, 850, 392, subSc, sh, ARCHIVAL_LAYER_STYLE);
  const pPlan = renderLayeredSvgPaths(proj.plan, 850, 615, subSc, pd, ARCHIVAL_LAYER_STYLE);

  let subDimInk = '';
  if (sub.frontX.length >= 3) {
    for (let i = 0; i < sub.frontX.length - 1; i++) {
      const a = sub.frontX[i], b = sub.frontX[i + 1];
      subDimInk += svgDimH(850 + a * subSc, 850 + b * subSc, 148 + fh + 16, 148 + fh, `${b - a}`, '#A62C22', false);
    }
    subDimInk += svgDimH(850, 850 + fw, 148 + fh + 38, 148 + fh, `W=${w}`, '#2B2620', false);
  } else {
    subDimInk += svgDimH(850, 850 + fw, 148 + fh + 20, 148 + fh, `W=${w}`, '#A62C22', false);
  }
  if (sub.frontY.length >= 3) {
    for (let i = 0; i < sub.frontY.length - 1; i++) {
      const a = sub.frontY[i], b = sub.frontY[i + 1];
      subDimInk += svgDimV(148 + fh - b * subSc, 148 + fh - a * subSc, 850 + fw + 18, 850 + fw, `${b - a}`, '#A62C22', true);
    }
  } else {
    subDimInk += svgDimV(148, 148 + fh, 850 + fw + 20, 850 + fw, `H=${h}`, '#A62C22', true);
  }
  subDimInk += svgDimH(850, 850 + sw, 392 + sh + 20, 392 + sh, `D=${d}`, '#A62C22', false);
  subDimInk += svgDimH(850, 850 + pw, 615 + pd + 20, 615 + pd, `${w}×${d}`, '#A62C22', false);

  const name = escXml(meta.objectName || '选中构件');
  const floor = escXml(meta.floor || '1F');
  const subtitle = escXml(meta.subtitle || `${w}×${d}×${h}mm`);
  const barPx = Math.max(50, Math.min(220, Math.round(1000 * isoSc)));
  const zoomPct = Math.max(80, Math.min(260, Number(meta.zoomPct) || 100));

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 940" style="width:${zoomPct}%;min-width:100%;height:auto;margin:0 auto;display:block;background:#F3EDE1;border:1px solid #C8B99E;border-radius:10px;">
      <defs>
        <pattern id="archFramedGrid" width="22" height="22" patternUnits="userSpaceOnUse">
          <path d="M 22 0 L 0 0 0 22" fill="none" stroke="rgba(139,107,50,0.09)" stroke-width="0.7"/>
        </pattern>
      </defs>
      <rect width="1440" height="940" fill="#F3EDE1"/>
      <rect x="20" y="20" width="1400" height="900" fill="url(#archFramedGrid)" stroke="#2B2620" stroke-width="2.2"/>
      <rect x="28" y="28" width="1384" height="884" fill="none" stroke="#8B6B32" stroke-width="0.9"/>

      <line x1="812" y1="42" x2="812" y2="790" stroke="#8B6B32" stroke-width="0.9" stroke-dasharray="5 3"/>
      <line x1="42" y1="795" x2="1398" y2="795" stroke="#2B2620" stroke-width="1.6"/>

      <text x="52" y="66" fill="#2B2620" font-size="18" font-family="serif" font-weight="700" letter-spacing="1">${floor} · ${name} · 档案装裱工程图</text>
      <text x="52" y="88" fill="#A62C22" font-size="11.5" font-family="monospace">ISOMETRIC &amp; ORTHOGRAPHIC PLATE · 真实构件投影 (${proj.partCount} PARTS)</text>

      ${pIso}
      <line x1="${isoX.toFixed(1)}" y1="${(isoY + ih + 20).toFixed(1)}" x2="${(isoX + iw).toFixed(1)}" y2="${(isoY + ih + 20).toFixed(1)}" stroke="#A62C22" stroke-width="1.1"/>
      <text x="${(isoX + iw * 0.5).toFixed(1)}" y="${(isoY + ih + 38).toFixed(1)}" text-anchor="middle" fill="#A62C22" font-size="11.5" font-family="monospace">W ${w} × D ${d} × H ${h} mm</text>

      <g transform="translate(56,742)">
        <line x1="0" y1="0" x2="${barPx}" y2="0" stroke="#2B2620" stroke-width="2"/>
        <line x1="0" y1="-5" x2="0" y2="5" stroke="#2B2620" stroke-width="1.5"/>
        <line x1="${(barPx * 0.5).toFixed(1)}" y1="-3.5" x2="${(barPx * 0.5).toFixed(1)}" y2="3.5" stroke="#2B2620" stroke-width="1.1"/>
        <line x1="${barPx}" y1="-5" x2="${barPx}" y2="5" stroke="#2B2620" stroke-width="1.5"/>
        <text x="0" y="18" fill="#5A4B37" font-size="10" font-family="monospace">0</text>
        <text x="${(barPx * 0.5).toFixed(1)}" y="18" text-anchor="middle" fill="#5A4B37" font-size="10" font-family="monospace">500</text>
        <text x="${barPx}" y="18" text-anchor="end" fill="#5A4B37" font-size="10" font-family="monospace">1000 mm</text>
      </g>
      <g transform="translate(762,76)">
        <circle cx="0" cy="0" r="16" fill="none" stroke="#8B6B32" stroke-width="1.1"/>
        <path d="M0 -12 L4 3 L0 -1 L-4 3 Z" fill="#A62C22"/>
        <text x="0" y="27" text-anchor="middle" fill="#5A4B37" font-size="9.5" font-family="monospace">N</text>
      </g>

      <text x="838" y="126" fill="#2B2620" font-size="12" font-family="monospace" font-weight="700">01 正立面 FRONT (${w}×${h})</text>
      ${pFront}
      <text x="838" y="370" fill="#2B2620" font-size="12" font-family="monospace" font-weight="700">02 侧立面 SIDE (${d}×${h})</text>
      ${pSide}
      <text x="838" y="594" fill="#2B2620" font-size="12" font-family="monospace" font-weight="700">03 平面俯视 PLAN (${w}×${d})</text>
      ${pPlan}
      ${subDimInk}

      <text x="54" y="832" fill="#2B2620" font-size="14" font-family="serif" font-weight="700">图名 TITLE: ${floor} · ${name}</text>
      <text x="54" y="858" fill="#5A4B37" font-size="11.5" font-family="monospace">规格 DIM: ${w} × ${d} × ${h} mm · 边线 ${proj.front.length + proj.side.length + proj.plan.length}</text>
      <text x="54" y="882" fill="#5A4B37" font-size="11" font-family="monospace">工艺 MATERIAL: ${subtitle}</text>
      <line x1="940" y1="795" x2="940" y2="912" stroke="#8B6B32" stroke-width="1.1"/>
      <text x="962" y="832" fill="#A62C22" font-size="13" font-family="monospace" font-weight="700">ARCHISPACE 4D · R12 AC1009</text>
      <text x="962" y="858" fill="#2B2620" font-size="11" font-family="monospace">UNIT: MM (1:1 REAL MESH PROJECTION)</text>
      <text x="962" y="882" fill="#5A4B37" font-size="10.5" font-family="monospace">CADCRAFT / SOLIDCRAFT READY</text>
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

  const sc = Math.min(340 / Math.max(w, 200), 260 / Math.max(h, 200), 0.28);
  const pFront = renderLayeredSvgPaths(proj.front, 52, 106, sc, h * sc);
  const pPlan = renderLayeredSvgPaths(proj.plan, 52, 480, sc, d * sc);

  const visibleParts = parts.slice(0, 18);
  const maxDim = Math.max(...visibleParts.map((p) => Math.max(p.w, p.d, p.h)), 100);
  const rowsSvg = visibleParts.map((p, idx) => {
    const y = 132 + idx * 40;
    const rawLabel = meta.humanizePart ? meta.humanizePart(p.name) : p.name;
    const label = escXml(String(rawLabel).slice(0, 28));
    const barW = Math.max(10, Math.round((Math.max(p.w, p.d, p.h) / maxDim) * 140));
    const areaM2 = ((2 * (p.w * p.d + p.w * p.h + p.d * p.h)) / 1e6).toFixed(2);
    return `
      <rect x="460" y="${y - 22}" width="940" height="32" rx="4" fill="${idx % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.015)'}"/>
      <text x="478" y="${y}" fill="#94A3B8" font-size="11.5" font-family="monospace">${String(idx + 1).padStart(2, '0')}</text>
      <text x="518" y="${y}" fill="#F2F1ED" font-size="12" font-family="sans-serif">${label}</text>
      <text x="860" y="${y}" fill="#E6CFA0" font-size="11.5" font-family="monospace">${p.w}×${p.d}×${p.h}</text>
      <text x="1050" y="${y}" fill="#7DD3FC" font-size="11.5" font-family="monospace">${areaM2}㎡</text>
      <rect x="1150" y="${y - 11}" width="${barW}" height="10" rx="2" fill="#C8A96E" opacity="0.85"/>
    `;
  }).join('');

  const zoomPct = Math.max(80, Math.min(260, Number(meta.zoomPct) || 100));

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 940" style="width:${zoomPct}%;min-width:100%;height:auto;margin:0 auto;display:block;background:#060A10;border:1px solid rgba(148,163,184,0.22);border-radius:10px;">
      <rect width="1440" height="940" fill="#060A10"/>
      <rect x="18" y="18" width="1404" height="904" fill="none" stroke="#334155" stroke-width="1.6"/>
      <text x="38" y="46" fill="#F2F1ED" font-size="16" font-family="sans-serif" font-weight="600">${floor} · ${name} · 拆件下料清单表 (mm)</text>
      <text x="38" y="66" fill="#94A3B8" font-size="11" font-family="monospace">总外框 ${w}×${d}×${h}mm | 实测分件 ${parts.length} 项${parts.length > 18 ? ' (展示前 18 项)' : ''}</text>

      <text x="52" y="94" fill="#22D3EE" font-size="11.5" font-family="monospace">立面参考 (${w}×${h})</text>
      ${pFront}
      <text x="52" y="462" fill="#38BDF8" font-size="11.5" font-family="monospace">俯视定位 (${w}×${d})</text>
      ${pPlan}

      <line x1="435" y1="84" x2="435" y2="870" stroke="rgba(255,255,255,0.12)" stroke-width="1"/>
      <text x="478" y="96" fill="#94A3B8" font-size="11.5" font-family="monospace">#</text>
      <text x="518" y="96" fill="#94A3B8" font-size="11.5" font-family="monospace">分件名称 PART</text>
      <text x="860" y="96" fill="#94A3B8" font-size="11.5" font-family="monospace">W×D×H (mm)</text>
      <text x="1050" y="96" fill="#94A3B8" font-size="11.5" font-family="monospace">展开面积</text>
      <text x="1150" y="96" fill="#94A3B8" font-size="11.5" font-family="monospace">长度比</text>
      ${rowsSvg}

      <rect x="38" y="882" width="1364" height="28" rx="4" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.08)"/>
      <text x="54" y="900" fill="#94A3B8" font-size="10.5" font-family="monospace">CUT-LIST GENERATED FROM LIVE THREE.JS MESHES · ${parts.length} SUB-COMPONENTS · ZERO MOCK</text>
    </svg>
  `;
}

function dxfDimH(lines, texts, x1, x2, yLine, yRef, label) {
  if (Math.abs(x2 - x1) < 1) return;
  const a = Math.min(x1, x2), b = Math.max(x1, x2);
  const ext = yLine >= yRef ? 28 : -28;
  lines.push(
    { layer: 'A-DIM', x1: a, y1: yRef, x2: a, y2: yLine + ext },
    { layer: 'A-DIM', x1: b, y1: yRef, x2: b, y2: yLine + ext },
    { layer: 'A-DIM', x1: a - 14, y1: yLine, x2: b + 14, y2: yLine },
    { layer: 'A-DIM', x1: a - 16, y1: yLine - 16, x2: a + 16, y2: yLine + 16 },
    { layer: 'A-DIM', x1: b - 16, y1: yLine - 16, x2: b + 16, y2: yLine + 16 }
  );
  texts.push({
    layer: 'A-DIM',
    x: (a + b) * 0.5 - 30,
    y: yLine >= yRef ? yLine + 24 : yLine - 72,
    h: 48,
    txt: label || `${Math.round(b - a)}`,
  });
}

function dxfDimV(lines, texts, y1, y2, xLine, xRef, label) {
  if (Math.abs(y2 - y1) < 1) return;
  const a = Math.min(y1, y2), b = Math.max(y1, y2);
  const ext = xLine >= xRef ? 28 : -28;
  lines.push(
    { layer: 'A-DIM', x1: xRef, y1: a, x2: xLine + ext, y2: a },
    { layer: 'A-DIM', x1: xRef, y1: b, x2: xLine + ext, y2: b },
    { layer: 'A-DIM', x1: xLine, y1: a - 14, x2: xLine, y2: b + 14 },
    { layer: 'A-DIM', x1: xLine - 16, y1: a - 16, x2: xLine + 16, y2: a + 16 },
    { layer: 'A-DIM', x1: xLine - 16, y1: b - 16, x2: xLine + 16, y2: b + 16 }
  );
  texts.push({
    layer: 'A-DIM',
    x: xLine >= xRef ? xLine + 26 : xLine - 190,
    y: (a + b) * 0.5 - 24,
    h: 48,
    txt: label || `${Math.round(b - a)}`,
  });
}

/**
 * Convert real semantic-layered 4-view segments + 2-tier architectural dimensions into CADCraft R12 DXF.
 */
export function buildObjectFourViewDxf(proj, meta = {}) {
  const { w, d, h } = proj.dimsMm;
  const sub = proj.subDims || { frontX: [0, w], frontY: [0, h], sideZ: [0, d] };
  const gap = 640;
  const lines = [];
  const texts = [];

  for (const s of proj.front) lines.push({ layer: s.layer || 'A-CAB-OUT', x1: s.x1, y1: s.y1, x2: s.x2, y2: s.y2 });
  for (const s of proj.plan) lines.push({ layer: s.layer || 'A-CAB-OUT', x1: s.x1, y1: s.y1 - gap - d, x2: s.x2, y2: s.y2 - gap - d });
  for (const s of proj.side) lines.push({ layer: s.layer || 'A-CAB-OUT', x1: s.x1 + w + gap, y1: s.y1, x2: s.x2 + w + gap, y2: s.y2 });
  const isoH = proj.isoDims?.h || h;
  for (const s of proj.iso) lines.push({ layer: 'A-FURN-ISO', x1: s.x1 + w + gap, y1: s.y1 - gap - isoH, x2: s.x2 + w + gap, y2: s.y2 - gap - isoH });

  // Multi-tier architectural dimensions (Front X, Front Y, Side Z)
  if (sub.frontX.length >= 3) {
    for (let i = 0; i < sub.frontX.length - 1; i++) {
      dxfDimH(lines, texts, sub.frontX[i], sub.frontX[i + 1], h + 110, h, `${sub.frontX[i + 1] - sub.frontX[i]}`);
    }
    dxfDimH(lines, texts, 0, w, h + 240, h, `W=${w}`);
  } else {
    dxfDimH(lines, texts, 0, w, -160, 0, `W=${w}`);
  }

  if (sub.frontY.length >= 3) {
    for (let i = 0; i < sub.frontY.length - 1; i++) {
      dxfDimV(lines, texts, sub.frontY[i], sub.frontY[i + 1], -130, 0, `${sub.frontY[i + 1] - sub.frontY[i]}`);
    }
    dxfDimV(lines, texts, 0, h, -280, 0, `H=${h}`);
  } else {
    dxfDimV(lines, texts, 0, h, -160, 0, `H=${h}`);
  }

  if (sub.sideZ.length >= 3) {
    for (let i = 0; i < sub.sideZ.length - 1; i++) {
      dxfDimH(lines, texts, w + gap + sub.sideZ[i], w + gap + sub.sideZ[i + 1], h + 110, h, `${sub.sideZ[i + 1] - sub.sideZ[i]}`);
    }
    dxfDimH(lines, texts, w + gap, w + gap + d, h + 240, h, `D=${d}`);
  } else {
    dxfDimH(lines, texts, w + gap, w + gap + d, -160, 0, `D=${d}`);
  }

  const label = meta.safeLabel || `${meta.floor || '1F'} ${meta.objectName || 'OBJECT'}`;
  texts.push(
    { layer: 'A-ANNO', x: 0, y: h + 380, h: 110, txt: `${label} ${w}x${d}x${h}mm (PARTS:${proj.partCount})` },
    { layer: 'A-ANNO', x: 0, y: -gap - d - 180, h: 80, txt: `PLAN ${w}x${d}` },
    { layer: 'A-ANNO', x: w + gap, y: -220, h: 80, txt: `SIDE ${d}x${h}` },
    { layer: 'A-ANNO', x: w + gap, y: -gap - isoH - 180, h: 80, txt: 'ISOMETRIC VIEW' }
  );

  return buildR12Dxf(lines, texts);
}
