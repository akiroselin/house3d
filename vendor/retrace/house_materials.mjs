/**
 * Shared Whole-House 28 Real Materials & 13 Room Moodboards (温度板) for studio.html & materials.html (opt150)
 * Reads live custom moodboard edits from localStorage key 'house3d_moodboards_v3_real3d'.
 */

export const HOUSE_MAT_CATS = ['全部', '木作', '石材', '柜体', '墙地', '金属', '织物', '编织', '玻璃', '饰面'];

export const HOUSE_MATERIALS = [
  { key: 'celadon_stone', name: '宋式青白玉大理石', shortName: '青白玉', cat: '石材', hex: '#CFD6CE', rough: 0.26, metal: 0.04, rate: 2150, vis: 4, touch: 2, soft: 0, gloss: 7, use: '1F 客餐厅地面、拼花' },
  { key: 'aqua_glass', name: '流水碧波夹胶玻璃', shortName: '碧波玻', cat: '玻璃', hex: '#88C4C4', rough: 0.14, metal: 0.12, rate: 2380, vis: 3, touch: 2, soft: 0, gloss: 9, use: '下沉花园流水踏步' },
  { key: 'fluted_oak', name: '弧拱雕刻橡木格栅', shortName: '橡木栅', cat: '木作', hex: '#BA9668', rough: 0.56, metal: 0.02, rate: 1780, vis: 7, touch: 6, soft: 2, gloss: 3, use: '次卧开放柜、床头格栅' },
  { key: 'oak', name: '自然暖白橡木', shortName: '白橡木', cat: '木作', hex: '#C8A97E', rough: 0.58, metal: 0.02, rate: 1450, vis: 7, touch: 6, soft: 1, gloss: 3, use: '卧室地板、定制柜体' },
  { key: 'walnut', name: '宋氏北美黑胡桃', shortName: '黑胡桃', cat: '木作', hex: '#5C4033', rough: 0.52, metal: 0.04, rate: 1850, vis: 7, touch: 6, soft: 1, gloss: 4, use: '餐桌椅、主卧大床、博古架' },
  { key: 'marble', name: '鱼肚白与透光玉石', shortName: '鱼肚白', cat: '石材', hex: '#EDEAE3', rough: 0.18, metal: 0.04, rate: 2200, vis: 4, touch: 2, soft: 0, gloss: 8, use: 'B2 地面、发光水滴背板' },
  { key: 'travertine', name: '米黄洞石与莱姆石', shortName: '米洞石', cat: '石材', hex: '#D8C8AE', rough: 0.72, metal: 0.02, rate: 1620, vis: 6, touch: 3, soft: 0, gloss: 2, use: '下沉花园墙面、玄关景墙' },
  { key: 'water_ripple', name: '15cm空心水波纹岩板', shortName: '水波岩', cat: '石材', hex: '#949CA4', rough: 0.38, metal: 0.08, rate: 1940, vis: 3, touch: 2, soft: 0, gloss: 6, use: 'B2 挑空电视背景墙' },
  { key: 'ink_marble', name: '水墨大理石与玄武岩', shortName: '水墨石', cat: '石材', hex: '#3D4249', rough: 0.24, metal: 0.06, rate: 2100, vis: 2, touch: 2, soft: 0, gloss: 7, use: '旋转楼梯踏步、水景池底' },
  { key: 'sintered_stone', name: '抗污哑光岩板', shortName: '哑岩板', cat: '石材', hex: '#8E8B84', rough: 0.52, metal: 0.04, rate: 1480, vis: 3, touch: 2, soft: 0, gloss: 5, use: '厨房台面、岛台底座' },
  { key: 'lacquer_weave', name: 'CNC白色篮纹雕刻漆', shortName: '篮纹漆', cat: '柜体', hex: '#ECE9E2', rough: 0.48, metal: 0.02, rate: 1650, vis: 4, touch: 5, soft: 1, gloss: 3, use: '1F 餐厅餐边柜门板' },
  { key: 'matte_white', name: '肤感哑光白烤漆', shortName: '哑光白', cat: '柜体', hex: '#F0EDE8', rough: 0.68, metal: 0.00, rate: 1220, vis: 4, touch: 5, soft: 1, gloss: 2, use: 'B1 整墙书柜、1F 隐形门' },
  { key: 'gloss_cream', name: '白影木与高光奶白', shortName: '白影木', cat: '柜体', hex: '#E8E0D4', rough: 0.22, metal: 0.04, rate: 1580, vis: 5, touch: 5, soft: 1, gloss: 7, use: '2F 主卧床尾柜、B2 高柜' },
  { key: 'concrete', name: '暖灰建筑微水泥', shortName: '微水泥', cat: '墙地', hex: '#A59E94', rough: 0.82, metal: 0.02, rate: 1180, vis: 4, touch: 4, soft: 1, gloss: 2, use: '雕塑壁炉、波浪天花、墙面' },
  { key: 'gold_leaf', name: '岭南手工金箔与木雕', shortName: '手工金', cat: '金属', hex: '#D4AC4B', rough: 0.26, metal: 0.88, rate: 3200, vis: 8, touch: 3, soft: 0, gloss: 8, use: '壁炉梅花壁画、盘凤藻井' },
  { key: 'champagne_tube', name: '香槟金拉丝铝管', shortName: '香槟铝', cat: '金属', hex: '#CBB187', rough: 0.30, metal: 0.82, rate: 2180, vis: 6, touch: 2, soft: 0, gloss: 7, use: 'B2 悬挑铝管红酒架' },
  { key: 'brass', name: '拉丝香槟黄铜', shortName: '拉丝铜', cat: '金属', hex: '#C8A96E', rough: 0.24, metal: 0.88, rate: 2450, vis: 6, touch: 1, soft: 0, gloss: 9, use: '灯具、金属拉手、收边条' },
  { key: 'black_metal', name: '古铜黑钢与极窄黑铝', shortName: '黑古铜', cat: '金属', hex: '#303238', rough: 0.38, metal: 0.78, rate: 1960, vis: 2, touch: 1, soft: 0, gloss: 5, use: '楼梯钢梁、极窄门窗框' },
  { key: 'glass', name: '超白清玻与夹丝玻璃', shortName: '夹丝玻', cat: '玻璃', hex: '#A7BAC6', rough: 0.10, metal: 0.22, rate: 1920, vis: 2, touch: 2, soft: 0, gloss: 10, use: '无框玻璃柜门、栏板、镜柜' },
  { key: 'boucle', name: '燕麦羊羔绒圈圈纱', shortName: '羊羔绒', cat: '织物', hex: '#E3DDD2', rough: 0.94, metal: 0.00, rate: 1380, vis: 8, touch: 10, soft: 10, gloss: 0, use: '1F 客厅模块主沙发' },
  { key: 'linen', name: '天然燕麦竹节亚麻', shortName: '竹节麻', cat: '织物', hex: '#D8CEBD', rough: 0.86, metal: 0.00, rate: 1120, vis: 6, touch: 7, soft: 7, gloss: 1, use: '卧室床品、餐厅卡座、窗帘' },
  { key: 'velvet', name: '鼠尾草绿丝绒与苔绿', shortName: '鼠尾草', cat: '织物', hex: '#6E8274', rough: 0.78, metal: 0.02, rate: 1520, vis: 5, touch: 8, soft: 9, gloss: 4, use: 'B2 弧形沙发、床尾搭毯' },
  { key: 'seagrass', name: '几何编织毯与席面', shortName: '海草席', cat: '编织', hex: '#B9A688', rough: 0.88, metal: 0.00, rate: 980, vis: 7, touch: 7, soft: 5, gloss: 2, use: '2F 榻榻米席面、客厅地毯' },
  { key: 'rattan', name: '六向天然藤编', shortName: '天然藤', cat: '编织', hex: '#C49F6E', rough: 0.74, metal: 0.00, rate: 1360, vis: 7, touch: 6, soft: 3, gloss: 4, use: '透气柜门、新中式屏风' },
  { key: 'suede', name: '暖琥珀麂皮绒', shortName: '麂皮绒', cat: '织物', hex: '#9D6A44', rough: 0.88, metal: 0.00, rate: 1680, vis: 9, touch: 8, soft: 8, gloss: 1, use: '衣帽间抽屉内衬、单椅' },
  { key: 'straw_sun', name: '放射纹麦秸秆镶嵌', shortName: '放射秸', cat: '饰面', hex: '#C6A052', rough: 0.42, metal: 0.14, rate: 2680, vis: 8, touch: 7, soft: 2, gloss: 6, use: '端景柜门、艺术背景' },
  { key: 'straw_diamond', name: '菱格纹麦秸秆镶嵌', shortName: '菱格秸', cat: '饰面', hex: '#B8944C', rough: 0.44, metal: 0.12, rate: 2560, vis: 8, touch: 7, soft: 2, gloss: 6, use: '护墙饰面、餐边柜' },
  { key: 'shagreen', name: '鲛皮颗粒浮雕砖', shortName: '鲛皮砖', cat: '饰面', hex: '#636970', rough: 0.45, metal: 0.08, rate: 1740, vis: 4, touch: 3, soft: 1, gloss: 6, use: '卫浴湿区、吧台立面' },
];

const SLOT_LABELS = {
  floor: '地面',
  wall: '墙顶',
  feature: '主背景',
  sofa: '床/沙发',
  textile: '布艺',
  rug: '地毯/席面',
  cabinet: '定制柜',
  accent: '石玉点缀',
  metal: '五金',
  other: '玻璃/水景',
};

const sw = (mat, slot, share, note) => ({
  mat,
  slot,
  slotLabel: SLOT_LABELS[slot] || slot,
  share,
  note,
});

export const HOUSE_MOODBOARDS = [
  {
    roomId: 'room-b2-entry', floor: 'B2', name: '玄关门厅', kind: 'circulation',
    swatches: [
      sw('marble', 'floor', 34, 'B2 全层鱼肚白大理石通铺'),
      sw('oak', 'cabinet', 28, '十字斜切橡木悬浮鞋柜'),
      sw('concrete', 'wall', 22, '防潮暖灰微水泥墙面'),
      sw('sintered_stone', 'accent', 10, '石狮子与理石基座'),
      sw('brass', 'metal', 6, '24V 暖光灯槽与黄铜收口'),
    ],
  },
  {
    roomId: 'room-b2-living', floor: 'B2', name: '挑空地下客厅', kind: 'living',
    swatches: [
      sw('marble', 'floor', 30, '鱼肚白大理石大板'),
      sw('water_ripple', 'feature', 22, '15cm空心水波纹岩板墙'),
      sw('velvet', 'sofa', 20, '鼠尾草绿丝绒弧形沙发'),
      sw('concrete', 'wall', 16, '双层挑空暖灰微水泥'),
      sw('seagrass', 'rug', 8, '暖米天然剑麻编织毯'),
      sw('celadon_stone', 'accent', 4, '青玉绿理石边几'),
    ],
  },
  {
    roomId: 'room-b2-wine', floor: 'B2', name: '品酒与高柜区', kind: 'lounge',
    swatches: [
      sw('marble', 'floor', 28, '鱼肚白大理石地面'),
      sw('champagne_tube', 'feature', 26, '香槟金拉丝铝管悬挑酒架'),
      sw('gloss_cream', 'cabinet', 24, '高光奶白配炭黑三联高柜'),
      sw('glass', 'other', 14, '灰茶钢化玻璃柜门与镜柜'),
      sw('black_metal', 'metal', 8, '极窄黑铝门框与拉手'),
    ],
  },
  {
    roomId: 'room-b1-study', floor: 'B1', name: '夹层书房', kind: 'study',
    swatches: [
      sw('matte_white', 'cabinet', 34, '北墙5.11m闭门哑光白书柜'),
      sw('oak', 'floor', 28, 'B1 夹层暖白橡木地板'),
      sw('fluted_oak', 'feature', 16, '斜倾透光木皮展示灯龛'),
      sw('concrete', 'wall', 14, '超薄夹层微水泥墙顶'),
      sw('glass', 'other', 8, '挑空区超白夹胶玻璃护栏'),
    ],
  },
  {
    roomId: 'room-b1-stair', floor: 'B1', name: '双旋转楼梯井', kind: 'circulation',
    swatches: [
      sw('ink_marble', 'floor', 34, '水墨大理石弧形踏步'),
      sw('black_metal', 'metal', 26, 'Q345B古铜黑钢弧形主脊梁'),
      sw('glass', 'other', 20, '热弯超白双层玻璃扶手'),
      sw('concrete', 'wall', 15, '圆形楼板与微水泥井壁'),
      sw('brass', 'accent', 5, '楼梯井拉丝黄铜艺术灯'),
    ],
  },
  {
    roomId: 'room-b1-garden', floor: 'B1', name: '下沉流水玻璃花园', kind: 'lounge',
    swatches: [
      sw('aqua_glass', 'other', 28, '对称斜向38°流水玻璃踏步'),
      sw('travertine', 'wall', 26, '米黄莱姆石与洞石景墙'),
      sw('ink_marble', 'floor', 20, '玄武深灰板岩水道底石'),
      sw('fluted_oak', 'feature', 14, '户外红雪松防腐木平台'),
      sw('velvet', 'accent', 12, '太湖石造景、翠竹与青苔'),
    ],
  },
  {
    roomId: 'room-1f-living', floor: '1F', name: '1F 客厅', kind: 'living',
    swatches: [
      sw('celadon_stone', 'floor', 30, '宋式青白玉大理石地面'),
      sw('concrete', 'wall', 22, '雕塑微水泥壁炉与波浪天花'),
      sw('boucle', 'sofa', 18, '燕麦羊羔绒围合主沙发'),
      sw('gold_leaf', 'feature', 12, '壁炉内嵌岭南手工金箔壁画'),
      sw('seagrass', 'rug', 12, '客厅中心放射黑白编织毯'),
      sw('marble', 'accent', 6, '鱼肚白地台与电视矮柜'),
    ],
  },
  {
    roomId: 'room-1f-dining', floor: '1F', name: '1F 餐厅', kind: 'dining',
    swatches: [
      sw('celadon_stone', 'floor', 28, '宋式青白玉大理石地面'),
      sw('lacquer_weave', 'cabinet', 22, 'CNC白色篮纹雕刻漆餐边柜'),
      sw('walnut', 'sofa', 18, '宋氏黑胡桃餐桌与官帽椅'),
      sw('gold_leaf', 'feature', 12, '立体金丝木雕盘凤藻井'),
      sw('linen', 'textile', 12, '45cm燕麦竹节亚麻卡座'),
      sw('glass', 'other', 8, '金丝夹胶艺术玻璃柜门'),
    ],
  },
  {
    roomId: 'room-1f-kitchen', floor: '1F', name: '1F 厨房', kind: 'dining',
    swatches: [
      sw('matte_white', 'cabinet', 34, '肤感哑光白无拉手吊地柜'),
      sw('sintered_stone', 'feature', 26, '48cm减薄抗污岩板灶台岛台'),
      sw('celadon_stone', 'floor', 24, '防滑柔光青白石纹地砖'),
      sw('travertine', 'wall', 10, '米黄洞石防溅墙面'),
      sw('black_metal', 'metal', 6, '黑钛嵌入式蒸烤高柜'),
    ],
  },
  {
    roomId: 'room-1f-foyer', floor: '1F', name: '1F 玄关客卫', kind: 'circulation',
    swatches: [
      sw('matte_white', 'wall', 36, '纯白帕斯卡曲面护墙隐形门'),
      sw('celadon_stone', 'floor', 28, '青白玉与中心原石拼花'),
      sw('travertine', 'feature', 16, '米黄洞石入户端景台'),
      sw('glass', 'other', 14, '通风采光井双面落地窗'),
      sw('black_metal', 'metal', 6, '断桥极窄黑铝窗框'),
    ],
  },
  {
    roomId: 'room-2f-mbr', floor: '2F', name: '2F 主卧套房', kind: 'bedroom',
    swatches: [
      sw('oak', 'floor', 28, '自然暖白橡木宽板地板'),
      sw('fluted_oak', 'feature', 22, '流水曲线木影发光床头墙'),
      sw('gloss_cream', 'cabinet', 20, '内凹弧形白影木床尾柜'),
      sw('linen', 'sofa', 18, '宋代实木大床与亚麻床品'),
      sw('velvet', 'textile', 8, '鼠尾草绿床尾搭毯'),
      sw('brass', 'metal', 4, '拉丝香槟金床头吊灯'),
    ],
  },
  {
    roomId: 'room-2f-northbed', floor: '2F', name: '2F 次卧', kind: 'bedroom',
    swatches: [
      sw('fluted_oak', 'cabinet', 26, '对称内凹弧拱橡木开放柜'),
      sw('oak', 'floor', 26, '自然暖白橡木卧室地板'),
      sw('marble', 'accent', 14, '中心水滴形雪花白透光玉石'),
      sw('concrete', 'wall', 14, '双层圆弧发光灯槽与米灰墙'),
      sw('linen', 'sofa', 14, '燕麦亚麻软包床与衣柜'),
      sw('brass', 'metal', 6, '拉丝黄铜小鸟台灯与壁灯'),
    ],
  },
  {
    roomId: 'room-2f-wic', floor: '2F', name: '衣帽间与榻榻米', kind: 'bedroom',
    swatches: [
      sw('oak', 'cabinet', 34, '光学木影衣柜与榻榻米地台'),
      sw('glass', 'other', 24, '无框玻璃门、三门镜柜'),
      sw('oak', 'floor', 22, '2F 通铺浅暖橡木地板'),
      sw('seagrass', 'rug', 12, '天然海草榻榻米席面'),
      sw('black_metal', 'metal', 8, '古铜黑铝框与抽屉拉手'),
    ],
  },
];

const MAT_MAP = new Map(HOUSE_MATERIALS.map((m) => [m.key, m]));
const MOODBOARD_LS_KEY = 'house3d_moodboards_v3_real3d';
const KELVIN_VIS_OFFSET = { 5600: -0.8, 4000: 0, 2700: 1.2 };

export function findHouseMaterial(key) {
  return MAT_MAP.get(key) || MAT_MAP.get('oak');
}

export function loadMergedMoodboards() {
  const out = HOUSE_MOODBOARDS.map((b) => ({
    ...b,
    swatches: b.swatches.map((s) => ({ ...s })),
  }));
  try {
    if (typeof localStorage === 'undefined') return out;
    const raw = localStorage.getItem(MOODBOARD_LS_KEY);
    if (!raw) return out;
    const saved = JSON.parse(raw);
    if (!saved || typeof saved !== 'object') return out;
    return out.map((board) => {
      const ov = saved[board.roomId];
      if (!ov || !Array.isArray(ov.swatches)) return board;
      return {
        ...board,
        name: ov.name || board.name,
        floor: ov.floor || board.floor,
        swatches: ov.swatches.map((s) => ({
          mat: s.mat,
          slot: s.slot || 'other',
          slotLabel: SLOT_LABELS[s.slot] || s.slot || '饰面',
          share: Number(s.share) || 10,
          note: s.note || findHouseMaterial(s.mat).name,
        })),
      };
    });
  } catch {
    return out;
  }
}

export function computeMoodboardTemp(board, kelvin = 4000) {
  const list = board?.swatches || [];
  const tot = list.reduce((a, s) => a + (Number(s.share) || 0), 0);
  const w = (s) => (tot > 0 ? (Number(s.share) || 0) / tot : 1 / Math.max(1, list.length));

  let vis = 0;
  let touch = 0;
  let softShare = 0;
  let coldTouchShare = 0;
  let gloss = 0;
  let natural = 0;

  for (const s of list) {
    const m = findHouseMaterial(s.mat);
    const weight = w(s);
    vis += weight * m.vis;
    touch += weight * m.touch;
    gloss += weight * m.gloss;
    if (m.soft >= 6) softShare += weight * 100;
    if (m.touch <= 3) coldTouchShare += weight * 100;
    if (m.cat === '木作' || m.cat === '石材' || m.cat === '编织') natural += weight * 8;
  }

  const kOff = KELVIN_VIS_OFFSET[kelvin] ?? 0;
  const visLit = Math.max(0, Math.min(10, vis + kOff));
  const warm = (visLit + touch) / 2;
  const tags = [];
  if (visLit >= 6.5) tags.push('暖调雅致');
  else if (visLit <= 4.0) tags.push('清雅克制');
  else tags.push('温润中性');
  if (touch >= 6.0) tags.push('亲肤不凉手');
  else if (touch <= 3.5) tags.push('石木清润');
  if (softShare >= 20) tags.push('软装包裹');
  if (gloss >= 5.5) tags.push('通透光泽');
  if (natural >= 5.5) tags.push('天然石木');

  return {
    visLit: +visLit.toFixed(1),
    touch: +touch.toFixed(1),
    warm: +warm.toFixed(1),
    coldTouchShare: Math.round(coldTouchShare),
    softShare: Math.round(softShare),
    tags: tags.slice(0, 3),
  };
}
