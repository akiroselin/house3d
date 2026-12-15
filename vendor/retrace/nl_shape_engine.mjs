/**
 * Zero-LLM Natural-Language 3D Region Redesign Engine (opt149)
 * Parses one-sentence Chinese/English shape & style commands and builds real
 * multi-part Three.js geometry grounded on the selected/box-selected anchor,
 * seamlessly projecting into studio.html Lines, CAD 4-view, Cut-list, DXF & STEP.
 */

export const STYLE_PRESETS = {
  xinzs: {
    id: 'xinzs',
    name: '新中式禅意',
    primaryHex: '#5C4033',
    accentHex: '#94211E',
    frameHex: '#E8DFD1',
    metalHex: '#C8A96E',
    rough: 0.52,
    metal: 0.04,
    edge: '45°海棠角',
    seam: '铜扣手',
  },
  song: {
    id: 'song',
    name: '宋式美学',
    primaryHex: '#8E6D4B',
    accentHex: '#6E8274',
    frameHex: '#EFE8DC',
    metalHex: '#B69B66',
    rough: 0.62,
    metal: 0.02,
    edge: '实木封边',
    seam: '免拉手反弹',
  },
  wabi: {
    id: 'wabi',
    name: '奶油侘寂',
    primaryHex: '#E5DDD0',
    accentHex: '#C4B39D',
    frameHex: '#EFEAE2',
    metalHex: '#8F8272',
    rough: 0.78,
    metal: 0.01,
    edge: '极简平口',
    seam: '隐形铣槽',
  },
  minimal: {
    id: 'minimal',
    name: '现代极简',
    primaryHex: '#D8D6D0',
    accentHex: '#474B55',
    frameHex: '#ECEAE5',
    metalHex: '#3B3F48',
    rough: 0.68,
    metal: 0.03,
    edge: '极简平口',
    seam: '免拉手反弹',
  },
  french: {
    id: 'french',
    name: '法式轻奢',
    primaryHex: '#EDE7DC',
    accentHex: '#C8A96E',
    frameHex: '#F4F0E8',
    metalHex: '#C8A96E',
    rough: 0.44,
    metal: 0.06,
    edge: '黄铜嵌边',
    seam: '铜扣手',
  },
  japandi: {
    id: 'japandi',
    name: '日式原木',
    primaryHex: '#C9A878',
    accentHex: '#7A5B3C',
    frameHex: '#EFE7D6',
    metalHex: '#635342',
    rough: 0.64,
    metal: 0.02,
    edge: '实木封边',
    seam: '隐形铣槽',
  },
  industrial: {
    id: 'industrial',
    name: '工业暗黑',
    primaryHex: '#2E323B',
    accentHex: '#8A5A3B',
    frameHex: '#1F232B',
    metalHex: '#7D8596',
    rough: 0.42,
    metal: 0.55,
    edge: '极简平口',
    seam: '极简长拉手',
  },
  vintage: {
    id: 'vintage',
    name: '温润中古',
    primaryHex: '#7E4528',
    accentHex: '#C8A96E',
    frameHex: '#D8C9B5',
    metalHex: '#C8A96E',
    rough: 0.48,
    metal: 0.05,
    edge: '45°海棠角',
    seam: '铜扣手',
  },
};

const CN_NUM = { 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10 };

function parseCnOrInt(token) {
  if (!token) return null;
  if (/^\d+$/.test(token)) return parseInt(token, 10);
  return CN_NUM[token] ?? null;
}

function parseDimToken(cmd, reList, fallbackMm) {
  for (const re of reList) {
    const m = cmd.match(re);
    if (!m) continue;
    const val = parseFloat(m[1]);
    if (!Number.isFinite(val) || val <= 0) continue;
    const unit = (m[2] || '').toLowerCase();
    const mm = (unit === 'cm' || unit === '厘米')
      ? Math.round(val * 10)
      : ((unit === 'm' || unit === '米' || (!unit && val < 25)) ? Math.round(val * 1000) : Math.round(val));
    return Math.max(80, Math.min(12000, mm));
  }
  return fallbackMm;
}

function parseRelDimDeltaMm(cmd, incRe, decRe) {
  const mInc = cmd.match(incRe);
  if (mInc) {
    const val = parseFloat(mInc[1]);
    if (Number.isFinite(val) && val > 0) {
      const u = (mInc[2] || '').toLowerCase();
      return (u === 'cm' || u === '厘米') ? Math.round(val * 10) : ((u === 'm' || u === '米' || (!u && val < 25)) ? Math.round(val * 1000) : Math.round(val));
    }
  }
  const mDec = cmd.match(decRe);
  if (mDec) {
    const val = parseFloat(mDec[1]);
    if (Number.isFinite(val) && val > 0) {
      const u = (mDec[2] || '').toLowerCase();
      return -((u === 'cm' || u === '厘米') ? Math.round(val * 10) : ((u === 'm' || u === '米' || (!u && val < 25)) ? Math.round(val * 1000) : Math.round(val)));
    }
  }
  return 0;
}

export function parseNaturalDesignCommand(text, fallbackDims = { w: 1200, d: 450, h: 2400 }, context = {}) {
  const cmd = String(text || '').trim();
  const baseW = Math.max(200, Math.round(fallbackDims?.w || 1200));
  const baseD = Math.max(120, Math.round(fallbackDims?.d || 450));
  const baseH = Math.max(200, Math.round(fallbackDims?.h || 2400));

  if (!cmd) {
    return {
      intent: 'unknown',
      action: null,
      isRestore: false,
      style: STYLE_PRESETS.xinzs,
      archetype: 'bogu',
      dimsMm: { w: baseW, d: baseD, h: baseH },
      drawers: 4,
      shelves: 3,
      glassMode: 'frameless',
      hasLed: true,
      colorOverride: null,
      summary: '请输入改动指令',
    };
  }

  if (/(还原|恢复|变回|取消改造|撤回|复原)/.test(cmd) && !/(显示|装回)/.test(cmd)) {
    return { intent: 'restore', action: 'restore', isRestore: true, summary: '已还原区域原始 3D 构件' };
  }

  const hasExplicitArchetype = /(博古架|博古柜|多宝格|展示格|茶室|榻榻米|禅意茶|矮桌|蒲团|茶台|拱形|圆拱|拱门|壁龛|格栅|护墙|木饰面|背景墙|镜面柜|镜柜|镜面|镜门|玻璃柜|展示柜|酒柜|开放柜|开放格|书架|书柜|衣柜|平板|对开门|隐形门|平墙门|暗门|沙发|卡座|餐桌|书桌|茶几)/.test(cmd);
  const hasExplicitStyle = /(新中式|宋式|宋代|青瓷|雅宋|侘寂|奶油|微水泥|洞石|法式|轻奢|日式|原木|japandi|工业|暗黑|黑钢|中古|复古|樱桃木|现代极简)/i.test(cmd);
  const hasRebuildVerb = /(改成|换成|变成|做成|改造成|重构|重做|生成|设计成|整个|整组|分成|拆成|改为|扩展|扩成|加到|增到|加宽|拓宽|扩宽|加高|加深)/.test(cmd);
  const hasHideVerb = /(去掉|删除|删掉|隐藏|移除|拆掉|拆了|拿掉|不要|取消)/.test(cmd);
  const hasShowVerb = /(显示|装回|恢复显示|加回)/.test(cmd);
  const mentionsSubPart = /(玻璃门|镜面|镜门|镜子|柜门|翻门|门板|门|抽屉|拉手|把手|玻璃|层板|隔板|背板|茶壶|茶杯|摆件|桌子|茶桌|椅子|禅椅|灯带)/.test(cmd);

  const splitRx = /(?:变成|改成|换成|改为|做成|分成|拆成|扩展为|扩展成|扩成|加到|增到|替换为?)/;
  const splitParts = cmd.split(splitRx);
  const fromSeg = splitParts.length > 1 ? splitParts[0] : '';
  const targetSeg = splitParts[splitParts.length - 1] || cmd;
  const panelRe1 = /(?:变成|改成|换成|改为|做成|分成|拆成|扩展为|扩展成|扩成|到|为)?\s*(\d+|[一二两三四五六七八九十]{1,2})\s*[个扇块格面幅]\s*(?:镜面|镜门|镜子|玻璃门|柜门|门扇|门板|门)/;
  const panelRe2 = /(\d+|[一二两三四五六七八九十]{1,2})\s*(?:面镜|扇镜|块镜|个镜)/;

  let fromCount = null;
  if (fromSeg) {
    const fm = fromSeg.match(panelRe1) || fromSeg.match(panelRe2);
    if (fm) {
      const fc = parseCnOrInt(fm[1]);
      if (fc !== null) fromCount = Math.max(1, Math.min(12, fc));
    }
  }
  const addDoorM = cmd.match(/(?:增加|多加|再加|扩增|加上)\s*(\d+|[一二两三四五六七八九十]{1,2})\s*[个扇块格面幅]?\s*(?:镜面|镜门|柜门|门扇|门)/);
  const panelMatch = targetSeg.match(panelRe1) || targetSeg.match(panelRe2) || cmd.match(panelRe1) || cmd.match(panelRe2);
  let doorCount = null;
  if (addDoorM && splitParts.length <= 1) {
    const addN = parseCnOrInt(addDoorM[1]);
    if (addN !== null) {
      const refF = fromCount || context?.currentDoorCount || Math.max(2, Math.round(baseW / 600));
      fromCount = refF;
      doorCount = Math.max(2, Math.min(12, refF + addN));
    }
  } else if (panelMatch) {
    const parsedCnt = parseCnOrInt(panelMatch[1]);
    if (parsedCnt !== null) doorCount = Math.max(2, Math.min(12, parsedCnt));
  }

  const negKeepOrig = /(?:不[是在实]?原尺寸|不是按原尺寸|而非原尺寸|不压缩|别压缩)/.test(cmd);
  const forceKeepOrig = !negKeepOrig && /(原尺寸内|只改分格|总宽不变|保持总宽|不改变总宽|尺寸不变)/.test(cmd);
  const wantsExpandWidth = !forceKeepOrig && (
    /(横向扩展|横扩|横向加宽|加宽|拓宽|扩宽|拉宽|延展|延伸|向外扩|等宽扩展|保持单扇宽|按单扇|扩大尺寸|放大尺寸|增大尺寸|变宽|向右扩|向左扩|往右扩|往左扩)/.test(cmd)
    || negKeepOrig
    || Boolean(addDoorM)
  );
  const expandDir = /(向右|往右|右侧扩展)/.test(cmd) ? 'right' : (/(向左|往左|左侧扩展)/.test(cmd) ? 'left' : 'center');

  const wRaw = parseDimToken(cmd, [/(?<![加拓扩拉缩减变收增])宽[度]?\s*[:=到为成]?\s*(\d+(?:\.\d+)?)\s*(mm|毫米|cm|厘米|m|米)?/i, /W\s*[:=]?\s*(\d+(?:\.\d+)?)\s*(mm|cm|m)?/i], null);
  const dRaw = parseDimToken(cmd, [/(?<![加减缩改])深[度]?\s*[:=到为成]?\s*(\d+(?:\.\d+)?)\s*(mm|毫米|cm|厘米|m|米)?/i, /D\s*[:=]?\s*(\d+(?:\.\d+)?)\s*(mm|cm|m)?/i], null);
  const hRaw = parseDimToken(cmd, [/(?<![加增减降改])高[度]?\s*[:=到为成]?\s*(\d+(?:\.\d+)?)\s*(mm|毫米|cm|厘米|m|米)?/i, /H\s*[:=]?\s*(\d+(?:\.\d+)?)\s*(mm|cm|m)?/i], null);

  const relWDelta = parseRelDimDeltaMm(
    cmd,
    /(?:加宽|宽增加|宽度增加|拓宽|扩宽|拉宽)\s*(\d+(?:\.\d+)?)\s*(mm|毫米|cm|厘米|m|米)?/i,
    /(?:缩窄|减宽|变窄|收窄)\s*(\d+(?:\.\d+)?)\s*(mm|毫米|cm|厘米|m|米)?/i
  );
  const relDDelta = parseRelDimDeltaMm(
    cmd,
    /(?:加深|深度增加)\s*(\d+(?:\.\d+)?)\s*(mm|毫米|cm|厘米|m|米)?/i,
    /(?:减深|缩浅|改浅)\s*(\d+(?:\.\d+)?)\s*(mm|毫米|cm|厘米|m|米)?/i
  );
  const relHDelta = parseRelDimDeltaMm(
    cmd,
    /(?:加高|增高|高度增加)\s*(\d+(?:\.\d+)?)\s*(mm|毫米|cm|厘米|m|米)?/i,
    /(?:减高|降低|改矮)\s*(\d+(?:\.\d+)?)\s*(mm|毫米|cm|厘米|m|米)?/i
  );
  const scaleMultM = cmd.match(/(?:横向|宽度|整体)\s*(?:扩大|放大|增加)\s*(\d+(?:\.\d+)?)\s*(%|倍)/);

  let w = wRaw ?? baseW;
  if (wRaw === null) {
    if (relWDelta !== 0) {
      w = Math.max(300, Math.min(12000, baseW + relWDelta));
    } else if (scaleMultM) {
      const mv = parseFloat(scaleMultM[1]);
      if (Number.isFinite(mv) && mv > 0) {
        const fac = scaleMultM[2] === '%' ? (1 + mv / 100) : mv;
        w = Math.max(300, Math.min(12000, Math.round(baseW * fac)));
      }
    } else if (wantsExpandWidth && doorCount !== null) {
      const refFrom = fromCount || context?.currentDoorCount || Math.max(2, Math.round(baseW / 600));
      w = Math.max(400, Math.min(12000, Math.round(baseW * (doorCount / Math.max(1, refFrom)))));
    } else if (wantsExpandWidth) {
      w = Math.max(400, Math.min(12000, Math.round(baseW * 1.25)));
    }
  }
  const d = dRaw ?? Math.max(120, Math.min(3000, baseD + relDDelta));
  const h = hRaw ?? Math.max(200, Math.min(6000, baseH + relHDelta));
  const hasDimChange = (w !== baseW) || (d !== baseD) || (h !== baseH);

  let colorOverride = null;
  if (/(朱砂|红漆|中国红)/.test(cmd)) colorOverride = '#94211E';
  else if (/(胡桃|深木)/.test(cmd)) colorOverride = '#5C4033';
  else if (/(白橡|原木)/.test(cmd)) colorOverride = '#C9A878';
  else if (/(奶油白|哑光白|纯白)/.test(cmd)) colorOverride = '#E8DFD1';
  else if (/(曜石黑|黑色|哑光黑|炭黑)/.test(cmd)) colorOverride = '#252932';
  else if (/(青瓷|玉石|鼠尾草)/.test(cmd)) colorOverride = '#6E8274';
  else if (/(黄铜|香槟金)/.test(cmd)) colorOverride = '#C8A96E';

  const hasGlassStyle = /(长虹|磨砂|油砂|无框玻璃|清玻|透明玻璃|玻璃)/.test(cmd);

  // Classify incremental sub-part / resize edits BEFORE full replacement rebuild
  if (!hasExplicitArchetype && doorCount === null && !wantsExpandWidth) {
    if (hasHideVerb && mentionsSubPart) {
      return { intent: 'subpart_edit', action: 'hide', isRestore: false, dimsMm: { w, d, h }, colorOverride, summary: cmd };
    }
    if (hasShowVerb && mentionsSubPart) {
      return { intent: 'subpart_edit', action: 'show', isRestore: false, dimsMm: { w, d, h }, colorOverride, summary: cmd };
    }
    if (mentionsSubPart && (colorOverride || hasGlassStyle || hasExplicitStyle)) {
      return { intent: 'subpart_edit', action: 'material', isRestore: false, dimsMm: { w, d, h }, colorOverride, summary: cmd };
    }
    if ((wRaw !== null || dRaw !== null || hRaw !== null || hasDimChange) && !hasExplicitStyle) {
      return { intent: 'subpart_edit', action: 'resize', isRestore: false, dimsMm: { w, d, h }, colorOverride, summary: `调整尺寸至 ${w}×${d}×${h} mm` };
    }
  } else if (hasHideVerb && !hasRebuildVerb && !hasExplicitStyle && doorCount === null && !wantsExpandWidth) {
    // e.g. "去掉里面的博古格" without style/rebuild intent -> hide matching sub-parts instead of destroying real model
    return { intent: 'subpart_edit', action: 'hide', isRestore: false, dimsMm: { w, d, h }, colorOverride, summary: cmd };
  }

  if (!hasExplicitArchetype && !hasExplicitStyle && !hasRebuildVerb && doorCount === null && !wantsExpandWidth) {
    return { intent: 'unknown', action: null, isRestore: false, dimsMm: { w, d, h }, colorOverride, summary: cmd };
  }

  let style = STYLE_PRESETS.minimal;
  if (/(宋式|宋代|青瓷|雅宋)/.test(cmd)) style = STYLE_PRESETS.song;
  else if (/(新中式|中式|禅意|博古|多宝)/.test(cmd)) style = STYLE_PRESETS.xinzs;
  else if (/(侘寂|奶油|微水泥|洞石)/.test(cmd)) style = STYLE_PRESETS.wabi;
  else if (/(法式|轻奢|雕花|线框)/.test(cmd)) style = STYLE_PRESETS.french;
  else if (/(日式|原木|白橡|MUJI|japandi)/i.test(cmd)) style = STYLE_PRESETS.japandi;
  else if (/(工业|暗黑|黑钢|铁艺|loft)/i.test(cmd)) style = STYLE_PRESETS.industrial;
  else if (/(中古|复古|樱桃木|柚木|包豪斯)/.test(cmd)) style = STYLE_PRESETS.vintage;

  let archetype = context?.currentArchetype || 'cabinet';
  if (/(镜面柜|镜柜|镜面|镜门|镜子)/.test(cmd)) archetype = 'mirror_cabinet';
  else if (/(博古|多宝格|展示格)/.test(cmd)) archetype = 'bogu';
  else if (/(茶室|榻榻米|禅意茶|矮桌|蒲团|茶台)/.test(cmd)) archetype = 'tatami_tea';
  else if (/(拱形|圆拱|拱门|壁龛)/.test(cmd)) archetype = 'arch_niche';
  else if (/(格栅|护墙|木饰面|背景墙)/.test(cmd)) archetype = 'slat_wall';
  else if (/(玻璃柜|无框玻璃|长虹玻璃|展示柜|酒柜)/.test(cmd)) archetype = 'glass_cabinet';
  else if (/(开放柜|开放格|书架|书柜)/.test(cmd)) archetype = 'open_shelf';
  else if (/(隐形门|平墙门|暗门)/.test(cmd)) archetype = 'hidden_door';
  else if (/(沙发|卡座)/.test(cmd)) archetype = 'sofa';
  else if (/(餐桌|书桌|茶几|桌子)/.test(cmd)) archetype = 'table';
  else if (/(床|床头)/.test(cmd)) archetype = 'bed';

  let drawers = archetype === 'bogu' ? 4 : 3;
  const dm = cmd.match(/(\d+|[一二两三四五六七八九十])\s*[格个排层]?\s*抽屉/);
  if (dm) {
    const parsedDrw = parseCnOrInt(dm[1]);
    if (parsedDrw !== null) drawers = Math.max(0, Math.min(10, parsedDrw));
  } else if (/(无抽屉|去掉抽屉|去抽屉)/.test(cmd)) {
    drawers = 0;
  }

  let shelves = 3;
  const sm = cmd.match(/(\d+|[一二两三四五六七八九十])\s*[层格]\s*(?:层板|开放|书)?/);
  if (sm) {
    const parsedShf = parseCnOrInt(sm[1]);
    if (parsedShf !== null) shelves = Math.max(1, Math.min(8, parsedShf));
  }

  let glassMode = archetype === 'bogu' || archetype === 'glass_cabinet' ? 'frameless' : 'none';
  if (/(去玻璃|无玻璃|不要玻璃|纯开放|开放式)/.test(cmd)) glassMode = 'none';
  else if (/(长虹|磨砂|油砂)/.test(cmd)) glassMode = 'fluted';
  else if (/(无框玻璃|玻璃门|清玻)/.test(cmd)) glassMode = 'frameless';

  const hasLed = !/(不要灯|无灯|关灯)/.test(cmd) && (/(灯带|暖光|氛围灯|洗墙|灯槽)/.test(cmd) || archetype === 'bogu' || archetype === 'arch_niche' || archetype === 'slat_wall');
  const mirrorPanels = archetype === 'mirror_cabinet' ? (doorCount || context?.currentDoorCount || 4) : null;
  const expandTag = wantsExpandWidth && w !== baseW ? ` · 横扩 ${baseW}→${w}mm` : '';

  return {
    intent: 'rebuild_region',
    action: 'rebuild',
    isRestore: false,
    style,
    archetype,
    dimsMm: { w, d, h },
    drawers,
    shelves,
    glassMode,
    hasLed,
    colorOverride,
    fromCount,
    doorCount,
    mirrorPanels,
    expandWidth: wantsExpandWidth,
    expandDir,
    summary: mirrorPanels
      ? `${style.name} · 镜面柜 ${mirrorPanels}扇镜面${expandTag} (${w}×${d}×${h}mm)`
      : (doorCount ? `${style.name} · ${archetype} ${doorCount}门${expandTag} (${w}×${d}×${h}mm)` : `${style.name} · ${archetype}${expandTag} (${w}×${d}×${h}mm)`),
  };
}

/**
 * Incrementally edit real existing 3D sub-meshes (hide/show/material) without replacing the assembly with a placeholder box.
 */
export function applyIncrementalMeshCommand(THREE, cmdText, rawMeshes = [], camera = null) {
  const cmd = String(cmdText || '').trim();
  const parsed = parseNaturalDesignCommand(cmd);
  const allMeshes = [];
  for (const root of (rawMeshes || [])) {
    if (!root) continue;
    root.updateWorldMatrix?.(true, true);
    if (root.traverse) root.traverse((ch) => { if (ch.isMesh && ch.geometry) allMeshes.push(ch); });
    else if (root.isMesh) allMeshes.push(root);
  }
  if (!allMeshes.length) {
    return { changed: false, count: 0, matchedNames: [], summary: '请先选中或框选要编辑的 3D 构件' };
  }

  // Filter pool by action visibility
  const action = parsed.action || (/(显示|装回)/.test(cmd) ? 'show' : (/(去掉|删除|删掉|隐藏|移除|拆)/.test(cmd) ? 'hide' : 'material'));
  const pool = allMeshes.filter((m) => action === 'show' ? Boolean(m.userData?._nlHidden) : !m.userData?._nlHidden);
  if (!pool.length) {
    return { changed: false, count: 0, matchedNames: [], summary: action === 'show' ? '没有可恢复显示的隐藏子件' : '当前选中区域无可见子件' };
  }

  // Camera-relative right direction so "左边 / 右边" always matches what the user sees on screen
  const rightVec = new THREE.Vector3(1, 0, 0);
  if (camera && camera.quaternion) rightVec.applyQuaternion(camera.quaternion);
  rightVec.y = 0;
  if (rightVec.lengthSq() < 1e-4) rightVec.set(1, 0, 0);
  else rightVec.normalize();

  const infos = pool.map((m) => {
    const b = new THREE.Box3().setFromObject(m);
    const c = b.isEmpty() ? new THREE.Vector3() : b.getCenter(new THREE.Vector3());
    return { mesh: m, name: String(m.name || ''), center: c, uRaw: c.dot(rightVec), yRaw: c.y };
  });
  let minU = Infinity, maxU = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const it of infos) {
    minU = Math.min(minU, it.uRaw); maxU = Math.max(maxU, it.uRaw);
    minY = Math.min(minY, it.yRaw); maxY = Math.max(maxY, it.yRaw);
  }
  const spanU = Math.max(0.05, maxU - minU);
  const spanY = Math.max(0.05, maxY - minY);
  infos.forEach((it) => {
    it.u = (it.uRaw - minU) / spanU;
    it.v = (it.yRaw - minY) / spanY;
  });

  // 1. Sub-part category matching
  let candidates = infos;
  if (/玻璃门/.test(cmd)) {
    candidates = infos.filter((it) => /(glass.*door|door.*glass|glass)/i.test(it.name));
  } else if (/翻门|下翻/.test(cmd)) {
    candidates = infos.filter((it) => /flap/i.test(it.name));
  } else if (/柜门|门板|门/.test(cmd)) {
    const nonGlassDoors = infos.filter((it) => /(door|leaf|flap)/i.test(it.name) && !/glass/i.test(it.name));
    const allDoors = infos.filter((it) => /(door|leaf|flap|glassdoor)/i.test(it.name));
    // If user mentions left/right singular door and solid side doors exist, prefer those unless they said glass
    candidates = (/(左|右)/.test(cmd) && nonGlassDoors.length >= 2) ? nonGlassDoors : allDoors;
  } else if (/抽屉/.test(cmd)) {
    candidates = infos.filter((it) => /(drw|drawer)/i.test(it.name));
  } else if (/拉手|把手|扣手/.test(cmd)) {
    candidates = infos.filter((it) => /(pull|handle)/i.test(it.name));
  } else if (/玻璃/.test(cmd)) {
    candidates = infos.filter((it) => /glass/i.test(it.name));
  } else if (/博古/.test(cmd)) {
    candidates = infos.filter((it) => /bogu/i.test(it.name));
  } else if (/层板|隔板/.test(cmd)) {
    candidates = infos.filter((it) => /shelf/i.test(it.name));
  } else if (/背板/.test(cmd)) {
    candidates = infos.filter((it) => /back/i.test(it.name));
  } else if (/茶壶|茶杯|摆件|石头/.test(cmd)) {
    candidates = infos.filter((it) => /(teapot|teacup|stone)/i.test(it.name));
  } else if (/桌子|茶桌|茶台/.test(cmd)) {
    candidates = infos.filter((it) => /table/i.test(it.name));
  } else if (/椅子|禅椅/.test(cmd)) {
    candidates = infos.filter((it) => /chair/i.test(it.name));
  }

  if (!candidates.length) {
    return { changed: false, count: 0, matchedNames: [], summary: `当前选中组件内未找到与「${cmd}」对应的子网格` };
  }

  // 2. Spatial side filtering
  let selected = candidates;
  const wantAll = /(所有|全部|两边|都)/.test(cmd);
  if (!wantAll && candidates.length > 1) {
    if (/(左边|左侧|最左|左面|左扇|左)/.test(cmd)) {
      const sorted = [...candidates].sort((a, b) => a.u - b.u);
      const leftHalf = sorted.filter((it) => it.u <= 0.45);
      selected = /(全|所有)/.test(cmd) && leftHalf.length ? leftHalf : [sorted[0]];
    } else if (/(右边|右侧|最右|右面|右扇|右)/.test(cmd)) {
      const sorted = [...candidates].sort((a, b) => b.u - a.u);
      const rightHalf = sorted.filter((it) => it.u >= 0.55);
      selected = /(全|所有)/.test(cmd) && rightHalf.length ? rightHalf : [sorted[0]];
    } else if (/(中间|中部)/.test(cmd)) {
      const mid = candidates.filter((it) => it.u >= 0.25 && it.u <= 0.75);
      if (mid.length) selected = mid;
    }
    if (/(上面|上部|顶部|上层)/.test(cmd)) {
      const top = selected.filter((it) => it.v >= 0.55);
      if (top.length) selected = top;
    } else if (/(下面|下部|底部|下层)/.test(cmd)) {
      const bot = selected.filter((it) => it.v <= 0.45);
      if (bot.length) selected = bot;
    }
  }

  // If hiding/showing a door, also include its closely co-located handle/pull (< 250mm distance & similar U)
  const finalMeshes = new Set(selected.map((it) => it.mesh));
  if (/门/.test(cmd) && !/拉手/.test(cmd)) {
    for (const s of selected) {
      for (const it of infos) {
        if (/(handle|pull)/i.test(it.name) && it.center.distanceTo(s.center) < 0.35 && Math.abs(it.u - s.u) < 0.22) {
          finalMeshes.add(it.mesh);
        }
      }
    }
  }

  const matchedNames = [];
  for (const m of finalMeshes) {
    if (!m.userData) m.userData = {};
    if (action === 'hide') {
      m.userData._nlHidden = true;
      m.visible = false;
    } else if (action === 'show') {
      m.userData._nlHidden = false;
      m.visible = true;
    } else if (action === 'material') {
      let mat;
      if (/(长虹|磨砂|油砂)/.test(cmd)) {
        mat = new THREE.MeshStandardMaterial({ color: 0xDAE7EE, roughness: 0.4, metalness: 0.06, transparent: true, opacity: 0.62, depthWrite: false });
      } else if (/(清玻|无框玻璃|透明玻璃|玻璃)/.test(cmd)) {
        mat = new THREE.MeshStandardMaterial({ color: 0xB8D8E8, roughness: 0.06, metalness: 0.08, transparent: true, opacity: 0.24, depthWrite: false });
      } else {
        const hex = parsed.colorOverride || (/(胡桃)/.test(cmd) ? '#5C4033' : '#C8A97E');
        mat = new THREE.MeshStandardMaterial({ color: hex, roughness: 0.48, metalness: /(金属|铜)/.test(cmd) ? 0.72 : 0.05 });
      }
      m.userData._nlMatOverride = mat;
      m.material = mat;
    }
    matchedNames.push(m.name || 'Part');
  }

  const verbText = action === 'hide' ? '已隐藏/移除' : (action === 'show' ? '已恢复显示' : '已改材质');
  return {
    changed: matchedNames.length > 0,
    action,
    count: matchedNames.length,
    matchedNames,
    summary: `${verbText} ${matchedNames.length} 个实景子件（${matchedNames.slice(0, 2).join(', ')}${matchedNames.length > 2 ? '…' : ''}）`,
  };
}

function addPart(THREE, grp, name, w, h, d, x, y, z, mat, opts = {}) {
  const geo = new THREE.BoxGeometry(Math.max(0.004, w), Math.max(0.004, h), Math.max(0.004, d));
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = name;
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.userData = { preserveMat: opts.preserveMat !== false, sopRole: opts.sopRole || 'part' };
  grp.add(mesh);
  return mesh;
}

/**
 * Extract full 6-DoF orientation frame (tx, ty, tz, pitchRad, yawRad, rollRad)
 * so rebuilding or restyling a component never flips North-South / East-West or front/back/left/right.
 */
export function detect6DofFrame(THREE, meshesOrBox, opts = {}) {
  const list = Array.isArray(meshesOrBox) ? meshesOrBox.filter(Boolean) : (meshesOrBox ? [meshesOrBox] : []);
  const box = new THREE.Box3();
  for (const m of list) {
    if (m && typeof m.updateMatrixWorld === 'function') {
      m.updateMatrixWorld(true);
      box.expandByObject(m);
    } else if (m && m.isBox3) {
      box.union(m);
    }
  }
  const sz = new THREE.Vector3();
  const ctr = new THREE.Vector3();
  if (!box.isEmpty()) {
    box.getSize(sz);
    box.getCenter(ctr);
  } else {
    sz.set(1.2, 2.4, 0.5);
    ctr.set(0, 1.2, 0);
  }

  const prev = opts.prevFrame || list.find((m) => m?.userData?._frame6Dof)?.userData?._frame6Dof || null;
  let axisMode;
  let yawRad;
  let pitchRad = 0;
  let rollRad = 0;

  if (prev && Number.isFinite(prev.yawRad)) {
    yawRad = prev.yawRad;
    pitchRad = Number.isFinite(prev.pitchRad) ? prev.pitchRad : 0;
    rollRad = Number.isFinite(prev.rollRad) ? prev.rollRad : 0;
    axisMode = prev.axisMode || (Math.abs(Math.sin(yawRad)) > 0.5 ? 'NS' : 'EW');
  } else {
    // Semantic front/back detection from child mesh names inside group
    const FRONT_RE = /door|handle|pull|drawer|drw|front|mirror|glass|screen|faucet|bogu_pull|knob|sofa_front|cushion/i;
    const BACK_RE = /backpanel|back_panel|_back$|wallback/i;
    const fSum = new THREE.Vector3();
    let fCnt = 0;
    const bSum = new THREE.Vector3();
    let bCnt = 0;
    const tmpBox = new THREE.Box3();
    const tmpCtr = new THREE.Vector3();

    const scanNode = (root) => {
      if (!root) return;
      const visit = (n) => {
        if (n.isMesh && n.name) {
          tmpBox.setFromObject(n);
          if (!tmpBox.isEmpty()) {
            tmpBox.getCenter(tmpCtr);
            if (FRONT_RE.test(n.name)) {
              fSum.add(tmpCtr);
              fCnt += 1;
            } else if (BACK_RE.test(n.name)) {
              bSum.add(tmpCtr);
              bCnt += 1;
            }
          }
        }
      };
      if (typeof root.traverse === 'function') root.traverse(visit);
      else visit(root);
    };
    list.forEach(scanNode);

    const vFront = new THREE.Vector3(0, 0, 0);
    if (fCnt > 0) {
      fSum.divideScalar(fCnt);
      vFront.set(fSum.x - ctr.x, 0, fSum.z - ctr.z);
    } else if (bCnt > 0) {
      bSum.divideScalar(bCnt);
      vFront.set(ctr.x - bSum.x, 0, ctr.z - bSum.z);
    }

    axisMode = sz.z > sz.x * 1.12 ? 'NS' : 'EW';
    if (axisMode === 'NS') {
      if (Math.abs(vFront.x) > 0.015) {
        yawRad = vFront.x >= 0 ? Math.PI / 2 : -Math.PI / 2;
      } else if (opts.cameraPos) {
        yawRad = (opts.cameraPos.x - ctr.x) >= 0 ? Math.PI / 2 : -Math.PI / 2;
      } else {
        yawRad = Math.PI / 2;
      }
    } else {
      if (Math.abs(vFront.z) > 0.015) {
        yawRad = vFront.z >= 0 ? 0 : Math.PI;
      } else if (opts.cameraPos) {
        yawRad = (opts.cameraPos.z - ctr.z) >= 0 ? 0 : Math.PI;
      } else {
        yawRad = 0;
      }
    }

    if (opts.preservePitchRoll && list[0]?.rotation) {
      pitchRad = Number(list[0].rotation.x) || 0;
      rollRad = Number(list[0].rotation.z) || 0;
    }
  }

  const wMm = Math.max(200, Math.round((axisMode === 'NS' ? sz.z : sz.x) * 1000));
  const dMm = Math.max(120, Math.round((axisMode === 'NS' ? sz.x : sz.z) * 1000));
  const hMm = Math.max(200, Math.round(sz.y * 1000));

  // Normalize yaw into [-PI, PI] for crisp directional label
  const ny = Math.atan2(Math.sin(yawRad), Math.cos(yawRad));
  let facingLabel = '朝南 (+Z)';
  if (Math.abs(ny - Math.PI / 2) < 0.45) facingLabel = '朝东 (+X)';
  else if (Math.abs(ny + Math.PI / 2) < 0.45) facingLabel = '朝西 (-X)';
  else if (Math.abs(ny) > Math.PI * 0.72) facingLabel = '朝北 (-Z)';

  return {
    cx: ctr.x,
    minY: box.isEmpty() ? 0 : box.min.y,
    cz: ctr.z,
    wMm,
    dMm,
    hMm,
    yawRad,
    pitchRad,
    rollRad,
    axisMode,
    axisLabel: axisMode === 'NS' ? '南北向' : '东西向',
    facingLabel,
  };
}

export function buildRedesignedRegionGroup(THREE, parsed, anchor = {}) {
  const style = parsed?.style || STYLE_PRESETS.xinzs;
  const dims = parsed?.dimsMm || { w: 1200, d: 450, h: 2400 };
  const wM = Math.max(0.2, dims.w / 1000);
  const dM = Math.max(0.12, dims.d / 1000);
  const hM = Math.max(0.2, dims.h / 1000);
  const frame = anchor?.frame6Dof || null;
  const yawRad = Number.isFinite(frame?.yawRad) ? frame.yawRad : (Number.isFinite(anchor?.yawRad) ? anchor.yawRad : 0);
  const pitchRad = Number.isFinite(frame?.pitchRad) ? frame.pitchRad : 0;
  const rollRad = Number.isFinite(frame?.rollRad) ? frame.rollRad : 0;
  const minY = Number.isFinite(anchor?.minY) ? anchor.minY : (Number.isFinite(frame?.minY) ? frame.minY : 0);
  const origWM = Number.isFinite(anchor?.origWM) ? anchor.origWM : wM;
  const dirShiftLocal = parsed?.expandDir === 'right' ? (wM - origWM) * 0.5 : (parsed?.expandDir === 'left' ? -(wM - origWM) * 0.5 : 0);
  const baseCx = Number.isFinite(anchor?.center?.x) ? anchor.center.x : (Number.isFinite(frame?.cx) ? frame.cx : 0);
  const baseCz = Number.isFinite(anchor?.center?.z) ? anchor.center.z : (Number.isFinite(frame?.cz) ? frame.cz : 0);
  const worldShiftX = dirShiftLocal * Math.cos(yawRad);
  const worldShiftZ = -dirShiftLocal * Math.sin(yawRad);
  const cx = baseCx + worldShiftX;
  const cz = baseCz + worldShiftZ;

  const baseName = `${parsed?.archetype || 'region'}_${Date.now().toString().slice(-4)}`;
  const grp = new THREE.Group();
  grp.name = baseName;

  const primaryMat = new THREE.MeshStandardMaterial({
    color: parsed?.colorOverride || style.primaryHex,
    roughness: style.rough,
    metalness: style.metal,
  });
  const frameMat = new THREE.MeshStandardMaterial({
    color: style.frameHex,
    roughness: Math.min(0.85, style.rough + 0.08),
    metalness: style.metal * 0.5,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: style.accentHex,
    roughness: 0.36,
    metalness: 0.08,
  });
  const metalMat = new THREE.MeshStandardMaterial({
    color: style.metalHex,
    roughness: 0.25,
    metalness: 0.85,
  });
  const ledMat = new THREE.MeshStandardMaterial({
    color: 0xFFE3A8,
    emissive: 0xFFAE42,
    emissiveIntensity: 0.85,
    roughness: 0.3,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: parsed?.glassMode === 'fluted' ? 0xDAE7EE : 0xB8D8E8,
    roughness: parsed?.glassMode === 'fluted' ? 0.38 : 0.06,
    metalness: 0.08,
    transparent: true,
    opacity: parsed?.glassMode === 'fluted' ? 0.58 : 0.24,
    depthWrite: false,
  });

  const arch = parsed?.archetype || 'cabinet';
  const y0 = 0;
  const t = 0.022;

  if (arch === 'bogu') {
    const bodyMat = frameMat;
    const walnutMat = primaryMat;
    const drwRows = parsed.drawers > 0 ? 1 : 0;
    const lowerH = drwRows ? Math.min(0.42, hM * 0.22) : 0.06;
    const toeH = 0.05;
    addPart(THREE, grp, `${baseName}_ToeKick`, wM - 0.02, toeH, dM - 0.04, 0, y0 + toeH * 0.5, 0, metalMat, { sopRole: 'toekick' });
    addPart(THREE, grp, `${baseName}_BackPanel`, wM, hM - toeH, t, 0, y0 + toeH + (hM - toeH) * 0.5, -dM * 0.5 + t * 0.5, bodyMat, { preserveMat: false, sopRole: 'carcass' });
    addPart(THREE, grp, `${baseName}_SidePanel_L`, t, hM - toeH, dM, -wM * 0.5 + t * 0.5, y0 + toeH + (hM - toeH) * 0.5, 0, bodyMat, { preserveMat: false, sopRole: 'carcass' });
    addPart(THREE, grp, `${baseName}_SidePanel_R`, t, hM - toeH, dM, wM * 0.5 - t * 0.5, y0 + toeH + (hM - toeH) * 0.5, 0, bodyMat, { preserveMat: false, sopRole: 'carcass' });
    addPart(THREE, grp, `${baseName}_TopPanel`, wM, t, dM, 0, y0 + hM - t * 0.5, 0, bodyMat, { preserveMat: false, sopRole: 'carcass' });
    addPart(THREE, grp, `${baseName}_BottomPanel`, wM, t, dM, 0, y0 + toeH + t * 0.5, 0, bodyMat, { preserveMat: false, sopRole: 'carcass' });

    if (drwRows > 0 && parsed.drawers > 0) {
      const cnt = Math.max(1, Math.min(6, parsed.drawers));
      const drwZoneY0 = y0 + toeH + t;
      const drwH = lowerH - t;
      addPart(THREE, grp, `${baseName}_MidShelfTop`, wM - t * 2, t, dM - t, 0, drwZoneY0 + drwH + t * 0.5, 0, bodyMat, { preserveMat: false });
      const cellW = (wM - t * 2) / cnt;
      for (let i = 0; i < cnt; i++) {
        const dx = -wM * 0.5 + t + cellW * (i + 0.5);
        addPart(THREE, grp, `${baseName}_LowerDrawer_${i + 1}`, cellW - 0.006, drwH - 0.008, dM * 0.88, dx, drwZoneY0 + drwH * 0.5, dM * 0.04, bodyMat, { preserveMat: false, sopRole: 'drawer' });
        addPart(THREE, grp, `${baseName}_LowerPull_${i + 1}`, Math.min(0.14, cellW * 0.38), 0.012, 0.016, dx, drwZoneY0 + drwH * 0.78, dM * 0.5 + 0.004, metalMat, { sopRole: 'handle' });
      }
    }

    // Center recessed Bogu display frame (clamped within carcass wM/hM)
    const boguY0 = y0 + toeH + lowerH + t;
    const boguH = Math.max(0.18, hM - toeH - lowerH - t * 2);
    const boguW = Math.max(0.18, Math.min(wM - t * 2 - 0.02, Math.min(wM * 0.68, Math.max(0.32, wM - 0.16))));
    addPart(THREE, grp, `${baseName}_BoguShowBack`, boguW, boguH, 0.016, 0, boguY0 + boguH * 0.5, -dM * 0.5 + 0.028, walnutMat);
    addPart(THREE, grp, `${baseName}_BoguStile_L`, 0.024, boguH * 0.88, dM * 0.8, -boguW * 0.34, boguY0 + boguH * 0.5, 0, walnutMat);
    addPart(THREE, grp, `${baseName}_BoguStile_R`, 0.024, boguH * 0.88, dM * 0.8, boguW * 0.34, boguY0 + boguH * 0.5, 0, walnutMat);
    addPart(THREE, grp, `${baseName}_BoguRail_Top`, boguW * 0.68, 0.022, dM * 0.8, 0, boguY0 + boguH * 0.92, 0, walnutMat);
    addPart(THREE, grp, `${baseName}_BoguRail_MidTop`, boguW * 0.68, 0.022, dM * 0.8, 0, boguY0 + boguH * 0.76, 0, walnutMat);
    addPart(THREE, grp, `${baseName}_BoguRail_MidBot`, boguW * 0.68, 0.022, dM * 0.8, 0, boguY0 + boguH * 0.2, 0, walnutMat);
    addPart(THREE, grp, `${baseName}_BoguRail_Bot`, boguW * 0.68, 0.022, dM * 0.8, 0, boguY0 + boguH * 0.08, 0, walnutMat);

    // 2x4 vermilion/accent medicine-style apothecary drawers inside Bogu core
    const apRows = boguH > 1.25 ? 4 : 3;
    const apZoneY0 = boguY0 + boguH * 0.215;
    const apZoneH = boguH * 0.53;
    const apRowH = apZoneH / apRows;
    const apColW = (boguW * 0.62) / 2;
    for (let r = 0; r < apRows; r++) {
      for (let c = 0; c < 2; c++) {
        const ax = (c === 0 ? -0.5 : 0.5) * apColW;
        const ay = apZoneY0 + apRowH * (r + 0.5);
        addPart(THREE, grp, `${baseName}_BoguGridDrw_${r * 2 + c + 1}`, apColW - 0.006, apRowH - 0.006, dM * 0.72, ax, ay, 0.02, accentMat, { sopRole: 'drawer' });
        addPart(THREE, grp, `${baseName}_BoguGridPull_${r * 2 + c + 1}`, 0.024, 0.024, 0.014, ax, ay, dM * 0.38, metalMat, { sopRole: 'handle' });
      }
    }

    // Flanking side shelves + LED strips
    const sideSpan = (wM - boguW) * 0.48;
    if (sideSpan > 0.09) {
      for (const sSign of [-1, 1]) {
        const sx = sSign * (boguW * 0.5 + sideSpan * 0.5);
        addPart(THREE, grp, `${baseName}_BoguDiv_${sSign < 0 ? 'L' : 'R'}`, t, boguH, dM * 0.86, sSign * boguW * 0.5, boguY0 + boguH * 0.5, 0, bodyMat, { preserveMat: false });
        addPart(THREE, grp, `${baseName}_SideShelf1_${sSign < 0 ? 'L' : 'R'}`, sideSpan, 0.018, dM * 0.78, sx, boguY0 + boguH * 0.35, 0, walnutMat);
        addPart(THREE, grp, `${baseName}_SideShelf2_${sSign < 0 ? 'L' : 'R'}`, sideSpan, 0.018, dM * 0.78, sx, boguY0 + boguH * 0.68, 0, walnutMat);
        if (parsed.hasLed) {
          addPart(THREE, grp, `${baseName}_BoguLED_${sSign < 0 ? 'L' : 'R'}`, 0.014, boguH * 0.84, 0.016, sx + sSign * (sideSpan * 0.38), boguY0 + boguH * 0.5, -dM * 0.4, ledMat, { sopRole: 'led' });
        }
      }
    }

    if (parsed.glassMode !== 'none') {
      const doorW = (boguW * 0.5) - 0.004;
      addPart(THREE, grp, `${baseName}_GlassDoor_L`, doorW, boguH - 0.01, 0.008, -boguW * 0.25, boguY0 + boguH * 0.5, dM * 0.49, glassMat, { sopRole: 'door' });
      addPart(THREE, grp, `${baseName}_GlassDoor_R`, doorW, boguH - 0.01, 0.008, boguW * 0.25, boguY0 + boguH * 0.5, dM * 0.49, glassMat, { sopRole: 'door' });
      addPart(THREE, grp, `${baseName}_GlassPull_L`, 0.01, 0.16, 0.016, -0.018, boguY0 + boguH * 0.44, dM * 0.51, metalMat, { sopRole: 'handle' });
      addPart(THREE, grp, `${baseName}_GlassPull_R`, 0.01, 0.16, 0.016, 0.018, boguY0 + boguH * 0.44, dM * 0.51, metalMat, { sopRole: 'handle' });
    }
  } else if (arch === 'tatami_tea') {
    const platH = Math.min(0.42, hM * 0.32);
    addPart(THREE, grp, `${baseName}_TatamiBase`, wM, platH - 0.04, dM, 0, y0 + (platH - 0.04) * 0.5, 0, frameMat, { preserveMat: false });
    addPart(THREE, grp, `${baseName}_TatamiMat`, wM - 0.06, 0.04, dM - 0.06, 0, y0 + platH - 0.02, 0, accentMat);
    const tblW = Math.min(0.86, wM * 0.46), tblD = Math.min(0.54, dM * 0.42), tblH = 0.28;
    const tblY0 = y0 + platH;
    addPart(THREE, grp, `${baseName}_TeaTable_Top`, tblW, 0.032, tblD, 0, tblY0 + tblH - 0.016, 0, primaryMat);
    addPart(THREE, grp, `${baseName}_TeaTable_LipL`, 0.024, 0.018, tblD, -tblW * 0.5 + 0.012, tblY0 + tblH + 0.009, 0, primaryMat);
    addPart(THREE, grp, `${baseName}_TeaTable_LipR`, 0.024, 0.018, tblD, tblW * 0.5 - 0.012, tblY0 + tblH + 0.009, 0, primaryMat);
    for (const [lx, lz, nm] of [[-1, -1, 'FL'], [1, -1, 'FR'], [-1, 1, 'BL'], [1, 1, 'BR']]) {
      addPart(THREE, grp, `${baseName}_TeaTable_Leg_${nm}`, 0.034, tblH - 0.03, 0.034, lx * (tblW * 0.42), tblY0 + (tblH - 0.03) * 0.5, lz * (tblD * 0.4), primaryMat);
    }
    for (const [cs, sName] of [[-1, 'L'], [1, 'R']]) {
      const cxOff = cs * (tblW * 0.5 + Math.min(0.32, wM * 0.16));
      addPart(THREE, grp, `${baseName}_TeaChair_${sName}_Seat`, 0.44, 0.05, 0.44, cxOff, tblY0 + 0.025, 0, primaryMat);
      addPart(THREE, grp, `${baseName}_TeaChair_${sName}_Back`, 0.03, 0.38, 0.44, cxOff + cs * 0.2, tblY0 + 0.22, 0, primaryMat);
      addPart(THREE, grp, `${baseName}_TeaChair_${sName}_ArmN`, 0.36, 0.026, 0.03, cxOff + cs * 0.02, tblY0 + 0.23, -0.2, primaryMat);
      addPart(THREE, grp, `${baseName}_TeaChair_${sName}_ArmS`, 0.36, 0.026, 0.03, cxOff + cs * 0.02, tblY0 + 0.23, 0.2, primaryMat);
    }
  } else if (arch === 'arch_niche') {
    const baseCabH = Math.min(0.65, hM * 0.28);
    addPart(THREE, grp, `${baseName}_ArchBaseCab`, wM, baseCabH, dM, 0, y0 + baseCabH * 0.5, 0, primaryMat, { preserveMat: false });
    addPart(THREE, grp, `${baseName}_ArchPillar_L`, wM * 0.14, hM - baseCabH, dM, -wM * 0.43, y0 + baseCabH + (hM - baseCabH) * 0.5, 0, frameMat);
    addPart(THREE, grp, `${baseName}_ArchPillar_R`, wM * 0.14, hM - baseCabH, dM, wM * 0.43, y0 + baseCabH + (hM - baseCabH) * 0.5, 0, frameMat);
    addPart(THREE, grp, `${baseName}_ArchBack`, wM * 0.72, hM - baseCabH, t, 0, y0 + baseCabH + (hM - baseCabH) * 0.5, -dM * 0.5 + t * 0.5, accentMat);
    addPart(THREE, grp, `${baseName}_ArchCrown_L`, wM * 0.26, 0.16, dM * 0.9, -wM * 0.23, y0 + hM - 0.11, 0, frameMat);
    addPart(THREE, grp, `${baseName}_ArchCrown_R`, wM * 0.26, 0.16, dM * 0.9, wM * 0.23, y0 + hM - 0.11, 0, frameMat);
    addPart(THREE, grp, `${baseName}_ArchCrown_Top`, wM * 0.42, 0.08, dM * 0.9, 0, y0 + hM - 0.04, 0, frameMat);
    for (let i = 1; i <= parsed.shelves; i++) {
      const sy = y0 + baseCabH + ((hM - baseCabH - 0.22) * i) / (parsed.shelves + 1);
      addPart(THREE, grp, `${baseName}_ArchShelf_${i}`, wM * 0.7, 0.022, dM * 0.85, 0, sy, 0, primaryMat);
    }
    if (parsed.hasLed) {
      addPart(THREE, grp, `${baseName}_ArchLED`, wM * 0.66, 0.018, 0.018, 0, y0 + hM - 0.14, -dM * 0.35, ledMat, { sopRole: 'led' });
    }
  } else if (arch === 'slat_wall') {
    const slatBackD = Math.min(0.06, dM * 0.22);
    addPart(THREE, grp, `${baseName}_WallBack`, wM, hM, slatBackD, 0, y0 + hM * 0.5, -dM * 0.5 + slatBackD * 0.5, frameMat, { preserveMat: false });
    const slatCount = Math.max(8, Math.min(24, Math.round(wM / 0.075)));
    const slatStep = wM / slatCount;
    for (let i = 0; i < slatCount; i++) {
      const sx = -wM * 0.5 + slatStep * (i + 0.5);
      addPart(THREE, grp, `${baseName}_FlutedSlat_${i + 1}`, slatStep * 0.48, hM - 0.04, 0.026, sx, y0 + hM * 0.5, -dM * 0.5 + slatBackD + 0.013, primaryMat);
    }
    if (dM > 0.22) {
      addPart(THREE, grp, `${baseName}_ConsoleDeck`, wM * 0.88, 0.24, dM * 0.82, 0, y0 + 0.26, dM * 0.06, accentMat);
    }
    if (parsed.hasLed) {
      addPart(THREE, grp, `${baseName}_WashLED`, wM * 0.92, 0.016, 0.016, 0, y0 + hM - 0.05, -dM * 0.5 + slatBackD + 0.03, ledMat, { sopRole: 'led' });
    }
  } else if (arch === 'sofa') {
    const seatH = 0.42;
    addPart(THREE, grp, `${baseName}_SofaBase`, wM, 0.18, dM, 0, y0 + 0.14, 0, accentMat);
    addPart(THREE, grp, `${baseName}_SofaBack`, wM, hM * 0.65, 0.18, 0, y0 + seatH * 0.5 + hM * 0.32, -dM * 0.5 + 0.09, primaryMat);
    const cushions = Math.max(2, Math.round(wM / 0.72));
    const cw = (wM - 0.24) / cushions;
    for (let i = 0; i < cushions; i++) {
      addPart(THREE, grp, `${baseName}_SofaCushion_${i + 1}`, cw - 0.015, 0.16, dM - 0.22, -wM * 0.5 + 0.12 + cw * (i + 0.5), y0 + seatH - 0.08, 0.07, primaryMat);
    }
    addPart(THREE, grp, `${baseName}_SofaArm_L`, 0.12, seatH + 0.2, dM, -wM * 0.5 + 0.06, y0 + (seatH + 0.2) * 0.5, 0, primaryMat);
    addPart(THREE, grp, `${baseName}_SofaArm_R`, 0.12, seatH + 0.2, dM, wM * 0.5 - 0.06, y0 + (seatH + 0.2) * 0.5, 0, primaryMat);
  } else if (arch === 'table') {
    addPart(THREE, grp, `${baseName}_TableTop`, wM, 0.04, dM, 0, y0 + hM - 0.02, 0, primaryMat);
    addPart(THREE, grp, `${baseName}_TableApron`, wM * 0.86, 0.045, dM * 0.78, 0, y0 + hM - 0.062, 0, accentMat);
    for (const [lx, lz, nm] of [[-1, -1, 'FL'], [1, -1, 'FR'], [-1, 1, 'BL'], [1, 1, 'BR']]) {
      addPart(THREE, grp, `${baseName}_TableLeg_${nm}`, 0.045, hM - 0.04, 0.045, lx * (wM * 0.42), y0 + (hM - 0.04) * 0.5, lz * (dM * 0.38), primaryMat);
    }
  } else if (arch === 'mirror_cabinet') {
    const toeH = 0.06;
    const cols = Math.max(2, Math.min(12, parsed.mirrorPanels || parsed.doorCount || 4));
    const mirrorMat = new THREE.MeshStandardMaterial({
      color: 0xd8e0e8,
      metalness: 0.92,
      roughness: 0.06,
    });
    addPart(THREE, grp, `${baseName}_ToeKick`, wM - 0.02, toeH, dM - 0.04, 0, y0 + toeH * 0.5, 0, metalMat, { sopRole: 'toekick' });
    addPart(THREE, grp, `${baseName}_Back`, wM, hM - toeH, t, 0, y0 + toeH + (hM - toeH) * 0.5, -dM * 0.5 + t * 0.5, primaryMat, { preserveMat: false });
    addPart(THREE, grp, `${baseName}_Side_L`, t, hM - toeH, dM, -wM * 0.5 + t * 0.5, y0 + toeH + (hM - toeH) * 0.5, 0, primaryMat, { preserveMat: false });
    addPart(THREE, grp, `${baseName}_Side_R`, t, hM - toeH, dM, wM * 0.5 - t * 0.5, y0 + toeH + (hM - toeH) * 0.5, 0, primaryMat, { preserveMat: false });
    addPart(THREE, grp, `${baseName}_Top`, wM, t, dM, 0, y0 + hM - t * 0.5, 0, primaryMat, { preserveMat: false });
    addPart(THREE, grp, `${baseName}_Bottom`, wM, t, dM, 0, y0 + toeH + t * 0.5, 0, primaryMat, { preserveMat: false });
    const panelH = Math.max(0.4, hM - toeH - 0.008);
    const panelY = y0 + toeH + panelH * 0.5 + 0.004;
    const stepW = (wM - 0.008) / cols;
    const gap = 0.004;
    for (let i = 0; i < cols; i++) {
      const px = -wM * 0.5 + 0.004 + stepW * (i + 0.5);
      addPart(THREE, grp, `${baseName}_MirrorDoor_Panel_${i + 1}`, Math.max(0.08, stepW - gap), panelH, 0.018, px, panelY, dM * 0.5, mirrorMat, { preserveMat: true, sopRole: 'door' });
      addPart(THREE, grp, `${baseName}_MirrorDoor_EdgePull_${i + 1}`, 0.008, Math.min(0.28, panelH * 0.25), 0.014, px + (i % 2 === 0 ? stepW * 0.42 : -stepW * 0.42), panelY, dM * 0.5 + 0.015, metalMat, { preserveMat: true, sopRole: 'handle' });
    }
    if (parsed.hasLed) {
      addPart(THREE, grp, `${baseName}_CabinetLED`, wM - t * 3, 0.012, 0.014, 0, y0 + hM - t - 0.012, dM * 0.35, ledMat, { sopRole: 'led' });
    }
  } else {
    // Unified glass_cabinet / open_shelf / hidden_door / cabinet
    const toeH = 0.06;
    const drwH = parsed.drawers > 0 ? Math.min(0.46, hM * 0.24) : 0;
    addPart(THREE, grp, `${baseName}_ToeKick`, wM - 0.02, toeH, dM - 0.04, 0, y0 + toeH * 0.5, 0, metalMat, { sopRole: 'toekick' });
    addPart(THREE, grp, `${baseName}_Back`, wM, hM - toeH, t, 0, y0 + toeH + (hM - toeH) * 0.5, -dM * 0.5 + t * 0.5, primaryMat, { preserveMat: false });
    addPart(THREE, grp, `${baseName}_Side_L`, t, hM - toeH, dM, -wM * 0.5 + t * 0.5, y0 + toeH + (hM - toeH) * 0.5, 0, primaryMat, { preserveMat: false });
    addPart(THREE, grp, `${baseName}_Side_R`, t, hM - toeH, dM, wM * 0.5 - t * 0.5, y0 + toeH + (hM - toeH) * 0.5, 0, primaryMat, { preserveMat: false });
    addPart(THREE, grp, `${baseName}_Top`, wM, t, dM, 0, y0 + hM - t * 0.5, 0, primaryMat, { preserveMat: false });
    addPart(THREE, grp, `${baseName}_Bottom`, wM, t, dM, 0, y0 + toeH + t * 0.5, 0, primaryMat, { preserveMat: false });

    const upperY0 = y0 + toeH + drwH + t;
    const upperH = Math.max(0.4, hM - toeH - drwH - t * 2);
    for (let s = 1; s <= parsed.shelves; s++) {
      const sy = upperY0 + (upperH * s) / (parsed.shelves + 1);
      addPart(THREE, grp, `${baseName}_Shelf_${s}`, wM - t * 2, 0.018, dM - t * 1.5, 0, sy, 0, primaryMat, { preserveMat: false });
    }
    if (drwH > 0 && parsed.drawers > 0) {
      const cnt = Math.max(1, Math.min(6, parsed.drawers));
      const dw = (wM - t * 2) / cnt;
      for (let i = 0; i < cnt; i++) {
        addPart(THREE, grp, `${baseName}_Drawer_${i + 1}`, dw - 0.006, drwH - 0.01, dM * 0.9, -wM * 0.5 + t + dw * (i + 0.5), y0 + toeH + t + drwH * 0.5, 0.01, accentMat, { sopRole: 'drawer' });
      }
    }
    const cols = parsed.doorCount
      ? Math.max(1, Math.min(12, parsed.doorCount))
      : Math.max(1, Math.min(6, Math.round(wM / 0.52)));
    const doorW = (wM - 0.012) / cols;
    if (arch === 'glass_cabinet' || parsed.glassMode !== 'none') {
      for (let i = 0; i < cols; i++) {
        addPart(THREE, grp, `${baseName}_GlassDoor_${i + 1}`, doorW - 0.004, upperH, 0.01, -wM * 0.5 + 0.006 + doorW * (i + 0.5), upperY0 + upperH * 0.5, dM * 0.5, glassMat, { sopRole: 'door' });
      }
    } else if (arch !== 'open_shelf') {
      for (let i = 0; i < cols; i++) {
        const dx = -wM * 0.5 + 0.006 + doorW * (i + 0.5);
        addPart(THREE, grp, `${baseName}_Door_${i + 1}`, doorW - 0.004, upperH, 0.018, dx, upperY0 + upperH * 0.5, dM * 0.5, primaryMat, { preserveMat: false, sopRole: 'door' });
        if (arch !== 'hidden_door') {
          addPart(THREE, grp, `${baseName}_Handle_${i + 1}`, 0.012, 0.22, 0.018, dx + (i % 2 === 0 ? doorW * 0.35 : -doorW * 0.35), upperY0 + upperH * 0.45, dM * 0.5 + 0.016, metalMat, { sopRole: 'handle' });
        }
      }
    }
    if (parsed.hasLed) {
      addPart(THREE, grp, `${baseName}_CabinetLED`, wM - t * 3, 0.012, 0.014, 0, upperY0 + upperH - 0.012, dM * 0.35, ledMat, { sopRole: 'led' });
    }
  }

  grp.position.set(cx, minY, cz);
  grp.rotation.order = 'YXZ';
  grp.rotation.set(pitchRad, yawRad, rollRad);
  grp.userData._frame6Dof = {
    cx,
    minY,
    cz,
    wMm: dims.w,
    dMm: dims.d,
    hMm: dims.h,
    yawRad,
    pitchRad,
    rollRad,
    axisMode: frame?.axisMode || (Math.abs(Math.sin(yawRad)) > 0.5 ? 'NS' : 'EW'),
  };
  grp.updateWorldMatrix(true, true);
  return grp;
}
