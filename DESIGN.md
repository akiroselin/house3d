# Design System: 4F House 3D — Stitch Visual Game HUD (`opt175`)

## 1. Visual Theme & Atmosphere
An elevated dark architectural studio HUD overlaid cleanly on a full-bleed 3D WebGL viewport. Designed for tactile, game-like visual creation: minimal copy, crisp SVG miniature previews for every form archetype, room style, supplier board, and material swatch, with silent engineering autopilot running behind the scenes.

## 2. Color Palette & Roles
- **Obsidian Slate Glass** (`rgba(17, 19, 24, 0.90)`) — Side HUD backdrop (`#111318` base with 14px blur)
- **Charcoal Surface** (`#181B22`) — Elevated internal group headers and secondary controls
- **Elevated Tile** (`#20242E`) — Interactive visual cards (forms, style vignettes, supplier showrooms, KPI tiles)
- **Crisp Ivory** (`#F4F4F5`) — Primary ink and active titles
- **Muted Steel** (`#9CA3AF`) — Secondary micro-labels and units
- **Whisper Hairline** (`rgba(255, 255, 255, 0.09)`) — 1px structural card borders
- **Brushed Brass Gold** (`#C8A26B`) — Singular restrained accent for active states, selection borders, harmony CTA, and ring highlight (saturation < 80%)
- **Autopilot Emerald** (`#34D399`) — Subtle status indicator only for harmony/autopilot pass state

## 3. Typography Rules
- **Display & UI Sans:** `Outfit`, `PingFang SC`, `-apple-system`, sans-serif (`Inter` strictly banned)
- **Monospace Numerics:** `JetBrains Mono`, `SF Mono`, ui-monospace, monospace for all dimensions (`mm`), prices (`¥`), scores (`%`), and KPI values (`m³`, `kg`)
- **Minimal Copy Rule:** Maximum 2–4 CJK characters per card label; full technical board specs and tolerances live in native tooltips (`title`), never crowding visual tiles.

## 4. Component Stylings
- **Visual Form & Style Cards:** 2-column grid of rounded tiles (`10px` radius) featuring colored miniature architectural SVG elevations and room vignettes above a single 3–4 char label. Spring hover lift (`translateY(-1px)`), zero neon outer glow.
- **Supplier Tier & Showroom Grid:** Compact 4-column tier selector (`优选` / `甄选` / `高定` / `匠作`) with short monospace price (`¥4.8k`) paired with a 2×2 visual showroom grid displaying geometric brand monogram seals, material-board swatches, and compact delta pricing.
- **Material Swatches:** 3-column textured square chips (`ghud-mat-tile`) with layered sheen/grain over base color and a short label.
- **Harmony Ring & KPI Tiles:** SVG circular radial gauge for `vlxScore` next to a single tactile `智能配比` action button, plus a 2×2 monospace KPI grid (`容积`, `预算`, `碳排`, `过道`).

## 5. Layout Principles
- Strict 3-zone spatial separation directly under `<body>`: `#game-hud-left` (`256px` fixed left), `#game-hud-right` (`268px` fixed right), and centered `#bottom-dock` (`min(640px, calc(100vw - 572px))` on `>=1100px` screens) — zero overlap.

## 6. Anti-Patterns (Banned)
- No emojis anywhere in HUD controls (use crisp 1px–1.5px stroke inline vector SVGs)
- No `#000000` pure black backgrounds
- No neon purple/blue gradients or outer glow shadows
- No verbose paragraph descriptions or multi-line spec lists inside clickable cards
