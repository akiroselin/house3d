/**
 * Free Open-Source acadrust-Pattern DXF Parser & Engineering Data Extractor
 * Inspired by hakanaktt/acadrust (Rust DXF/DWG parser) — zero-cost alternative to Werk24 (€1.25/page).
 * Parses ASCII DXF entities, layers, bounding envelope, dimensions, tolerances, materials & fastener notes.
 */

export const ACADRUST_META = {
  engine: 'acadrust-dxf-extractor',
  upstream: 'https://github.com/hakanaktt/acadrust',
  replaces: 'Werk24 API (€1.25/page)',
};

function cleanDxfText(raw = '') {
  return String(raw || '')
    .replace(/\\P/gi, ' ')
    .replace(/\{\\[^;]*;/g, '')
    .replace(/[{}]/g, '')
    .replace(/%%c/gi, 'Ø')
    .replace(/%%d/gi, '°')
    .replace(/%%p/gi, '±')
    .trim();
}

/**
 * Parse ASCII DXF group-code pairs into structured engineering specifications.
 */
export function extractDxfEngineeringSpec(dxfText = '', fileName = 'drawing.dxf') {
  const lines = String(dxfText || '').replace(/\r\n/g, '\n').split('\n');
  const pairs = [];
  for (let i = 0; i + 1 < lines.length; i += 2) {
    const code = parseInt(lines[i].trim(), 10);
    const val = lines[i + 1].trim();
    if (!Number.isNaN(code)) pairs.push([code, val]);
  }

  let inEntities = false;
  let curEnt = null;
  const entities = [];
  const layers = new Set();

  const flushEnt = () => {
    if (!curEnt) return;
    entities.push(curEnt);
    if (curEnt.layer) layers.add(curEnt.layer);
    curEnt = null;
  };

  for (let i = 0; i < pairs.length; i++) {
    const [code, val] = pairs[i];
    if (code === 2 && val === 'ENTITIES') {
      inEntities = true;
      continue;
    }
    if (inEntities && code === 0 && val === 'ENDSEC') {
      flushEnt();
      inEntities = false;
      continue;
    }
    if (!inEntities) continue;
    if (code === 0) {
      flushEnt();
      curEnt = { type: val, layer: '0', xs: [], ys: [], zs: [], texts: [], r: 0 };
      continue;
    }
    if (!curEnt) continue;
    if (code === 8) curEnt.layer = val || '0';
    else if (code === 10 || code === 11) {
      const n = parseFloat(val);
      if (Number.isFinite(n)) curEnt.xs.push(n);
    } else if (code === 20 || code === 21) {
      const n = parseFloat(val);
      if (Number.isFinite(n)) curEnt.ys.push(n);
    } else if (code === 30 || code === 31) {
      const n = parseFloat(val);
      if (Number.isFinite(n)) curEnt.zs.push(n);
    } else if (code === 40) {
      const n = parseFloat(val);
      if (Number.isFinite(n)) curEnt.r = Math.max(curEnt.r, n);
    } else if (code === 1 || code === 3) {
      const cleaned = cleanDxfText(val);
      if (cleaned) curEnt.texts.push(cleaned);
    }
  }
  flushEnt();

  const GEOM_TYPES = new Set(['LINE', 'LWPOLYLINE', 'POLYLINE', 'VERTEX', 'CIRCLE', 'ARC', 'ELLIPSE', 'SPLINE', 'SOLID', '3DFACE']);
  let minX = Infinity, maxX = -Infinity;
  let minY = Infinity, maxY = -Infinity;
  let minZ = Infinity, maxZ = -Infinity;
  let hasGeomBounds = false;
  const entityCounts = {};
  const rawTexts = [];

  for (const e of entities) {
    entityCounts[e.type] = (entityCounts[e.type] || 0) + 1;
    if (e.texts.length) rawTexts.push(...e.texts);
    if (!GEOM_TYPES.has(e.type)) continue;
    for (const x of e.xs) {
      hasGeomBounds = true;
      minX = Math.min(minX, x - (e.r || 0));
      maxX = Math.max(maxX, x + (e.r || 0));
    }
    for (const y of e.ys) {
      hasGeomBounds = true;
      minY = Math.min(minY, y - (e.r || 0));
      maxY = Math.max(maxY, y + (e.r || 0));
    }
    for (const z of e.zs) {
      minZ = Math.min(minZ, z);
      maxZ = Math.max(maxZ, z);
    }
  }
  if (!hasGeomBounds) {
    for (const e of entities) {
      for (const x of e.xs) { minX = Math.min(minX, x); maxX = Math.max(maxX, x); }
      for (const y of e.ys) { minY = Math.min(minY, y); maxY = Math.max(maxY, y); }
      for (const z of e.zs) { minZ = Math.min(minZ, z); maxZ = Math.max(maxZ, z); }
    }
  }

  const w = Number.isFinite(minX) ? Math.max(10, Math.round(maxX - minX)) : 1200;
  const h = Number.isFinite(minY) ? Math.max(10, Math.round(maxY - minY)) : 2400;
  const d = (Number.isFinite(minZ) && (maxZ - minZ) >= 10) ? Math.round(maxZ - minZ) : 550;

  const allTextJoined = rawTexts.join(' | ');
  const tolerances = Array.from(new Set(
    (allTextJoined.match(/(±\s*\d+(?:\.\d+)?(?:\s*mm)?|[HhGgKk]\d{1,2}|Ra\s*\d+(?:\.\d+)?|M\d+\s*[×xX]\s*\d+|Ø\d+(?:\.\d+)?)/g) || [])
      .map((s) => s.trim())
  ));
  const dimensions = Array.from(new Set(
    (allTextJoined.match(/(\d{2,5}(?:\.\d+)?\s*mm|Ø\s*\d+(?:\.\d+)?|[Rr]\s*\d+(?:\.\d+)?|\d+\s*[×xX]\s*\d+(?:\s*[×xX]\s*\d+)?)/g) || [])
      .map((s) => s.trim())
  ));
  const materials = Array.from(new Set(
    (allTextJoined.match(/(ENF多层实木|OSB欧松板|北美白橡|黑胡桃木?|304不锈钢|阳极氧化铝|超白钢化玻璃|长虹磨砂玻璃|无铜银镜|胡桃|白橡|实木|微水泥|岩板)/g) || [])
  ));

  return {
    engine: ACADRUST_META.engine,
    fileName,
    entityCount: entities.length,
    entityCounts,
    layers: Array.from(layers),
    envelopeMm: { w, d, h },
    dimensions: dimensions.length ? dimensions : [`${w}×${h}mm`],
    tolerances: tolerances.length ? tolerances : ['±0.3 mm (默认)'],
    materials: materials.length ? materials : ['18mm ENF多层实木 (未标注默认)'],
    notes: rawTexts.slice(0, 14),
  };
}

/**
 * Generates a realistic cabinet workshop DXF for instant testing without needing a local file.
 */
export function buildSampleEngineeringDxf() {
  return [
    '0', 'SECTION',
    '2', 'ENTITIES',
    '0', 'LWPOLYLINE', '8', 'A-CAB-OUTLINE',
    '10', '0', '20', '0', '30', '0',
    '10', '2400', '20', '0', '30', '0',
    '10', '2400', '20', '2400', '30', '600',
    '10', '0', '20', '2400', '30', '600',
    '0', 'CIRCLE', '8', 'A-HARDWARE-HOLES',
    '10', '45', '20', '320', '40', '17.5',
    '0', 'CIRCLE', '8', 'A-HARDWARE-HOLES',
    '10', '45', '20', '1880', '40', '17.5',
    '0', 'TEXT', '8', 'A-ANNO-DIMS', '10', '1200', '20', '2480',
    '1', '总宽 2400mm × 深 600mm × 高 2400mm | 门缝公差 ±0.2mm | 滑轨间隙 12.7mm',
    '0', 'MTEXT', '8', 'A-MAT-SPEC', '10', '120', '20', '120',
    '1', '主材: 北美白橡 + ENF多层实木 (18mm) | 五金: M4×16 304不锈钢螺丝, M6×40 三合一, Ø35 铰链孔 H7',
    '0', 'ENDSEC',
    '0', 'EOF',
  ].join('\n');
}
