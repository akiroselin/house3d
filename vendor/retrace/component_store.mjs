import { resolveGraphifyGroup } from './graphify_groups.mjs?v=20261206_opt186';

export const LIVE_EDITS_STORAGE_KEY = 'house4d_live_edits_v1';
export const LAST_SEL_STORAGE_KEY = 'house4d_studio_last_v1';
export const STORE_SCHEMA_VERSION = 'house4d_edits_v2';
export const TATAMI_BOGU_RESTORE_FLAG = 'house4d_restore_tatami_bogu_opt170';
export const LAUNDRY_ORIGINAL_RESTORE_FLAG = 'house4d_restore_laundry_orig_opt184';
export const SAVED_VERSIONS_STORAGE_KEY = 'house4d_saved_versions_v1';
const TATAMI_WARDROBE_RE = /ChildTatami_Wardrobe|Tatami_Wardrobe|tatami[_-]?wardrobe|榻榻米.*(?:衣柜|柜|博古)/i;
const LAUNDRY_ORIGINAL_RE = /2F_Door_SW_LaundryEntry|2F_SW_Laundry|2F_SW_Utility|2F_SW_WinCab|SW_Laundry|SW_Utility|SW_WinCab|HiddenDoorSlab_.*Laundry|Laundry.*(?:Door|Cab|Cabinet|Shelf|Wardrobe|Storage)|洗衣房.*(?:门|柜)/i;

function getSafeStorage() {
  try {
    if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
      return globalThis.localStorage;
    }
  } catch (_) {}
  return null;
}

function emptyStore() {
  return {
    schema: STORE_SCHEMA_VERSION,
    groups: {},
    hidden: [],
    matcaps: {},
    doors: {},
    zaowu: {},
    planEdits: {},
  };
}

export function normalizeComponentStore(parsed) {
  const st = emptyStore();
  if (!parsed || typeof parsed !== 'object') return st;

  st.groups = parsed.groups && typeof parsed.groups === 'object' ? { ...parsed.groups } : {};
  st.hidden = Array.isArray(parsed.hidden) ? [...parsed.hidden] : [];
  st.matcaps = parsed.matcaps && typeof parsed.matcaps === 'object' ? { ...parsed.matcaps } : {};
  st.doors = parsed.doors && typeof parsed.doors === 'object' ? { ...parsed.doors } : {};
  st.zaowu = parsed.zaowu && typeof parsed.zaowu === 'object' ? { ...parsed.zaowu } : {};
  st.planEdits = parsed.planEdits && typeof parsed.planEdits === 'object' ? { ...parsed.planEdits } : {};

  // Backfill groups[groupId] from legacy doors/zaowu records if missing
  for (const [meshName, doorState] of Object.entries(st.doors)) {
    if (doorState !== 'hidden') continue;
    const g = resolveGraphifyGroup(meshName);
    const gid = g.groupId || meshName;
    if (!st.groups[gid]) {
      st.groups[gid] = {
        groupId: gid,
        anchorMesh: meshName,
        floor: g.floor || '',
        doorRetrofit: 'hidden',
        parametricRebuild: null,
        hiddenSubparts: [],
        subpartMats: {},
        updatedAt: Date.now(),
      };
    } else if (!st.groups[gid].doorRetrofit) {
      st.groups[gid].doorRetrofit = 'hidden';
    }
  }

  for (const [meshName, zv] of Object.entries(st.zaowu)) {
    if (!zv || typeof zv !== 'object') continue;
    const g = resolveGraphifyGroup(meshName);
    const gid = zv.groupId || g.groupId || meshName;
    if (st.groups[gid]) continue;
    const isHiddenDoor = zv.formArch === 'hidden_door';
    const hasMirrorRebuild = typeof zv.mirrorPanels === 'number' && zv.mirrorPanels >= 2;
    const hasOtherRebuild = !!(zv.nlCmd || (zv.formArch && !['cabinet', 'mirror_cabinet', 'hidden_door'].includes(zv.formArch)));
    st.groups[gid] = {
      groupId: gid,
      anchorMesh: meshName,
      floor: zv.floor || g.floor || '',
      doorRetrofit: isHiddenDoor ? 'hidden' : null,
      parametricRebuild: (hasMirrorRebuild || hasOtherRebuild)
        ? {
            archetype: zv.formArch || (hasMirrorRebuild ? 'mirror_cabinet' : 'cabinet'),
            mirrorPanels: zv.mirrorPanels || null,
            nlCmd: zv.nlCmd || '',
            dims: zv.dims || null,
          }
        : null,
      dims: zv.dims || null,
      scale: Array.isArray(zv.scale) ? zv.scale : null,
      mat: zv.mat || null,
      hiddenSubparts: Array.isArray(zv.hiddenSubparts) ? zv.hiddenSubparts : [],
      subpartMats: zv.subpartMats && typeof zv.subpartMats === 'object' ? zv.subpartMats : {},
      craft: zv.craft || null,
      price: zv.price ?? null,
      engine: zv.engine || null,
      sopStatus: zv.sopStatus || 'pass',
      updatedAt: zv.updatedAt || Date.now(),
    };
  }

  return st;
}

function matchesTatamiWardrobe(key, val) {
  if (key && TATAMI_WARDROBE_RE.test(String(key))) return true;
  if (val && typeof val === 'object') {
    if (val.groupId && TATAMI_WARDROBE_RE.test(String(val.groupId))) return true;
    if (val.anchorMesh && TATAMI_WARDROBE_RE.test(String(val.anchorMesh))) return true;
  }
  return false;
}

export function restoreTatamiBoguOnce() {
  const storage = getSafeStorage();
  if (!storage || storage.getItem(TATAMI_BOGU_RESTORE_FLAG) === 'done') {
    return { restored: false, removedCount: 0 };
  }
  let removedCount = 0;
  try {
    const raw = storage.getItem(LIVE_EDITS_STORAGE_KEY);
    if (raw) {
      const st = normalizeComponentStore(JSON.parse(raw));
      for (const dict of [st.groups, st.zaowu, st.doors, st.matcaps, st.planEdits]) {
        for (const k of Object.keys(dict)) {
          if (matchesTatamiWardrobe(k, dict[k])) {
            delete dict[k];
            removedCount += 1;
          }
        }
      }
      const prevHiddenLen = st.hidden.length;
      st.hidden = st.hidden.filter((item) => !TATAMI_WARDROBE_RE.test(String(item)));
      removedCount += prevHiddenLen - st.hidden.length;
      if (removedCount > 0) {
        st.schema = STORE_SCHEMA_VERSION;
        storage.setItem(LIVE_EDITS_STORAGE_KEY, JSON.stringify(st));
      }
    }
    storage.setItem(TATAMI_BOGU_RESTORE_FLAG, 'done');
  } catch (_) {}
  return { restored: removedCount > 0, removedCount };
}

function matchesLaundryOriginal(key, val) {
  if (key && LAUNDRY_ORIGINAL_RE.test(String(key))) return true;
  if (val && typeof val === 'object') {
    if (val.groupId && LAUNDRY_ORIGINAL_RE.test(String(val.groupId))) return true;
    if (val.anchorMesh && LAUNDRY_ORIGINAL_RE.test(String(val.anchorMesh))) return true;
  }
  return false;
}

export function restoreLaundryOriginalOnce() {
  const storage = getSafeStorage();
  if (!storage || storage.getItem(LAUNDRY_ORIGINAL_RESTORE_FLAG) === 'done') {
    return { restored: false, removedCount: 0 };
  }
  let removedCount = 0;
  try {
    const raw = storage.getItem(LIVE_EDITS_STORAGE_KEY);
    if (raw) {
      const st = normalizeComponentStore(JSON.parse(raw));
      for (const dict of [st.groups, st.zaowu, st.doors, st.matcaps, st.planEdits]) {
        for (const k of Object.keys(dict)) {
          if (matchesLaundryOriginal(k, dict[k])) {
            delete dict[k];
            removedCount += 1;
          }
        }
      }
      const prevHiddenLen = st.hidden.length;
      st.hidden = st.hidden.filter((item) => !LAUNDRY_ORIGINAL_RE.test(String(item)));
      removedCount += prevHiddenLen - st.hidden.length;
      if (removedCount > 0) {
        st.schema = STORE_SCHEMA_VERSION;
        storage.setItem(LIVE_EDITS_STORAGE_KEY, JSON.stringify(st));
      }
    }
    storage.setItem(LAUNDRY_ORIGINAL_RESTORE_FLAG, 'done');
  } catch (_) {}
  return { restored: removedCount > 0, removedCount };
}

export function readComponentStore() {
  restoreTatamiBoguOnce();
  restoreLaundryOriginalOnce();
  const storage = getSafeStorage();
  if (!storage) return emptyStore();
  try {
    const raw = storage.getItem(LIVE_EDITS_STORAGE_KEY);
    return raw ? normalizeComponentStore(JSON.parse(raw)) : emptyStore();
  } catch (_) {
    return emptyStore();
  }
}

export function readSavedVersions() {
  const storage = getSafeStorage();
  if (!storage) return [];
  try {
    const raw = storage.getItem(SAVED_VERSIONS_STORAGE_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr.filter((v) => v && v.id && v.store) : [];
  } catch (_) {
    return [];
  }
}

export function savePersistentVersion({ label = '已保存方案', floor = '', target = '', summary = '', store = null } = {}) {
  const storage = getSafeStorage();
  const snapshotStore = normalizeComponentStore(store || readComponentStore());
  const versions = readSavedVersions();
  const nextJson = JSON.stringify(snapshotStore);
  const last = versions[versions.length - 1];
  if (last && JSON.stringify(normalizeComponentStore(last.store)) === nextJson) {
    return last;
  }
  const maxSeq = versions.reduce((mx, v) => Math.max(mx, Number(v.seq || 0)), 0);
  const seq = maxSeq + 1;
  const entry = {
    id: `ver_${Date.now().toString(36)}_${seq}`,
    seq,
    versionTag: `v${seq}`,
    ts: Date.now(),
    floor: floor || '',
    target: target || '',
    label: String(label || '已保存方案').slice(0, 32),
    summary: String(summary || '').slice(0, 48),
    store: snapshotStore,
  };
  const nextList = [...versions, entry].slice(-40);
  if (storage) {
    try {
      storage.setItem(SAVED_VERSIONS_STORAGE_KEY, JSON.stringify(nextList));
    } catch (_) {}
  }
  return entry;
}

export function restoreSavedVersionStore(versionId) {
  const versions = readSavedVersions();
  const found = versions.find((v) => v.id === versionId);
  if (!found) return { ok: false, reason: '未找到该保存版本' };
  return {
    ok: true,
    version: found,
    targetStore: normalizeComponentStore(found.store),
    label: `${found.versionTag} · ${found.label}`,
  };
}

export function writeComponentStore(store) {
  const storage = getSafeStorage();
  const normalized = normalizeComponentStore(store);
  normalized.schema = STORE_SCHEMA_VERSION;
  if (storage) {
    try {
      storage.setItem(LIVE_EDITS_STORAGE_KEY, JSON.stringify(normalized));
    } catch (_) {}
  }
  return normalized;
}

export function upsertGroupEdit(meshName, floor = '', patch = {}) {
  if (!meshName) return null;
  const st = readComponentStore();
  const g = resolveGraphifyGroup(meshName);
  const gid = patch.groupId || g.groupId || meshName;
  const prev = st.groups[gid] || {};
  const next = {
    ...prev,
    ...patch,
    groupId: gid,
    anchorMesh: patch.anchorMesh || prev.anchorMesh || meshName,
    floor: floor || patch.floor || prev.floor || g.floor || '',
    updatedAt: Date.now(),
  };
  st.groups[gid] = next;

  // Keep legacy st.zaowu & st.doors synced for backward compatibility & apply_web_edits.py
  const rebuild = next.parametricRebuild && typeof next.parametricRebuild === 'object' ? next.parametricRebuild : null;
  const legacyEntry = {
    ...(st.zaowu[meshName] || {}),
    floor: next.floor,
    groupId: gid,
    dims: next.dims || st.zaowu[meshName]?.dims || null,
    scale: next.scale || st.zaowu[meshName]?.scale || null,
    mat: next.mat !== undefined ? next.mat : (st.zaowu[meshName]?.mat || null),
    craft: next.craft || st.zaowu[meshName]?.craft || null,
    price: next.price ?? st.zaowu[meshName]?.price ?? null,
    engine: next.engine || st.zaowu[meshName]?.engine || '造物',
    formArch: next.doorRetrofit === 'hidden'
      ? 'hidden_door'
      : (rebuild?.archetype || patch.formArch || st.zaowu[meshName]?.formArch || 'cabinet'),
    mirrorPanels: rebuild?.mirrorPanels ?? patch.mirrorPanels ?? null,
    nlCmd: rebuild?.nlCmd ?? patch.nlCmd ?? '',
    hiddenSubparts: Array.isArray(next.hiddenSubparts) ? next.hiddenSubparts : [],
    subpartMats: next.subpartMats && typeof next.subpartMats === 'object' ? next.subpartMats : {},
    modularParts: Array.isArray(patch.modularParts) ? patch.modularParts : (st.zaowu[meshName]?.modularParts || []),
    sopStatus: next.sopStatus || 'pass',
    updatedAt: next.updatedAt,
  };
  st.zaowu[meshName] = legacyEntry;

  if (next.doorRetrofit === 'hidden') {
    st.doors[meshName] = 'hidden';
  } else if (next.doorRetrofit === null) {
    delete st.doors[meshName];
  }

  writeComponentStore(st);
  return next;
}

export function clearGroupEdit(meshName, groupId = '') {
  const st = readComponentStore();
  const g = meshName ? resolveGraphifyGroup(meshName) : null;
  const gid = groupId || g?.groupId || meshName;
  if (gid && st.groups[gid]) delete st.groups[gid];
  if (meshName) {
    if (st.zaowu[meshName]) delete st.zaowu[meshName];
    if (st.doors[meshName]) delete st.doors[meshName];
    if (st.matcaps[meshName]) delete st.matcaps[meshName];
  }
  if (gid) {
    for (const k of Object.keys(st.zaowu)) {
      if (st.zaowu[k]?.groupId === gid || resolveGraphifyGroup(k).groupId === gid) {
        delete st.zaowu[k];
      }
    }
    for (const dict of [st.doors, st.matcaps]) {
      for (const k of Object.keys(dict)) {
        if (resolveGraphifyGroup(k).groupId === gid) delete dict[k];
      }
    }
    st.hidden = st.hidden.filter((k) => k !== meshName && resolveGraphifyGroup(k).groupId !== gid);
  }
  writeComponentStore(st);
  return st;
}

export function getGroupEdit(meshName) {
  if (!meshName) return null;
  const st = readComponentStore();
  const gid = resolveGraphifyGroup(meshName).groupId || meshName;
  return st.groups[gid] || st.zaowu[meshName] || null;
}

export function writeStudioCursor(floor, meshName) {
  if (!floor || !meshName) return;
  const storage = getSafeStorage();
  if (!storage) return;
  try {
    const g = resolveGraphifyGroup(meshName);
    storage.setItem(LAST_SEL_STORAGE_KEY, JSON.stringify({
      floor,
      mesh: meshName,
      groupId: g.groupId || '',
      updatedAt: Date.now(),
    }));
  } catch (_) {}
}

export function readStudioCursor() {
  const storage = getSafeStorage();
  if (!storage) return {};
  try {
    return JSON.parse(storage.getItem(LAST_SEL_STORAGE_KEY) || '{}') || {};
  } catch (_) {
    return {};
  }
}

export function replayGroupEditsOnFloor(THREE, floorRoot, floorKey, customAssetsGroup, helpers = {}) {
  if (!floorRoot) return { appliedGroups: 0 };
  const st = readComponentStore();
  const groupEntries = Object.values(st.groups || {});
  if (!groupEntries.length) return { appliedGroups: 0 };

  const meshByName = new Map();
  const meshesByGroup = new Map();
  floorRoot.traverse((ch) => {
    if (!ch.isMesh || !ch.name) return;
    meshByName.set(ch.name, ch);
    const gid = resolveGraphifyGroup(ch.name).groupId || ch.name;
    if (!meshesByGroup.has(gid)) meshesByGroup.set(gid, []);
    meshesByGroup.get(gid).push(ch);
  });

  let appliedGroups = 0;
  for (const rec of groupEntries) {
    if (!rec || typeof rec !== 'object') continue;
    if (rec.floor && floorKey && rec.floor !== floorKey) continue;

    const gid = rec.groupId || (rec.anchorMesh ? resolveGraphifyGroup(rec.anchorMesh).groupId : '');
    const anchorMesh = (rec.anchorMesh ? meshByName.get(rec.anchorMesh) : null)
      || (gid && meshesByGroup.get(gid)?.[0])
      || null;
    if (!anchorMesh) continue;

    const groupMeshes = (gid && meshesByGroup.get(gid)) ? meshesByGroup.get(gid) : [anchorMesh];
    appliedGroups += 1;

    // Case A: Door Retrofit (e.g. Glass -> Hidden Flush Door)
    if (rec.doorRetrofit === 'hidden') {
      if (typeof helpers.convertDoorMeshLive === 'function') {
        helpers.convertDoorMeshLive(anchorMesh, 'hidden', { skipRender: true, silent: true });
      }
      continue;
    }

    // Case B: Mirror Cabinet panel subdivision (e.g. 4 -> 6 mirror panels, optional horizontal expansion)
    const rebuild = rec.parametricRebuild && typeof rec.parametricRebuild === 'object' ? rec.parametricRebuild : null;
    if (rebuild && rebuild.archetype === 'mirror_cabinet' && rebuild.mirrorPanels >= 2) {
      if (typeof helpers.rebuildMirrorPanelsLive === 'function') {
        helpers.rebuildMirrorPanelsLive(anchorMesh, rebuild.mirrorPanels, {
          skipRender: true,
          silent: true,
          expandWidth: !!rebuild.expandWidth,
          fromCount: rebuild.fromCount || null,
          expandDir: rebuild.expandDir || 'center',
        });
      }
      continue;
    }

    // Case C: Full Parametric / Natural-Language Group Rebuild (e.g. bogu, open_shelf, glass_cabinet)
    if (rebuild && rebuild.nlCmd && typeof helpers.parseNaturalDesignCommand === 'function' && typeof helpers.buildRedesignedRegionGroup === 'function' && THREE) {
      const box = new THREE.Box3();
      groupMeshes.forEach((m) => {
        m.updateMatrixWorld(true);
        box.expandByObject(m);
        if (!m.userData) m.userData = {};
        if (m.userData._origVisGroupReplay === undefined) m.userData._origVisGroupReplay = m.visible;
        m.visible = false;
        m.userData._hiddenByGroupReplay = true;
      });
      if (!box.isEmpty()) {
        const ctr = box.getCenter(new THREE.Vector3());
        const sz = box.getSize(new THREE.Vector3());
        const frame6Dof = rebuild.frame6Dof
          || (typeof helpers.detect6DofFrame === 'function' ? helpers.detect6DofFrame(THREE, groupMeshes) : null);
        const fallbackDims = rebuild.dims || (frame6Dof
          ? { w: frame6Dof.wMm, d: frame6Dof.dMm, h: frame6Dof.hMm }
          : {
              w: Math.round(sz.x * 1000),
              d: Math.round(sz.z * 1000),
              h: Math.round(sz.y * 1000),
            });
        const parsedRaw = helpers.parseNaturalDesignCommand(rebuild.nlCmd, fallbackDims);
        const parsed = (rec.mat && rec.mat.hex && parsedRaw)
          ? { ...parsedRaw, colorOverride: rec.mat.hex }
          : parsedRaw;
        const rebuiltName = `GroupRebuild_${gid || anchorMesh.name}`;
        if (customAssetsGroup) {
          const prevOld = customAssetsGroup.getObjectByName(rebuiltName);
          if (prevOld) customAssetsGroup.remove(prevOld);
        }
        const rebuiltGrp = helpers.buildRedesignedRegionGroup(THREE, parsed, {
          center: ctr,
          minY: box.min.y,
          origWM: (frame6Dof ? frame6Dof.wMm : fallbackDims.w) / 1000,
          frame6Dof,
          yawRad: frame6Dof?.yawRad || 0,
        });
        if (rebuiltGrp) {
          rebuiltGrp.name = rebuiltName;
          rebuiltGrp.userData = {
            _sourceMesh: anchorMesh,
            _groupId: gid,
            _frame6Dof: rebuiltGrp.userData?._frame6Dof || frame6Dof || null,
            floor: floorKey,
            buildStageIdx: anchorMesh.userData?.buildStageIdx ?? 5,
          };
          rebuiltGrp.traverse((ch) => {
            if (!ch.isMesh) return;
            ch.userData = {
              ...(ch.userData || {}),
              _sourceMesh: anchorMesh,
              _groupId: gid,
              floor: floorKey,
              buildStageIdx: anchorMesh.userData?.buildStageIdx ?? 5,
            };
          });
          if (customAssetsGroup) customAssetsGroup.add(rebuiltGrp);
          else if (anchorMesh.parent) anchorMesh.parent.add(rebuiltGrp);
        }
      }
      continue;
    }

    // Case D: In-place Group Edits (hiddenSubparts, group mat, subpartMats, scale)
    const hiddenSet = new Set(Array.isArray(rec.hiddenSubparts) ? rec.hiddenSubparts : []);
    const subpartMats = rec.subpartMats && typeof rec.subpartMats === 'object' ? rec.subpartMats : {};
    const hasNonUnitScale = Array.isArray(rec.scale)
      && rec.scale.length === 3
      && rec.scale.some((s) => typeof s === 'number' && Math.abs(s - 1) > 0.005);

    for (const ch of groupMeshes) {
      if (hiddenSet.has(ch.name)) {
        if (!ch.userData) ch.userData = {};
        if (ch.userData._origVisSubpartHide === undefined) ch.userData._origVisSubpartHide = ch.visible;
        ch.visible = false;
        continue;
      }

      if (hasNonUnitScale) {
        if (!ch.userData) ch.userData = {};
        if (!ch.userData._origScaleZaowu) ch.userData._origScaleZaowu = [ch.scale.x, ch.scale.y, ch.scale.z];
        const b0 = ch.userData._origScaleZaowu;
        ch.scale.set(b0[0] * rec.scale[0], b0[1] * rec.scale[1], b0[2] * rec.scale[2]);
      }

      const subMat = subpartMats[ch.name];
      const partMeta = resolveGraphifyGroup(ch.name);
      const targetMatSpec = (subMat && subMat.hex)
        ? subMat
        : (rec.mat && rec.mat.hex && partMeta.matSync !== false ? rec.mat : null);

      if (targetMatSpec && targetMatSpec.hex && THREE) {
        const mats = Array.isArray(ch.material) ? ch.material : [ch.material];
        const nextMats = mats.map((m) => {
          const cm = m && typeof m.clone === 'function' ? m.clone() : new THREE.MeshStandardMaterial();
          if (cm.color) cm.color.set(targetMatSpec.hex);
          if (typeof targetMatSpec.rough === 'number') cm.roughness = targetMatSpec.rough;
          if (typeof targetMatSpec.metal === 'number') cm.metalness = targetMatSpec.metal;
          return cm;
        });
        ch.material = Array.isArray(ch.material) ? nextMats : nextMats[0];
      }
    }
  }

  return { appliedGroups };
}
