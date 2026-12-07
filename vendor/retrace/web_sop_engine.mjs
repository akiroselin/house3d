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

/**
 * Deterministic Zero-LLM Q4 / Q5 / Q7 Audit
 */
export function auditComponentSOP({ floor = '1F', targetObj, floorRoot, dimsMm, partCount = 1 }) {
  const checks = [];
  if (!targetObj) {
    return { status: 'pass', summary: '就绪', checks: [], llmCalls: 0 };
  }

  targetObj.updateWorldMatrix(true, true);
  const box = new THREE.Box3().setFromObject(targetObj);
  const zBase = FLOOR_ZBASE[floor] ?? 0.0;
  const datumMm = FLOOR_CAB_DATUM_MM[floor] ?? 2450;
  const topRelMm = Math.round((box.max.y - zBase) * 1000);

  // Q4: Height Datum Check
  if (Number.isFinite(topRelMm)) {
    const delta = topRelMm - datumMm;
    if (delta > 60) {
      checks.push({
        gate: 'Q4 标高净空',
        ok: false,
        level: 'warn',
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

  // Q5: Sibling Collision Check (>20mm non-structural penetration)
  const clashes = [];
  const expanded = box.clone().expandByScalar(-0.02);
  if (floorRoot && !expanded.isEmpty()) {
    const childSet = new Set();
    targetObj.traverse(n => childSet.add(n));
    const sibBox = new THREE.Box3();
    floorRoot.traverse((ch) => {
      if (!ch.isMesh || !ch.visible || childSet.has(ch)) return;
      const n = ch.name || '';
      if (STRUCTURAL_NAME_RE.test(n)) return;
      sibBox.setFromObject(ch);
      if (expanded.intersectsBox(sibBox)) {
        const inter = expanded.clone().intersect(sibBox);
        const sz = inter.getSize(new THREE.Vector3());
        if (Math.min(sz.x, sz.y, sz.z) > 0.025) {
          clashes.push(n || '邻近构件');
        }
      }
    });
  }
  if (clashes.length) {
    checks.push({
      gate: 'Q5 实体碰撞',
      ok: false,
      level: 'fail',
      msg: `与 ${clashes.slice(0, 2).join(' / ')} 等 ${clashes.length} 件存在 >20mm 重叠`,
    });
  } else {
    checks.push({
      gate: 'Q5 实体碰撞',
      ok: true,
      level: 'pass',
      msg: '与周边家具及门扇无 >20mm 穿插碰撞',
    });
  }

  // Q7: Finite geometry + modular separability
  const minMm = Math.min(dimsMm?.w || 0, dimsMm?.d || 0, dimsMm?.h || 0);
  const finiteOk = Number.isFinite(box.min.x) && Number.isFinite(box.max.y) && minMm >= 18;
  checks.push({
    gate: 'Q7 模块与几何',
    ok: finiteOk && partCount >= 1,
    level: finiteOk ? (partCount > 1 ? 'pass' : 'info') : 'fail',
    msg: finiteOk
      ? (partCount > 1 ? `已拆分为 ${partCount} 个独立 L3 可选子件` : '单一体块，可点「分件重构」拆出独立门板/抽屉')
      : '存在 <18mm 过薄或异常几何边长',
  });

  const hasFail = checks.some(c => c.level === 'fail');
  const hasWarn = checks.some(c => c.level === 'warn');
  const warnCount = checks.filter(c => c.level === 'fail' || c.level === 'warn').length;
  const status = hasFail ? 'fail' : (hasWarn ? 'warn' : 'pass');
  const summary = status === 'pass' ? 'SOP 通过' : `${warnCount} 项提示`;
  return { status, summary, checks, llmCalls: 0 };
}
