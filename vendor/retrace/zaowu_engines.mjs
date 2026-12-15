/**
 * Unified Multi-Engine Creation Builders for studio.html (opt150)
 * Converges:
 *   1. Sand3D finished asset catalog (8 architectural/landscape items + SVG visual previews)
 *   2. wrong-nebula/forma B-rep DSL + ISO-10303-21 STEP fallback
 *   3. img2threejs 4-part procedural Three.js code + Group
 *   4. wesbos/3d-model-anything browser video/photo multi-frame scanner
 */

export const SAND3D_CATALOG = [
  {
    id: 'sand3d_rock',
    name: '庭院景石',
    cat: '景观',
    color: '#7E7B74',
    dims: [960, 680, 620],
    thumbSvg: `<svg viewBox="0 0 64 48" fill="none" xmlns="http://www.w3.org/2000/svg"><ellipse cx="32" cy="40" rx="25" ry="5" fill="rgba(42,46,56,0.9)" stroke="#64748B" stroke-width="1"/><path d="M13 38C12 31 16 20 24 14C29 10 37 11 41 18C45 25 46 33 43 38Z" fill="#7E7B74" stroke="#CBD5E1" stroke-width="1.1"/><path d="M36 39C37 33 42 25 48 25C53 25 55 32 52 38Z" fill="#636059" stroke="#94A3B8" stroke-width="1"/><path d="M18 39C21 36 27 36 30 39" stroke="#4D7C0F" stroke-width="2" stroke-linecap="round"/><circle cx="17" cy="40" r="1.4" fill="#94A3B8"/><circle cx="48" cy="40" r="1.3" fill="#94A3B8"/></svg>`,
  },
  {
    id: 'sand3d_plant',
    name: '禅意盆景',
    cat: '绿植',
    color: '#3F6212',
    dims: [560, 560, 1250],
    thumbSvg: `<svg viewBox="0 0 64 48" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M23 32H41L38 43H26L23 32Z" fill="#44403C" stroke="#A8A29E" stroke-width="1"/><path d="M32 32C32 25 29 20 33 14M31 23C26 20 23 18 20 17M32 19C38 17 41 15 44 13" stroke="#785A3C" stroke-width="1.8" stroke-linecap="round"/><ellipse cx="34" cy="11" rx="10" ry="5.5" fill="#3F6212" stroke="#84CC16" stroke-width="0.9"/><ellipse cx="20" cy="17" rx="7" ry="4" fill="#4D7C0F" stroke="#84CC16" stroke-width="0.8"/><ellipse cx="44" cy="13" rx="7" ry="4" fill="#365314" stroke="#84CC16" stroke-width="0.8"/></svg>`,
  },
  {
    id: 'sand3d_table',
    name: '宋式禅茶桌',
    cat: '家具',
    color: '#8C6239',
    dims: [1100, 650, 360],
    thumbSvg: `<svg viewBox="0 0 64 48" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="8" y="17" width="48" height="5" rx="1.5" fill="#926F4B" stroke="#E6CFA0" stroke-width="1"/><rect x="13" y="22" width="38" height="2.5" fill="#5C4033"/><rect x="15" y="24.5" width="4" height="16" fill="#4E342E" stroke="#C8A96E" stroke-width="0.8"/><rect x="45" y="24.5" width="4" height="16" fill="#4E342E" stroke="#C8A96E" stroke-width="0.8"/><line x1="17" y1="36" x2="47" y2="36" stroke="#A88860" stroke-width="1.3"/></svg>`,
  },
  {
    id: 'sand3d_vessel',
    name: '侘寂梅瓶',
    cat: '陈设',
    color: '#A8A29E',
    dims: [340, 340, 580],
    thumbSvg: `<svg viewBox="0 0 64 48" fill="none" xmlns="http://www.w3.org/2000/svg"><ellipse cx="32" cy="42" rx="11" ry="2.2" fill="#44403C"/><path d="M28 9H36L35 13C41 16 43 22 40 30L37 40H27L24 30C21 22 23 16 29 13L28 9Z" fill="#A8A29E" stroke="#E7E5E4" stroke-width="1.1"/></svg>`,
  },
  {
    id: 'sand3d_chair',
    name: '宋韵圈椅',
    cat: '家具',
    color: '#7C5836',
    dims: [640, 600, 780],
    thumbSvg: `<svg viewBox="0 0 64 48" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M18 22C18 11 46 11 46 22" stroke="#C8A96E" stroke-width="2" fill="none"/><path d="M32 13V26" stroke="#926F4B" stroke-width="2.6"/><rect x="18" y="26" width="28" height="4" rx="1" fill="#7C5836" stroke="#E6CFA0" stroke-width="0.9"/><line x1="20" y1="30" x2="19" y2="42" stroke="#5C4033" stroke-width="2"/><line x1="44" y1="30" x2="45" y2="42" stroke="#5C4033" stroke-width="2"/><line x1="19" y1="37" x2="45" y2="37" stroke="#926F4B" stroke-width="1.1"/></svg>`,
  },
  {
    id: 'sand3d_lamp',
    name: '极简落地灯',
    cat: '灯具',
    color: '#C8A96E',
    dims: [360, 360, 1580],
    thumbSvg: `<svg viewBox="0 0 64 48" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M24 9H40L43 20H21L24 9Z" fill="#FDE68A" fill-opacity="0.85" stroke="#C8A96E" stroke-width="1.1"/><line x1="32" y1="20" x2="32" y2="39" stroke="#C8A96E" stroke-width="1.8"/><ellipse cx="32" cy="41" rx="9" ry="3" fill="#78716C" stroke="#D6D3D1" stroke-width="0.9"/></svg>`,
  },
  {
    id: 'sand3d_bogu',
    name: '新中式博古架',
    cat: '柜体',
    color: '#5C4033',
    dims: [1200, 380, 2100],
    thumbSvg: `<svg viewBox="0 0 64 48" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="16" y="5" width="32" height="38" rx="1" fill="rgba(92,64,51,0.35)" stroke="#C8A96E" stroke-width="1.2"/><rect x="24" y="15" width="16" height="16" fill="#7F1D1D" stroke="#E6CFA0" stroke-width="0.9"/><line x1="32" y1="15" x2="32" y2="31" stroke="#E6CFA0" stroke-width="0.8"/><line x1="24" y1="20.5" x2="40" y2="20.5" stroke="#E6CFA0" stroke-width="0.7"/><line x1="24" y1="25.5" x2="40" y2="25.5" stroke="#E6CFA0" stroke-width="0.7"/><line x1="16" y1="12" x2="48" y2="12" stroke="#C8A96E" stroke-width="0.8"/><line x1="16" y1="36" x2="48" y2="36" stroke="#C8A96E" stroke-width="0.9"/></svg>`,
  },
  {
    id: 'sand3d_sofa',
    name: '侘寂弧形沙发',
    cat: '家具',
    color: '#C7BFB2',
    dims: [2200, 960, 760],
    thumbSvg: `<svg viewBox="0 0 64 48" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M11 26C14 15 50 15 53 26V34C50 38 14 38 11 34Z" fill="#B8B0A2" stroke="#E7E5E4" stroke-width="1.1"/><path d="M15 24C20 19 44 19 49 24" stroke="#E6CFA0" stroke-width="1.2" fill="none"/><rect x="14" y="35" width="36" height="4" rx="1.5" fill="#44403C"/></svg>`,
  },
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

/**
 * Deterministically sculpt an organic boulder geometry from IcosahedronGeometry (no faceted crystal look).
 */
export function createSculptedBoulder(THREE, rx, ry, rz, seed = 1.7, detail = 3) {
  const geo = new THREE.IcosahedronGeometry(1, detail);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const n1 = Math.sin(x * 3.1 + seed) * Math.cos(z * 2.7 - seed * 0.6) * 0.20;
    const n2 = Math.sin((x + y) * 5.7 + seed * 1.4) * Math.cos((y - z) * 4.9 + seed) * 0.11;
    const n3 = Math.cos(x * 9.3 - z * 8.1 + seed * 2.1) * 0.05;
    // Slight ridge taper toward upper peak
    const peak = 1 + 0.12 * Math.max(0, y) - 0.08 * (x * z);
    const radial = (1 + n1 + n2 + n3) * peak;
    const ny = y < -0.45 ? -0.45 + (y + 0.45) * 0.18 : y;
    pos.setXYZ(i, x * radial * rx, ny * radial * ry, z * radial * rz);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

export function buildSand3dGroup(THREE, assetId, opts = {}) {
  const item = SAND3D_CATALOG.find((x) => x.id === assetId) || SAND3D_CATALOG[0];
  const grp = new THREE.Group();
  grp.name = opts.baseName || `Sand3D_${item.id}`;
  const hasCustomHex = Boolean(opts.primaryHex);
  const mainHex = opts.primaryHex || item.color;
  const mainMat = new THREE.MeshStandardMaterial({
    color: mainHex,
    roughness: opts.rough ?? 0.62,
    metalness: opts.metal ?? 0.08,
  });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.52, metalness: 0.25 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xc8a96e, roughness: 0.28, metalness: 0.84 });
  const glowMat = new THREE.MeshStandardMaterial({ color: 0xfff1cc, emissive: 0xffd28a, emissiveIntensity: 1.15, roughness: 0.45 });

  if (item.id === 'sand3d_rock') {
    const stoneMain = new THREE.MeshStandardMaterial({
      color: hasCustomHex ? mainHex : '#7E7B74',
      roughness: 0.86,
      metalness: 0.04,
    });
    const stoneSub1 = new THREE.MeshStandardMaterial({ color: '#69665F', roughness: 0.88, metalness: 0.03 });
    const stoneSub2 = new THREE.MeshStandardMaterial({ color: '#8F8B82', roughness: 0.82, metalness: 0.04 });
    const trayMat = new THREE.MeshStandardMaterial({ color: '#2B2B2D', roughness: 0.65, metalness: 0.16 });
    const gravelMat = new THREE.MeshStandardMaterial({ color: '#A39E93', roughness: 0.94, metalness: 0.02 });
    const mossMat = new THREE.MeshStandardMaterial({ color: '#4B6443', roughness: 0.92, metalness: 0.0 });

    const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.49, 0.045, 36), trayMat);
    tray.scale.set(1.0, 1.0, 0.72);
    tray.position.y = 0.0225;
    tray.name = `${grp.name}_Plinth`;

    const gravel = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.44, 0.018, 32), gravelMat);
    gravel.scale.set(1.0, 1.0, 0.71);
    gravel.position.y = 0.052;
    gravel.name = `${grp.name}_GravelBed`;

    const hero = new THREE.Mesh(createSculptedBoulder(THREE, 0.24, 0.30, 0.19, 1.4, 3), stoneMain);
    hero.position.set(-0.07, 0.24, 0.01);
    hero.rotation.set(0.06, 0.42, -0.09);
    hero.name = `${grp.name}_HeroBoulder`;

    const subA = new THREE.Mesh(createSculptedBoulder(THREE, 0.15, 0.14, 0.13, 3.8, 3), stoneSub1);
    subA.position.set(0.19, 0.14, 0.08);
    subA.rotation.set(-0.05, -0.7, 0.12);
    subA.name = `${grp.name}_SideBoulder`;

    const subB = new THREE.Mesh(createSculptedBoulder(THREE, 0.12, 0.10, 0.10, 5.2, 2), stoneSub2);
    subB.position.set(-0.26, 0.11, -0.10);
    subB.rotation.set(0.08, 1.1, 0.05);
    subB.name = `${grp.name}_AccentStone`;

    const moss1 = new THREE.Mesh(createSculptedBoulder(THREE, 0.11, 0.036, 0.09, 2.3, 2), mossMat);
    moss1.position.set(0.05, 0.072, 0.14);
    moss1.name = `${grp.name}_MossPad1`;

    const moss2 = new THREE.Mesh(createSculptedBoulder(THREE, 0.09, 0.030, 0.08, 4.1, 2), mossMat);
    moss2.position.set(-0.18, 0.072, 0.12);
    moss2.name = `${grp.name}_MossPad2`;

    grp.add(tray, gravel, hero, subA, subB, moss1, moss2);

    for (let i = 0; i < 10; i++) {
      const ang = i * 0.628 + 0.3;
      const rad = 0.24 + (i % 3) * 0.055;
      const rPx = Math.cos(ang) * rad;
      const rPz = Math.sin(ang) * rad * 0.7;
      const pebble = new THREE.Mesh(createSculptedBoulder(THREE, 0.026 + (i % 3) * 0.008, 0.015, 0.022, i + 7.1, 1), i % 2 ? stoneSub2 : stoneSub1);
      pebble.position.set(rPx, 0.068, rPz);
      pebble.name = `${grp.name}_Pebble_${i + 1}`;
      grp.add(pebble);
    }
  } else if (item.id === 'sand3d_plant') {
    const profile = [
      new THREE.Vector2(0.01, 0),
      new THREE.Vector2(0.13, 0),
      new THREE.Vector2(0.16, 0.14),
      new THREE.Vector2(0.175, 0.30),
      new THREE.Vector2(0.16, 0.32),
      new THREE.Vector2(0.145, 0.29),
    ];
    const pot = new THREE.Mesh(new THREE.LatheGeometry(profile, 24), darkMat);
    pot.name = `${grp.name}_Pot`;
    const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.14, 0.025, 20), new THREE.MeshStandardMaterial({ color: '#3B2E25', roughness: 0.95 }));
    soil.position.y = 0.29;
    soil.name = `${grp.name}_Soil`;

    const barkMat = new THREE.MeshStandardMaterial({ color: '#5A412F', roughness: 0.85 });
    const leafMat1 = new THREE.MeshStandardMaterial({ color: hasCustomHex ? mainHex : '#3F6212', roughness: 0.78 });
    const leafMat2 = new THREE.MeshStandardMaterial({ color: '#4D7C0F', roughness: 0.74 });

    const trunkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.28, 0),
      new THREE.Vector3(-0.04, 0.52, 0.02),
      new THREE.Vector3(0.03, 0.76, -0.02),
      new THREE.Vector3(-0.02, 0.96, 0.01),
    ]);
    const trunk = new THREE.Mesh(new THREE.TubeGeometry(trunkCurve, 16, 0.022, 10, false), barkMat);
    trunk.name = `${grp.name}_Trunk`;

    const branch1 = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-0.02, 0.56, 0.01), new THREE.Vector3(-0.14, 0.70, 0.06)]), 8, 0.013, 8, false),
      barkMat
    );
    branch1.name = `${grp.name}_BranchL`;

    const branch2 = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0.02, 0.72, -0.01), new THREE.Vector3(0.15, 0.84, -0.04)]), 8, 0.012, 8, false),
      barkMat
    );
    branch2.name = `${grp.name}_BranchR`;

    grp.add(pot, soil, trunk, branch1, branch2);
    const clouds = [
      [0.0, 1.02, 0.0, 0.16, 0.09, 0.14, 1.1],
      [-0.15, 0.74, 0.07, 0.12, 0.07, 0.11, 2.2],
      [0.16, 0.87, -0.04, 0.12, 0.07, 0.11, 3.3],
      [0.07, 0.96, 0.09, 0.10, 0.06, 0.10, 4.4],
      [-0.08, 0.91, -0.09, 0.10, 0.06, 0.10, 5.5],
      [0.0, 1.11, 0.02, 0.11, 0.06, 0.10, 6.6],
    ];
    clouds.forEach(([x, y, z, rx, ry, rz, s], idx) => {
      const m = new THREE.Mesh(createSculptedBoulder(THREE, rx, ry, rz, s, 2), idx % 2 ? leafMat2 : leafMat1);
      m.position.set(x, y, z);
      m.name = `${grp.name}_Foliage_${idx + 1}`;
      grp.add(m);
    });
  } else if (item.id === 'sand3d_table') {
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.10, 0.042, 0.65), mainMat);
    top.position.y = 0.339; top.name = `${grp.name}_TableTop`;
    const waist = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.036, 0.54), darkMat);
    waist.position.y = 0.30; waist.name = `${grp.name}_WaistApron`;
    const legL = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.285, 0.46), darkMat);
    legL.position.set(-0.37, 0.1425, 0); legL.name = `${grp.name}_LegL`;
    const legR = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.285, 0.46), darkMat);
    legR.position.set(0.37, 0.1425, 0); legR.name = `${grp.name}_LegR`;
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.028, 0.05), mainMat);
    rail.position.y = 0.11; rail.name = `${grp.name}_Stretcher`;
    grp.add(top, waist, legL, legR, rail);
  } else if (item.id === 'sand3d_vessel') {
    const pts = [
      new THREE.Vector2(0.0, 0.03),
      new THREE.Vector2(0.085, 0.03),
      new THREE.Vector2(0.115, 0.16),
      new THREE.Vector2(0.155, 0.34),
      new THREE.Vector2(0.135, 0.44),
      new THREE.Vector2(0.055, 0.50),
      new THREE.Vector2(0.062, 0.545),
      new THREE.Vector2(0.048, 0.555),
    ];
    const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 28), mainMat);
    body.name = `${grp.name}_CeramicBody`;
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.105, 0.032, 24), darkMat);
    ring.position.y = 0.016; ring.name = `${grp.name}_StandRing`;
    grp.add(ring, body);
  } else if (item.id === 'sand3d_chair') {
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.045, 0.50), mainMat);
    seat.position.y = 0.43; seat.name = `${grp.name}_SeatFrame`;
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.03, 0.43), new THREE.MeshStandardMaterial({ color: '#D6D0C4', roughness: 0.85 }));
    pad.position.set(0, 0.465, 0.01); pad.name = `${grp.name}_Cushion`;
    const rail = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.021, 12, 28, Math.PI * 1.15), mainMat);
    rail.rotation.set(Math.PI / 2, 0, -Math.PI * 0.075);
    rail.position.set(0, 0.69, -0.02);
    rail.name = `${grp.name}_HorseshoeRail`;
    const splat = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.28, 0.022), mainMat);
    splat.position.set(0, 0.57, -0.23); splat.rotation.x = -0.08;
    splat.name = `${grp.name}_BackSplat`;
    grp.add(seat, pad, rail, splat);
    [[-0.22, -0.20], [0.22, -0.20], [-0.22, 0.20], [0.22, 0.20]].forEach(([lx, lz], i) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.014, 0.43, 12), darkMat);
      leg.position.set(lx, 0.215, lz);
      leg.name = `${grp.name}_Leg_${i + 1}`;
      grp.add(leg);
    });
    [[-0.23, 0.56, 0.08], [0.23, 0.56, 0.08]].forEach(([px, py, pz], i) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.24, 10), mainMat);
      post.position.set(px, py, pz);
      post.name = `${grp.name}_ArmPost_${i + 1}`;
      grp.add(post);
    });
  } else if (item.id === 'sand3d_bogu') {
    const w = 1.2, d = 0.38, h = 2.1;
    const frameMat = hasCustomHex ? mainMat : new THREE.MeshStandardMaterial({ color: '#5C4033', roughness: 0.54, metalness: 0.04 });
    const drwMat = new THREE.MeshStandardMaterial({ color: '#8C2722', roughness: 0.45, metalness: 0.06 });
    const legL = new THREE.Mesh(new THREE.BoxGeometry(0.042, h, d), frameMat); legL.position.set(-w / 2 + 0.021, h / 2, 0); legL.name = `${grp.name}_PostL`;
    const legR = new THREE.Mesh(new THREE.BoxGeometry(0.042, h, d), frameMat); legR.position.set(w / 2 - 0.021, h / 2, 0); legR.name = `${grp.name}_PostR`;
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(w, 0.04, d), frameMat); topBar.position.set(0, h - 0.02, 0); topBar.name = `${grp.name}_TopRail`;
    const botRail = new THREE.Mesh(new THREE.BoxGeometry(w - 0.08, 0.036, d - 0.04), frameMat); botRail.position.set(0, 0.28, 0); botRail.name = `${grp.name}_LowerRail`;
    const innerFrameL = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.38, d - 0.03), frameMat); innerFrameL.position.set(-0.30, 1.18, 0); innerFrameL.name = `${grp.name}_BoguStileL`;
    const innerFrameR = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.38, d - 0.03), frameMat); innerFrameR.position.set(0.30, 1.18, 0); innerFrameR.name = `${grp.name}_BoguStileR`;
    const innerTop = new THREE.Mesh(new THREE.BoxGeometry(0.63, 0.03, d - 0.03), frameMat); innerTop.position.set(0, 1.86, 0); innerTop.name = `${grp.name}_BoguTop`;
    const innerBot = new THREE.Mesh(new THREE.BoxGeometry(0.63, 0.03, d - 0.03), frameMat); innerBot.position.set(0, 0.50, 0); innerBot.name = `${grp.name}_BoguBot`;
    grp.add(legL, legR, topBar, botRail, innerFrameL, innerFrameR, innerTop, innerBot);
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 2; c++) {
        const drw = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.16, 0.28), drwMat);
        drw.position.set(c === 0 ? -0.145 : 0.145, 0.72 + r * 0.18, 0.01);
        drw.name = `${grp.name}_Drawer_${r * 2 + c + 1}`;
        grp.add(drw);
      }
    }
    [-0.44, 0.44].forEach((sx, si) => {
      [0.95, 1.42].forEach((sy, sj) => {
        const sh = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.025, d - 0.05), frameMat);
        sh.position.set(sx, sy, 0);
        sh.name = `${grp.name}_Shelf_${si * 2 + sj + 1}`;
        grp.add(sh);
      });
    });
  } else if (item.id === 'sand3d_sofa') {
    const sofaMat = new THREE.MeshStandardMaterial({ color: hasCustomHex ? mainHex : '#C7BFB2', roughness: 0.88, metalness: 0.0 });
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.06, 0.08, 0.84), darkMat);
    plinth.position.y = 0.04; plinth.name = `${grp.name}_Plinth`;
    const seatL = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.28, 0.84), sofaMat);
    seatL.position.set(-0.70, 0.22, 0.06); seatL.rotation.y = 0.12; seatL.name = `${grp.name}_SeatL`;
    const seatC = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.28, 0.86), sofaMat);
    seatC.position.set(0, 0.22, -0.02); seatC.name = `${grp.name}_SeatCenter`;
    const seatR = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.28, 0.84), sofaMat);
    seatR.position.set(0.70, 0.22, 0.06); seatR.rotation.y = -0.12; seatR.name = `${grp.name}_SeatR`;
    const backC = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.40, 0.22), sofaMat);
    backC.position.set(0, 0.54, -0.34); backC.name = `${grp.name}_Backrest`;
    grp.add(plinth, seatL, seatC, seatR, backC);
  } else {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.04, 24), darkMat); base.position.y = 0.02; base.name = `${grp.name}_Base`;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.015, 1.44, 14), brassMat); pole.position.y = 0.76; pole.name = `${grp.name}_Pole`;
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.19, 0.24, 28, 1, true), glowMat);
    shade.material.side = THREE.DoubleSide;
    shade.position.y = 1.46; shade.name = `${grp.name}_Shade`;
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 12), glowMat); bulb.position.y = 1.45; bulb.name = `${grp.name}_Diffuser`;
    grp.add(base, pole, shade, bulb);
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

  if (kind === 'bogu') {
    const post = 0.042;
    const iw = Math.max(0.20, wM * 0.52);
    const offset = Math.max(0.06, wM * 0.5 - post * 0.5);
    return `postL = box(${post.toFixed(3)}, ${dM.toFixed(3)}, ${hM.toFixed(3)}, z0=0, at=(-${offset.toFixed(3)},0,0)) | mat("walnut", color=(0.36,0.25,0.20), roughness=0.52)\n`
      + `postR = box(${post.toFixed(3)}, ${dM.toFixed(3)}, ${hM.toFixed(3)}, z0=0, at=(${offset.toFixed(3)},0,0)) | mat("walnut", color=(0.36,0.25,0.20), roughness=0.52)\n`
      + `topRail = box(${wM.toFixed(3)}, ${dM.toFixed(3)}, 0.04, z0=${(hM - 0.04).toFixed(3)}) | mat("walnut", color=(0.36,0.25,0.20), roughness=0.52)\n`
      + `botRail = box(${Math.max(0.12, wM - 0.08).toFixed(3)}, ${Math.max(0.05, dM - 0.03).toFixed(3)}, 0.036, z0=${(hM * 0.14).toFixed(3)}) | mat("walnut", color=(0.36,0.25,0.20), roughness=0.52)\n`
      + `coreDrw = box(${iw.toFixed(3)}, ${(dM * 0.85).toFixed(3)}, ${(hM * 0.42).toFixed(3)}, z0=${(hM * 0.28).toFixed(3)}) | bevel("vertical", 0.003) | mat("lacquer", color=(0.55,0.16,0.14), roughness=0.44)`;
  }
  if (kind === 'table') {
    const legH = Math.max(0.12, hM - 0.078).toFixed(3);
    const lx = (wM * 0.34).toFixed(3);
    const ld = Math.max(0.06, dM * 0.72).toFixed(3);
    return `top = box(${wM.toFixed(3)}, ${dM.toFixed(3)}, 0.042, z0=${Math.max(0.08, hM - 0.042).toFixed(3)}) | bevel("vertical", 0.004) | mat("oak", color=(0.57,0.44,0.30), roughness=0.50)\n`
      + `apron = box(${(wM * 0.86).toFixed(3)}, ${Math.max(0.05, dM * 0.82).toFixed(3)}, 0.036, z0=${Math.max(0.05, hM - 0.078).toFixed(3)}) | mat("dark", color=(0.24,0.18,0.14), roughness=0.52)\n`
      + `legL = box(0.055, ${ld}, ${legH}, z0=0, at=(-${lx},0,0)) | mat("dark", color=(0.24,0.18,0.14))\n`
      + `legR = box(0.055, ${ld}, ${legH}, z0=0, at=(${lx},0,0)) | mat("dark", color=(0.24,0.18,0.14))`;
  }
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

export function buildScultaDsl({ kind = 'cabinet', wMm = 1200, dMm = 450, hMm = 2400, customPipe = '', panelCount = 4 } = {}) {
  const cp = String(customPipe || '').trim();
  if (cp) return cp;
  const wM = Math.max(0.2, (Number(wMm) || 1200) / 1000);
  const dM = Math.max(0.12, (Number(dMm) || 450) / 1000);
  const hM = Math.max(0.2, (Number(hMm) || 2400) / 1000);

  if (kind === 'glass_cabinet' || kind === 'neo_art_deco') {
    const isDeco = kind === 'neo_art_deco';
    const frameC = isDeco ? '(0.78,0.64,0.42)' : '(0.22,0.24,0.28)';
    const bodyC = isDeco ? '(0.95,0.94,0.91)' : '(0.36,0.25,0.20)';
    const doorW = (wM * 0.485).toFixed(3);
    const dx = (wM * 0.245).toFixed(3);
    const dy = (-(dM * 0.5 + 0.012)).toFixed(3);
    return `body = box(${wM.toFixed(3)}, ${dM.toFixed(3)}, ${(hM - 0.06).toFixed(3)}, z0=0.06) | bevel("vertical", 0.004) | mat("carcass", color=${bodyC}, roughness=0.42)\n`
      + `toe = box(${wM.toFixed(3)}, ${Math.max(0.05, dM - 0.02).toFixed(3)}, 0.06, z0=0) | mat("brass", color=${frameC}, metallic=0.65, roughness=0.32)\n`
      + `glassL = box(${doorW}, 0.018, ${(hM - 0.1).toFixed(3)}, z0=0.08, at=(-${dx},${dy},0)) | bevel("all", 0.002) | mat("bronze_glass", color=(0.45,0.40,0.36), roughness=0.12)\n`
      + `glassR = box(${doorW}, 0.018, ${(hM - 0.1).toFixed(3)}, z0=0.08, at=(${dx},${dy},0)) | bevel("all", 0.002) | mat("bronze_glass", color=(0.45,0.40,0.36), roughness=0.12)`;
  }

  if (kind === 'mirror_cabinet') {
    const n = Math.max(2, Math.min(8, Number(panelCount) || 4));
    const pw = Math.max(0.18, (wM - (n - 1) * 0.004) / n);
    const dy = (-(dM * 0.5 + 0.011)).toFixed(3);
    const rows = [`carcass = box(${wM.toFixed(3)}, ${dM.toFixed(3)}, ${hM.toFixed(3)}, z0=0) | bevel("vertical", 0.003) | mat("carcass", color=(0.90,0.89,0.86), roughness=0.45)`];
    for (let i = 0; i < n; i++) {
      const px = (-wM * 0.5 + pw * 0.5 + i * (pw + 0.004)).toFixed(3);
      rows.push(`mirror_${i} = box(${pw.toFixed(3)}, 0.016, ${(hM - 0.01).toFixed(3)}, z0=0.005, at=(${px},${dy},0)) | bevel("all", 0.002) | mat("mirror", color=(0.82,0.88,0.92), metallic=0.85, roughness=0.06)`);
    }
    return rows.join('\n');
  }

  if (kind === 'slat_wall') {
    const count = Math.max(4, Math.min(18, Math.round(wM / 0.09)));
    const step = wM / count;
    const rows = [`back = box(${wM.toFixed(3)}, ${Math.max(0.02, dM * 0.35).toFixed(3)}, ${hM.toFixed(3)}, z0=0) | mat("back", color=(0.28,0.22,0.18), roughness=0.58)`];
    for (let i = 0; i < count; i++) {
      const sx = (-wM * 0.5 + step * (i + 0.5)).toFixed(3);
      rows.push(`slat_${i} = box(0.028, ${Math.max(0.03, dM * 0.55).toFixed(3)}, ${hM.toFixed(3)}, z0=0, at=(${sx},${(-dM * 0.2).toFixed(3)},0)) | bevel("vertical", 0.002) | mat("walnut", color=(0.45,0.32,0.22), roughness=0.48)`);
    }
    return rows.join('\n');
  }

  if (kind === 'open_shelf' || kind === 'arch_niche') {
    const tiers = 5;
    const rows = [
      `sideL = box(0.024, ${dM.toFixed(3)}, ${hM.toFixed(3)}, z0=0, at=(${(-wM * 0.5 + 0.012).toFixed(3)},0,0)) | mat("oak", color=(0.56,0.43,0.30), roughness=0.52)`,
      `sideR = box(0.024, ${dM.toFixed(3)}, ${hM.toFixed(3)}, z0=0, at=(${(wM * 0.5 - 0.012).toFixed(3)},0,0)) | mat("oak", color=(0.56,0.43,0.30), roughness=0.52)`,
    ];
    for (let t = 0; t <= tiers; t++) {
      const pz = ((t / tiers) * (hM - 0.024)).toFixed(3);
      rows.push(`shelf_${t} = box(${(wM - 0.048).toFixed(3)}, ${dM.toFixed(3)}, 0.024, z0=${pz}) | bevel("vertical", 0.002) | mat("oak", color=(0.58,0.45,0.32), roughness=0.50)`);
    }
    return rows.join('\n');
  }

  return buildFormaDsl({ kind, wMm, dMm, hMm, customPipe });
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
