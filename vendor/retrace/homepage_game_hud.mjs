/**
 * MIT Homepage Game-Style 3-Zone Creation HUD
 * Left Card: Form Archetype Visual Previews, Brands, Suppliers, Tier Pricing & Same-Price Peers
 * Right Card: Tailored Materials, Design Style Palette Cards, Kelvin Moodboard & VLX Aesthetics
 * Bottom Card Info Strip: Dimensions, 6-DoF Orientation, Material, Style, Harmony, Parts, Price & Actions
 * License: MIT (Zero commercial dependency)
 */

export const HOMEPAGE_HUD_META = {
  engine: 'homepage-game-hud-mit',
  license: 'MIT',
  commercialFree: true,
};

export const BRAND_SUPPLIER_CATALOG = {
  value: {
    id: 'value',
    shortLabel: '经济优选',
    brand: '兔宝宝全屋定制',
    board: 'E0 实木颗粒板',
    leadDays: 12,
    mult: 0.78,
    peers: [
      { brand: '千年舟轻享', deltaPct: -3, board: 'F4★多层板', leadDays: 14 },
      { brand: '好莱客基础', deltaPct: +2, board: '原态芦花板', leadDays: 15 },
      { brand: '莫干山定制', deltaPct: -1, board: 'ENF 生态板', leadDays: 12 },
    ],
  },
  curated: {
    id: 'curated',
    shortLabel: '甄选主推',
    brand: '索菲亚整家高颜',
    board: 'ENF 无醛多层实木',
    leadDays: 18,
    mult: 1.0,
    peers: [
      { brand: '欧派高端整装', deltaPct: +4, board: '净醛超芯板', leadDays: 20 },
      { brand: '志邦高定系列', deltaPct: -2, board: '欧松实木芯', leadDays: 18 },
      { brand: '百得胜水漆', deltaPct: +1, board: '水性实木贴皮', leadDays: 19 },
    ],
  },
  premium: {
    id: 'premium',
    shortLabel: '高定进口',
    brand: '木里木外高定',
    board: '进口桦木贴天然木皮',
    leadDays: 28,
    mult: 1.48,
    peers: [
      { brand: '博洛尼大师线', deltaPct: +3, board: '德国克诺斯邦', leadDays: 30 },
      { brand: '威法西门子系', deltaPct: +5, board: '铝蜂窝木饰面', leadDays: 32 },
      { brand: '图森木作系统', deltaPct: -4, board: '实木指接+哑油', leadDays: 26 },
    ],
  },
  bespoke: {
    id: 'bespoke',
    shortLabel: '独立匠作',
    brand: '素元独立木作',
    board: 'FAS级北美黑胡桃独板',
    leadDays: 38,
    mult: 1.95,
    peers: [
      { brand: '失物招领工坊', deltaPct: -5, board: '白橡传统榫卯', leadDays: 35 },
      { brand: 'Poliform 意式', deltaPct: +8, board: '意大利原装漆皮', leadDays: 45 },
      { brand: '吱音定制实验室', deltaPct: -6, board: '手工黄铜镶嵌', leadDays: 32 },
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
      label: '中式博古架',
      cmd: '去掉玻璃改成博古架开放柜',
      svg: '<svg viewBox="0 0 44 44" width="32" height="32"><rect x="4" y="4" width="36" height="36" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="13" y="8" width="18" height="22" fill="rgba(200,169,110,0.22)" stroke="currentColor" stroke-width="1.2"/><line x1="13" y1="18" x2="31" y2="18" stroke="currentColor" stroke-width="1"/><line x1="22" y1="18" x2="22" y2="30" stroke="currentColor" stroke-width="1"/><line x1="4" y1="32" x2="40" y2="32" stroke="currentColor" stroke-width="1.4"/></svg>',
    },
    {
      label: '无框清玻柜',
      cmd: '玻璃门改成无框清玻璃柜',
      svg: '<svg viewBox="0 0 44 44" width="32" height="32"><rect x="5" y="4" width="34" height="36" rx="2" fill="rgba(125,211,252,0.14)" stroke="#7DD3FC" stroke-width="1.4"/><line x1="22" y1="4" x2="22" y2="40" stroke="#7DD3FC" stroke-width="1.1"/><line x1="10" y1="15" x2="34" y2="15" stroke="rgba(255,255,255,0.35)" stroke-width="1"/><line x1="10" y1="27" x2="34" y2="27" stroke="rgba(255,255,255,0.35)" stroke-width="1"/></svg>',
    },
    {
      label: '极简封闭柜',
      cmd: '改成极简平板对开门衣柜',
      svg: '<svg viewBox="0 0 44 44" width="32" height="32"><rect x="5" y="4" width="34" height="36" rx="2" fill="rgba(255,255,255,0.08)" stroke="currentColor" stroke-width="1.5"/><line x1="16" y1="4" x2="16" y2="40" stroke="currentColor" stroke-width="1.1"/><line x1="28" y1="4" x2="28" y2="40" stroke="currentColor" stroke-width="1.1"/><line x1="14" y1="19" x2="14" y2="26" stroke="#FDE68A" stroke-width="1.6"/></svg>',
    },
    {
      label: '底部单排抽屉',
      cmd: '底部保留一格抽屉，上部开放展示',
      svg: '<svg viewBox="0 0 44 44" width="32" height="32"><rect x="5" y="4" width="34" height="36" rx="2" fill="none" stroke="currentColor" stroke-width="1.5"/><line x1="5" y1="16" x2="39" y2="16" stroke="currentColor" stroke-width="1"/><line x1="5" y1="29" x2="39" y2="29" stroke="currentColor" stroke-width="1.5"/><rect x="8" y="31" width="12" height="6" fill="rgba(200,169,110,0.3)"/><rect x="24" y="31" width="12" height="6" fill="rgba(200,169,110,0.3)"/></svg>',
    },
  ],
  mirror_cabinet: [
    {
      label: '6扇横扩镜柜',
      cmd: '4扇镜面变成6扇镜面，横向等比扩展尺寸',
      svg: '<svg viewBox="0 0 44 44" width="32" height="32"><rect x="3" y="8" width="38" height="28" rx="2" fill="rgba(186,230,253,0.16)" stroke="#7DD3FC" stroke-width="1.5"/><line x1="9" y1="8" x2="9" y2="36" stroke="#7DD3FC" stroke-width="1"/><line x1="15" y1="8" x2="15" y2="36" stroke="#7DD3FC" stroke-width="1"/><line x1="22" y1="8" x2="22" y2="36" stroke="#7DD3FC" stroke-width="1"/><line x1="29" y1="8" x2="29" y2="36" stroke="#7DD3FC" stroke-width="1"/><line x1="35" y1="8" x2="35" y2="36" stroke="#7DD3FC" stroke-width="1"/></svg>',
    },
    {
      label: '4扇灯带镜柜',
      cmd: '改成4扇智能除雾灯带镜柜',
      svg: '<svg viewBox="0 0 44 44" width="32" height="32"><rect x="5" y="8" width="34" height="28" rx="2" fill="rgba(186,230,253,0.14)" stroke="#FDE68A" stroke-width="1.5"/><line x1="13" y1="8" x2="13" y2="36" stroke="currentColor" stroke-width="1"/><line x1="22" y1="8" x2="22" y2="36" stroke="currentColor" stroke-width="1"/><line x1="31" y1="8" x2="31" y2="36" stroke="currentColor" stroke-width="1"/></svg>',
    },
  ],
  door: [
    {
      label: '平墙隐形门',
      cmd: '改成平墙木饰面隐形门',
      svg: '<svg viewBox="0 0 44 44" width="32" height="32"><rect x="10" y="4" width="24" height="36" fill="rgba(200,169,110,0.22)" stroke="currentColor" stroke-width="1.5"/><line x1="16" y1="4" x2="16" y2="40" stroke="rgba(255,255,255,0.25)" stroke-width="1"/><line x1="28" y1="4" x2="28" y2="40" stroke="rgba(255,255,255,0.25)" stroke-width="1"/></svg>',
    },
    {
      label: '长虹磨砂玻璃门',
      cmd: '玻璃改成长虹磨砂玻璃',
      svg: '<svg viewBox="0 0 44 44" width="32" height="32"><rect x="10" y="4" width="24" height="36" fill="rgba(125,211,252,0.14)" stroke="#7DD3FC" stroke-width="1.5"/><line x1="15" y1="4" x2="15" y2="40" stroke="rgba(255,255,255,0.3)" stroke-width="1"/><line x1="20" y1="4" x2="20" y2="40" stroke="rgba(255,255,255,0.3)" stroke-width="1"/><line x1="25" y1="4" x2="25" y2="40" stroke="rgba(255,255,255,0.3)" stroke-width="1"/><line x1="30" y1="4" x2="30" y2="40" stroke="rgba(255,255,255,0.3)" stroke-width="1"/></svg>',
    },
  ],
  furniture: [
    {
      label: '宋式禅意茶台',
      cmd: '改成宋式禅意茶桌椅',
      svg: '<svg viewBox="0 0 44 44" width="32" height="32"><rect x="9" y="18" width="26" height="4" rx="1" fill="rgba(200,169,110,0.35)" stroke="currentColor" stroke-width="1.4"/><line x1="13" y1="22" x2="13" y2="33" stroke="currentColor" stroke-width="1.6"/><line x1="31" y1="22" x2="31" y2="33" stroke="currentColor" stroke-width="1.6"/></svg>',
    },
    {
      label: '新中式实木框',
      cmd: '改成新中式实木家具',
      svg: '<svg viewBox="0 0 44 44" width="32" height="32"><rect x="7" y="14" width="30" height="18" rx="3" fill="rgba(169,65,50,0.22)" stroke="currentColor" stroke-width="1.5"/><line x1="7" y1="24" x2="37" y2="24" stroke="currentColor" stroke-width="1.2"/></svg>',
    },
  ],
};

function esc(s) {
  return String(s ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function renderHomepageGameHud({ leftEl, rightEl, bottomInfoEl, state = {}, actions = {} }) {
  const {
    kind = 'cabinet',
    friendlyName = '构件',
    floor = '2F',
    groupCount = 1,
    dims = { w: 1200, d: 500, h: 2400 },
    frame6Dof = null,
    matLabel = '黑胡桃木',
    styleLabel = '新中式',
    stateBadge = '原厂状态',
    supplierTierId = 'curated',
    activeBrand = '',
    estYuan = 4800,
    showPrice = true,
    vlxScore = 88,
    vlxReason = '与周边墙地色温协调一致',
    tailoredMats = [],
    moodboardSwatches = [],
    redlineInfo = null,
    finchInfo = null,
    canUndo = false,
    sidesCollapsed = false,
  } = state;

  const tierObj = BRAND_SUPPLIER_CATALOG[supplierTierId] || BRAND_SUPPLIER_CATALOG.curated;
  const shownBrand = activeBrand || tierObj.brand;
  const shapes = SHAPE_VISUAL_PRESETS[kind] || SHAPE_VISUAL_PRESETS.cabinet;
  const orientTxt = frame6Dof
    ? `${frame6Dof.axisLabel || '南北向'} · ${frame6Dof.facingLabel || '朝南'} (6-DoF锁定)`
    : '6-DoF 朝向锁定';

  if (bottomInfoEl) {
    const dimTxt = `${dims.w}×${dims.d}×${dims.h}mm`;
    const priceTxt = showPrice ? `¥${Number(estYuan || 0).toLocaleString('en-US')}` : '业主可见';
    const harmonyColor = vlxScore >= 85 ? '#34D399' : (vlxScore >= 70 ? '#FBBF24' : '#F87171');
    const rl = redlineInfo || { floor, datumMm: 2500, violationCount: 0, maxOverrunMm: 0, autoHealEnabled: true };
    const rlPill = rl.violationCount > 0
      ? `<span class="ctx-info-pill" style="border-color:rgba(248,113,113,0.65);background:rgba(239,68,68,0.16);color:#FCA5A5;">⚠ ${esc(rl.floor || floor)} 红线越界 ${rl.violationCount} 处 (+${rl.maxOverrunMm}mm)</span>`
      : `<span class="ctx-info-pill" style="border-color:rgba(52,211,153,0.45);color:#6EE7B7;">🛡 红线合规 (${rl.datumMm}mm)</span>`;
    bottomInfoEl.innerHTML = `
      <span class="ctx-info-pill">${esc(floor)} · 整组 ${groupCount} 件</span>
      <span class="ctx-info-pill">${esc(dimTxt)}</span>
      <span class="ctx-info-pill" style="border-color:rgba(56,189,248,0.42);color:#BAE6FD;">🧭 ${esc(orientTxt)}</span>
      <span class="ctx-info-pill">材料：${esc(matLabel)}</span>
      <span class="ctx-info-pill">风格：${esc(styleLabel)}</span>
      <span class="ctx-info-pill state">${esc(stateBadge)}</span>
      <span class="ctx-info-pill price">🏷 ${esc(shownBrand)} · ${esc(priceTxt)}</span>
      <span class="ctx-info-pill" style="border-color:${harmonyColor};color:${harmonyColor};">和谐度 ${vlxScore}%</span>
      ${rlPill}
      <button type="button" class="ctx-game-chip" data-hud-act="heal-aisle" style="${(finchInfo?.aisleViolations || 0) > 0 ? 'border-color:rgba(251,191,36,0.7);color:#FDE68A;background:rgba(245,158,11,0.16);' : 'border-color:rgba(52,211,153,0.45);color:#6EE7B7;'}">🕸 过道图:${finchInfo?.minAisleMm ?? 1200}mm</button>
      <button type="button" class="ctx-game-chip" data-hud-act="fit-cabs" style="border-color:rgba(56,189,248,0.48);color:#BAE6FD;">📐 自动调柜达标</button>
      <button type="button" class="ctx-game-chip" data-hud-act="raise-slab" style="border-color:rgba(251,191,36,0.48);color:#FDE68A;">🏗 自动抬楼板</button>
      <button type="button" class="ctx-game-chip" data-hud-act="toggle-autoheal">🛡 自动纠错:${rl.autoHealEnabled ? '开' : '关'}</button>
      <button type="button" class="ctx-game-chip" data-hud-act="undo" ${canUndo ? '' : 'disabled style="opacity:0.45;cursor:not-allowed;"'}>↶ 撤销</button>
      <button type="button" class="ctx-game-chip" data-hud-act="apply" style="border-color:rgba(52,211,153,0.55);color:#6EE7B7;">✓ 应用</button>
      <button type="button" class="ctx-game-chip" data-hud-act="restore">↺ 还原</button>
      <button type="button" class="ctx-game-chip" data-hud-act="toggle-sides">${sidesCollapsed ? '🧩 展开创作面板' : '🧩 收起两侧'}</button>
    `;
    bottomInfoEl.querySelectorAll('[data-hud-act]').forEach((b) => {
      b.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const act = b.dataset.hudAct;
        if (act === 'undo') actions.onUndo?.();
        else if (act === 'apply') actions.onApply?.();
        else if (act === 'restore') actions.onRestore?.();
        else if (act === 'toggle-sides') actions.onToggleSides?.();
        else if (act === 'fit-cabs') actions.onAutoFitCabinets?.();
        else if (act === 'raise-slab') actions.onRaiseSlab?.();
        else if (act === 'toggle-autoheal') actions.onToggleAutoHeal?.();
        else if (act === 'heal-aisle') actions.onGraphHealAisle?.();
      });
    });
  }

  if (leftEl) {
    const baseAtMult1 = Math.max(800, Math.round(estYuan / (tierObj.mult || 1)));
    const maxTierYuan = Math.round(baseAtMult1 * BRAND_SUPPLIER_CATALOG.bespoke.mult);
    const tierRows = Object.values(BRAND_SUPPLIER_CATALOG).map((t) => {
      const price = Math.round((baseAtMult1 * t.mult) / 100) * 100;
      const pct = Math.min(100, Math.round((price / Math.max(1, maxTierYuan)) * 100));
      const active = t.id === tierObj.id;
      return `
        <button type="button" class="ghud-tier-row ${active ? 'active' : ''}" data-tier-id="${t.id}">
          <div class="ghud-tier-top"><span>${esc(t.shortLabel)} · ${esc(t.brand)}</span><b>${showPrice ? `¥${price.toLocaleString('en-US')}` : '—'}</b></div>
          <div class="ghud-bar-bg"><span class="ghud-bar-fill" style="width:${pct}%;"></span></div>
          <div class="ghud-tier-sub">${esc(t.board)} · 工期 ${t.leadDays}天</div>
        </button>
      `;
    }).join('');

    const peerCards = tierObj.peers.map((p) => {
      const peerPrice = Math.round((estYuan * (1 + p.deltaPct / 100)) / 100) * 100;
      const isActive = shownBrand === p.brand;
      const sign = p.deltaPct > 0 ? `+${p.deltaPct}%` : `${p.deltaPct}%`;
      return `
        <button type="button" class="ghud-peer-btn ${isActive ? 'active' : ''}" data-peer-brand="${esc(p.brand)}" data-peer-board="${esc(p.board)}" data-peer-days="${p.leadDays}">
          <span><b>${esc(p.brand)}</b><em>${esc(p.board)}</em></span>
          <span class="ghud-peer-price">${showPrice ? `¥${peerPrice.toLocaleString('en-US')}` : ''} <small>${sign}</small></span>
        </button>
      `;
    }).join('');

    const templates = Array.isArray(finchInfo?.templates) ? finchInfo.templates : [];
    const linkedOn = Boolean(finchInfo?.linkedUnitsEnabled);

    leftEl.innerHTML = `
      <div class="ghud-head">
        <span>🧩 形制与供应商工作台</span>
        <span class="ghud-tag">${esc(friendlyName)}</span>
      </div>
      <div class="ghud-sec">
        <div class="ghud-title">可选样式预览（点击保持 6-DoF 朝向切换）</div>
        <div class="ghud-shape-grid">
          ${shapes.map((sp, i) => `
            <button type="button" class="ghud-shape-card" data-shape-idx="${i}">
              <div class="ghud-shape-svg">${sp.svg}</div>
              <span>${esc(sp.label)}</span>
            </button>
          `).join('')}
        </div>
      </div>
      <div class="ghud-sec">
        <div class="ghud-title">品牌 · 供应商价格对比</div>
        <div class="ghud-tier-list">${tierRows}</div>
      </div>
      <div class="ghud-sec">
        <div class="ghud-title">同价位其他供应商（可点切换）</div>
        <div class="ghud-peer-list">${peerCards}</div>
      </div>
      <div class="ghud-sec">
        <div class="ghud-title">自适应空间模板 &amp; 全屋同类联动</div>
        <div style="display:flex;gap:4px;flex-wrap:wrap;">
          <button type="button" class="ghud-peer-btn ${linkedOn ? 'active' : ''}" data-hud-act="toggle-linked" style="flex:1;justify-content:center;">🔗 全屋同类联动: ${linkedOn ? '开' : '关'}</button>
          <button type="button" class="ghud-peer-btn" data-hud-act="save-tpl" style="justify-content:center;color:#FDE68A;">💾 存为模板</button>
        </div>
        <div class="ghud-shape-grid">
          ${templates.slice(0, 6).map((tp, idx) => `
            <button type="button" class="ghud-mat-card" data-tpl-idx="${idx}" title="${esc(tp.styleLabel)} · ${esc(tp.matLabel)}">
              <span class="ghud-mat-dot" style="background:${esc(tp.matHex || '#C8A96E')};"></span>
              <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(tp.name)}</span>
            </button>
          `).join('')}
        </div>
      </div>
    `;
    leftEl.classList.toggle('open', !sidesCollapsed);

    leftEl.querySelector('[data-hud-act="toggle-linked"]')?.addEventListener('click', (ev) => {
      ev.stopPropagation();
      actions.onToggleLinkedUnits?.();
    });
    leftEl.querySelector('[data-hud-act="save-tpl"]')?.addEventListener('click', (ev) => {
      ev.stopPropagation();
      actions.onSaveTemplate?.();
    });
    leftEl.querySelectorAll('[data-tpl-idx]').forEach((b) => {
      b.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const tp = templates[Number(b.dataset.tplIdx)];
        if (tp) actions.onApplyTemplate?.(tp);
      });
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
      <button type="button" class="ghud-mat-card" data-mat-idx="${i}" title="${esc(m.label)}">
        <span class="ghud-mat-dot" style="background:${esc(m.dot || '#C8A96E')};"></span>
        <span>${esc(m.label)}</span>
      </button>
    `).join('');

    const styleCards = STYLE_CARD_PRESETS.map((st, i) => `
      <button type="button" class="ghud-style-card" data-style-idx="${i}">
        <div class="ghud-style-bar">
          ${st.colors.map((c) => `<i style="background:${c};"></i>`).join('')}
        </div>
        <b>${esc(st.name)}</b>
        <small>${esc(st.tags)}</small>
      </button>
    `).join('');

    const moodChips = (moodboardSwatches.length
      ? moodboardSwatches
      : ['#5B3E2B', '#C2A882', '#EAE0D2', '#383C42', '#C8A96E']
    ).slice(0, 6).map((hex) => `<span class="ghud-mood-chip" style="background:${esc(hex)};" title="${esc(hex)}"></span>`).join('');

    const tempScore = Math.min(98, Math.max(62, vlxScore + 4));
    const ratioScore = Math.min(98, Math.max(65, vlxScore + 2));
    const layerScore = Math.min(98, Math.max(60, vlxScore - 2));

    const kpis = finchInfo?.liveKpis || { storageM3: 4.2, estBudgetYuan: estYuan, carbonKg: 176, minAisleMm: finchInfo?.minAisleMm ?? 1200 };
    const savedOpts = finchInfo?.savedOptions || { A: null, B: null };
    const optDiff = finchInfo?.optionDiff || null;
    const fmtDelta = (v, unit = '') => (v > 0 ? `+${v}${unit}` : `${v}${unit}`);

    rightEl.innerHTML = `
      <div class="ghud-head">
        <span>🎨 材质 · 风格 · 美学分析</span>
        <span class="ghud-tag">VLX ${vlxScore}%</span>
      </div>
      <div class="ghud-sec">
        <div class="ghud-title">推荐适配材质（${finchInfo?.linkedUnitsEnabled ? '全屋同类联动中' : '整组同步'}）</div>
        <div class="ghud-mat-grid">${matCards}</div>
      </div>
      <div class="ghud-sec">
        <div class="ghud-title">一键风格切换（锁定 6-DoF 朝向）</div>
        <div class="ghud-style-grid">${styleCards}</div>
      </div>
      <div class="ghud-sec">
        <div class="ghud-title">全屋温度板 · 2700K 暖光 ↔ 5000K 清冷</div>
        <div class="ghud-kelvin-bar"><i style="left:${Math.min(92, Math.max(8, (vlxScore - 50) * 1.6))}%;"></i></div>
        <div class="ghud-mood-row">${moodChips}</div>
      </div>
      <div class="ghud-sec">
        <div class="ghud-title">VLX-Decide 美学评估</div>
        <div class="ghud-metric"><span>环境和谐</span><div class="ghud-bar-bg"><span class="ghud-bar-fill" style="width:${vlxScore}%;"></span></div><b>${vlxScore}%</b></div>
        <div class="ghud-metric"><span>色温协同</span><div class="ghud-bar-bg"><span class="ghud-bar-fill" style="width:${tempScore}%;"></span></div><b>${tempScore}%</b></div>
        <div class="ghud-metric"><span>比例秩序</span><div class="ghud-bar-bg"><span class="ghud-bar-fill" style="width:${ratioScore}%;"></span></div><b>${ratioScore}%</b></div>
        <div class="ghud-metric"><span>材质层次</span><div class="ghud-bar-bg"><span class="ghud-bar-fill" style="width:${layerScore}%;"></span></div><b>${layerScore}%</b></div>
        <div class="ghud-reason">${esc(vlxReason)}</div>
        <button type="button" class="ghud-harmony-btn" data-hud-act="harmony">🎯 一键按环境最佳配比</button>
      </div>
      <div class="ghud-sec">
        <div class="ghud-title">📊 方案 A / B 实时 KPI 对比</div>
        <div class="ghud-shape-grid">
          <div class="ghud-tier-row"><span>收纳容积</span><b>${kpis.storageM3} m³</b></div>
          <div class="ghud-tier-row"><span>全屋预算</span><b>${showPrice ? `¥${Number(kpis.estBudgetYuan || 0).toLocaleString('en-US')}` : '—'}</b></div>
          <div class="ghud-tier-row"><span>柜体碳排</span><b>${kpis.carbonKg} kgCO₂</b></div>
          <div class="ghud-tier-row"><span>最窄过道</span><b>${kpis.minAisleMm} mm</b></div>
        </div>
        <div style="display:flex;gap:4px;flex-wrap:wrap;">
          <button type="button" class="ghud-peer-btn" data-save-opt="A" style="flex:1;justify-content:center;">存方案A</button>
          <button type="button" class="ghud-peer-btn" data-save-opt="B" style="flex:1;justify-content:center;">存方案B</button>
          ${savedOpts.A ? '<button type="button" class="ghud-peer-btn" data-load-opt="A" style="justify-content:center;color:#7DD3FC;">切回A</button>' : ''}
          ${savedOpts.B ? '<button type="button" class="ghud-peer-btn" data-load-opt="B" style="justify-content:center;color:#FDE68A;">切回B</button>' : ''}
        </div>
        ${optDiff ? `<div class="ghud-reason" style="color:#BAE6FD;">B vs A：预算 ${fmtDelta(optDiff.deltaBudget, '¥')} · 收纳 ${fmtDelta(optDiff.deltaStorage, 'm³')} · 碳排 ${fmtDelta(optDiff.deltaCarbon, 'kg')} · 和谐 ${fmtDelta(optDiff.deltaHarmony, '%')}</div>` : ''}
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
  }
}
