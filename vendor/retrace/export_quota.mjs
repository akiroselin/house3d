/**
 * Tiered Export & Daily DXF Quota Enforcement (opt150)
 * Shared between index.html and studio.html via localStorage:
 *   - Free tier: free 3D/CAD import, CAD viewing, max 2 DXF exports/day, NO GLB/OBJ/USDZ export
 *   - Paid tier ('pro_trial' | 'pro' | 'paid'): GLB/OBJ/USDZ export unlocked + 10 DXF exports/day
 */

export const PLAN_TIER_KEY = 'house3d_plan_tier';
export const DXF_QUOTA_KEY = 'house3d_dxf_quota_v1';
export const FREE_DXF_DAILY_LIMIT = 2;
export const PAID_DXF_DAILY_LIMIT = 10;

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

export function getDxfQuotaStatus(now = new Date()) {
  const isPaid = isPaidUser();
  const limit = isPaid ? PAID_DXF_DAILY_LIMIT : FREE_DXF_DAILY_LIMIT;
  const dateKey = getLocalDateKey(now);
  let used = 0;
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(DXF_QUOTA_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.date === dateKey && Number.isFinite(Number(parsed.used))) {
          used = Math.max(0, Math.floor(Number(parsed.used)));
        }
      }
    }
  } catch {}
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
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(DXF_QUOTA_KEY, JSON.stringify({ date: status.dateKey, used: nextUsed }));
    }
  } catch {}
  return {
    allowed: true,
    isPaid: status.isPaid,
    dateKey: status.dateKey,
    used: nextUsed,
    limit: status.limit,
    remaining: Math.max(0, status.limit - nextUsed),
  };
}

export function canExport3DModel() {
  const isPaid = isPaidUser();
  return {
    allowed: isPaid,
    isPaid,
    reason: isPaid ? '' : '仅限付费专业版导出 GLB / 3D 模型（免费版支持导入 3D/CAD 及每日 2 张 DXF 导出）',
  };
}
