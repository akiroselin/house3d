/**
 * MIT Clean-Room Universal Red-Line Auto-Fix Engine (opt177)
 * Every SOP red line (height datum, floor embed, solid clash, anti-tip, safety glass,
 * min thickness) is resolved automatically from the rule set itself. When two rules
 * fight each other, or a fix exceeds the safe auto-correction envelope, the engine
 * stops and returns a structured conflict so the UI can ask the user / collaborator.
 * License: MIT (Zero commercial dependency; zero bare specifier imports)
 */

export const REDLINE_AUTOFIX_META = {
  engine: 'redline-autofix-mit',
  license: 'MIT',
  commercialFree: true,
};

export const CONFLICT_QUEUE_KEY = 'house4d_rule_conflicts_v1';

// Safe auto-correction envelope (beyond these, the engine asks instead of guessing)
export const AUTOFIX_LIMITS = {
  maxPushMm: 160, // max horizontal shift to clear a clash
  minHeightRatio: 0.8, // never shrink height more than 20% silently
  maxPasses: 4,
};

function storage() {
  try {
    if (typeof globalThis !== 'undefined' && globalThis.localStorage) return globalThis.localStorage;
  } catch (_) {}
  return null;
}

function boxOfRoots(THREE, roots) {
  const b = new THREE.Box3();
  for (const r of roots) {
    if (!r) continue;
    if (typeof r.updateMatrixWorld === 'function') r.updateMatrixWorld(true);
    r.traverse((n) => {
      if (n.isMesh && n.visible && !n.userData?._nlHidden) b.expandByObject(n);
    });
  }
  return b;
}

function translateRootsWorld(THREE, roots, dx, dy, dz) {
  for (const r of roots) {
    if (!r) continue;
    const wp = new THREE.Vector3();
    r.getWorldPosition(wp);
    wp.x += dx; wp.y += dy; wp.z += dz;
    if (r.parent && typeof r.parent.worldToLocal === 'function') {
      r.parent.updateMatrixWorld(true);
      r.position.copy(r.parent.worldToLocal(wp));
    } else {
      r.position.copy(wp);
    }
    if (!r.userData) r.userData = {};
    const acc = r.userData._autoFixDelta || { dx: 0, dy: 0, dz: 0 };
    r.userData._autoFixDelta = { dx: acc.dx + dx, dy: acc.dy + dy, dz: acc.dz + dz };
    r.updateMatrixWorld(true);
  }
}

function scaleRootsYWorld(THREE, roots, pivotY, sy) {
  for (const r of roots) {
    if (!r) continue;
    const wp = new THREE.Vector3();
    r.getWorldPosition(wp);
    wp.y = pivotY + (wp.y - pivotY) * sy;
    r.scale.y *= sy;
    if (r.parent && typeof r.parent.worldToLocal === 'function') {
      r.parent.updateMatrixWorld(true);
      r.position.copy(r.parent.worldToLocal(wp));
    } else {
      r.position.copy(wp);
    }
    r.updateMatrixWorld(true);
  }
}

function addAntiTipHardware(THREE, roots, box) {
  const host = roots.find((r) => r && r.isGroup) || null;
  for (const r of roots) {
    if (!r) continue;
    if (!r.userData) r.userData = {};
    r.userData._antiTipAnchored = true;
  }
  if (!host || host.userData._antiTipHwAdded) return;
  host.userData._antiTipHwAdded = true;
  const mat = new THREE.MeshStandardMaterial({ color: 0x8A8F98, metalness: 0.85, roughness: 0.3 });
  const geo = new THREE.BoxGeometry(0.06, 0.02, 0.04);
  const local = host.worldToLocal(new THREE.Vector3(box.min.x + 0.08, box.max.y - 0.03, (box.min.z + box.max.z) / 2));
  ['L', 'R'].forEach((side, i) => {
    const m = new THREE.Mesh(geo, mat);
    m.name = `AntiTip_WallAnchor_${side}`;
    m.position.copy(local);
    m.position.x += i * Math.max(0.1, (box.max.x - box.min.x) - 0.16);
    m.userData = { sopRole: 'hardware', autoFix: 'anti_tip' };
    host.add(m);
  });
}

/**
 * Run audit → fix → re-audit loop until clean, or until a conflict needs a human.
 * @param {object} THREE
 * @param {object} opts
 *   roots: Object3D[] active assembly roots (replacement group or original meshes)
 *   audit: () => { violations, checks, status, summary }
 *   floorKey, zBase (m), datumMm
 *   skipIds: Set<string> violation ids the user chose to keep (never re-fix / re-ask)
 *   onHeightChanged: (newHmm) => void
 * @returns {{ audit, fixes: string[], conflicts: object[] }}
 */
export function autoFixRedlines(THREE, opts = {}) {
  const roots = (opts.roots || []).filter(Boolean);
  const auditFn = typeof opts.audit === 'function' ? opts.audit : null;
  if (!roots.length || !auditFn) return { audit: auditFn ? auditFn() : null, fixes: [], conflicts: [] };

  const zBase = Number(opts.zBase) || 0;
  const datumMm = Number(opts.datumMm) || 2450;
  const skipIds = opts.skipIds instanceof Set ? opts.skipIds : new Set();
  const limits = { ...AUTOFIX_LIMITS, ...(opts.limits || {}) };

  const fixes = [];
  const conflicts = [];
  const attempts = new Map(); // violation family -> attempt count
  const clashHistory = new Map(); // offending name -> push axis/sign

  let audit = auditFn();
  for (let pass = 0; pass < limits.maxPasses; pass += 1) {
    const actionable = (audit?.violations || []).filter((v) => !skipIds.has(familyOf(v)) && !conflicts.some((c) => c.family === familyOf(v)));
    if (!actionable.length) break;
    let changed = false;

    for (const v of actionable) {
      const fam = familyOf(v);
      const n = (attempts.get(fam) || 0) + 1;
      attempts.set(fam, n);
      if (n > 2) {
        conflicts.push(makeConflict(v, 'unresolved', `自动纠错两次后仍未消除「${v.title}」，规则之间可能相互矛盾`));
        continue;
      }
      const box = boxOfRoots(THREE, roots);
      if (box.isEmpty()) break;

      if (v.id === 'q4_height_overrun') {
        const curH = Math.max(0.05, box.max.y - box.min.y);
        const targetTop = zBase + (datumMm - 10) / 1000;
        const sy = Math.max(0.2, (targetTop - box.min.y) / curH);
        if (sy < limits.minHeightRatio) {
          conflicts.push(makeConflict(v, 'height_large', `需要把高度压缩 ${Math.round((1 - sy) * 100)}% 才能低于 ${datumMm}mm 红线，超出自动纠错范围`, {
            needMm: Math.round((box.max.y - targetTop) * 1000),
          }));
          continue;
        }
        scaleRootsYWorld(THREE, roots, box.min.y, sy);
        const newH = Math.round((box.max.y - box.min.y) * sy * 1000);
        if (typeof opts.onHeightChanged === 'function') opts.onHeightChanged(newH);
        fixes.push(`高度贴合红线（${datumMm - 10}mm）`);
        changed = true;
      } else if (v.id === 'safety_floor_embed') {
        const dy = zBase - box.min.y;
        translateRootsWorld(THREE, roots, 0, dy, 0);
        fixes.push(`抬平防沉降 +${Math.round(dy * 1000)}mm`);
        changed = true;
      } else if (v.id === 'safety_tip_over') {
        addAntiTipHardware(THREE, roots, box);
        fixes.push('自动加装防倾倒墙体锚固件');
        changed = true;
      } else if (v.id === 'safety_tall_glass_door') {
        roots.forEach((r) => { if (!r.userData) r.userData = {}; r.userData._safetyGlassSpec = '钢化夹胶玻璃 + 防变形拉直器'; });
        fixes.push('门扇升级为钢化夹胶 + 拉直器');
        changed = true;
      } else if (String(v.id).startsWith('q5_clash_') && v.box && !v.box.isEmpty()) {
        const res = resolveClash(THREE, roots, box, v, clashHistory, limits);
        if (res.conflict) {
          conflicts.push(res.conflict);
          continue;
        }
        if (res.moved) {
          fixes.push(res.note);
          changed = true;
        }
      } else if (v.id === 'q7_min_thickness') {
        conflicts.push(makeConflict(v, 'unresolved', '外廓尺寸低于 18mm 加工红线，需要确认是否加厚'));
      }
    }

    if (!changed) break;
    audit = auditFn();
  }

  return { audit, fixes: dedupe(fixes), conflicts };
}

function resolveClash(THREE, roots, activeBox, v, clashHistory, limits) {
  const hit = v.box;
  const hs = hit.getSize(new THREE.Vector3());
  const hitCtr = hit.getCenter(new THREE.Vector3());
  const offBox = v.offendingMesh ? new THREE.Box3().setFromObject(v.offendingMesh) : hit.clone();
  const offCtr = offBox.getCenter(new THREE.Vector3());
  const actCtr = activeBox.getCenter(new THREE.Vector3());

  // Push along the thinner horizontal overlap axis, away from the offending mesh
  const axis = hs.x <= hs.z ? 'x' : 'z';
  let sign = Math.sign(actCtr[axis] - offCtr[axis]);
  if (!sign) sign = Math.sign(actCtr[axis] - hitCtr[axis]) || 1;
  const pushM = hs[axis] + 0.005;
  const pushMm = Math.round(pushM * 1000);
  const key = v.rawMeshName || v.offendingMesh?.name || v.id;

  // Opposite pushes = squeezed between two objects → genuine rule conflict
  for (const [otherKey, prev] of clashHistory.entries()) {
    if (otherKey !== key && prev.axis === axis && prev.sign === -sign) {
      return {
        conflict: makeConflict(v, 'clash_space', `两侧「${otherKey}」与「${key}」之间空间不足，无法同时避让`, { axis, needMm: pushMm }),
      };
    }
  }
  if (pushMm > limits.maxPushMm) {
    return {
      conflict: makeConflict(v, 'clash_space', `需要平移 ${pushMm}mm 才能避开「${key}」，超出 ${limits.maxPushMm}mm 自动范围`, { axis, needMm: pushMm }),
    };
  }
  clashHistory.set(key, { axis, sign });
  const d = pushM * sign;
  translateRootsWorld(THREE, roots, axis === 'x' ? d : 0, 0, axis === 'z' ? d : 0);
  return { moved: true, note: `避让「${key}」平移 ${pushMm}mm` };
}

function familyOf(v) {
  if (String(v?.id || '').startsWith('q5_clash_')) return `q5_clash:${v.rawMeshName || v.offendingMesh?.name || ''}`;
  return String(v?.id || 'unknown');
}

function makeConflict(v, type, reason, extra = {}) {
  const options = {
    height_large: [
      { id: 'shrink', label: '缩矮柜体到红线' },
      { id: 'raise_slab', label: '抬升本层楼板净高' },
      { id: 'collab', label: '交给设计师/协作方' },
    ],
    clash_space: [
      { id: 'shrink_axis', label: '自动缩小尺寸适配空间' },
      { id: 'keep', label: '保持现状' },
      { id: 'collab', label: '交给设计师/协作方' },
    ],
    unresolved: [
      { id: 'keep', label: '保持现状' },
      { id: 'collab', label: '交给设计师/协作方' },
    ],
  }[type] || [{ id: 'keep', label: '保持现状' }, { id: 'collab', label: '交给设计师/协作方' }];
  return {
    family: familyOf(v),
    violationId: v.id,
    type,
    title: v.title,
    reason,
    options,
    ...extra,
  };
}

function dedupe(list) {
  return Array.from(new Set(list));
}

/** Persist a conflict hand-off so collaborators (designer / BIM / kept ledger) can pick it up. */
export function queueConflictForCollaborator(conflict, context = {}) {
  const st = storage();
  const rec = {
    ts: Date.now(),
    status: 'pending',
    floor: context.floor || '',
    meshKey: context.meshKey || '',
    title: conflict?.title || '',
    reason: conflict?.reason || '',
    type: conflict?.type || '',
    violationId: conflict?.violationId || '',
  };
  if (!st) return rec;
  try {
    const arr = JSON.parse(st.getItem(CONFLICT_QUEUE_KEY) || '[]');
    arr.push(rec);
    st.setItem(CONFLICT_QUEUE_KEY, JSON.stringify(arr.slice(-200)));
  } catch (_) {}
  return rec;
}

export function readConflictQueue() {
  const st = storage();
  if (!st) return [];
  try { return JSON.parse(st.getItem(CONFLICT_QUEUE_KEY) || '[]'); } catch (_) { return []; }
}
