# SlotOS

**SlotOS** is a zero-backend, Retro Daylight OS pixel-art **Team Meeting & Lab Free-Slot Finder** built for **PS-09** at **AWS VibeCode • PRMITR**.

## Overview

Teams of **2–6 students** mark busy **Lecture** and **Lab** hours on a **Mon–Sat (8:00 AM – 7:00 PM)** weekly grid. SlotOS highlights conflict-free common windows, ranks them with an explainable **Fatigue & Stamina Score (0–100)**, surfaces **Almost Free** 1-clash near-misses, and exports or shares schedules with zero login or database.

## Key Features

- **Retro Daylight OS Landing Page:** Warm-paper Win95 / Game Boy Pocket OS hero with a live clickable 4-member mini-heatmap preview.
- **Weekly Lecture & Lab Grid:** Mon–Sat, 11 hourly slots (8 AM – 7 PM) with drag-to-paint mouse/touch support, `Copy Day`, and 30-step Undo/Redo.
- **Explainable Fatigue Engine:** Distinguishes high-fatigue **Lab** blocks from **Lecture** blocks, flags sandwich traps, long streaks, and lunch overlaps, and displays exact point breakdowns.
- **Availability Heatmap & Almost-Free Negotiator:** Color-blind-safe cells paired with icons and counts, surfacing `N-1 / N` near-misses with a 1-click **Make Optional (What-If)** toggle.
- **Zero-Backend Share & Export:** `lz-string` compressed `#s=...` URL links, RFC-5545 `.ics` calendar downloads, and clean plain-text team invites.
- **AI Timetable Importer + Offline Fallback:** Photo/screenshot and text extraction via `@google/genai` (`gemini-3.8-flash` Interactions API) with a user-supplied key stored strictly in `sessionStorage`, plus a deterministic offline text parser.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4 (`@tailwindcss/vite`)
- **UI & Icons:** `pixel-retroui`, `pixelarticons`, `motion`
- **Fonts:** `Silkscreen`, `Space Mono`
- **Sharing & AI:** `lz-string`, `@google/genai`
- **Testing:** `vitest`

## Planning & Specification Docs

Detailed documentation lives in [`plan/`](./plan/README.md):

- [README.md](./plan/README.md) — Vision hub, doc map, constraints, and 2-minute demo script
- [PRD.md](./plan/PRD.md) — Product requirements (`FR-01`–`FR-11`), personas, user journey, and NFRs
- [TRD.md](./plan/TRD.md) — System architecture, TypeScript contracts, repository layout, state, and security
- [DESIGN_SYSTEM.md](./plan/DESIGN_SYSTEM.md) — Retro Daylight OS color tokens, typography, and layout blueprints
- [SCHEDULING_ENGINE.md](./plan/SCHEDULING_ENGINE.md) — Fatigue scoring formula, worked examples, and test cases
- [AI_AND_SHARING.md](./plan/AI_AND_SHARING.md) — Gemini Interactions API spec, offline parser, URL codec, and `.ics` export
- [IMPLEMENTATION_ROADMAP.md](./plan/IMPLEMENTATION_ROADMAP.md) — Phased build order, 5-member Demo Squad matrix, and verification plan

## Status

Planning and architecture specifications are complete. Implementation begins next on a dedicated feature branch.
