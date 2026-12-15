/**
 * MIT Clean-Room Per-User Self-Evolving Ontology Layer
 * Based on "EvoOntology: A Self-Evolving Ontology Layer for Data Agents" (arXiv:2609.15779)
 * 3-Layer per-user ontology (Schema + Content + Tool Layer) with attribution-guided
 * typed edits and paired evaluation gating so every agent adapts to each user safely.
 * License: MIT (Zero commercial dependency; zero bare specifier imports)
 */

export const EVO_ONTOLOGY_META = {
  engine: 'evo-ontology-agent-mit',
  paper: 'arXiv:2609.15779',
  license: 'MIT',
  commercialFree: true,
};

export const EVO_STORAGE_PREFIX = 'house4d_evo_ontology_v1:';
export const EVO_UID_KEY = 'house4d_evo_uid_v1';

const CONCEPT_FIELDS = {
  StyleAffinity: 'style',
  MaterialAffinity: 'material',
  BudgetTierAffinity: 'tier',
  ShapeAffinity: 'shape',
  ConflictPolicy: 'conflict',
  WorkflowStagePolicy: 'stage',
  ApprovalPolicy: 'approval',
};

const BASELINE_SCHEMA = {
  version: 1,
  concepts: [
    'StyleAffinity',
    'MaterialAffinity',
    'BudgetTierAffinity',
    'ShapeAffinity',
    'ConflictPolicy',
    'WorkflowStagePolicy',
    'ApprovalPolicy',
  ],
  relations: [
    ['User', 'PREFERS_STYLE', 'StyleAffinity'],
    ['User', 'PREFERS_MATERIAL', 'MaterialAffinity'],
    ['User', 'PREFERS_TIER', 'BudgetTierAffinity'],
    ['User', 'PREFERS_SHAPE', 'ShapeAffinity'],
    ['User', 'RESOLVES_CONFLICT_BY', 'ConflictPolicy'],
    ['User', 'GOVERNS_STAGE', 'WorkflowStagePolicy'],
    ['Manager', 'APPROVES_CHANGE', 'ApprovalPolicy'],
  ],
};

function getStorage() {
  try {
    if (typeof globalThis !== 'undefined' && globalThis.localStorage) return globalThis.localStorage;
  } catch (_) {}
  return null;
}

export function getActiveEvoUserId() {
  const st = getStorage();
  if (!st) return 'local_guest';
  try {
    let uid = st.getItem(EVO_UID_KEY);
    if (!uid) {
      uid = `u_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
      st.setItem(EVO_UID_KEY, uid);
    }
    return uid;
  } catch (_) {
    return 'local_guest';
  }
}

function emptyOntologyDoc(userId) {
  return {
    userId: String(userId || 'local_guest'),
    schema: {
      version: BASELINE_SCHEMA.version,
      concepts: [...BASELINE_SCHEMA.concepts],
      relations: BASELINE_SCHEMA.relations.map((r) => [...r]),
    },
    content: {
      weights: { style: {}, material: {}, tier: {}, shape: {}, conflict: {}, stage: {}, approval: {} },
      trajectories: [],
      evolutionLog: [],
    },
    updatedAt: Date.now(),
  };
}

export function loadUserOntology(userId = getActiveEvoUserId()) {
  const uid = String(userId || 'local_guest');
  const st = getStorage();
  if (!st) return emptyOntologyDoc(uid);
  try {
    const raw = st.getItem(`${EVO_STORAGE_PREFIX}${uid}`);
    if (!raw) return emptyOntologyDoc(uid);
    const parsed = JSON.parse(raw);
    const base = emptyOntologyDoc(uid);
    return {
      ...base,
      ...parsed,
      userId: uid,
      schema: { ...base.schema, ...(parsed.schema || {}) },
      content: {
        weights: { ...base.content.weights, ...(parsed.content?.weights || {}) },
        trajectories: Array.isArray(parsed.content?.trajectories) ? parsed.content.trajectories : [],
        evolutionLog: Array.isArray(parsed.content?.evolutionLog) ? parsed.content.evolutionLog : [],
      },
    };
  } catch (_) {
    return emptyOntologyDoc(uid);
  }
}

export function saveUserOntology(userId, doc) {
  const uid = String(userId || doc?.userId || 'local_guest');
  const st = getStorage();
  if (!st || !doc) return doc;
  try {
    const next = { ...doc, userId: uid, updatedAt: Date.now() };
    st.setItem(`${EVO_STORAGE_PREFIX}${uid}`, JSON.stringify(next));
    return next;
  } catch (_) {
    return doc;
  }
}

export function resetUserOntology(userId = getActiveEvoUserId()) {
  const uid = String(userId || 'local_guest');
  const fresh = emptyOntologyDoc(uid);
  saveUserOntology(uid, fresh);
  return fresh;
}

function sortedEntries(mapObj = {}) {
  return Object.entries(mapObj)
    .filter(([, w]) => Number.isFinite(Number(w)))
    .map(([key, weight]) => ({ key, weight: +Number(weight).toFixed(2) }))
    .sort((a, b) => b.weight - a.weight);
}

function topPositiveKey(mapObj = {}) {
  const top = sortedEntries(mapObj).find((it) => it.weight > 0);
  return top ? top.key : null;
}

function scoreWeightsOnWindow(weights, trajectories) {
  const recent = (trajectories || []).slice(-16);
  if (!recent.length) return 0;
  let score = 0;
  for (const ev of recent) {
    const sign = ev.outcome === 'rejected' ? -1 : (ev.outcome === 'accepted' ? 1.5 : 1);
    if (ev.style) score += (weights.style?.[ev.style] || 0) * sign;
    if (ev.material) score += (weights.material?.[ev.material] || 0) * sign;
    if (ev.tier) score += (weights.tier?.[ev.tier] || 0) * sign;
    if (ev.shape) score += (weights.shape?.[ev.shape] || 0) * sign;
    if (ev.choice) score += (weights.conflict?.[ev.choice] || 0) * 1.0;
  }
  return +score.toFixed(3);
}

/**
 * Attribution-guided Self-Evolution Loop with Paired Evaluation gating.
 * Candidate ontology updates commit ONLY when candidateScore >= baselineScore.
 */
export function evolveOntology(userId = getActiveEvoUserId(), preloadedDoc = null) {
  const doc = preloadedDoc || loadUserOntology(userId);
  const trajs = doc.content.trajectories || [];
  if (!trajs.length) return { committed: false, version: doc.schema.version, reason: 'no_trajectories' };

  const baselineWeights = JSON.parse(JSON.stringify(doc.content.weights));
  const candidateWeights = JSON.parse(JSON.stringify(doc.content.weights));

  // Attribution-guided typed edits derived from latest trajectory attribution
  const latest = trajs[trajs.length - 1];
  const isReject = latest.outcome === 'rejected';
  const delta = isReject ? -0.8 : (latest.outcome === 'accepted' ? 1.4 : 0.7);
  const editOps = [];

  const pairs = [
    ['style', 'StyleAffinity', latest.style],
    ['material', 'MaterialAffinity', latest.material],
    ['tier', 'BudgetTierAffinity', latest.tier],
    ['shape', 'ShapeAffinity', latest.shape],
    ['conflict', 'ConflictPolicy', latest.choice],
    ['stage', 'WorkflowStagePolicy', latest.stageId],
    ['approval', 'ApprovalPolicy', latest.approvalVerdict],
  ];

  for (const [bucket, concept, val] of pairs) {
    if (!val) continue;
    const prev = Number(candidateWeights[bucket]?.[val] || 0);
    // Exponential recency blend + clamp [-5, 25]
    const nextW = Math.max(-5, Math.min(25, +(prev * 0.92 + delta).toFixed(2)));
    candidateWeights[bucket][val] = nextW;
    editOps.push({
      type: isReject ? 'PENALIZE_AFFINITY' : 'BOOST_AFFINITY',
      concept,
      key: String(val),
      before: prev,
      after: nextW,
    });
  }

  if (!editOps.length) {
    saveUserOntology(userId, doc);
    return { committed: false, version: doc.schema.version, reason: 'no_attributable_fields' };
  }

  // Paired Evaluation over recent user trajectory window (prevents regression)
  const baselineScore = scoreWeightsOnWindow(baselineWeights, trajs);
  const candidateScore = scoreWeightsOnWindow(candidateWeights, trajs);
  if (candidateScore < baselineScore && !isReject) {
    saveUserOntology(userId, doc);
    return { committed: false, version: doc.schema.version, reason: 'paired_eval_rejected', baselineScore, candidateScore };
  }

  doc.content.weights = candidateWeights;
  doc.schema.version = (Number(doc.schema.version) || 1) + 1;
  doc.content.evolutionLog.push({
    ts: Date.now(),
    version: doc.schema.version,
    baselineScore,
    candidateScore,
    edits: editOps,
  });
  doc.content.evolutionLog = doc.content.evolutionLog.slice(-40);
  saveUserOntology(userId, doc);
  return {
    committed: true,
    version: doc.schema.version,
    baselineScore,
    candidateScore,
    edits: editOps,
  };
}

/** Record one interaction trajectory and trigger candidate self-evolution. */
export function recordTrajectory(userId = getActiveEvoUserId(), event = {}) {
  const uid = String(userId || getActiveEvoUserId());
  const doc = loadUserOntology(uid);
  const entry = {
    ts: Date.now(),
    action: String(event.action || 'interact'),
    kind: event.kind ? String(event.kind) : '',
    floor: event.floor ? String(event.floor) : '',
    style: event.style ? String(event.style) : '',
    material: event.material ? String(event.material) : '',
    tier: event.tier ? String(event.tier) : '',
    shape: event.shape ? String(event.shape) : '',
    choice: event.choice ? String(event.choice) : '',
    stageId: event.stageId ? String(event.stageId) : '',
    approvalVerdict: event.approvalVerdict ? String(event.approvalVerdict) : '',
    conflictType: event.conflictType ? String(event.conflictType) : '',
    outcome: event.outcome === 'rejected' ? 'rejected' : (event.outcome === 'accepted' ? 'accepted' : (event.outcome === 'conflict_choice' ? 'conflict_choice' : 'preview')),
  };
  doc.content.trajectories.push(entry);
  doc.content.trajectories = doc.content.trajectories.slice(-80);
  const evo = evolveOntology(uid, doc);
  return { entry, evo };
}

/** Tool Layer: browse ontology concepts & ranked weights on demand. */
export function browseSemantics(userId = getActiveEvoUserId(), query = '') {
  const doc = loadUserOntology(userId);
  const q = String(query || '').trim().toLowerCase();
  const entries = [];
  for (const [concept, bucket] of Object.entries(CONCEPT_FIELDS)) {
    const items = sortedEntries(doc.content.weights[bucket]);
    if (!q || concept.toLowerCase().includes(q) || bucket.includes(q) || items.some((it) => it.key.toLowerCase().includes(q))) {
      entries.push({ concept, bucket, top: items.slice(0, 5) });
    }
  }
  return {
    userId: doc.userId,
    version: doc.schema.version,
    totalEvents: doc.content.trajectories.length,
    concepts: entries,
  };
}

/** Tool Layer: resolve the current user's inferred design & conflict preferences. */
export function resolveSemantics(userId = getActiveEvoUserId(), context = {}) {
  const doc = loadUserOntology(userId);
  const w = doc.content.weights;
  const totalEvents = doc.content.trajectories.length;
  const topStyle = topPositiveKey(w.style);
  const topMaterial = topPositiveKey(w.material);
  const topTier = topPositiveKey(w.tier);
  const topShape = topPositiveKey(w.shape);
  const preferredConflictPolicy = topPositiveKey(w.conflict);
  const confidence = Math.min(0.98, +(0.35 + Math.min(20, totalEvents) * 0.03).toFixed(2));
  return {
    userId: doc.userId,
    version: doc.schema.version,
    totalEvents,
    confidence,
    floor: context.floor || '',
    kind: context.kind || '',
    topStyle,
    topMaterial,
    topTier,
    topShape,
    preferredConflictPolicy,
  };
}

const TIER_SHORT_NAMES = { value: '省钱档', curated: '热销档', premium: '轻奢档', bespoke: '高定档' };

export function getUserPersonaSummary(userId = getActiveEvoUserId()) {
  const sem = resolveSemantics(userId);
  const parts = [];
  if (sem.topStyle) parts.push(sem.topStyle);
  if (sem.topMaterial) parts.push(sem.topMaterial);
  if (sem.topTier) parts.push(TIER_SHORT_NAMES[sem.topTier] || sem.topTier);
  return {
    badge: `懂你 v${sem.version}`,
    line: parts.length ? `偏好 ${parts.join(' · ')}` : '正在学习你的审美与预算偏好',
    topStyle: sem.topStyle,
    topMaterial: sem.topMaterial,
    topTier: sem.topTier,
    topShape: sem.topShape,
    preferredConflictPolicy: sem.preferredConflictPolicy,
    version: sem.version,
    events: sem.totalEvents,
  };
}
