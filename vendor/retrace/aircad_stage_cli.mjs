/**
 * MIT Clean-Room Stage-and-Commit & Unified CAD Scripting CLI
 * Inspired by AirCAD command-line + stage-and-commit workflow; zero commercial dependency.
 * License: MIT
 */

export const AIRCAD_CLI_META = {
  engine: 'archicad-stage-cli-mit',
  license: 'MIT',
  commercialFree: true,
};

export const CLI_MAT_PRESETS = [
  { keys: ['walnut', '胡桃木', '黑胡桃木'], name: '胡桃木', hex: '#6B4C35', rough: 0.48, metal: 0.04 },
  { keys: ['oak', '橡木', '原木', '白橡'], name: '白橡木', hex: '#B8956A', rough: 0.52, metal: 0.03 },
  { keys: ['cream', '奶油', '侘寂', '米白'], name: '奶油微水泥', hex: '#EAE0D2', rough: 0.72, metal: 0.02 },
  { keys: ['white', '极简白', '纯白', '哑白'], name: '哑光极简白', hex: '#F1EFEA', rough: 0.42, metal: 0.04 },
  { keys: ['black', '黑胡桃', '深灰', '炭黑', '乌金'], name: '深炭灰岩板', hex: '#2B2E33', rough: 0.45, metal: 0.14 },
  { keys: ['brass', '黄铜', '香槟金', '拉丝金'], name: '拉丝黄铜', hex: '#C8A96E', rough: 0.28, metal: 0.85 },
];

function clampNum(v, lo, hi) {
  return Math.max(lo, Math.min(hi, Math.round(v)));
}

export function parseSlashCommand(rawText, currentDims = { w: 1200, d: 600, h: 2400 }) {
  const txt = String(rawText || '').trim();
  if (!txt.startsWith('/')) return null;

  const dims = {
    w: Number(currentDims?.w) || 1200,
    d: Number(currentDims?.d) || 600,
    h: Number(currentDims?.h) || 2400,
  };

  const parts = txt.slice(1).trim().split(/\s+/);
  const cmd = (parts[0] || '').toLowerCase();
  const argStr = parts.slice(1).join(' ').trim();

  if (cmd === 'w' || cmd === 'd' || cmd === 'h') {
    const m = argStr.match(/^([+-])?(\d+(?:\.\d+)?)$/);
    if (!m) {
      return { kind: 'error', message: `用法: /${cmd} 1500 或 /${cmd} +300 (单位 mm)` };
    }
    const sign = m[1];
    const num = parseFloat(m[2]);
    const base = dims[cmd];
    const rawVal = sign === '+' ? base + num : (sign === '-' ? base - num : num);
    const valueMm = clampNum(rawVal, 100, 12000);
    const axisName = cmd === 'w' ? '宽W' : (cmd === 'd' ? '深D' : '高H');
    return {
      kind: 'dim',
      axis: cmd,
      valueMm,
      label: `${axisName} → ${valueMm}mm`,
    };
  }

  if (cmd === 'doors' || cmd === 'panels') {
    const n = parseInt(argStr, 10);
    if (!Number.isFinite(n)) {
      return { kind: 'error', message: '用法: /doors 6 (门板数 1~12)' };
    }
    const clamped = clampNum(n, 1, 12);
    return {
      kind: 'nl',
      cmd: `改成${clamped}扇门`,
      label: `门板数→${clamped}`,
    };
  }

  if (cmd === 'shelves') {
    const n = parseInt(argStr, 10);
    if (!Number.isFinite(n)) {
      return { kind: 'error', message: '用法: /shelves 3 (隔层数 1~10)' };
    }
    const clamped = clampNum(n, 1, 10);
    return {
      kind: 'nl',
      cmd: `改成${clamped}层横板隔层`,
      label: `隔层数→${clamped}`,
    };
  }

  if (cmd === 'mat') {
    if (!argStr) {
      return { kind: 'error', message: '用法: /mat 胡桃木 | /mat 奶油 | /mat #C8A96E' };
    }
    const hexM = argStr.match(/^#([0-9a-f]{6})$/i);
    if (hexM) {
      const hex = `#${hexM[1].toUpperCase()}`;
      return { kind: 'mat', hex, name: hex, rough: 0.5, metal: 0.08, label: `材质→${hex}` };
    }
    const low = argStr.toLowerCase();
    const hit = CLI_MAT_PRESETS.find((p) => p.keys.some((k) => low.includes(k.toLowerCase())));
    if (hit) {
      return {
        kind: 'mat',
        hex: hit.hex,
        name: hit.name,
        rough: hit.rough,
        metal: hit.metal,
        label: `材质→${hit.name}`,
      };
    }
    return { kind: 'error', message: `未识别材质「${argStr}」，可选：胡桃木/橡木/奶油/极简白/深炭灰/黄铜/#RRGGBB` };
  }

  if (cmd === 'explode') {
    const pct = argStr === '' ? 55 : clampNum(parseFloat(argStr) || 0, 0, 100);
    return { kind: 'explode', pct, label: `爆炸展开 ${pct}%` };
  }

  if (cmd === 'cad' || cmd === '3d' || cmd === 'lines') {
    return { kind: 'view', mode: cmd, label: `视图→${cmd.toUpperCase()}` };
  }

  if (cmd === 'diff' || cmd === 'commit' || cmd === 'discard' || cmd === 'reset' || cmd === 'help') {
    return { kind: cmd };
  }

  return { kind: 'error', message: `未知命令 /${cmd}，输入 /help 查看全部命令` };
}

export function buildDiffSummary(beforeSnap = {}, afterSnap = {}) {
  const bD = beforeSnap.dims || {};
  const aD = afterSnap.dims || {};
  const deltaW = (Number(aD.w) || 0) - (Number(bD.w) || 0);
  const deltaD = (Number(aD.d) || 0) - (Number(bD.d) || 0);
  const deltaH = (Number(aD.h) || 0) - (Number(bD.h) || 0);

  const bHex = String(beforeSnap.matHex || '').toUpperCase();
  const aHex = String(afterSnap.matHex || '').toUpperCase();
  const matChanged = !!(bHex && aHex && bHex !== aHex);

  const lines = [];
  if (deltaW !== 0) lines.push(`宽W ${deltaW > 0 ? `+${deltaW}` : deltaW}mm`);
  if (deltaD !== 0) lines.push(`深D ${deltaD > 0 ? `+${deltaD}` : deltaD}mm`);
  if (deltaH !== 0) lines.push(`高H ${deltaH > 0 ? `+${deltaH}` : deltaH}mm`);
  if (matChanged) lines.push(`色 ${bHex}→${aHex}`);
  if (afterSnap.formArch && beforeSnap.formArch && afterSnap.formArch !== beforeSnap.formArch) {
    lines.push(`形制 ${beforeSnap.formArch}→${afterSnap.formArch}`);
  }
  if (!lines.length && afterSnap.label) {
    lines.push(String(afterSnap.label));
  }

  return { deltaW, deltaD, deltaH, matChanged, lines };
}

export function createArchiCadApi(handlers = {}) {
  const log = [];

  async function exec(op) {
    if (!op || typeof op !== 'object') return { ok: false, reason: 'invalid op' };
    log.push({ ts: Date.now(), op });
    if (log.length > 200) log.shift();
    if (typeof handlers.onExec === 'function') {
      return await handlers.onExec(op);
    }
    return { ok: true, op };
  }

  async function runCommand(rawText) {
    const txt = String(rawText || '').trim();
    if (!txt) return { ok: false, reason: 'empty' };
    const dims = typeof handlers.getDims === 'function' ? handlers.getDims() : { w: 1200, d: 600, h: 2400 };
    const slash = parseSlashCommand(txt, dims);
    if (slash) {
      return await exec(slash);
    }
    return await exec({ kind: 'natural_language', cmd: txt });
  }

  return {
    meta: AIRCAD_CLI_META,
    exec,
    runCommand,
    getLog: () => log.map((e) => ({ ...e })),
    exportScript: () => JSON.stringify(log, null, 2),
  };
}
