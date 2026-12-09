/**
 * Kept Inventory Lifecycle Ledger (keptinventory/kept pattern, opt147)
 * Tracks every component across: designing -> drafted -> refined -> ordered -> installed
 * plus CADCraft (8.9k★ Rust 2D) / SolidCraft (20.7k★ Rust 3D) / Sawhorse desktop app handoff actions.
 */

export const KEPT_STAGES = [
  { id: 'designing', label: '设计中', color: '#94A3B8' },
  { id: 'drafted',   label: '已出图', color: '#38BDF8' },
  { id: 'refined',   label: '专业精修', color: '#C084FC' },
  { id: 'ordered',   label: '已下单', color: '#FACC15' },
  { id: 'installed', label: '已落地', color: '#4ADE80' },
];

const KEPT_STORAGE_KEY = 'house4d_kept_ledger_v1';

export function loadKeptLedger() {
  try {
    const raw = localStorage.getItem(KEPT_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) ? parsed : {};
  } catch {
    return {};
  }
}

export function saveKeptLedger(ledger) {
  try {
    localStorage.setItem(KEPT_STORAGE_KEY, JSON.stringify(ledger || {}));
  } catch {}
}

export function upsertKeptRecord(entry = {}) {
  const key = String(entry.meshKey || '').trim();
  if (!key) return null;
  const ledger = loadKeptLedger();
  const prev = ledger[key] || {};
  const next = {
    meshKey: key,
    floor: entry.floor || prev.floor || '1F',
    title: entry.title || prev.title || key,
    dimsMm: entry.dimsMm || prev.dimsMm || { w: 1200, d: 450, h: 2400 },
    engine: entry.engine || prev.engine || 'L3分件',
    stage: entry.stage || prev.stage || 'designing',
    handoffTool: entry.handoffTool ?? prev.handoffTool ?? null,
    exports: Array.isArray(prev.exports) ? [...prev.exports] : [],
    price: entry.price ?? prev.price ?? 0,
    updatedAt: new Date().toISOString(),
  };
  ledger[key] = next;
  saveKeptLedger(ledger);
  return next;
}

export function recordKeptExport(meshKey, format = 'DXF', handoffTool = null, extra = {}) {
  const key = String(meshKey || '').trim();
  if (!key) return null;
  const ledger = loadKeptLedger();
  const prev = ledger[key] || {};
  const exports = Array.isArray(prev.exports) ? [...prev.exports] : [];
  const fmt = String(format || 'DXF').toUpperCase();
  if (!exports.includes(fmt)) exports.push(fmt);

  let nextStage = prev.stage || 'designing';
  if (nextStage === 'designing') nextStage = 'drafted';
  if (handoffTool) nextStage = 'refined';

  const next = {
    meshKey: key,
    floor: extra.floor || prev.floor || '1F',
    title: extra.title || prev.title || key,
    dimsMm: extra.dimsMm || prev.dimsMm || { w: 1200, d: 450, h: 2400 },
    engine: extra.engine || prev.engine || 'L3分件',
    stage: nextStage,
    handoffTool: handoffTool || prev.handoffTool || null,
    exports,
    price: extra.price ?? prev.price ?? 0,
    updatedAt: new Date().toISOString(),
  };
  ledger[key] = next;
  saveKeptLedger(ledger);
  return next;
}

export function advanceKeptStage(meshKey, nextStage = null) {
  const key = String(meshKey || '').trim();
  if (!key) return null;
  const ledger = loadKeptLedger();
  const prev = ledger[key];
  if (!prev) return null;
  const order = KEPT_STAGES.map((s) => s.id);
  const idx = order.indexOf(prev.stage);
  const resolved = nextStage && order.includes(nextStage)
    ? nextStage
    : order[(idx + 1) % order.length];
  ledger[key] = { ...prev, stage: resolved, updatedAt: new Date().toISOString() };
  saveKeptLedger(ledger);
  return ledger[key];
}

export function getHandoffCommand(tool, filename) {
  const safeFile = String(filename || 'object_R12.dxf').replace(/["'`]/g, '');
  if (tool === 'solidcraft') {
    return `open -a "SolidCraft" "$HOME/Downloads/${safeFile}"`;
  }
  if (tool === 'sawhorse') {
    return `open -a "Sawhorse" "$HOME/Downloads/${safeFile}"`;
  }
  return `open -a "CADCraft Nightly" "$HOME/Downloads/${safeFile}"`;
}
