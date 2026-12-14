import { solveBeamFrameDSM } from './stabileo_fem_solver.mjs?v=20261206_opt174';

/**
 * Studio Precision Engineering & Fine BIM Hardware Analyzer
 * Provides deep component-level engineering data strictly inside `studio.html`:
 *   1. Internal Material Stackup (internalLayers)
 *   2. Structural Stress & Deflection Analysis (stressAnalysis)
 *   3. Performance Gap & Clearance Tolerances (gapTolerances)
 *   4. Fine-Grained BIM Hardware & Fastener Schedule (bimHardwareBom: screws, cam-locks, hinges, slides, anchors)
 */

const SUBSTRATE_PROFILES = {
  '进口阻尼': {
    hingeName: '110° 液压阻尼快装铰链（带三维调节底座）',
    hingeUnitYuan: 48,
    slideName: '450mm 全拉出托底阻尼隐藏滑轨（对）',
    slideUnitYuan: 165,
    coreBoard: '18mm ENF 无醛桉木多层实木板',
    coreModulusMpa: 4300,
    densityKgM3: 680,
  },
  '精工静音': {
    hingeName: '110° 二段力静音缓冲铰链',
    hingeUnitYuan: 32,
    slideName: '450mm 三节静音钢珠滑轨（对）',
    slideUnitYuan: 95,
    coreBoard: '18mm E0 级欧松板 (OSB)',
    coreModulusMpa: 3600,
    densityKgM3: 640,
  },
  '隐藏轨道': {
    hingeName: '重型天地轴隐形合页 / 165° 大角度缓冲铰链',
    hingeUnitYuan: 120,
    slideName: '同步齿条重型托底隐轨（对）',
    slideUnitYuan: 240,
    coreBoard: '22mm 北美实木复合直拼芯板',
    coreModulusMpa: 4800,
    densityKgM3: 720,
  },
  '标准五金': {
    hingeName: '标准液压直臂铰链',
    hingeUnitYuan: 22,
    slideName: '400mm 标准滚珠滑轨（对）',
    slideUnitYuan: 62,
    coreBoard: '18mm E1 级防潮颗粒板',
    coreModulusMpa: 2800,
    densityKgM3: 620,
  },
};

export function analyzePrecisionEngineering({
  name = '',
  kind = 'cabinet',
  dimsMm = { w: 1200, d: 550, h: 2400 },
  matName = '北美白橡原木',
  craftEdge = '极简平口',
  craftSeam = '免拉手反弹',
  craftHw = '进口阻尼',
  formArch = 'cabinet',
  panelCount = null,
} = {}) {
  const w = Math.max(200, Number(dimsMm?.w) || 1200);
  const d = Math.max(40, Number(dimsMm?.d) || 550);
  const h = Math.max(200, Number(dimsMm?.h) || 2400);

  const prof = SUBSTRATE_PROFILES[craftHw] || SUBSTRATE_PROFILES['进口阻尼'];
  const isDoor = kind === 'door' || /door|隐形门|房门/i.test(name);
  const isMirror = kind === 'mirror_cabinet' || /mirror|镜面柜/i.test(name);
  const isFurniture = kind === 'furniture' || /sofa|table|chair|bed|沙发|桌|椅|床/i.test(name);

  // Estimate structural divisions
  const doors = isDoor
    ? 1
    : (panelCount ? Math.max(1, Number(panelCount)) : Math.max(1, Math.min(8, Math.round(w / 480))));
  const bays = Math.max(1, Math.ceil(doors / 2));
  const shelvesPerBay = isDoor ? 0 : Math.max(2, Math.round(h / 420));
  const totalShelves = bays * shelvesPerBay;
  const drawers = isDoor || isFurniture ? 0 : (/drawer|tatami|vanity|island|抽屉|榻榻米/i.test(name) ? Math.max(2, bays * 2) : Math.max(0, bays));

  // 1. Internal Materials Stackup
  const internalLayers = isDoor
    ? [
        { order: 1, name: `面层：${matName}`, thickMm: 1.2, spec: 'PUR 抗刮哑光饰面 / 隐形门防开裂漆', role: '外观饰面' },
        { order: 2, name: '平衡背衬：铝蜂窝减重稳定层', thickMm: 4.0, spec: '双面铝箔防潮抗翘曲', role: '抗变形芯层' },
        { order: 3, name: '内部骨架：桥洞力学隔音实木框', thickMm: 36.0, spec: '42dB 声学阻尼填充 + 双碳纤维拉直器', role: '主受力结构' },
        { order: 4, name: `封边工艺：${craftEdge}`, thickMm: 1.0, spec: '360° 全密闭防水胶封', role: '边缘防护' },
      ]
    : [
        { order: 1, name: `外表面：${matName}`, thickMm: 0.8, spec: '环保哑光 UV / 天然木皮贴面', role: '饰面层' },
        { order: 2, name: `基材芯板：${prof.coreBoard}`, thickMm: 18.0, spec: `甲醛 <= 0.025 mg/m³ · E=${prof.coreModulusMpa} MPa`, role: '主承重板材' },
        { order: 3, name: `封边界面：${craftEdge}（PUR 热熔）`, thickMm: 0.8, spec: '防潮零胶线激光封边，防膨胀开裂', role: '端面密封' },
        { order: 4, name: isMirror ? '防潮背板 + 5mm 环保无铜银镜粘接胶' : '背板：9mm 双面三胺防潮插槽背板', thickMm: 9.0, spec: '背面留 3mm 透气槽防结露', role: '背框拉结' },
      ];

  // 2. Structural Stress & Deflection Analysis (powered by Stabileo-pattern DSM FEM Solver)
  const spanMm = isDoor ? w : Math.max(320, Math.round(w / bays));
  const depthLoadMm = Math.max(220, d);
  const boardThickMm = isDoor ? 45 : 18;
  const uniformLoadNPerMm = isFurniture ? 0.65 : 0.35;
  const fem = solveBeamFrameDSM({
    spanMm,
    depthMm: depthLoadMm,
    thickMm: boardThickMm,
    modulusMpa: prof.coreModulusMpa,
    loadNPerMm: uniformLoadNPerMm,
    supports: 'pinned-pinned',
    numElements: 8,
  });
  const deltaMm = fem.maxDeflectionMm;
  const allowMm = fem.allowDeflectionMm;
  const deflectionRatio = allowMm / Math.max(0.01, deltaMm);

  const areaM2 = ((w * h + w * d * Math.max(2, shelvesPerBay) + h * d * (bays + 1)) / 1_000_000);
  const totalWeightKg = Number((areaM2 * (boardThickMm / 1000) * prof.densityKgM3 * (isDoor ? 0.35 : 0.85) + (isMirror ? w * h * 0.000012 : 0)).toFixed(1));
  const singleDoorKg = Number(((w / doors / 1000) * (h / 1000) * 0.018 * prof.densityKgM3 + (isMirror ? 4.5 : 0)).toFixed(1));
  const hingesPerDoor = h >= 2100 ? 5 : (h >= 1500 ? 4 : 3);
  const hingeLoadKg = Number((singleDoorKg / hingesPerDoor).toFixed(2));
  const wallAnchors = Math.max(4, bays * 3);
  const anchorShearN = Math.round(((totalWeightKg * 1.6) * 9.81) / wallAnchors);
  const safetyFactor = Number(Math.max(1.2, Math.min(6.5, Math.min(deflectionRatio, 9.0 / Math.max(0.5, hingeLoadKg), 1800 / Math.max(50, anchorShearN)))).toFixed(2));
  const stressPassed = safetyFactor >= 2.0 && deltaMm <= allowMm;

  const stressAnalysis = {
    femEngine: fem.engine,
    spanMm,
    deltaMm,
    allowMm,
    maxMomentNm: fem.maxMomentNm,
    maxShearN: fem.maxShearN,
    femSvg: fem.svgDiagram,
    totalWeightKg,
    singleDoorKg,
    hingeLoadKg,
    hingeRatedKg: 9.0,
    anchorShearN,
    anchorRatedN: 1800,
    safetyFactor,
    status: stressPassed ? 'PASS' : 'WARN',
    recommendation: stressPassed
      ? `Stabileo DSM 求解最大层板挠度 ${deltaMm}mm <= 许用 ${allowMm}mm（弯矩 ${fem.maxMomentNm} N·m），结构余量 ${safetyFactor}× 充足。`
      : `当前单跨 ${spanMm}mm DSM 挠度偏大（${deltaMm}mm > ${allowMm}mm，弯矩 ${fem.maxMomentNm} N·m），建议增设竖向中立板或改用 25mm 加厚层板。`,
  };

  // 3. Precision Performance Gaps & Clearances
  const gapTolerances = isDoor
    ? [
        { name: '门扇侧缝 / 锁具间隙', valueMm: '2.5 ± 0.3 mm', purpose: '保证隐藏门开合顺滑不蹭框' },
        { name: '顶部膨胀与下沉调节缝', valueMm: '3.0 ± 0.5 mm', purpose: '适配门洞沉降与季节温湿膨胀' },
        { name: '底部隔音扫地缝', valueMm: '5.0 mm (配升降密封条)', purpose: '兼顾空气对流与关闭密封隔音' },
        { name: '隐形门闭门净回转半径', valueMm: `>= ${Math.round(w * 0.95)} mm`, purpose: '安全通行防撞净空验证' },
      ]
    : [
        { name: '柜门对缝 / 与侧板留缝', valueMm: '2.0 ± 0.3 mm', purpose: '双门联动开启不干涉，视觉横平竖直' },
        { name: '抽屉滑轨单侧安装间隙', valueMm: '12.7 ± 0.2 mm', purpose: '匹配隐藏托底阻尼轨公差规范' },
        { name: '靠墙调平与踢脚收口工艺缝', valueMm: '15.0 mm (含收边条)', purpose: '吸收墙体垂直误差，严丝合缝贴墙' },
        { name: '顶柜封板热胀伸缩 / 空调避让缝', valueMm: '3.0 ~ 5.0 mm', purpose: '防止顶面石膏板开裂及门扇扫顶' },
        { name: '反弹器触发按压行程间隙', valueMm: craftSeam.includes('免拉手') ? '3.2 mm' : '2.0 mm', purpose: '保证按压回弹顺畅触发' },
      ];

  // 4. Fine-Grained BIM Hardware & Fastener Schedule
  const jointCount = (bays + 1) * Math.max(3, shelvesPerBay + 2);
  const camLocks = isDoor ? 0 : jointCount * 2;
  const screwsM4 = isDoor
    ? hingesPerDoor * 8 + 18
    : doors * hingesPerDoor * 6 + drawers * 16 + jointCount * 2 + 24;
  const hingesTotal = isFurniture ? 0 : doors * hingesPerDoor;
  const shelfPins = totalShelves * 4;
  const pushLatches = craftSeam.includes('免拉手') ? doors + drawers : 0;
  const siliconeBumpers = (doors + drawers) * 2;
  const aluminumTrimMeters = Number(((w + h * 2) / 1000).toFixed(1));

  const bimItemsRaw = [
    { ifc: 'IfcMechanicalFastener', name: 'M4×16 304不锈钢沉头自攻螺丝', spec: '铰链/滑轨固定用防锈牙', qty: screwsM4, unit: '颗', unitYuan: 0.35 },
    ...(camLocks > 0 ? [{ ifc: 'IfcMechanicalFastener', name: 'M6×40 偏心三合一连接件+预埋螺母', spec: '箱体隐形拆装拉结', qty: camLocks, unit: '套', unitYuan: 1.8 }] : []),
    ...(hingesTotal > 0 ? [{ ifc: 'IfcDiscreteAccessory', name: prof.hingeName, spec: `单颗承重 9kg · 共 ${doors} 扇门`, qty: hingesTotal, unit: '只', unitYuan: prof.hingeUnitYuan }] : []),
    ...(drawers > 0 ? [{ ifc: 'IfcDiscreteAccessory', name: prof.slideName, spec: '承重 35kg / 次数 80,000+', qty: drawers, unit: '副', unitYuan: prof.slideUnitYuan }] : []),
    ...(shelfPins > 0 ? [{ ifc: 'IfcMechanicalFastener', name: 'Ø5×16 金属防滑硅胶套层板托钉', spec: '活动层板锁止防倾', qty: shelfPins, unit: '颗', unitYuan: 0.9 }] : []),
    { ifc: 'IfcMechanicalFastener', name: 'M8×80 重型防拉拔膨胀螺栓/隐形吊码', spec: `墙体抗剪 <= ${anchorShearN}N/点`, qty: wallAnchors, unit: '颗', unitYuan: 4.5 },
    ...(pushLatches > 0 ? [{ ifc: 'IfcDiscreteAccessory', name: '强磁微缝免拉手反弹器（内置调节齿）', spec: '3.2mm 触发行程', qty: pushLatches, unit: '个', unitYuan: 18 }] : []),
    { ifc: 'IfcDiscreteAccessory', name: 'Ø8mm 透明硅胶防撞静音垫粒', spec: '关门消音减震', qty: siliconeBumpers, unit: '粒', unitYuan: 0.4 },
    { ifc: 'IfcMember', name: '阳极氧化铝型材收边/加强拉直器', spec: `防门板弯曲 (${aluminumTrimMeters}m)`, qty: Math.max(1, Math.ceil(aluminumTrimMeters)), unit: '米', unitYuan: 42 },
  ];

  const items = bimItemsRaw.map((it) => ({
    ...it,
    subtotalYuan: Math.round(it.qty * it.unitYuan),
  }));
  const totalFasteners = screwsM4 + camLocks + shelfPins + wallAnchors + siliconeBumpers;
  const hardwareCostYuan = items.reduce((acc, it) => acc + it.subtotalYuan, 0);

  return {
    meta: { name, kind, formArch, dimsMm: { w, d, h }, doors, drawers, bays, totalShelves },
    internalLayers,
    stressAnalysis,
    gapTolerances,
    bimHardwareBom: {
      items,
      totalFasteners,
      hingesTotal,
      drawers,
      hardwareCostYuan,
    },
  };
}
