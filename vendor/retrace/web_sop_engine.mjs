/**
 * Zero-LLM Browser ReTrace SOP Engine (Gap A)
 * Implements L3 Modular Selectable Modeling + Q4/Q5/Q7 Deterministic Quality Gates
 * strictly synchronized with retrace/profiles/current_4floor_house.json.
 */
import * as THREE from 'three';

export const FLOOR_ZBASE = {
  '1F': 0.0,
  '2F': 3.30,
  'B1': -2.35,
  'B2': -5.90,
};

export const FLOOR_CAB_DATUM_MM = {
  '1F': 2450,
  '2F': 2500,
  'B1': 2180,
  'B2': 2000,
};

const STRUCTURAL_NAME_RE = /(wall|floor|slab|ceiling|roof|stair|beam|column|terrain|ground|glass_house|garden|pool|soffit|bulkhead|外墙|墙体|楼板|吊顶|楼梯|梁|柱)/i;
const FLOOR_IGNORE_RE = /(^|_)floor$|floor_|slab_wood|marble_floor|carpet|rug|terrain|ground|ceiling_slab/i;
const SOFT_PROP_IGNORE_RE = /(garment|pillow|cushion|throw|blanket|towel|teapot|teacup|vase|book|plant|bamboo|moss|flower|leaf)/i;

function makePart(name, geom, mat, pos, tag) {
  const mesh = new THREE.Mesh(geom, mat);
  mesh.name = name;
  mesh.position.set(pos[0], pos[1], pos[2]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.userData = {
    buildStage: '5_millwork',
    lodTier: 'core',
    sopRole: tag,
    baseHex: `#${mat.color.getHexString()}`,
  };
  return mesh;
}

/**
 * L3 Modular Millwork Generator:
 * Builds independently selectable Toekick, Carcass, Drawers, Doors, Brass Trim, Handles, and LED Strip
 * with 3-4mm reveal gaps (zero Z-fighting).
 */
export function buildModularMillworkGroup({
  baseName = 'ModularCab',
  wMm = 1200,
  dMm = 450,
  hMm = 2400,
  primaryHex = '#C8A97E',
  accentHex = '#5C4033',
  rough = 0.58,
  metal = 0.04,
  craft = {},
  note = '',
  artPreset = 'song',
  drawers = null,
  shelves = null,
  rods = null,
  mirror = false,
  zeroGap = false,
  center = { x: 0, z: 0 },
  minY = 0,
}) {
  const cleanName = String(baseName || 'ModularCab').replace(/\s+/g, '_');
  const W = Math.max(0.24, wMm / 1000);
  const D = Math.max(0.18, dMm / 1000);
  const H = Math.max(0.32, hMm / 1000);

  const toeH = Math.min(0.085, H * 0.14);
  const doorThick = 0.020;
  const gap = zeroGap ? 0.0015 : 0.004;
  const bodyD = Math.max(0.12, D - doorThick - 0.002);
  const bodyH = Math.max(0.16, H - toeH);
  const frontZ = D / 2 - doorThick / 2;
  const bodyZ = -doorThick / 2 - 0.001;

  const grp = new THREE.Group();
  grp.name = `${cleanName}_ModularGroup`;

  const matBody = new THREE.MeshStandardMaterial({
    color: new THREE.Color(primaryHex),
    roughness: Math.min(0.95, rough + 0.06),
    metalness: metal,
  });
  const matFront = new THREE.MeshStandardMaterial({
    color: new THREE.Color(primaryHex),
    roughness: rough,
    metalness: metal,
  });
  const matToe = new THREE.MeshStandardMaterial({
    color: 0x262932,
    roughness: 0.78,
    metalness: 0.25,
  });
  const matMetal = new THREE.MeshStandardMaterial({
    color: craft.edge === '黄铜嵌边' || craft.seam === '黄铜扣手' ? 0xC8A96E : new THREE.Color(accentHex),
    roughness: 0.28,
    metalness: 0.85,
  });

  // 1. Toekick (80mm recessed 35mm)
  const toeD = Math.max(0.10, D - 0.035);
  grp.add(makePart(
    `${cleanName}_Toekick`,
    new THREE.BoxGeometry(Math.max(0.16, W - 0.006), toeH, toeD),
    matToe,
    [0, toeH / 2, -0.017],
    'toekick'
  ));

  // 2. Carcass body
  grp.add(makePart(
    `${cleanName}_Carcass`,
    new THREE.BoxGeometry(W, bodyH, bodyD),
    matBody,
    [0, toeH + bodyH / 2, bodyZ],
    'carcass'
  ));

  // Determine drawers + doors layout (honoring explicit drawer count if provided)
  const hasExplicitDrw = typeof drawers === 'number' && !Number.isNaN(drawers);
  const drawerRows = hasExplicitDrw
    ? Math.max(0, Math.min(6, drawers))
    : ((H >= 1.40 || /抽屉|五斗|电视|drawer/i.test(note)) ? (H >= 1.85 ? 3 : 2) : 0);
  const drawerZoneH = drawerRows > 0 ? Math.min(0.78, bodyH * 0.36) : 0;
  const doorZoneH = Math.max(0.12, bodyH - drawerZoneH - (drawerRows > 0 ? gap : 0));

  // 3. Lower Drawers
  if (drawerRows > 0) {
    const eachDrwH = (drawerZoneH - gap * (drawerRows - 1)) / drawerRows;
    for (let r = 0; r < drawerRows; r++) {
      const cy = toeH + gap + eachDrwH / 2 + r * (eachDrwH + gap);
      grp.add(makePart(
        `${cleanName}_Drawer_${r + 1}`,
        new THREE.BoxGeometry(Math.max(0.18, W - gap * 2), Math.max(0.06, eachDrwH), doorThick),
        matFront.clone(),
        [0, cy, frontZ],
        'drawer'
      ));
      if (craft.seam && craft.seam !== '免拉手反弹') {
        const hMesh = makePart(
          `${cleanName}_Handle_Drw_${r + 1}`,
          new THREE.BoxGeometry(Math.min(0.16, W * 0.24), 0.014, 0.016),
          matMetal,
          [0, cy + eachDrwH * 0.24, frontZ + doorThick / 2 + 0.008],
          'handle'
        );
        grp.add(hMesh);
      }
    }
  }

  // 4. Upper Independent Door Leaves
  const doorCols = Math.max(1, Math.min(6, Math.round(W / 0.48)));
  const leafW = (W - gap * (doorCols + 1)) / doorCols;
  const doorBaseY = toeH + drawerZoneH + (drawerRows > 0 ? gap : 0);
  for (let i = 0; i < doorCols; i++) {
    const cx = -W / 2 + gap + leafW / 2 + i * (leafW + gap);
    const cy = doorBaseY + doorZoneH / 2;
    grp.add(makePart(
      `${cleanName}_Door_${i + 1}`,
      new THREE.BoxGeometry(Math.max(0.10, leafW), Math.max(0.10, doorZoneH - gap), doorThick),
      matFront.clone(),
      [cx, cy, frontZ],
      'door'
    ));

    if (craft.seam && craft.seam !== '免拉手反弹') {
      const isLeft = i % 2 === 0;
      const hx = cx + (isLeft ? leafW * 0.36 : -leafW * 0.36);
      const hLen = craft.seam === '极简长拉手' ? Math.min(0.95, doorZoneH * 0.58) : 0.16;
      const hW = craft.seam === '隐形铣槽' ? 0.012 : 0.010;
      const hD = craft.seam === '隐形铣槽' ? 0.006 : 0.018;
      grp.add(makePart(
        `${cleanName}_Handle_${i + 1}`,
        new THREE.BoxGeometry(hW, hLen, hD),
        craft.seam === '隐形铣槽' ? matToe : matMetal,
        [hx, cy - doorZoneH * 0.08, frontZ + doorThick / 2 + hD / 2],
        'handle'
      ));
    }
  }

  // 4b. Internal Shelves / Hanging Rods (visible edge accents when configured)
  const shelfCnt = typeof shelves === 'number' ? Math.max(0, Math.min(6, shelves)) : 0;
  for (let sIdx = 1; sIdx <= shelfCnt; sIdx++) {
    const sy = doorBaseY + (doorZoneH / (shelfCnt + 1)) * sIdx;
    grp.add(makePart(
      `${cleanName}_Shelf_${sIdx}`,
      new THREE.BoxGeometry(Math.max(0.16, W - 0.04), 0.018, Math.max(0.12, bodyD - 0.03)),
      matBody,
      [0, sy, bodyZ],
      'shelf'
    ));
  }
  if (mirror) {
    grp.add(makePart(
      `${cleanName}_MirrorAccent`,
      new THREE.BoxGeometry(Math.max(0.16, W * 0.32), Math.max(0.24, doorZoneH * 0.86), 0.008),
      matMetal,
      [0, doorBaseY + doorZoneH / 2, frontZ + doorThick / 2 + 0.004],
      'trim'
    ));
  }

  // 5. Optional Brass Edge Frame (if craft.edge === '黄铜嵌边')
  if (craft.edge === '黄铜嵌边') {
    grp.add(makePart(
      `${cleanName}_EdgeTrim`,
      new THREE.BoxGeometry(W + 0.006, H + 0.004, 0.008),
      matMetal,
      [0, H / 2, frontZ - 0.008],
      'trim'
    ));
  }

  // 6. Linear LED Accent Strip (for Song/Quiet or note keyword)
  if (/灯带|开放|展示|led/i.test(note) || artPreset === 'song' || artPreset === 'quiet') {
    const matLed = new THREE.MeshStandardMaterial({
      color: 0xFFE9BA,
      emissive: 0xFFCC77,
      emissiveIntensity: 1.6,
      roughness: 0.3,
    });
    grp.add(makePart(
      `${cleanName}_LED_Strip`,
      new THREE.BoxGeometry(Math.max(0.16, W - 0.04), 0.010, 0.012),
      matLed,
      [0, doorBaseY + doorZoneH - 0.014, frontZ - doorThick * 0.4],
      'led'
    ));
  }

  grp.position.set(center.x, minY, center.z);
  grp.updateWorldMatrix(true, true);
  return grp;
}

function clipPolyAgainstPlane(poly, axis, val, keepGreater) {
  if (!poly.length) return poly;
  const out = [];
  const inside = (p) => (keepGreater ? p[axis] >= val - 1e-6 : p[axis] <= val + 1e-6);
  for (let i = 0; i < poly.length; i += 1) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const aIn = inside(a);
    const bIn = inside(b);
    if (aIn && bIn) {
      out.push(b);
    } else if (aIn && !bIn) {
      const denom = b[axis] - a[axis];
      const t = Math.abs(denom) > 1e-9 ? (val - a[axis]) / denom : 0;
      out.push({
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
        z: a.z + (b.z - a.z) * t,
      });
    } else if (!aIn && bIn) {
      const denom = b[axis] - a[axis];
      const t = Math.abs(denom) > 1e-9 ? (val - a[axis]) / denom : 0;
      out.push({
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
        z: a.z + (b.z - a.z) * t,
      });
      out.push(b);
    }
  }
  return out;
}

function computeTrueMeshBoxIntersection(mesh, testBox) {
  const pos = mesh?.geometry?.attributes?.position;
  if (!pos || pos.count < 3) return null;
  mesh.updateWorldMatrix(true, false);
  const mw = mesh.matrixWorld;
  const idx = mesh.geometry.index;
  const triCount = idx ? Math.floor(idx.count / 3) : Math.floor(pos.count / 3);
  if (triCount <= 0) return null;

  const bxMinX = testBox.min.x, bxMaxX = testBox.max.x;
  const bxMinY = testBox.min.y, bxMaxY = testBox.max.y;
  const bxMinZ = testBox.min.z, bxMaxZ = testBox.max.z;

  const vA = new THREE.Vector3();
  const vB = new THREE.Vector3();
  const vC = new THREE.Vector3();
  const tri = new THREE.Triangle(vA, vB, vC);
  const hitBox = new THREE.Box3();
  let hitCount = 0;

  for (let t = 0; t < triCount; t += 1) {
    const i0 = idx ? idx.getX(t * 3) : t * 3;
    const i1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
    const i2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;

    vA.fromBufferAttribute(pos, i0).applyMatrix4(mw);
    vB.fromBufferAttribute(pos, i1).applyMatrix4(mw);
    vC.fromBufferAttribute(pos, i2).applyMatrix4(mw);

    if (Math.max(vA.x, vB.x, vC.x) < bxMinX || Math.min(vA.x, vB.x, vC.x) > bxMaxX) continue;
    if (Math.max(vA.y, vB.y, vC.y) < bxMinY || Math.min(vA.y, vB.y, vC.y) > bxMaxY) continue;
    if (Math.max(vA.z, vB.z, vC.z) < bxMinZ || Math.min(vA.z, vB.z, vC.z) > bxMaxZ) continue;

    if (!testBox.intersectsTriangle(tri)) continue;

    let poly = [
      { x: vA.x, y: vA.y, z: vA.z },
      { x: vB.x, y: vB.y, z: vB.z },
      { x: vC.x, y: vC.y, z: vC.z },
    ];
    poly = clipPolyAgainstPlane(poly, 'x', bxMinX, true);
    poly = clipPolyAgainstPlane(poly, 'x', bxMaxX, false);
    poly = clipPolyAgainstPlane(poly, 'y', bxMinY, true);
    poly = clipPolyAgainstPlane(poly, 'y', bxMaxY, false);
    poly = clipPolyAgainstPlane(poly, 'z', bxMinZ, true);
    poly = clipPolyAgainstPlane(poly, 'z', bxMaxZ, false);
    if (!poly.length) continue;

    hitCount += 1;
    for (let k = 0; k < poly.length; k += 1) {
      hitBox.expandByPoint(new THREE.Vector3(poly[k].x, poly[k].y, poly[k].z));
    }
  }

  if (!hitCount || hitBox.isEmpty()) return null;
  const hsz = hitBox.getSize(new THREE.Vector3());
  // Ensure meaningful intersection footprint (not a sub-cm edge graze)
  if (Math.max(hsz.x, hsz.y, hsz.z) < 0.03) return null;
  return hitBox;
}

/**
 * Deterministic Zero-LLM Q4 / Q5 / Q7 + Safety Audit with 3D Spatial Violation Volumes (opt151 + opt157 triangle narrow-phase)
 */
export function auditComponentSOP({
  floor = '1F',
  targetObj,
  activeMeshes = null,
  excludeSet = null,
  floorRoot,
  dimsMm,
  partCount = 1,
}) {
  const checks = [];
  const violations = [];
  const roots = Array.isArray(activeMeshes) && activeMeshes.length
    ? activeMeshes.filter(Boolean)
    : (targetObj ? [targetObj] : []);

  if (!roots.length) {
    return { status: 'pass', summary: '就绪', checks: [], violations: [], llmCalls: 0 };
  }

  const box = new THREE.Box3();
  const selfSet = new Set(excludeSet ? Array.from(excludeSet) : []);
  const activeLeafMeshes = [];
  for (const r of roots) {
    r.updateWorldMatrix(true, true);
    r.traverse((n) => {
      selfSet.add(n);
      if (n.isMesh && n.visible && !n.userData?._nlHidden) {
        box.expandByObject(n);
        activeLeafMeshes.push(n);
      }
    });
  }
  if (box.isEmpty() && targetObj) box.setFromObject(targetObj);
  if (box.isEmpty()) {
    return { status: 'pass', summary: '就绪', checks: [], violations: [], llmCalls: 0 };
  }

  const sz = box.getSize(new THREE.Vector3());
  const wMm = Math.round(dimsMm?.w || sz.x * 1000);
  const dMm = Math.round(dimsMm?.d || sz.z * 1000);
  const hMm = Math.round(dimsMm?.h || sz.y * 1000);

  const zBase = FLOOR_ZBASE[floor] ?? 0.0;
  const datumMm = FLOOR_CAB_DATUM_MM[floor] ?? 2450;
  const topRelMm = Math.round((box.max.y - zBase) * 1000);
  const botRelMm = Math.round((box.min.y - zBase) * 1000);

  // 1. Q4: Height Datum Check (Rule)
  if (Number.isFinite(topRelMm)) {
    const delta = topRelMm - datumMm;
    if (delta > 60) {
      const datumY = zBase + datumMm / 1000;
      const topBox = new THREE.Box3(
        new THREE.Vector3(box.min.x, Math.min(datumY, box.max.y - 0.04), box.min.z),
        box.max.clone()
      );
      const topAnchor = topBox.getCenter(new THREE.Vector3());
      topAnchor.y = topBox.max.y;
      const sev = delta > 120 ? 'fail' : 'warn';
      violations.push({
        id: 'q4_height_overrun',
        category: 'rule',
        severity: sev,
        title: `顶标高越界 +${delta}mm`,
        detail: `顶标高 +${topRelMm}mm 超出 ${floor} 标准线 (${datumMm}mm)，需核对吊顶/梁底`,
        box: topBox,
        anchor: topAnchor,
        offendingMesh: null,
      });
      checks.push({
        gate: 'Q4 标高净空',
        ok: false,
        level: sev,
        msg: `顶标高 +${topRelMm}mm 超出 ${floor} 标准线 (${datumMm}mm) ${delta}mm，需核对吊顶/梁底`,
      });
    } else {
      checks.push({
        gate: 'Q4 标高净空',
        ok: true,
        level: 'pass',
        msg: `顶标高 +${topRelMm}mm 符合 ${floor} 红线 (<= ${datumMm}mm)`,
      });
    }
  }

  // 2. Floor Embedment Safety Check (Safety)
  if (Number.isFinite(botRelMm) && botRelMm < -20) {
    const botBox = new THREE.Box3(
      box.min.clone(),
      new THREE.Vector3(box.max.x, Math.max(box.min.y + 0.04, zBase), box.max.z)
    );
    const botAnchor = botBox.getCenter(new THREE.Vector3());
    botAnchor.y = botBox.min.y;
    violations.push({
      id: 'safety_floor_embed',
      category: 'safety',
      severity: 'fail',
      title: `底面嵌入地面 ${Math.abs(botRelMm)}mm`,
      detail: `底标高 ${botRelMm}mm 低于 ${floor} 完成面，影响门扇开启与施工放线`,
      box: botBox,
      anchor: botAnchor,
      offendingMesh: null,
    });
    checks.push({
      gate: '安全标高防沉降',
      ok: false,
      level: 'fail',
      msg: `底面嵌入 ${floor} 地面 ${Math.abs(botRelMm)}mm`,
    });
  }

  // 3. Q5: Real 3D Collision Check (two-way triangle narrow-phase eliminating hollow-carcass/garment false clashes)
  const clashes = [];
  const rawClashes = [];
  const leafItems = [];
  const shrinkBoxForCheck = (srcBox, margin) => {
    const s = srcBox.getSize(new THREE.Vector3());
    const dx = Math.min(margin, s.x * 0.2);
    const dy = Math.min(margin, s.y * 0.2);
    const dz = Math.min(margin, s.z * 0.2);
    return new THREE.Box3(
      new THREE.Vector3(srcBox.min.x + dx, srcBox.min.y + dy, srcBox.min.z + dz),
      new THREE.Vector3(srcBox.max.x - dx, srcBox.max.y - dy, srcBox.max.z - dz)
    );
  };

  for (const lm of activeLeafMeshes) {
    if (SOFT_PROP_IGNORE_RE.test(lm.name || '')) continue;
    const lb = new THREE.Box3().setFromObject(lm);
    if (lb.isEmpty()) continue;
    const ls = lb.getSize(new THREE.Vector3());
    if (Math.max(ls.x, ls.y, ls.z) > 0.05) {
      const wb = shrinkBoxForCheck(lb, 0.025);
      const sb = shrinkBoxForCheck(lb, 0.018);
      if (!wb.isEmpty() || !sb.isEmpty()) {
        leafItems.push({ mesh: lm, wallBox: wb, sibBox: sb });
      }
    }
  }
  if (!leafItems.length) {
    const fallbackBox = box.clone().expandByScalar(-0.018);
    if (!fallbackBox.isEmpty()) leafItems.push({ mesh: null, wallBox: fallbackBox, sibBox: fallbackBox });
  }

  if (floorRoot && leafItems.length) {
    const sibBox = new THREE.Box3();
    floorRoot.traverse((ch) => {
      if (!ch.isMesh || !ch.visible || selfSet.has(ch) || !ch.geometry) return;
      const n = ch.name || '';
      if (FLOOR_IGNORE_RE.test(n) || SOFT_PROP_IGNORE_RE.test(n)) return;
      sibBox.setFromObject(ch);
      if (sibBox.isEmpty()) return;

      const isStruct = STRUCTURAL_NAME_RE.test(n);
      const shrunkenSib = shrinkBoxForCheck(sibBox, isStruct ? 0.025 : 0.018);
      if (shrunkenSib.isEmpty()) return;

      let mergedHit = null;
      for (let bi = 0; bi < leafItems.length; bi += 1) {
        const item = leafItems[bi];
        const tb = isStruct ? item.wallBox : item.sibBox;
        if (!tb || tb.isEmpty() || !tb.intersectsBox(sibBox)) continue;
        const hitFwd = computeTrueMeshBoxIntersection(ch, tb);
        if (!hitFwd || hitFwd.isEmpty()) continue;
        // Reverse check: if active leaf itself has triangles inside hollow sibling (e.g., chairs wrapping table, cabinet wrapping shelf), verify leaf triangles hit sibBox too
        if (item.mesh?.geometry?.attributes?.position) {
          const hitRev = computeTrueMeshBoxIntersection(item.mesh, shrunkenSib);
          if (!hitRev || hitRev.isEmpty()) continue;
          const comb = hitFwd.clone().intersect(hitRev);
          if (comb.isEmpty()) continue;
          if (!mergedHit) mergedHit = comb;
          else mergedHit.union(comb);
        } else {
          if (!mergedHit) mergedHit = hitFwd.clone();
          else mergedHit.union(hitFwd);
        }
      }
      if (!mergedHit || mergedHit.isEmpty()) return;

      const isz = mergedHit.getSize(new THREE.Vector3());
      const overlapMm = isStruct
        ? Math.max(25, Math.round(Math.max(isz.x, isz.y, isz.z) * 200))
        : Math.round(Math.min(isz.x, isz.y, isz.z) * 1000);
      if (!isStruct && overlapMm <= 22) return;
      const vol = Math.max(1e-5, isz.x * isz.y * isz.z);
      rawClashes.push({
        name: n || '邻近构件',
        mesh: ch,
        box: mergedHit,
        vol,
        overlapMm,
        isStruct,
      });
    });
  }
  rawClashes.sort((a, b) => b.vol - a.vol);
  const topClashes = rawClashes.slice(0, 5);
  topClashes.forEach((c, idx) => {
    clashes.push(c.name);
    const anc = c.box.getCenter(new THREE.Vector3());
    violations.push({
      id: `q5_clash_${idx}`,
      category: 'collision',
      severity: 'fail',
      title: c.isStruct ? `碰撞结构: ${c.name}` : `实体穿模: ${c.name}`,
      detail: `与「${c.name}」发生 ${c.overlapMm}mm 实体穿插重叠`,
      box: c.box,
      anchor: anc,
      offendingMesh: c.mesh,
      rawMeshName: c.name,
    });
  });

  if (clashes.length) {
    checks.push({
      gate: 'Q5 实体碰撞',
      ok: false,
      level: 'fail',
      msg: `与 ${clashes.slice(0, 2).join(' / ')} 等 ${clashes.length} 件存在 >22mm 穿插碰撞`,
    });
  } else {
    checks.push({
      gate: 'Q5 实体碰撞',
      ok: true,
      level: 'pass',
      msg: '与周边家具及结构墙柱无 >22mm 穿插碰撞',
    });
  }

  // 4. Anti-Tipping Slenderness Safety (Safety)
  const antiTipFixed = roots.some((r) => r?.userData?._antiTipAnchored);
  if (hMm >= 1500 && dMm > 0 && dMm <= 360 && (hMm / dMm) >= 5.2 && !antiTipFixed) {
    const aspect = (hMm / dMm).toFixed(1);
    const sev = (hMm / dMm) >= 6.8 ? 'fail' : 'warn';
    const anchorBand = new THREE.Box3(
      new THREE.Vector3(box.min.x, Math.max(box.min.y, box.max.y - 0.14), box.min.z),
      box.max.clone()
    );
    const anc = anchorBand.getCenter(new THREE.Vector3());
    anc.y = anchorBand.max.y;
    violations.push({
      id: 'safety_tip_over',
      category: 'safety',
      severity: sev,
      title: `倾覆风险 (${aspect}:1)`,
      detail: `高度 ${hMm}mm / 进深 ${dMm}mm，需加装墙体防倾倒锚固件`,
      box: anchorBand,
      anchor: anc,
      offendingMesh: null,
    });
    checks.push({
      gate: '抗倾覆安全',
      ok: false,
      level: sev,
      msg: `高厚比 ${aspect}:1 (高 ${hMm}mm / 深 ${dMm}mm)，需设防倾倒墙体锚固`,
    });
  } else if (antiTipFixed) {
    checks.push({
      gate: '抗倾覆安全',
      ok: true,
      level: 'pass',
      msg: '已自动加装防倾倒墙体锚固件',
    });
  }

  // 5. Tall Glass / Door Safety Check (Safety) — skip short horizontal flap/drawer doors (<900mm tall) and test individual tall leaves
  const glassFixed = roots.some((r) => r?.userData?._safetyGlassSpec);
  const glassMeshes = activeLeafMeshes.filter((m) => /glass|glaz|mirror|door|门|玻|镜/i.test(m.name || '') && !/flap/i.test(m.name || ''));
  if (glassMeshes.length && !glassFixed) {
    let worstGlassBox = null;
    let wideDoorMm = 0;
    let tallDoorMm = 0;
    for (const gm of glassMeshes) {
      const gb = new THREE.Box3().setFromObject(gm);
      if (gb.isEmpty()) continue;
      const gsz = gb.getSize(new THREE.Vector3());
      const gwMm = Math.round(gsz.x * 1000);
      const ghMm = Math.round(gsz.y * 1000);
      if (ghMm >= 900 && (ghMm > 2350 || gwMm > 950)) {
        worstGlassBox = gb;
        wideDoorMm = Math.max(wideDoorMm, gwMm);
        tallDoorMm = Math.max(tallDoorMm, ghMm);
        break;
      }
    }
    if (worstGlassBox) {
      const gBox = worstGlassBox;
      const gAnc = gBox.getCenter(new THREE.Vector3());
      violations.push({
        id: 'safety_tall_glass_door',
        category: 'safety',
        severity: 'warn',
        title: wideDoorMm > 950 ? `门扇过宽 (${wideDoorMm}mm)` : '超高门扇/玻璃安全',
        detail: `单扇高 ${tallDoorMm}mm${wideDoorMm > 950 ? ` / 宽 ${wideDoorMm}mm` : ''}，建议钢化夹胶并加装防变形拉直器`,
        box: gBox,
        anchor: gAnc,
        offendingMesh: null,
      });
      checks.push({
        gate: '门扇/玻璃安全',
        ok: false,
        level: 'warn',
        msg: `超高或宽幅单扇门 (${tallDoorMm}mm)，建议钢化夹胶或加拉直器`,
      });
    }
  } else if (glassFixed) {
    checks.push({
      gate: '门扇/玻璃安全',
      ok: true,
      level: 'pass',
      msg: '已自动升级钢化夹胶 + 拉直器',
    });
  }

  // 6. Q7: Finite geometry + minimum thickness rule
  const minMm = Math.min(wMm, dMm, hMm);
  const finiteOk = Number.isFinite(box.min.x) && Number.isFinite(box.max.y) && minMm >= 18;
  if (!finiteOk) {
    violations.push({
      id: 'q7_min_thickness',
      category: 'rule',
      severity: 'fail',
      title: `尺寸过薄违规 (${minMm}mm)`,
      detail: '最小外廓尺寸低于 18mm 加工红线',
      box: box.clone(),
      anchor: box.getCenter(new THREE.Vector3()),
      offendingMesh: null,
    });
  }
  checks.push({
    gate: 'Q7 模块与几何',
    ok: finiteOk && partCount >= 1,
    level: finiteOk ? (partCount > 1 ? 'pass' : 'info') : 'fail',
    msg: finiteOk
      ? (partCount > 1 ? `已拆分为 ${partCount} 个独立 L3 可选子件` : '单一体块，可点「分件重构」拆出独立门板/抽屉')
      : '存在 <18mm 过薄或异常几何边长',
  });

  const hasFail = violations.some(v => v.severity === 'fail') || checks.some(c => c.level === 'fail');
  const hasWarn = violations.some(v => v.severity === 'warn') || checks.some(c => c.level === 'warn');
  const status = hasFail ? 'fail' : (hasWarn ? 'warn' : 'pass');
  const summary = violations.length ? `${violations.length} 处红闪预警` : 'SOP 通过';
  return { status, summary, checks, violations, llmCalls: 0 };
}

/**
 * Category-Aware Procedural 3D Furniture Builder (opt135)
 * Generates distinct architectural silhouettes for sofa, chair, table, bed, lamp,
 * bathtub, artwork (only artwork maps photo texture), and cabinet.
 */
export function buildCategoryFurnitureGroup({
  category = 'cabinet',
  baseName = '定制造物',
  wMm = 1200,
  dMm = 600,
  hMm = 900,
  primaryHex = '#C8A97E',
  accentHex = '#5C4033',
  rough = 0.55,
  metal = 0.08,
  craft = { edge: '极简平口', edgeMult: 1.0, seam: '免拉手反弹', hw: '进口阻尼' },
  note = '',
  center = new THREE.Vector3(0, 0.45, 0),
  minY = 0,
  imageTextureUrl = null,
}) {
  const cat = String(category || 'cabinet').toLowerCase();
  if (cat === 'cabinet') {
    return buildModularMillworkGroup({
      baseName,
      wMm,
      dMm,
      hMm,
      primaryHex,
      accentHex,
      rough,
      metal,
      craft,
      note,
      center,
      minY,
    });
  }

  const grp = new THREE.Group();
  grp.name = `${baseName}_cat_${cat}`;

  const W = Math.max(0.24, (wMm || 1200) / 1000);
  const D = Math.max(0.24, (dMm || 600) / 1000);
  const H = Math.max(0.24, (hMm || 850) / 1000);

  const primaryMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(primaryHex),
    roughness: rough,
    metalness: metal,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(accentHex),
    roughness: Math.min(0.9, rough + 0.12),
    metalness: 0.04,
  });
  accentMat.userData = {};

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xb89b62,
    roughness: 0.28,
    metalness: 0.85,
  });
  const cushionMat = new THREE.MeshStandardMaterial({
    color: 0xf4f0e8,
    roughness: 0.85,
    metalness: 0.0,
  });

  const addBox = (name, w, h, d, x, y, z, mat, preserve = false) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(Math.max(0.015, w), Math.max(0.015, h), Math.max(0.015, d)), mat);
    m.name = `${baseName}_${name}`;
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    if (preserve) m.userData.preserveMat = true;
    grp.add(m);
    return m;
  };

  const addCyl = (name, rt, rb, h, x, y, z, mat, preserve = true) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, 20), mat);
    m.name = `${baseName}_${name}`;
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    if (preserve) m.userData.preserveMat = true;
    grp.add(m);
    return m;
  };

  if (cat === 'sofa') {
    const sW = Math.max(1.4, W), sD = Math.max(0.75, D), sH = Math.min(0.95, Math.max(0.68, H));
    const legH = 0.08, deckH = 0.14, seatH = 0.20, armW = 0.14, backD = 0.18;
    [[-sW / 2 + 0.08, -sD / 2 + 0.08], [sW / 2 - 0.08, -sD / 2 + 0.08], [-sW / 2 + 0.08, sD / 2 - 0.08], [sW / 2 - 0.08, sD / 2 - 0.08]].forEach(([lx, lz], i) => {
      addCyl(`leg_${i}`, 0.024, 0.018, legH, lx, legH / 2, lz, brassMat, true);
    });
    addBox('plinth', sW - 0.04, deckH, sD - 0.04, 0, legH + deckH / 2, 0, accentMat, true);
    addBox('seat_cushion', sW - armW * 2, seatH, sD - backD, 0, legH + deckH + seatH / 2, backD * 0.5, primaryMat, false);
    addBox('backrest', sW, sH - legH - deckH, backD, 0, legH + deckH + (sH - legH - deckH) / 2, -sD / 2 + backD / 2, primaryMat, false);
    addBox('arm_left', armW, sH * 0.62, sD, -sW / 2 + armW / 2, legH + deckH + (sH * 0.62) / 2, 0, primaryMat, false);
    addBox('arm_right', armW, sH * 0.62, sD, sW / 2 - armW / 2, legH + deckH + (sH * 0.62) / 2, 0, primaryMat, false);
  } else if (cat === 'chair') {
    const cW = Math.min(0.85, Math.max(0.42, W)), cD = Math.min(0.85, Math.max(0.42, D)), cH = Math.min(1.05, Math.max(0.72, H));
    const seatY = 0.44;
    [[-cW / 2 + 0.04, -cD / 2 + 0.04], [cW / 2 - 0.04, -cD / 2 + 0.04], [-cW / 2 + 0.04, cD / 2 - 0.04], [cW / 2 - 0.04, cD / 2 - 0.04]].forEach(([lx, lz], i) => {
      addCyl(`leg_${i}`, 0.02, 0.014, seatY, lx, seatY / 2, lz, accentMat, true);
    });
    addBox('seat', cW, 0.06, cD, 0, seatY + 0.03, 0, primaryMat, false);
    addBox('backrest', cW * 0.92, cH - seatY - 0.06, 0.045, 0, seatY + 0.06 + (cH - seatY - 0.06) / 2, -cD / 2 + 0.03, primaryMat, false);
  } else if (cat === 'table') {
    const tW = Math.max(0.8, W), tD = Math.max(0.55, D), tH = Math.min(1.05, Math.max(0.42, H));
    const topT = 0.045, legH = tH - topT;
    [[-tW / 2 + 0.07, -tD / 2 + 0.07], [tW / 2 - 0.07, -tD / 2 + 0.07], [-tW / 2 + 0.07, tD / 2 - 0.07], [tW / 2 - 0.07, tD / 2 - 0.07]].forEach(([lx, lz], i) => {
      addCyl(`leg_${i}`, 0.028, 0.02, legH, lx, legH / 2, lz, brassMat, true);
    });
    addBox('apron', tW - 0.16, 0.05, tD - 0.16, 0, legH - 0.025, 0, accentMat, true);
    addBox('tabletop', tW, topT, tD, 0, legH + topT / 2, 0, primaryMat, false);
  } else if (cat === 'bed') {
    const bW = Math.max(1.5, Math.min(2.3, W)), bD = Math.max(1.9, Math.min(2.3, D)), bH = Math.min(1.3, Math.max(0.95, H));
    addBox('platform', bW, 0.24, bD, 0, 0.12, 0, accentMat, true);
    addBox('mattress', bW - 0.08, 0.22, bD - 0.14, 0, 0.35, 0.05, cushionMat, true);
    addBox('headboard', bW + 0.06, bH, 0.12, 0, bH / 2, -bD / 2 + 0.06, primaryMat, false);
    addBox('pillow_l', (bW - 0.28) * 0.46, 0.11, 0.36, -bW * 0.23, 0.515, -bD / 2 + 0.36, primaryMat, false);
    addBox('pillow_r', (bW - 0.28) * 0.46, 0.11, 0.36, bW * 0.23, 0.515, -bD / 2 + 0.36, primaryMat, false);
  } else if (cat === 'lamp') {
    const lH = Math.min(2.1, Math.max(0.45, H));
    const r = Math.min(0.32, Math.max(0.16, W * 0.25));
    addCyl('base', r * 0.65, r * 0.72, 0.04, 0, 0.02, 0, brassMat, true);
    addCyl('stem', 0.015, 0.018, lH - 0.32, 0, 0.04 + (lH - 0.32) / 2, 0, brassMat, true);
    const shadeMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(primaryHex),
      emissive: 0xffd79a,
      emissiveIntensity: 0.45,
      roughness: 0.5,
    });
    const shade = addCyl('shade', r * 0.65, r, 0.28, 0, lH - 0.14, 0, shadeMat, true);
    shade.userData.sopRole = 'led';
  } else if (cat === 'bathtub') {
    const tW = Math.max(1.3, Math.min(2.0, W)), tD = Math.max(0.72, Math.min(1.1, D)), tH = Math.min(0.75, Math.max(0.52, H));
    const ceramicMat = new THREE.MeshStandardMaterial({ color: 0xf5f5f3, roughness: 0.18, metalness: 0.04 });
    const waterMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.12, transparent: true, opacity: 0.55 });
    addBox('shell_base', tW, tH * 0.86, tD, 0, tH * 0.43, 0, ceramicMat, true);
    addBox('rim', tW + 0.04, 0.06, tD + 0.04, 0, tH - 0.03, 0, primaryMat, false);
    addBox('water', tW - 0.16, 0.04, tD - 0.16, 0, tH * 0.76, 0, waterMat, true);
    addCyl('faucet_col', 0.024, 0.03, tH + 0.22, -tW / 2 - 0.08, (tH + 0.22) / 2, 0, brassMat, true);
  } else {
    // 'artwork' — framed wall painting/relief displaying uploaded reference photo
    const aW = Math.max(0.5, Math.min(2.6, W)), aH = Math.max(0.5, Math.min(2.2, H));
    const frameY = Math.max(1.2, aH / 2 + 0.45);
    addBox('frame_backing', aW + 0.06, aH + 0.06, 0.045, 0, frameY, -0.02, brassMat, true);
    const canvasMesh = addBox('canvas', aW, aH, 0.025, 0, frameY, 0.015, primaryMat, Boolean(imageTextureUrl));
    if (imageTextureUrl) {
      new THREE.TextureLoader().load(imageTextureUrl, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        canvasMesh.userData.preserveMat = true;
        canvasMesh.material = new THREE.MeshStandardMaterial({
          map: tex,
          roughness: 0.65,
          metalness: 0.04,
        });
      });
    }
  }

  grp.position.set(center.x, minY, center.z);
  return grp;
}
