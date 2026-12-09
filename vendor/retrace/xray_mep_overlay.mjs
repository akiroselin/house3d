/**
 * 5-System 3D X-Ray MEP & Tech Infrastructure Overlay (opt145)
 * Strictly separates architectural neon cyan wireframe (#00F0FF) from 5 functional systems:
 *   1. plumbing  — 水电管道 (#A855F7)
 *   2. hvac      — 暖通     (#EF4444)
 *   3. appliance — 电器电气 (#FACC15)
 *   4. smart     — 智能设备 (#22C55E)
 *   5. network   — 网络设施 (#FB923C)
 */

export const XRAY_SYSTEM_META = {
  plumbing: {
    label: '水电管道',
    short: '水电',
    color: '#A855F7',
    hex: 0xa855f7,
    power: '给水/排水/强电线管',
    kwh: '主立管 + 支管',
    workers: '水电工班组 · 隐蔽验收师',
    history: 'PPR 冷热水 0.8MPa 打压 + PVC-U 排水 + JDG20 强电桥架线管',
    maint: '每 6 个月清理地漏水封 · 检查湿区角阀与集水器压力',
    cad: '全屋给排水立管与强电桥架走线图',
  },
  hvac: {
    label: '暖通',
    short: '暖通',
    color: '#EF4444',
    hex: 0xef4444,
    power: '450–1800 W',
    kwh: '3.2 kWh/日',
    workers: '暖通工程师 · 风道安装班',
    history: 'VRV 多联机 + 新风热交换主风道 + 地暖分集水器静压测试',
    maint: '每 3 个月清洗回风/新风滤网 · 每年冷媒压力与分水器排气校准',
    cad: '全屋空调风机盘管、新风支管与地暖回路图',
  },
  appliance: {
    label: '电器电气',
    short: '电器',
    color: '#FACC15',
    hex: 0xfacc15,
    power: '180–3600 W',
    kwh: '4.1 kWh/日',
    workers: '强电工程师 · 厨电/影音安装师',
    history: '16A/32A 独立回路配电箱 + 嵌入式厨电/洗烘/影音主机预埋到位',
    maint: '每 6 个月清洁油烟机/烘干机/功放散热风道并核验漏保跳闸',
    cad: '全屋强电配电回路与嵌入式大电器点位图',
  },
  smart: {
    label: '智能设备',
    short: '智能',
    color: '#22C55E',
    hex: 0x22c55e,
    power: '12–45 W (Zigbee / DALI / BLE)',
    kwh: '0.4 kWh/日',
    workers: '全屋智能调试师 · 弱电工程师',
    history: 'DALI 调光驱动 + 电动开合帘电机 + 毫米波存在感应与中控联动调试',
    maint: '每季度核验网关在线率、窗帘限位行程与传感器灵敏度',
    cad: '全屋智能网关、传感器、中控屏与电动执行器点位图',
  },
  network: {
    label: '网络设施',
    short: '网络',
    color: '#FB923C',
    hex: 0xfb923c,
    power: 'PoE++ 48V · 65 W',
    kwh: '1.1 kWh/日',
    workers: '弱电网络工程师',
    history: '弱电总箱万兆光猫 + PoE 核心交换机 + 全屋 Cat6A 六类双屏蔽主干到顶面 AP',
    maint: '半年巡检弱电箱散热与 PoE 供电负载 · 自动漫游信道优化',
    cad: '全屋弱电箱、光纤/Cat6A 竖井主干与 Wi-Fi 7 AP 覆盖图',
  },
};

const HARD_REJECT_MAT_RE = /^(B2_TV_WaterRipple|OLO_Cab_White|VentShaft_Clear_White_Glass|Wall_New|Wall_Panel_White|Fireplace_Wall_Plaster|Fireplace_Lingnan_Wallpaper|TV_Ocean_Mural|Window_Glass|OLO_Black_Backsplash|Cabinet_Walnut|Cabinet_Cream|Cabinet_Charcoal)$/i;
const HARD_REJECT_NAME_RE = /(Wallpaper|MoonGateWall|TVCab_|OvenTower_BotDrw|OvenTower_TopDoor|VentShaft_Batch|Door_|UpperDoor|Soffit|Drawer|InDrw|Cabinet|Wardrobe)/i;
const APPLIANCE_MAT_RE = /^(B2_TV_Screen|Toshiba_Obsidian_Black|Toshiba_Obsidian_Trim|OLO_Oven_DarkGlass|Fireplace_Glow)$/i;
const APPLIANCE_NAME_RE = /^(2F_SW_Laundry_WasherDoor|2F_SW_Laundry_DryerDoor|1F_Kitchen_Fridge_DoorN|1F_Kitchen_Fridge_DoorS)$/i;
const PLUMBING_NAME_RE = /^(B1_Garden_Onsen_WaterSurface|B1_Garden_Onsen_SpoutStream|1F_Kitchen_Batch_M32)$/i;
const PLUMBING_MAT_RE = /^(Onsen_Thermal_Water|Garden_Water_Fall)$/i;

function getMeshMaterialNames(mesh) {
  if (!mesh || !mesh.material) return [];
  const arr = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
  return arr.map((m) => String(m?.name || '')).filter(Boolean);
}

/**
 * Dual-check BOTH mesh.name and mesh.material.name so zero walls, drawers, or glass get misclassified.
 * @returns {'plumbing'|'hvac'|'appliance'|'smart'|'network'|null}
 */
export function classifyXrayMesh(mesh) {
  if (!mesh) return null;
  const name = String(mesh.name || '');
  const matNames = getMeshMaterialNames(mesh);
  if (matNames.some((m) => HARD_REJECT_MAT_RE.test(m))) return null;
  if (HARD_REJECT_NAME_RE.test(name)) return null;

  if (APPLIANCE_NAME_RE.test(name) || matNames.some((m) => APPLIANCE_MAT_RE.test(m))) {
    return 'appliance';
  }
  if (PLUMBING_NAME_RE.test(name) || matNames.some((m) => PLUMBING_MAT_RE.test(m))) {
    return 'plumbing';
  }
  return null;
}

function mapDeviceDomainToXrayCat(domain) {
  const dm = String(domain || '').toLowerCase();
  if (dm === 'climate' || dm === 'fan' || dm === 'humidifier') return 'hvac';
  if (dm === 'water' || dm === 'valve') return 'plumbing';
  if (dm === 'media_player' || dm === 'speaker' || dm === 'audio' || dm === 'appliance') return 'appliance';
  if (dm === 'router' || dm === 'ap' || dm === 'network' || dm === 'switch') return 'network';
  if (dm === 'light' || dm === 'cover' || dm === 'lock' || dm === 'sensor') return 'smart';
  return 'smart';
}

/**
 * Populate real 3D X-Ray infrastructure (pipes, ducts, appliances, smart sensors, network APs)
 * grounded in exact house coordinates across visible floors.
 */
export function buildXrayMepOverlay({ THREE, overlayGroup, floorVisibility = {}, smarthomeDevices = [] }) {
  const isFloorOn = (fk) => (floorVisibility[fk] === undefined ? true : Boolean(floorVisibility[fk]));
  const mats = {};
  const ringMats = {};
  for (const [k, meta] of Object.entries(XRAY_SYSTEM_META)) {
    mats[k] = new THREE.MeshBasicMaterial({
      color: meta.hex,
      transparent: true,
      opacity: 0.9,
    });
    ringMats[k] = new THREE.MeshBasicMaterial({
      color: meta.hex,
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
  }

  const catalog = [];
  const seenKeys = new Set();
  const upVec = new THREE.Vector3(0, 1, 0);

  function registerItem(cat, floor, label, anchor, mesh, extra = {}) {
    const key = `xray:${floor}:${cat}:${label}`;
    if (seenKeys.has(key)) return;
    seenKeys.add(key);
    catalog.push({
      key,
      itemKind: 'xray',
      cat,
      label,
      floor,
      anchor,
      mesh,
      powerW: extra.powerW,
      stateText: extra.stateText || '运行正常',
    });
  }

  function addPipe(cat, floor, label, p1Arr, p2Arr, radius = 0.042, regKey = true) {
    if (!isFloorOn(floor)) return null;
    const p1 = new THREE.Vector3(...p1Arr);
    const p2 = new THREE.Vector3(...p2Arr);
    const dir = new THREE.Vector3().subVectors(p2, p1);
    const len = dir.length();
    if (len < 0.02) return null;
    const geo = new THREE.CylinderGeometry(radius, radius, len, 10);
    const mesh = new THREE.Mesh(geo, mats[cat]);
    mesh.position.copy(p1).add(p2).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(upVec, dir.normalize());
    mesh.userData._npDisposeGeo = true;
    mesh.userData._bpCat = cat;
    mesh.userData._bpFloor = floor;
    overlayGroup.add(mesh);
    if (regKey) registerItem(cat, floor, label, mesh.position.toArray(), mesh);
    return mesh;
  }

  function addBoxNode(cat, floor, label, posArr, sizeArr, extra = {}) {
    if (!isFloorOn(floor)) return null;
    const geo = new THREE.BoxGeometry(sizeArr[0], sizeArr[1], sizeArr[2]);
    const mesh = new THREE.Mesh(geo, mats[cat]);
    mesh.position.set(posArr[0], posArr[1], posArr[2]);
    mesh.userData._npDisposeGeo = true;
    mesh.userData._bpCat = cat;
    mesh.userData._bpFloor = floor;
    overlayGroup.add(mesh);
    registerItem(cat, floor, label, [...posArr], mesh, extra);
    return mesh;
  }

  function addDiscWithRing(cat, floor, label, posArr, discR = 0.14, discH = 0.04, ringOuter = 0.36, extra = {}) {
    if (!isFloorOn(floor)) return null;
    const geo = new THREE.CylinderGeometry(discR, discR, discH, 18);
    const mesh = new THREE.Mesh(geo, mats[cat]);
    mesh.position.set(posArr[0], posArr[1], posArr[2]);
    mesh.userData._npDisposeGeo = true;
    mesh.userData._bpCat = cat;
    mesh.userData._bpFloor = floor;
    overlayGroup.add(mesh);

    const ringGeo = new THREE.RingGeometry(ringOuter * 0.72, ringOuter, 24);
    const ring = new THREE.Mesh(ringGeo, ringMats[cat]);
    ring.rotation.x = -Math.PI * 0.5;
    ring.position.set(posArr[0], posArr[1], posArr[2]);
    ring.userData._npDisposeGeo = true;
    ring.userData._bpCat = cat;
    ring.userData._bpFloor = floor;
    overlayGroup.add(ring);

    registerItem(cat, floor, label, [...posArr], mesh, extra);
    return mesh;
  }

  function addSmartNode(floor, label, posArr, extra = {}) {
    if (!isFloorOn(floor)) return null;
    const geo = new THREE.OctahedronGeometry(0.13, 0);
    const mesh = new THREE.Mesh(geo, mats.smart);
    mesh.position.set(posArr[0], posArr[1], posArr[2]);
    mesh.userData._npDisposeGeo = true;
    mesh.userData._bpCat = 'smart';
    mesh.userData._bpFloor = floor;
    overlayGroup.add(mesh);

    const ringGeo = new THREE.RingGeometry(0.18, 0.25, 20);
    const ring = new THREE.Mesh(ringGeo, ringMats.smart);
    ring.rotation.x = -Math.PI * 0.5;
    ring.position.set(posArr[0], posArr[1], posArr[2]);
    ring.userData._npDisposeGeo = true;
    ring.userData._bpCat = 'smart';
    ring.userData._bpFloor = floor;
    overlayGroup.add(ring);

    registerItem('smart', floor, label, [...posArr], mesh, extra);
    return mesh;
  }

  // -------------------------------------------------------------------------
  // 1. WATER & ELECTRICAL CONDUIT PIPING (#A855F7 水电管道)
  // -------------------------------------------------------------------------
  // Vertical wet-core & kitchen/laundry risers clipped to visible floor ranges
  const wetYMin = isFloorOn('B2') ? -4.4 : isFloorOn('B1') ? -2.0 : isFloorOn('1F') ? 0.0 : 3.3;
  const wetYMax = isFloorOn('2F') ? 5.8 : isFloorOn('1F') ? 3.1 : isFloorOn('B1') ? 0.8 : -0.1;
  const wetFloor = isFloorOn('1F') ? '1F' : isFloorOn('2F') ? '2F' : isFloorOn('B1') ? 'B1' : 'B2';
  addPipe('plumbing', wetFloor, '主湿区给排水总立管', [0.45, wetYMin, 4.82], [0.45, wetYMax, 4.82], 0.052);
  addPipe('plumbing', isFloorOn('1F') ? '1F' : '2F', '厨卫-洗衣房给排水立管', [-5.95, isFloorOn('1F') ? 0.05 : 3.3, 4.65], [-5.95, isFloorOn('2F') ? 5.5 : 3.0, 4.65], 0.048);

  // 1F plumbing + main electrical conduit bus
  addPipe('plumbing', '1F', '1F 厨房水槽给排水支管', [-5.95, 0.45, 4.65], [-2.4, 0.45, 3.6], 0.032);
  addPipe('plumbing', '1F', '1F 客卫给排水支管', [0.45, 0.35, 4.82], [-0.45, 0.35, 4.82], 0.032);
  addPipe('plumbing', '1F', '1F 强电箱主桥架干线', [-6.10, 2.85, -0.95], [3.65, 2.85, -0.95], 0.036);
  addPipe('plumbing', '1F', '1F 强电厨房回路线管', [-6.10, 2.85, -0.95], [-5.95, 2.85, 4.55], 0.03);

  // 2F wet-zone plumbing branches
  addPipe('plumbing', '2F', '2F 洗衣房上下水支管', [-5.95, 3.65, 4.65], [-5.85, 3.65, 3.02], 0.034);
  addPipe('plumbing', '2F', '2F 主卫/次卫给水干管', [0.45, 3.65, 4.82], [-2.95, 3.65, 0.05], 0.034);
  addPipe('plumbing', '2F', '2F 主卫台盆/淋浴排水支管', [-1.65, 3.65, 4.85], [0.45, 3.65, 4.82], 0.032);
  addPipe('plumbing', '2F', '2F 北卫给排水支管', [0.45, 3.65, 4.82], [1.65, 3.65, -0.85], 0.032);

  // B1 Onsen / FishPond & B2 sump pump loop
  addPipe('plumbing', 'B1', 'B1 温泉与鱼池循环水管', [7.75, -0.78, 0.15], [7.25, -0.85, 3.40], 0.038);
  addPipe('plumbing', 'B2', 'B2 排水泵井干管', [0.45, -4.35, 4.82], [6.80, -1.25, 3.60], 0.042);

  // -------------------------------------------------------------------------
  // 2. HVAC DUCTS, FCUs & MANIFOLDS (#EF4444 暖通)
  // -------------------------------------------------------------------------
  addBoxNode('hvac', '1F', '1F 客厅风管机 (FCU)', [2.40, 2.74, 2.80], [0.98, 0.24, 0.48], { powerW: 620, stateText: '制冷 24°C' });
  addPipe('hvac', '1F', '1F 客厅线性出风风道', [2.40, 2.74, 2.80], [3.40, 2.74, -0.60], 0.075);
  addPipe('hvac', '1F', '1F 餐厨新风送风支管', [2.40, 2.74, 2.80], [-3.20, 2.72, 2.20], 0.065);
  addBoxNode('hvac', '1F', '1F 地暖分集水器', [-3.20, 0.55, 4.72], [0.55, 0.34, 0.16], { powerW: 45, stateText: '待机' });

  addBoxNode('hvac', '2F', '2F 主卧风管机 (FCU)', [3.40, 5.74, 3.60], [0.95, 0.24, 0.46], { powerW: 520, stateText: '静音 25°C' });
  addBoxNode('hvac', '2F', '2F 次卧风管机 (FCU)', [4.40, 5.74, -0.90], [0.90, 0.24, 0.46], { powerW: 420, stateText: '静音 25°C' });
  addBoxNode('hvac', '2F', '2F 儿房/榻榻米风管机', [-5.80, 5.74, -0.50], [0.90, 0.24, 0.46], { powerW: 420, stateText: '静音 25°C' });
  addPipe('hvac', '2F', '2F 走廊新风主风道', [-4.80, 5.78, 1.40], [3.40, 5.78, 1.40], 0.072);
  addBoxNode('hvac', '2F', '2F 地暖分集水器', [-5.75, 3.85, 3.45], [0.52, 0.32, 0.16], { powerW: 45, stateText: '待机' });

  addBoxNode('hvac', 'B1', 'B1 书房风管机 (FCU)', [4.10, 0.68, -0.80], [0.85, 0.22, 0.44], { powerW: 360, stateText: '新风循环' });
  addBoxNode('hvac', 'B2', 'B2 新风除湿主机 (ERV)', [2.20, -0.35, 2.40], [1.05, 0.28, 0.54], { powerW: 180, stateText: '目标湿度 55%' });
  addPipe('hvac', 'B2', 'B2 地下室除湿新风干管', [0.20, -0.35, 2.40], [4.40, -0.35, 2.40], 0.08);

  // -------------------------------------------------------------------------
  // 3. ELECTRICAL APPLIANCES & PANELS (#FACC15 电器电气)
  // -------------------------------------------------------------------------
  addBoxNode('appliance', '1F', '1F 强电总配电箱', [-6.15, 1.55, -0.95], [0.46, 0.62, 0.16], { powerW: 3200, stateText: '全屋主断路器正常' });
  addBoxNode('appliance', '1F', '1F 客厅嵌入式电视主机', [3.65, 1.45, -1.32], [1.68, 0.96, 0.08], { powerW: 260, stateText: '待机' });
  addBoxNode('appliance', '1F', '1F 东芝嵌入式对开冰箱', [-2.38, 0.96, 3.36], [0.68, 1.82, 0.78], { powerW: 165, stateText: '冷藏 4°C / 冷冻 -18°C' });
  addBoxNode('appliance', '1F', '1F 厨房蒸烤箱与电磁灶', [-5.85, 1.05, 4.55], [0.62, 0.85, 0.58], { powerW: 2400, stateText: '独立 16A 专路待机' });
  addBoxNode('appliance', '1F', '1F 厨房顶吸抽油烟机', [-5.85, 1.92, 4.58], [0.88, 0.42, 0.42], { powerW: 240, stateText: '待机' });

  addBoxNode('appliance', '2F', '2F 洗衣房滚筒洗衣机', [-5.75, 3.72, 3.02], [0.60, 0.84, 0.58], { powerW: 1850, stateText: '待机' });
  addBoxNode('appliance', '2F', '2F 洗衣房热泵烘干机', [-5.75, 4.58, 3.02], [0.60, 0.84, 0.58], { powerW: 950, stateText: '待机' });

  addBoxNode('appliance', 'B2', 'B2 85寸影音厅电视主机', [-1.22, -2.88, 3.26], [0.10, 0.98, 1.78], { powerW: 320, stateText: '影音联动待机' });
  addBoxNode('appliance', 'B2', 'B2 功放及影院机柜', [0.35, -3.95, 4.55], [0.64, 0.95, 0.52], { powerW: 480, stateText: '7.1.4 功放待机' });

  // -------------------------------------------------------------------------
  // 4. SMART HOME DEVICES & SENSORS (#22C55E 智能设备)
  // -------------------------------------------------------------------------
  (Array.isArray(smarthomeDevices) ? smarthomeDevices : []).forEach((dev) => {
    const fk = dev.floor || '1F';
    if (!isFloorOn(fk) || !Array.isArray(dev.anchor) || dev.anchor.length !== 3) return;
    const cat = mapDeviceDomainToXrayCat(dev.domain);
    const lbl = dev.name || dev.entityId || '智能设备';
    if (cat === 'smart') {
      addSmartNode(fk, lbl, dev.anchor, { powerW: dev.powerW, stateText: dev.value || dev.state || '在线' });
    } else if (cat === 'hvac') {
      addDiscWithRing('hvac', fk, `${lbl} (智控节点)`, dev.anchor, 0.11, 0.04, 0.28, { powerW: dev.powerW, stateText: dev.value || dev.state });
    }
  });
  addSmartNode('1F', '1F 入户智能指纹门锁', [-6.35, 1.08, -1.25], { powerW: 5, stateText: '已反锁 · Zigbee 在线' });
  addSmartNode('1F', '1F 客厅中控语音屏', [0.45, 1.42, 4.18], { powerW: 12, stateText: '场景：归家照明' });
  addSmartNode('2F', '2F 过道毫米波存在雷达', [-0.85, 5.95, 1.65], { powerW: 4, stateText: '无人静默' });
  addSmartNode('B2', 'B2 影音厅智能场景面板', [-0.95, -3.15, 1.65], { powerW: 8, stateText: '观影联动就绪' });

  // -------------------------------------------------------------------------
  // 5. NETWORK INFRASTRUCTURE (#FB923C 网络设施)
  // -------------------------------------------------------------------------
  addBoxNode('network', '1F', '1F 弱电总箱 / 主路由 + PoE 交换机', [-6.15, 0.95, -0.95], [0.44, 0.56, 0.16], { powerW: 65, stateText: '万兆光猫 + 16口 PoE++' });
  const netFloor = isFloorOn('1F') ? '1F' : isFloorOn('2F') ? '2F' : isFloorOn('B1') ? 'B1' : 'B2';
  addPipe('network', netFloor, '全屋光纤/Cat6A 垂直弱电主干', [-0.85, wetYMin, 4.35], [-0.85, wetYMax, 4.35], 0.028);

  const apPoints = [
    ['1F', '1F 客厅顶面 Wi-Fi 7 AP', [2.80, 2.95, 1.60]],
    ['1F', '1F 餐厨区顶面 Wi-Fi 7 AP', [-3.20, 2.95, 1.20]],
    ['2F', '2F 主卧过道 Wi-Fi 7 AP', [2.40, 5.95, 2.20]],
    ['2F', '2F 儿房过道 Wi-Fi 7 AP', [-4.80, 5.95, 0.60]],
    ['B1', 'B1 书房顶面 Wi-Fi 7 AP', [4.00, 0.85, -0.60]],
    ['B2', 'B2 影音厅顶面 Wi-Fi 7 AP', [2.60, -0.18, 2.60]],
  ];
  for (const [fk, lbl, pt] of apPoints) {
    if (!isFloorOn(fk)) continue;
    addDiscWithRing('network', fk, lbl, pt, 0.14, 0.04, 0.38, { powerW: 18, stateText: '2.5GbE PoE 在线 · 6GHz' });
    addPipe('network', fk, `${lbl} 支线`, [-0.85, pt[1], 4.35], pt, 0.018, false);
  }

  return catalog;
}
