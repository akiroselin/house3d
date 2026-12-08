/**
 * Generative Architecture Pure-JS Axonometric Drafting Engine (opt134)
 * Inspired by @mannay's procedural architectural drawing sheets:
 * aged vellum frame, legend & stats, scale bar, north arrow, F1-F4 datum lines,
 * and 5 pure mathematical isometric plates (0 dependencies, 0 LLM).
 */

export const ARCH_STYLE_CATALOG = [
  { id: 'house4d', name: '本案四层轴测', code: 'PLATE 00 · ARCHISPACE 4D', accent: '#B93829' },
  { id: 'gothic', name: '哥特式教堂', code: 'PLATE I · GOTHIC CATHEDRAL', accent: '#B93829' },
  { id: 'decon', name: '解构主义', code: 'PLATE II · DECONSTRUCTIVISM', accent: '#2D6A4F' },
  { id: 'domino', name: '多米诺 Dom-Ino', code: 'PLATE III · MAISON DOM-INO', accent: '#B93829' },
  { id: 'construct', name: '构成主义', code: 'PLATE IV · MELNIKOV CONSTRUCT', accent: '#C1121F' },
];

const COS30 = Math.cos(Math.PI / 6);
const SIN30 = 0.5;

function esc(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function createProj(cx = 590, cy = 470, sc = 26) {
  return (x, y, z) => [
    +(cx + (x - z) * COS30 * sc).toFixed(2),
    +(cy + (x + z) * SIN30 * sc - y * sc).toFixed(2),
  ];
}

function ptsAttr(pts) {
  return pts.map(([px, py]) => `${px},${py}`).join(' ');
}

function isoBox(p, x0, y0, z0, dx, dy, dz, opts = {}) {
  const x1 = x0 + dx, y1 = y0 + dy, z1 = z0 + dz;
  const fillTop = opts.fillTop ?? '#FAF5EC';
  const fillLeft = opts.fillLeft ?? '#EAE2D3';
  const fillRight = opts.fillRight ?? '#DDD2BF';
  const stroke = opts.stroke ?? '#2B2926';
  const sw = opts.sw ?? 1.05;
  const opacity = opts.opacity ?? 1;

  const top = [p(x0, y1, z0), p(x1, y1, z0), p(x1, y1, z1), p(x0, y1, z1)];
  const left = [p(x0, y0, z1), p(x1, y0, z1), p(x1, y1, z1), p(x0, y1, z1)];
  const right = [p(x1, y0, z0), p(x1, y0, z1), p(x1, y1, z1), p(x1, y1, z0)];

  return `
    <g opacity="${opacity}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round">
      <polygon points="${ptsAttr(left)}" fill="${fillLeft}"/>
      <polygon points="${ptsAttr(right)}" fill="${fillRight}"/>
      <polygon points="${ptsAttr(top)}" fill="${fillTop}"/>
    </g>
  `;
}

function isoLine(p, a, b, stroke = '#2B2926', sw = 1, dash = '', op = 1) {
  const [x1, y1] = p(a[0], a[1], a[2]);
  const [x2, y2] = p(b[0], b[1], b[2]);
  const da = dash ? ` stroke-dasharray="${dash}"` : '';
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${sw}" stroke-opacity="${op}"${da}/>`;
}

function isoCylinder(p, cx, y0, cz, r, h, steps = 28, stroke = '#2B2926', fill = '#F6F0E4', accent = '#C1121F') {
  const out = [];
  const topRing = [];
  const botRing = [];
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    topRing.push(p(cx + Math.cos(a) * r, y0 + h, cz + Math.sin(a) * r));
    botRing.push(p(cx + Math.cos(a) * r, y0, cz + Math.sin(a) * r));
  }
  out.push(`<polygon points="${ptsAttr(botRing)}" fill="#DDD2BF" fill-opacity="0.45" stroke="${stroke}" stroke-width="0.9"/>`);
  for (let i = 0; i < steps; i += 2) {
    const [bx, by] = botRing[i];
    const [tx, ty] = topRing[i];
    out.push(`<line x1="${bx}" y1="${by}" x2="${tx}" y2="${ty}" stroke="${stroke}" stroke-width="0.55" stroke-opacity="0.42"/>`);
  }
  out.push(`<polygon points="${ptsAttr(topRing)}" fill="${fill}" fill-opacity="0.88" stroke="${stroke}" stroke-width="1.25"/>`);
  // Inner concentric structural ring
  const innerRing = [];
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    innerRing.push(p(cx + Math.cos(a) * (r * 0.68), y0 + h, cz + Math.sin(a) * (r * 0.68)));
  }
  out.push(`<polygon points="${ptsAttr(innerRing)}" fill="none" stroke="${accent}" stroke-width="0.95" stroke-dasharray="4 3"/>`);
  return out.join('');
}

function renderHouse4DPlate(meta) {
  const p = createProj(590, 460, 26);
  const out = [];
  const layers = [
    { id: 'F1 · B2', y: -4.2, zElev: '-5.90m', w: 9.2, d: 6.4, col: '#E3DAC9' },
    { id: 'F2 · B1', y: -1.4, zElev: '-2.35m', w: 9.6, d: 6.8, col: '#EAE2D2' },
    { id: 'F3 · 1F', y: 1.5,  zElev: '±0.00m', w: 9.6, d: 7.2, col: '#F5EFE3' },
    { id: 'F4 · 2F', y: 4.5,  zElev: '+3.30m', w: 8.8, d: 6.4, col: '#FAF6ED' },
  ];

  // Site context ground grid
  for (let g = -7; g <= 7; g += 1.75) {
    out.push(isoLine(p, [g, -4.4, -5], [g, -4.4, 5], '#8E8577', 0.55, '3 4', 0.45));
    out.push(isoLine(p, [-7, -4.4, g * 0.7], [7, -4.4, g * 0.7], '#8E8577', 0.55, '3 4', 0.45));
  }

  // Vertical structural columns across all 4 storeys
  const cols = [[-4.2, -2.6], [0, -2.6], [4.2, -2.6], [-4.2, 2.6], [0, 2.6], [4.2, 2.6]];
  cols.forEach(([cx, cz]) => {
    out.push(isoLine(p, [cx, -4.2, cz], [cx, 7.2, cz], '#2B2926', 1.15, '', 0.8));
  });

  // Floor plates + red regulating axis
  const activeFloor = String(meta?.floor || '1F');
  layers.forEach((ly) => {
    const isSel = ly.id.includes(activeFloor);
    out.push(isoBox(p, -ly.w / 2, ly.y, -ly.d / 2, ly.w, 0.24, ly.d, {
      fillTop: ly.col,
      fillLeft: '#DFD6C5',
      fillRight: '#D2C7B4',
      stroke: isSel ? '#B93829' : '#2B2926',
      sw: isSel ? 1.7 : 0.95,
      opacity: 0.94,
    }));
    // Stair / void cut outline
    out.push(isoBox(p, -1.1, ly.y + 0.24, -0.9, 2.2, 0.04, 1.8, {
      fillTop: 'rgba(185,56,41,0.12)',
      fillLeft: 'transparent',
      fillRight: 'transparent',
      stroke: '#B93829',
      sw: 0.9,
    }));
  });

  // Highlight active component volume on selected floor
  const targetLayer = layers.find(l => l.id.includes(activeFloor)) || layers[2];
  out.push(isoBox(p, 1.4, targetLayer.y + 0.26, -1.8, 1.8, 1.9, 0.75, {
    fillTop: 'rgba(185,56,41,0.22)',
    fillLeft: 'rgba(185,56,41,0.16)',
    fillRight: 'rgba(185,56,41,0.28)',
    stroke: '#B93829',
    sw: 1.5,
  }));

  // Regulating lines (red ink)
  out.push(isoLine(p, [-5.6, targetLayer.y + 0.26, 0], [5.6, targetLayer.y + 0.26, 0], '#B93829', 0.9, '5 4', 0.85));
  out.push(isoLine(p, [2.3, -4.5, -1.4], [2.3, 8.2, -1.4], '#B93829', 0.85, '4 4', 0.75));

  return {
    geometrySvg: out.join(''),
    subtitle: `${activeFloor} · ${meta?.objectName || '定制单品'} (${meta?.dimsMm?.join('×') || '1200×450×2400'} mm)`,
    legend: [
      { color: '#2B2926', label: '四层连续结构柱网 (6点承重)' },
      { color: '#B93829', label: `当前编辑构件标高 (${targetLayer.zElev})` },
      { color: '#8E8577', label: '采光井 / 核心楼梯贯穿轴' },
    ],
    stats: `STOREYS: 4 (B2–2F) | TARGET: ${activeFloor} | SCALE: 1:100`,
  };
}

function renderGothicPlate() {
  const p = createProj(590, 515, 25);
  const out = [];

  // Stone base nave & plinth
  out.push(isoBox(p, -6.4, -0.4, -3.6, 12.8, 0.4, 7.2, { fillTop: '#EFE7D6', stroke: '#2B2926', sw: 1.1 }));
  // Side aisles
  out.push(isoBox(p, -5.6, 0, -3.1, 11.2, 3.1, 1.3, { fillTop: '#F3ECE0', stroke: '#2B2926', sw: 0.95 }));
  out.push(isoBox(p, -5.6, 0, 1.8, 11.2, 3.1, 1.3, { fillTop: '#F3ECE0', stroke: '#2B2926', sw: 0.95 }));
  // Central tall nave clerestory
  out.push(isoBox(p, -5.6, 0, -1.4, 11.2, 6.2, 2.8, { fillTop: '#FAF6EE', fillLeft: '#ECE3D3', stroke: '#2B2926', sw: 1.25 }));

  // Pitched nave roof ridge in black ink
  const ridgeA = p(-5.6, 7.6, 0), ridgeB = p(5.6, 7.6, 0);
  const eaveL1 = p(-5.6, 6.2, 1.4), eaveL2 = p(5.6, 6.2, 1.4);
  const eaveR1 = p(-5.6, 6.2, -1.4), eaveR2 = p(5.6, 6.2, -1.4);
  out.push(`<polygon points="${ptsAttr([ridgeA, ridgeB, eaveR2, eaveR1])}" fill="#E0D6C4" stroke="#2B2926" stroke-width="1.15"/>`);
  out.push(`<polygon points="${ptsAttr([ridgeA, ridgeB, eaveL2, eaveL1])}" fill="#F6EFE2" stroke="#2B2926" stroke-width="1.15"/>`);

  // Flying buttresses + pointed arches & thrust vectors in RED INK (#B93829)
  for (let bx = -4.5; bx <= 4.5; bx += 2.25) {
    // Pier buttress + pinnacle
    out.push(isoBox(p, bx - 0.22, 0, 2.9, 0.44, 4.6, 0.55, { fillTop: '#FAF5EB', stroke: '#2B2926', sw: 1.0 }));
    out.push(isoLine(p, [bx, 4.6, 3.18], [bx, 5.5, 3.18], '#B93829', 1.35));
    // Flying arch strut (upper + lower)
    out.push(isoLine(p, [bx, 4.1, 2.9], [bx, 5.7, 1.4], '#B93829', 1.7));
    out.push(isoLine(p, [bx, 3.4, 2.9], [bx, 4.9, 1.4], '#B93829', 1.15, '3 2'));
    // Pointed gothic bay ribs along nave wall
    out.push(isoLine(p, [bx, 0, 1.4], [bx, 4.2, 1.4], '#2B2926', 0.9));
    out.push(isoLine(p, [bx, 4.2, 1.4], [bx + 1.12, 5.6, 1.4], '#B93829', 1.1));
    out.push(isoLine(p, [bx + 2.25, 4.2, 1.4], [bx + 1.12, 5.6, 1.4], '#B93829', 1.1));
  }

  // Facade Rose Window in Red Ink at east front (x = 5.6)
  const roseC = p(5.62, 3.9, 0);
  const rosePts = [];
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    rosePts.push(p(5.62, 3.9 + Math.sin(a) * 1.08, Math.cos(a) * 1.08));
  }
  out.push(`<polygon points="${ptsAttr(rosePts)}" fill="rgba(185,56,41,0.08)" stroke="#B93829" stroke-width="1.6"/>`);
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    const [rx, ry] = p(5.62, 3.9 + Math.sin(a) * 1.08, Math.cos(a) * 1.08);
    out.push(`<line x1="${roseC[0]}" y1="${roseC[1]}" x2="${rx}" y2="${ry}" stroke="#B93829" stroke-width="0.9"/>`);
  }

  return {
    geometrySvg: out.join(''),
    subtitle: 'FLYING BUTTRESSES · POINTED RIB VAULTS · WEST ROSE WINDOW',
    legend: [
      { color: '#B93829', label: '飞扶壁推力传递路径 / 立面玫瑰窗' },
      { color: '#2B2926', label: '中厅高侧窗与双坡石构屋架' },
      { color: '#8E8577', label: '肋架拱顶轴线网格' },
    ],
    stats: 'BAYS: 5 | NAVE H: 24.8m | ARCH: OGIVAL POINTED',
  };
}

function renderDeconPlate() {
  const p = createProj(590, 480, 26);
  const out = [];

  // Fractured ground datum lines
  for (let i = -5; i <= 5; i++) {
    out.push(isoLine(p, [i * 1.3, 0, -5], [i * 1.3 + 1.4, 0, 5], '#8B8273', 0.6, '4 4', 0.5));
  }

  // Colliding concrete cantilevered volumes
  out.push(isoBox(p, -5.0, 0.2, -2.5, 6.2, 2.2, 4.0, { fillTop: '#F3ECE0', stroke: '#2B2926', sw: 1.15 }));
  out.push(isoBox(p, -1.2, 2.6, -3.4, 7.0, 1.4, 3.2, { fillTop: '#FAF6EE', fillLeft: '#E4DBC9', stroke: '#2B2926', sw: 1.25 }));
  out.push(isoBox(p, -3.2, 4.2, -0.6, 5.4, 0.5, 4.8, { fillTop: '#E8E0D0', stroke: '#2B2926', sw: 1.15 }));

  // Intersecting diagonal GREEN steel space trusses (#2D6A4F)
  const trussColor = '#2D6A4F';
  for (let k = 0; k < 7; k++) {
    const t = k * 1.15;
    out.push(isoLine(p, [-4.8 + t, 0.2, 2.8], [-3.2 + t, 6.4, -2.6], trussColor, 1.65));
    out.push(isoLine(p, [-4.8 + t, 0.2, 2.8], [-2.0 + t, 6.4, -2.6], trussColor, 0.95));
  }
  // Upper cantilevered truss rail
  out.push(isoLine(p, [-3.4, 6.4, -2.6], [4.6, 6.4, -2.6], trussColor, 2.1));
  out.push(isoLine(p, [-5.0, 0.2, 2.8], [3.0, 0.2, 2.8], trussColor, 1.5));

  // Cut-ground diagonal shear plates
  out.push(isoLine(p, [-6.5, 1.8, 3.5], [6.2, 5.2, -3.2], trussColor, 1.2, '6 3'));
  out.push(isoLine(p, [-6.2, 4.8, -1.5], [6.4, 0.6, 2.9], '#2B2926', 1.15, '3 3'));

  return {
    geometrySvg: out.join(''),
    subtitle: 'COLLIDING CANTILEVERS · INTERSECTING GREEN STEEL TRUSS',
    legend: [
      { color: '#2D6A4F', label: '穿插斜向绿色钢桁架与悬挑拉杆' },
      { color: '#2B2926', label: '错位叠合悬挑混凝土楼板' },
      { color: '#8B8273', label: '非正交场地切分控制线' },
    ],
    stats: 'CANTILEVER: 7.0m | TRUSS ANGLE: 38.4° | TECTONIC: NON-ORTHO',
  };
}

function renderDominoPlate() {
  const p = createProj(590, 485, 28);
  const out = [];

  // Ground plane regulating grid
  for (let gx = -5; gx <= 5; gx += 2) {
    out.push(isoLine(p, [gx, 0, -3.5], [gx, 0, 3.5], '#9A9080', 0.6, '2 3', 0.55));
  }

  // 6 Recessed Pilotis Columns (Dom-Ino grid)
  const pilotis = [[-3.4, -1.8], [0, -1.8], [3.4, -1.8], [-3.4, 1.8], [0, 1.8], [3.4, 1.8]];
  pilotis.forEach(([px, pz]) => {
    out.push(isoBox(p, px - 0.14, 0, pz - 0.14, 0.28, 6.2, 0.28, {
      fillTop: '#2B2926', fillLeft: '#2B2926', fillRight: '#403C36', stroke: '#2B2926', sw: 0.9,
    }));
  });

  // 3 Clean Cantilevered Slabs (Free Plan)
  [0.1, 2.9, 5.7].forEach((sy, idx) => {
    out.push(isoBox(p, -4.4, sy, -2.5, 8.8, 0.22, 5.0, {
      fillTop: idx === 2 ? '#E8EEDF' : '#FAF6EE',
      fillLeft: '#EAE1D0',
      fillRight: '#DCD1BE',
      stroke: '#2B2926',
      sw: 1.2,
      opacity: 0.94,
    }));
  });

  // Dog-leg cantilever stair (right end)
  for (let st = 0; st < 8; st++) {
    out.push(isoBox(p, 2.2 + st * 0.22, 0.35 + st * 0.32, 0.6, 0.24, 0.12, 0.9, {
      fillTop: '#FAF5EB', stroke: '#2B2926', sw: 0.85,
    }));
  }

  // Roof garden parterre + green planter outline on top slab
  out.push(isoBox(p, -3.2, 5.92, -1.4, 4.4, 0.26, 2.4, {
    fillTop: '#D4E2C8', fillLeft: '#B9CCA9', fillRight: '#A3B891', stroke: '#2D6A4F', sw: 1.0,
  }));

  // Classical Corbusier Golden-Ratio regulating diagonals in RED INK
  out.push(isoLine(p, [-4.4, 0.1, 2.5], [4.4, 5.92, 2.5], '#B93829', 1.15, '5 4'));
  out.push(isoLine(p, [-4.4, 5.92, 2.5], [4.4, 0.1, 2.5], '#B93829', 0.9, '5 4', 0.7));
  out.push(isoLine(p, [4.4, 0.1, -2.5], [4.4, 5.92, 2.5], '#B93829', 0.9, '4 4', 0.7));

  return {
    geometrySvg: out.join(''),
    subtitle: 'PILOTIS GRID · FREE PLAN · ROOF GARDEN · REGULATING LINES',
    legend: [
      { color: '#2B2926', label: '底层架空独立柱网 (6点退进悬挑)' },
      { color: '#B93829', label: '黄金比例控制线 (Tracés Régulateurs)' },
      { color: '#2D6A4F', label: '屋顶花园种植槽平台' },
    ],
    stats: 'SPAN: 8.8×5.0m | PILOTIS: 6 | RATIO: 1 : 1.618',
  };
}

function renderConstructPlate() {
  const p = createProj(590, 495, 28);
  const out = [];

  // Linear urban fabric strokes in RED (#C1121F) & OCHRE (#C9921A)
  for (let i = -6; i <= 6; i += 1.2) {
    out.push(isoLine(p, [-6.8, 0, i * 0.75], [6.8, 0, i * 0.75], i % 2 === 0 ? '#C1121F' : '#C9921A', 0.85, '', 0.65));
  }
  for (let j = -5; j <= 5; j += 1.6) {
    out.push(isoLine(p, [j * 1.2, 0, -4.8], [j * 1.2, 0, 4.8], '#2B2926', 0.65, '3 3', 0.55));
  }

  // Twin intersecting vertical cylinders (Melnikov House homage)
  out.push(isoCylinder(p, -1.2, 0, -0.5, 2.1, 6.2, 28, '#2B2926', '#FAF5EC', '#C1121F'));
  out.push(isoCylinder(p, 1.3, 0, 0.6, 1.9, 5.1, 28, '#2B2926', '#F4EDE0', '#C9921A'));

  // Cantilevered constructivist wedge & diagonal spire
  out.push(isoBox(p, -3.8, 3.6, -0.4, 7.6, 0.28, 1.1, {
    fillTop: '#FCEFD6', fillLeft: '#E6CFA0', fillRight: '#D4B67B', stroke: '#C1121F', sw: 1.35,
  }));
  out.push(isoLine(p, [-1.2, 6.2, -0.5], [3.6, 7.8, 2.2], '#C1121F', 1.8));
  out.push(isoLine(p, [1.3, 5.1, 0.6], [3.6, 7.8, 2.2], '#C9921A', 1.4));

  return {
    geometrySvg: out.join(''),
    subtitle: 'MELNIKOV TWIN CYLINDERS · LINEAR URBAN VECTOR MATRIX',
    legend: [
      { color: '#C1121F', label: '双圆柱相贯核心与红色斜向悬挑轴' },
      { color: '#C9921A', label: '线性城市肌理向量网格' },
      { color: '#2B2926', label: '素线圆柱体壳立面投影' },
    ],
    stats: 'CYLINDERS: Ø4.2m + Ø3.8m | AXIS OFFSET: 2.5m | MATRIX: LINEAR',
  };
}

export function renderGenerativeArchSvg(styleId = 'house4d', meta = {}) {
  const def = ARCH_STYLE_CATALOG.find(s => s.id === styleId) || ARCH_STYLE_CATALOG[0];
  let body;
  if (def.id === 'gothic') body = renderGothicPlate();
  else if (def.id === 'decon') body = renderDeconPlate();
  else if (def.id === 'domino') body = renderDominoPlate();
  else if (def.id === 'construct') body = renderConstructPlate();
  else body = renderHouse4DPlate(meta);

  // F1-F4 datum guide ticks on left edge of drawing field
  const datumY = [590, 480, 365, 250];
  const datumLabels = ['F1 · B2', 'F2 · B1', 'F3 · 1F', 'F4 · 2F'];
  const datumsSvg = datumY.map((yy, i) => `
    <g>
      <line x1="48" y1="${yy}" x2="108" y2="${yy}" stroke="#7A7265" stroke-width="0.9" stroke-dasharray="3 3"/>
      <text x="52" y="${yy - 5}" font-family="ui-monospace, monospace" font-size="10" fill="#5B5449">${datumLabels[i]}</text>
    </g>
  `).join('');

  const legendSvg = body.legend.map((it, idx) => `
    <g transform="translate(0, ${idx * 18})">
      <rect x="0" y="-9" width="14" height="8" fill="${it.color}" opacity="0.88"/>
      <text x="20" y="-2" font-family="sans-serif" font-size="10.5" fill="#2B2926">${esc(it.label)}</text>
    </g>
  `).join('');

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 760" style="width:100%;max-width:1120px;margin:0 auto;display:block;border-radius:10px;box-shadow:0 24px 60px rgba(0,0,0,0.45);">
      <defs>
        <filter id="vellumNoise" x="0%" y="0%" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch" result="n"/>
          <feColorMatrix type="matrix" values="0 0 0 0 0.7  0 0 0 0 0.65  0 0 0 0 0.55  0 0 0 0.045 0" in="n" result="tint"/>
          <feComposite in="tint" in2="SourceGraphic" operator="over"/>
        </filter>
      </defs>

      <!-- Aged archival drafting vellum -->
      <rect width="1200" height="760" fill="#F3EDE2"/>
      <rect width="1200" height="760" fill="#F3EDE2" filter="url(#vellumNoise)"/>

      <!-- Outer & inner crisp archival border -->
      <rect x="24" y="24" width="1152" height="712" fill="none" stroke="#2B2926" stroke-width="2"/>
      <rect x="32" y="32" width="1136" height="696" fill="none" stroke="#2B2926" stroke-width="0.75"/>

      <!-- Margin Grid Ticks -->
      ${['A', 'B', 'C', 'D', 'E', 'F'].map((ch, i) => `
        <text x="${128 + i * 185}" y="20" font-family="ui-monospace, monospace" font-size="9.5" fill="#7A7265" text-anchor="middle">${ch}</text>
      `).join('')}

      <!-- Header Plate Identification -->
      <text x="48" y="64" font-family="ui-monospace, monospace" font-size="11" letter-spacing="2" fill="${def.accent}" font-weight="700">${esc(def.code)}</text>
      <text x="48" y="92" font-family="serif" font-size="24" fill="#1E1C19" font-weight="700">${esc(def.name)} · 生成式轴测图板</text>
      <text x="48" y="112" font-family="ui-monospace, monospace" font-size="10.5" fill="#6F675A">${esc(body.subtitle)}</text>

      <!-- Compass North Arrow (Top Right) -->
      <g transform="translate(1110, 74)">
        <circle cx="0" cy="0" r="22" fill="none" stroke="#2B2926" stroke-width="0.9"/>
        <polygon points="0,-18 5,4 0,0 -5,4" fill="${def.accent}"/>
        <polygon points="0,18 4,4 0,0 -4,4" fill="none" stroke="#2B2926" stroke-width="0.8"/>
        <text x="0" y="-26" font-family="ui-monospace, monospace" font-size="10" font-weight="700" fill="#2B2926" text-anchor="middle">N</text>
      </g>

      <!-- F1-F4 Elevation Datums -->
      ${datumsSvg}

      <!-- Central Procedural Isometric Architecture -->
      ${body.geometrySvg}

      <!-- Scale Bar (Bottom Left) -->
      <g transform="translate(48, 692)">
        <text x="0" y="-10" font-family="ui-monospace, monospace" font-size="9.5" fill="#5B5449">GRAPHIC SCALE (METERS)</text>
        <rect x="0" y="0" width="40" height="5" fill="#2B2926"/>
        <rect x="40" y="0" width="40" height="5" fill="none" stroke="#2B2926" stroke-width="1"/>
        <rect x="80" y="0" width="80" height="5" fill="#2B2926"/>
        <text x="0" y="16" font-family="ui-monospace, monospace" font-size="9" fill="#2B2926">0</text>
        <text x="40" y="16" font-family="ui-monospace, monospace" font-size="9" fill="#2B2926" text-anchor="middle">1m</text>
        <text x="80" y="16" font-family="ui-monospace, monospace" font-size="9" fill="#2B2926" text-anchor="middle">2m</text>
        <text x="160" y="16" font-family="ui-monospace, monospace" font-size="9" fill="#2B2926" text-anchor="middle">5m</text>
      </g>

      <!-- Bottom-Right Legend & Title Block -->
      <g transform="translate(770, 606)">
        <rect x="0" y="0" width="382" height="106" fill="rgba(250,245,236,0.88)" stroke="#2B2926" stroke-width="1"/>
        <line x1="0" y1="68" x2="382" y2="68" stroke="#2B2926" stroke-width="0.8"/>
        <g transform="translate(14, 22)">
          ${legendSvg}
        </g>
        <text x="14" y="88" font-family="ui-monospace, monospace" font-size="9.5" fill="#4B453C">${esc(body.stats)}</text>
        <text x="14" y="100" font-family="ui-monospace, monospace" font-size="8.5" fill="#7A7265">PURE JS PROCEDURAL AXONOMETRIC · ARCHISPACE STUDIO</text>
      </g>
    </svg>
  `;
}
