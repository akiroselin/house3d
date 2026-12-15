/**
 * MIT Homepage Game-Style Floating Rail HUD (opt175)
 * Mirrors Studio floating .z-card rail architecture, tailored for everyday
 * consumers: zero technical jargon (no mm, 6-DoF, plate specs, or engineering KPIs),
 * visual-first SVG previews for styles, shapes, colors, and instant brand pricing.
 * License: MIT (Zero commercial dependency)
 */

export const HOMEPAGE_HUD_META = {
  engine: 'homepage-game-hud-mit',
  designSystem: 'stitch-taste-design',
  license: 'MIT',
  commercialFree: true,
};

export const BRAND_SUPPLIER_CATALOG = {
  value: {
    id: 'value',
    shortLabel: '省钱',
    brand: '兔宝宝全屋定制',
    shortBrand: '兔宝宝',
    crest: 'TB',
    swatch: ['#D6C5AF', '#A68B6D', '#6E5840'],
    board: '环保颗粒木',
    leadDays: 12,
    mult: 0.78,
    peers: [
      { brand: '千年舟轻享', shortBrand: '千年舟', crest: 'QN', swatch: ['#DDD1BE', '#B69D7E'], deltaPct: -3, board: '环保多层木', leadDays: 14 },
      { brand: '好莱客基础', shortBrand: '好莱客', crest: 'HL', swatch: ['#CFC8BE', '#928779'], deltaPct: +2, board: '原态净醛板', leadDays: 15 },
      { brand: '莫干山定制', shortBrand: '莫干山', crest: 'MG', swatch: ['#C9B399', '#8A6F52'], deltaPct: -1, board: '净味生态木', leadDays: 12 },
    ],
  },
  curated: {
    id: 'curated',
    shortLabel: '热销',
    brand: '索菲亚整家高颜',
    shortBrand: '索菲亚',
    crest: 'SF',
    swatch: ['#C8A96E', '#6D543C', '#2E2620'],
    board: '无醛实木芯',
    leadDays: 18,
    mult: 1.0,
    peers: [
      { brand: '欧派高端整装', shortBrand: '欧派', crest: 'OP', swatch: ['#B99869', '#5A4331'], deltaPct: +4, board: '净醛超芯木', leadDays: 20 },
      { brand: '志邦高定系列', shortBrand: '志邦', crest: 'ZB', swatch: ['#D4C4AC', '#7C644E'], deltaPct: -2, board: '欧松实木芯', leadDays: 18 },
      { brand: '百得胜水漆', shortBrand: '百得胜', crest: 'BD', swatch: ['#C5B7A3', '#665C52'], deltaPct: +1, board: '水漆木饰面', leadDays: 19 },
    ],
  },
  premium: {
    id: 'premium',
    shortLabel: '轻奢',
    brand: '木里木外高定',
    shortBrand: '木里木外',
    crest: 'ML',
    swatch: ['#8B5E3C', '#3B281B', '#C8A26B'],
    board: '天然木皮定制',
    leadDays: 28,
    mult: 1.48,
    peers: [
      { brand: '博洛尼大师线', shortBrand: '博洛尼', crest: 'BL', swatch: ['#474B53', '#C8A26B'], deltaPct: +3, board: '进口肤感板', leadDays: 30 },
      { brand: '威法西门子系', shortBrand: '威法', crest: 'VF', swatch: ['#5D636D', '#B69A6E'], deltaPct: +5, board: '极简木饰面', leadDays: 32 },
      { brand: '图森木作系统', shortBrand: '图森', crest: 'TS', swatch: ['#7A543A', '#422B1C'], deltaPct: -4, board: '实木哑光漆', leadDays: 26 },
    ],
  },
  bespoke: {
    id: 'bespoke',
    shortLabel: '高定',
    brand: '素元独立木作',
    shortBrand: '素元',
    crest: 'SY',
    swatch: ['#5C3D2E', '#2A1B14', '#D4B483'],
    board: '整木黑胡桃',
    leadDays: 38,
    mult: 1.95,
    peers: [
      { brand: '失物招领工坊', shortBrand: '失物招领', crest: 'LF', swatch: ['#B9986E', '#74593C'], deltaPct: -5, board: '白橡手工木', leadDays: 35 },
      { brand: 'Poliform 意式', shortBrand: 'Poliform', crest: 'PF', swatch: ['#3B3E44', '#C8A26B'], deltaPct: +8, board: '意式高定饰面', leadDays: 45 },
      { brand: '吱音定制实验室', shortBrand: '吱音', crest: 'ZI', swatch: ['#9D6B4B', '#E5C99B'], deltaPct: -6, board: '黄铜镶嵌木', leadDays: 32 },
    ],
  },
};

export const STYLE_CARD_PRESETS = [
  { id: 'song', name: '宋式禅意', tags: '留白·雅木', colors: ['#C2A882', '#6E553D', '#E6DFD3'], cmd: '整体改成宋式禅意风格', kelvin: 3600 },
  { id: 'xinzs', name: '新中式', tags: '胡桃·朱砂', colors: ['#5B3E2B', '#2E1E14', '#A94132'], cmd: '整体改成新中式风格', kelvin: 3400 },
  { id: 'cream', name: '侘寂奶油', tags: '柔光·微水泥', colors: ['#EAE0D2', '#CBBBA6', '#8E7B68'], cmd: '整体改成侘寂奶油白风格', kelvin: 3200 },
  { id: 'minimal', name: '现代极简', tags: '一门到顶', colors: ['#F0EEE9', '#383C42', '#9CA3AF'], cmd: '整体改成现代极简风格', kelvin: 4000 },
  { id: 'french', name: '法式轻奢', tags: '线条·香槟', colors: ['#EDE6DC', '#B89B6A', '#6A5B4D'], cmd: '整体改成法式轻奢风格', kelvin: 3500 },
  { id: 'midcentury', name: '中古胡桃', tags: '焦糖·黄铜', colors: ['#784B32', '#3F271B', '#C8A96E'], cmd: '材质改成黑胡桃深木纹配拉丝黄铜', kelvin: 3000 },
];

export const SHAPE_VISUAL_PRESETS = {
  cabinet: [
    {
      label: '博古架',
      cmd: '去掉玻璃改成博古架开放柜',
      svg: '<svg viewBox="0 0 96 60" width="96" height="60" aria-hidden="true"><rect x="10" y="6" width="76" height="48" rx="3" fill="#2A2018" stroke="#C8A26B" stroke-width="1.4"/><rect x="15" y="10" width="22" height="28" rx="1.5" fill="#463324" stroke="#9B7B54" stroke-width="0.9"/><rect x="40" y="10" width="20" height="14" rx="1.5" fill="#59402D" stroke="#C8A26B" stroke-width="0.9"/><rect x="40" y="27" width="20" height="11" rx="1.5" fill="#3B2A1E" stroke="#9B7B54" stroke-width="0.9"/><rect x="63" y="10" width="18" height="28" rx="1.5" fill="#463324" stroke="#9B7B54" stroke-width="0.9"/><circle cx="50" cy="17" r="3" fill="#D9BE8F" opacity="0.85"/><rect x="15" y="41" width="32" height="9" rx="1.5" fill="#6E5038" stroke="#C8A26B" stroke-width="0.9"/><rect x="50" y="41" width="31" height="9" rx="1.5" fill="#6E5038" stroke="#C8A26B" stroke-width="0.9"/><line x1="28" y1="45.5" x2="34" y2="45.5" stroke="#F3E3C2" stroke-width="1.3"/><line x1="62" y1="45.5" x2="68" y2="45.5" stroke="#F3E3C2" stroke-width="1.3"/></svg>',
    },
    {
      label: '玻璃柜',
      cmd: '玻璃门改成无框清玻璃柜',
      svg: '<svg viewBox="0 0 96 60" width="96" height="60" aria-hidden="true"><rect x="12" y="6" width="72" height="48" rx="3" fill="#182532" stroke="#7DD3FC" stroke-width="1.3"/><rect x="16" y="10" width="30" height="40" rx="1.5" fill="rgba(125,211,252,0.16)" stroke="#BAE6FD" stroke-width="0.9"/><rect x="50" y="10" width="30" height="40" rx="1.5" fill="rgba(125,211,252,0.16)" stroke="#BAE6FD" stroke-width="0.9"/><line x1="18" y1="22" x2="78" y2="22" stroke="rgba(255,255,255,0.28)" stroke-width="1"/><line x1="18" y1="36" x2="78" y2="36" stroke="rgba(255,255,255,0.28)" stroke-width="1"/><polygon points="20,12 31,12 22,30 18,30" fill="rgba(255,255,255,0.12)"/><line x1="43" y1="25" x2="43" y2="33" stroke="#E2E8F0" stroke-width="1.5" stroke-linecap="round"/><line x1="53" y1="25" x2="53" y2="33" stroke="#E2E8F0" stroke-width="1.5" stroke-linecap="round"/></svg>',
    },
    {
      label: '极简柜',
      cmd: '改成极简平板对开门衣柜',
      svg: '<svg viewBox="0 0 96 60" width="96" height="60" aria-hidden="true"><rect x="12" y="6" width="72" height="48" rx="3" fill="#2A2D35" stroke="#9CA3AF" stroke-width="1.2"/><rect x="15" y="9" width="21" height="42" rx="1" fill="#3B3F4A" stroke="#6B7280" stroke-width="0.8"/><rect x="37.5" y="9" width="21" height="42" rx="1" fill="#424753" stroke="#6B7280" stroke-width="0.8"/><rect x="60" y="9" width="21" height="42" rx="1" fill="#3B3F4A" stroke="#6B7280" stroke-width="0.8"/><line x1="34" y1="24" x2="34" y2="35" stroke="#C8A26B" stroke-width="1.6" stroke-linecap="round"/><line x1="62" y1="24" x2="62" y2="35" stroke="#C8A26B" stroke-width="1.6" stroke-linecap="round"/></svg>',
    },
    {
      label: '抽屉柜',
      cmd: '底部保留一格抽屉，上部开放展示',
      svg: '<svg viewBox="0 0 96 60" width="96" height="60" aria-hidden="true"><rect x="12" y="6" width="72" height="48" rx="3" fill="#28211A" stroke="#C8A26B" stroke-width="1.3"/><rect x="16" y="10" width="64" height="12" rx="1" fill="#3E3024" stroke="#8C6D4E" stroke-width="0.8"/><rect x="16" y="24" width="64" height="13" rx="1" fill="#4B392A" stroke="#8C6D4E" stroke-width="0.8"/><rect x="16" y="40" width="30" height="10" rx="1.5" fill="#7D5D42" stroke="#C8A26B" stroke-width="1"/><rect x="50" y="40" width="30" height="10" rx="1.5" fill="#7D5D42" stroke="#C8A26B" stroke-width="1"/><line x1="28" y1="45" x2="34" y2="45" stroke="#FDE68A" stroke-width="1.4" stroke-linecap="round"/><line x1="62" y1="45" x2="68" y2="45" stroke="#FDE68A" stroke-width="1.4" stroke-linecap="round"/></svg>',
    },
  ],
  mirror_cabinet: [
    {
      label: '6扇镜柜',
      cmd: '4扇镜面变成6扇镜面，横向等比扩展尺寸',
      svg: '<svg viewBox="0 0 96 60" width="96" height="60" aria-hidden="true"><rect x="6" y="12" width="84" height="36" rx="3" fill="#1B2A38" stroke="#7DD3FC" stroke-width="1.4"/><rect x="10" y="15" width="11.5" height="30" fill="#2A4054" stroke="#93C5FD" stroke-width="0.7"/><rect x="23" y="15" width="11.5" height="30" fill="#334D64" stroke="#93C5FD" stroke-width="0.7"/><rect x="36" y="15" width="11.5" height="30" fill="#2A4054" stroke="#93C5FD" stroke-width="0.7"/><rect x="49" y="15" width="11.5" height="30" fill="#334D64" stroke="#93C5FD" stroke-width="0.7"/><rect x="62" y="15" width="11.5" height="30" fill="#2A4054" stroke="#93C5FD" stroke-width="0.7"/><rect x="75" y="15" width="11" height="30" fill="#334D64" stroke="#93C5FD" stroke-width="0.7"/></svg>',
    },
    {
      label: '灯带镜柜',
      cmd: '改成4扇智能除雾灯带镜柜',
      svg: '<svg viewBox="0 0 96 60" width="96" height="60" aria-hidden="true"><rect x="12" y="10" width="72" height="40" rx="3" fill="#1E2833" stroke="#C8A26B" stroke-width="1.4"/><rect x="15" y="13" width="66" height="3" rx="1.5" fill="#FDE68A"/><rect x="16" y="19" width="14.5" height="27" fill="#2E4357" stroke="#7DD3FC" stroke-width="0.7"/><rect x="32.5" y="19" width="14.5" height="27" fill="#364E65" stroke="#7DD3FC" stroke-width="0.7"/><rect x="49" y="19" width="14.5" height="27" fill="#2E4357" stroke="#7DD3FC" stroke-width="0.7"/><rect x="65.5" y="19" width="14.5" height="27" fill="#364E65" stroke="#7DD3FC" stroke-width="0.7"/></svg>',
    },
  ],
  door: [
    {
      label: '隐形门',
      cmd: '改成平墙木饰面隐形门',
      svg: '<svg viewBox="0 0 96 60" width="96" height="60" aria-hidden="true"><rect x="8" y="8" width="80" height="46" rx="2" fill="#2E241C" stroke="#8C6D4E" stroke-width="1"/><rect x="32" y="8" width="32" height="46" fill="#4A3829" stroke="#C8A26B" stroke-width="1.3"/><line x1="18" y1="8" x2="18" y2="54" stroke="#6E543E" stroke-width="0.8"/><line x1="42" y1="8" x2="42" y2="54" stroke="#6E543E" stroke-width="0.8"/><line x1="54" y1="8" x2="54" y2="54" stroke="#6E543E" stroke-width="0.8"/><line x1="78" y1="8" x2="78" y2="54" stroke="#6E543E" stroke-width="0.8"/><circle cx="59" cy="31" r="1.8" fill="#C8A26B"/></svg>',
    },
    {
      label: '长虹玻璃',
      cmd: '玻璃改成长虹磨砂玻璃',
      svg: '<svg viewBox="0 0 96 60" width="96" height="60" aria-hidden="true"><rect x="30" y="6" width="36" height="48" rx="2" fill="#1D2B36" stroke="#7DD3FC" stroke-width="1.4"/><line x1="36" y1="9" x2="36" y2="51" stroke="rgba(186,230,253,0.45)" stroke-width="2"/><line x1="42" y1="9" x2="42" y2="51" stroke="rgba(186,230,253,0.3)" stroke-width="2"/><line x1="48" y1="9" x2="48" y2="51" stroke="rgba(186,230,253,0.45)" stroke-width="2"/><line x1="54" y1="9" x2="54" y2="51" stroke="rgba(186,230,253,0.3)" stroke-width="2"/><line x1="60" y1="9" x2="60" y2="51" stroke="rgba(186,230,253,0.45)" stroke-width="2"/><line x1="62" y1="27" x2="62" y2="34" stroke="#C8A26B" stroke-width="1.6" stroke-linecap="round"/></svg>',
    },
  ],
  furniture: [
    {
      label: '禅意茶台',
      cmd: '改成宋式禅意茶桌椅',
      svg: '<svg viewBox="0 0 96 60" width="96" height="60" aria-hidden="true"><rect x="18" y="25" width="60" height="6" rx="2" fill="#9D7B54" stroke="#D7BA8B" stroke-width="1.1"/><rect x="24" y="31" width="5" height="17" rx="1" fill="#6F5337"/><rect x="67" y="31" width="5" height="17" rx="1" fill="#6F5337"/><rect x="34" y="34" width="28" height="3" rx="1" fill="#59412A"/><ellipse cx="42" cy="21" rx="5" ry="2.2" fill="#E5DDD0"/><rect x="52" y="18" width="6" height="5" rx="1.5" fill="#463325" stroke="#C8A26B" stroke-width="0.8"/></svg>',
    },
    {
      label: '新中式框',
      cmd: '改成新中式实木家具',
      svg: '<svg viewBox="0 0 96 60" width="96" height="60" aria-hidden="true"><rect x="18" y="14" width="60" height="32" rx="4" fill="#3D261C" stroke="#C8A26B" stroke-width="1.3"/><rect x="23" y="18" width="50" height="14" rx="2" fill="#8A3B2D" opacity="0.85"/><rect x="22" y="33" width="52" height="7" rx="1.5" fill="#D6C7B2"/><rect x="22" y="46" width="5" height="7" fill="#3D261C"/><rect x="69" y="46" width="5" height="7" fill="#3D261C"/></svg>',
    },
  ],
};

const ICON = {
  cube: '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M8 1.5L14 4.8v6.4L8 14.5 2 11.2V4.8L8 1.5z"/><path d="M2 4.8L8 8l6-3.2M8 8v6.5"/></svg>',
  tag: '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M2.5 8.5V3.5a1 1 0 011-1h5l5 5-5 5-5-5z"/><circle cx="5.8" cy="5.8" r="0.8" fill="currentColor"/></svg>',
  palette: '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="8" cy="8" r="6"/><circle cx="6" cy="6" r="1" fill="currentColor"/><circle cx="10" cy="6" r="1" fill="currentColor"/><circle cx="6.5" cy="10" r="1" fill="currentColor"/></svg>',
  link: '<svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6.5 9.5l3-3M5 7l-1.5 1.5a2.5 2.5 0 003.5 3.5L8.5 10.5M11 9l1.5-1.5a2.5 2.5 0 00-3.5-3.5L7.5 5.5"/></svg>',
  spark: '<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M8 2v2.5M8 11.5V14M2 8h2.5M11.5 8H14M3.8 3.8l1.8 1.8M10.4 10.4l1.8 1.8M12.2 3.8l-1.8 1.8M5.6 10.4l-1.8 1.8"/></svg>',
};

function esc(s) {
  return String(s ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function fmtShortYuan(yuan) {
  const n = Number(yuan || 0);
  if (n >= 10000) return `¥${(n / 10000).toFixed(1)}w`;
  if (n >= 1000) return `¥${(n / 1000).toFixed(1)}k`;
  return `¥${Math.round(n)}`;
}

function buildStyleVignetteSvg(st) {
  const [wall, dark, accent] = st.colors || ['#C2A882', '#6E553D', '#E6DFD3'];
  const floorHex = st.kelvin <= 3300 ? '#3B2F26' : '#2E323A';
  return `<svg viewBox="0 0 96 54" width="96" height="54" aria-hidden="true">
    <rect x="0" y="0" width="96" height="38" fill="${wall}"/>
    <rect x="0" y="38" width="96" height="16" fill="${floorHex}"/>
    <polygon points="18,0 78,0 66,24 30,24" fill="${accent}" opacity="0.22"/>
    <rect x="20" y="13" width="56" height="25" rx="2" fill="${dark}" stroke="${accent}" stroke-width="1"/>
    <line x1="39" y1="13" x2="39" y2="38" stroke="${wall}" stroke-width="0.8" opacity="0.55"/>
    <line x1="57" y1="13" x2="57" y2="38" stroke="${wall}" stroke-width="0.8" opacity="0.55"/>
    <rect x="26" y="42" width="44" height="3" rx="1.5" fill="${accent}" opacity="0.85"/>
  </svg>`;
}

function buildShowroomSwatchSvg(swatch = ['#C8A96E', '#5A4331']) {
  const [c1, c2] = swatch;
  return `<svg viewBox="0 0 40 24" width="36" height="21" aria-hidden="true">
    <rect x="1" y="2" width="24" height="20" rx="3" fill="${c1}" stroke="rgba(255,255,255,0.35)" stroke-width="0.8"/>
    <rect x="15" y="5" width="24" height="17" rx="3" fill="${c2}" stroke="rgba(255,255,255,0.45)" stroke-width="0.8"/>
  </svg>`;
}

export function renderHomepageGameHud({ leftEl, rightEl, bottomInfoEl, state = {}, actions = {} }) {
  const {
    kind = 'cabinet',
    friendlyName = '家具',
    floor = '2F',
    matLabel = '黑胡桃',
    styleLabel = '新中式',
    supplierTierId = 'curated',
    activeBrand = '',
    estYuan = 4800,
    showPrice = true,
    vlxScore = 88,
    tailoredMats = [],
    finchInfo = null,
    evoProfile = null,
    agentAdvice = null,
    canUndo = false,
    sidesCollapsed = false,
  } = state;

  const tierObj = BRAND_SUPPLIER_CATALOG[supplierTierId] || BRAND_SUPPLIER_CATALOG.curated;
  const shownBrand = activeBrand || tierObj.brand;
  const shortBrandDisplay = shownBrand.slice(0, 4);
  const shapes = SHAPE_VISUAL_PRESETS[kind] || SHAPE_VISUAL_PRESETS.cabinet;

  if (bottomInfoEl) {
    const priceTxt = showPrice ? `¥${Number(estYuan || 0).toLocaleString('en-US')}` : '报价已隐藏';
    bottomInfoEl.innerHTML = `
      <span class="ctx-info-pill">${esc(floor)}</span>
      <span class="ctx-info-pill">${esc(styleLabel)}</span>
      <span class="ctx-info-pill">${esc(matLabel)}</span>
      <span class="ctx-info-pill price mono">${esc(shortBrandDisplay)} · ${esc(priceTxt)}</span>
      <span class="ctx-info-pill" style="border-color:rgba(52,211,153,0.45);background:rgba(16,185,129,0.12);color:#6EE7B7;" title="系统已自动规整尺寸、高度与防撞，只需轻松挑选喜欢的样式与价格"><span class="ghud-live-dot"></span>已自动避坑</span>
      <button type="button" class="ctx-game-chip" data-hud-act="undo" ${canUndo ? '' : 'disabled style="opacity:0.42;cursor:not-allowed;"'}>撤销</button>
      <button type="button" class="ctx-game-chip" data-hud-act="apply" style="border-color:rgba(52,211,153,0.55);color:#6EE7B7;">就选这个</button>
      <button type="button" class="ctx-game-chip" data-hud-act="restore">还原</button>
      <button type="button" class="ctx-game-chip" data-hud-act="toggle-sides">${sidesCollapsed ? '展开' : '隐藏'}</button>
    `;
    bottomInfoEl.querySelectorAll('[data-hud-act]').forEach((b) => {
      b.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const act = b.dataset.hudAct;
        if (act === 'undo') actions.onUndo?.();
        else if (act === 'apply') actions.onApply?.();
        else if (act === 'restore') actions.onRestore?.();
        else if (act === 'toggle-sides') actions.onToggleSides?.();
      });
    });
  }

  if (leftEl) {
    const baseAtMult1 = Math.max(800, Math.round(estYuan / (tierObj.mult || 1)));
    const heroPriceTxt = showPrice ? `¥${Number(estYuan || 0).toLocaleString('en-US')}` : '¥ —';
    const tierTabs = Object.values(BRAND_SUPPLIER_CATALOG).map((t) => {
      const price = Math.round((baseAtMult1 * t.mult) / 100) * 100;
      const active = t.id === tierObj.id;
      const isFavTier = evoProfile?.topTier && t.id === evoProfile.topTier;
      return `
        <button type="button" class="ghud-tier-tab ${active ? 'active' : ''}" data-tier-id="${t.id}" title="${esc(t.brand)}${isFavTier ? ' · 猜你喜欢' : ''}">
          <span>${esc(t.shortLabel)}${isFavTier ? '·懂你' : ''}</span>
          <b class="mono">${showPrice ? fmtShortYuan(price) : '—'}</b>
        </button>
      `;
    }).join('');

    const showroomEntries = [
      {
        isLead: true,
        tierId: tierObj.id,
        brand: tierObj.brand,
        shortBrand: tierObj.shortBrand || tierObj.brand.slice(0, 4),
        crest: tierObj.crest || 'ST',
        swatch: tierObj.swatch || ['#C8A26B', '#5A4331'],
        board: tierObj.board,
        leadDays: tierObj.leadDays,
        price: estYuan,
        deltaLabel: '主推',
      },
      ...tierObj.peers.map((p) => {
        const peerPrice = Math.round((estYuan * (1 + p.deltaPct / 100)) / 100) * 100;
        const sign = p.deltaPct > 0 ? `+${p.deltaPct}%` : `${p.deltaPct}%`;
        return {
          isLead: false,
          tierId: tierObj.id,
          brand: p.brand,
          shortBrand: p.shortBrand || p.brand.slice(0, 4),
          crest: p.crest || p.brand.slice(0, 2),
          swatch: p.swatch || ['#B99869', '#5A4331'],
          board: p.board,
          leadDays: p.leadDays,
          price: peerPrice,
          deltaLabel: sign,
        };
      }),
    ];

    const showroomCards = showroomEntries.map((item) => {
      const isActive = shownBrand === item.brand;
      const attr = item.isLead
        ? `data-tier-id="${item.tierId}"`
        : `data-peer-brand="${esc(item.brand)}" data-peer-board="${esc(item.board)}" data-peer-days="${item.leadDays}"`;
      return `
        <button type="button" class="ghud-brand-card ${isActive ? 'active' : ''}" ${attr} title="${esc(item.brand)}">
          <div class="ghud-brand-top">
            <span class="ghud-crest">${esc(item.crest)}</span>
            ${buildShowroomSwatchSvg(item.swatch)}
          </div>
          <div class="ghud-brand-foot">
            <b>${esc(item.shortBrand)}</b>
            <small class="mono">${showPrice ? fmtShortYuan(item.price) : esc(item.deltaLabel)}</small>
          </div>
        </button>
      `;
    }).join('');

    const linkedOn = Boolean(finchInfo?.linkedUnitsEnabled);

    leftEl.innerHTML = `
      <div class="ghud-card">
        <div class="ghud-head">
          <span class="ghud-head-title">${ICON.cube} 换个样子</span>
          <span class="ghud-tag">${esc(friendlyName)}</span>
        </div>
        <div class="ghud-shape-grid">
          ${shapes.map((sp, i) => `
            <button type="button" class="ghud-shape-card" data-shape-idx="${i}">
              <div class="ghud-shape-svg">${sp.svg}</div>
              <span>${esc(sp.label)}</span>
            </button>
          `).join('')}
        </div>
      </div>
      <div class="ghud-card">
        <div class="ghud-head">
          <span class="ghud-head-title">${ICON.tag} 看价格 · 选大牌</span>
          <span class="ghud-tag">含安装</span>
        </div>
        <div class="ghud-price-hero">
          <b class="mono">${esc(heroPriceTxt)}</b>
          <span>${esc(shortBrandDisplay)}</span>
        </div>
        <div class="ghud-tier-tabs">${tierTabs}</div>
        <div class="ghud-brand-grid">${showroomCards}</div>
        <button type="button" class="ghud-mini-btn ${linkedOn ? 'active' : ''}" data-hud-act="toggle-linked">${ICON.link} 同款一起换 · ${linkedOn ? '开' : '关'}</button>
      </div>
    `;
    leftEl.classList.toggle('open', !sidesCollapsed);

    leftEl.querySelector('[data-hud-act="toggle-linked"]')?.addEventListener('click', (ev) => {
      ev.stopPropagation();
      actions.onToggleLinkedUnits?.();
    });
    leftEl.querySelectorAll('[data-shape-idx]').forEach((b) => {
      b.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const sp = shapes[Number(b.dataset.shapeIdx)];
        if (sp) actions.onShape?.(sp);
      });
    });
    leftEl.querySelectorAll('[data-tier-id]').forEach((b) => {
      b.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const t = BRAND_SUPPLIER_CATALOG[b.dataset.tierId];
        if (t) actions.onSupplierTier?.(t);
      });
    });
    leftEl.querySelectorAll('[data-peer-brand]').forEach((b) => {
      b.addEventListener('click', (ev) => {
        ev.stopPropagation();
        actions.onBrandSwitch?.({
          brand: b.dataset.peerBrand,
          board: b.dataset.peerBoard,
          leadDays: Number(b.dataset.peerDays) || 18,
          tierId: tierObj.id,
        });
      });
    });
  }

  if (rightEl) {
    const matCards = (tailoredMats.length ? tailoredMats : []).slice(0, 6).map((m, i) => `
      <button type="button" class="ghud-mat-tile" data-mat-idx="${i}" title="${esc(m.label)}">
        <span class="ghud-mat-swatch" style="background:radial-gradient(circle at 30% 25%, rgba(255,255,255,0.28), transparent 55%), ${esc(m.dot || '#C8A96E')};"></span>
        <span>${esc(m.label)}</span>
      </button>
    `).join('');

    const styleCards = STYLE_CARD_PRESETS.map((st, i) => {
      const isFavStyle = evoProfile?.topStyle && st.name === evoProfile.topStyle;
      return `
      <button type="button" class="ghud-style-card" data-style-idx="${i}" title="${esc(st.name)}${isFavStyle ? ' · 懂你偏好' : ''}">
        <div class="ghud-style-vignette">${buildStyleVignetteSvg(st)}</div>
        <b>${esc(st.name)}${isFavStyle ? ' <small style="color:#C8A26B;font-size:9px;">懂你</small>' : ''}</b>
      </button>
    `;
    }).join('');

    const savedOpts = finchInfo?.savedOptions || { A: null, B: null };
    const optDiff = finchInfo?.optionDiff || null;
    let diffText = '';
    if (optDiff) {
      const db = Number(optDiff.deltaBudget || 0);
      if (db < 0) diffText = `B比A省 ¥${Math.abs(db).toLocaleString('en-US')}`;
      else if (db > 0) diffText = `B比A多 ¥${db.toLocaleString('en-US')}`;
      else diffText = 'A 与 B 同价';
    }

    const pct = Math.max(0, Math.min(100, Number(vlxScore || 0)));
    const radius = 19;
    const circumference = 2 * Math.PI * radius;
    const dashOffset = (circumference * (1 - pct / 100)).toFixed(1);
    const ringColor = pct >= 85 ? '#34D399' : (pct >= 70 ? '#C8A26B' : '#F87171');

    rightEl.innerHTML = `
      <div class="ghud-card">
        <div class="ghud-head">
          <span class="ghud-head-title">${ICON.palette} 一键换风格</span>
          <span class="ghud-tag">${esc(styleLabel)}</span>
        </div>
        <div class="ghud-style-grid">${styleCards}</div>
      </div>
      <div class="ghud-card">
        <div class="ghud-head">
          <span class="ghud-head-title">${ICON.spark} 换颜色 · 颜值</span>
          <span class="ghud-tag mono" title="${esc(evoProfile?.line || '智能颜值打分')}">${evoProfile?.badge ? `${esc(evoProfile.badge)} · ` : ''}${pct}分</span>
        </div>
        <div class="ghud-mat-grid">${matCards}</div>
        <div class="ghud-ring-row">
          <div class="ghud-ring-box" title="当前搭配颜值分">
            <svg width="46" height="46" viewBox="0 0 48 48">
              <circle cx="24" cy="24" r="${radius}" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="4"/>
              <circle cx="24" cy="24" r="${radius}" fill="none" stroke="${ringColor}" stroke-width="4" stroke-linecap="round" stroke-dasharray="${circumference.toFixed(1)}" stroke-dashoffset="${dashOffset}" transform="rotate(-90 24 24)"/>
              <text x="24" y="27" text-anchor="middle" fill="#F4F4F5" font-size="11" font-family="monospace" font-weight="700">${pct}</text>
            </svg>
          </div>
          <button type="button" class="ghud-harmony-btn" data-hud-act="harmony">${ICON.spark} 一键变好看</button>
        </div>
        <div class="ghud-action-row">
          <button type="button" class="ghud-mini-btn" data-save-opt="A">存A</button>
          <button type="button" class="ghud-mini-btn" data-save-opt="B">存B</button>
          ${savedOpts.A ? '<button type="button" class="ghud-mini-btn sky" data-load-opt="A">看A</button>' : ''}
          ${savedOpts.B ? '<button type="button" class="ghud-mini-btn accent" data-load-opt="B">看B</button>' : ''}
        </div>
        ${agentAdvice?.headline ? `
          <div class="ghud-agent-strip" title="${esc(agentAdvice.clientBrief || '')} | ${esc(agentAdvice.planAdvice || '')}">
            <div class="ghud-agent-copy">
              <small>${esc(agentAdvice.badge || '理解甲方 · 规划设计')}</small>
              <span>${esc(agentAdvice.headline)}</span>
            </div>
            ${agentAdvice.recommendedCmd ? `<button type="button" class="ghud-mini-btn accent" data-hud-act="accept-skill-advice" style="flex:0 0 auto;padding:4px 8px;">${esc(agentAdvice.actionLabel || '采纳')}</button>` : ''}
          </div>
        ` : ''}
        ${diffText ? `<div class="ghud-reason mono">${esc(diffText)}</div>` : ''}
      </div>
    `;
    rightEl.classList.toggle('open', !sidesCollapsed);

    rightEl.querySelectorAll('[data-save-opt]').forEach((b) => {
      b.addEventListener('click', (ev) => {
        ev.stopPropagation();
        actions.onSaveOption?.(b.dataset.saveOpt);
      });
    });
    rightEl.querySelectorAll('[data-load-opt]').forEach((b) => {
      b.addEventListener('click', (ev) => {
        ev.stopPropagation();
        actions.onLoadOption?.(b.dataset.loadOpt);
      });
    });
    rightEl.querySelectorAll('[data-mat-idx]').forEach((b) => {
      b.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const m = tailoredMats[Number(b.dataset.matIdx)];
        if (m) actions.onMaterial?.(m);
      });
    });
    rightEl.querySelectorAll('[data-style-idx]').forEach((b) => {
      b.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const st = STYLE_CARD_PRESETS[Number(b.dataset.styleIdx)];
        if (st) actions.onStyle?.(st);
      });
    });
    rightEl.querySelector('[data-hud-act="harmony"]')?.addEventListener('click', (ev) => {
      ev.stopPropagation();
      actions.onHarmony?.();
    });
    rightEl.querySelector('[data-hud-act="accept-skill-advice"]')?.addEventListener('click', (ev) => {
      ev.stopPropagation();
      actions.onAcceptSkillAdvice?.(agentAdvice);
    });
  }
}
