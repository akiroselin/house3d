/**
 * MIT Clean-Room Foolproof Autopilot Guard
 * Silently auto-corrects missing-zero dimension typos, enforces ergonomic bounds per kind,
 * clamps height below floor ceiling redlines, and snaps placement flush to floor datum
 * so users only focus on style, aesthetics, materials, and layout.
 * License: MIT (Zero commercial dependency; zero bare specifier imports)
 */

export const AUTOPILOT_META = {
  engine: 'autopilot-foolproof-guard-mit',
  license: 'MIT',
  commercialFree: true,
};

export const FLOOR_REDLINE_MM = {
  '1F': 2450,
  '2F': 2500,
  'B1': 2180,
  'B2': 2000,
};

export const FLOOR_ZBASE_M = {
  '1F': 0.0,
  '2F': 3.30,
  'B1': -2.35,
  'B2': -5.90,
};

function fixMissingZero(val, lo, hi, fallback) {
  let n = Number(val);
  if (!Number.isFinite(n) || n <= 0) return fallback;
  if (n < 100 && hi >= 400) {
    if (n * 100 >= lo && n * 100 <= hi) n *= 100;
    else if (n * 10 >= lo && n * 10 <= hi) n *= 10;
  }
  return Math.max(lo, Math.min(hi, Math.round(n)));
}

export function sanitizeDimensionsForKind(dimsMm = {}, kind = 'cabinet', floorKey = '1F') {
  const redline = FLOOR_REDLINE_MM[floorKey] ?? 2450;
  const maxCabH = Math.max(600, redline - 10);
  const k = String(kind || 'cabinet').toLowerCase();

  let ranges = {
    w: [300, 6000, 1200],
    d: [280, 900, 500],
    h: [400, maxCabH, Math.min(2400, maxCabH)],
  };

  if (k === 'mirror_cabinet' || k === 'ifcdoor') {
    ranges = k === 'mirror_cabinet'
      ? { w: [450, 4200, 1200], d: [120, 350, 180], h: [400, maxCabH, Math.min(900, maxCabH)] }
      : { w: [650, 2200, 900], d: [40, 280, 120], h: [1900, maxCabH, Math.min(2150, maxCabH)] };
  } else if (k === 'door') {
    ranges = { w: [650, 2200, 900], d: [40, 280, 120], h: [1900, maxCabH, Math.min(2150, maxCabH)] };
  } else if (k === 'window' || k === 'ifcwindow') {
    ranges = { w: [450, 4000, 1400], d: [60, 300, 140], h: [450, Math.max(1200, redline), 1300] };
  } else if (k === 'wall' || k === 'ifcwall') {
    ranges = { w: [300, 12000, 3000], d: [100, 450, 180], h: [1800, 3800, 2800] };
  } else if (k === 'slab' || k === 'ifcslab') {
    ranges = { w: [600, 18000, 3600], d: [600, 18000, 3200], h: [80, 400, 150] };
  } else if (k === 'furniture' || k === 'ifcfurniture' || k === 'sofa' || k === 'table' || k === 'tatami_tea') {
    ranges = { w: [300, 4500, 1400], d: [280, 2400, 800], h: [300, maxCabH, Math.min(2200, maxCabH)] };
  }

  const rawW = Number(dimsMm?.w) || ranges.w[2];
  const rawD = Number(dimsMm?.d) || ranges.d[2];
  const rawH = Number(dimsMm?.h) || ranges.h[2];

  const w = fixMissingZero(rawW, ranges.w[0], ranges.w[1], ranges.w[2]);
  const d = fixMissingZero(rawD, ranges.d[0], ranges.d[1], ranges.d[2]);
  const h = fixMissingZero(rawH, ranges.h[0], ranges.h[1], ranges.h[2]);

  const notes = [];
  if (w !== Math.round(rawW)) notes.push(`宽 ${Math.round(rawW)}→${w}mm`);
  if (d !== Math.round(rawD)) notes.push(`深 ${Math.round(rawD)}→${d}mm`);
  if (h !== Math.round(rawH)) notes.push(`高 ${Math.round(rawH)}→${h}mm`);

  return {
    dimsMm: { w, d, h },
    adjusted: notes.length > 0,
    notes,
    summary: notes.length ? `智能规整已自动校准尺寸：${notes.join(' · ')}` : '尺寸合规',
  };
}

export function autopilotNormalizePlacement(THREE, targetObjOrList, floorKey = '1F', opts = {}) {
  const objs = (Array.isArray(targetObjOrList) ? targetObjOrList : [targetObjOrList]).filter(Boolean);
  if (!objs.length) return { adjusted: false, notes: [], summary: '' };

  const zBase = FLOOR_ZBASE_M[floorKey] ?? 0.0;
  const datumMm = FLOOR_REDLINE_MM[floorKey] ?? 2450;

  const computeBox = () => {
    const b = new THREE.Box3();
    for (const o of objs) {
      if (typeof o.updateMatrixWorld === 'function') o.updateMatrixWorld(true);
      b.expandByObject(o);
    }
    return b;
  };

  let box = computeBox();
  if (box.isEmpty()) return { adjusted: false, notes: [], summary: '' };

  const notes = [];
  const botRelMm = Math.round((box.min.y - zBase) * 1000);
  if (botRelMm < -10 || (opts.snapToFloor && botRelMm > 20 && botRelMm < 400)) {
    const dy = zBase - box.min.y;
    for (const o of objs) {
      o.position.y += dy;
      if (typeof o.updateMatrixWorld === 'function') o.updateMatrixWorld(true);
    }
    notes.push(botRelMm < -10 ? `抬平防沉降(+${Math.abs(botRelMm)}mm)` : `贴地归位(-${botRelMm}mm)`);
    box = computeBox();
  }

  const topRelMm = Math.round((box.max.y - zBase) * 1000);
  if (topRelMm > datumMm) {
    const pivotY = Math.max(zBase, box.min.y);
    const curH = Math.max(0.15, box.max.y - pivotY);
    const targetMaxY = zBase + (datumMm - 10) / 1000;
    const sy = Math.max(0.25, Math.min(1, Math.max(0.2, targetMaxY - pivotY) / curH));
    for (const o of objs) {
      o.scale.y *= sy;
      o.position.y = pivotY + (o.position.y - pivotY) * sy;
      if (typeof o.updateMatrixWorld === 'function') o.updateMatrixWorld(true);
    }
    notes.push(`自动贴合${floorKey}净高(${datumMm - 10}mm)`);
  }

  return {
    adjusted: notes.length > 0,
    notes,
    summary: notes.length ? `✨ 已自动规整：${notes.join(' · ')}` : '',
  };
}
