/**
 * Zero-LLM Architectural Name Humanizer & Blueprint MEP System Classifier (opt127)
 * Guarantees ZERO concatenated raw Blender/CAD identifiers appear in public web UI.
 */

const FLOOR_LABELS = {
  '2F': '二层',
  '1F': '一层',
  'B1': '负一层',
  'B2': '负二层',
};

const ROOM_RULES = [
  [/FrontGarden/i, '前花园'],
  [/BackGarden/i, '后花园'],
  [/ChildTatami/i, '儿童榻榻米房'],
  [/ChildBath/i, '儿童卫浴'],
  [/ChildWIC/i, '儿童衣帽间'],
  [/ChildWall|Child/i, '儿童房'],
  [/MasterBath/i, '主卫'],
  [/MasterBed|MBR/i, '主卧'],
  [/NorthBath/i, '次卫'],
  [/NorthBed/i, '次卧'],
  [/WIC/i, '衣帽间'],
  [/SW_Laundry|Laundry/i, '家政洗衣区'],
  [/SW_Utility|Utility/i, '家政储物区'],
  [/SW/i, '南向家政区'],
  [/SteelBalcony|Balcony/i, '露台阳台'],
  [/Living/i, '客厅'],
  [/Dining/i, '餐厅'],
  [/Kitchen/i, '厨房'],
  [/Foyer|Entry/i, '玄关门厅'],
  [/Toilet/i, '客卫'],
  [/Kaspar/i, '客餐厅过道'],
  [/VentShaft/i, '新风设备井'],
  [/GrandStair|Stairwell|StairGuard|Stair/i, '楼梯间'],
  [/Garden/i, '下沉花园'],
  [/Grid/i, '静谧书房'],
  [/Mezz|Platform|Landing/i, '夹层区'],
  [/Skylight/i, '采光天窗'],
  [/AluWineRack|Wine/i, '品酒区'],
  [/TallCab|Display/i, '收藏展示区'],
  [/FishPond/i, '锦鲤鱼池区'],
  [/Coffee/i, '水吧休闲区'],
  [/CurvedSofa|Sofa|TV/i, '影音会客厅'],
  [/Fireplace/i, '壁炉围合区'],
  [/Gym/i, '健身区'],
  [/Mahjong/i, '棋牌娱乐区'],
  [/UnderMezz/i, '挑空区'],
  [/East|West|North|South/i, '侧区'],
];

const PART_RULES = [
  [/Onsen_WaterSurface|WaterSurface|SpoutStream/i, '温泉水景'],
  [/Onsen/i, '下沉温泉池'],
  [/FishPond/i, '锦鲤鱼池'],
  [/FlowGlass|Waterfall/i, '叠水玻璃幕墙'],
  [/GlassHouse/i, '阳光玻璃花房'],
  [/DogHouse/i, '花园宠物屋'],
  [/Scallion|Bamboo|Foliage|Plant/i, '绿植景观'],
  [/LED|Light|Lamp|Sconce|Cove|Chandelier|Pendant/i, '线性照明灯槽'],
  [/Wardrobe/i, '定制衣柜'],
  [/AluWineRack/i, '铝管恒温酒架'],
  [/OpenCab|OppCab|TallCab|SideCab|Cab/i, '定制柜体'],
  [/Vanity/i, '梳妆台'],
  [/HeadWall|HeadCove/i, '床头背景墙'],
  [/Bed/i, '定制床具'],
  [/CurvedSofa|Sofa/i, '弧形主沙发'],
  [/Coffee/i, '茶几组合'],
  [/Fireplace/i, '雕塑壁炉'],
  [/FlapDoor/i, '古筝翻板柜'],
  [/GlassDoor|WireDoor/i, '艺术玻璃门'],
  [/Door/i, '室内门扇'],
  [/Drawer|InDrw|Drw/i, '抽屉单元'],
  [/Mirror/i, '智能镜柜'],
  [/Bathtub|Tub/i, '独立浴缸'],
  [/Shower/i, '淋浴区'],
  [/Sink|Basin|Trough/i, '台盆水区'],
  [/Toilet_Bowl/i, '智能马桶'],
  [/Washer|Laundry/i, '洗烘设备'],
  [/VentShaft|HVAC|AirCon|FreshAir/i, '新风空调末端'],
  [/TV_Screen|Monitor|TV/i, '影音屏幕'],
  [/Speaker|Audio|Subwoofer/i, '嵌入式音响'],
  [/Fridge/i, '嵌入式冰箱'],
  [/Oven|Hood|Stove/i, '集成厨电'],
  [/Skylight/i, '全景采光天窗'],
  [/Win/i, '建筑外窗'],
  [/Soffit|Ceiling|Bulkhead/i, '建筑吊顶造型'],
  [/CurvedWall/i, '弧形墙体'],
  [/Wall/i, '建筑墙体'],
  [/Slab|Floor/i, '建筑楼板'],
  [/Stair|Tread|Riser/i, '楼梯踏步'],
  [/Balustrade|Guard|Railing/i, '玻璃护栏'],
  [/Gate/i, '庭院大门'],
  [/Batch/i, '空间硬装体系'],
];

/**
 * Turn any raw GLB / Blender / device identifier into clean readable Chinese.
 * Strips all ASCII identifier fragments so zero concatenated code strings leak.
 */
export function humanizeMeshName(rawName, floorHint = '') {
  const s = String(rawName || '').trim();
  if (!s) return '空间构件';

  // Already readable natural Chinese without underscore concatenation
  if (/[\u4e00-\u9fff]/.test(s) && !/_/.test(s) && !/[A-Za-z]{3,}/.test(s)) {
    return s;
  }

  let floorLabel = FLOOR_LABELS[floorHint] || '';
  const fm = s.match(/^(2F|1F|B1|B2)_/i);
  if (fm) {
    floorLabel = FLOOR_LABELS[fm[1].toUpperCase()] || floorLabel;
  }

  let roomLabel = '';
  for (const [re, cn] of ROOM_RULES) {
    if (re.test(s)) {
      roomLabel = cn;
      break;
    }
  }

  let partLabel = '';
  for (const [re, cn] of PART_RULES) {
    if (re.test(s)) {
      partLabel = cn;
      break;
    }
  }

  if (!partLabel && /[\u4e00-\u9fff]/.test(s)) {
    partLabel = s.replace(/[A-Za-z0-9_.\-]+/g, '').trim();
  }
  if (!partLabel) partLabel = '空间定制构件';

  const prefix = `${floorLabel}${roomLabel}`.trim();
  let result = prefix ? (partLabel.startsWith(roomLabel) ? `${floorLabel}${partLabel}` : `${prefix} · ${partLabel}`) : partLabel;

  // Hard guard: never let leftover underscore or Batch_M identifiers escape
  result = result.replace(/[A-Za-z0-9_]+/g, '').replace(/\s*·\s*$/, '').replace(/^\s*·\s*/, '').trim();
  return result || '空间定制构件';
}

// Strict exclusion for blueprint MEP/opening & non-appliance surface overlay
const BP_EXCLUDE_RE = /(Batch_M\d+|_Walls_|Wall|Slab|Floor|Ceiling|Soffit|Bulkhead|Stair|Tread|Riser|Balustrade|BackGarden_Edible|DogHouse|Rock|Moss|Bamboo|Scallion|Wardrobe|OpenCab|OppCab|TallCab|SideCab|Cab_|Mod\d+|AluWineRack|Foyer_Mid|Foyer_West|Grid_Door|WIC_N_Door|WIC_S_Door|Mirror_Door|Drawer|InDrw|Drw|Pull|Hinge|Trim|Stile|Rail|Shelf|BackWall|HeadWall)/i;
const BP_APPLIANCE_EXCLUDE_RE = /(TVCab_|Wallpaper|MoonGateWall|Coffee_Table|Side_Table|Headboard|Door_SW_LaundryEntry|Soffit|UpperDoor)/i;
const BP_HVAC_RE = /(VentShaft|HVAC|AirCon|FreshAir|FCU|Dehumid|空调|新风)/i;
const BP_AUDIO_APPLIANCE_RE = /(Fridge|OvenTower|Oven|Hood|Stove|Cooktop|Dishwash|Microwave|Washer|Dryer|WaterPurif|WineCooler|Appliance|B2_TV_Batch|TV_Screen|Projector|Speaker|Audio|Subwoofer|B2_Fireplace_Batch|Fireplace_Flame|电视|冰箱|烟机|灶|洗碗机|洗衣机|烘干机|蒸烤箱|壁炉|音箱|音响|电器)/i;

/**
 * Strictly identify genuine electrical/MEP appliances so ONLY appliances render yellow (#FACC15).
 */
export function isBlueprintAppliance(rawName) {
  const nm = String(rawName || '');
  if (!nm || BP_APPLIANCE_EXCLUDE_RE.test(nm)) return false;
  return BP_HVAC_RE.test(nm) || BP_AUDIO_APPLIANCE_RE.test(nm);
}

/**
 * Strictly classify genuine MEP & building-envelope elements into the 5 blueprint twin categories.
 * Cabinets, batch wall/floor meshes, and garden foliage return `null` (rendered as neon cyan wireframe).
 */
export function classifyBlueprintSystem(rawName) {
  const nm = String(rawName || '');
  if (!nm) return null;

  if (!BP_APPLIANCE_EXCLUDE_RE.test(nm)) {
    if (BP_HVAC_RE.test(nm)) return 'hvac';
    if (BP_AUDIO_APPLIANCE_RE.test(nm)) return 'audio';
  }
  if (/(Onsen|WaterSurface|SpoutStream|FishPond|Waterfall|Trough_Water|Sink|Basin|Bathtub|Shower|Toilet_Bowl|水龙头|台盆|淋浴|马桶|温泉|鱼池)/i.test(nm) && !/Backdrop|Wallpaper/i.test(nm)) return 'water';
  if (/(LED|Lamp|Light|Chandelier|Pendant|Sconce|Downlight|Spot|灯带|灯具|主灯)/i.test(nm) && !/Skylight|Batch_M\d+/i.test(nm)) return 'light';

  if (BP_EXCLUDE_RE.test(nm)) return null;

  if (/(2F_Door|Bath_Door|Toilet_Door|Entry_Door|Gate_Door|GlassHouse_Door|1F_Toilet_Door|Win_|Window|Curtain|Shade|Skylight|入户门|庭院大门|通道门|窗帘|天窗)/i.test(nm)) {
    return 'openable';
  }
  return null;
}
