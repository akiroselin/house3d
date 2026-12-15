/**
 * Universal Session Operation Memory & Full Restore Journal
 * Automatically records every user operation across homepage (`index.html`/`viewer.html`)
 * and studio (`studio.html`) in `sessionStorage` until the user exits or explicitly clears.
 * Supports step-by-step Undo/Redo, jump-restore to any historical step, and full Restore-to-Entry-Baseline.
 */

export const SESSION_JOURNAL_KEY = 'house4d_session_journal_v1';
const MAX_ENTRIES = 120;

function getSessionStorageSafe() {
  try {
    if (typeof globalThis !== 'undefined' && globalThis.sessionStorage) {
      return globalThis.sessionStorage;
    }
  } catch (_) {}
  return null;
}

function deepClone(obj) {
  return obj == null ? null : JSON.parse(JSON.stringify(obj));
}

function defaultJournal(baselineStore = null) {
  return {
    startedAt: Date.now(),
    baselineStore: deepClone(baselineStore),
    entries: [],
    cursor: -1,
  };
}

let inMemoryFallback = null;

function readRawJournal() {
  const ss = getSessionStorageSafe();
  if (!ss) return inMemoryFallback ? deepClone(inMemoryFallback) : null;
  try {
    const raw = ss.getItem(SESSION_JOURNAL_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (_) {
    return null;
  }
}

function writeRawJournal(j) {
  const safe = {
    startedAt: j.startedAt || Date.now(),
    baselineStore: deepClone(j.baselineStore),
    entries: Array.isArray(j.entries) ? j.entries.slice(-MAX_ENTRIES) : [],
    cursor: typeof j.cursor === 'number' ? j.cursor : -1,
  };
  if (safe.cursor >= safe.entries.length) safe.cursor = safe.entries.length - 1;
  if (safe.cursor < -1) safe.cursor = -1;
  const ss = getSessionStorageSafe();
  if (ss) {
    try {
      ss.setItem(SESSION_JOURNAL_KEY, JSON.stringify(safe));
    } catch (_) {}
  } else {
    inMemoryFallback = deepClone(safe);
  }
  return safe;
}

export function initSessionJournal(currentStore) {
  const existing = readRawJournal();
  if (existing && existing.baselineStore) return existing;
  return writeRawJournal(defaultJournal(currentStore));
}

export function getSessionJournal() {
  return readRawJournal() || defaultJournal(null);
}

export function recordSessionOp({ page = 'home', label = '设计调整', floor = '', target = '', storeBefore = null, storeAfter = null, meta = null } = {}) {
  let j = readRawJournal();
  if (!j || !j.baselineStore) {
    j = defaultJournal(storeBefore || storeAfter);
  }
  // Preserve all previous session memories non-destructively even after restoring to #0 or an earlier step
  const activeEntries = Array.isArray(j.entries) ? [...j.entries] : [];
  const entry = {
    id: `op_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    ts: Date.now(),
    page,
    floor: floor || '',
    target: target || '',
    label: String(label || '设计修改').slice(0, 48),
    storeBefore: deepClone(storeBefore),
    storeAfter: deepClone(storeAfter),
    meta: meta ? deepClone(meta) : null,
  };
  activeEntries.push(entry);
  if (activeEntries.length > MAX_ENTRIES) {
    activeEntries.splice(0, activeEntries.length - MAX_ENTRIES);
  }
  j.entries = activeEntries;
  j.cursor = activeEntries.length - 1;
  return writeRawJournal(j);
}

export function undoSessionOp() {
  const j = getSessionJournal();
  if (!j.entries.length || j.cursor < 0) {
    return { ok: false, reason: '已是进入会话时的初始状态', journal: j };
  }
  const undoneEntry = j.entries[j.cursor];
  j.cursor -= 1;
  const targetStore = j.cursor >= 0
    ? deepClone(j.entries[j.cursor].storeAfter)
    : deepClone(j.baselineStore || undoneEntry.storeBefore);
  const saved = writeRawJournal(j);
  return {
    ok: true,
    undoneEntry,
    targetStore,
    label: undoneEntry.label,
    journal: saved,
  };
}

export function redoSessionOp() {
  const j = getSessionJournal();
  if (!j.entries.length || j.cursor >= j.entries.length - 1) {
    return { ok: false, reason: '没有可重做的步骤', journal: j };
  }
  j.cursor += 1;
  const redoneEntry = j.entries[j.cursor];
  const targetStore = deepClone(redoneEntry.storeAfter);
  const saved = writeRawJournal(j);
  return {
    ok: true,
    redoneEntry,
    targetStore,
    label: redoneEntry.label,
    journal: saved,
  };
}

export function restoreSessionToIndex(idx) {
  const j = getSessionJournal();
  const targetIdx = Math.max(-1, Math.min(j.entries.length - 1, Number(idx)));
  j.cursor = targetIdx;
  const targetStore = targetIdx === -1
    ? deepClone(j.baselineStore)
    : deepClone(j.entries[targetIdx]?.storeAfter || j.baselineStore);
  const label = targetIdx === -1 ? '进入系统时的初始状态' : (j.entries[targetIdx]?.label || `第 ${targetIdx + 1} 步`);
  const saved = writeRawJournal(j);
  return { ok: true, targetStore, label, cursor: targetIdx, journal: saved };
}

export function restoreSessionBaseline() {
  return restoreSessionToIndex(-1);
}

export function clearSessionJournal(currentStore = null) {
  const fresh = defaultJournal(currentStore);
  inMemoryFallback = null;
  const ss = getSessionStorageSafe();
  if (ss) {
    try { ss.removeItem(SESSION_JOURNAL_KEY); } catch (_) {}
  }
  return currentStore ? writeRawJournal(fresh) : fresh;
}
