# SlotOS — Implementation Roadmap, Demo Squad & Verification

**Parent Index:** [README.md](./README.md) • **Related:** [PRD.md](./PRD.md) | [TRD.md](./TRD.md) | [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) | [SCHEDULING_ENGINE.md](./SCHEDULING_ENGINE.md) | [AI_AND_SHARING.md](./AI_AND_SHARING.md)

---

## 1. Phased Build Plan

Designed for crisp, dependency-first execution where every file stays focused and well under **300 lines**:

| Phase | Deliverable | Files Created |
|---|---|---|
| **0 — Scaffold & Theme** | Vite + React 19 + TS + Tailwind v4 + `pixel-retroui` + `pixelarticons` + `motion` + `lz-string` + `@google/genai` + `vitest` | `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `src/index.css` |
| **1 — Contracts & Demo Data** | Types, grid/fatigue constants, crafted 5-member Demo Squad | `src/types/schedule.ts`, `src/constants/schedule.ts`, `src/data/demoSquad.ts` |
| **2 — Pure TS Engine** | Deterministic scheduler, `lz-string` codec, `.ics` export, offline parser, Gemini Interactions importer | `src/engine/scheduler.ts`, `shareCodec.ts`, `icsExport.ts`, `offlineParser.ts`, `geminiImporter.ts` |
| **3 — State Hook** | Bounded 30-step undo/redo, drag-paint batching, URL hash + `localStorage` persistence | `src/hooks/useScheduleStore.ts` |
| **4 — Landing & OS Chrome** | Reusable `OsWindow`, interactive `MiniHeatmapDemo`, `LandingPage` | `src/components/ui/OsWindow.tsx`, `src/components/landing/MiniHeatmapDemo.tsx`, `LandingPage.tsx` |
| **5 — Workspace & Modals** | Header, Roster, Drag-Paint/Heatmap Grid, Ranked/AlmostFree/Inspector Tabs, AI & Share Modals, `App.tsx` | `src/components/app/*.tsx`, `src/components/modals/*.tsx`, `src/App.tsx`, `src/main.tsx` |
| **6 — Tests & Build Checks** | Vitest unit tests, TS typecheck, Vite production build | `src/engine/__tests__/scheduler.test.ts` |

---

## 2. Crafted Demo Squad Matrix (`src/data/demoSquad.ts`)

5 engineering students (**Aarav, Diya, Kabir, Meera, Rohan**) intentionally tuned so judges immediately witness all three core behaviors with **zero setup**:

### Key Showcased Slots (1-Hour Meeting Duration)
1. **OPTIMAL (100/100):** **`Wed 10:00 AM – 11:00 AM`** — All 5 members are completely free at `9 AM`, `10 AM`, and `11 AM` (clean buffer bonus, zero fatigue triggers).
2. **GOOD (91/100):** **`Mon 11:00 AM – 12:00 PM`** — All 5 free, preceded by morning lectures for several members (`POST_LECTURE -9`).
3. **FATIGUING (46/100):** **`Tue 4:00 PM – 5:00 PM`** — All 5 are technically free, but every member just finished a 2-hour `Lab` (`2–4 PM`) AND has a `5–6 PM` lecture right after (`POST_LAB -18`, `POST_LECTURE -9`, `SANDWICH_TRAP -15`, `LONG_STREAK -12`).
4. **ALMOST FREE #1 (4/5 — Easier):** **`Thu 11:00 AM – 12:00 PM`** — Only **Diya** has a **Lecture** (`LEC`). Remaining 4 peers have clean buffers (`10 AM` and `12 PM` free). Clicking **Make Optional** unlocks Thu 11 AM instantly!
5. **ALMOST FREE #2 (4/5 — Harder):** **`Fri 2:00 PM – 3:00 PM`** — Only **Kabir** has a **Lab** (`LAB`, `2–4 PM`). Correctly ranked *below* Diya's lecture clash because labs carry higher reschedule friction.

### Weekly Schedule Table (`L` = Lecture, `B` = Lab, `·` = Free)

Hours shown: `8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18` (`8 AM` to `6 PM`).

| Member (Color) | Mon | Tue | Wed | Thu | Fri | Sat |
|---|---|---|---|---|---|---|
| **Aarav** (`#2B5B84`) | `· L L · · · B B · · ·` | `· L L · · · B B · L ·` | `· · · · · · L L · · ·` | `· L · · · · B B · · ·` | `· L L · · · · · L · ·` | `· · · L L · · · · · ·` |
| **Diya** (`#2B9348`) | `· L L · · · L · · · ·` | `· · L L · · B B · L ·` | `· · · · · · B B · · ·` | `· · · L · · · · L · ·` | `· L · · · · · · L L ·` | `· · L L · · · · · · ·` |
| **Kabir** (`#C2410C`) | `· · L · · · B B · · ·` | `· L L · · · B B · L ·` | `· · · · · · L · · L ·` | `· L · · · · L · · · ·` | `· L L · · · B B · · ·` | `· · · · L L · · · · ·` |
| **Meera** (`#6D28D9`) | `· L L · · · L L · · ·` | `· · · L · · B B · L ·` | `· · · · · · B B · · ·` | `· · · · · · L L · · ·` | `· · L · · · · · · L ·` | `· · L · · · · · · · ·` |
| **Rohan** (`#0F766E`) | `· · L · · · L · · · ·` | `· · L L · · B B · L ·` | `· · · · · · L L · · ·` | `· L · · · · B B · · ·` | `· L · · · · · · L · ·` | `· · · L · · · · · · ·` |

*(Quick visual check: every column index `2` (`10 AM`) and `1` (`9 AM`) and `3` (`11 AM`) on **Wed** is `·` for all 5 members; index `8` (`4 PM`) on **Tue** is `·` sandwiched between `B B` at `14–15` and `L` at `17`; index `3` (`11 AM`) on **Thu** has only **Diya = `L`**; index `6` (`2 PM`) on **Fri** has only **Kabir = `B`**.)*

---

## 3. Verification Plan

### Automated Checks (No Dev Server Started)
1. **Type Check:** `npx tsc --noEmit` — exits `0` with zero strict-mode errors.
2. **Production Build:** `npm run build` — compiles cleanly and emits `dist/`.
3. **Unit Tests (run when requested):** `npx vitest run` — verifies all 11 test cases listed in [SCHEDULING_ENGINE.md](./SCHEDULING_ENGINE.md).

### Manual Demo Verification Checklist
1. Open **Landing Page**: click cells in the live 4-member mini-heatmap preview and confirm stamina score updates immediately; click **Load Demo Squad**.
2. Verify **Ranked Slots** tab: **Wed 10–11 AM** appears at top (`100/100 OPTIMAL`), **Tue 4–5 PM** sits near bottom (`46/100 FATIGUING`) with exact penalty chips.
3. Switch **Edit Grid** for any member: drag-paint a `Lab` block, test **Copy Day**, click **Undo / Redo**, and confirm Heatmap updates live.
4. Open **Almost Free** tab: verify **Thu 11–12 PM (Diya — Lecture)** ranks ahead of **Fri 2–3 PM (Kabir — Lab)**. Click **Make Optional** on Diya and confirm Thu 11 AM moves into **Ranked Slots**.
5. Open **AI Import** modal: test **Paste Text** without an API key (offline parser) -> confirm review table displays parsed slots before **Merge / Replace**. Optionally upload a timetable screenshot with a Gemini key to test `gemini-3.8-flash`.
6. Open **Share & Export** modal: copy the `#s=...` URL into a fresh tab to confirm full state hydration straight into Workspace, and verify `.ics` download + plain-text team invite copy (zero emojis).

---

## 4. Open Notes for Future v2 (Beyond Hackathon)
- Optional backend proxy to keep a shared team Gemini API key server-side.
- 30-minute grid toggle & multi-week date overrides for exam weeks.
- Google Calendar / Outlook live read-only `.ics` URL subscription.
