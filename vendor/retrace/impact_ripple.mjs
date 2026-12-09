/**
 * Component Change Impact & Ripple Analyzer (opt149)
 * Zero-LLM analysis of affected files, aesthetics, joinery craft + exploded diagram,
 * spatial clashes, and animated construction sequence for studio.html secondary drawer.
 */

function esc(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function analyzeComponentImpact({
  floor = '1F',
  meshName = 'Component',
  title = '选中构件',
  dimsMm = { w: 1200, d: 450, h: 2400 },
  mat = { hex: '#C8A97E', rough: 0.55, metal: 0.08 },
  craft = { edge: '极简平口', seam: '免拉手反弹', hw: '进口阻尼' },
  activeEngine = 'L3分件',
  partCount = 1,
  regionCount = 0,
  audit = null,
  violations = [],
  nearbyClashes = [],
  cubicInfo = null,
} = {}) {
  const safeName = String(meshName || 'object').replace(/[^a-zA-Z0-9_-]+/g, '_');
  const w = Math.max(50, Math.round(dimsMm?.w || 1200));
  const d = Math.max(50, Math.round(dimsMm?.d || 450));
  const h = Math.max(50, Math.round(dimsMm?.h || 2400));
  const ratio = +(w / Math.max(1, h)).toFixed(2);
  const goldenDelta = Math.abs(ratio - 0.618);
  const isCabinet = /(cab|wardrobe|bogu|shelf|drawer|cabinet|柜|博古|架)/i.test(`${meshName} ${title}`);
  const hasLed = /(bogu|led|niche|slat|博古|灯|壁龛|格栅)/i.test(`${meshName} ${title} ${activeEngine}`);

  const files = [
    { path: `house/build_4floor_house_3d.py`, role: '3D 源码', note: `${floor} 对应参数坐标块与材质映射` },
    { path: `vercel_site/models/${floor}.glb`, role: '网格包', note: `包含 ${partCount} 个真实子网格，应用后同步热更新` },
    { path: `${floor}_${safeName}_R12.dxf`, role: 'CAD 图纸', note: `R12 AC1009 四视图（CADCraft 可直接精修）` },
    { path: `${floor}_${safeName}.step`, role: 'STEP 实体', note: `3D 参数化实体（SolidCraft / 工厂 CAM 加工）` },
    { path: `retrace/web_edits_bom.csv`, role: '造价算量', note: `${w}×${d}×${h} mm 展开面积与五金工艺条目` },
    { path: `retrace/kept_ledger.json`, role: '台账状态', note: `记录「设计中→已出图→下单→落地」状态` },
    { path: `house/web_edits_overrides.json`, role: '闭环回写', note: `经 apply_web_edits.py 无损覆盖回写至 Blender` },
  ];

  const complementHex = mat?.hex?.toLowerCase() === '#5c4033' ? '#94211E' : (mat?.hex?.toLowerCase() === '#e5ddd0' ? '#5C4033' : '#C8A96E');
  const artSummary = goldenDelta < 0.25
    ? `高宽比 ${ratio} 接近黄金分割 (0.618)，立面比例修长稳定；建议深浅明度差控制在 35% 内。`
    : `高宽比 ${ratio} 属横向延展体量；建议通过竖向立柱、博古分格或线型灯带切分视觉节奏。`;

  const craftNotes = [
    { k: '收口节点', v: `${craft.edge}（墙体侧边建议预留 15–20 mm 现场收口条余量）` },
    { k: '开启/拉手', v: `${craft.seam}（无框玻璃门与邻近墙柱保持 ≥25 mm 开启避让）` },
    { k: '五金承重', v: `${craft.hw}（单扇门高度 ${h > 2100 ? '建议 5 枚阻尼铰链' : '建议 3 枚阻尼铰链'}）` },
  ];

  const clashItems = [];
  if (Array.isArray(violations) && violations.length) {
    violations.forEach((v, idx) => {
      clashItems.push({
        level: v.severity || 'fail',
        title: v.title,
        detail: v.detail,
        violationIndex: idx,
      });
    });
  } else if (audit && Array.isArray(audit.checks)) {
    audit.checks.forEach((c) => {
      clashItems.push({ level: c.level || 'pass', title: c.gate, detail: c.msg });
    });
  }
  (nearbyClashes || []).forEach((nc) => {
    const alreadyShown = clashItems.some((ci) => ci.detail && ci.detail.includes(nc.label));
    if (!alreadyShown) {
      clashItems.push({
        level: nc.gapMm < 0 ? 'fail' : (nc.gapMm < 20 ? 'warn' : 'pass'),
        title: `邻近构件 · ${nc.label}`,
        detail: nc.gapMm < 0
          ? `空间干涉 ${Math.abs(nc.gapMm)} mm，请内缩或微调外框尺寸`
          : `净距 ${nc.gapMm} mm（${nc.gapMm < 20 ? '偏紧，注意收口间隙' : '安全净空'}）`,
      });
    }
  });
  if (!clashItems.length) {
    clashItems.push({ level: 'pass', title: '周边净空检测', detail: '未检测到与结构墙梁柱的明显几何穿插' });
  }

  const buildStages = [
    { step: '01', name: '复尺放线', trade: '木工/测量', days: 1, detail: `按 ${w}×${d}×${h}mm 弹墨线并核对地面水平度` },
    { step: '02', name: hasLed ? '暗线预留' : '基层找平', trade: hasLed ? '水电工' : '泥水/油漆', days: 1, detail: hasLed ? '灯带变压器 24V 暗藏电源引至背板后方' : '墙面垂直度误差控制在 3mm 以内' },
    { step: '03', name: '导出图档', trade: '深化设计', days: 1, detail: `生成 R12 DXF + STEP 下发 CNC 拆单与封边` },
    { step: '04', name: isCabinet ? '工厂下单' : '面料定制', trade: '全屋定制厂', days: 12, detail: `${mat.hex} 基材裁切 + ${craft.edge}工艺加工` },
    { step: '05', name: '现场安装', trade: '安装技师', days: 2, detail: `组装 ${partCount} 处分件、装玻璃/抽屉并调平门缝` },
    { step: '06', name: '五金验收', trade: '项目总监', days: 1, detail: `调试 ${craft.hw} 阻尼缓冲与收口打胶，台账转「已落地」` },
  ];

  return {
    floor,
    meshName,
    title,
    dims: { w, d, h },
    mat,
    complementHex,
    craft,
    activeEngine,
    partCount,
    regionCount,
    files,
    artSummary,
    ratio,
    craftNotes,
    clashItems,
    buildStages,
    cubicInfo: cubicInfo || {
      localName: isCabinet ? 'CustomMillworkElement' : 'ArchitecturalArtifact',
      labelZh: isCabinet ? '全屋定制柜体构件' : '建筑实体构件',
      stageId: isCabinet ? 'wood' : 'install',
      stageName: isCabinet ? '木作吊顶' : '定制安装',
      sopGates: isCabinet ? ['Q4', 'Q7', 'Q3', 'Q5'] : ['Q3', 'Q5', 'Q10', 'Q11'],
    },
  };
}

export function renderImpactDrawerHtml(rep, activeTab = 'files', activeFlowStep = 0) {
  const tabs = [
    { id: 'files', label: '文件' },
    { id: 'art', label: '艺术' },
    { id: 'craft', label: '工艺' },
    { id: 'clash', label: '碰撞' },
    { id: 'build', label: '施工' },
  ];
  const scopeTag = rep.regionCount > 1 ? `框选区域 ${rep.regionCount} 件` : `${rep.partCount} 分件`;

  let bodyHtml = '';
  if (activeTab === 'files') {
    bodyHtml = `
      <div style="font-size:11px;color:var(--text-secondary);line-height:1.5;">
        修改「<strong style="color:var(--text-primary);">${esc(rep.title)}</strong>」将联动以下 ${rep.files.length} 个交付与回写文件：
      </div>
      ${rep.files.map(f => `
        <div class="kept-row">
          <div class="kept-row-top">
            <span style="font-family:var(--font-mono);font-size:10.5px;color:var(--accent-hover);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(f.path)}</span>
            <span class="z-chip" style="padding:1px 6px;font-size:9.5px;border-color:rgba(200,169,110,0.35);color:var(--accent-hover);">${esc(f.role)}</span>
          </div>
          <div style="font-size:10.5px;color:var(--text-secondary);">${esc(f.note)}</div>
        </div>
      `).join('')}
    `;
  } else if (activeTab === 'art') {
    bodyHtml = `
      <div class="kept-row">
        <div style="font-size:11px;font-weight:600;color:var(--accent-hover);">比例与色相搭配</div>
        <div style="display:flex;align-items:center;gap:10px;margin:4px 0;">
          <div style="display:flex;align-items:center;gap:6px;">
            <span class="swatch-dot" style="--orb-color:${esc(rep.mat.hex)};width:26px;height:26px;"></span>
            <span style="font-family:var(--font-mono);font-size:10.5px;">主材 ${esc(rep.mat.hex)}</span>
          </div>
          <span style="color:var(--text-muted);">+</span>
          <div style="display:flex;align-items:center;gap:6px;">
            <span class="swatch-dot" style="--orb-color:${esc(rep.complementHex)};width:26px;height:26px;"></span>
            <span style="font-family:var(--font-mono);font-size:10.5px;">点缀 ${esc(rep.complementHex)}</span>
          </div>
        </div>
        <div style="font-size:11px;color:var(--text-secondary);line-height:1.55;">${esc(rep.artSummary)}</div>
      </div>
      <div class="kept-row">
        <div style="font-size:11px;font-weight:600;color:var(--accent-hover);">当前造型来源</div>
        <div style="font-family:var(--font-mono);font-size:10.5px;color:var(--text-primary);">${esc(rep.activeEngine)} · 宽高比 ${rep.ratio} · ${rep.dims.w}×${rep.dims.d}×${rep.dims.h} mm</div>
      </div>
    `;
  } else if (activeTab === 'craft') {
    bodyHtml = `
      <div class="kept-row">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:11px;font-weight:600;color:var(--accent-hover);">结构分层爆炸示意图</span>
          <button type="button" class="btn-brass" id="btn-impact-explode" style="padding:4px 9px;font-size:10.5px;">播放 3D 爆炸图</button>
        </div>
        <svg viewBox="0 0 310 116" style="width:100%;height:112px;background:#0C0E13;border-radius:7px;border:1px solid var(--border-hairline);">
          <g fill="none" stroke-width="1.3">
            <rect x="16" y="18" width="38" height="80" rx="2" stroke="#64748B" stroke-dasharray="2 2"/>
            <text x="35" y="110" text-anchor="middle" fill="#94A3B8" font-size="8.5">背板</text>
            <path d="M56 58h14" stroke="#C8A96E" stroke-dasharray="2 2"/>
            <rect x="74" y="18" width="44" height="80" rx="2" stroke="#E5DDD0"/>
            <line x1="74" y1="45" x2="118" y2="45" stroke="#E5DDD0"/>
            <line x1="74" y1="72" x2="118" y2="72" stroke="#E5DDD0"/>
            <text x="96" y="110" text-anchor="middle" fill="#F2F1ED" font-size="8.5">柜体/层板</text>
            <path d="M122 58h14" stroke="#C8A96E" stroke-dasharray="2 2"/>
            <rect x="140" y="24" width="42" height="44" rx="2" stroke="#94211E" fill="rgba(148,33,30,0.16)"/>
            <rect x="140" y="72" width="42" height="24" rx="2" stroke="#C8A96E"/>
            <text x="161" y="110" text-anchor="middle" fill="#F2F1ED" font-size="8.5">内格/抽屉</text>
            <path d="M186 58h14" stroke="#C8A96E" stroke-dasharray="2 2"/>
            <rect x="204" y="18" width="38" height="80" rx="2" stroke="#7DD3FC" fill="rgba(125,211,252,0.08)"/>
            <text x="223" y="110" text-anchor="middle" fill="#7DD3FC" font-size="8.5">无框玻璃</text>
            <path d="M246 58h14" stroke="#C8A96E" stroke-dasharray="2 2"/>
            <circle cx="278" cy="48" r="8" stroke="#C8A96E"/>
            <line x1="278" y1="62" x2="278" y2="86" stroke="#C8A96E" stroke-width="2"/>
            <text x="278" y="110" text-anchor="middle" fill="#C8A96E" font-size="8.5">五金</text>
          </g>
        </svg>
      </div>
      ${rep.craftNotes.map(n => `
        <div class="kept-row">
          <div style="font-size:10.5px;font-weight:600;color:var(--accent-hover);">${esc(n.k)}</div>
          <div style="font-size:10.5px;color:var(--text-secondary);line-height:1.45;">${esc(n.v)}</div>
        </div>
      `).join('')}
    `;
  } else if (activeTab === 'clash') {
    bodyHtml = rep.clashItems.map(c => {
      const col = c.level === 'fail' ? '#F87171' : (c.level === 'warn' ? '#FBBF24' : '#34D399');
      return `
        <div class="kept-row">
          <div class="kept-row-top">
            <span style="font-weight:600;color:var(--text-primary);">${esc(c.title)}</span>
            <div style="display:flex;align-items:center;gap:5px;flex-shrink:0;">
              ${Number.isInteger(c.violationIndex) ? `<button type="button" class="z-chip" data-focus-viol-idx="${c.violationIndex}" style="padding:1px 6px;font-size:9.5px;border-color:${col};color:${col};">模型定位</button>` : ''}
              <span class="sop-dot" style="background:${col};"></span>
            </div>
          </div>
          <div style="font-size:10.5px;color:var(--text-secondary);line-height:1.45;">${esc(c.detail)}</div>
        </div>
      `;
    }).join('');
  } else {
    const idx = Math.max(0, Math.min(rep.buildStages.length - 1, activeFlowStep));
    const totalDays = rep.buildStages.reduce((a, b) => a + b.days, 0);
    const svgNodes = rep.buildStages.map((st, i) => {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const x = 22 + col * 96;
      const y = 20 + row * 56;
      const isAct = i === idx;
      const isDone = i < idx;
      const stroke = isAct ? '#C8A96E' : (isDone ? '#34D399' : '#475569');
      const fill = isAct ? 'rgba(200,169,110,0.22)' : 'rgba(22,25,34,0.9)';
      return `
        <rect x="${x}" y="${y}" width="78" height="36" rx="7" fill="${fill}" stroke="${stroke}" stroke-width="${isAct ? 2 : 1.1}"/>
        <text x="${x + 39}" y="${y + 15}" text-anchor="middle" fill="${stroke}" font-size="9" font-family="monospace">${st.step} · ${st.days}d</text>
        <text x="${x + 39}" y="${y + 28}" text-anchor="middle" fill="#F2F1ED" font-size="10">${esc(st.name)}</text>
      `;
    }).join('');
    bodyHtml = `
      <div class="kept-row" style="border-color:rgba(200,169,110,0.38);">
        <div class="kept-row-top">
          <span style="font-size:10.5px;font-weight:600;color:var(--accent-hover);">Cubic 本体映射 · h4d:${esc(rep.cubicInfo.localName)}</span>
          <span class="z-chip" style="padding:1px 6px;font-size:9.5px;color:#34D399;border-color:rgba(52,211,153,0.4);">${esc(rep.cubicInfo.stageName)}</span>
        </div>
        <div style="font-size:10px;color:var(--text-secondary);">绑定 SOP 门禁：${(rep.cubicInfo.sopGates || []).map(g => `<code style="color:var(--accent-hover);margin-right:4px;">${esc(g)}</code>`).join('')}</div>
      </div>
      <div class="kept-row">
        <div class="kept-row-top">
          <span style="font-size:11px;font-weight:600;color:var(--accent-hover);">施工动画流程 (总约 ${totalDays} 天)</span>
          <div style="display:flex;gap:4px;">
            <button type="button" class="z-chip" id="btn-impact-play-flow">播放流程</button>
            <button type="button" class="btn-brass" id="btn-impact-3d-flow" style="padding:3px 8px;font-size:10px;">SOP 3D流程图</button>
          </div>
        </div>
        <svg id="impact-flow-svg" viewBox="0 0 310 124" style="width:100%;height:122px;background:#0C0E13;border-radius:7px;border:1px solid var(--border-hairline);">
          <path class="impact-flow-dash" d="M100 38 H118 M196 38 H214 M253 56 V66 H61 V76 M100 94 H118 M196 94 H214" fill="none" stroke="#C8A96E" stroke-width="1.4" stroke-dasharray="4 4"/>
          ${svgNodes}
        </svg>
      </div>
      ${rep.buildStages.map((st, i) => `
        <div class="kept-row" style="${i === idx ? 'border-color:var(--border-brass);background:rgba(200,169,110,0.1);' : ''}">
          <div class="kept-row-top">
            <span style="font-weight:600;color:${i === idx ? 'var(--accent-hover)' : 'var(--text-primary)'};">${st.step} ${esc(st.name)}</span>
            <span style="font-family:var(--font-mono);font-size:10px;color:var(--text-muted);">${esc(st.trade)} · ${st.days}天</span>
          </div>
          <div style="font-size:10.5px;color:var(--text-secondary);">${esc(st.detail)}</div>
        </div>
      `).join('')}
    `;
  }

  return `
    <div class="insp-head">
      <div class="insp-title-row">
        <div style="font-size:14px;font-weight:600;">改动影响透视</div>
        <div style="display:flex;align-items:center;gap:6px;">
          <span style="font-family:var(--font-mono);font-size:10.5px;color:var(--accent-hover);">${esc(scopeTag)}</span>
          <button type="button" class="btn-ghost" id="btn-close-impact">×</button>
        </div>
      </div>
      <div class="z-card-sub">${esc(rep.floor)} · ${esc(rep.title)} · ${rep.dims.w}×${rep.dims.d}×${rep.dims.h} mm · ${esc(rep.cubicInfo.labelZh)}</div>
      <div class="icon-tile-grid-5" style="margin-top:6px;">
        ${tabs.map(t => `<button type="button" class="z-chip ${activeTab === t.id ? 'active' : ''}" data-impact-tab="${t.id}" style="justify-content:center;padding:4px 2px;">${t.label}</button>`).join('')}
      </div>
    </div>
    <div class="insp-scroll" style="gap:8px;padding:12px 14px;">
      ${bodyHtml}
    </div>
  `;
}
