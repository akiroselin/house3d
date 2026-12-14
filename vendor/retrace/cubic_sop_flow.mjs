/**
 * Auto-generated single-source-of-truth from ontology/build_kernel.py (20261214_opt163_kernel_v4).
 * DO NOT EDIT BY HAND — run `python3 ontology/build_kernel.py` to regenerate.
 */

export const CUBIC_KERNEL_META = {
  "version": "20261214_opt163_kernel_v4",
  "bfoVersion": "BFO 2.0",
  "bfoClasses": 20,
  "h4dClasses": 135,
  "totalClasses": 155,
  "agentCount": 6,
  "gateCount": 12,
  "stageCount": 6,
  "capabilityCount": 19
};

export const STUDIO_CAPABILITY_ALIGNMENTS = [
  {
    "id": "sculta_wasm_brep",
    "label_zh": "Sculta 纯Rust B-rep 离线引擎",
    "category": "离线造物引擎",
    "engine": "wrong-nebula/sculta v0.4.6 (WASM + Node)",
    "process_class": "https://house4d.local/ontology/ScultaBrepSynthesisProcess",
    "spec_or_output_class": "https://house4d.local/ontology/BrepSolidArtifact",
    "gates": [
      "L3",
      "Q7",
      "Q11"
    ],
    "summary_zh": "零云端离线生成 GLB 与 ISO-10303-21 STEP 实体"
  },
  {
    "id": "forma_fallback",
    "label_zh": "Forma 参数化造物引擎",
    "category": "离线造物引擎",
    "engine": "Forma Parametric Core",
    "process_class": "https://house4d.local/ontology/ScultaBrepSynthesisProcess",
    "spec_or_output_class": "https://house4d.local/ontology/BrepSolidArtifact",
    "gates": [
      "L3",
      "Q7"
    ],
    "summary_zh": "柜体/博古架/餐桌参数实体兼容构建"
  },
  {
    "id": "sand3d_catalog",
    "label_zh": "Sand3D 成品可视化库",
    "category": "离线造物引擎",
    "engine": "SAND3D_CATALOG (8类成品 + 有机太湖石)",
    "process_class": "https://house4d.local/ontology/SandCatalogAssemblyProcess",
    "spec_or_output_class": "https://house4d.local/ontology/ArchitecturalAssembly",
    "gates": [
      "L3",
      "Q5",
      "Q7"
    ],
    "summary_zh": "含 SVG 缩略图与毫米级比例驱动的成品装配"
  },
  {
    "id": "img2threejs",
    "label_zh": "以图造物 (Image→3D)",
    "category": "离线造物引擎",
    "engine": "Mirage + Strands-Decider + Sculta",
    "process_class": "https://house4d.local/ontology/ImageToMeshSynthesisProcess",
    "spec_or_output_class": "https://house4d.local/ontology/DigitalMeshRepresentation",
    "gates": [
      "L0",
      "L3",
      "Q7"
    ],
    "summary_zh": "参考图智能解析分件并实时参数重建"
  },
  {
    "id": "video_scan",
    "label_zh": "视频扫物重建",
    "category": "离线造物引擎",
    "engine": "3D-Model-Anything",
    "process_class": "https://house4d.local/ontology/VideoScanReconstructionProcess",
    "spec_or_output_class": "https://house4d.local/ontology/DigitalMeshRepresentation",
    "gates": [
      "L0",
      "Q11"
    ],
    "summary_zh": "多视角视频抽帧重建可编辑构件网格"
  },
  {
    "id": "nl_incremental_edit",
    "label_zh": "一句话局部/框选改模",
    "category": "离线造物引擎",
    "engine": "NLShapeEngine + TightMarquee",
    "process_class": "https://house4d.local/ontology/IncrementalPromptEditProcess",
    "spec_or_output_class": "https://house4d.local/ontology/ArchitecturalAssembly",
    "gates": [
      "L2",
      "L3",
      "Q5"
    ],
    "summary_zh": "只改目标门/抽屉/框选区，保留其余完整构件"
  },
  {
    "id": "rust_cadcraft_dxf",
    "label_zh": "Rust CADCraft 四视图与DXF核",
    "category": "纯Rust出图验模",
    "engine": "cadcraft-cli 0.21.0 + dxf_writer.mjs",
    "process_class": "https://house4d.local/ontology/RustCadVerificationProcess",
    "spec_or_output_class": "https://house4d.local/ontology/BuildingDeliverableSpec",
    "gates": [
      "L8",
      "Q3",
      "Q10"
    ],
    "summary_zh": "1440×940 A3 工程图纸 + 8语义图层 R12 DXF 离线校验"
  },
  {
    "id": "rust_solidcraft_step",
    "label_zh": "Rust SolidCraft STEP 验模核",
    "category": "纯Rust出图验模",
    "engine": "solidcraft-cli 0.59.0",
    "process_class": "https://house4d.local/ontology/RustStepVerificationProcess",
    "spec_or_output_class": "https://house4d.local/ontology/BrepSolidArtifact",
    "gates": [
      "L8",
      "Q3",
      "Q11"
    ],
    "summary_zh": "ISO-10303-21 STEP 实体拓扑离线验证，零商业CAD依赖"
  },
  {
    "id": "red_pulse_safety_audit",
    "label_zh": "3D 红闪违规与碰撞检测",
    "category": "红闪安全与交互",
    "engine": "web_sop_engine + violation_overlay",
    "process_class": "https://house4d.local/ontology/RedPulseViolationAuditProcess",
    "spec_or_output_class": "https://house4d.local/ontology/SpatialViolationRecord",
    "gates": [
      "L5",
      "Q4",
      "Q5",
      "Q7"
    ],
    "summary_zh": "碰撞/穿梁/入地/防倾倒/玻璃/板厚违规直接在3D模型上闪烁红框"
  },
  {
    "id": "single_component_focus_lock",
    "label_zh": "单品聚焦防误触锁定",
    "category": "红闪安全与交互",
    "engine": "LockedAssemblyScope",
    "process_class": "https://house4d.local/ontology/SingleComponentFocusLockProcess",
    "spec_or_output_class": "https://house4d.local/ontology/ArchitecturalAssembly",
    "gates": [
      "L1",
      "L3"
    ],
    "summary_zh": "进入造物工作室后锁定目标总成，背景仅作空间参照"
  },
  {
    "id": "studio_undo_redo_history",
    "label_zh": "工作室30步全态撤销/重做",
    "category": "红闪安全与交互",
    "engine": "SnapshotStack (⌘Z / ⌘⇧Z)",
    "process_class": "https://house4d.local/ontology/StudioSnapshotHistoryProcess",
    "spec_or_output_class": "https://house4d.local/ontology/VisualSnapshotRecord",
    "gates": [
      "L6",
      "Q3"
    ],
    "summary_zh": "同步记录形态、尺寸、材质与工艺的完整快照栈"
  },
  {
    "id": "in_place_apply",
    "label_zh": "原位应用回写主场景",
    "category": "红闪安全与交互",
    "engine": "InPlaceSceneCommit",
    "process_class": "https://house4d.local/ontology/InPlaceSceneApplyProcess",
    "spec_or_output_class": "https://house4d.local/ontology/SupplierTaskRecord",
    "gates": [
      "L7",
      "Q3",
      "Q12"
    ],
    "summary_zh": "原地应用变更至主场景与BOM账本而不强制跳离工作室"
  },
  {
    "id": "wasd_closeup_nav",
    "label_zh": "WASD/Q-E 近距微步漫游",
    "category": "红闪安全与交互",
    "engine": "CloseUpWalkCamera (minDist=8cm)",
    "process_class": "https://house4d.local/ontology/FirstPersonWalkNavigateProcess",
    "spec_or_output_class": "https://house4d.local/ontology/CameraPresetRecord",
    "gates": [
      "L2",
      "Q5"
    ],
    "summary_zh": "近距离走近榻榻米、收口缝与门把手检查施工细节"
  },
  {
    "id": "context_subpage_routing",
    "label_zh": "按构件语义自动路由子页",
    "category": "红闪安全与交互",
    "engine": "ContextSubpageRouter",
    "process_class": "https://house4d.local/ontology/ContextAwareSubpageRouteProcess",
    "spec_or_output_class": "https://house4d.local/ontology/SopFlowGateAlignmentSpec",
    "gates": [
      "L0",
      "L8"
    ],
    "summary_zh": "墙体进结构平面、电器进电器剖解、施工件直达SOP流程图"
  },
  {
    "id": "dual_section_moodboard_recommend",
    "label_zh": "双分区温度板与艺术体系推荐",
    "category": "材质温度板与配额",
    "engine": "house_materials + recommendMaterialsForBoard",
    "process_class": "https://house4d.local/ontology/ArtStylePairingRecommendProcess",
    "spec_or_output_class": "https://house4d.local/ontology/ArtSystemPaletteSpec",
    "gates": [
      "L4",
      "Q8",
      "Q9"
    ],
    "summary_zh": "左侧全屋28款已用实材 + 6大艺术体系24款搭配材质与温差试算"
  },
  {
    "id": "tiered_export_quota",
    "label_zh": "分级导出配额与自由导入",
    "category": "材质温度板与配额",
    "engine": "export_quota.mjs",
    "process_class": "https://house4d.local/ontology/DeliverableCompilationProcess",
    "spec_or_output_class": "https://house4d.local/ontology/ExportQuotaPolicySpec",
    "gates": [
      "L8",
      "Q10",
      "Q12"
    ],
    "summary_zh": "3D/CAD无限导入；免费5张DXF/天；付费($50/月)10张DXF + 10个GLB/OBJ/USDZ/天"
  },
  {
    "id": "graphify_group_mat_sync",
    "label_zh": "Graphify 组归属与同组门板联动换色",
    "category": "持久化存储与组协同",
    "engine": "graphify_groups.mjs (258 AssemblyGroups)",
    "process_class": "https://house4d.local/ontology/GroupMaterialSyncProcess",
    "spec_or_output_class": "https://house4d.local/ontology/ComponentGroupEditRecord",
    "gates": [
      "L2",
      "L3",
      "Q7"
    ],
    "summary_zh": "点选柜门自动联动整组门板/抽屉/柜体换色，保留玻璃、拉手、灯带与软装"
  },
  {
    "id": "parametric_subdivision_retrofit",
    "label_zh": "镜面分幅重组与隐形门平墙改装",
    "category": "持久化存储与组协同",
    "engine": "nl_shape_engine + rebuildMirrorPanelsLive + convertDoorMeshLive",
    "process_class": "https://house4d.local/ontology/ParametricSubdivisionEditProcess",
    "spec_or_output_class": "https://house4d.local/ontology/ComponentGroupEditRecord",
    "gates": [
      "L2",
      "L3",
      "Q5"
    ],
    "summary_zh": "支持4扇→6扇等镜面动态分幅及玻璃门→平墙无框隐形门双端即时改装"
  },
  {
    "id": "unified_edit_store_replay",
    "label_zh": "全屋构件统一编辑存储、接力与自动回放",
    "category": "持久化存储与组协同",
    "engine": "component_store.mjs (house4d_edits_v2)",
    "process_class": "https://house4d.local/ontology/PersistedStateReplayProcess",
    "spec_or_output_class": "https://house4d.local/ontology/EngineeringSyncPatchSpec",
    "gates": [
      "L3",
      "Q10",
      "Q12"
    ],
    "summary_zh": "主页与造物工作室共享258组持久化账本，支持刷新自动回放、跨页接力与Blender补丁同步"
  }
];

export const SOP_RENOVATION_PIPELINE = [
  {
    "index": 0,
    "id": "demo",
    "name": "拆改砌筑",
    "shortTitle": "01 · 拆改砌筑",
    "colorHex": "#F59E0B",
    "baseDaysPerRoom": 1.6,
    "defaultCrews": 2,
    "buildStageTag": "structure",
    "stage_class": "https://house4d.local/ontology/RenovationStageInterval",
    "artifact_classes": [
      {
        "iri": "https://house4d.local/ontology/StructuralWallElement",
        "label_zh": "结构与砌筑墙体"
      },
      {
        "iri": "https://house4d.local/ontology/FloorSlabElement",
        "label_zh": "楼板与平台构件"
      }
    ],
    "process_classes": [
      {
        "iri": "https://house4d.local/ontology/GeometricAuditProcess",
        "label_zh": "图模对账审计过程"
      },
      {
        "iri": "https://house4d.local/ontology/PlanOverlayCompareProcess",
        "label_zh": "草图卷帘叠图过程"
      }
    ],
    "owner_role": {
      "iri": "https://house4d.local/ontology/ContractorRole",
      "label_zh": "施工方"
    },
    "bound_agent": "SurveyCalibrationAgent",
    "sop_layers": [
      "L0",
      "L1"
    ],
    "sop_gates": [
      {
        "code": "Q1",
        "name_zh": "图源真值仲裁",
        "check_zh": "按现场实测 > 原建结构 > 业主批注 > CAD 6级优先级裁决，严禁臆测拆改",
        "auto": false
      },
      {
        "code": "Q2",
        "name_zh": "双锚点配准 (<5mm)",
        "check_zh": "新增隔墙以承重外墙+核心管井双锚点刚性配准，左原右改留档",
        "auto": false
      },
      {
        "code": "Q4",
        "name_zh": "梁底与标高红线",
        "check_zh": "洞口/门头过梁严禁穿剪力墙主筋或超出层高梁底标高",
        "auto": true
      }
    ],
    "truth_sources": [
      "SRC_01 原建结构图",
      "SRC_02 现场量尺",
      "SRC_03 拆改方案CAD"
    ],
    "red_pulse_rules": [
      "q4_height_overrun",
      "collision"
    ],
    "deliverables": [
      "双锚点砌筑定位 DXF",
      "承重墙红线确认单"
    ]
  },
  {
    "index": 1,
    "id": "mep",
    "name": "水电暖通",
    "shortTitle": "02 · 水电暖通",
    "colorHex": "#38BDF8",
    "baseDaysPerRoom": 3.2,
    "defaultCrews": 1,
    "buildStageTag": "ceilings_mep",
    "stage_class": "https://house4d.local/ontology/RenovationStageInterval",
    "artifact_classes": [
      {
        "iri": "https://house4d.local/ontology/SanitaryFixtureElement",
        "label_zh": "厨卫洁具设备构件"
      },
      {
        "iri": "https://house4d.local/ontology/WaterFeatureElement",
        "label_zh": "水景鱼池过滤构件"
      },
      {
        "iri": "https://house4d.local/ontology/LightingArtElement",
        "label_zh": "灯具与艺术装饰构件"
      }
    ],
    "process_classes": [
      {
        "iri": "https://house4d.local/ontology/SmartHomeTwinProcess",
        "label_zh": "智能家居空间孪生过程"
      },
      {
        "iri": "https://house4d.local/ontology/RedPulseViolationAuditProcess",
        "label_zh": "三维红闪碰撞安全审计过程"
      }
    ],
    "owner_role": {
      "iri": "https://house4d.local/ontology/LightingDecorSupplierRole",
      "label_zh": "灯光/软装供应商"
    },
    "bound_agent": "LightingSmartTwinAgent",
    "sop_layers": [
      "L2",
      "L5"
    ],
    "sop_gates": [
      {
        "code": "Q4",
        "name_zh": "管线吊顶净空避让",
        "check_zh": "空调风管/新风管/24V灯带变压器净高预留，不压低层高",
        "auto": true
      },
      {
        "code": "Q5",
        "name_zh": "设备检修开启净距",
        "check_zh": "检修口、家电门板、嵌入式蒸烤箱与水路接口无碰撞干涉",
        "auto": false
      },
      {
        "code": "Q9",
        "name_zh": "光影温控与智能孪生",
        "check_zh": "校验2700K/4000K/5600K照明开关锚点与回路安全",
        "auto": true
      }
    ],
    "truth_sources": [
      "SRC_04 机电水电定位",
      "SRC_06 现场蓝点批注"
    ],
    "red_pulse_rules": [
      "collision",
      "q4_height_overrun"
    ],
    "deliverables": [
      "五色机电透视定位图",
      "智能点位接线账本"
    ]
  },
  {
    "index": 2,
    "id": "tile",
    "name": "泥瓦找平",
    "shortTitle": "03 · 泥瓦找平",
    "colorHex": "#A78BFA",
    "baseDaysPerRoom": 2.2,
    "defaultCrews": 2,
    "buildStageTag": "walls",
    "stage_class": "https://house4d.local/ontology/RenovationStageInterval",
    "artifact_classes": [
      {
        "iri": "https://house4d.local/ontology/FloorSlabElement",
        "label_zh": "楼板与平台构件"
      },
      {
        "iri": "https://house4d.local/ontology/StaircaseElement",
        "label_zh": "楼梯与护栏构件"
      },
      {
        "iri": "https://house4d.local/ontology/OutdoorHardscapeElement",
        "label_zh": "户外铺装道路构件"
      }
    ],
    "process_classes": [
      {
        "iri": "https://house4d.local/ontology/ConnectivityReachabilityProcess",
        "label_zh": "房间可达性验算过程"
      },
      {
        "iri": "https://house4d.local/ontology/TextureMappingProcess",
        "label_zh": "表面材质平铺过程"
      }
    ],
    "owner_role": {
      "iri": "https://house4d.local/ontology/ContractorRole",
      "label_zh": "施工方"
    },
    "bound_agent": "SpatialSafetyAuditorAgent",
    "sop_layers": [
      "L4",
      "L5"
    ],
    "sop_gates": [
      {
        "code": "Q6",
        "name_zh": "楼梯底板与曲面平滑",
        "check_zh": "踏步找平误差 <2mm，弧面与下沉流水阶梯坡度无尖刺",
        "auto": false
      },
      {
        "code": "Q8",
        "name_zh": "石材砖缝物理米数UV",
        "check_zh": "青白玉/洞石/鱼肚白按实际大板模数放线，纹理不断裂拉伸",
        "auto": true
      }
    ],
    "truth_sources": [
      "SRC_05 施工实拍",
      "SRC_07 实拍材质小样"
    ],
    "red_pulse_rules": [
      "safety_floor_embed"
    ],
    "deliverables": [
      "全屋石材排版大样",
      "防水与地平验收记录"
    ]
  },
  {
    "index": 3,
    "id": "wood",
    "name": "木作吊顶",
    "shortTitle": "04 · 木作吊顶",
    "colorHex": "#C8A97E",
    "baseDaysPerRoom": 2.8,
    "defaultCrews": 1,
    "buildStageTag": "millwork",
    "stage_class": "https://house4d.local/ontology/RenovationStageInterval",
    "artifact_classes": [
      {
        "iri": "https://house4d.local/ontology/CeilingAssemblyElement",
        "label_zh": "吊顶与采光顶构件"
      },
      {
        "iri": "https://house4d.local/ontology/CustomMillworkElement",
        "label_zh": "全屋定制柜体构件"
      },
      {
        "iri": "https://house4d.local/ontology/BrepSolidArtifact",
        "label_zh": "边界表达实体构件"
      }
    ],
    "process_classes": [
      {
        "iri": "https://house4d.local/ontology/ScultaBrepSynthesisProcess",
        "label_zh": "Sculta离线实体造物过程"
      },
      {
        "iri": "https://house4d.local/ontology/RustCadVerificationProcess",
        "label_zh": "Rust原生CAD验图过程"
      }
    ],
    "owner_role": {
      "iri": "https://house4d.local/ontology/MillworkSupplierRole",
      "label_zh": "全屋定制供应商"
    },
    "bound_agent": "ModularCarpenterAgent",
    "sop_layers": [
      "L3",
      "L5"
    ],
    "sop_gates": [
      {
        "code": "Q4",
        "name_zh": "柜顶与吊顶标高对齐",
        "check_zh": "统一控制衣柜/开放柜顶封板标高，杜绝穿顶或漏缝",
        "auto": true
      },
      {
        "code": "Q7",
        "name_zh": "模块化分件与最小板厚",
        "check_zh": "可动门板抽屉独立命名无 Z-fighting；层板侧板满足 ≥12mm 安全壁厚",
        "auto": true
      }
    ],
    "truth_sources": [
      "SRC_04 定制复尺CAD",
      "SRC_08 参数化3D源码"
    ],
    "red_pulse_rules": [
      "q4_height_overrun",
      "q7_min_thickness",
      "collision"
    ],
    "deliverables": [
      "8图层 R12 CNC DXF",
      "ISO-10303-21 STEP 实体"
    ]
  },
  {
    "index": 4,
    "id": "paint",
    "name": "油漆饰面",
    "shortTitle": "05 · 油漆饰面",
    "colorHex": "#F472B6",
    "baseDaysPerRoom": 1.8,
    "defaultCrews": 2,
    "buildStageTag": "furniture_garden",
    "stage_class": "https://house4d.local/ontology/RenovationStageInterval",
    "artifact_classes": [
      {
        "iri": "https://house4d.local/ontology/OpticalSurfaceQuality",
        "label_zh": "表面光学材质属性"
      },
      {
        "iri": "https://house4d.local/ontology/ThermalSensoryQuality",
        "label_zh": "材质温度感官属性"
      },
      {
        "iri": "https://house4d.local/ontology/BotanicalLandscapeElement",
        "label_zh": "植物与土壤造景构件"
      }
    ],
    "process_classes": [
      {
        "iri": "https://house4d.local/ontology/MoodboardPaletteApplyProcess",
        "label_zh": "全屋材质与温度板应用过程"
      },
      {
        "iri": "https://house4d.local/ontology/ArtStylePairingRecommendProcess",
        "label_zh": "跨艺术体系温度板推荐过程"
      }
    ],
    "owner_role": {
      "iri": "https://house4d.local/ontology/DesignerRole",
      "label_zh": "设计师"
    },
    "bound_agent": "LightingSmartTwinAgent",
    "sop_layers": [
      "L4",
      "L6"
    ],
    "sop_gates": [
      {
        "code": "Q8",
        "name_zh": "温度板色彩与纹理一致",
        "check_zh": "全屋已用实材与所选艺术体系搭配饰面在 4000K/2700K 下色差可控",
        "auto": true
      },
      {
        "code": "Q9",
        "name_zh": "防溢色与 WebGL 透射规范",
        "check_zh": "微水泥/高饱和墙地面不污染白顶；玻璃改透明混合无卡顿",
        "auto": true
      }
    ],
    "truth_sources": [
      "SRC_05 现场采光照片",
      "SRC_07 实物小样照片"
    ],
    "red_pulse_rules": [],
    "deliverables": [
      "双分区房间材料温度板",
      "艺术体系试搭色卡 JSON/CSV"
    ]
  },
  {
    "index": 5,
    "id": "install",
    "name": "定制安装",
    "shortTitle": "06 · 定制安装",
    "colorHex": "#34D399",
    "baseDaysPerRoom": 2.0,
    "defaultCrews": 2,
    "buildStageTag": "furniture_garden",
    "stage_class": "https://house4d.local/ontology/RenovationStageInterval",
    "artifact_classes": [
      {
        "iri": "https://house4d.local/ontology/ArticulableCabinetLeaf",
        "label_zh": "可开合门扇抽屉构件"
      },
      {
        "iri": "https://house4d.local/ontology/MovableFurnitureElement",
        "label_zh": "活动成品家具构件"
      },
      {
        "iri": "https://house4d.local/ontology/FenestrationOpeningElement",
        "label_zh": "门窗洞口构件"
      }
    ],
    "process_classes": [
      {
        "iri": "https://house4d.local/ontology/DoorSwingAuditProcess",
        "label_zh": "门扇扫掠检验过程"
      },
      {
        "iri": "https://house4d.local/ontology/RustStepVerificationProcess",
        "label_zh": "Rust原生STEP验模过程"
      },
      {
        "iri": "https://house4d.local/ontology/DeliverableCompilationProcess",
        "label_zh": "工程图纸编译过程"
      }
    ],
    "owner_role": {
      "iri": "https://house4d.local/ontology/ProjectDirectorRole",
      "label_zh": "项目总监"
    },
    "bound_agent": "StudioFabricationAgent",
    "sop_layers": [
      "L3",
      "L7",
      "L8"
    ],
    "sop_gates": [
      {
        "code": "Q3",
        "name_zh": "图模清单双向一致",
        "check_zh": "落地构件与 BOM 造价单、kept 台账及 Blender 闭环完全同步",
        "auto": false
      },
      {
        "code": "Q5",
        "name_zh": "门扇抽屉开启无打架",
        "check_zh": "90°门扇扫掠、抽屉拉篮与邻近榻榻米桌椅保持安全通行净宽",
        "auto": false
      },
      {
        "code": "Q7",
        "name_zh": "防倾倒与无框玻璃安全",
        "check_zh": "细长高柜 (高厚比≥5.2:1) 须加墙锚；>1.8m 无框玻璃门加防撞加固件",
        "auto": true
      },
      {
        "code": "Q10",
        "name_zh": "前端语法与版本同步",
        "check_zh": "HTML/MJS 通过 node --check 且全站版本号一致",
        "auto": true
      },
      {
        "code": "Q11",
        "name_zh": "GLB 包围盒零偏差 (<2mm)",
        "check_zh": "优化导出 GLB/STEP 与源模型包围盒误差 <2.0mm",
        "auto": true
      },
      {
        "code": "Q12",
        "name_zh": "多端交付与在线 HTTP 校验",
        "check_zh": "GitHub Pages/Web3D 返回 HTTP 200 且资产字节完整对齐",
        "auto": false
      }
    ],
    "truth_sources": [
      "SRC_06 现场验收批注",
      "SRC_08 闭环覆写GLB",
      "SRC_09 多端交付包"
    ],
    "red_pulse_rules": [
      "collision",
      "safety_tip_over",
      "safety_tall_glass_door",
      "safety_floor_embed"
    ],
    "deliverables": [
      "Rust 验图 DXF/STEP",
      "GLB/OBJ/USDZ 交付包",
      "已落地台账"
    ]
  }
];

export const GRANULAR_TOKEN_RULES = [
  {
    "contains_any": [
      "Wall_East",
      "Walls_Manifold",
      "Base_Walls",
      "BackWallLow",
      "SideWall",
      "TerraceCurb",
      "TerraceCap",
      "PathCurb",
      "NorthWall",
      "ChildWall",
      "CurvedWall",
      "PartWall",
      "PartWall_N",
      "PlanWall"
    ],
    "class_iri": "https://house4d.local/ontology/StructuralWallElement"
  },
  {
    "contains_any": [
      "Slab",
      "Floor_Slab",
      "Platform",
      "Mezz_Floor",
      "Landing",
      "SteelBalcony_Deck",
      "SteelBalcony_Slab"
    ],
    "class_iri": "https://house4d.local/ontology/FloorSlabElement"
  },
  {
    "contains_any": [
      "Ceiling",
      "Skylight",
      "DiningWell",
      "Caisson",
      "Soffit"
    ],
    "class_iri": "https://house4d.local/ontology/CeilingAssemblyElement"
  },
  {
    "contains_any": [
      "FoldDoor",
      "OuterDoor",
      "ShoeDoor",
      "HiddenDoor",
      "DarkDoor",
      "Door_",
      "GlassDoor",
      "Drawer",
      "Drw",
      "MiniDoor",
      "FlapDoor"
    ],
    "class_iri": "https://house4d.local/ontology/ArticulableCabinetLeaf"
  },
  {
    "contains_any": [
      "Win_",
      "Window",
      "Front_Entry_Door",
      "Main_Entry_Door",
      "East_Win",
      "Glass_Balustrade",
      "Stair_Glass_Rail",
      "EastGlass"
    ],
    "class_iri": "https://house4d.local/ontology/FenestrationOpeningElement"
  },
  {
    "contains_any": [
      "GrandStair",
      "Spiral",
      "Stair",
      "GlassTread",
      "Stringer",
      "Guard",
      "To_B1",
      "To_B2",
      "To_1F",
      "To_2F"
    ],
    "class_iri": "https://house4d.local/ontology/StaircaseElement"
  },
  {
    "contains_any": [
      "FishPond",
      "Water",
      "Pond",
      "Arowana",
      "Filter_Weir",
      "Filter_Bio",
      "Filter_Baffle",
      "Filter_Overflow",
      "Filter_Return",
      "Filter_Grate",
      "Filter_Trough"
    ],
    "class_iri": "https://house4d.local/ontology/WaterFeatureElement"
  },
  {
    "contains_any": [
      "Podocarpus",
      "Sakura",
      "Maple",
      "Wisteria",
      "Bamboo",
      "Flower",
      "Shrub",
      "Tree_",
      "Moss",
      "Soil",
      "PlanterSoil",
      "Edible",
      "Tomato",
      "Cucumber",
      "Chili",
      "Scallion",
      "Mint",
      "Rosemary",
      "Basil",
      "BeanSprout",
      "Tropical",
      "Monstera",
      "Fern",
      "Alocasia",
      "Anth",
      "Lawn",
      "OuterCone",
      "OuterGlobe",
      "OuterFlower",
      "OuterTopiary",
      "OuterTree"
    ],
    "class_iri": "https://house4d.local/ontology/BotanicalLandscapeElement"
  },
  {
    "contains_any": [
      "OuterRoad",
      "OuterVerge",
      "WoodDeck",
      "PathBase",
      "SteppingStone",
      "StepStone",
      "CenterPath",
      "Gravel",
      "Porch",
      "Passage",
      "Walk",
      "LaundryApron",
      "Apron",
      "PitCoping",
      "PitThreshold",
      "PitGlass",
      "Planter_"
    ],
    "class_iri": "https://house4d.local/ontology/OutdoorHardscapeElement"
  },
  {
    "contains_any": [
      "LED",
      "Lamp",
      "Light",
      "Pendant",
      "Chandelier",
      "Magnolia",
      "Mural",
      "Wallpaper",
      "StoneLion",
      "Phoenix",
      "Carved",
      "ArtTea",
      "Books",
      "Vase",
      "Bowl",
      "Jar",
      "Pillow"
    ],
    "class_iri": "https://house4d.local/ontology/LightingArtElement"
  },
  {
    "contains_any": [
      "Toilet",
      "Basin",
      "Tub",
      "Shower",
      "Vanity",
      "WashBasin",
      "WashBoard",
      "WashRib",
      "WashFaucet",
      "LaundryToe",
      "LaundryBase",
      "LaundryRim",
      "LaundryBasket",
      "Washer",
      "Dryer",
      "Fridge",
      "Oven"
    ],
    "class_iri": "https://house4d.local/ontology/SanitaryFixtureElement"
  }
];

export const TWO_PART_PREFIX_RULES = {
  "B2_AluWineRack": "https://house4d.local/ontology/CustomMillworkElement",
  "B2_B1": "https://house4d.local/ontology/StaircaseElement",
  "B2_Base": "https://house4d.local/ontology/StructuralWallElement",
  "B2_Coffee": "https://house4d.local/ontology/MovableFurnitureElement",
  "B2_CurvedSofa": "https://house4d.local/ontology/MovableFurnitureElement",
  "B2_Display": "https://house4d.local/ontology/CustomMillworkElement",
  "B2_East": "https://house4d.local/ontology/StructuralWallElement",
  "B2_Entry": "https://house4d.local/ontology/CustomMillworkElement",
  "B2_Fireplace": "https://house4d.local/ontology/CustomMillworkElement",
  "B2_FishPond": "https://house4d.local/ontology/WaterFeatureElement",
  "B2_Floor": "https://house4d.local/ontology/FloorSlabElement",
  "B2_GrandStair": "https://house4d.local/ontology/StaircaseElement",
  "B2_Gym": "https://house4d.local/ontology/MovableFurnitureElement",
  "B2_Mahjong": "https://house4d.local/ontology/MovableFurnitureElement",
  "B2_Mirror": "https://house4d.local/ontology/CustomMillworkElement",
  "B2_Side": "https://house4d.local/ontology/MovableFurnitureElement",
  "B2_Sofa": "https://house4d.local/ontology/MovableFurnitureElement",
  "B2_TV": "https://house4d.local/ontology/CustomMillworkElement",
  "B2_TallCab": "https://house4d.local/ontology/CustomMillworkElement",
  "B2_UnderMezz": "https://house4d.local/ontology/CustomMillworkElement",
  "B2_Wall": "https://house4d.local/ontology/StructuralWallElement",
  "B2_Walls": "https://house4d.local/ontology/StructuralWallElement",
  "B2_West": "https://house4d.local/ontology/StructuralWallElement",
  "B1_Ceiling": "https://house4d.local/ontology/CeilingAssemblyElement",
  "B1_East": "https://house4d.local/ontology/StructuralWallElement",
  "B1_Garden": "https://house4d.local/ontology/BotanicalLandscapeElement",
  "B1_Grid": "https://house4d.local/ontology/StructuralWallElement",
  "B1_Landing": "https://house4d.local/ontology/FloorSlabElement",
  "B1_Mezz": "https://house4d.local/ontology/FloorSlabElement",
  "B1_Platform": "https://house4d.local/ontology/FloorSlabElement",
  "B1_Skylight": "https://house4d.local/ontology/CeilingAssemblyElement",
  "B1_Stairwell": "https://house4d.local/ontology/StaircaseElement",
  "B1_To": "https://house4d.local/ontology/StaircaseElement",
  "1F_BackGarden": "https://house4d.local/ontology/BotanicalLandscapeElement",
  "1F_Dining": "https://house4d.local/ontology/MovableFurnitureElement",
  "1F_Foyer": "https://house4d.local/ontology/CustomMillworkElement",
  "1F_Front": "https://house4d.local/ontology/FenestrationOpeningElement",
  "1F_FrontGarden": "https://house4d.local/ontology/OutdoorHardscapeElement",
  "1F_Kaspar": "https://house4d.local/ontology/CustomMillworkElement",
  "1F_Kitchen": "https://house4d.local/ontology/CustomMillworkElement",
  "1F_Living": "https://house4d.local/ontology/MovableFurnitureElement",
  "1F_Main": "https://house4d.local/ontology/FenestrationOpeningElement",
  "1F_Plan": "https://house4d.local/ontology/StructuralWallElement",
  "1F_Slab": "https://house4d.local/ontology/FloorSlabElement",
  "1F_StairGuard": "https://house4d.local/ontology/StaircaseElement",
  "1F_To": "https://house4d.local/ontology/StaircaseElement",
  "1F_Toilet": "https://house4d.local/ontology/SanitaryFixtureElement",
  "1F_VentShaft": "https://house4d.local/ontology/FenestrationOpeningElement",
  "1F_Walls": "https://house4d.local/ontology/StructuralWallElement",
  "1F_Win": "https://house4d.local/ontology/FenestrationOpeningElement",
  "2F_Child": "https://house4d.local/ontology/MovableFurnitureElement",
  "2F_ChildBath": "https://house4d.local/ontology/SanitaryFixtureElement",
  "2F_ChildTatami": "https://house4d.local/ontology/CustomMillworkElement",
  "2F_ChildWIC": "https://house4d.local/ontology/CustomMillworkElement",
  "2F_ChildWall": "https://house4d.local/ontology/StructuralWallElement",
  "2F_CurvedWall": "https://house4d.local/ontology/StructuralWallElement",
  "2F_Door": "https://house4d.local/ontology/FenestrationOpeningElement",
  "2F_MBR": "https://house4d.local/ontology/CustomMillworkElement",
  "2F_MasterBath": "https://house4d.local/ontology/SanitaryFixtureElement",
  "2F_MasterBed": "https://house4d.local/ontology/MovableFurnitureElement",
  "2F_NW": "https://house4d.local/ontology/StructuralWallElement",
  "2F_NorthBath": "https://house4d.local/ontology/SanitaryFixtureElement",
  "2F_NorthBed": "https://house4d.local/ontology/MovableFurnitureElement",
  "2F_Plan": "https://house4d.local/ontology/StructuralWallElement",
  "2F_SW": "https://house4d.local/ontology/CustomMillworkElement",
  "2F_Slab": "https://house4d.local/ontology/FloorSlabElement",
  "2F_Stair": "https://house4d.local/ontology/StaircaseElement",
  "2F_SteelBalcony": "https://house4d.local/ontology/FloorSlabElement",
  "2F_WIC": "https://house4d.local/ontology/CustomMillworkElement",
  "2F_Walls": "https://house4d.local/ontology/StructuralWallElement",
  "2F_Win": "https://house4d.local/ontology/FenestrationOpeningElement"
};

export const CLASS_ZH_MAP = {
  "ArchitecturalArtifact": "建筑实体构件",
  "ArchitecturalAssembly": "建筑组合系统",
  "ArchitecturalSpace": "建筑空间",
  "ArchitecturalSurfaceRegion": "建筑表面区域",
  "DimensionalQuality": "几何尺度属性",
  "OpticalSurfaceQuality": "表面光学材质属性",
  "SpatialClearanceQuality": "通行净距属性",
  "MechanicalArticulationDisposition": "机械开合倾向",
  "EnvironmentalControlFunction": "环境调控功能",
  "ThermalSensoryQuality": "材质温度感官属性",
  "BrepSolidArtifact": "边界表达实体构件",
  "InformationContentEntity": "信息内容实体",
  "DesignSpecification": "设计规范文档",
  "SpatialAnnotationRecord": "空间批注记录",
  "MeasurementRecord": "量尺测距记录",
  "VisualSnapshotRecord": "三维视觉快照",
  "VerificationEvidenceRecord": "校验依据记录",
  "CostQuantityRecord": "工程量与造价记录",
  "DigitalMeshRepresentation": "数字网格表征",
  "InteractionEventRecord": "实时交互事件记录",
  "ExportQuotaPolicySpec": "导出配额策略规范",
  "SpatialViolationRecord": "三维红闪违规记录",
  "RoomMoodboardSpec": "房间材质温度板规范",
  "ArtSystemPaletteSpec": "艺术体系推荐配材规范",
  "ComponentGroupEditRecord": "构件组持久化编辑记录",
  "SelectionHandoffRecord": "跨页选中构件接力记录",
  "EngineeringSyncPatchSpec": "离线工程同步补丁规范",
  "StakeholderAgent": "协作参与主体",
  "ProjectStakeholderRole": "项目协作角色",
  "SpatialInteractionProcess": "三维空间交互过程",
  "DesignGovernanceProcess": "设计协同治理过程",
  "AnalyticalEvaluationProcess": "设计性能评估过程",
  "ProjectTemporalInterval": "项目时间区间",
  "SpecializedSubagent": "领域专用智能体",
  "RenovationStageInterval": "装修工序阶段区间",
  "BuildingStory": "建筑楼层",
  "InteriorRoom": "室内功能房间",
  "ExteriorGardenSite": "户外庭院场地",
  "OpenFunctionalZone": "开放功能分区",
  "StructuralWallElement": "结构与砌筑墙体",
  "FloorSlabElement": "楼板与平台构件",
  "CeilingAssemblyElement": "吊顶与采光顶构件",
  "FenestrationOpeningElement": "门窗洞口构件",
  "StaircaseElement": "楼梯与护栏构件",
  "CustomMillworkElement": "全屋定制柜体构件",
  "ArticulableCabinetLeaf": "可开合门扇抽屉构件",
  "MovableFurnitureElement": "活动成品家具构件",
  "SanitaryFixtureElement": "厨卫洁具设备构件",
  "LightingArtElement": "灯具与艺术装饰构件",
  "BotanicalLandscapeElement": "植物与土壤造景构件",
  "WaterFeatureElement": "水景鱼池过滤构件",
  "OutdoorHardscapeElement": "户外铺装道路构件",
  "ClientRole": "客户业主角色",
  "ProjectDirectorRole": "项目总监角色",
  "DesignerRole": "设计师角色",
  "ContractorRole": "施工方角色",
  "MillworkSupplierRole": "全屋定制供应商角色",
  "LightingDecorSupplierRole": "灯光软装供应商角色",
  "OrbitInspectionProcess": "三维漫游观察过程",
  "PeekDisplacementProcess": "拖动透视查看过程",
  "CabinetArticulationProcess": "柜门抽屉开合过程",
  "PinAnnotationProcess": "空间标注过程",
  "TwoPointMeasurementProcess": "两点精确量尺过程",
  "TextureMappingProcess": "表面材质平铺过程",
  "AssetGenerationProcess": "图生3D放置过程",
  "SmartHomeTwinProcess": "智能家居空间孪生过程",
  "AmbienceLightingToggleProcess": "日夜光影切换过程",
  "PlanOverlayCompareProcess": "草图卷帘叠图过程",
  "ConstructionAssemblyStagingProcess": "施工阶段拆解演示过程",
  "WhiteClayStudyModeProcess": "白陶净形审阅过程",
  "GuidedWalkthroughTourProcess": "实景过门洞漫游过程",
  "DirectObjectResizeProcess": "构件毫米级原位缩放过程",
  "ScultaBrepSynthesisProcess": "Sculta离线实体造物过程",
  "SandCatalogAssemblyProcess": "Sand3D成品库装配过程",
  "ImageToMeshSynthesisProcess": "以图造物生成过程",
  "VideoScanReconstructionProcess": "视频扫物重建过程",
  "IncrementalPromptEditProcess": "一句话增量改模过程",
  "SingleComponentFocusLockProcess": "单品聚焦锁定过程",
  "StudioSnapshotHistoryProcess": "工作室全态撤销重做过程",
  "InPlaceSceneApplyProcess": "原位回写主场景过程",
  "FirstPersonWalkNavigateProcess": "第一人称键盘漫游过程",
  "ContextAwareSubpageRouteProcess": "按构件语义路由过程",
  "RenovationFlowSimulationProcess": "全屋装修工序推演过程",
  "MoodboardPaletteApplyProcess": "全屋材质与温度板应用过程",
  "ArtStylePairingRecommendProcess": "跨艺术体系温度板推荐过程",
  "GroupMaterialSyncProcess": "构件组材质同步过程",
  "ParametricSubdivisionEditProcess": "参数分幅与门扇改装过程",
  "PersistedStateReplayProcess": "持久化状态回放过程",
  "RequirementAuthoringProcess": "需求管理过程",
  "SupplierTaskCoordinationProcess": "供应商待办协同过程",
  "ChangeProposalProcess": "版本变更提交过程",
  "DirectorApprovalProcess": "总监审批版本过程",
  "BaseVersionSyncProcess": "基础版本同步过程",
  "TeamMessagingProcess": "团队群聊沟通过程",
  "SpatialPinRecord": "三维标注记录",
  "TwoPointDistanceRecord": "两点量尺数据",
  "RequirementItemRecord": "客户需求条目",
  "SupplierTaskRecord": "供应商待办条目",
  "CameraPresetRecord": "相机预设规范",
  "VersionSnapshotRecord": "版本快照记录",
  "ChatMessageRecord": "群聊消息记录",
  "CursorBroadcastRecord": "协作光标广播",
  "CameraSyncRecord": "视角同步记录",
  "SessionPresenceRecord": "在线会话状态",
  "CirculationEvaluationProcess": "动线净距验算过程",
  "ClearanceEnvelopeQuality": "操作包络净距属性",
  "WalkwayClearanceReport": "动线冲突报告",
  "StorageCapacityEvaluationProcess": "收纳容积测算过程",
  "InteriorStorageVolumeQuality": "柜内有效容积属性",
  "StorageAllocationReport": "按人收纳分配报告",
  "DaylightSightlineEvaluationProcess": "采光视线分析过程",
  "DaylightExposureQuality": "采光日照属性",
  "SightlinePrivacyReport": "视线隐私评估报告",
  "BudgetEstimationProcess": "造价清单核算过程",
  "BillOfMaterialsEntry": "物料清单条目",
  "PriceVisibilityPolicySpec": "造价权限策略规范",
  "GeometricAuditProcess": "图模对账审计过程",
  "TruthSourceHierarchySpec": "真值仲裁优先级规范",
  "DimensionDiscrepancyReport": "尺寸偏差对账报告",
  "AssumptionVerificationReport": "待核实参数清单",
  "BuildingDeliverableSpec": "工程交付制图规范",
  "AreaAccountingRecord": "正交网格面积对账记录",
  "ReachabilityGraphReport": "五厘米可达性连通报告",
  "DoorSwingEnvelopeReport": "门扇扫掠干涉报告",
  "ConnectivityReachabilityProcess": "房间可达性验算过程",
  "DoorSwingAuditProcess": "门扇扫掠检验过程",
  "DeliverableCompilationProcess": "工程图纸编译过程",
  "RustCadVerificationProcess": "Rust原生CAD验图过程",
  "RustStepVerificationProcess": "Rust原生STEP验模过程",
  "RedPulseViolationAuditProcess": "三维红闪碰撞安全审计过程",
  "ComponentRippleAnalysisProcess": "构件改动影响透视过程",
  "SpatialCollisionViolation": "三维空间碰撞违规",
  "HeightDatumOverrunViolation": "标高净空超限违规",
  "StructuralSafetyRuleViolation": "防倾倒与玻璃安全违规",
  "SopFlowGateAlignmentSpec": "SOP与装修流程对齐规范"
};

const CLASS_TO_STAGE_ID = {
  StructuralWallElement: 'demo',
  FloorSlabElement: 'demo',
  SanitaryFixtureElement: 'mep',
  WaterFeatureElement: 'mep',
  LightingArtElement: 'mep',
  StaircaseElement: 'tile',
  OutdoorHardscapeElement: 'tile',
  CeilingAssemblyElement: 'wood',
  CustomMillworkElement: 'wood',
  BrepSolidArtifact: 'wood',
  BotanicalLandscapeElement: 'paint',
  ArticulableCabinetLeaf: 'install',
  MovableFurnitureElement: 'install',
  FenestrationOpeningElement: 'install',
};

export function classifyMeshToCubicClass(meshName = '') {
  const raw = String(meshName || '').trim();
  const norm = raw.replace(/^Sand3D_sand3d_[a-z0-9]+_/i, '');
  let iri = '';
  for (const rule of GRANULAR_TOKEN_RULES) {
    if (rule.contains_any.some((tok) => norm.includes(tok) || raw.includes(tok))) {
      iri = rule.class_iri;
      break;
    }
  }
  if (!iri) {
    const parts = raw.split('_');
    const two = parts.length >= 2 ? `${parts[0]}_${parts[1]}` : raw;
    iri = TWO_PART_PREFIX_RULES[two] || '';
  }
  if (!iri) {
    if (/(wall|slab|beam|column|墙|梁)/i.test(raw)) iri = 'https://house4d.local/ontology/StructuralWallElement';
    else if (/(door|win|glass|门|窗)/i.test(raw)) iri = 'https://house4d.local/ontology/ArticulableCabinetLeaf';
    else if (/(bogu|cab|wardrobe|shelf|drawer|柜|博古)/i.test(raw)) iri = 'https://house4d.local/ontology/CustomMillworkElement';
    else if (/(rock|stone|garden|tree|竹|石)/i.test(raw)) iri = 'https://house4d.local/ontology/BotanicalLandscapeElement';
    else if (/(light|lamp|ac|tv|fridge|appliance|电器)/i.test(raw)) iri = 'https://house4d.local/ontology/SanitaryFixtureElement';
    else iri = 'https://house4d.local/ontology/MovableFurnitureElement';
  }
  const localName = iri.split('/').pop() || 'ArchitecturalArtifact';
  const labelZh = CLASS_ZH_MAP[localName] || '建筑实体构件';
  const stageId = CLASS_TO_STAGE_ID[localName] || 'install';
  const stage = SOP_RENOVATION_PIPELINE.find((s) => s.id === stageId) || SOP_RENOVATION_PIPELINE[5];
  return {
    localName,
    iri,
    labelZh,
    stageId: stage.id,
    stageIndex: stage.index,
    stageName: stage.name,
    sopGates: stage.sop_gates.map((g) => g.code),
  };
}

export function mapViolationsToStages(violations = []) {
  const out = {};
  for (const st of SOP_RENOVATION_PIPELINE) out[st.id] = [];
  if (!Array.isArray(violations) || !violations.length) return out;
  for (const v of violations) {
    const code = String(v?.code || '').trim();
    const gate = String(v?.gate || '').trim();
    let matched = false;
    for (const st of SOP_RENOVATION_PIPELINE) {
      const ruleHit = code && Array.isArray(st.red_pulse_rules) && st.red_pulse_rules.includes(code);
      const gateHit = gate && Array.isArray(st.sop_gates) && st.sop_gates.some((g) => gate.includes(g.code));
      if (ruleHit || gateHit) {
        out[st.id].push(v);
        matched = true;
      }
    }
    if (!matched) out.install.push(v);
  }
  return out;
}
