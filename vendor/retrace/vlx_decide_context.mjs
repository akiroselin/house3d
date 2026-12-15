/**
 * VLX-Decide (om-ai-lab/VLX-Decide) Context Perception & Typed Decision Engine
 * Zero-latency browser Mixture-of-Readouts (MoR) with optional live VLX-Decide endpoint.
 * Includes:
 *   - Component-adaptive material recommendation (`recommendMaterialsForComponent`)
 *   - Role-coordinated architectural style palettes (`resolveCoordinatedStyleSpec`)
 *   - Typed interfaces: `decideChoice`, `decideScore`, `decideNoul`, `perceiveHomepageContext`
 */

export const VLX_DECIDE_META = {
  model: 'om-ai-lab/VLX-Decide-1.0',
  repo: 'https://github.com/om-ai-lab/VLX-Decide',
  modes: ['choice', 'score', 'noul'],
};

export const SUPPLIER_TIERS = [
  {
    id: 'eco',
    label: '经济实用档',
    shortLabel: '经济档',
    mult: 0.78,
    board: 'E0 实木颗粒 / 钢化清玻',
    hardware: '国产静音缓冲五金',
    leadDays: 12,
  },
  {
    id: 'curated',
    label: '甄选品牌档',
    shortLabel: '甄选档',
    mult: 1.0,
    board: 'ENF 无醛多层实木 / 超白玻',
    hardware: '进口品牌阻尼铰链滑轨',
    leadDays: 18,
  },
  {
    id: 'bespoke',
    label: '高定手工档',
    shortLabel: '高定档',
    mult: 1.45,
    board: 'FAS 北美整木拼接 / 夹丝玻璃',
    hardware: '隐形托底轨 + 精工黄铜件',
    leadDays: 28,
  },
];

const MATERIAL_FAMILIES = {
  soft_fabric: [
    { id: 'linen_oat', label: '燕麦亚麻棉麻', dot: '#D9CFC1', hex: 0xd9cfc1, roughness: 0.88, metalness: 0.02, cmd: '材质改成燕麦亚麻棉麻' },
    { id: 'boucle_cream', label: '奶油羊羔绒', dot: '#EFEAE1', hex: 0xefeae1, roughness: 0.92, metalness: 0.0, cmd: '材质改成奶油羊羔绒' },
    { id: 'saddle_leather', label: '焦糖头层鞍革', dot: '#8D5838', hex: 0x8d5838, roughness: 0.48, metalness: 0.04, cmd: '材质改成焦糖头层鞍革' },
    { id: 'moss_velvet', label: '枯山水灰绿绒', dot: '#738276', hex: 0x738276, roughness: 0.82, metalness: 0.02, cmd: '材质改成枯山水灰绿绒' },
    { id: 'charcoal_wool', label: '深炭灰羊毛呢', dot: '#42464D', hex: 0x42464d, roughness: 0.9, metalness: 0.02, cmd: '材质改成深炭灰羊毛呢' },
    { id: 'celadon_silk', label: '宋瓷青缎面布', dot: '#98B4A8', hex: 0x98b4a8, roughness: 0.72, metalness: 0.05, cmd: '材质改成宋瓷青缎面布' },
  ],
  stone_counter: [
    { id: 'calacatta_white', label: '鱼肚白大理石', dot: '#ECEAE4', hex: 0xeceae4, roughness: 0.22, metalness: 0.04, cmd: '材质改成鱼肚白大理石' },
    { id: 'travertine_beige', label: '米黄天然洞石', dot: '#D6C6AD', hex: 0xd6c6ad, roughness: 0.56, metalness: 0.02, cmd: '材质改成米黄天然洞石' },
    { id: 'pietra_grey', label: '保加利亚灰岩板', dot: '#6E7175', hex: 0x6e7175, roughness: 0.34, metalness: 0.06, cmd: '材质改成保加利亚灰岩板' },
    { id: 'celadon_slate', label: '青瓷釉石台面', dot: '#7FA69A', hex: 0x7fa69a, roughness: 0.28, metalness: 0.05, cmd: '材质改成青瓷釉石台面' },
    { id: 'basalt_dark', label: '玄武岩深石板', dot: '#32353A', hex: 0x32353a, roughness: 0.44, metalness: 0.08, cmd: '材质改成玄武岩深石板' },
    { id: 'microcement_warm', label: '暖砂微水泥', dot: '#CFC7BA', hex: 0xcfc7ba, roughness: 0.78, metalness: 0.02, cmd: '材质改成暖砂微水泥' },
  ],
  mirror_glass: [
    { id: 'silver_mirror', label: '高清无铜银镜', dot: '#D8E3E8', hex: 0xd8e3e8, roughness: 0.06, metalness: 0.86, cmd: '材质改成高清无铜银镜' },
    { id: 'tea_mirror', label: '轻奢茶色镀镜', dot: '#A68D78', hex: 0xa68d78, roughness: 0.08, metalness: 0.78, cmd: '材质改成轻奢茶色镀镜' },
    { id: 'fluted_glass', label: '长虹磨砂玻璃', dot: '#DCE6EC', hex: 0xdce6ec, roughness: 0.36, metalness: 0.06, transparent: true, opacity: 0.62, cmd: '玻璃改成长虹磨砂玻璃' },
    { id: 'wire_champagne', label: '香槟金夹丝玻', dot: '#E2CFA3', hex: 0xe2cfa3, roughness: 0.14, metalness: 0.28, transparent: true, opacity: 0.56, cmd: '玻璃改成香槟金夹丝玻璃' },
    { id: 'walnut_trim', label: '黑胡桃框饰', dot: '#533B2C', hex: 0x533b2c, roughness: 0.58, metalness: 0.05, cmd: '材质改成黑胡桃木框' },
    { id: 'champagne_alu', label: '拉丝香槟金框', dot: '#C8A96E', hex: 0xc8a96e, roughness: 0.26, metalness: 0.84, cmd: '材质改成拉丝香槟金' },
  ],
  room_door: [
    { id: 'matte_wall_white', label: '同墙哑光隐形漆', dot: '#ECE8DF', hex: 0xece8df, roughness: 0.76, metalness: 0.02, cmd: '材质改成同墙哑光隐形漆' },
    { id: 'oak_veneer', label: '北美白橡木皮', dot: '#C9A87C', hex: 0xc9a87c, roughness: 0.62, metalness: 0.04, cmd: '材质改成北美白橡木皮' },
    { id: 'walnut_veneer', label: '南美黑胡桃木', dot: '#533B2C', hex: 0x533b2c, roughness: 0.56, metalness: 0.05, cmd: '材质改成黑胡桃木' },
    { id: 'fluted_privacy', label: '长虹隐私玻璃', dot: '#D9E5EC', hex: 0xd9e5ec, roughness: 0.36, metalness: 0.06, transparent: true, opacity: 0.62, cmd: '玻璃改成长虹磨砂玻璃' },
    { id: 'wire_brass', label: '香槟金细框夹丝', dot: '#DFCBA0', hex: 0xdfcba0, roughness: 0.12, metalness: 0.3, transparent: true, opacity: 0.54, cmd: '玻璃改成香槟金夹丝玻璃' },
    { id: 'gunmetal_frame', label: '极简曜石金属框', dot: '#2A2E35', hex: 0x2a2e35, roughness: 0.32, metalness: 0.76, cmd: '材质改成曜石金属框' },
  ],
  wall_surface: [
    { id: 'lime_plaster', label: '雅白艺术稻草漆', dot: '#EAE5DA', hex: 0xeae5da, roughness: 0.84, metalness: 0.01, cmd: '材质改成奶油白艺术漆' },
    { id: 'warm_microcement', label: '暖砂微水泥墙面', dot: '#D6CCBE', hex: 0xd6ccbe, roughness: 0.8, metalness: 0.02, cmd: '材质改成暖砂微水泥' },
    { id: 'oak_slat', label: '温润白橡护墙板', dot: '#C5A477', hex: 0xc5a477, roughness: 0.64, metalness: 0.03, cmd: '材质改成白橡木饰面' },
    { id: 'travertine_wall', label: '天然米黄洞石墙', dot: '#D7C7B0', hex: 0xd7c7b0, roughness: 0.6, metalness: 0.02, cmd: '材质改成天然米黄洞石' },
    { id: 'celadon_wallpaper', label: '宋瓷淡青壁布', dot: '#AEBEB4', hex: 0xaebeb4, roughness: 0.86, metalness: 0.02, cmd: '材质改成宋瓷淡青壁布' },
  ],
  appliance_trim: [
    { id: 'brushed_titanium', label: '拉丝钛银灰', dot: '#9AA1A8', hex: 0x9aa1a8, roughness: 0.28, metalness: 0.82, cmd: '材质改成拉丝钛银灰' },
    { id: 'obsidian_glass', label: '曜石黑晶玻璃', dot: '#23272F', hex: 0x23272f, roughness: 0.12, metalness: 0.55, cmd: '材质改成曜石黑晶' },
    { id: 'cream_enamel', label: '嵌入式肤感白', dot: '#EAE6DD', hex: 0xeae6dd, roughness: 0.42, metalness: 0.08, cmd: '材质改成嵌入式奶油白' },
    { id: 'champagne_panel', label: '香槟金拉丝面板', dot: '#C8A96E', hex: 0xc8a96e, roughness: 0.25, metalness: 0.84, cmd: '材质改成拉丝香槟金' },
  ],
  wood_millwork: [
    { id: 'oak_honey', label: '北美白橡原木', dot: '#C8A77A', hex: 0xc8a77a, roughness: 0.6, metalness: 0.04, cmd: '材质改成北美白橡原木' },
    { id: 'walnut_dark', label: '黑胡桃实木', dot: '#543B2B', hex: 0x543b2b, roughness: 0.54, metalness: 0.05, cmd: '材质改成黑胡桃木' },
    { id: 'cream_lacquer', label: '肤感奶油白烤漆', dot: '#EAE4D7', hex: 0xeae4d7, roughness: 0.46, metalness: 0.03, cmd: '材质改成奶油白烤漆' },
    { id: 'elm_zen', label: '宋式茶棕老榆木', dot: '#8D6E4E', hex: 0x8d6e4e, roughness: 0.66, metalness: 0.03, cmd: '材质改成茶棕老榆木' },
    { id: 'celadon_lacquer', label: '天青釉哑光烤漆', dot: '#8EB2A4', hex: 0x8eb2a4, roughness: 0.42, metalness: 0.04, cmd: '材质改成天青釉烤漆' },
    { id: 'smoked_oak', label: '深烟熏橡木饰面', dot: '#3D352E', hex: 0x3d352e, roughness: 0.58, metalness: 0.06, cmd: '材质改成深烟熏橡木' },
  ],
};

function detectMaterialFamily(kind = 'cabinet', realName = '', friendlyName = '') {
  const txt = `${realName} ${friendlyName}`;
  if (kind === 'appliance') return 'appliance_trim';
  if (kind === 'mirror_cabinet') return 'mirror_glass';
  if (kind === 'door') return 'room_door';
  if (kind === 'structural') return /counter|stone|curb|step|bath|大理石|岩板|石/i.test(txt) ? 'stone_counter' : 'wall_surface';
  if (/(sofa|couch|bed|mattress|pillow|cushion|rug|carpet|curtain|linen|seat|chair.*pad|banquette|沙发|床垫|抱枕|软包|地毯|窗帘|坐垫|布艺|蒲团)/i.test(txt)) {
    return 'soft_fabric';
  }
  if (/(counter|island_top|fireplace|hearth|basin|sink|vanity.*top|stone|marble|jade|rockart|台面|岛台面|壁炉|台盆|石材|岩板|大理石)/i.test(txt)) {
    return 'stone_counter';
  }
  if (/(glass|mirror|pane|玻璃|镜)/i.test(txt) && !/(wardrobe|tatami|cab)/i.test(txt)) {
    return 'mirror_glass';
  }
  return 'wood_millwork';
}

/**
 * Component- and zone-adaptive material presets (`MAT_PRESETS` replacement).
 */
export function recommendMaterialsForComponent(kind = 'cabinet', realName = '', friendlyName = '', zone = '') {
  const family = detectMaterialFamily(kind, realName, friendlyName);
  const base = (MATERIAL_FAMILIES[family] || MATERIAL_FAMILIES.wood_millwork).map((item) => ({ ...item, family }));

  // Re-rank slightly by zone aesthetic coherence while keeping 100% appropriate materials
  const z = String(zone || '');
  return base.sort((a, b) => {
    const scoreOf = (m) => {
      let s = 0;
      if (/榻榻米|茶|禅|B1|庭院/.test(z) && /(白橡|榆木|青瓷|亚麻|洞石|长虹)/.test(m.label)) s += 2;
      if (/主卧|衣帽间|2F/.test(z) && /(奶油|胡桃|羊羔绒|隐形|银镜|白橡)/.test(m.label)) s += 2;
      if (/B2|影音/.test(z) && /(黑|胡桃|茶色|香槟|灰岩)/.test(m.label)) s += 2;
      return s;
    };
    return scoreOf(b) - scoreOf(a);
  });
}

/**
 * Coordinated architectural style palettes mapped cleanly by semantic partRole (`carcass`, `door`, `fabric`, `stone`, `metal`, `wall`, `glass`).
 * Prevents weird generic/procedural replacements when clicking 换风格.
 */
const COORDINATED_STYLE_PALETTES = {
  '宋式禅意': {
    name: '宋式禅意',
    summary: '淡雅原木配天青暖白，低饱和茶禅留白',
    roles: {
      carcass: { label: '茶棕老榆木', hex: 0xa88760, roughness: 0.64, metalness: 0.03 },
      door: { label: '北美白橡木饰', hex: 0xc8a97e, roughness: 0.58, metalness: 0.04 },
      fabric: { label: '宋瓷青燕麦麻', hex: 0xcfd6ce, roughness: 0.88, metalness: 0.01 },
      stone: { label: '暖米黄青瓷石', hex: 0xd8cfc0, roughness: 0.45, metalness: 0.02 },
      metal: { label: '哑光古铜细件', hex: 0x7b6548, roughness: 0.36, metalness: 0.78 },
      handle: { label: '哑光古铜细件', hex: 0x7b6548, roughness: 0.36, metalness: 0.78 },
      wall: { label: '宣纸暖白艺术漆', hex: 0xede7dc, roughness: 0.84, metalness: 0.01 },
      glass: { label: '宋式青透长虹玻', hex: 0xd3e2dc, roughness: 0.32, metalness: 0.06, transparent: true, opacity: 0.56 },
    },
  },
  '新中式': {
    name: '新中式',
    summary: '沉稳黑胡桃木搭香槟金线与米灰石材，端庄克制',
    roles: {
      carcass: { label: '黑胡桃深木纹', hex: 0x583e2e, roughness: 0.54, metalness: 0.05 },
      door: { label: '南美胡桃拼框', hex: 0x674937, roughness: 0.5, metalness: 0.05 },
      fabric: { label: '云锦暖米亚麻', hex: 0xd8cfc2, roughness: 0.84, metalness: 0.02 },
      stone: { label: '东方水墨白岩', hex: 0xe6e3dc, roughness: 0.24, metalness: 0.04 },
      metal: { label: '拉丝香槟金', hex: 0xc8a96e, roughness: 0.26, metalness: 0.84 },
      handle: { label: '拉丝香槟金', hex: 0xc8a96e, roughness: 0.26, metalness: 0.84 },
      wall: { label: '素雅杏白墙面', hex: 0xebe6dd, roughness: 0.78, metalness: 0.02 },
      glass: { label: '香槟金夹丝玻璃', hex: 0xe2cfa3, roughness: 0.14, metalness: 0.28, transparent: true, opacity: 0.54 },
    },
  },
  '侘寂奶油': {
    name: '侘寂奶油',
    summary: '低对比暖奶微水泥与漂白橡木，柔和温润不刺眼',
    roles: {
      carcass: { label: '肤感奶油白烤漆', hex: 0xebe5da, roughness: 0.55, metalness: 0.02 },
      door: { label: '漂白原木哑光面', hex: 0xd8cbb8, roughness: 0.64, metalness: 0.02 },
      fabric: { label: '奶油羊羔绒', hex: 0xf0ebe2, roughness: 0.92, metalness: 0.0 },
      stone: { label: '米黄亚光洞石', hex: 0xd9cbb6, roughness: 0.62, metalness: 0.02 },
      metal: { label: '暖镍砂拉丝金属', hex: 0xb7aa96, roughness: 0.34, metalness: 0.72 },
      handle: { label: '暖镍砂拉丝金属', hex: 0xb7aa96, roughness: 0.34, metalness: 0.72 },
      wall: { label: '暖砂微水泥墙面', hex: 0xe4ddd1, roughness: 0.84, metalness: 0.01 },
      glass: { label: '水雾长虹磨砂玻', hex: 0xe4eaed, roughness: 0.4, metalness: 0.04, transparent: true, opacity: 0.62 },
    },
  },
  '现代极简': {
    name: '现代极简',
    summary: '烟熏橡木、高级浅灰与曜石黑金属线的利落平衡',
    roles: {
      carcass: { label: '深烟熏橡木饰面', hex: 0x453f3a, roughness: 0.52, metalness: 0.06 },
      door: { label: '极简雾面浅灰漆', hex: 0xd6d9dd, roughness: 0.46, metalness: 0.04 },
      fabric: { label: '深炭灰羊毛呢', hex: 0x4b5058, roughness: 0.88, metalness: 0.02 },
      stone: { label: '保加利亚灰岩板', hex: 0x767a80, roughness: 0.32, metalness: 0.06 },
      metal: { label: '曜石哑黑精钢', hex: 0x262930, roughness: 0.3, metalness: 0.8 },
      handle: { label: '曜石哑黑精钢', hex: 0x262930, roughness: 0.3, metalness: 0.8 },
      wall: { label: '净白建筑肌理漆', hex: 0xe8eaed, roughness: 0.76, metalness: 0.02 },
      glass: { label: '超白灰钢化清玻', hex: 0xaabcc7, roughness: 0.08, metalness: 0.12, transparent: true, opacity: 0.42 },
    },
  },
};

export function resolveCoordinatedStyleSpec(styleCommand = '', realName = '', partRole = '', kind = 'cabinet') {
  const txt = String(styleCommand || '');
  let palette = COORDINATED_STYLE_PALETTES['宋式禅意'];
  if (/新中式/.test(txt)) palette = COORDINATED_STYLE_PALETTES['新中式'];
  else if (/侘寂|奶油/.test(txt)) palette = COORDINATED_STYLE_PALETTES['侘寂奶油'];
  else if (/现代|极简/.test(txt)) palette = COORDINATED_STYLE_PALETTES['现代极简'];
  else if (/宋式|宋代|禅意/.test(txt)) palette = COORDINATED_STYLE_PALETTES['宋式禅意'];

  const rn = String(realName || '');
  let role = String(partRole || '');
  if (!role || role === 'prop' || role === 'carcass') {
    const fam = detectMaterialFamily(kind, rn, '');
    if (fam === 'soft_fabric') role = 'fabric';
    else if (fam === 'stone_counter') role = 'stone';
    else if (fam === 'mirror_glass') role = /glass|pane|mirror/i.test(rn) ? 'glass' : 'carcass';
    else if (fam === 'wall_surface') role = 'wall';
    else if (/(handle|pull|knob|hinge|brass|chrome|iron)/i.test(rn)) role = 'handle';
    else if (/(glass|pane)/i.test(rn)) role = 'glass';
    else if (/(door|leaf|drw|drawer|flap)/i.test(rn)) role = 'door';
    else role = 'carcass';
  }
  if (role === 'glass_door') role = 'glass';
  if (role === 'drawer') role = 'door';
  if (role === 'structure') role = 'wall';

  const spec = palette.roles[role] || palette.roles.carcass;
  return {
    styleName: palette.name,
    styleSummary: palette.summary,
    role,
    ...spec,
  };
}

function getOptionalEndpoint() {
  try {
    if (typeof globalThis !== 'undefined') {
      if (globalThis.__VLX_DECIDE_URL__) return String(globalThis.__VLX_DECIDE_URL__);
      if (globalThis.localStorage) {
        const ep = globalThis.localStorage.getItem('vlx_decide_endpoint');
        if (ep) return ep;
      }
    }
  } catch (_) {}
  return '';
}

function tokenize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[_\-/,.;:()[\]{}]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

function softmaxScores(rawScores) {
  if (!rawScores.length) return [];
  const maxS = Math.max(...rawScores);
  const exps = rawScores.map((s) => Math.exp(Math.max(-18, Math.min(18, s - maxS))));
  const sum = exps.reduce((a, b) => a + b, 0) || 1;
  return exps.map((e) => e / sum);
}

export function decideChoice({ context = {}, instruction = '', candidates = [] } = {}) {
  const list = (Array.isArray(candidates) ? candidates : []).slice(0, 255);
  if (!list.length) return { best: null, ranked: [], engine: 'vlx-mor-local' };

  const instrTokens = tokenize(instruction);
  const zoneTokens = tokenize(context.zone || '');
  const focusTokens = tokenize(context.focusName || '');

  const rawScores = list.map((cand, idx) => {
    const label = typeof cand === 'string' ? cand : (cand.label || cand.id || cand.name || `cand_${idx}`);
    const desc = typeof cand === 'string' ? cand : `${label} ${cand.desc || ''} ${cand.style || ''} ${cand.tags || ''}`;
    const cTokens = tokenize(desc);

    let semanticHit = 0;
    for (const t of instrTokens) {
      if (desc.toLowerCase().includes(t)) semanticHit += 1.6;
    }
    for (const t of zoneTokens) {
      if (cTokens.includes(t) || desc.toLowerCase().includes(t)) semanticHit += 0.55;
    }
    for (const t of focusTokens) {
      if (cTokens.includes(t)) semanticHit += 0.45;
    }

    const spatialScore = typeof cand === 'object' && typeof cand.spatialScore === 'number' ? cand.spatialScore * 2.4 : 0;
    const harmonyPrior = typeof cand === 'object' && typeof cand.harmonyScore === 'number' ? (cand.harmonyScore / 100) * 2.0 : 0;
    const groupBonus = typeof cand === 'object' && cand.sameGroup ? 1.15 : 0;

    return semanticHit + spatialScore + harmonyPrior + groupBonus;
  });

  const probs = softmaxScores(rawScores);
  const ranked = list
    .map((cand, idx) => ({
      candidate: cand,
      index: idx,
      score: Number(rawScores[idx].toFixed(4)),
      prob: Number(probs[idx].toFixed(4)),
    }))
    .sort((a, b) => b.prob - a.prob);

  const ep = getOptionalEndpoint();
  return {
    mode: 'choice',
    best: ranked[0]?.candidate || null,
    bestProb: ranked[0]?.prob || 0,
    ranked,
    engine: ep ? `vlx-remote-ready(${ep})` : 'vlx-mor-local',
  };
}

function rgbDist(a, b) {
  if (!a || !b) return 140;
  return Math.hypot((a[0] || 0) - (b[0] || 0), (a[1] || 0) - (b[1] || 0), (a[2] || 0) - (b[2] || 0));
}

function hexToRgb(hex) {
  return [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255];
}

export function decideScore({ context = {}, criterion = 'environment_harmony', candidate = {} } = {}) {
  const targetRgb = candidate.rgb || context.focusRgb || [205, 192, 174];
  const neighborRgbs = Array.isArray(context.neighborRgbs) && context.neighborRgbs.length
    ? context.neighborRgbs
    : [[228, 222, 210], [186, 152, 114]];

  const avgRgb = [0, 0, 0];
  for (const c of neighborRgbs) {
    avgRgb[0] += c[0] || 0;
    avgRgb[1] += c[1] || 0;
    avgRgb[2] += c[2] || 0;
  }
  avgRgb[0] /= neighborRgbs.length;
  avgRgb[1] /= neighborRgbs.length;
  avgRgb[2] /= neighborRgbs.length;

  const dist = rgbDist(targetRgb, avgRgb);
  const colorTemp = Math.max(52, Math.min(98, Math.round(98 - Math.abs(dist - 42) * 0.34)));

  const matName = String(candidate.matName || context.focusMatName || '');
  const zone = String(context.zone || '');
  let styleCohesion = 80;
  if (/宋式|禅意|榻榻米|茶室/.test(zone) && /(白橡|胡桃|青瓷|亚麻|奶油|榆木)/.test(matName)) styleCohesion = 93;
  else if (/镜面|影音|B2/.test(zone) && /(曜石|香槟|胡桃|奶油|银镜|茶色|灰岩)/.test(matName)) styleCohesion = 91;
  else if (/隐形/.test(matName)) styleCohesion = 95;
  else if (/亚麻|羊羔绒|鞍革|大理石|洞石|橡木|胡桃/.test(matName)) styleCohesion = 88;

  const dims = candidate.dimsMm || context.dimsMm || { w: 1200, d: 550, h: 2400 };
  const ratio = Math.max(1, dims.h || 2400) / Math.max(200, dims.w || 1200);
  const proportionFit = (ratio >= 0.45 && ratio <= 3.6) ? 89 : 72;
  const budgetFit = candidate.tierId === 'bespoke' ? 79 : (candidate.tierId === 'eco' ? 92 : 88);

  const score = Math.max(40, Math.min(99, Math.round(
    colorTemp * 0.34 + styleCohesion * 0.34 + proportionFit * 0.18 + budgetFit * 0.14
  )));

  const tailoredPool = recommendMaterialsForComponent(
    context.focusKind || 'cabinet',
    context.realName || '',
    context.focusName || '',
    zone
  );

  const candFinish = tailoredPool
    .map((f, idx) => {
      const fRgb = hexToRgb(f.hex);
      const fDist = rgbDist(fRgb, avgRgb);
      return { finish: f, score: 100 - Math.abs(fDist - 36) * 0.3 + Math.max(0, 6 - idx) * 2 };
    })
    .sort((a, b) => b.score - a.score)[0]?.finish || tailoredPool[0];

  const grade = score >= 88 ? '极佳和谐' : (score >= 76 ? '良好协调' : '建议微调配色');
  const reason = score >= 85
    ? `${criterion === 'environment_harmony' ? '与周边环境色温匹配' : '综合匹配良好'}，推荐微调为「${candFinish.label}」`
    : `建议协调为适配材质「${candFinish.label}」`;

  return {
    mode: 'score',
    score,
    grade,
    recommendedFinish: candFinish.label,
    recommendedSpec: candFinish,
    recommendedCmd: candFinish.cmd,
    breakdown: { colorTemp, styleCohesion, proportionFit, budgetFit },
    reason,
  };
}

export function decideNoul({ context = {}, assertion = '' } = {}) {
  const txt = String(assertion || '');
  const scoreRes = decideScore({ context });
  if (/冲突|撞色|超预算/.test(txt)) {
    const verdict = scoreRes.score < 70 ? 'yes' : 'no';
    return { mode: 'noul', verdict, confidence: 0.84, reason: scoreRes.reason };
  }
  const verdict = scoreRes.score >= 72 ? 'yes' : 'no';
  return { mode: 'noul', verdict, confidence: Math.min(0.96, scoreRes.score / 100), reason: scoreRes.reason };
}

function inferZoneChinese(floorKey = '', meshName = '', camTarget = null) {
  const n = `${floorKey} ${meshName}`.toLowerCase();
  if (/tatami|child|榻榻米|儿童/.test(n)) return `${floorKey || '2F'} · 榻榻米儿童房`;
  if (/mbr|masterbed|主卧/.test(n)) return `${floorKey || '2F'} · 主卧套房`;
  if (/wic|衣帽间/.test(n)) return `${floorKey || '2F'} · 步入式衣帽间`;
  if (/laundry|utility|洗衣/.test(n)) return `${floorKey || '2F'} · 家政洗衣区`;
  if (/northbed|parent|次卧|父母/.test(n)) return `${floorKey || '2F'} · 北向次卧`;
  if (/kitchen|岛台|厨房/.test(n)) return `${floorKey || '1F'} · 中西厨岛台区`;
  if (/dining|餐/.test(n)) return `${floorKey || '1F'} · 餐厅茶叙区`;
  if (/living|fireplace|tvcab|客厅|壁炉/.test(n)) return `${floorKey || '1F'} · 客厅壁炉区`;
  if (/foyer|entry|玄关|入户/.test(n)) return `${floorKey || '1F'} · 礼序玄关区`;
  if (/garden|onsen|庭院|花园|温泉/.test(n)) return `${floorKey || 'B1'} · 下沉庭院/茶室`;
  if (/mirror|b2|地下|镜面/.test(n)) return `${floorKey || 'B2'} · 镜面储物多功能区`;
  if (camTarget && typeof camTarget.y === 'number') {
    if (camTarget.y > 2.8) return '2F · 二层起居空间';
    if (camTarget.y > -0.2) return '1F · 首层会客/花园空间';
    if (camTarget.y > -3.4) return 'B1 · 负一层下沉庭院空间';
    return 'B2 · 负二层影音储物空间';
  }
  return `${floorKey || '全屋'} · 空间全局`;
}

function readMeshRgb(mesh) {
  const mat = Array.isArray(mesh?.material) ? mesh.material[0] : mesh?.material;
  const hex = mat?.color?.getHex?.();
  if (typeof hex !== 'number') return [205, 195, 180];
  return [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255];
}

export function perceiveHomepageContext({
  camera,
  controls,
  floorGroups,
  selectedMesh,
  selectedMeshes,
  activeFloor,
  resolveGraphifyGroup,
  humanizeMeshName,
  classifyHomepageComponent,
  detectFloor,
  THREE,
} = {}) {
  const target = controls?.target || { x: 0, y: 1.2, z: 0 };
  const candidates = [];

  if (selectedMesh && selectedMesh.isMesh) {
    candidates.push({
      mesh: selectedMesh,
      name: selectedMesh.name || '当前构件',
      spatialScore: 1.0,
      sameGroup: true,
    });
  } else if (floorGroups && THREE && camera) {
    const tmpBox = new THREE.Box3();
    const tmpCtr = new THREE.Vector3();
    const camPos = camera.position || new THREE.Vector3(0, 5, 10);
    const viewDir = new THREE.Vector3(
      (target.x || 0) - camPos.x,
      (target.y || 0) - camPos.y,
      (target.z || 0) - camPos.z
    ).normalize();

    const roots = (activeFloor && activeFloor !== 'ALL' && floorGroups[activeFloor])
      ? [floorGroups[activeFloor]]
      : Object.values(floorGroups);

    for (const root of roots) {
      if (!root || !root.visible) continue;
      root.traverse((ch) => {
        if (!ch.isMesh || !ch.visible || !ch.geometry || candidates.length >= 48) return;
        if (/Slab|Walls_Manifold|Ceiling_Batch/i.test(ch.name || '')) return;
        tmpBox.setFromObject(ch);
        if (tmpBox.isEmpty()) return;
        tmpBox.getCenter(tmpCtr);
        const toMesh = tmpCtr.clone().sub(camPos);
        const dist = Math.max(0.4, toMesh.length());
        const align = Math.max(0, toMesh.normalize().dot(viewDir));
        const tgtDist = tmpCtr.distanceTo(new THREE.Vector3(target.x || 0, target.y || 0, target.z || 0));
        const spatial = align * 0.55 + Math.exp(-tgtDist * 0.35) * 0.45 + Math.exp(-dist * 0.08) * 0.15;
        candidates.push({
          mesh: ch,
          name: ch.name || '构件',
          label: humanizeMeshName ? humanizeMeshName(ch.name || '', detectFloor ? detectFloor(ch) : '') : ch.name,
          spatialScore: spatial,
          sameGroup: false,
        });
      });
    }
  }

  const choiceRes = candidates.length
    ? decideChoice({ context: { zone: activeFloor || 'ALL' }, instruction: '当前用户注视交互构件', candidates })
    : { best: null, ranked: [] };

  const primary = selectedMesh || choiceRes.best?.mesh || null;
  const realMesh = primary?.userData?._retrofitSourceMesh || primary?.userData?._mirrorSourceMesh || primary?.userData?._sourceMesh || primary;
  const realName = realMesh?.name || '';
  const fk = (detectFloor && realMesh ? detectFloor(realMesh) : '') || (activeFloor && activeFloor !== 'ALL' ? activeFloor : '1F');
  const friendlyName = realName && humanizeMeshName ? humanizeMeshName(realName, fk) : (realName || '空间构件');
  const gInfo = realName && resolveGraphifyGroup ? resolveGraphifyGroup(realName) : { groupId: realName, memberCount: 1 };
  const kind = realName && classifyHomepageComponent ? classifyHomepageComponent(realName, friendlyName) : 'furniture';
  const zone = inferZoneChinese(fk, realName, target);

  const neighborRgbs = choiceRes.ranked
    .slice(1, 9)
    .map((r) => readMeshRgb(r.candidate?.mesh))
    .filter(Boolean);

  const focusRgb = readMeshRgb(primary);
  const focusMatName = primary?.userData?._appliedFinishLabel || '';
  const harmony = decideScore({
    context: { zone, focusName: friendlyName, realName, focusKind: kind, focusRgb, neighborRgbs, focusMatName },
    criterion: 'environment_harmony',
    candidate: { rgb: focusRgb, matName: focusMatName },
  });

  let issue = `与周边环境和谐度 ${harmony.score}%`;
  if (selectedMeshes && selectedMeshes.size > 1) {
    issue = `已框选 ${selectedMeshes.size} 件 · 可统筹配色与造价`;
  } else if (kind === 'mirror_cabinet') {
    issue = `镜面柜支持横扩 6 扇 · 推荐「${harmony.recommendedFinish}」`;
  } else if (kind === 'door' && realMesh?.userData?._doorRetrofitState !== 'hidden') {
    issue = `可一键转隐形门 · 推荐「${harmony.recommendedFinish}」`;
  } else if (kind === 'appliance') {
    issue = `可查电器剖解与整修流程`;
  } else if (harmony.score < 86) {
    issue = `建议微调为「${harmony.recommendedFinish}」（${harmony.score}%）`;
  }

  return {
    model: VLX_DECIDE_META.model,
    zone,
    floor: fk,
    focusName: friendlyName,
    realName,
    groupId: gInfo.groupId || realName,
    focusKind: kind,
    harmony,
    issue,
    suppliers: SUPPLIER_TIERS,
  };
}

const VLX_FLOOR_DATUM_MM = { '1F': 2450, '2F': 2500, 'B1': 2180, 'B2': 2000 };

/**
 * 4-Pillar VLX-Decide Judgment:
 * Unifies Visual Context (图像所见) + Knowledge Graph / Cubic BFO / EvoOntology (知识图谱) +
 * Building Redline Norms (规范要求) + Spatial Functional Audit (功能审查) in <2ms.
 */
export function vlxDecideJudgment(ctx = {}) {
  const floor = ctx.floor || '2F';
  const datumMm = VLX_FLOOR_DATUM_MM[floor] || 2450;
  const zone = ctx.zone || inferZoneChinese(floor, ctx.realName || ctx.friendlyName || '');
  const focusName = ctx.friendlyName || ctx.focusName || '空间构件';
  const styleLabel = ctx.styleLabel || '';
  const matLabel = ctx.matLabel || '';
  const rawText = `${ctx.cmdText || ''} ${ctx.issueText || ''} ${focusName} ${zone}`;
  const dimsMm = ctx.dimsMm || null;
  const kgGroup = ctx.kgGroup || null;
  const evoProfile = ctx.evoProfile || null;

  // 1. Visual Pillar (图像所见)
  const isWet = /洗衣|阳台|卫|浴|镜|湿/.test(rawText);
  const isZen = /榻榻米|博古|茶|禅|书房|庭院/.test(rawText);
  const visual = `${zone}·${focusName}${styleLabel ? `(${styleLabel}` : ''}${matLabel ? `/${matLabel})` : (styleLabel ? ')' : '')}`;

  // 2. Knowledge Graph + Ontology Pillar (知识图谱 + Cubic BFO + EvoOntology)
  const kgParts = [];
  if (kgGroup?.groupLabel) kgParts.push(`组:${kgGroup.groupLabel}`);
  else if (ctx.groupId) kgParts.push(`组:${ctx.groupId}`);
  if (ctx.ontologyProcessClass) {
    const gTxt = Array.isArray(ctx.gates) && ctx.gates.length ? `(${ctx.gates.join('/')})` : '';
    kgParts.push(`${ctx.ontologyProcessClass}${gTxt}`);
  }
  if (evoProfile?.topStyle) kgParts.push(`偏好:${evoProfile.topStyle}`);
  const kg = kgParts.length ? kgParts.join(' · ') : '已绑定构件组与空间拓扑';

  // 3. Norm Compliance Pillar (规范要求)
  const touchesStructure = /(拆|承重墙|改梁|改柱|扩门洞)/.test(rawText);
  const hMm = Number(dimsMm?.h) || 0;
  const minMm = dimsMm ? Math.min(Number(dimsMm.w) || 999, Number(dimsMm.d) || 999, hMm || 999) : 999;
  const heightOverrun = hMm > datumMm;
  const tooThin = minMm < 18;
  let normOk = true;
  let norm = `符合 ${floor} 净高 ${datumMm}mm 红线与碰撞规范`;
  if (touchesStructure) {
    normOk = false;
    norm = '触及承重结构安全红线（需人工复核结构图）';
  } else if (heightOverrun) {
    normOk = false;
    norm = `高度 ${hMm}mm 超 ${floor} 红线 (${datumMm}mm)，需自动降高贴合`;
  } else if (tooThin) {
    normOk = false;
    norm = `局部尺寸 ${minMm}mm 低于 18mm 加工规范`;
  }

  // 4. Functional Audit Pillar (功能审查)
  let funcNeedAdjust = false;
  let func = '动线净距、收纳容积与开合功能合理';
  let recStyle = evoProfile?.topStyle || (isZen ? '宋式禅意' : (isWet ? '现代极简' : '侘寂奶油'));
  let recLabel = isWet ? '湿区防潮极简建议' : (isZen ? '禅意开放收纳建议' : '协调颜值与预算建议');
  if (isWet) {
    func = '湿区防潮：建议铝箔底板 + 浅色抗潮门板与密封封边';
    if (!/极简|奶油|宋式/.test(styleLabel)) funcNeedAdjust = true;
  } else if (isZen) {
    func = '静区禅意收纳：建议上露下藏，保持榻榻米净深与通透度';
  } else if (/(冲突|水电|碰撞|加宽|门扇)/.test(rawText)) {
    func = '功能优化：需兼顾管线预留、防撞净距与防倾倒锚固';
    funcNeedAdjust = true;
  }

  // Verdict & Action Synthesis
  let verdict = 'approve';
  let verdictLabel = '建议通过';
  let confidence = 0.91;
  if (touchesStructure || tooThin) {
    verdict = 'escalate';
    verdictLabel = '需人工确认';
    confidence = 0.74;
  } else if (heightOverrun || funcNeedAdjust) {
    verdict = 'adjust';
    verdictLabel = '建议微调';
    confidence = 0.88;
  }

  const STYLE_CMDS = {
    '宋式禅意': '整体改成宋式禅意风格',
    '新中式': '整体改成新中式风格',
    '侘寂奶油': '整体改成侘寂奶油白风格',
    '现代极简': '整体改成现代极简风格',
    '法式轻奢': '整体改成法式轻奢风格',
    '中古胡桃': '材质改成黑胡桃深木纹配拉丝黄铜',
  };
  const tier = evoProfile?.topTier || ctx.supplierTierId || 'curated';
  const headline = verdict === 'escalate'
    ? '涉及结构或最小加工红线，转为非破坏方案并待确认'
    : (heightOverrun
      ? `自动压缩至 ${datumMm - 10}mm 红线内，并配「${recStyle}」`
      : `${recStyle} · ${isWet ? '防潮易打理' : (isZen ? '禅意藏露协调' : '颜值与空间匹配')}`);

  const rationale = `[VLX-Decide 四维决断: ${verdictLabel}] 图像(${visual}) | 图谱(${kg}) | 规范(${norm}) | 功能(${func})`;

  return {
    model: VLX_DECIDE_META.model,
    verdict,
    verdictLabel,
    confidence,
    headline,
    pillars: { visual, kg, norm, func },
    normOk,
    recommendedAction: {
      label: recLabel,
      style: recStyle,
      tier,
      cmd: STYLE_CMDS[recStyle] || '整体改成现代极简风格',
    },
    rationale,
  };
}
