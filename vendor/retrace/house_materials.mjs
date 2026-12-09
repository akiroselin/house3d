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

export const ART_SYSTEM_CATALOG = [
  { key: 'song_zen', name: '宋式雅禅', shortName: '宋式雅禅', accentHex: '#94211E', targetWarm: [5.4, 6.8], signature: '留白克制 · 大漆青瓷竹影', idealPairWith: ['walnut', 'oak', 'celadon_stone'] },
  { key: 'italian_minimal', name: '意式极简', shortName: '意式极简', accentHex: '#8A7968', targetWarm: [4.8, 6.2], signature: '建筑体块 · 马鞍皮烟熏拉丝', idealPairWith: ['concrete', 'marble', 'sintered_stone'] },
  { key: 'wabi_sabi', name: '日式侘寂', shortName: '日式侘寂', accentHex: '#B8A99A', targetWarm: [5.6, 7.2], signature: '素朴肌理 · 硅藻泥烧杉粗陶', idealPairWith: ['oak', 'seagrass', 'travertine'] },
  { key: 'french_vintage', name: '法式中古', shortName: '法式中古', accentHex: '#7D4E57', targetWarm: [5.8, 7.4], signature: '优雅对比 · 紫罗红樱桃木黄铜', idealPairWith: ['matte_white', 'lacquer_weave', 'marble'] },
  { key: 'modern_oriental', name: '当代东方', shortName: '当代东方', accentHex: '#4A6B62', targetWarm: [5.0, 6.6], signature: '青绿山水 · 宣纸夹丝青砖玉石', idealPairWith: ['gold_leaf', 'walnut', 'celadon_stone'] },
  { key: 'quiet_luxury', name: '现代轻奢', shortName: '现代轻奢', accentHex: '#C8A96E', targetWarm: [4.6, 6.0], signature: '通透奢石 · 羊绒钛金水纹光感', idealPairWith: ['water_ripple', 'champagne_tube', 'gloss_cream'] },
];

const artRec = (key, artSystem, name, shortName, cat, hex, rough, metal, rate, vis, touch, soft, gloss, slot, pairsWithKeys, pairReason, desc, touchDesc, care, use) => ({
  key,
  artSystem,
  name,
  shortName,
  cat,
  hex,
  rough,
  metal,
  rate,
  vis,
  touch,
  soft,
  gloss,
  natural: cat === '木作' || cat === '石材' || cat === '编织' ? 8 : (cat === '金属' || cat === '玻璃' ? 2 : 5),
  slot,
  slotLabel: SLOT_LABELS[slot] || slot,
  pairsWithKeys,
  pairReason,
  desc,
  touchDesc,
  care,
  use,
  recommended: true,
});

export const ART_RECOMMENDED_MATERIALS = [
  // 1. 宋式雅禅 (song_zen)
  artRec('art_celadon_glaze', 'song_zen', '官窑冰裂纹青瓷砖', '冰裂青瓷', '石材', '#9CB0A8', 0.18, 0.04, 2450, 3, 2, 0, 8, 'accent', ['walnut', 'oak', 'celadon_stone'], '与黑胡桃/青白玉形成冷暖润度反差，点亮宋式书画气韵', '开片冰裂玉釉，清透内敛，适配茶台背板与玄关景墙。', '冰润陶瓷釉面。', '防油污勾缝剂。', '茶室背景、端景镶嵌'),
  artRec('art_cinnabar_lacquer', 'song_zen', '宋式朱砂大漆木作', '朱砂大漆', '饰面', '#8F2A24', 0.24, 0.08, 2880, 9, 6, 1, 7, 'feature', ['walnut', 'fluted_oak', 'seagrass'], '为原木与白墙注入沉稳朱砂焦点，中和空间浅色漂浮感', '传统推光朱砂漆色，庄重而不艳俗，适合博古架抽屉/局部点缀。', '温润厚漆触感。', '软布干擦。', '博古架抽屉、柜内跳色'),
  artRec('art_aged_elm', 'song_zen', '烟熏老榆木实木板', '老榆木', '木作', '#6E5440', 0.62, 0.02, 1680, 8, 7, 1, 3, 'cabinet', ['celadon_stone', 'marble', 'linen'], '自然粗犷木纹暖度高，能有效平衡大理石地面清冷感', '碳化烟熏老榆木，保留山形年轮质感与古朴包浆色。', '凹凸实木肌理。', '天然木蜡油养护。', '茶桌面板、条案柜门'),
  artRec('art_xuan_glass', 'song_zen', '手工宣纸夹丝玻璃', '宣纸夹丝', '玻璃', '#E6E0D3', 0.22, 0.08, 2240, 6, 3, 0, 6, 'other', ['walnut', 'oak', 'black_metal'], '透光不透影，柔化柜体内部 2700K 暖灯成山水意境', '双层超白玻夹入云龙宣纸与金银细丝，兼具隐约禅意与安全。', '光滑微凉玻璃面。', '防潮封边安装。', '榻榻米格栅门、茶室移门'),

  // 2. 意式极简 (italian_minimal)
  artRec('art_saddle_leather', 'italian_minimal', '干邑色意式马鞍皮', '马鞍皮', '织物', '#9A5B36', 0.56, 0.02, 2360, 9, 8, 7, 4, 'sofa', ['concrete', 'marble', 'black_metal'], '硬朗建筑石材与微水泥中加入焦糖鞍皮，瞬间提升空间暖度与体量感', '植鞣头层意式硬挺马鞍皮，适合餐椅靠背、床头与拉手包覆。', '紧实回弹亲肤。', '定期皮革滋润乳。', '床头软包、单椅、金属拉手'),
  artRec('art_smoked_oak', 'italian_minimal', '意式烟熏灰橡木皮', '烟熏灰橡', '木作', '#5A524A', 0.48, 0.04, 1790, 5, 6, 1, 3, 'cabinet', ['gloss_cream', 'sintered_stone', 'travertine'], '低饱和灰棕调承接奶白烤漆与哑光岩板，拉开立面深浅层次', '深灰咖直纹拉丝木皮，质感冷峻高级，是意式衣柜门经典配材。', '细密哑光木触感。', '中性清洁剂擦拭。', '通顶高柜、电视护墙'),
  artRec('art_venetian_plaster', 'italian_minimal', '威尼斯手批石灰基灰泥', '石灰灰泥', '墙地', '#D9D3C7', 0.64, 0.02, 1460, 6, 4, 1, 4, 'wall', ['sintered_stone', 'water_ripple', 'black_metal'], '天然矿物微光柔化石材壁面，避免整屋纯白石材过于僵硬', '意大利天然熟石灰批刮，呈现隐约云雾肌理与防霉透气性。', '微凉细腻石粉感。', '天然蜂蜡防水罩面。', '挑空墙面、卧室床头'),
  artRec('art_brushed_bronze', 'italian_minimal', '意大利手工拉丝青古铜', '拉丝青铜', '金属', '#7A6348', 0.28, 0.86, 2680, 6, 2, 0, 7, 'metal', ['marble', 'gloss_cream', 'boucle'], '比亮黄铜更沉稳内敛，适合意式极简柜框与金属隔断收口', '手工乱纹做旧青古铜镀层，微光随视角流动而不刺眼。', '冷冽细丝金属感。', '防刮擦微晶封油。', '极窄门框、踢脚线、酒架'),

  // 3. 日式侘寂 (wabi_sabi)
  artRec('art_diatom_mud', 'wabi_sabi', '日本硅藻泥肌理涂料', '硅藻泥', '墙地', '#D6CFC2', 0.86, 0.00, 1280, 7, 6, 2, 1, 'wall', ['oak', 'seagrass', 'rattan'], '纯哑光呼吸感基底配合橡木与海草席，彻底消除室内眩光', '天然硅藻土手刷平涂，调湿吸音且呈现柔和漫反射暖白。', '干燥微颗粒不凉手。', '勿用力湿擦。', '卧室大面墙顶、茶室'),
  artRec('art_shou_sugi_ban', 'wabi_sabi', '碳化烧杉木饰面板', '碳化烧杉', '木作', '#36322F', 0.78, 0.02, 1720, 4, 6, 1, 2, 'feature', ['travertine', 'linen', 'fluted_oak'], '深炭焦木压住浅米洞石与亚麻的飘逸感，塑造静谧精神角落', '传统炭烧日本柳杉，表面刷除软质木纤维后呈现立体碳化年轮。', '立体绒炭木纹不冰冷。', '室内封油防落灰。', '壁炉端景、下沉庭院立面'),
  artRec('art_rammed_earth', 'wabi_sabi', '暖砂色艺术夯土墙', '艺术夯土', '墙地', '#B99D7E', 0.84, 0.00, 1520, 8, 5, 1, 1, 'feature', ['concrete', 'ink_marble', 'linen'], '暖砂泥土色层理明显提升地下室与微水泥区域的温润度', '天然矿砂分色批夯肌理板，自带大漠晨曦暖感与极高自然度。', '粗犷矿物砂感。', '透明哑光防尘剂。', 'B2 挑空背景、花园景墙'),
  artRec('art_raw_linen_wool', 'wabi_sabi', '原色粗织羊毛亚麻', '粗织毛麻', '织物', '#CFC5B4', 0.92, 0.00, 1480, 8, 9, 9, 1, 'textile', ['concrete', 'celadon_stone', 'marble'], '高柔软吸音大纹理织物，快速中和大面积石材带来的回声与冷触感', '未漂白原色大克重羊毛混纺亚麻，适合榻榻米坐垫与垂坠窗帘。', '厚实松软极其亲肤。', '定期吸尘或干洗。', '塌塌米靠垫、客厅落地帘'),

  // 4. 法式中古 (french_vintage)
  artRec('art_cherry_wood', 'french_vintage', '红樱桃木人字拼木作', '红樱桃木', '木作', '#8E4E39', 0.44, 0.02, 1980, 9, 7, 1, 4, 'cabinet', ['matte_white', 'lacquer_weave', 'marble'], '红樱桃木随日照氧化越发温润红金，与白色雕刻柜门是法式绝配', '北美FAS级红樱桃实木，木纹细腻带微暖琥珀光，适合人字拼地台。', '丝滑温润木感。', '避免积水。', '人字拼地板、中古书桌'),
  artRec('art_rosso_levanto', 'french_vintage', '紫罗红奢石大理石', '紫罗红石', '石材', '#5C2E35', 0.22, 0.04, 2950, 6, 2, 0, 8, 'accent', ['gloss_cream', 'brass', 'oak'], '酒红石底穿插白脉，为奶白或橡木空间增加画廊级法式浪漫焦点', '天然意大利紫罗红大理石，小面积用于壁炉套框、洗手台或吧台台面。', '抛光冰润石感。', '中度防水晶面养护。', '壁炉台面、餐边台面'),
  artRec('art_antique_brass', 'french_vintage', '做旧法式古董黄铜', '古董黄铜', '金属', '#B38B4D', 0.34, 0.88, 2420, 7, 2, 0, 6, 'metal', ['lacquer_weave', 'matte_white', 'velvet'], '复古哑光氧化黄铜，比高亮黄铜更有历史温度与雕花呼应感', '手工扫砂做旧铜五金，适合搭配篮纹雕刻柜门或法式线条。', '微沙质感金属。', '无须抛光保留包浆。', '铰链拉手、镜框、灯臂'),
  artRec('art_mohair_velvet', 'french_vintage', '莫兰迪橄榄马海毛绒', '橄榄丝绒', '织物', '#6D745E', 0.82, 0.02, 1760, 6, 9, 10, 3, 'sofa', ['walnut', 'marble', 'brass'], '高级灰绿绒面配合黑胡桃与古铜，营造复古松弛触感温度', '长绒安哥拉马海毛绒，坐卧触感丰盈温暖，色泽随方向变化。', '细腻蓬松极为亲肤。', '顺毛刷日常养护。', '单人中古椅、贵妃榻'),

  // 5. 当代东方 (modern_oriental)
  artRec('art_green_jade', 'modern_oriental', '翠影青玉半透奢石', '翠影青玉', '石材', '#5D7A6E', 0.16, 0.06, 3150, 4, 2, 0, 8, 'accent', ['gold_leaf', 'walnut', 'celadon_stone'], '呼应 1F 宋式青白玉与手工金箔，强化东方山水青绿意象', '天然半透明青玉理石，内藏 3000K 背光可呈现翡翠山峦层次。', '凉润玉质感。', '背光散热与结晶护理。', '玄关端景、水吧背板'),
  artRec('art_grey_brick', 'modern_oriental', '徽派手工水磨青砖片', '水磨青砖', '石材', '#697075', 0.72, 0.02, 1340, 3, 3, 0, 2, 'wall', ['aqua_glass', 'travertine', 'fluted_oak'], '用于下沉花园与水景墙体，与碧波流水玻璃呈现古今材质对话', '传统手工黏土烧制后再经细砂水磨，哑光沉稳、防水耐候。', '细砂微糙原石感。', '防泛碱渗透防护。', '下沉庭院墙、水景池壁'),
  artRec('art_silk_brocade', 'modern_oriental', '宋锦云纹真丝硬包', '宋锦云纹', '织物', '#C9B89A', 0.62, 0.06, 2580, 8, 8, 7, 5, 'feature', ['gold_leaf', 'walnut', 'matte_white'], '非遗云纹提花织锦温润含蓄，可衔接盘凤藻井与黑胡桃床头', '蚕丝混纺宋锦布艺硬包饰面，微光下浮现山水暗纹。', '丝滑柔顺亲肤。', '防尘罩面处理。', '主卧床头背景、柜背衬'),
  artRec('art_bamboo_slat', 'modern_oriental', '碳化重组竹格栅', '碳化竹栅', '编织', '#A98252', 0.58, 0.02, 1490, 8, 6, 2, 3, 'cabinet', ['celadon_stone', 'seagrass', 'glass'], '竖向竹节纹理延续新中式茶室与榻榻米空间秩序，透气轻盈', '高密度碳化重组竹条压制，防腐防变形且具东方线性韵律。', '温润竹丝手感。', '干布顺纹拭尘。', '博古架侧格、茶室隔断'),

  // 6. 现代轻奢 (quiet_luxury)
  artRec('art_bvlgari_marble', 'quiet_luxury', '宝格丽白紫纹奢石', '宝格丽石', '石材', '#DDD7D3', 0.14, 0.04, 3450, 5, 2, 0, 9, 'feature', ['champagne_tube', 'gloss_cream', 'black_metal'], '大气紫灰行云纹理提升 B2 酒窖及主卫台面的雕塑焦点感', '白底紫褐大脉大理石，天然流体画意境与香槟金铝管相得益彰。', '镜面温凉奢石感。', '防酸防渗透密封。', '中岛台面、酒柜台板'),
  artRec('art_cashmere_weave', 'quiet_luxury', '燕麦驼绒混纺软包', '羊绒混纺', '织物', '#D4C6B4', 0.88, 0.00, 1980, 9, 10, 10, 1, 'textile', ['water_ripple', 'marble', 'champagne_tube'], '极高触感温度（10/10），专门中和轻奢亮面玻璃/金属的冷感', '30%羊绒混纺高支精梳面料，柔光不反光、吸音护墙。', '极致细腻糯软。', '纳米防污易打理。', '床头软包、影音吸音墙'),
  artRec('art_titanium_champagne', 'quiet_luxury', '纳米镀膜香槟钛金', '香槟钛金', '金属', '#C7B08A', 0.22, 0.90, 2260, 6, 2, 0, 9, 'metal', ['water_ripple', 'glass', 'gloss_cream'], '与 B2 香槟铝管酒架同色系无缝收口，实现无指纹高精度镜面镶边', 'PVD 真空纳米镀膜不锈钢，色泽统一耐久、永不氧化黑斑。', '极细腻拉丝金属感。', '无指纹纳米涂层。', '柜门极窄边框、门套线条'),
  artRec('art_ribbed_amber_glass', 'quiet_luxury', '琥珀色长虹压花玻璃', '琥珀长虹', '玻璃', '#B58C56', 0.18, 0.14, 2120, 7, 2, 0, 9, 'other', ['black_metal', 'walnut', 'gloss_cream'], '暖琥珀压花折射 2700K/3000K 灯带光影，为黑钢和奶白柜增加珠宝柜质感', '钢化压花茶金长虹超白玻，兼具隐私朦胧感与暖调光泽。', '竖向波纹光滑玻璃。', '玻璃专用中性剂。', '酒柜展示门、衣帽间移门'),
];

const MAT_MAP = new Map([
  ...HOUSE_MATERIALS.map((m) => [m.key, m]),
  ...ART_RECOMMENDED_MATERIALS.map((m) => [m.key, m]),
]);
const USED_HOUSE_KEYS = new Set(HOUSE_MATERIALS.map((m) => m.key));
const MOODBOARD_LS_KEY = 'house3d_moodboards_v3_real3d';
const KELVIN_VIS_OFFSET = { 5600: -0.8, 4000: 0, 2700: 1.2 };

export function isUsedInHouse(key) {
  return USED_HOUSE_KEYS.has(key);
}

export function findHouseMaterial(key) {
  return MAT_MAP.get(key) || MAT_MAP.get('oak');
}

export function recommendMaterialsForBoard(board, artSystemKey = 'song_zen', kelvin = 4000) {
  const safeBoard = board || { swatches: [] };
  const currentTemp = computeMoodboardTemp(safeBoard, kelvin);
  const usedKeys = new Set((safeBoard.swatches || []).map((s) => s.mat));
  const artSys = ART_SYSTEM_CATALOG.find((a) => a.key === artSystemKey) || ART_SYSTEM_CATALOG[0];

  const pool = artSystemKey === 'all'
    ? ART_RECOMMENDED_MATERIALS
    : ART_RECOMMENDED_MATERIALS.filter((m) => m.artSystem === artSys.key);

  const ranked = pool
    .filter((m) => !usedKeys.has(m.key))
    .map((m) => {
      const simSwatches = [...(safeBoard.swatches || []), { mat: m.key, slot: m.slot, share: 12 }];
      const simTemp = computeMoodboardTemp({ swatches: simSwatches }, kelvin);
      const deltaWarm = +(simTemp.warm - currentTemp.warm).toFixed(1);
      const deltaTouch = +(simTemp.touch - currentTemp.touch).toFixed(1);
      const matchedKeys = (m.pairsWithKeys || []).filter((k) => usedKeys.has(k));
      const fallbackKeys = (safeBoard.swatches || []).slice(0, 2).map((s) => s.mat);
      const dispKeys = matchedKeys.length ? matchedKeys : fallbackKeys;
      const matchedUsedNames = dispKeys.map((k) => findHouseMaterial(k).shortName || findHouseMaterial(k).name);

      let score = matchedKeys.length * 30;
      if (currentTemp.coldTouchShare >= 40 && m.touch >= 6) score += 20;
      if (currentTemp.warm < 5.0 && m.vis >= 7) score += 16;
      if (currentTemp.warm > 7.2 && m.touch <= 3) score += 14;
      if (currentTemp.softShare < 18 && m.soft >= 6) score += 15;
      score += (m.touch + m.vis) * 0.5;

      return {
        ...m,
        simulatedTemp: simTemp,
        deltaWarm,
        deltaTouch,
        matchedUsedNames,
        score: +score.toFixed(1),
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);

  const projectedSwatches = [
    ...(safeBoard.swatches || []),
    ...ranked.slice(0, 2).map((r) => ({ mat: r.key, slot: r.slot, share: 10 })),
  ];
  const projectedBoardTemp = computeMoodboardTemp({ swatches: projectedSwatches }, kelvin);

  let balanceAdvice = `${artSys.name}微调层：温度将由 ${currentTemp.warm} → ${projectedBoardTemp.warm}`;
  if (currentTemp.coldTouchShare >= 40) {
    balanceAdvice = `当前冷触占 ${currentTemp.coldTouchShare}% · 建议用${artSys.name}织物/实木平衡 (${currentTemp.warm} → ${projectedBoardTemp.warm})`;
  } else if (currentTemp.softShare < 15) {
    balanceAdvice = `当前软包 ${currentTemp.softShare}%偏低 · ${artSys.name}柔化声学与触感 (${currentTemp.warm} → ${projectedBoardTemp.warm})`;
  }

  return {
    artSystem: artSys,
    currentTemp,
    projectedBoardTemp,
    balanceAdvice,
    recommendations: ranked,
  };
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
