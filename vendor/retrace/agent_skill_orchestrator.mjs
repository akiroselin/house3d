/**
 * MIT Clean-Room Client-Understanding & Spatial-Planning Skill Orchestrator (opt178)
 * Automatically invokes the 4 client/planning skills (brief-client-intake,
 * concept-programme-mix, kb-sop-citation, skill-self-reflect) grounded in each
 * user's evolving EvoOntology profile without blocking or crowding the UI.
 * License: MIT (Zero commercial dependency; zero bare specifier imports)
 */

import {
  getActiveEvoUserId,
  loadUserOntology,
  resolveSemantics,
  getUserPersonaSummary,
} from './evo_ontology_agent.mjs';
import { vlxDecideJudgment } from './vlx_decide_context.mjs';

export const SKILL_ORCHESTRATOR_META = {
  engine: 'agent-skill-orchestrator-mit',
  license: 'MIT',
  commercialFree: true,
};

export const TRACE_STORAGE_PREFIX = 'house4d_agent_skill_trace_v1:';

export const AUTO_SKILL_CATALOG = [
  { id: 'brief-client-intake', cn: '理解甲方', desc: '识别甲方审美、预算档位与真实生活诉求' },
  { id: 'concept-programme-mix', cn: '规划设计', desc: '按楼层房间功能给出空间材质与造型方案' },
  { id: 'kb-sop-citation', cn: '红线规范', desc: '校核净高、防撞与无障碍动线合规状态' },
  { id: 'skill-self-reflect', cn: '偏好自检', desc: '避开用户曾撤销或否决的风格，动态调优' },
];

const STYLE_CMD_MAP = {
  '宋式禅意': '整体改成宋式禅意风格',
  '新中式': '整体改成新中式风格',
  '侘寂奶油': '整体改成侘寂奶油白风格',
  '现代极简': '整体改成现代极简风格',
  '法式轻奢': '整体改成法式轻奢风格',
  '中古胡桃': '材质改成黑胡桃深木纹配拉丝黄铜',
};

const TIER_CN = {
  value: '省钱档',
  curated: '热销档',
  premium: '轻奢档',
  bespoke: '高定档',
};

function getStorage() {
  try {
    if (typeof globalThis !== 'undefined' && globalThis.localStorage) return globalThis.localStorage;
  } catch (_) {}
  return null;
}

function appendSkillTrace(uid, traceItem) {
  const st = getStorage();
  if (!st) return 1;
  const key = `${TRACE_STORAGE_PREFIX}${uid}`;
  try {
    const arr = JSON.parse(st.getItem(key) || '[]');
    arr.push(traceItem);
    const trimmed = arr.slice(-30);
    st.setItem(key, JSON.stringify(trimmed));
    return trimmed.length;
  } catch (_) {
    return 1;
  }
}

export function readSkillTrace(userId = getActiveEvoUserId()) {
  const uid = String(userId || getActiveEvoUserId());
  const st = getStorage();
  if (!st) return [];
  try {
    return JSON.parse(st.getItem(`${TRACE_STORAGE_PREFIX}${uid}`) || '[]');
  } catch (_) {
    return [];
  }
}

function inferStyleFromCommand(cmdText = '') {
  const s = String(cmdText || '');
  if (/宋式|禅意|茶/.test(s)) return '宋式禅意';
  if (/新中式|博古/.test(s)) return '新中式';
  if (/奶油|侘寂/.test(s)) return '侘寂奶油';
  if (/极简|隐形/.test(s)) return '现代极简';
  if (/法式|轻奢/.test(s)) return '法式轻奢';
  if (/中古|胡桃|黄铜/.test(s)) return '中古胡桃';
  return '';
}

function inferTierFromCommand(cmdText = '') {
  const s = String(cmdText || '');
  if (/省钱|经济|平替|划算/.test(s)) return 'value';
  if (/高定|实木独板|顶配/.test(s)) return 'bespoke';
  if (/轻奢|进口/.test(s)) return 'premium';
  return '';
}

function pickPlanningStyle({ floor, friendlyName, kind, rejectedStyles, preferredStyle }) {
  const nameTxt = `${floor || ''} ${friendlyName || ''} ${kind || ''}`;
  let candidates;
  if (/洗衣|阳台|家政|卫|浴|镜/.test(nameTxt)) {
    candidates = ['现代极简', '侘寂奶油', '宋式禅意'];
  } else if (/榻榻米|博古|茶|书房/.test(nameTxt)) {
    candidates = ['宋式禅意', '新中式', '中古胡桃'];
  } else if (/客|餐|玄关|酒柜/.test(nameTxt)) {
    candidates = ['侘寂奶油', '新中式', '法式轻奢'];
  } else if (/B1|B2|储|地下/.test(nameTxt)) {
    candidates = ['现代极简', '中古胡桃', '侘寂奶油'];
  } else {
    candidates = ['宋式禅意', '侘寂奶油', '现代极简'];
  }

  // Filter out recently rejected styles when alternatives exist
  const viable = candidates.filter((st) => !rejectedStyles.has(st));
  const pool = viable.length ? viable : candidates;
  if (preferredStyle && pool.includes(preferredStyle)) return preferredStyle;
  return (preferredStyle && !rejectedStyles.has(preferredStyle)) ? preferredStyle : pool[0];
}

function buildPlanAdviceText(floor, friendlyName, styleName, avoidedRejected) {
  const zoneTxt = `${floor || ''} ${friendlyName || ''}`;
  let core;
  if (/洗衣|阳台|卫|镜/.test(zoneTxt)) {
    core = `${friendlyName || '柜体'}防潮易打理，推荐「${styleName}」浅感简洁门板`;
  } else if (/榻榻米|博古|茶|书房/.test(zoneTxt)) {
    core = `${friendlyName || '区域'}注重静谧禅意，推荐「${styleName}」开放与藏露搭配`;
  } else {
    core = `${floor || ''} ${friendlyName || '空间'}匹配整屋色温，推荐「${styleName}」`;
  }
  if (avoidedRejected) core += '（已避开您曾撤销风格）';
  return core;
}

/**
 * Automatically orchestrates client-understanding + spatial-planning skills.
 */
export function autoInvokeClientAndPlanningSkills(ctx = {}) {
  const uid = String(ctx.userId || getActiveEvoUserId());
  const sem = resolveSemantics(uid, { floor: ctx.floor, kind: ctx.kind });
  const doc = loadUserOntology(uid);
  const persona = getUserPersonaSummary(uid);

  const rejectedStyles = new Set();
  for (const ev of (doc.content?.trajectories || []).slice(-16)) {
    if (ev.outcome === 'rejected' && ev.style) rejectedStyles.add(ev.style);
  }
  const hasReflect = rejectedStyles.size > 0;

  const cmdStyle = inferStyleFromCommand(ctx.cmdText);
  const cmdTier = inferTierFromCommand(ctx.cmdText);
  const recommendedTier = cmdTier || sem.topTier || ctx.supplierTierId || 'curated';
  const preferredStyle = cmdStyle || sem.topStyle || '';
  const recommendedStyle = pickPlanningStyle({
    floor: ctx.floor,
    friendlyName: ctx.friendlyName,
    kind: ctx.kind,
    rejectedStyles,
    preferredStyle,
  });

  const invokedSkills = [
    { id: 'brief-client-intake', cn: '理解甲方' },
    { id: 'concept-programme-mix', cn: '规划设计' },
    { id: 'kb-sop-citation', cn: '红线规范' },
  ];
  if (hasReflect) invokedSkills.push({ id: 'skill-self-reflect', cn: '偏好自检' });

  const tierText = TIER_CN[recommendedTier] || '热销档';
  const clientBrief = cmdStyle || cmdTier
    ? `识别甲方指令偏好：${recommendedStyle} · ${tierText}`
    : (sem.topStyle || sem.topMaterial
      ? `${persona.line} · 偏好${tierText}`
      : `默认匹配整屋高颜 ${tierText}`);

  const planAdvice = buildPlanAdviceText(ctx.floor, ctx.friendlyName, recommendedStyle, hasReflect);
  const sopNote = (ctx.conflictCount || 0) > 0
    ? `有 ${ctx.conflictCount} 处规则冲突待确认`
    : '已自动贴合净高与防撞红线';
  const headline = `${recommendedStyle} · ${tierText}适合这里`;
  const recommendedCmd = STYLE_CMD_MAP[recommendedStyle] || '整体改成宋式禅意风格';

  const vlxDecision = vlxDecideJudgment({
    floor: ctx.floor,
    friendlyName: ctx.friendlyName,
    styleLabel: ctx.styleLabel,
    matLabel: ctx.matLabel,
    supplierTierId: recommendedTier,
    cmdText: ctx.cmdText,
    evoProfile: { topStyle: recommendedStyle, topTier: recommendedTier },
  });

  const traceCount = appendSkillTrace(uid, {
    ts: Date.now(),
    trigger: ctx.trigger || 'select',
    floor: ctx.floor || '',
    kind: ctx.kind || '',
    skills: invokedSkills.map((s) => s.id),
    recommendedStyle,
    recommendedTier,
    vlxVerdict: vlxDecision.verdict,
  });

  return {
    userId: uid,
    invokedSkills,
    badge: `${invokedSkills.slice(0, 2).map((s) => s.cn).join(' · ')} · VLX`,
    headline: vlxDecision.headline || headline,
    clientBrief: `${clientBrief}（${vlxDecision.pillars.norm}）`,
    planAdvice: `${planAdvice} · ${vlxDecision.pillars.func}`,
    actionLabel: '采纳',
    recommendedStyle,
    recommendedCmd,
    recommendedTier,
    vlxDecision,
    traceCount,
  };
}
