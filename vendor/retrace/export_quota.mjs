/**
 * Tiered Export & Daily Quota Enforcement (opt155)
 * Shared between index.html and studio.html via localStorage:
 *   - Free tier: free 3D/CAD import, CAD viewing, max 5 DXF exports/day, NO GLB/OBJ/USDZ export
 *   - Paid tier ('pro_trial' | 'pro' | 'paid'): GLB/OBJ/USDZ export unlocked (10/day) + 10 DXF exports/day
 */

export const PLAN_TIER_KEY = 'house3d_plan_tier';
export const DXF_QUOTA_KEY = 'house3d_dxf_quota_v1';
export const MODEL3D_QUOTA_KEY = 'house3d_model3d_quota_v1';
export const FREE_DXF_DAILY_LIMIT = 5;
export const PAID_DXF_DAILY_LIMIT = 10;
export const PAID_MODEL3D_DAILY_LIMIT = 10;
export const PRO_MONTHLY_PRICE_USD = 50;

export function getLocalDateKey(now = new Date()) {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isPaidUser() {
  try {
    if (typeof localStorage === 'undefined') return false;
    const tier = String(localStorage.getItem(PLAN_TIER_KEY) || 'free').trim().toLowerCase();
    return tier === 'pro_trial' || tier === 'pro' || tier === 'paid';
  } catch {
    return false;
  }
}

function readDailyCount(storageKey, dateKey) {
  try {
    if (typeof localStorage === 'undefined') return 0;
    const raw = localStorage.getItem(storageKey);
    if (!raw) return 0;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.date === dateKey && Number.isFinite(Number(parsed.used))) {
      return Math.max(0, Math.floor(Number(parsed.used)));
    }
  } catch {}
  return 0;
}

function writeDailyCount(storageKey, dateKey, used) {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(storageKey, JSON.stringify({ date: dateKey, used }));
    }
  } catch {}
}

export function getDxfQuotaStatus(now = new Date()) {
  const isPaid = isPaidUser();
  const limit = isPaid ? PAID_DXF_DAILY_LIMIT : FREE_DXF_DAILY_LIMIT;
  const dateKey = getLocalDateKey(now);
  const used = readDailyCount(DXF_QUOTA_KEY, dateKey);
  return {
    isPaid,
    dateKey,
    used,
    limit,
    remaining: Math.max(0, limit - used),
  };
}

export function consumeDxfQuota(now = new Date()) {
  const status = getDxfQuotaStatus(now);
  if (status.used >= status.limit) {
    return { allowed: false, ...status };
  }
  const nextUsed = status.used + 1;
  writeDailyCount(DXF_QUOTA_KEY, status.dateKey, nextUsed);
  return {
    allowed: true,
    isPaid: status.isPaid,
    dateKey: status.dateKey,
    used: nextUsed,
    limit: status.limit,
    remaining: Math.max(0, status.limit - nextUsed),
  };
}

export function get3DModelQuotaStatus(now = new Date()) {
  const isPaid = isPaidUser();
  const limit = isPaid ? PAID_MODEL3D_DAILY_LIMIT : 0;
  const dateKey = getLocalDateKey(now);
  const used = isPaid ? readDailyCount(MODEL3D_QUOTA_KEY, dateKey) : 0;
  return {
    isPaid,
    dateKey,
    used,
    limit,
    remaining: Math.max(0, limit - used),
  };
}

export function consume3DModelQuota(now = new Date()) {
  const status = get3DModelQuotaStatus(now);
  if (!status.isPaid) {
    return {
      allowed: false,
      code: 'paid_required',
      reason: '仅限付费专业版 ($50/月) 导出 GLB / OBJ / USDZ（每日 10 个）；免费版支持导入 3D/CAD 及每日 5 张 DXF 导出',
      ...status,
    };
  }
  if (status.used >= status.limit) {
    return {
      allowed: false,
      code: 'daily_limit',
      reason: `今日 3D 模型（GLB/OBJ/USDZ）导出已达上限 (${status.used}/${status.limit} 个)，明日自动重置`,
      ...status,
    };
  }
  const nextUsed = status.used + 1;
  writeDailyCount(MODEL3D_QUOTA_KEY, status.dateKey, nextUsed);
  return {
    allowed: true,
    code: 'ok',
    reason: '',
    isPaid: true,
    dateKey: status.dateKey,
    used: nextUsed,
    limit: status.limit,
    remaining: Math.max(0, status.limit - nextUsed),
  };
}

export function canExport3DModel() {
  const st = get3DModelQuotaStatus();
  if (!st.isPaid) {
    return {
      allowed: false,
      isPaid: false,
      remaining: 0,
      limit: 0,
      reason: '仅限付费专业版 ($50/月) 导出 GLB / OBJ / USDZ（每日 10 个）；免费版支持导入 3D/CAD 及每日 5 张 DXF 导出',
    };
  }
  return {
    allowed: st.remaining > 0,
    isPaid: true,
    remaining: st.remaining,
    limit: st.limit,
    reason: st.remaining > 0 ? '' : `今日 3D 模型导出已达上限 (${st.used}/${st.limit} 个)`,
  };
}
