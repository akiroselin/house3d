# House 4D Graphify Knowledge Graph Report

- **Schema**: `graphify-house4d-1.2`
- **Generated**: 2026-12-14T16:41:21Z
- **Components Mapped (7 Facets)**: `1308/1308` (文件 / 人员 / 概念 / 尺寸 / 工艺 / 造价 / 供货商)
- **Total Nodes**: `2847` | **Total Edges**: `14078`
- **Assembly Groups (`组构件`)**: `258`
- **Edge Confidence**: EXTRACTED `8876` | INFERRED `5202`
- **Communities**: `24`

## God Nodes (Structural & Domain Hubs)

- `file:build_script` (file): **house/build_4floor_house_3d.py** — degree `1308`
- `person:designer` (person): **室内主案设计师** — degree `1308`
- `supplier:custom_millwork` (supplier): **全屋定制供应商** — degree `840`
- `person:zhang` (person): **张工 (全屋定制深化)** — degree `783`
- `craft:millwork_lacquer` (craft): **E0 多层实木净味混油烤漆+CNC 工艺** — degree `754`
- `concept:CustomMillworkElement` (concept): **全屋定制木作构件** — degree `686`
- `cost:general_millwork` (cost): **¥1,480–¥1,950/㎡（E0定制烤漆木作展开/投影）** — degree `657`
- `file:2F.glb` (file): **models/2F.glb** — degree `484`
- `file:1F.glb` (file): **models/1F.glb** — degree `477`
- `concept:ArticulableCabinetLeaf` (concept): **可开合门扇/柜门/抽屉** — degree `358`
- `concept:door_swing_clearance` (concept): **90cm门扇扫掠净空校验规范** — degree `250`
- `person:wang` (person): **王队 (土建/门窗施工)** — degree `211`

## Supplier 1:N Bundles

- `supplier:custom_millwork` **全屋定制供应商**: `839` components -> `整屋打包 88折` (rate `0.88`)
- `supplier:lighting_decor` **灯光/软装供应商**: `134` components -> `整屋打包 88折` (rate `0.88`)
- `supplier:doors_windows` **门窗幕墙供应商**: `132` components -> `整屋打包 88折` (rate `0.88`)
- `supplier:construction` **施工方（土建/水电）**: `111` components -> `整屋打包 88折` (rate `0.88`)
- `supplier:bath_hardware` **卫浴洁具五金供应商**: `92` components -> `整屋打包 88折` (rate `0.88`)

## Floor Communities

- `1F_Courtyard` (1F): 1F 庭院/玻璃花房 (`149` components)
- `1F_Dining` (1F): 1F 餐厅/餐边柜 (`110` components)
- `1F_Foyer` (1F): 1F 玄关/入户 (`60` components)
- `1F_General` (1F): 1F 公共区域 (`29` components)
- `1F_Kitchen` (1F): 1F 厨房 (`64` components)
- `1F_Living` (1F): 1F 客厅/壁炉 (`55` components)
- `1F_Toilet` (1F): 1F 客卫 (`10` components)
- `2F_ChildBath` (2F): 2F 儿童卫浴 (`20` components)
- `2F_ChildTatami` (2F): 2F 儿童房/榻榻米 (`61` components)
- `2F_ChildWIC` (2F): 2F 儿童衣帽间 (`20` components)
- `2F_General` (2F): 2F 公共区域 (`47` components)
- `2F_MasterBath` (2F): 2F 主卫 (`48` components)
- `2F_MasterBed` (2F): 2F 主卧套房 (`74` components)
- `2F_NorthBed` (2F): 2F 次卧 (`71` components)
- `2F_ParentBath` (2F): 2F 次卫 (`15` components)
- `2F_SW_Laundry` (2F): 2F 西南洗衣间/阳台 (`58` components)
- `2F_WIC` (2F): 2F 主卧衣帽间 (`70` components)
- `B1_Garden` (B1): B1 下沉玻璃流水花园 (`58` components)
- `B1_General` (B1): B1 公共区域 (`80` components)
- `B1_Stairs` (B1): B1↔1F/B2 双楼梯井 (`11` components)
- `B2_FishPond` (B2): B2 室内鱼池 (`13` components)
- `B2_General` (B2): B2 公共区域 (`93` components)
- `B2_Lounge` (B2): B2 地下挑空客厅/玄关 (`55` components)
- `B2_WineBar` (B2): B2 品酒区/红酒架 (`37` components)
