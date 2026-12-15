/**
 * MIT Homepage Game-Style Floating Rail HUD (opt181)
 * Two-Phase Consumer Creation Flow:
 *   Phase 1 (Designing): Shows candidate materials, buildable crafts + custom craft input
 *     (e.g. "304不锈钢") and rough price ranges per craft/tier — without prematurely locking
 *     specific suppliers.
 *   Phase 2 (Design Confirmed): Calculates exact structural + craft quotes across matched
 *     trusted suppliers from the market pool.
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

export const CRAFT_PROCESS_CATALOG = [
  { id: 'flat_edge', label: '极简平口', mult: 1.0, tag: 'wood', approxNote: '基准价' },
  { id: 'lacquer_push', label: '免拉手烤漆', mult: 1.16, tag: 'lacquer', approxNote: '+16%' },
  { id: 'alu_moisture', label: '铝蜂窝防潮', mult: 1.22, tag: 'moisture', approxNote: '+22%' },
  { id: 'mortise_wood', label: '实木榫卯', mult: 1.28, tag: 'solid_wood', approxNote: '+28%' },
  { id: 'steel_304', label: '304不锈钢', mult: 1.36, tag: 'metal', approxNote: '+36%' },
  { id: 'sintered_stone', label: '岩板台面', mult: 1.32, tag: 'stone', approxNote: '+32%' },
];

const MARKET_TRUSTED_SUPPLIERS = [
  { brand: '法迪奥不锈钢', shortBrand: '法迪奥', crest: 'FD', swatch: ['#94A3B8', '#334155'], tierId: 'premium', caps: ['metal', 'moisture', 'stone', 'lacquer'], mult: 1.18, board: '304不锈钢+铝蜂窝', leadDays: 22, trustBase: 95 },
  { brand: '威法金属木作', shortBrand: '威法', crest: 'VF', swatch: ['#5D636D', '#B69A6E'], tierId: 'premium', caps: ['metal', 'moisture', 'lacquer', 'wood'], mult: 1.24, board: '金属框架+防潮木饰', leadDays: 26, trustBase: 94 },
  { brand: '索菲亚整家高颜', shortBrand: '索菲亚', crest: 'SF', swatch: ['#C8A96E', '#6D543C'], tierId: 'curated', caps: ['wood', 'lacquer', 'moisture'], mult: 1.0, board: 'ENF实木多层', leadDays: 18, trustBase: 92 },
  { brand: '欧派高端整装', shortBrand: '欧派', crest: 'OP', swatch: ['#B99869', '#5A4331'], tierId: 'curated', caps: ['wood', 'stone', 'moisture', 'lacquer'], mult: 1.05, board: '净醛超芯+岩板配套', leadDays: 20, trustBase: 93 },
  { brand: '志邦高定系列', shortBrand: '志邦', crest: 'ZB', swatch: ['#D4C4AC', '#7C644E'], tierId: 'curated', caps: ['wood', 'stone', 'lacquer'], mult: 0.98, board: '欧松实木+石英岩', leadDays: 18, trustBase: 90 },
  { brand: '兔宝宝全屋定制', shortBrand: '兔宝宝', crest: 'TB', swatch: ['#D6C5AF', '#A68B6D'], tierId: 'value', caps: ['wood', 'moisture'], mult: 0.80, board: 'E0防潮生态板', leadDays: 12, trustBase: 89 },
  { brand: '木里木外高定', shortBrand: '木里木外', crest: 'ML', swatch: ['#8B5E3C', '#3B281B'], tierId: 'premium', caps: ['solid_wood', 'lacquer', 'metal'], mult: 1.44, board: '天然木皮+金属', leadDays: 28, trustBase: 94 },
  { brand: '博洛尼大师线', shortBrand: '博洛尼', crest: 'BL', swatch: ['#474B53', '#C8A26B'], tierId: 'premium', caps: ['lacquer', 'stone', 'metal'], mult: 1.38, board: '德国板+金属烤漆', leadDays: 30, trustBase: 91 },
  { brand: '素元独立木作', shortBrand: '素元', crest: 'SY', swatch: ['#5C3D2E', '#2A1B14'], tierId: 'bespoke', caps: ['solid_wood', 'wood'], mult: 1.75, board: '北美黑胡桃传统榫卯', leadDays: 36, trustBase: 96 },
  { brand: 'Poliform 意式', shortBrand: 'Poliform', crest: 'PF', swatch: ['#3B3E44', '#C8A26B'], tierId: 'bespoke', caps: ['lacquer', 'metal', 'stone', 'solid_wood'], mult: 1.92, board: '意式金属玻璃+实木', leadDays: 45, trustBase: 95 },
];

export const STYLE_CARD_PRESETS = [
  { id: 'song', name: '宋式禅意', tags: '留白·雅木', colors: ['#C2A882', '#6E553D', '#E6DFD3'], cmd: '整体改成宋式禅意格栅开放柜', kelvin: 3600 },
  { id: 'xinzs', name: '新中式', tags: '胡桃·朱砂', colors: ['#5B3E2B', '#2E1E14', '#A94132'], cmd: '整体改成新中式博古架展示柜', kelvin: 3400 },
  { id: 'cream', name: '侘寂奶油', tags: '柔光·微水泥', colors: ['#EAE0D2', '#CBBBA6', '#8E7B68'], cmd: '整体改成侘寂奶油白拱形壁龛柜', kelvin: 3200 },
  { id: 'minimal', name: '现代极简', tags: '一门到顶', colors: ['#F0EEE9', '#383C42', '#9CA3AF'], cmd: '整体改成现代极简一门到顶平板对开门衣柜', kelvin: 4000 },
  { id: 'french', name: '法式轻奢', tags: '线条·香槟', colors: ['#EDE6DC', '#B89B6A', '#6A5B4D'], cmd: '整体改成法式轻奢拱门玻璃展示柜', kelvin: 3500 },
  { id: 'midcentury', name: '中古胡桃', tags: '焦糖·黄铜', colors: ['#784B32', '#3F271B', '#C8A96E'], cmd: '整体改成中古胡桃木开放展示柜配拉丝黄铜', kelvin: 3000 },
];

export const QUICK_COLOR_PALETTES = [
  { label: '奶油白', dot: '#EFE9DD', hex: 0xeae4d7, roughness: 0.46, metalness: 0.03, cmd: '材质改成奶油白' },
  { label: '暖橡木', dot: '#C9A87C', hex: 0xc8a77a, roughness: 0.58, metalness: 0.04, cmd: '材质改成北美白橡原木' },
  { label: '胡桃深木', dot: '#5B3E2B', hex: 0x5b3e2b, roughness: 0.54, metalness: 0.05, cmd: '材质改成黑胡桃深木纹' },
  { label: '哑光灰', dot: '#6B7280', hex: 0x6b7280, roughness: 0.50, metalness: 0.08, cmd: '材质改成极简哑光灰' },
  { label: '侘寂灰褐', dot: '#B5A897', hex: 0xb5a897, roughness: 0.68, metalness: 0.02, cmd: '材质改成侘寂微水泥灰褐' },
  { label: '典雅黑', dot: '#282C34', hex: 0x282c34, roughness: 0.44, metalness: 0.12, cmd: '材质改成深邃炭黑木饰面' },
];

export const SHAPE_VISUAL_PRESETS = {
  cabinet: [
    {
      label: '博古架',
      tags: '禅意 宋式 新中式 中式 博古 开放 收纳 展示',
      cmd: '去掉玻璃改成博古架开放柜',
      svg: '<svg viewBox="0 0 96 60" width="96" height="60" aria-hidden="true"><rect x="10" y="6" width="76" height="48" rx="3" fill="#2A2018" stroke="#C8A26B" stroke-width="1.4"/><rect x="15" y="10" width="22" height="28" rx="1.5" fill="#463324" stroke="#9B7B54" stroke-width="0.9"/><rect x="40" y="10" width="20" height="14" rx="1.5" fill="#59402D" stroke="#C8A26B" stroke-width="0.9"/><rect x="40" y="27" width="20" height="11" rx="1.5" fill="#3B2A1E" stroke="#9B7B54" stroke-width="0.9"/><rect x="63" y="10" width="18" height="28" rx="1.5" fill="#463324" stroke="#9B7B54" stroke-width="0.9"/><circle cx="50" cy="17" r="3" fill="#D9BE8F" opacity="0.85"/><rect x="15" y="41" width="32" height="9" rx="1.5" fill="#6E5038" stroke="#C8A26B" stroke-width="0.9"/><rect x="50" y="41" width="31" height="9" rx="1.5" fill="#6E5038" stroke="#C8A26B" stroke-width="0.9"/><line x1="28" y1="45.5" x2="34" y2="45.5" stroke="#F3E3C2" stroke-width="1.3"/><line x1="62" y1="45.5" x2="68" y2="45.5" stroke="#F3E3C2" stroke-width="1.3"/></svg>',
    },
    {
      label: '玻璃柜',
      tags: '通透 玻璃 清玻 展示 轻盈 透光',
      cmd: '玻璃门改成无框清玻璃柜',
      svg: '<svg viewBox="0 0 96 60" width="96" height="60" aria-hidden="true"><rect x="12" y="6" width="72" height="48" rx="3" fill="#182532" stroke="#7DD3FC" stroke-width="1.3"/><rect x="16" y="10" width="30" height="40" rx="1.5" fill="rgba(125,211,252,0.16)" stroke="#BAE6FD" stroke-width="0.9"/><rect x="50" y="10" width="30" height="40" rx="1.5" fill="rgba(125,211,252,0.16)" stroke="#BAE6FD" stroke-width="0.9"/><line x1="18" y1="22" x2="78" y2="22" stroke="rgba(255,255,255,0.28)" stroke-width="1"/><line x1="18" y1="36" x2="78" y2="36" stroke="rgba(255,255,255,0.28)" stroke-width="1"/><polygon points="20,12 31,12 22,30 18,30" fill="rgba(255,255,255,0.12)"/><line x1="43" y1="25" x2="43" y2="33" stroke="#E2E8F0" stroke-width="1.5" stroke-linecap="round"/><line x1="53" y1="25" x2="53" y2="33" stroke="#E2E8F0" stroke-width="1.5" stroke-linecap="round"/></svg>',
    },
    {
      label: '极简柜',
      tags: '极简 现代 平板 对开 一门到顶 隐形',
      cmd: '改成极简平板对开门衣柜',
      svg: '<svg viewBox="0 0 96 60" width="96" height="60" aria-hidden="true"><rect x="12" y="6" width="72" height="48" rx="3" fill="#2A2D35" stroke="#9CA3AF" stroke-width="1.2"/><rect x="15" y="9" width="21" height="42" rx="1" fill="#3B3F4A" stroke="#6B7280" stroke-width="0.8"/><rect x="37.5" y="9" width="21" height="42" rx="1" fill="#424753" stroke="#6B7280" stroke-width="0.8"/><rect x="60" y="9" width="21" height="42" rx="1" fill="#3B3F4A" stroke="#6B7280" stroke-width="0.8"/><line x1="34" y1="24" x2="34" y2="35" stroke="#C8A26B" stroke-width="1.6" stroke-linecap="round"/><line x1="62" y1="24" x2="62" y2="35" stroke="#C8A26B" stroke-width="1.6" stroke-linecap="round"/></svg>',
    },
    {
      label: '抽屉柜',
      tags: '收纳 储物 抽屉 开放 展示 分区',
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

const EXTRA_LIBRARY_SHAPES = [
  {
    label: '格栅禅柜',
    tags: '通透 禅意 宋式 格栅 博古 中式 透光',
    cmd: '改成宋式竖向格栅半通透禅意柜',
    svg: '<svg viewBox="0 0 96 60" width="96" height="60" aria-hidden="true"><rect x="12" y="6" width="72" height="48" rx="3" fill="#2A2018" stroke="#C8A26B" stroke-width="1.3"/><rect x="16" y="10" width="28" height="40" fill="#3B2B1E" stroke="#9B7B54" stroke-width="0.8"/><line x1="21" y1="10" x2="21" y2="50" stroke="#C8A26B" stroke-width="1.2"/><line x1="27" y1="10" x2="27" y2="50" stroke="#C8A26B" stroke-width="1.2"/><line x1="33" y1="10" x2="33" y2="50" stroke="#C8A26B" stroke-width="1.2"/><line x1="39" y1="10" x2="39" y2="50" stroke="#C8A26B" stroke-width="1.2"/><rect x="48" y="10" width="32" height="19" rx="1.5" fill="#463324" stroke="#9B7B54" stroke-width="0.9"/><rect x="48" y="31" width="32" height="19" rx="1.5" fill="#59402D" stroke="#C8A26B" stroke-width="0.9"/></svg>',
  },
  {
    label: '悬浮壁龛',
    tags: '通透 极简 展示 壁龛 轻盈 灯带',
    cmd: '改成悬浮壁龛灯带展示柜',
    svg: '<svg viewBox="0 0 96 60" width="96" height="60" aria-hidden="true"><rect x="10" y="10" width="76" height="32" rx="3" fill="#1F242D" stroke="#C8A26B" stroke-width="1.3"/><rect x="14" y="13" width="68" height="2.5" rx="1" fill="#FDE68A"/><rect x="16" y="18" width="20" height="20" rx="1.5" fill="#2C3340" stroke="#9CA3AF" stroke-width="0.8"/><rect x="38" y="18" width="20" height="20" rx="1.5" fill="#2C3340" stroke="#9CA3AF" stroke-width="0.8"/><rect x="60" y="18" width="20" height="20" rx="1.5" fill="#2C3340" stroke="#9CA3AF" stroke-width="0.8"/></svg>',
  },
  {
    label: '通顶收纳柜',
    tags: '收纳 储物 抽屉 通顶 到顶 极简 多格',
    cmd: '改成一门到顶大容量分区收纳柜',
    svg: '<svg viewBox="0 0 96 60" width="96" height="60" aria-hidden="true"><rect x="12" y="4" width="72" height="52" rx="2" fill="#262930" stroke="#9CA3AF" stroke-width="1.2"/><rect x="15" y="7" width="20" height="34" rx="1" fill="#353A44" stroke="#6B7280" stroke-width="0.8"/><rect x="38" y="7" width="20" height="34" rx="1" fill="#3B404B" stroke="#6B7280" stroke-width="0.8"/><rect x="61" y="7" width="20" height="34" rx="1" fill="#353A44" stroke="#6B7280" stroke-width="0.8"/><rect x="15" y="43" width="32" height="10" rx="1" fill="#464C59" stroke="#C8A26B" stroke-width="0.8"/><rect x="49" y="43" width="32" height="10" rx="1" fill="#464C59" stroke="#C8A26B" stroke-width="0.8"/></svg>',
  },
  {
    label: '法式拱门柜',
    tags: '法式 轻奢 拱门 线条 玻璃 通透 浪漫',
    cmd: '改成法式轻奢双拱门展示柜',
    svg: '<svg viewBox="0 0 96 60" width="96" height="60" aria-hidden="true"><rect x="12" y="6" width="72" height="48" rx="3" fill="#2B2623" stroke="#D4B483" stroke-width="1.3"/><path d="M18 48 V22 a12 12 0 0 1 24 0 V48 Z" fill="rgba(229,201,155,0.12)" stroke="#D4B483" stroke-width="1.1"/><path d="M54 48 V22 a12 12 0 0 1 24 0 V48 Z" fill="rgba(229,201,155,0.12)" stroke="#D4B483" stroke-width="1.1"/><line x1="18" y1="30" x2="42" y2="30" stroke="#9B7B54" stroke-width="0.8"/><line x1="54" y1="30" x2="78" y2="30" stroke="#9B7B54" stroke-width="0.8"/></svg>',
  },
];

const SHAPE_SYNONYM_GROUPS = [
  ['通透', '透光', '玻璃', '清玻', '长虹', '展示'],
  ['禅意', '宋式', '新中式', '中式', '博古', '格栅', '茶台'],
  ['收纳', '储物', '抽屉', '通顶', '到顶', '多格', '容量'],
  ['极简', '平板', '隐形', '平墙', '简约', '一门到顶'],
  ['镜', '镜面', '镜柜', '6扇', '灯带', '除雾'],
  ['法式', '轻奢', '拱门', '线条', '浪漫'],
];

/**
 * Matches design-library SVG shape presets for a natural-language wish/feeling query.
 */
export function matchDesignLibraryShapes(kind = 'cabinet', queryText = '') {
  const base = SHAPE_VISUAL_PRESETS[kind] || SHAPE_VISUAL_PRESETS.cabinet;
  const q = String(queryText || '').trim();
  if (!q) return base;

  const pool = [...base];
  for (const extra of EXTRA_LIBRARY_SHAPES) {
    if (!pool.some((x) => x.label === extra.label)) pool.push(extra);
  }
  if (kind !== 'cabinet') {
    for (const cab of SHAPE_VISUAL_PRESETS.cabinet) {
      if (!pool.some((x) => x.label === cab.label)) pool.push(cab);
    }
  }

  const directTokens = new Set();
  for (const seg of q.split(/[\s,，、。;；]+/).filter(Boolean)) {
    directTokens.add(seg);
    for (let i = 0; i <= seg.length - 2; i += 1) {
      directTokens.add(seg.slice(i, i + 2));
    }
  }
  const synTokens = new Set();
  for (const grp of SHAPE_SYNONYM_GROUPS) {
    if (grp.some((kw) => q.includes(kw))) {
      grp.forEach((kw) => {
        if (!q.includes(kw)) synTokens.add(kw);
      });
    }
  }

  const scored = pool.map((item, idx) => {
    const hay = `${item.label} ${item.cmd} ${item.tags || ''}`;
    let score = base.includes(item) ? 1 : 0;
    for (const kw of directTokens) {
      if (item.label.includes(kw)) score += 8;
      else if (hay.includes(kw)) score += 4;
    }
    for (const kw of synTokens) {
      if (item.label.includes(kw)) score += 2;
      else if (hay.includes(kw)) score += 2;
    }
    return { item, score, idx };
  });

  scored.sort((a, b) => (b.score - a.score) || (a.idx - b.idx));
  return scored.slice(0, 4).map((x) => x.item);
}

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

function extractCustomCraftSpecs(customCraftNotes = []) {
  const reqTags = new Set();
  let extraMult = 1.0;
  for (const note of customCraftNotes) {
    const s = String(note || '');
    if (/不锈钢|金属|铁艺|黄铜|铝/.test(s)) { reqTags.add('metal'); extraMult = Math.max(extraMult, 1.34); }
    if (/防潮|防水|铝箔|湿区/.test(s)) { reqTags.add('moisture'); extraMult = Math.max(extraMult, 1.2); }
    if (/岩板|石材|大理石/.test(s)) { reqTags.add('stone'); extraMult = Math.max(extraMult, 1.3); }
    if (/实木|榫卯|胡桃|白橡/.test(s)) { reqTags.add('solid_wood'); extraMult = Math.max(extraMult, 1.28); }
    if (/烤漆|肤感|无痕/.test(s)) { reqTags.add('lacquer'); extraMult = Math.max(extraMult, 1.15); }
  }
  return { reqTags, extraMult };
}

/**
 * Computes candidate craft multiplier + rough budget range during design phase,
 * and ranks/prices trusted market suppliers once structure + crafts are confirmed.
 */
export function matchTrustedSuppliersForDesign({
  estBaseYuan = 4800,
  tierId = 'curated',
  selectedCrafts = ['flat_edge'],
  customCraftNotes = [],
  dims = {},
} = {}) {
  const tierObj = BRAND_SUPPLIER_CATALOG[tierId] || BRAND_SUPPLIER_CATALOG.curated;
  const craftObjs = CRAFT_PROCESS_CATALOG.filter((c) => selectedCrafts.includes(c.id));
  const craftMaxMult = craftObjs.length ? Math.max(...craftObjs.map((c) => c.mult)) : 1.0;
  const { reqTags, extraMult } = extractCustomCraftSpecs(customCraftNotes);
  craftObjs.forEach((c) => reqTags.add(c.tag));
  if (!reqTags.size) reqTags.add('wood');

  const craftMult = Math.max(craftMaxMult, extraMult);
  const volFactor = (dims.w && dims.h) ? Math.max(0.75, Math.min(1.6, ((dims.w * dims.h) / (1200 * 2400)))) : 1.0;
  const mid = Math.max(800, estBaseYuan) * tierObj.mult * craftMult * (0.7 + 0.3 * volFactor);
  const rangeLow = Math.round((mid * 0.86) / 100) * 100;
  const rangeHigh = Math.round((mid * 1.16) / 100) * 100;

  const ranked = MARKET_TRUSTED_SUPPLIERS.map((sup) => {
    let overlap = 0;
    for (const t of reqTags) if (sup.caps.includes(t)) overlap += 1;
    const tierBonus = sup.tierId === tierId ? 8 : 0;
    const capRatio = reqTags.size ? overlap / reqTags.size : 1;
    const trustScore = Math.min(99, Math.round(sup.trustBase * 0.65 + capRatio * 28 + tierBonus * 0.8));
    const exactYuan = Math.round((Math.max(800, estBaseYuan) * sup.mult * craftMult) / 100) * 100;
    const customTxt = customCraftNotes.length ? ` · 含${customCraftNotes.slice(0, 2).join('/')}` : '';
    return {
      ...sup,
      trustScore,
      exactYuan,
      planSummary: `${sup.board}${customTxt} · 工期 ${sup.leadDays}天`,
    };
  }).sort((a, b) => b.trustScore - a.trustScore);

  return {
    rangeLow,
    rangeHigh,
    craftMult: +craftMult.toFixed(2),
    reqTags: Array.from(reqTags),
    suppliers: ranked.slice(0, 4),
  };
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
    groupCount = 1,
    dims = { w: 1200, d: 500, h: 2400 },
    matLabel = '黑胡桃',
    styleLabel = '新中式',
    supplierTierId = 'curated',
    activeBrand = '',
    estYuan = 4800,
    showPrice = true,
    vlxScore = 88,
    tailoredMats = [],
    moodboardSwatches = [],
    kelvin = 3500,
    finchInfo = null,
    evoProfile = null,
    agentAdvice = null,
    designConfirmed = false,
    selectedCrafts = ['flat_edge'],
    customCraftNotes = [],
    shapeQuery = '',
    canUndo = false,
    sidesCollapsed = false,
  } = state;

  const tierObj = BRAND_SUPPLIER_CATALOG[supplierTierId] || BRAND_SUPPLIER_CATALOG.curated;
  const estBase = Math.max(800, Math.round(Number(estYuan || 4800) / (tierObj.mult || 1)));
  const quoteMatch = matchTrustedSuppliersForDesign({
    estBaseYuan: estBase,
    tierId: tierObj.id,
    selectedCrafts,
    customCraftNotes,
    dims,
  });
  const topMatched = quoteMatch.suppliers[0];
  const shownBrand = activeBrand || topMatched?.brand || tierObj.brand;
  const shortBrandDisplay = shownBrand.slice(0, 4);
  const shapes = matchDesignLibraryShapes(kind, shapeQuery);
  const exactActiveYuan = topMatched?.exactYuan || estYuan;
  const matPool = (tailoredMats.length ? tailoredMats : QUICK_COLOR_PALETTES).slice(0, 6);

  if (bottomInfoEl) {
    const priceTxt = showPrice
      ? (designConfirmed
        ? `${shortBrandDisplay} ¥${Number(exactActiveYuan).toLocaleString('en-US')}`
        : `估价 ${fmtShortYuan(quoteMatch.rangeLow)}~${fmtShortYuan(quoteMatch.rangeHigh)}`)
      : '报价已隐藏';
    const rawStorage = Number(finchInfo?.liveKpis?.storageM3 ?? 2.4);
    const aislePen = Number(finchInfo?.aisleViolations ?? 0) * 6;
    const spaceUtilPct = Math.max(68, Math.min(94, Math.round(74 + rawStorage * 3.8 - aislePen)));
    const daylightScore = Math.max(60, Math.min(98, Math.round(Number(finchInfo?.liveKpis?.daylightPct ?? 82))));
    const swatchDots = (moodboardSwatches.length
      ? moodboardSwatches
      : ['#5B3E2B', '#C2A882', '#EAE0D2', '#383C42', '#9CA3AF']
    ).slice(0, 5).map((hx) => `<span class="ghud-temp-inline" style="background:${esc(hx)};" title="${esc(hx)}"></span>`).join('');
    const adviceTxt = agentAdvice?.headline ? String(agentAdvice.headline).slice(0, 26) : '体块与动线均衡';

    bottomInfoEl.innerHTML = `
      <span class="ctx-info-pill">${esc(floor)} · 整体风格 ${esc(styleLabel)}</span>
      <span class="ctx-info-pill mono">环境配比 ${Math.round(Number(vlxScore || 0))}%</span>
      <span class="ctx-info-pill mono">空间利用 ${spaceUtilPct}%</span>
      <span class="ctx-info-pill mono">光照 ${daylightScore}% · ${Math.round(Number(kelvin || 3500))}K</span>
      <span class="ctx-info-pill">材质温度 ${swatchDots}</span>
      <span class="ctx-info-pill mono">构件 ${Math.max(1, Number(groupCount || 1))}件</span>
      <span class="ctx-info-pill price mono">${esc(priceTxt)}</span>
      <span class="ctx-info-pill" title="${esc(agentAdvice?.planAdvice || adviceTxt)}">建议：${esc(adviceTxt)}</span>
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

  const pct = Math.max(0, Math.min(100, Number(vlxScore || 0)));
  const radius = 19;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = (circumference * (1 - pct / 100)).toFixed(1);
  const ringColor = pct >= 85 ? '#34D399' : (pct >= 70 ? '#C8A26B' : '#F87171');

  if (leftEl) {
    const styleCards = STYLE_CARD_PRESETS.map((st, i) => {
      const isFavStyle = evoProfile?.topStyle && st.name === evoProfile.topStyle;
      return `
      <button type="button" class="ghud-style-card" data-style-idx="${i}" title="${esc(st.name)}${isFavStyle ? ' · 懂你偏好' : ''}">
        <div class="ghud-style-vignette">${buildStyleVignetteSvg(st)}</div>
        <b>${esc(st.name)}${isFavStyle ? ' <small style="color:#C8A26B;font-size:9px;">懂你</small>' : ''}</b>
      </button>
    `;
    }).join('');

    const colorCards = QUICK_COLOR_PALETTES.map((c, i) => `
      <button type="button" class="ghud-mat-tile" data-color-idx="${i}" title="${esc(c.label)}">
        <span class="ghud-mat-swatch" style="background:radial-gradient(circle at 30% 25%, rgba(255,255,255,0.28), transparent 55%), ${esc(c.dot)};"></span>
        <span>${esc(c.label)}</span>
      </button>
    `).join('');

    leftEl.innerHTML = `
      <div class="ghud-card">
        <div class="ghud-head">
          <span class="ghud-head-title">${ICON.cube} 外观造型 · 风格 · 颜色</span>
          <span class="ghud-tag">${esc(friendlyName)}</span>
        </div>
        <div class="ghud-sec">
          <div class="ghud-title">换个样子</div>
          <div class="ghud-craft-input-row">
            <input type="text" data-shape-query value="${esc(shapeQuery)}" placeholder="描述想要的款式，如：通透禅意、收纳多" />
            <button type="button" class="ghud-mini-btn accent" data-hud-act="search-shapes" style="flex:0 0 auto;padding:4px 8px;">匹配</button>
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
        <div class="ghud-divider"></div>
        <div class="ghud-sec">
          <div class="ghud-head" style="padding-bottom:4px;border-bottom:none;">
            <span class="ghud-title">换个风格</span>
            <span class="ghud-tag">${esc(styleLabel)}</span>
          </div>
          <div class="ghud-style-grid">${styleCards}</div>
        </div>
        <div class="ghud-divider"></div>
        <div class="ghud-sec">
          <div class="ghud-head" style="padding-bottom:4px;border-bottom:none;">
            <span class="ghud-title">换个颜色</span>
            <span class="ghud-tag mono" title="${esc(evoProfile?.line || '智能颜值打分')}">${evoProfile?.badge ? `${esc(evoProfile.badge)} · ` : ''}${pct}分</span>
          </div>
          <div class="ghud-mat-grid">${colorCards}</div>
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
        </div>
      </div>
    `;
    leftEl.classList.toggle('open', !sidesCollapsed);

    const submitShapeQuery = () => {
      const inp = leftEl.querySelector('[data-shape-query]');
      const val = (inp?.value ?? '').trim();
      actions.onShapeQuery?.(val);
    };
    leftEl.querySelector('[data-hud-act="search-shapes"]')?.addEventListener('click', (ev) => {
      ev.stopPropagation();
      submitShapeQuery();
    });
    leftEl.querySelector('[data-shape-query]')?.addEventListener('keydown', (ev) => {
      ev.stopPropagation();
      if (ev.key === 'Enter') submitShapeQuery();
    });
    leftEl.querySelectorAll('[data-shape-idx]').forEach((b) => {
      b.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const sp = shapes[Number(b.dataset.shapeIdx)];
        if (sp) actions.onShape?.(sp);
      });
    });
    leftEl.querySelectorAll('[data-style-idx]').forEach((b) => {
      b.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const st = STYLE_CARD_PRESETS[Number(b.dataset.styleIdx)];
        if (st) actions.onStyle?.(st);
      });
    });
    leftEl.querySelectorAll('[data-color-idx]').forEach((b) => {
      b.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const c = QUICK_COLOR_PALETTES[Number(b.dataset.colorIdx)];
        if (c) actions.onMaterial?.(c);
      });
    });
    leftEl.querySelector('[data-hud-act="harmony"]')?.addEventListener('click', (ev) => {
      ev.stopPropagation();
      actions.onHarmony?.();
    });
  }

  if (rightEl) {
    const matCards = matPool.map((m, i) => `
      <button type="button" class="ghud-mat-tile" data-mat-idx="${i}" title="${esc(m.label)}">
        <span class="ghud-mat-swatch" style="background:radial-gradient(circle at 30% 25%, rgba(255,255,255,0.28), transparent 55%), ${esc(m.dot || '#C8A96E')};"></span>
        <span>${esc(m.label)}</span>
      </button>
    `).join('');

    const tierTabs = Object.values(BRAND_SUPPLIER_CATALOG).map((t) => {
      const m = matchTrustedSuppliersForDesign({
        estBaseYuan: estBase,
        tierId: t.id,
        selectedCrafts,
        customCraftNotes,
        dims,
      });
      const active = t.id === tierObj.id;
      const isFavTier = evoProfile?.topTier && t.id === evoProfile.topTier;
      const rangeCell = `${Math.round(m.rangeLow / 100) / 10}-${Math.round(m.rangeHigh / 100) / 10}k`;
      return `
        <button type="button" class="ghud-tier-tab ${active ? 'active' : ''}" data-tier-id="${t.id}" title="${esc(t.shortLabel)}工艺档位估价区间${isFavTier ? ' · 懂你' : ''}">
          <span>${esc(t.shortLabel)}${isFavTier ? '·懂你' : ''}</span>
          <b class="mono">${showPrice ? rangeCell : '—'}</b>
        </button>
      `;
    }).join('');

    const craftChips = CRAFT_PROCESS_CATALOG.map((c) => {
      const on = selectedCrafts.includes(c.id);
      return `
        <button type="button" class="ghud-craft-chip ${on ? 'active' : ''}" data-craft-id="${c.id}" title="可用工艺：${esc(c.label)} (${esc(c.approxNote)})">
          <span>${esc(c.label)}</span>
          <small class="mono">${esc(c.approxNote)}</small>
        </button>
      `;
    }).join('');

    const customNotesHtml = customCraftNotes.length
      ? `<div class="ghud-action-row" style="flex-wrap:wrap;">${customCraftNotes.map((n, ni) => `<span class="ghud-trust-tag" data-rm-craft="${ni}" title="点击移除">${esc(n)} ×</span>`).join('')}</div>`
      : '';

    const linkedOn = Boolean(finchInfo?.linkedUnitsEnabled);

    const craftCardHtml = !designConfirmed
      ? `
        <div class="ghud-card">
          <div class="ghud-head">
            <span class="ghud-head-title">${ICON.tag} 工艺与预算区间</span>
            <span class="ghud-tag">未定稿</span>
          </div>
          <div class="ghud-price-hero">
            <b class="mono">${showPrice ? `${fmtShortYuan(quoteMatch.rangeLow)} ~ ${fmtShortYuan(quoteMatch.rangeHigh)}` : '已隐藏'}</b>
            <span>大致区间</span>
          </div>
          <div class="ghud-tier-tabs">${tierTabs}</div>
          <div class="ghud-title">可选建造工艺</div>
          <div class="ghud-craft-grid">${craftChips}</div>
          <div class="ghud-craft-input-row">
            <input type="text" data-craft-input placeholder="输入工艺，如：台面用不锈钢" />
            <button type="button" class="ghud-mini-btn accent" data-hud-act="add-custom-craft" style="flex:0 0 auto;padding:4px 8px;">添加</button>
          </div>
          ${customNotesHtml}
          <button type="button" class="ghud-harmony-btn" data-hud-act="confirm-design-match" style="width:100%;">确定方案 · 匹配可信供应商</button>
        </div>
      `
      : `
        <div class="ghud-card">
          <div class="ghud-head">
            <span class="ghud-head-title">${ICON.tag} 可信供应商精算</span>
            <button type="button" class="ghud-mini-btn" data-hud-act="reopen-design" style="flex:0 0 auto;padding:2px 7px;">改工艺</button>
          </div>
          <div class="ghud-price-hero">
            <b class="mono">${showPrice ? `¥${Number(exactActiveYuan).toLocaleString('en-US')}` : '已隐藏'}</b>
            <span>${esc(shortBrandDisplay)} · 已定稿</span>
          </div>
          <div class="ghud-brand-grid">
            ${quoteMatch.suppliers.map((item) => {
              const isActive = shownBrand === item.brand;
              return `
                <button type="button" class="ghud-brand-card ${isActive ? 'active' : ''}" data-peer-brand="${esc(item.brand)}" data-peer-board="${esc(item.board)}" data-peer-days="${item.leadDays}" title="${esc(item.planSummary)}">
                  <div class="ghud-brand-top">
                    <span class="ghud-crest">${esc(item.crest)}</span>
                    ${buildShowroomSwatchSvg(item.swatch)}
                  </div>
                  <div class="ghud-brand-foot">
                    <b>${esc(item.shortBrand)} <small style="color:#6EE7B7;">${item.trustScore}%</small></b>
                    <small class="mono">${showPrice ? fmtShortYuan(item.exactYuan) : `${item.trustScore}%`}</small>
                  </div>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      `;

    const savedOpts = finchInfo?.savedOptions || { A: null, B: null };
    const savedVers = Array.isArray(finchInfo?.savedVersions) ? finchInfo.savedVersions.slice(0, 3) : [];
    const optDiff = finchInfo?.optionDiff || null;
    let diffText = '';
    if (optDiff) {
      const db = Number(optDiff.deltaBudget || 0);
      if (db < 0) diffText = `B比A省 ¥${Math.abs(db).toLocaleString('en-US')}`;
      else if (db > 0) diffText = `B比A多 ¥${db.toLocaleString('en-US')}`;
      else diffText = 'A 与 B 同价';
    }

    rightEl.innerHTML = `
      <div class="ghud-card">
        <div class="ghud-head">
          <span class="ghud-head-title">${ICON.palette} 可选材质</span>
          <span class="ghud-tag">${esc(matLabel)}</span>
        </div>
        <div class="ghud-mat-grid">${matCards}</div>
      </div>
      ${craftCardHtml}
      <div class="ghud-card">
        <div class="ghud-head">
          <span class="ghud-head-title">${ICON.spark} 方案对比</span>
          <span class="ghud-tag">${designConfirmed ? '已定稿' : '设计中'}</span>
        </div>
        <button type="button" class="ghud-mini-btn ${linkedOn ? 'active' : ''}" data-hud-act="toggle-linked">${ICON.link} 同款一起换 · ${linkedOn ? '开' : '关'}</button>
        <div class="ghud-action-row">
          <button type="button" class="ghud-mini-btn" data-save-opt="A">存A</button>
          <button type="button" class="ghud-mini-btn" data-save-opt="B">存B</button>
          ${savedOpts.A ? '<button type="button" class="ghud-mini-btn sky" data-load-opt="A">看A</button>' : ''}
          ${savedOpts.B ? '<button type="button" class="ghud-mini-btn accent" data-load-opt="B">看B</button>' : ''}
        </div>
        ${savedVers.length ? `
          <div class="ghud-action-row" style="flex-wrap:wrap;">
            ${savedVers.map((v) => `<button type="button" class="ghud-mini-btn" data-restore-ver="${esc(v.id)}" title="一键还原至 ${esc(v.versionTag)} · ${esc(v.label)} (${esc(v.summary || '')})" style="flex:0 1 auto;padding:4px 7px;">还原 ${esc(v.versionTag)}</button>`).join('')}
          </div>
        ` : ''}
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

    rightEl.querySelectorAll('[data-mat-idx]').forEach((b) => {
      b.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const m = matPool[Number(b.dataset.matIdx)];
        if (m) actions.onMaterial?.(m);
      });
    });
    rightEl.querySelectorAll('[data-tier-id]').forEach((b) => {
      b.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const t = BRAND_SUPPLIER_CATALOG[b.dataset.tierId];
        if (t) actions.onSupplierTier?.(t);
      });
    });
    rightEl.querySelectorAll('[data-craft-id]').forEach((b) => {
      b.addEventListener('click', (ev) => {
        ev.stopPropagation();
        actions.onToggleCraft?.(b.dataset.craftId);
      });
    });
    const submitCustomCraft = () => {
      const inp = rightEl.querySelector('[data-craft-input]');
      const val = inp?.value?.trim();
      if (val) actions.onAddCustomCraft?.(val);
    };
    rightEl.querySelector('[data-hud-act="add-custom-craft"]')?.addEventListener('click', (ev) => {
      ev.stopPropagation();
      submitCustomCraft();
    });
    rightEl.querySelector('[data-craft-input]')?.addEventListener('keydown', (ev) => {
      ev.stopPropagation();
      if (ev.key === 'Enter') submitCustomCraft();
    });
    rightEl.querySelector('[data-hud-act="confirm-design-match"]')?.addEventListener('click', (ev) => {
      ev.stopPropagation();
      actions.onConfirmDesignMatch?.(quoteMatch);
    });
    rightEl.querySelector('[data-hud-act="reopen-design"]')?.addEventListener('click', (ev) => {
      ev.stopPropagation();
      actions.onReopenDesign?.();
    });
    rightEl.querySelectorAll('[data-rm-craft]').forEach((b) => {
      b.addEventListener('click', (ev) => {
        ev.stopPropagation();
        actions.onRemoveCustomCraft?.(Number(b.dataset.rmCraft));
      });
    });
    rightEl.querySelectorAll('[data-peer-brand]').forEach((b) => {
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
    rightEl.querySelector('[data-hud-act="toggle-linked"]')?.addEventListener('click', (ev) => {
      ev.stopPropagation();
      actions.onToggleLinkedUnits?.();
    });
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
    rightEl.querySelectorAll('[data-restore-ver]').forEach((b) => {
      b.addEventListener('click', (ev) => {
        ev.stopPropagation();
        actions.onRestoreVersion?.(b.dataset.restoreVer);
      });
    });
    rightEl.querySelector('[data-hud-act="accept-skill-advice"]')?.addEventListener('click', (ev) => {
      ev.stopPropagation();
      actions.onAcceptSkillAdvice?.(agentAdvice);
    });
  }
}
