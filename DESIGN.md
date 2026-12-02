# Design System: ArchiSpace 4D — Architectural Spatial Studio
**Skills Applied:** `stitch::taste-design`, `stitch::design-md`, `ui-ux-pro-max`

---

## Configuration — Studio Style Calibration

| Dial | Level | Rationale |
|------|-------|-----------|
| **Creativity** | `6` | Architectural monograph restraint — spatial 3D viewport is the hero; UI chrome acts as a precision optical instrument. |
| **Density** | `6` | Studio CAD balance — 88%+ unobstructed 3D canvas by default, progressive disclosure inside a single right-docked workbench. |
| **Variance** | `6` | Asymmetric split between open WebGL spatial stage (left/center) and edge-docked inspector (right), avoiding centered dashboard clichés. |
| **Motion Intent** | `6` | Weighty spring-approximated curves (`cubic-bezier(0.22, 1, 0.36, 1)`), hardware-accelerated `transform` and `opacity` exclusively, 60fps minimum. |

---

## 1. Visual Theme & Atmosphere
An architectural atelier and precision CAD review studio — quiet, tactile, and gallery-composed like a Peter Zumthor monograph paired with Linear's engineering discipline. Over 88% of the viewport remains unobstructed for the four-storey 3D residence. Floating chrome is rendered in warm off-black translucent graphite (`#121316` at 86% opacity with diffused backdrop blur), structured by `1px` hairline dividers rather than nested boxes. Visual noise, multi-color borders, and promotional banners are stripped away so material textures, spatial daylight, and millwork proportions command total attention.

---

## 2. Color Palette & Roles

### Neutral Architectural Base (Warm-Calibrated Zinc/Graphite)
- **Atelier Obsidian** (`#111215`) — Primary viewport backdrop and deep canvas base (never pure `#000000`).
- **Translucent Graphite** (`rgba(18, 19, 23, 0.86)`) — Floating HUD capsules and right workbench surface with `18px` backdrop blur.
- **Elevated Slate** (`#191B20`) — Popover menus, segmented control tracks, and active inspector sections.
- **Tactile Wash** (`rgba(255, 255, 255, 0.045)`) — Subtle interactive surface fill; shifts to `rgba(255, 255, 255, 0.085)` on hover.
- **Alabaster Ink** (`#F4F3EF`) — Primary headings, active controls, and key spatial readouts.
- **Muted Pewter** (`#9497A1`) — Secondary labels, inactive tabs, and descriptive helper copy.
- **Dimmed Ash** (`#636672`) — Tertiary hints, inactive dividers, and subtle metadata.
- **Hairline Structural Rule** (`rgba(255, 255, 255, 0.08)`) — Crisp `1px` section dividers replacing heavy card outlines.
- **Diffused Studio Shadow** (`0 20px 44px -12px rgba(0, 0, 0, 0.52)`) — Soft ambient elevation without harsh black halos.

### Singular Primary Accent (Saturation < 80%)
- **Brushed Champagne Brass** (`#C8A96E`, hover `#D7BA80`, surface tint `rgba(200, 169, 110, 0.14)`, ink-on-accent `#121316`) — **Single project-wide accent** used exclusively for the primary workbench CTA, active segmented states, selected floor pills, and keyboard focus rings.

### Restrained Semantic Indicators (Status Dots & Validation Pills Only)
- **Signal Sage** (`#34D399`) — Model ready dot and passed spatial clearance checks.
- **Caution Ochre** (`#D97706`) — Pending review state.
- **Alert Vermilion** (`#DC2626`) — Clash warning or destructive reset hover.

### Banned Color Patterns
- Rainbow multi-color card borders (cyan `#38BDF8`, violet `#A78BFA`, neon teal, bright yellow `#FDE047` section headers) — strictly banned.
- AI Purple/Blue neon gradients or outer button glows — strictly banned.
- Pure black (`#000000`) or clinical blue-tinted grays — strictly banned.

---

## 3. Typography Rules
- **UI & Display Sans:** `"Outfit", "Plus Jakarta Sans", "PingFang SC", "Hiragino Sans GB", -apple-system, sans-serif` — Clean geometric humanist sans-serif across all titles, navigation, and controls. Track-tight (`-0.02em`) on headings, weight `600` for hierarchy instead of oversized text.
- **Body Copy:** Same sans-serif family at `12.5px–13px`, weight `400`, relaxed `1.55` line-height, max `62ch` measure in Muted Pewter (`#9497A1`).
- **CAD & Numeric Monospace:** `"JetBrains Mono", "SF Mono", ui-monospace, Menlo, monospace` with `font-variant-numeric: tabular-nums` — Mandatory for all millimeter dimensions (`2800 mm`), floor codes (`2F`, `1F`, `B1`, `B2`), area tables (`m²`), BOM figures, and build identifiers.
- **Banned Fonts:** `Inter`, `Georgia`, `Times New Roman`, `Cinzel`, and all serif fonts inside software HUDs and inspector panels.

---

## 4. Information Architecture & Progressive Disclosure
To eliminate feature-dump clutter, all capabilities are organized into **three calm spatial zones**:

1. **Top-Left Spatial Navigator (`#left-hud-stack`):**
   - Single compact header bar combining brand mark, live readiness indicator, inline `2F · 1F · B1 · B2` floor quick-toggles, and on-demand `空间视角` preset popover (`项目概况` tucked into an expandable disclosure drawer).
2. **Top-Right Viewport Capsule (`#minimal-actions`):**
   - Consolidated from 8 loose pills into **one unified glass segmented bar** (`导览` | `实景 · 材质球 · 白陶` | `日/夜` | `花园`) plus **one singular Champagne Brass CTA** (`工作台`). Secondary preferences (`语言`, `版本说明`) live quietly inside the `空间视角` popover footer.
3. **Right Studio Workbench (`#collab-panel` — 5 Domain Groups Replacing 11 Crammed Tabs):**
   - **5 Primary Navigation Domains** (`材质·造物`, `审阅·量尺`, `协同·需求`, `造价·交付`, `数字孪生`), each revealing a clean 2-to-3 item segmented sub-switcher on demand:
     - `材质·造物` → `材质球与造物` (`create`) · `彩模与CAD导出` (`studio`)
     - `审阅·量尺` → `3D标注` (`pins`) · `毫米量尺` (`measures`) · `空间体检` (`analytics`)
     - `协同·需求` → `需求清单` (`home`) · `团队群聊` (`chat`) · `版本审批` (`versions`)
     - `造价·交付` → `BOM清单` (`bom`) · `生产全链路` (`lifecycle`)
     - `数字孪生` → `空间智控` (`smarthome`)
   - Contextual footer discipline: The chat message input bar renders **only** when `团队群聊` is active.

---

## 5. Component Stylings
- **Buttons:** Flat tactile surfaces with zero outer glow. Primary CTA uses Brushed Champagne Brass (`#C8A96E`) with `#121316` label; secondary actions use Tactile Wash (`rgba(255,255,255,0.05)`) with `1px` hairline border. Active press applies `transform: translateY(1px) scale(0.985)`.
- **Segmented Controls:** Pill or `10px` rounded track in `rgba(255,255,255,0.04)` with `3px` internal padding; active segment receives elevated fill and subtle `1px` brass-tinted hairline.
- **Inspector Sections:** High-density workbench sections use `1px` `border-top` hairline dividers and `12px` vertical rhythm rather than rainbow-bordered nested cards.
- **Contextual Object Dock (`#object-context-bar`):** Appears above the bottom search bar strictly when a 3D mesh is selected, displaying monospace dimensions, compact tool chips, and circular `nidorx/matcaps` swatches.

---

## 6. Layout, Motion & Anti-Patterns
- **Viewport Integrity:** `100dvh` full-viewport WebGL canvas; zero horizontal overflow across `375px`, `768px`, and `1440px`. Touch targets minimum `34px–44px` with clean mobile bottom-sheet collapse below `860px`.
- **Hardware Motion:** Transitions animate `transform` and `opacity` exclusively via `cubic-bezier(0.22, 1, 0.36, 1)`.
- **Strict Anti-Patterns (Never Do):**
  - Never display more than 5 primary tabs in any single navigation row.
  - Never scatter more than 1 primary accent color across panel cards.
  - Never show upsell banners at the top of workspaces.
  - Never overlap floating HUD bars across the top edge.
  - Never use emojis, neon glows, generic serif fonts, or invented metrics.
