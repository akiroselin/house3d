---
title: 室内 BIM 正向设计 × AI 全流程 Skills 全景索引与 Antigravity 使用指南
---

# 室内 BIM 正向设计 × AI 全流程 Skills 全景索引（19 合集）

本套 Skill 体系基于《室内 BIM 正向设计精装篇》全套课程知识库提炼而成，严格遵循**“单一职责 + 四固定要素（输入 / SOP 步骤 / 输出 / 判断与禁忌）”**规范编写，可直接用于 **Antigravity 中的 Gemini**（以及 Claude Code / Codex 等支持 `SKILL.md` 规范的智能体环境）。

---

## 一、在 Antigravity Gemini 中的安装与使用方式

1. **目录放置规范**  
   在您的本地项目工作区或全局 Skills 目录中，建议为每个 Skill 建立独立文件夹，并将对应的 `.md` 文件重命名为 `SKILL.md` 放入其中（或按您的 Antigravity 配置直接导入对应的 `*-SKILL.md` 文件）：
   ```text
   .gemini/skills/   （或 .agent/skills/）
   ├── client-interview-analyzer/
   │   └── SKILL.md
   ├── client-persona-profiler/
   │   └── SKILL.md
   ├── project-brief-prd/
   │   └── SKILL.md
   ...
   ```
2. **跨阶段交接纪律（防上下文丢失）**  
   - 每完成一个关键阶段（例如需求拆解 → 客户画像），务必运行 `project-brief-prd` 生成《项目设计任务书与交接包（PRD）.md》作为唯一事实基准，再交给下一阶段的视觉表现或 Revit 建模智能体接力。
   - **关于 Revit 直接操作**：纯文本 Skill 负责“方法论、参数逻辑、排错与出图规范”；若需让 AI 自动操作 Revit，需在本地搭配 **Revit MCP + Computer Use**（实测复杂族与导模可行，但单次耗时约 20–30 分钟、精细编辑易出错且需人工确认安全弹窗），常规工作仍建议人工按 Skill 规范在 Revit 内高效执行。

---

## 二、19 个独立可复用 Skill 全景清单

### 阶段一：前期需求与立项（3 个）
| 序号 | Skill 名称 | 文件名 | 核心用途 |
| :--- | :--- | :--- | :--- |
| 01 | 甲方需求与待确认清单拆解 | `client-interview-analyzer-SKILL.md` *(已发布)* | 清洗洽谈录音/聊天记录，拆解明/隐含需求与待追问清单 |
| 02 | 甲方特质与沟通策略分析 | `client-persona-profiler-SKILL.md` | 剖析甲方性格、决策机制（谁拍板/谁管钱）与汇报/催款策略 |
| 03 | 项目设计任务书（PRD）生成 | `project-brief-prd-SKILL.md` | 将前期共识收敛为结构化交接包，作为跨工具唯一事实基准 |

### 阶段二：概念方案与策略（3 个）
| 序号 | Skill 名称 | 文件名 | 核心用途 |
| :--- | :--- | :--- | :--- |
| 04 | 概念方案汇报与共创引导 | `concept-proposal-deck-SKILL.md` | 像“方案精灵”一样引导产出概念汇报大纲、讲稿与 Q&A 预演 |
| 05 | 品牌故事、IP 人设与 Slogan | `design-story-and-ip-SKILL.md` | 提炼商业空间记忆锚点、情绪动线、IP 人设与 Slogan 备选池 |
| 06 | 方案复盘与清单推演 | `project-review-distiller-SKILL.md` | 平面动线压力测试、红黄绿灯诊断与“一键清单”降本平替推演 |

### 阶段三：AI 视觉表现与出图（3 个）
| 序号 | Skill 名称 | 文件名 | 核心用途 |
| :--- | :--- | :--- | :--- |
| 07 | Midjourney 概念与风格参考 | `mj-style-reference-SKILL.md` | 编写五要素提示词，配置 `--iw` / `--sref` / `--ow` / Remix 与转视频 |
| 08 | ComfyUI 线稿/深度可控出图 | `comfyui-lineart-depth-render-SKILL.md` | ControlNet 线稿黑白反转规范、双文本提示词与 12G 显存安全边界 |
| 09 | Revit/3dsMax → D5 渲染同步 | `d5-revit-sync-render-SKILL.md` | 硬装 Revit + 软装 D5 分工、材料美学馆路径与“灯光经济”布光 |

### 阶段四：Revit 正向建模与排错（4 个）
| 序号 | Skill 名称 | 文件名 | 核心用途 |
| :--- | :--- | :--- | :--- |
| 10 | 精装正向建模策略与 LOD 规范 | `revit-lod-modeling-strategy-SKILL.md` | LOD100–400 精度控制、“竖墙横板管理用组”、0.8mm 与墙地顶修改顺序 |
| 11 | 装饰参数化族制作规范 | `revit-family-builder-sop-SKILL.md` | 族样板选型、参照平面先骨架后实体、最后一项阵列首尾锁定与二维剥离 |
| 12 | Revit 高频疑难杂症四步排错 | `revit-troubleshooter-SKILL.md` | 视图/视图范围/项目vs族/空白样板四步法定位不可见、房间/剪切/快捷键异常 |
| 13 | Rhino 协同与点云逆向放图 | `rhino-pointcloud-interop-SKILL.md` | Rhino Inside Revit 双向协同、RCP/RCS 点云摆正、面层定位与误差判定 |

### 阶段五：施工图深化、算量与现场配合（3 个）
| 序号 | Skill 名称 | 文件名 | 核心用途 |
| :--- | :--- | :--- | :--- |
| 14 | DOP 样板与施工图输出 | `revit-sheet-and-template-setup-SKILL.md` | 视图样板、一键立面标注、三维节点、CAD 说明导入与 `宋体目录2.76` |
| 15 | 明细表算量与物料清单 ETL | `revit-schedule-quantity-etl-SKILL.md` *(已发布)* | 规范 Revit 明细表字段、材质编码与一键实时更新精装物料清单 |
| 16 | 现场翻模协同与回款策略 | `site-and-collection-ops-SKILL.md` | 施工翻模碰撞模拟（含无管综体块占位）及餐饮/务实型甲方催款节奏与话术 |

### 阶段六：个人知识库与技能沉淀（3 个）
| 序号 | Skill 名称 | 文件名 | 核心用途 |
| :--- | :--- | :--- | :--- |
| 17 | “第二大脑”知识库清洗脱敏 | `knowledge-base-builder-SKILL.md` | 转写稿清洗、多维时间轴摘要、检索标签与本地隔离《脱敏对照表》 |
| 18 | 个人 IP 语料与风格代写 | `ip-voice-ghostwriter-SKILL.md` | 3 万字访谈采集、每层 5000 字情境校验与去 AI 腔高保真代写 |
| 19 | 实战 Skill 抽离与自迭代 | `skill-extractor-and-updater-SKILL.md` | 用四固定要素封装新 Skill，并通过四维验收持续反向更新规则 |
