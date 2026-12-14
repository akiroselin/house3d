/**
 * MIT Clean-Room Finch3D-Inspired Graph Constraints, Live Option A/B KPIs,
 * Adaptive Template Library & Whole-House Linked Units Engine
 * License: MIT (Zero commercial dependency; zero bare specifier imports)
 */

export const FINCH_GRAPH_META = {
  engine: 'finch-graph-kpi-mit',
  license: 'MIT',
  commercialFree: true,
};

export const OPTION_STORAGE_KEY = 'house4d_finch_options_v1';
export const TEMPLATE_STORAGE_KEY = 'house4d_adaptive_templates_v1';

const CABINET_RE = /(wardrobe|cabinet|cab_|bogu|bookshelf|bookcase|shelf|cupboard|closet|vanity|mirror_cab|sideboard|locker|衣柜|书柜|博古|橱柜|玄关柜|餐边柜|电视柜|镜柜|吊柜|收纳柜)/i;
const DOOR_RE = /(door|swing|leaf|门)/i;
const IGNORE_STRUCT_RE = /(ceiling|soffit|bulkhead|slab|floor|wall|roof|stair|吊顶|楼板|外墙|承重墙|楼梯)/i;

export const DEFAULT_ADAPTIVE_TEMPLATES = [
  { id: 'tpl_song', name: '宋式禅意茶居', styleLabel: '宋式禅意', matLabel: '北美白橡原木', matHex: '#C8A97E', cmd: '整体改成宋式禅意风格', supplierTier: 'curated', builtin: true },
  { id: 'tpl_xinzs', name: '新中式博古书房', styleLabel: '新中式', matLabel: '黑胡桃实木', matHex: '#5B3E2B', cmd: '整体改成新中式风格', supplierTier: 'premium', builtin: true },
  { id: 'tpl_cream', name: '侘寂奶油极简', styleLabel: '侘寂奶油', matLabel: '肤感奶油白', matHex: '#EAE0D2', cmd: '整体改成侘寂奶油白风格', supplierTier: 'curated', builtin: true },
  { id: 'tpl_minimal', name: '现代极简高定', styleLabel: '现代极简', matLabel: '深烟熏橡木', matHex: '#3D352E', cmd: '整体改成现代极简风格', supplierTier: 'bespoke', builtin: true },
];

function getStorage() {
  try {
    if (typeof globalThis !== 'undefined' && globalThis.localStorage) return globalThis.localStorage;
  } catch (_) {}
  return null;
}

function collectGroupNodes(THREE, floorRoot, floorKey, opts = {}) {
  const groups = new Map();
  const doors = new Map();

  if (floorRoot && typeof floorRoot.updateMatrixWorld === 'function') {
    floorRoot.updateMatrixWorld(false);
  }
  if (Array.isArray(opts.extraRoots)) {
    opts.extraRoots.forEach((r) => {
      if (r && typeof r.updateMatrixWorld === 'function') r.updateMatrixWorld(false);
    });
  }

  const scan = (root, checkFloor = false) => {
    if (!root || typeof root.traverse !== 'function') return;
    root.traverse((ch) => {
      if (!ch.isMesh || !ch.visible || !ch.name) return;
      if (checkFloor && ch.userData?.floor && ch.userData.floor !== floorKey) return;
      if (IGNORE_STRUCT_RE.test(ch.name)) return;
      const inRebuiltGroup = Boolean(ch.parent?.name?.startsWith('GroupRebuild_'));
      const gid = inRebuiltGroup
        ? (ch.userData?._groupId || ch.parent.name)
        : ((typeof opts.resolveGroupId === 'function' ? opts.resolveGroupId(ch.name) : null) || ch.name);
      if (inRebuiltGroup || CABINET_RE.test(ch.name)) {
        if (!groups.has(gid)) groups.set(gid, []);
        groups.get(gid).push(ch);
      } else if (DOOR_RE.test(ch.name)) {
        if (!doors.has(gid)) doors.set(gid, []);
        doors.get(gid).push(ch);
      }
    });
  };

  scan(floorRoot, false);
  if (Array.isArray(opts.extraRoots)) opts.extraRoots.forEach((r) => scan(r, true));

  const buildNode = (id, meshes) => {
    const box = new THREE.Box3();
    meshes.forEach((m) => box.expandByObject(m));
    if (box.isEmpty()) return null;
    const sz = box.getSize(new THREE.Vector3());
    const ctr = box.getCenter(new THREE.Vector3());
    const hasNestedParent = meshes.some((m) => (
      m.parent?.name?.startsWith('GroupRebuild_')
      || (m.parent && m.parent !== floorRoot && (
        (m.parent.position && m.parent.position.lengthSq() > 1e-6)
        || Math.abs(m.parent.rotation?.y || 0) > 1e-4
      ))
    ));
    return { id, meshes, box, sz, ctr, hasNestedParent };
  };

  const cabNodes = [];
  for (const [id, meshes] of groups.entries()) {
    const n = buildNode(id, meshes);
    if (n) cabNodes.push(n);
  }
  const doorNodes = [];
  for (const [id, meshes] of doors.entries()) {
    const n = buildNode(id, meshes);
    if (n) doorNodes.push(n);
  }
  return { cabNodes, doorNodes };
}

function refreshNodeBox(THREE, node) {
  node.box = new THREE.Box3();
  node.meshes.forEach((m) => {
    if (typeof m.updateMatrixWorld === 'function') m.updateMatrixWorld(true);
    node.box.expandByObject(m);
  });
  node.sz = node.box.getSize(new THREE.Vector3());
  node.ctr = node.box.getCenter(new THREE.Vector3());
}

export function auditAndHealPlanGraph(THREE, floorRoot, floorKey, opts = {}) {
  const minClearMm = Number.isFinite(opts.minClearMm) ? opts.minClearMm : 750;
  const { cabNodes, doorNodes } = collectGroupNodes(THREE, floorRoot, floorKey, opts);

  const measureViolations = () => {
    const viols = [];
    let minAisleMm = 1200;
    let edgeCount = 0;

    for (let i = 0; i < cabNodes.length; i++) {
      for (let j = i + 1; j < cabNodes.length; j++) {
        const A = cabNodes[i];
        const B = cabNodes[j];
        // Skip vertically non-overlapping (e.g. upper wall cab vs floor plinth unless overlapping Y)
        const overlapY = Math.min(A.box.max.y, B.box.max.y) - Math.max(A.box.min.y, B.box.min.y);
        if (overlapY < 0.15) continue;

        const overlapX = Math.min(A.box.max.x, B.box.max.x) - Math.max(A.box.min.x, B.box.min.x);
        const overlapZ = Math.min(A.box.max.z, B.box.max.z) - Math.max(A.box.min.z, B.box.min.z);
        const gapX = Math.max(0, A.box.min.x - B.box.max.x, B.box.min.x - A.box.max.x);
        const gapZ = Math.max(0, A.box.min.z - B.box.max.z, B.box.min.z - A.box.max.z);

        let axis = '';
        let gapM = 0;
        if (overlapX >= 0.25 && gapZ > 0.05 && gapZ < 2.2) {
          axis = 'z';
          gapM = gapZ;
        } else if (overlapZ >= 0.25 && gapX > 0.05 && gapX < 2.2) {
          axis = 'x';
          gapM = gapX;
        }
        if (!axis) continue;

        edgeCount += 1;
        const gapMm = Math.round(gapM * 1000);
        if (gapMm < minAisleMm) minAisleMm = gapMm;
        if (gapMm < minClearMm) {
          viols.push({ kind: 'aisle', a: A, b: B, axis, gapMm });
        }
      }
    }

    for (const d of doorNodes) {
      for (const c of cabNodes) {
        const overlapY = Math.min(d.box.max.y, c.box.max.y) - Math.max(d.box.min.y, c.box.min.y);
        if (overlapY < 0.15) continue;
        const dx = Math.max(0, d.box.min.x - c.box.max.x, c.box.min.x - d.box.max.x);
        const dz = Math.max(0, d.box.min.z - c.box.max.z, c.box.min.z - d.box.max.z);
        const gapMm = Math.round(Math.hypot(dx, dz) * 1000);
        if (gapMm > 40 && gapMm < 650) {
          edgeCount += 1;
          viols.push({ kind: 'door_swing', a: d, b: c, axis: dz >= dx ? 'z' : 'x', gapMm });
        }
      }
    }

    return { viols, minAisleMm: cabNodes.length >= 2 ? minAisleMm : 1200, edgeCount };
  };

  let scan = measureViolations();
  let healedCount = 0;

  if (opts.autoHeal === true && scan.viols.length > 0) {
    for (const v of scan.viols) {
      if (v.kind !== 'aisle') continue;
      const { a, b, axis, gapMm } = v;
      const needM = (minClearMm - gapMm) / 1000 + 0.01;
      const depthA = a.sz[axis];
      const depthB = b.sz[axis];
      const victim = depthA >= depthB ? a : b;
      const other = victim === a ? b : a;
      if (victim.hasNestedParent) continue;
      if (victim.meshes.some((m) => (
        m.parent?.name?.startsWith('GroupRebuild_')
        || Math.abs(m.rotation?.y || 0) >= 0.01
        || (m.parent && m.parent !== floorRoot && (
          (m.parent.position && m.parent.position.lengthSq() > 1e-6)
          || Math.abs(m.parent.rotation?.y || 0) > 1e-4
        ))
      ))) {
        continue;
      }
      const curD = victim.sz[axis];
      const targetD = Math.max(0.28, curD - needM);
      if (targetD >= curD - 0.005) continue;

      const sy = targetD / Math.max(0.05, curD);
      const anchorEdge = victim.ctr[axis] < other.ctr[axis] ? victim.box.min[axis] : victim.box.max[axis];
      for (const m of victim.meshes) {
        if (!m.userData) m.userData = {};
        if (!m.userData._origGraphScale) m.userData._origGraphScale = { x: m.scale.x, y: m.scale.y, z: m.scale.z };
        if (!m.userData._origGraphPos) m.userData._origGraphPos = { x: m.position.x, y: m.position.y, z: m.position.z };
        let localAnchor = anchorEdge;
        if (m.parent && typeof m.parent.worldToLocal === 'function') {
          const wp = new THREE.Vector3();
          wp[axis] = anchorEdge;
          localAnchor = m.parent.worldToLocal(wp)[axis];
        }
        m.scale[axis] *= sy;
        m.position[axis] = localAnchor + (m.position[axis] - localAnchor) * sy;
      }
      refreshNodeBox(THREE, victim);
      healedCount += 1;
    }
    scan = measureViolations();
  }

  return {
    floor: floorKey,
    nodeCount: cabNodes.length + doorNodes.length,
    edgeCount: scan.edgeCount,
    minAisleMm: scan.minAisleMm,
    violations: scan.viols,
    healedCount,
    summary: healedCount > 0
      ? `🕸 图约束已自动修复 ${floorKey} ${healedCount} 处过道净宽（当前最窄 ${scan.minAisleMm}mm）`
      : (scan.viols.length > 0 ? `🕸 ${floorKey} 检测到 ${scan.viols.length} 处净宽偏窄 (${scan.minAisleMm}mm < ${minClearMm}mm)` : `🕸 ${floorKey} 图拓扑过道合规 (${scan.minAisleMm}mm)`),
  };
}

export function computeFloorOptionKpis(THREE, floorRoot, floorKey, opts = {}) {
  const { cabNodes } = collectGroupNodes(THREE, floorRoot, floorKey, opts);
  let storageM3 = 0;
  for (const n of cabNodes) {
    storageM3 += Math.max(0.01, n.sz.x * n.sz.y * n.sz.z);
  }
  storageM3 = Number(storageM3.toFixed(2));

  const mult = Number(opts.supplierMult) || 1.0;
  const estBudgetYuan = Number.isFinite(opts.estBudgetYuan)
    ? opts.estBudgetYuan
    : Math.max(3800, Math.round((storageM3 * 6800 * mult) / 100) * 100);

  const rlTotal = Math.max(1, opts.redlineAudit?.totalChecked || cabNodes.length || 1);
  const rlFails = opts.redlineAudit?.violations?.length || 0;
  const aisleFails = opts.graphAudit?.violations?.length || 0;
  const redlinePassPct = Math.max(0, Math.min(100, Math.round(((rlTotal - Math.min(rlTotal, rlFails + aisleFails)) / rlTotal) * 100)));

  const minAisleMm = opts.graphAudit?.minAisleMm ?? 1200;
  const daylightScore = Math.max(55, Math.min(98, Math.round(92 - Math.max(0, storageM3 - 12) * 1.4)));
  const carbonKg = Math.round(storageM3 * 42 * (mult > 1.3 ? 0.88 : 1.0));
  const vlxHarmony = opts.vlxScore ?? 86;

  return {
    floor: floorKey,
    storageM3,
    estBudgetYuan,
    redlinePassPct,
    minAisleMm,
    daylightScore,
    carbonKg,
    vlxHarmony,
  };
}

export function readOptionSnapshots() {
  const storage = getStorage();
  if (!storage) return { A: null, B: null };
  try {
    const parsed = JSON.parse(storage.getItem(OPTION_STORAGE_KEY) || '{}');
    return {
      A: parsed?.A || null,
      B: parsed?.B || null,
    };
  } catch (_) {
    return { A: null, B: null };
  }
}

export function saveOptionSnapshot(slotId = 'A', storeSnapshot = {}, kpis = {}, label = '') {
  const slot = slotId === 'B' ? 'B' : 'A';
  const cur = readOptionSnapshots();
  cur[slot] = {
    slot,
    label: label || `方案 ${slot}`,
    savedAt: Date.now(),
    store: storeSnapshot,
    kpis,
  };
  const storage = getStorage();
  if (storage) {
    try {
      storage.setItem(OPTION_STORAGE_KEY, JSON.stringify(cur));
    } catch (_) {}
  }
  return cur;
}

export function compareOptions(optA, optB) {
  if (!optA?.kpis || !optB?.kpis) return null;
  const a = optA.kpis;
  const b = optB.kpis;
  return {
    deltaBudget: (b.estBudgetYuan || 0) - (a.estBudgetYuan || 0),
    deltaStorage: Number(((b.storageM3 || 0) - (a.storageM3 || 0)).toFixed(2)),
    deltaCarbon: (b.carbonKg || 0) - (a.carbonKg || 0),
    deltaHarmony: (b.vlxHarmony || 0) - (a.vlxHarmony || 0),
    deltaAisle: (b.minAisleMm || 0) - (a.minAisleMm || 0),
  };
}

export function readAllTemplates() {
  const storage = getStorage();
  let custom = [];
  if (storage) {
    try {
      const arr = JSON.parse(storage.getItem(TEMPLATE_STORAGE_KEY) || '[]');
      if (Array.isArray(arr)) custom = arr;
    } catch (_) {}
  }
  return [...DEFAULT_ADAPTIVE_TEMPLATES, ...custom];
}

export function saveUserTemplate(tpl) {
  if (!tpl || !tpl.name) return readAllTemplates();
  const storage = getStorage();
  let custom = [];
  if (storage) {
    try {
      const arr = JSON.parse(storage.getItem(TEMPLATE_STORAGE_KEY) || '[]');
      if (Array.isArray(arr)) custom = arr;
    } catch (_) {}
  }
  const entry = {
    id: tpl.id || `tpl_user_${Date.now()}`,
    name: String(tpl.name).slice(0, 16),
    styleLabel: tpl.styleLabel || '自定义风格',
    matLabel: tpl.matLabel || '适配木饰面',
    matHex: tpl.matHex || '#C8A96E',
    cmd: tpl.cmd || `整体改成${tpl.styleLabel || '新中式'}风格`,
    supplierTier: tpl.supplierTier || 'curated',
    builtin: false,
  };
  custom = [entry, ...custom.filter((x) => x.name !== entry.name)].slice(0, 6);
  if (storage) {
    try {
      storage.setItem(TEMPLATE_STORAGE_KEY, JSON.stringify(custom));
    } catch (_) {}
  }
  return [...DEFAULT_ADAPTIVE_TEMPLATES, ...custom];
}

export function findLinkedGroupTargets(floorGroups, kind, classifyFn, floorFilter = null) {
  const out = [];
  if (!floorGroups || typeof classifyFn !== 'function') return out;
  for (const [fk, fg] of Object.entries(floorGroups)) {
    if (floorFilter && fk !== floorFilter) continue;
    if (!fg || typeof fg.traverse !== 'function') continue;
    fg.traverse((ch) => {
      if (!ch.isMesh || !ch.visible || !ch.name) return;
      if (IGNORE_STRUCT_RE.test(ch.name)) return;
      if (classifyFn(ch.name, '') === kind) out.push(ch);
    });
  }
  return out;
}
