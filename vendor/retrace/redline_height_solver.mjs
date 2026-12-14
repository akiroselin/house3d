/**
 * MIT Clean-Room Automatic Redline Height Compliance & Model Self-Healing Solver
 * Detects Q4 height overruns / floor embedment per floor and auto-heals either by
 * fitting cabinet assemblies inside the ceiling redline or raising the floor slab/ceiling.
 * License: MIT (Zero commercial dependency; zero bare specifier imports)
 */

export const REDLINE_SOLVER_META = {
  engine: 'redline-auto-heal-mit',
  license: 'MIT',
  commercialFree: true,
};

export const DEFAULT_FLOOR_ZBASE = {
  '1F': 0.0,
  '2F': 3.30,
  'B1': -2.35,
  'B2': -5.90,
};

export const DEFAULT_FLOOR_DATUM_MM = {
  '1F': 2450,
  '2F': 2500,
  'B1': 2180,
  'B2': 2000,
};

const RUNTIME_FLOOR_ZBASE = { ...DEFAULT_FLOOR_ZBASE };
const RUNTIME_FLOOR_DATUM_MM = { ...DEFAULT_FLOOR_DATUM_MM };

export const CABINET_MILLWORK_RE = /(wardrobe|cabinet|cab_|bogu|bookshelf|bookcase|shelf|cupboard|closet|vanity|mirror_cab|sideboard|locker|衣柜|书柜|博古|橱柜|玄关柜|餐边柜|电视柜|镜柜|吊柜|收纳柜)/i;
export const CEILING_SLAB_RE = /(ceiling|soffit|bulkhead|slab_top|roof|吊顶|顶板|楼板)/i;

const FLOOR_ORDER = ['B2', 'B1', '1F', '2F'];

export function getFloorZBase(floor) {
  return RUNTIME_FLOOR_ZBASE[floor] ?? 0.0;
}

export function getFloorDatumMm(floor) {
  return RUNTIME_FLOOR_DATUM_MM[floor] ?? 2450;
}

export function setFloorDatumMm(floor, mm, externalDatumMap = null) {
  const clean = Math.max(1500, Math.round(Number(mm) || 2450));
  if (floor) {
    RUNTIME_FLOOR_DATUM_MM[floor] = clean;
    if (externalDatumMap && typeof externalDatumMap === 'object') {
      externalDatumMap[floor] = clean;
    }
  }
  return clean;
}

function collectBoxOfObjects(THREE, objs, updateMatrices = false) {
  const box = new THREE.Box3();
  for (const o of objs) {
    if (!o) continue;
    if (updateMatrices && typeof o.updateMatrixWorld === 'function') o.updateMatrixWorld(true);
    box.expandByObject(o);
  }
  return box;
}

export function auditFloorRedlines(THREE, floorRoot, floorKey, opts = {}) {
  const zBase = getFloorZBase(floorKey);
  const datumMm = getFloorDatumMm(floorKey);
  const groups = new Map();

  if (floorRoot && typeof floorRoot.updateMatrixWorld === 'function') {
    floorRoot.updateMatrixWorld(false);
  }
  if (Array.isArray(opts.extraRoots)) {
    opts.extraRoots.forEach((r) => {
      if (r && typeof r.updateMatrixWorld === 'function') r.updateMatrixWorld(false);
    });
  }

  const scanRoot = (root, checkFloorTag = false) => {
    if (!root || typeof root.traverse !== 'function') return;
    root.traverse((ch) => {
      if (!ch.isMesh || !ch.visible || !ch.name) return;
      if (checkFloorTag && ch.userData?.floor && ch.userData.floor !== floorKey) return;
      if (CEILING_SLAB_RE.test(ch.name)) return;
      if (!CABINET_MILLWORK_RE.test(ch.name)) return;
      const gid = (typeof opts.resolveGroupId === 'function' ? opts.resolveGroupId(ch.name) : null) || ch.name;
      if (!groups.has(gid)) groups.set(gid, []);
      groups.get(gid).push(ch);
    });
  };

  scanRoot(floorRoot, false);
  if (Array.isArray(opts.extraRoots)) {
    opts.extraRoots.forEach((r) => scanRoot(r, true));
  }

  const violations = [];
  let maxOverrunMm = 0;

  for (const [groupId, meshes] of groups.entries()) {
    const box = collectBoxOfObjects(THREE, meshes);
    if (box.isEmpty()) continue;
    const topRelMm = Math.round((box.max.y - zBase) * 1000);
    const botRelMm = Math.round((box.min.y - zBase) * 1000);
    const overrunMm = topRelMm > datumMm + 20 ? topRelMm - datumMm : 0;
    const embedMm = botRelMm < -20 ? Math.abs(botRelMm) : 0;
    if (overrunMm > 0 || embedMm > 0) {
      if (overrunMm > maxOverrunMm) maxOverrunMm = overrunMm;
      violations.push({ groupId, meshes, topRelMm, botRelMm, overrunMm, embedMm, box });
    }
  }

  return {
    floor: floorKey,
    zBase,
    datumMm,
    totalChecked: groups.size,
    violations,
    maxOverrunMm,
  };
}

export function autoHealAssemblyToRedline(THREE, meshesOrGroup, floorKey, opts = {}) {
  const objs = (Array.isArray(meshesOrGroup) ? meshesOrGroup : [meshesOrGroup]).filter(Boolean);
  if (!objs.length) return { healed: false, fixedOverrunMm: 0, fixedEmbedMm: 0, newTopRelMm: 0 };

  const zBase = getFloorZBase(floorKey);
  const datumMm = getFloorDatumMm(floorKey);
  const clearanceMm = Number.isFinite(opts.clearanceMm) ? opts.clearanceMm : 10;

  let box = collectBoxOfObjects(THREE, objs);
  if (box.isEmpty()) return { healed: false, fixedOverrunMm: 0, fixedEmbedMm: 0, newTopRelMm: 0 };

  let fixedEmbedMm = 0;
  let fixedOverrunMm = 0;

  const botRelMm = Math.round((box.min.y - zBase) * 1000);
  if (botRelMm < -10) {
    const dy = zBase - box.min.y;
    fixedEmbedMm = Math.abs(botRelMm);
    for (const m of objs) {
      if (!m.userData) m.userData = {};
      if (!m.userData._origPosRedline) m.userData._origPosRedline = { x: m.position.x, y: m.position.y, z: m.position.z };
      m.position.y += dy;
      if (typeof m.updateMatrixWorld === 'function') m.updateMatrixWorld(true);
    }
    box = collectBoxOfObjects(THREE, objs);
  }

  const topRelMm = Math.round((box.max.y - zBase) * 1000);
  if (topRelMm > datumMm) {
    fixedOverrunMm = topRelMm - datumMm;
    const pivotY = Math.max(zBase, box.min.y);
    const curH = Math.max(0.15, box.max.y - pivotY);
    const targetMaxY = zBase + (datumMm - clearanceMm) / 1000;
    const targetH = Math.max(0.2, targetMaxY - pivotY);
    const sy = Math.max(0.25, Math.min(1, targetH / curH));
    for (const m of objs) {
      if (!m.userData) m.userData = {};
      if (!m.userData._origPosRedline) m.userData._origPosRedline = { x: m.position.x, y: m.position.y, z: m.position.z };
      if (!m.userData._origScaleRedline) m.userData._origScaleRedline = { x: m.scale.x, y: m.scale.y, z: m.scale.z };
      m.scale.y *= sy;
      m.position.y = pivotY + (m.position.y - pivotY) * sy;
      if (typeof m.updateMatrixWorld === 'function') m.updateMatrixWorld(true);
    }
    box = collectBoxOfObjects(THREE, objs);
  }

  const newTopRelMm = Math.round((box.max.y - zBase) * 1000);
  return {
    healed: fixedEmbedMm > 0 || fixedOverrunMm > 0,
    fixedOverrunMm,
    fixedEmbedMm,
    newTopRelMm,
  };
}

export function autoHealFloorRedlines(THREE, floorRoot, floorKey, opts = {}) {
  const mode = opts.mode || 'fit_cabinets';
  const audit = auditFloorRedlines(THREE, floorRoot, floorKey, opts);
  if (!audit.violations.length) {
    return {
      healedCount: 0,
      raisedSlabMm: 0,
      newDatumMm: audit.datumMm,
      mode,
      summary: `${floorKey} 红线全合规 (<= ${audit.datumMm}mm)`,
    };
  }

  if (mode === 'raise_slab') {
    const deltaMm = audit.maxOverrunMm > 0 ? Math.ceil((audit.maxOverrunMm + 30) / 10) * 10 : 0;
    const deltaM = deltaMm / 1000;

    if (deltaM > 0 && floorRoot && typeof floorRoot.traverse === 'function') {
      floorRoot.traverse((ch) => {
        if (!ch.isMesh || !ch.name) return;
        if (CEILING_SLAB_RE.test(ch.name)) {
          if (!ch.userData) ch.userData = {};
          if (!ch.userData._origPosRedline) ch.userData._origPosRedline = { x: ch.position.x, y: ch.position.y, z: ch.position.z };
          ch.position.y += deltaM;
          if (typeof ch.updateMatrixWorld === 'function') ch.updateMatrixWorld(true);
        }
      });
    }

    const idx = FLOOR_ORDER.indexOf(floorKey);
    if (deltaM > 0 && idx >= 0 && opts.allFloorGroups && typeof opts.allFloorGroups === 'object') {
      for (let i = idx + 1; i < FLOOR_ORDER.length; i++) {
        const upKey = FLOOR_ORDER[i];
        const upGrp = opts.allFloorGroups[upKey];
        if (upGrp && upGrp.position) {
          upGrp.position.y += deltaM;
          if (typeof upGrp.updateMatrixWorld === 'function') upGrp.updateMatrixWorld(true);
        }
        RUNTIME_FLOOR_ZBASE[upKey] = (RUNTIME_FLOOR_ZBASE[upKey] ?? DEFAULT_FLOOR_ZBASE[upKey] ?? 0) + deltaM;
        if (opts.floorZBaseMap && typeof opts.floorZBaseMap === 'object') {
          opts.floorZBaseMap[upKey] = RUNTIME_FLOOR_ZBASE[upKey];
        }
      }
    }

    // Lift any embedded cabinets flush to floor zBase
    for (const v of audit.violations) {
      if (v.embedMm > 0) {
        const dy = v.embedMm / 1000;
        for (const m of v.meshes) {
          if (!m.userData) m.userData = {};
          if (!m.userData._origPosRedline) m.userData._origPosRedline = { x: m.position.x, y: m.position.y, z: m.position.z };
          m.position.y += dy;
          if (typeof m.updateMatrixWorld === 'function') m.updateMatrixWorld(true);
        }
      }
    }

    const newDatumMm = setFloorDatumMm(floorKey, audit.datumMm + deltaMm, opts.floorDatumMap || null);
    return {
      healedCount: audit.violations.length,
      raisedSlabMm: deltaMm,
      newDatumMm,
      mode,
      summary: `已自动抬升 ${floorKey} 楼板/吊顶 +${deltaMm}mm（新红线 ${newDatumMm}mm）`,
    };
  }

  let healedCount = 0;
  for (const v of audit.violations) {
    const res = autoHealAssemblyToRedline(THREE, v.meshes, floorKey, opts);
    if (res.healed) healedCount += 1;
  }
  return {
    healedCount,
    raisedSlabMm: 0,
    newDatumMm: audit.datumMm,
    mode: 'fit_cabinets',
    summary: `已自动调整 ${floorKey} 的 ${healedCount} 组超红线柜体至 <= ${audit.datumMm}mm`,
  };
}
