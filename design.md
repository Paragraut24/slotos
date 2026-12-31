# SlotOS — UI/UX Design System & Architecture Learnings

This document captures the UI/UX architecture, visual language, interaction patterns, and design learnings extracted from the SlotOS codebase.

---

## 1. Product & UX Positioning

SlotOS is a zero-backend, client-side team meeting and lab scheduler built for 2–6 teammates (Monday–Saturday, 8 AM–7 PM, 1–3 hour meeting windows). Its UX is designed around three core user problems:

1. **Timetable entry friction:** Solved via pointer-drag painting, day-to-weekdays copying, offline text parsing, and optional session-scoped Gemini image/text extraction.
2. **Meeting fatigue blindness:** Solved by scoring open windows from 0 to 100 (`StaminaBar` + delta reason chips) rather than treating all free hours equally.
3. **All-or-nothing gridlock:** Solved by surfacing 1-person near-misses (`Near` / Almost Free) with 1-click "Make optional" resolution and a per-hour `Details` Clash Inspector.

---

## 2. Visual Language: Monochrome + Mint Neo-Brutalism

The interface pairs high-contrast monochrome structure (`#111111` ink on `#FFFFFF` / `#FAF9F6`) with a single signature mint/emerald accent (`#59D9AA` / `#059669`).

### Color Tokens (`src/index.css`)

| Token | Landing / Root | Workspace Override (`.workspace`) | Usage |
| :--- | :--- | :--- | :--- |
| `--mint` | `#59d9aa` | `#59d9aa` | Hero display text, primary workspace CTAs, story highlights |
| `--accent` | `#059669` | `#059669` | Focus rings, active selection outlines, optimal stamina fill |
| `--accent-soft` | `#ecfdf5` | `#d6f8ea` | Active teammate row, all-free heatmap cells, selected cell tint |
| `--bg` | `#faf9f6` | `#ffffff` (via container) | Page canvas |
| `--surface` | `#ffffff` | `#ffffff` | Cards, panels, grid cells, modals |
| `--muted-bg` | `#f0efea` | `#f5f5f5` | Pills, table headers, lab block background |
| `--ink` | `#111111` | `#111111` | Primary text, 2px borders, hard offset shadows |
| `--muted-ink` | `#555552` | `#525252` | Secondary labels, hour ticks, medium stamina fallback |

### Semantic Status Encoding
Instead of noisy rainbow palettes, status tiers stay tightly within the Monochrome + Mint system:
- **Free / Optimal (`>= 80`):** `.status-free` — soft mint fill (`#d6f8ea`), emerald border (`#059669`), deep forest ink (`#065f46`).
- **Near / Good (`60–79`):** `.status-near` — neutral gray fill (`#e5e5e5`), muted ink border (`#525252`), `#111111` text, plus dashed borders on near-miss cards.
- **Blocked / Clash (`< 60`):** `.status-blocked` — solid `#111111` fill with `#FFFFFF` text.
- **Lab vs. Lecture Differentiation:** Both use a `4px` left accent bar, but **Practical Labs** add `.lab-hatch` (a `45deg` repeating linear-gradient diagonal stripe) so they remain distinguishable in grayscale or color-blind viewing.

### Borders, Elevation & Tactile Feedback
- **Containers:** `.nb-panel` (`2px solid #111111`, `4px 4px 0 #111111`, `6px` radius) and `.nb-subpanel` (`2px solid #111111`, `2px 2px 0 #111111`, `5px` radius).
- **Modals:** `Modal.tsx` elevates to `6px 6px 0 #111111` over a `bg-[#111111]/40` backdrop, with an inverted `.dialog-heading` (`#111111` background, `#59d9aa` icon badge).
- **Buttons (`.nb-btn`):** Physical press physics — hover lifts `translate(-1px, -1px)` with a `3px` shadow; active depresses `translate(2px, 2px)` with `0px` shadow.

---

## 3. Typography System

Loaded via Google Fonts in `index.html`:
- **Display & Actions (`.font-display`, `.nb-btn`, `.workspace .font-bold`):** `Space Grotesk` with tight tracking (`-0.025em` in workspace, `-0.045em` to `-0.065em` on landing headlines).
- **UI & Body:** `Inter` (`400`, `500`, `600`, `700`).
- **Numeric Precision (`.font-mono-num`):** `JetBrains Mono` on the landing page; switched to `Inter` with `font-variant-numeric: tabular-nums` inside `.workspace` for cleaner alignment in dense tables and scores.

---

## 4. Dual-Surface Architecture

SlotOS intentionally separates **storytelling/onboarding** from **dense productivity**, while sharing the same color tokens:

### A. Editorial Landing Page (`LandingPage.tsx`, `LandingStory.tsx`)
- **Shape Language:** Uses full pill CTAs (`border-radius: 100px`) and conversational chat bubbles (`24px` corners with `4px` tail corner) rather than the workspace's `5px` Neo-Brutalist boxes.
- **Rhythm:** Alternates full-bleed sections (`--ink` hero, white chat, `--accent-soft` Almost-Free demo, white paper-to-grid import demo, `--ink` finale) to pace cognitive load.
- **Interactive Proof over Static Claims:**
  - *GroupChat:* Animated 4-line chat sequence (`whileInView`).
  - *MiniHeatmapDemo:* Embedded `4x4` interactive grid where clicking cells live-recalculates free/near counts and best stamina score.
  - *StaminaExample:* `4 PM` vs `5 PM` toggle showing exact fatigue weight math (`POST_LAB_ADJACENCY`, `LONG_STREAK`).
  - *AlmostFreeExample:* Live checkbox ("Make Jay optional") updating both status copy and the mascot's pose/speech bubble.
  - *ImportExample:* Tilted paper card (`rotate(-4deg)`) that flattens (`rotate(0)`) into an animated weekly table.
- **Character & Motion (`SkatingMascot.tsx`):** Multi-part SVG skater (`skater-hop`, `skater-head`, `skater-eye`, `skater-board`, `skater-back-leg`, `skater-front-leg`) driven by CSS keyframes and scroll-linked `useScroll`/`useTransform` in `StorySkater`. Includes a dedicated `44x44px` pause/play toggle in the hero stage.

### B. Three-Column Workspace (`App.tsx`)
On desktop (`lg+`), the workspace locks into a single-frame `1520px` Neo-Brutalist panel with a `225px | minmax(0,1fr) | 295px` grid:

1. **Top Header (`AppHeader.tsx`):**
   - Left: Brand button (returns to landing) + subtitle.
   - Center/Right: Duration selector (`1h`, `2h`, `3h`), Mode toggle (`Schedule` vs `Find a Time`), Undo/Redo, primary `Next Best Time` stepper (cycles through `#1/N` ranked windows), `Demo`, `Share`, and `Guide`.
2. **Left Sidebar (`TeamRoster.tsx` — `225px`):**
   - Primary CTAs (`Mark Busy Slot`, `Import Timetable`).
   - Teammate list (2–6 members) with Required/Optional checkboxes, inline rename, remove, and active row highlight (`#D6F8EA`).
   - Quick-actions for the active member (copy day to weekdays, clear grid).
3. **Center Canvas (`ScheduleGrid.tsx` — `minmax(0,1fr)`):**
   - **Schedule Mode:** Per-member 6-day x 11-hour grid (`ROW_H = 42px`). Contiguous busy hours merge visually into single Lecture/Lab cards (`runs`) with start–end labels, while the currently selected/best team window floats on top as a dashed green overlay (`z-10`).
   - **Find a Time Mode:** Team overlap heatmap (`40px` rows) showing `All free`, `1 clash` (`freeCount/requiredCount`), or `2+ clashes`, with native tooltips summarizing exact blockers.
4. **Right Panel (`InsightsPanel.tsx` — `295px`):**
   - 3-tab switcher: `Best (N)` (`RankedSlotsTab`), `Near (N)` (`AlmostFreeTab`), and `Details` (`ClashInspectorTab`).
   - Sticky `Next Best` button at top and `Download .ics` / `Share` footer at bottom.

---

## 5. Key Interaction & UX Patterns

- **Fluid Pointer Painting:** `ScheduleGrid` tracks `onPointerDown`, `onPointerEnter`, and a window-level `pointerup`/`pointercancel` listener with `touchAction: 'none'` so dragging across hours paints smoothly on both mouse and touch. Right-click erases a single cell immediately.
- **State-Aware Interactive Onboarding (`OnboardingModal.tsx`):** Instead of a passive slideshow, the 5-step tour highlights live DOM regions (`data-tour="roster" | "grid" | "view-controls" | "insights"`), switches mobile panes/view modes automatically, and listens to `OnboardingProgressSignals` (e.g., `totalBusyCount`, `viewMode`, `duration`) to confirm when the user actually tries each action.
- **Progressive AI Import (`AiImportModal.tsx`):** Supports two modes (`Paste Text` offline parser and `Photo` via Gemini), stores any API key strictly in `sessionStorage`, and enforces a review step (`merge` vs `replace`) before mutating the member's grid.
- **Zero-Backend Sharing (`ShareExportModal.tsx`):** Encodes the full `AppSnapshot` into a compressed URL hash (`lz-string`), generates formatted invite text, and exports standard `.ics` calendar files.

---

## 6. Responsive & Accessibility Foundations

- **Mobile Layout (`< lg`):** Replaces the 3-column grid with a segmented 3-pane switcher (`Team | Calendar | Best Times`) so only one dense surface occupies the viewport at a time. The 6-day grid uses `min-w-[600px]` inside `.nb-scroll` to prevent column squishing.
- **Focus & Semantics:** Global `2.5px` (`3px` on landing) `focus-visible` outlines in `--accent`, `aria-modal="true"` + `Escape` handling on modals, `role="progressbar"` on `StaminaBar`, and `aria-live="polite"` on interactive landing demos.
- **Reduced Motion:** Wrapped in `<MotionConfig reducedMotion="user">` at the app root, paired with `useReducedMotion()` in `LandingStory` and `@media (prefers-reduced-motion: no-preference)` in `LandingStory.css`.

---

## 7. UX Observations & Future Opportunities

1. **Course Labels on Painted Blocks:** `ScheduleGrid` currently renders painted blocks with generic `"Lecture"` or `"Practical Lab"` titles. Adding optional short course tags (especially from `AiImportModal` parsed entries) would improve scanability when editing dense weeks.
2. **Tip Bar vs. Onboarding Redundancy:** `App.tsx` renders a dismissible Quick Start tip bar directly under the header while also auto-opening `OnboardingModal` on first visit. Consolidating or hiding the tip bar until the tour is dismissed would reclaim vertical space above the grid.
3. **Insights Panel Height Alignment:** `InsightsPanel` caps at `max-h-[600px]` while `ScheduleGrid` (`11 * 42px` + header/legend) is slightly taller; matching their heights on `lg+` would eliminate uneven bottom whitespace in the 3-column frame.
