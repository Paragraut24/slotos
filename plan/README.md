# SlotOS — Project Plan & Specification Hub

**SlotOS v1.0** is a zero-backend, Retro Daylight OS pixel-art **Team Meeting & Lab Free-Slot Finder** built for **PS-09** at **AWS VibeCode • PRMITR**.

It lets **2–6 team members** mark busy **Lecture** and **Lab** hours on a **Mon–Sat (8:00 AM – 7:00 PM)** weekly grid, highlights **conflict-free common slots**, ranks the best meeting times using an **explainable Fatigue & Stamina Score**, flags scheduling clashes, surfaces **"Almost Free" 1-clash near-misses**, and imports timetables from photos or natural-language text via **Gemini AI (`@google/genai` Interactions API)** with a deterministic offline text-parser fallback.

---

## Documentation Map

All planning specs live inside `plan/` and cross-link by domain:

| Document | Purpose | Key Contents |
|---|---|---|
| [PRD.md](./PRD.md) | Product Requirements | Problem statement, personas, `FR-01`–`FR-11`, user journey, NFRs, scope |
| [TRD.md](./TRD.md) | Technical Requirements | Architecture, verified stack, TypeScript types, file tree, state & security, Pre-Build Thinking Gate |
| [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) | Visual & UX System | Retro Daylight OS tokens, color-blind-safe palette, typography, `pixel-retroui`, `pixelarticons`, layouts |
| [SCHEDULING_ENGINE.md](./SCHEDULING_ENGINE.md) | Algorithm Spec | Fatigue Stamina formula, worked examples, Almost-Free negotiator, clash inspector, unit tests |
| [AI_AND_SHARING.md](./AI_AND_SHARING.md) | AI & Zero-DB Flows | `@google/genai` `gemini-3.8-flash` Interactions API, offline parser, `lz-string` URL share, `.ics` export |
| [IMPLEMENTATION_ROADMAP.md](./IMPLEMENTATION_ROADMAP.md) | Build & Verification | Phased build order, line budgets, crafted 5-member Demo Squad matrix, verification checklist |

### How the Documents Connect

```mermaid
flowchart LR
    README["README.md\nVision & Index"] --> PRD["PRD.md\nRequirements & UX"]
    PRD --> DESIGN["DESIGN_SYSTEM.md\nRetro Daylight OS"]
    PRD --> TRD["TRD.md\nArchitecture & Types"]
    TRD --> ENGINE["SCHEDULING_ENGINE.md\nFatigue & Clash Math"]
    TRD --> AI["AI_AND_SHARING.md\nGemini, Parser & Share"]
    ENGINE --> ROADMAP["IMPLEMENTATION_ROADMAP.md\nPhases, Demo & Tests"]
    AI --> ROADMAP
    DESIGN --> ROADMAP
```

---

## Problem Statement (PS-09) & Differentiation

**Core Brief:** Build a scheduling tool where 2–6 team members mark busy lecture/lab slots on a weekly grid. Automatically highlight conflict-free common slots, rank the best meeting times (avoiding back-to-back fatigue), and flag scheduling clashes.

**Sprint Note:** 2-Hour Build • No login/database needed • Focus on working logic, clean UI/UX, and 1 creative feature.

**Why SlotOS Stands Out:**
1. **Explainable Fatigue & Stamina Engine:** Distinguishes heavy **Lab** blocks from **Lecture** blocks, penalizes sandwich traps and 4+ hour streaks, protects lunch hours, and shows the exact point breakdown behind every score.
2. **"Almost Free" 1-Clash Negotiator:** Instead of dead-ending when everyone is busy, surfaces `N-1 / N` near-miss windows, names the single blocking member and class type, and offers a 1-click **What-If Optional Toggle**.
3. **Zero-Friction Timetable Import:** Supports photo/screenshot extraction via `gemini-3.8-flash` (`@google/genai` Interactions API) alongside a fast offline regex/NLP text parser when no API key is provided.
4. **Memorable Retro Daylight OS Aesthetic:** High-contrast, projector-legible Win95 / Game Boy Pocket OS design with hard pixel borders, `pixelarticons` SVG icons, and an interactive landing-page preview.

---

## Non-Negotiable Project Constraints

- **No Login / No Database:** All state lives in memory, auto-saves to `localStorage`, and shares via `lz-string` URL hashes (`#s=...`).
- **Zero Emojis in App or Code:** Every UI indicator, badge, sample invite, demo record, and code file uses crisp `pixelarticons/react` SVGs or plain text labels.
- **Current Gemini SDK Only:** Use `@google/genai` with `client.interactions.create` (`model: 'gemini-3.8-flash'`) and the May 2026 `response_format` JSON schema contract.
- **Modular Codebase:** Keep every source file focused and well under **300 lines**.
- **Color-Blind Safe:** Status is always communicated by color **plus** icon, numeric count (`4/5`), or border style (solid vs dashed).
- **Safe API Keys:** User-supplied Gemini API keys live strictly in `sessionStorage`, never in `localStorage`, never in share URLs, and never bundled.

---

## 2-Minute Judge Demo Script

1. **Landing Page (15s):** Show the Retro Daylight OS hero and click cells inside the live 4-member mini-heatmap to prove instant stamina recalculation. Click **Load Demo Squad**.
2. **Fatigue Ranking (25s):** Compare the top-ranked **Wed 10–11 AM (100/100 OPTIMAL)** clean-buffer window against **Tue 4–5 PM (46/100 FATIGUING)** sandwiched right after back-to-back labs. Expand the point breakdown reasons.
3. **Almost-Free Negotiator + What-If (25s):** Open the **Almost Free** tab, point to **Thu 11–12 PM (4/5 — Only Diya busy, Lecture)** ranked above **Fri 2–3 PM (4/5 — Kabir in Lab)**. Click **Make Optional** on Diya to watch Thu 11 AM instantly unlock as conflict-free.
4. **Duration & Edit Grid (20s):** Switch duration `1H -> 2H`, open **Edit Grid** for Aarav, drag-paint a Lab block, and hit **Undo** to prove reactive re-ranking and state safety.
5. **AI Timetable Import (20s):** Open **AI Import**, paste a sample timetable line (`Mon/Wed 9-11 OS Lec, Tue 2-4 DBMS Lab`) with no key to show the instant offline parser, and point out the **Timetable Photo** tab powered by `gemini-3.8-flash`.
6. **Zero-DB Share & Export (15s):** Open **Share & Export**, copy the `#s=...` link (explaining state lives in the compressed URL hash with zero backend), and highlight **Download `.ics`** and **Copy Team Invite**.
