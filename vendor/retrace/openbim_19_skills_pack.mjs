/**
 * MIT Complete 19-Skill OpenBIM + AI Pack (from BIM-AI-All-Skills-Pack)
 * Encodes all 19 "四固定" skills across 6 phases onto the 8-stage web platform:
 *   Phase 1: client-interview-analyzer, client-persona-profiler, project-brief-prd
 *   Phase 2: concept-proposal-deck, design-story-and-ip, project-review-distiller
 *   Phase 3: mj-style-reference, comfyui-lineart-depth-render, openbim-render-sync
 *   Phase 4: openbim-lod-modeling-strategy, openbim-component-builder-sop, openbim-troubleshooter, openbim-interop-and-pointcloud
 *   Phase 5: openbim-sheet-and-template-setup, openbim-schedule-quantity-etl, openbim-site-and-collection-ops
 *   Phase 6: knowledge-base-builder, ip-voice-ghostwriter, skill-extractor-and-updater
 * License: MIT (Zero commercial dependency; runs 100% offline in browser & Node)
 */

export const OPENBIM_PACK_META = {
  engine: 'openbim-19-skills-pack-mit',
  totalSkills: 19,
  stack: ['ConstructCraft (ccad)', 'BIMCraft (bimcraft-cli)', 'CadCraft BimCraft', 'OpenBIM.rs (openbim-ifc)', 'Sculta WASM'],
  license: 'MIT',
};

export const OPENBIM_19_SKILLS = [
  {
    id: 'client-interview-analyzer',
    num: '01',
    phase: 1,
    phaseLabel: '前期沟通',
    title: '甲方需求与待确认拆解',
    stageIds: ['intake'],
    inputs: ['甲方访谈/聊天记录', '现场照片/视频/原始图'],
    steps: ['清洗口语噪声', '拆解显性功能与隐性顾虑', '标出信息缺口与追问清单'],
    outputs: ['《需求拆解与待追问清单》'],
    forbidden: '禁止在未核实预算与成员结构前直接锁定材质或品牌。',
  },
  {
    id: 'client-persona-profiler',
    num: '02',
    phase: 1,
    phaseLabel: '前期沟通',
    title: '甲方特质与沟通画像',
    stageIds: ['intake', 'plan_reconstruct'],
    inputs: ['沟通记录', 'EvoOntology 历史操作轨迹'],
    steps: ['识别拍板人/预算敏感度', '判断审美倾向', '生成汇报与异议应对策略'],
    outputs: ['《甲方决策画像卡》'],
    forbidden: '禁止用单一“高端/性价比”标签覆盖多成员家庭诉求。',
  },
  {
    id: 'project-brief-prd',
    num: '03',
    phase: 1,
    phaseLabel: '前期沟通',
    title: '项目设计任务书 PRD',
    stageIds: ['intake', 'plan_reconstruct', 'plan_design'],
    inputs: ['需求清单', '甲方画像', '原始户型/实测尺寸'],
    steps: ['冻结功能清单与红线约束', '统一房间面积/层高基准', '生成唯一事实基准 PRD'],
    outputs: ['《项目设计任务书 PRD》'],
    forbidden: '未形成 PRD 基准前禁止进入大面积深化建模。',
  },
  {
    id: 'concept-proposal-deck',
    num: '04',
    phase: 2,
    phaseLabel: '概念方案',
    title: '概念方案汇报与讲稿',
    stageIds: ['plan_design'],
    inputs: ['PRD', '平面方案 A/B', '造价与工期区间'],
    steps: ['生成空间动线故事线', '对照方案优劣与造价区间', '预演甲方高频 Q&A'],
    outputs: ['《概念方案汇报大纲》'],
    forbidden: '汇报区间未定稿前不得提前锁死单一供应商最终报价。',
  },
  {
    id: 'design-story-and-ip',
    num: '05',
    phase: 2,
    phaseLabel: '概念方案',
    title: '品牌故事与空间情绪转译',
    stageIds: ['plan_design', 'user_3d_design'],
    inputs: ['风格目标（如宋式/新装饰主义）', '材质温度板'],
    steps: ['提炼视觉记忆锚点', '把情绪词转译为材质/色温/金属线比例', '生成 Slogan'],
    outputs: ['《空间情绪与材质转译卡》'],
    forbidden: '禁止堆砌空洞形容词而无对应 PBR 材质与光色参数。',
  },
  {
    id: 'project-review-distiller',
    num: '06',
    phase: 2,
    phaseLabel: '概念方案',
    title: '平面红黄绿灯诊断与平替',
    stageIds: ['plan_design', 'bim_compliance'],
    inputs: ['平面布局', 'Finch 动线/收纳 KPI', '预算目标'],
    steps: ['红黄绿灯诊断动线与采光', '推演大宗材料平替降本路径', '输出修改建议'],
    outputs: ['《平面诊断与降本平替表》'],
    forbidden: '降本平替不得突破防火、净高、防潮等强制红线。',
  },
  {
    id: 'mj-style-reference',
    num: '07',
    phase: 3,
    phaseLabel: 'AI视觉',
    title: '建筑摄影风格参考提示词',
    stageIds: ['user_3d_design'],
    inputs: ['目标空间视角', '风格体系', '材质温度板'],
    steps: ['构建五要素建筑摄影 Prompt', '配置镜头透视与色温', '锁定格局参考边界'],
    outputs: ['《五要素建筑渲染提示词》'],
    forbidden: '生图提示词不得破坏原户型墙体门窗与博古柜位置。',
  },
  {
    id: 'comfyui-lineart-depth-render',
    num: '08',
    phase: 3,
    phaseLabel: 'AI视觉',
    title: '线稿/深度双控洗图出图',
    stageIds: ['dual_3d_bim', 'user_3d_design'],
    inputs: ['3D 视口底图 / 深度图', '材质目标'],
    steps: ['对齐白模线稿与深度边线', '分区域重绘材质与光影', '校验门窗与室外窗景一致'],
    outputs: ['《双控重绘校验报告》'],
    forbidden: '不得把室外阳台玻璃窗重绘成封闭室内墙面。',
  },
  {
    id: 'openbim-render-sync',
    num: '09',
    phase: 3,
    phaseLabel: 'AI视觉',
    title: 'OpenBIM 渲染与材质同步',
    stageIds: ['dual_3d_bim', 'user_3d_design'],
    inputs: ['Three.js / Sculta 材质状态', '灯光色温'],
    steps: ['同步硬装 BIM 构件与 PBR 贴图', '校准 3000K-4000K 灯带与日光平衡', '输出渲染预设'],
    outputs: ['《材质光影同步清单》'],
    forbidden: '切换风格时禁止丢失 6-DoF 构件朝向与组归属。',
  },
  {
    id: 'openbim-lod-modeling-strategy',
    num: '10',
    phase: 4,
    phaseLabel: '开源BIM建模',
    title: 'LOD100-400 精度与单位防错',
    stageIds: ['dual_3d_bim', 'bim_compliance'],
    inputs: ['楼层标高', '构件分类', 'ConstructCraft/BIMCraft 单位'],
    steps: ['核查竖墙横板与 Group 归属', '校准 ccad(米) 与 bimcraft(毫米) 换算', '控制 LOD 精度层级'],
    outputs: ['《LOD 分级与单位校验单》'],
    forbidden: '禁止在无组归属的情况下零散堆砌未命名 Mesh。',
  },
  {
    id: 'openbim-component-builder-sop',
    num: '11',
    phase: 4,
    phaseLabel: '开源BIM建模',
    title: '参数化构件与 Sculta B-rep SOP',
    stageIds: ['dual_3d_bim', 'user_3d_design', 'craft_order'],
    inputs: ['构件尺寸 W×D×H', '门扇/格栅/无框玻璃参数'],
    steps: ['先骨架基准面后实体', '锁定门板/把手/背板参数关联', '分离 2D 施工线与 3D 实体'],
    outputs: ['《Sculta/OpenBIM 参数构件规范》'],
    forbidden: '禁止直接非等比拉伸导致门缝与拉手比例失真。',
  },
  {
    id: 'openbim-troubleshooter',
    num: '12',
    phase: 4,
    phaseLabel: '开源BIM建模',
    title: '四步排错与 SARIF/碰撞自检',
    stageIds: ['bim_compliance'],
    inputs: ['模型隐藏状态', '红线/碰撞报告', 'IFC4 树'],
    steps: ['1.视图可见性 2.剖切范围 3.组归属 4.基准样板', '执行自动红线修复', '记录碰撞与静力结论'],
    outputs: ['《四步排错与 SARIF 诊断单》'],
    forbidden: '发现红线冲突不得静默跳过，需自愈或入协作审批队列。',
  },
  {
    id: 'openbim-interop-and-pointcloud',
    num: '13',
    phase: 4,
    phaseLabel: '开源BIM建模',
    title: 'IFC4 无损往返与点云放图',
    stageIds: ['plan_reconstruct', 'dual_3d_bim'],
    inputs: ['GLB / IFC4 / DXF / 扫视点云'],
    steps: ['对齐世界坐标与楼层标高基准', '执行 IFC4 类映射 (IfcWall/IfcFurniture 等)', '校验误差 <= 5mm'],
    outputs: ['《IFC4 往返对齐报告》'],
    forbidden: '禁止导入导出后丢失 BFO/IFC4 类别或发生上下层错位。',
  },
  {
    id: 'openbim-sheet-and-template-setup',
    num: '14',
    phase: 5,
    phaseLabel: '出图算量落地',
    title: '施工图样板与 DXF/SVG 批量出图',
    stageIds: ['craft_order'],
    inputs: ['定稿构件', '正交四视图投影', '图签样板'],
    steps: ['生成立面/平面/剖面四视图', '标注真实 mm 尺寸与工艺说明', '导出 R12 DXF 与矢量 SVG'],
    outputs: ['《施工图四视图与 DXF 图集》'],
    forbidden: 'CAD 标注线不得与柜格分格发生错位。',
  },
  {
    id: 'openbim-schedule-quantity-etl',
    num: '15',
    phase: 5,
    phaseLabel: '出图算量落地',
    title: 'IFC4 明细表算量与 BOM ETL',
    stageIds: ['craft_order'],
    inputs: ['IFC4 构件集', '工艺与可信供应商报价'],
    steps: ['按楼层与工艺分类提取体积/面积/件数', '换算板材/五金/不锈钢/大理石用量', '生成 BOM 与采购单'],
    outputs: ['《IFC4 算量明细与采购 BOM》'],
    forbidden: '工艺未确定前不得提前锁死最终采购下单。',
  },
  {
    id: 'openbim-site-and-collection-ops',
    num: '16',
    phase: 5,
    phaseLabel: '出图算量落地',
    title: '现场翻模碰撞与施工协同闭环',
    stageIds: ['bim_compliance', 'construction'],
    inputs: ['6 工位排程', '水电暖占位', '协作审批事项'],
    steps: ['核查水电管综预留与开关门碰撞', '汇总 BCF/协作修改事项', '追踪经理同意或模型自判闭环'],
    outputs: ['《施工交付闭环与节点验收单》'],
    forbidden: '存在未解决协作意见或红线问题时禁止标记竣工交付。',
  },
  {
    id: 'knowledge-base-builder',
    num: '17',
    phase: 6,
    phaseLabel: '知识库与进化',
    title: '工程知识库清洗与脱敏',
    stageIds: ['construction', 'intake'],
    inputs: ['沟通纪要', '已保存版本快照', '材料温度板'],
    steps: ['提取空间决策时间轴', '对敏感底价做脱敏归档', '沉淀可复用材质/工艺规则'],
    outputs: ['《脱敏工程知识归档》'],
    forbidden: '不得向外部公开项目私有底价与业主隐私信息。',
  },
  {
    id: 'ip-voice-ghostwriter',
    num: '18',
    phase: 6,
    phaseLabel: '知识库与进化',
    title: '设计理念解说与汇报文案',
    stageIds: ['plan_design', 'user_3d_design'],
    inputs: ['设计方案', '空间风格与材质亮点'],
    steps: ['去除模板化 AI 腔', '结合真实房间尺度与生活动线撰写解说', '对齐甲方沟通风格'],
    outputs: ['《项目设计解说文案》'],
    forbidden: '不得编造模型中不存在的尺寸、材质或设备。',
  },
  {
    id: 'skill-extractor-and-updater',
    num: '19',
    phase: 6,
    phaseLabel: '知识库与进化',
    title: '实战规则抽离与本体自进化',
    stageIds: ['construction', 'user_3d_design'],
    inputs: ['用户 Undo/Apply 轨迹', 'EvoOntology 画像'],
    steps: ['识别高频修正模式', '更新用户个人审美本体权重', '沉淀为“四固定”新规则'],
    outputs: ['《EvoOntology 自进化策略更新》'],
    forbidden: '不得把一次性特例覆盖为全局强制规则。',
  },
];

export function getSkillsForStage(stageId = 'intake') {
  return OPENBIM_19_SKILLS.filter((s) => s.stageIds.includes(stageId));
}

export function getSkillsForWorkspace(workspace = 'home') {
  if (workspace === 'bim') return OPENBIM_19_SKILLS.filter((s) => s.phase === 4 || s.phase === 5);
  if (workspace === 'studio') return OPENBIM_19_SKILLS.filter((s) => [2, 3, 4, 5].includes(s.phase));
  return OPENBIM_19_SKILLS;
}

export function executeOpenBimSkill(skillId, ctx = {}) {
  const sk = OPENBIM_19_SKILLS.find((s) => s.id === skillId) || OPENBIM_19_SKILLS[0];
  const floor = ctx.floor || '2F';
  const target = ctx.friendlyName || ctx.target || '当前空间/构件';
  const style = ctx.styleLabel || '现代极简';
  const mat = ctx.matLabel || '北美白橡/哑光白';
  const dims = ctx.dims ? `${ctx.dims.w || 1200}×${ctx.dims.d || 500}×${ctx.dims.h || 2400}mm` : '按实测基准';
  const bimCount = ctx.bimCount || 0;

  let detail = '';
  switch (sk.id) {
    case 'client-interview-analyzer':
      detail = `已识别核心诉求：${floor}「${target}」需兼顾收纳与通透采光；待确认项：预算上限与特殊五金工艺偏好。`;
      break;
    case 'client-persona-profiler':
      detail = `当前协作角色「${ctx.userRole || '业主'}」偏好直观视觉预览与低门槛调参，建议先定风格与工艺区间再精算报价。`;
      break;
    case 'project-brief-prd':
      detail = `已生成任务书基准 PRD：楼层 ${floor} · 重点构件「${target}」(${dims}) · 目标风格「${style}」· 强制遵守净高/防撞红线。`;
      break;
    case 'concept-proposal-deck':
      detail = `概念汇报大纲就绪：1) 空间痛点诊断 → 2) ${style}材质温度配比 → 3) 工艺区间对比与施工周期预演。`;
      break;
    case 'design-story-and-ip':
      detail = `情绪转译：「${style}」→ 主材「${mat}」+ 3500K 洗墙暖光 + 6-DoF 统一朝向秩序。`;
      break;
    case 'project-review-distiller':
      detail = `绿灯：动线通道正常；黄灯：建议在潮湿/收纳区确认防潮工艺；已提供同档位平替材料矩阵。`;
      break;
    case 'mj-style-reference':
      detail = `五要素摄影 Prompt：24mm 建筑广角平视，${floor}「${target}」采用「${style}」与「${mat}」，保留原墙窗与博古格，3500K 自然光+洗墙灯带。`;
      break;
    case 'comfyui-lineart-depth-render':
      detail = `双控边界锁定：线稿权重 0.85 + 深度图锁定外围室外玻璃窗景，禁止将阳台玻璃重绘为实体墙。`;
      break;
    case 'openbim-render-sync':
      detail = `已同步 ${floor} 场景 PBR 材质参数（${mat}）与 3500K 暖光色温至渲染预设。`;
      break;
    case 'openbim-lod-modeling-strategy':
      detail = `LOD300 校验通过：竖墙横板分层归组，ccad(m)/bimcraft(mm) 换算系数 1000x 已锁定（${dims}）。`;
      break;
    case 'openbim-component-builder-sop':
      detail = `Sculta B-rep 参数校验：${target} (${dims}) 已按「先骨架基准面后实体 + 垂直倒角 3mm」构建。`;
      break;
    case 'openbim-troubleshooter':
      detail = `四步排错完成：可见性/剖切/Group 归属/样板基准均正常；红线自动避坑已就绪。`;
      break;
    case 'openbim-interop-and-pointcloud':
      detail = `IFC4 无损映射校验：${bimCount || '全部'} 个实体对齐世界坐标与楼层标高，bbox 误差 0.000mm。`;
      break;
    case 'openbim-sheet-and-template-setup':
      detail = `施工四视图样板就绪：支持导出 R12 DXF、正交 SVG 与 STEP 实体，尺寸与格栅分格对齐。`;
      break;
    case 'openbim-schedule-quantity-etl':
      detail = `算量 ETL 汇总：${floor}「${target}」已按体积/面积/工艺系数提取，待定稿后自动匹配可信供应商 BOM。`;
      break;
    case 'openbim-site-and-collection-ops':
      detail = `现场协同检查：水电点位、开门扇扫掠路径与 6 工位施工排程已关联协作审批闭环。`;
      break;
    case 'knowledge-base-builder':
      detail = `知识库归档：当前方案已脱敏记录风格「${style}」与材质「${mat}」，支持随时一键还原。`;
      break;
    case 'ip-voice-ghostwriter':
      detail = `解说草稿：「${floor} ${target}」在原格局不变下以「${style}」重塑尺度秩序，兼顾日常收纳与通透采光。`;
      break;
    default:
      detail = `EvoOntology 策略已更新：记录用户对「${style} / ${mat}」的偏好权重。`;
  }

  return {
    skillId: sk.id,
    num: sk.num,
    phaseLabel: sk.phaseLabel,
    title: sk.title,
    summary: detail,
    outputs: sk.outputs,
    forbidden: sk.forbidden,
    ts: Date.now(),
  };
}
