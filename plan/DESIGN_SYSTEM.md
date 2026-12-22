# SlotOS — Retro Daylight OS Design System

**Parent Index:** [README.md](./README.md) • **Related:** [PRD.md](./PRD.md) | [TRD.md](./TRD.md)

---

## 1. Aesthetic Direction

**Theme Name:** **Retro Daylight OS** — inspired by classic warm-paper Windows 95 utilities and Game Boy Pocket interfaces.

**Why Daylight Instead of Dark Arcade?**
- Hackathon projectors and bright demo halls wash out dark neon UIs.
- Warm cream (`#F2ECE0`) with crisp ink-black pixel borders (`#1A1A1F`) and high-contrast semantic swatches stays sharp, friendly, and effortless to scan from 10 feet away.
- Feels distinctly handcrafted and playful without hurting real-world usability as a serious scheduling tool.

---

## 2. Color Tokens

### OS Chrome & Surfaces

| Token | Hex | Role |
|---|---|---|
| `--bg-desktop` | `#F2ECE0` | Outer desktop canvas with subtle 16px pixel dot grid (`#D8D0C0`) |
| `--bg-window` | `#FFFDF7` | Primary OS window & card interior |
| `--bg-sunken` | `#ECE5D5` | Grid header strip, recessed input wells, empty slot tint |
| `--titlebar-active` | `#2B5B84` | Active OS window title bar (crisp `#FFFDF7` text) |
| `--titlebar-inactive` | `#E4DCC8` | Secondary panel title bar (`#1A1A1F` text) |
| `--ink` | `#1A1A1F` | Primary text, all `3px` pixel borders, hard drop shadows |
| `--ink-muted` | `#52504A` | Secondary captions, timestamps, helper copy |

### Semantic Status Palette (Color-Blind Safe)

Every status color is **always paired with an icon, text label, or border style** so color alone never carries meaning:

| State | Fill / Accent | Text / Ink | Border Style | Pairing Cue |
|---|---|---|---|---|
| **100% Free — Optimal (`>= 80`)** | `#2B9348` (tint `#DCFCE7`) | `#14532D` | Solid `2px #1A1A1F` | Check/Star icon + `5/5` |
| **100% Free — Good (`60–79`)** | `#16A34A` (tint `#ECFCCB`) | `#1A2E05` | Solid `2px #1A1A1F` | Check icon + `5/5` |
| **100% Free — Fatiguing (`< 60`)** | `#CA8A04` (tint `#FEF9C3`) | `#713F12` | Solid `2px #713F12` | Warning icon + `LOW` |
| **Almost Free (1 Clash)** | `#D97706` (tint `#FFEDD5`) | `#7C2D12` | **Dashed** `2px #9A3412` | Flag/Alert icon + `4/5` |
| **Lecture Busy (Edit Mode)** | `#2563EB` (tint `#DBEAFE`) | `#1E3A8A` | Solid `2px #1E3A8A` | `LEC` text tag |
| **Lab Busy (High Fatigue)** | `#C2410C` (tint `#FFEDD5`) | `#7C2D12` | Solid `2px #7C2D12` | `LAB` text tag + diagonal stripe |
| **Multi-Clash (`>= 2` Busy)** | `#B91C1C` (tint `#FEE2E2`) | `#7F1D1D` | Solid `2px #7F1D1D` | Close/X icon + `2/5` |
| **Selected Window / AI** | `#6D28D9` (tint `#EDE9FE`) | `#4C1D95` | Thick `3px #4C1D95` | Outer highlight ring |

### Member Swatches (6 Distinct Badges)

`MEMBER_COLORS = ['#2B5B84', '#2B9348', '#C2410C', '#6D28D9', '#0F766E', '#B45309']`

---

## 3. Typography Pairing

Loaded via Google Fonts in `index.html`:

| Role | Font Family | Weight / Size | Usage |
|---|---|---|---|
| **Display / OS Chrome** | `'Silkscreen', monospace` | `400/700`, `11px–28px` | App logo, OS window titles, badges (`OPTIMAL`, `LAB`, `LEC`), button labels, CTA headings |
| **Body & Data** | `'Space Mono', monospace` | `400/700`, `12px–14px` | Grid hour labels (`8 AM–6 PM`), member names, stamina reasons, clash inspector rows, pasted timetable text |

- Disable font smoothing only on giant display headings if crisp pixel rendering looks clean; keep `Space Mono` smoothly legible at `12px–14px`.

---

## 4. Borders, Shadows & Motion

- **Spacing Scale:** Strictly `4px`, `8px`, `16px`, `24px`, `32px` (Tailwind `1`, `2`, `4`, `6`, `8`).
- **Standard Window Chrome (`.pixel-window`):**
  - `border: 3px solid #1A1A1F;`
  - `box-shadow: 4px 4px 0 #1A1A1F;`
  - `background: #FFFDF7;`
- **Interactive Button States:**
  - Hover: slight lightness shift + `cursor-pointer`.
  - Active / Pressed: `transform: translate(2px, 2px); box-shadow: 2px 2px 0 #1A1A1F;`.
  - Focus-Visible: `outline: 3px solid #6D28D9; outline-offset: 2px;`.
- **Desktop Background (`.pixel-grid-bg`):**
  - `background-color: #F2ECE0;`
  - `background-image: radial-gradient(#CFC6B2 1.5px, transparent 1.5px);`
  - `background-size: 16px 16px;`
- **CSS Import Order (`src/index.css`):**
  ```css
  @import "tailwindcss";
  @import "pixel-retroui/dist/index.css";
  ```
- **Animations (`motion/react`):**
  - Snappy, retro-authentic spring/stepped transitions (`duration: 0.14–0.22`) for Landing <-> Workspace switch, modal open/close, and active tab highlight.

---

## 5. Component & Icon Mapping

### `pixel-retroui` Components
| Primitive | Used In |
|---|---|
| `Button` | Header actions, brush selector, CTAs, `Make Optional`, `Apply to Grid`, `Download .ics` |
| `Card` | Landing feature cards, ranked slot cards, member roster cards |
| `Input` | Inline member rename, meeting title, optional Gemini API key |
| `TextArea` | Natural-language timetable paste box |
| `Popup` | `AiImportModal`, `ShareExportModal` (wrapped with OS title bar) |
| `ProgressBar` | **Stamina Score (0–100)** pixel meter in Ranked Slots & Clash Inspector |
| `Bubble` | Retro speech tooltip/callout on Landing Hero & Empty States |

### `pixelarticons/react` Icon Map (Zero Emojis)
Import icons cleanly at `width={16}` / `width={20}` / `width={24}` from `'pixelarticons/react'`:

| UI Slot | Icon Role | Component Name |
|---|---|---|
| Logo / Calendar | Schedule window title, `.ics` button | `Calendar` |
| Optimal Free | 100% free optimal badge | `CheckDouble` or `Check` |
| Lab Tag | High-fatigue lab badge | `Flask` or `Zap` |
| Lecture Tag | Lecture badge | `BookOpen` |
| Clash / Warning | Multi-clash & fatigue warning | `WarningBox` |
| Almost Free | 1-clash near-miss indicator | `Flag` |
| AI Import | Gemini importer button & badge | `Sparkles` or `Upload` |
| Share URL | Copy link & share modal | `Link` |
| Undo / Redo | History toolbar buttons | `Undo` / `Redo` |
| Add / Remove Member | Roster controls | `UserPlus` / `UserMinus` |
| Copy Day | Duplicate member day shortcut | `Copy` |
| Clear / Erase | Reset member grid & eraser brush | `Trash` |
| Team Icon | Roster window header | `Users` |
| Key / Privacy | Gemini sessionStorage key field | `Lock` |
| Close Modal | OS window close button | `Close` |

*(If any exact icon export name differs in the installed `pixelarticons` version during Phase 0, map it to the closest existing 24×24 export from `pixelarticons/react`.)*

---

## 6. Layout Blueprints

### A. Landing Page (`LandingPage.tsx`)
- Centered max-width container (`1120px`) over `.pixel-grid-bg`.
- **Top OS Bar:** `SlotOS v1.0` badge on left, `PS-09 • Zero-DB • Client-Only` tag on right.
- **Hero Split (2 Columns on Desktop, Stacked on Mobile):**
  - Left: OS window with headline (*"Find the meeting slot nobody dreads."*), crisp 2-line pitch, **`Load Demo Squad`** (primary `#2B9348`) and **`Launch App`** (secondary `#FFFDF7`) buttons.
  - Right: `MiniHeatmapDemo` OS window — interactive 4-member × 4-day × 4-hour preview showing live stamina score recalculation when clicking a sample cell.
- **Feature Strip (3 Equal Pixel Cards):** *Fatigue-Aware Ranking*, *Almost-Free Negotiator*, *AI Timetable Import*.

### B. Desktop Workspace (`>= 1024px`, Default `Split` View)
- **Top Header (`AppHeader`):** Fixed single-row bar — Logo | Duration (`1H / 2H / 3H`) | View (`Edit / Heatmap / Split`) | Undo/Redo | `AI Import` | `Demo Squad` | `Share & Export`.
- **3-Column Grid:**
  - Left (`260px`): **`TeamRoster`** OS window (2–6 members, `REQ/OPT`, rename, `Copy Day`, `Clear`).
  - Center (`flex-1`): **`ScheduleGrid`** OS window. In `Split` mode, displays a sleek toggle strip switching between active member Edit grid and Team Heatmap (or side-by-side compact panes when screen width `>= 1440px`).
  - Right (`360px`): **`InsightsPanel`** OS window with 3 tabs: **`Ranked`**, **`Almost Free`**, **`Inspector`**.

### C. Mobile Responsive Layout (`< 1024px`)
- Header wraps cleanly into 2 compact rows without horizontal overflow.
- Top segmented tab bar switches between **`Roster`**, **`Grid`**, and **`Insights`** so the Mon–Sat table stays horizontally scrollable inside its OS window with sticky hour labels on the left.
