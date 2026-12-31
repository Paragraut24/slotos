# SlotOS User & Operator Guide

**SlotOS** is a zero-backend, login-free **Team Meeting & Lab Free-Slot Finder** built for **PS-09 at AWS VibeCode (PRMITR)**. It helps teams of **2 to 6 people** compare weekly lecture and lab schedules, rank the least-tiring common meeting times on a **0–100 Stamina Score**, resolve 1-person scheduling deadlocks, and share or export the final plan directly from the browser.

---

## 1. What Is This Project?

In plain English, SlotOS is a browser-based weekly schedule matcher designed around how college students and project teams actually work. Instead of treating every free hour equally, it understands that a 1-hour meeting right after a 2-hour practical lab—or squeezed between back-to-back lectures with no lunch break—leaves everyone exhausted.

### Core Capabilities

- **Weekly Lecture & Lab Grid:** Each teammate gets a Monday–Saturday, 8:00 AM–7:00 PM (11 hourly slots/day) calendar where busy hours are marked as **Lecture**, **Lab**, or **Free**.
- **Explainable Fatigue & Stamina Ranking (0–100):** Automatically evaluates 1-hour, 2-hour, or 3-hour meeting windows and scores each conflict-free slot with transparent point deductions and bonuses.
- **Availability Heatmap (`Find a Time`):** Overlays all required teammates onto a single grid showing how many people are free in every hour, using color, icons, and `free/required` counts.
- **Almost-Free Negotiator & What-If Simulator:** Surfaces `N-1 / N` near-miss windows blocked by only one teammate, ranks movable **Lecture** clashes ahead of **Lab** clashes, and lets you test making that person **Optional** in one click.
- **Timetable Importer (Offline + Optional Gemini AI):** Parses pasted timetable text locally with zero API key, or extracts classes from timetable screenshots/text via the `@google/genai` Interactions API (`gemini-3.8-flash`).
- **Zero-Database Sharing & Export:** Compresses the entire team schedule into a `#s=...` URL fragment (`lz-string`), generates RFC-5545 `.ics` calendar files, and formats plain-text team invites.
- **Interactive Landing Page & Guided Tour:** Includes a live 4-person preview grid, interactive scheduling walkthroughs, an animated skating mascot, and a 5-step spotlight tour inside the workspace.

### Who It Is Built For

| Role / Stakeholder | Primary Goal | How They Use SlotOS |
|---|---|---|
| **Team Lead / Project Coordinator** | Lock a 1h, 2h, or 3h sprint meeting where the team is actually alert | Switches to `Find a Time`, cycles `Next Best Time`, checks `Near` slots if needed, and shares the `#s=...` link, `.ics` file, or invite message |
| **Student / Team Member** | Enter a weekly class & lab schedule in under a minute | Paints blocks in `Schedule` mode (drag-to-paint + `Copy Mon-Fri`), or uses `Import Timetable` (offline text paste or screenshot with Gemini) |
| **Hackathon Judge / Evaluator** | Verify working scheduling logic, UX clarity, and uniqueness quickly | Experiments with the landing-page `MiniHeatmapDemo`, launches `Try 5-Member Demo Squad`, inspects `100/100` vs `46/100` slots, and tests the 1-click optional toggle |
| **Developer / Operator** | Build, typecheck, test, or host the static web app | Runs `npm run typecheck`, `npm run test`, and `npm run build` via Vite, and deploys the generated `dist/` folder to any static host |

---

## 2. Why It Matters & What Problem It Solves

### Real-World Pain Points

1. **Group-Chat Chaos:** Teams of 2–6 students routinely spend 20–30 minutes trading timetable screenshots in WhatsApp or Discord, squinting at different formats to find one shared gap.
2. **Hidden Fatigue Traps:** Finding a technically "free" hour is not enough. Scheduling a project sync at 4:00 PM right after a 2-hour practical lab and right before a 5:00 PM lecture creates a 4-hour non-stop grind.
3. **All-or-Nothing Deadlocks:** Standard availability polls fail completely when zero hours have 100% attendance, forcing teams to restart negotiations from scratch.
4. **Signup & Server Friction:** Most scheduling tools force every student to create an account, verify an email, or connect a cloud calendar just to plan one weekly sprint meeting.

### Why Traditional or Naive Approaches Fail

- **Chat Polls:** Only test a few manual guesses (`"Tuesday at 2?"`) and miss better windows earlier or later in the week.
- **Generic Overlap Grids (e.g., basic poll matrices):** Count *how many* people are free, not *how tired* they will be, and treat a 2-hour lab identically to a 1-hour lecture.
- **Heavy Calendar Integrations:** Require OAuth logins, organization permissions, and backend databases that are overkill for quick student coordination.

### Why Choose SlotOS

SlotOS runs **100% in the browser** with no accounts and no backend database, yet still delivers:
- **Lab-aware fatigue math** (`-18` for lab adjacency vs `-9` for lecture adjacency).
- **Transparent reasoning** showing every point bonus and penalty plus who is affected.
- **Constructive clash resolution** via `Near` (`Almost Free`) rankings and instant `Optional` simulation.

---

## 3. How It Works (In Simple Terms)

Here is the end-to-end story of what happens when a team uses SlotOS:

1. **Open SlotOS (or a Shared Link):** If you open a normal URL, you land on the interactive introduction page where you can play with a 4-person preview or launch the workspace. If someone sent you a `#s=...` share link, SlotOS unpacks it immediately and opens the workspace with their team loaded.
2. **Build Your Roster (2–6 People):** In the left sidebar (`Team Calendars`), add teammates, rename them, or mark anyone who does not strictly need to attend as optional by unchecking their box.
3. **Enter Weekly Classes (Mon–Sat, 8 AM–7 PM):** For each person, paint busy **Lecture** and **Lab** hours on the weekly grid, copy a repeating day across `Mon-Fri`, or open `Import Timetable` to paste class text or upload a timetable image.
4. **Pick Meeting Length & Scan for Open Windows:** Choose `1h`, `2h`, or `3h` in the top bar. SlotOS instantly scans every valid multi-hour window across the week for your required teammates.
5. **Score & Rank by Team Stamina:** Every window where all required teammates are free starts at `100` points. SlotOS subtracts points for lab/lecture adjacency, sandwich traps, 4+ hour streaks, lunch blocks (12–2 PM), and 8 AM / 6 PM edges, and adds `+8` if everyone gets a clean buffer before and after.
6. **Break Deadlocks with "Near" & "Details":** If no slot works for everyone (or you want more options), open the `Near` tab to see times blocked by just one person—sorted so movable lectures appear before rigid labs—and click `Make <Name> optional` to test unlocking that slot.
7. **Export & Share:** Click `Share` to copy a compressed `#s=...` link containing the entire team's week, copy a ready-to-send invite summary, or download an `.ics` calendar file for the chosen meeting time.

---

## 4. Technical Terms Explained Simply

| Term | Plain-English Meaning | Where Used |
|---|---|---|
| **Slot / HourSlot** | One 1-hour block on the calendar (`8` = 8–9 AM through `18` = 6–7 PM; 11 slots/day, 66 slots/member). | [src/types/schedule.ts](../src/types/schedule.ts), [src/constants/schedule.ts](../src/constants/schedule.ts) |
| **Window (`CandidateWindow`)** | A contiguous 1h, 2h, or 3h block on a single day (for example, `Wed 10 AM - 11 AM`). | [src/engine/scheduler.ts](../src/engine/scheduler.ts) |
| **Stamina Score (0–100)** | A numeric comfort score for a meeting window. Starts at `100`, applies fatigue penalties/bonuses, and clamps to `0..100`. | [src/engine/scheduler.ts](../src/engine/scheduler.ts) |
| **Slot Tier (`OPTIMAL` / `GOOD` / `FATIGUING`)** | Human-readable label for a Stamina Score: `OPTIMAL` (`>= 80`), `GOOD` (`60–79`), `FATIGUING` (`< 60`). | [src/constants/schedule.ts](../src/constants/schedule.ts), [src/engine/scheduler.ts](../src/engine/scheduler.ts) |
| **Post-Lab / Post-Lecture Adjacency** | Having a meeting immediately before or after a **Lab** (`-18` pts) or **Lecture** (`-9` pts). Labs penalize twice as much because practicals are more draining. | [src/engine/scheduler.ts](../src/engine/scheduler.ts) |
| **Sandwich Trap** | A meeting window with a busy class immediately before **and** immediately after it for the same person (`-15` pts). | [src/engine/scheduler.ts](../src/engine/scheduler.ts) |
| **Long Streak / Heavy Day** | A continuous run of busy hours (including the proposed meeting) reaching `>= 4` hours, or a day that already has `>= 5` busy hours (`-12` pts). | [src/engine/scheduler.ts](../src/engine/scheduler.ts) |
| **Lunch Overlap** | A meeting that covers both `12 PM` and `1 PM`, or blocks the only free hour a teammate had left between `12 PM` and `2 PM` (`-12` pts). | [src/engine/scheduler.ts](../src/engine/scheduler.ts) |
| **Edge Hour** | A meeting starting at `8 AM` or ending at `7 PM` (includes the `6 PM` slot) (`-6` pts). | [src/engine/scheduler.ts](../src/engine/scheduler.ts) |
| **Clean Buffer** | Every required teammate has free hours immediately before and after the meeting (`+8` pts bonus). | [src/engine/scheduler.ts](../src/engine/scheduler.ts) |
| **Almost Free (`Near`)** | A window where `N - 1` of `N` required members are free and exactly one person blocks it. | [src/engine/scheduler.ts](../src/engine/scheduler.ts), [src/components/app/AlmostFreeTab.tsx](../src/components/app/AlmostFreeTab.tsx) |
| **Friction Score** | A sorting score for `Near` slots (`lecture: 10` or `lab: 40` + `clashHours * 10` + `(100 - peerScore) * 0.25`). Lower means easier to reschedule. | [src/engine/scheduler.ts](../src/engine/scheduler.ts) |
| **What-If Optional Toggle** | Temporarily unchecking a teammate (`optionalMemberIds`) to see what meeting windows open up without them. | [src/hooks/useScheduleStore.ts](../src/hooks/useScheduleStore.ts), [src/components/app/TeamRoster.tsx](../src/components/app/TeamRoster.tsx) |
| **`lz-string` Hash (`#s=...`)** | A URL-safe text compression algorithm that packs the team snapshot into the browser URL fragment after `#s=`, never hitting a server. | [src/engine/shareCodec.ts](../src/engine/shareCodec.ts) |
| **RFC-5545 `.ics`** | The universal calendar file format (`BEGIN:VCALENDAR` / `BEGIN:VEVENT`) accepted by Google Calendar, Outlook, and Apple Calendar. | [src/engine/icsExport.ts](../src/engine/icsExport.ts) |
| **Gemini Interactions API** | Google's `@google/genai` SDK call (`ai.interactions.create` with `gemini-3.8-flash` and JSON schema `response_format`) used for optional timetable photo/text extraction. | [src/engine/geminiImporter.ts](../src/engine/geminiImporter.ts) |
| **`localStorage` vs `sessionStorage`** | Browser storage APIs: `localStorage` remembers your schedule across browser restarts; `sessionStorage` holds your optional Gemini API key only until the tab closes. | [src/hooks/useScheduleStore.ts](../src/hooks/useScheduleStore.ts), [src/components/modals/AiImportModal.tsx](../src/components/modals/AiImportModal.tsx) |

---

## 5. System Architecture & Workflow Diagrams

### High-Level System Architecture

SlotOS has no backend server or database. Everything runs inside the user's browser, with only optional calls out to Google's Gemini API when the user provides an API key inside the Timetable Importer.

```mermaid
flowchart LR
    subgraph BrowserStorage["Browser Entry & Storage"]
        URL["URL Fragment (#s=...)"]
        LS["localStorage (slotos:state:v1 & onboarding_seen)"]
        SS["sessionStorage (slotos:gemini_key)"]
    end

    subgraph ReactApp["React 19 UI Layer"]
        APP["App.tsx (Screen Router & Layout)"]
        LP["LandingPage + MiniHeatmapDemo + SkatingMascot"]
        STORE["useScheduleStore (State + 30-Step Undo/Redo)"]
        WS["Workspace (Header, TeamRoster, ScheduleGrid, InsightsPanel)"]
        MODALS["Modals (AiImportModal, ShareExportModal, OnboardingModal)"]
    end

    subgraph PureEngine["Pure TypeScript Engine (src/engine/)"]
        SCHED["scheduler.ts (Heatmap, Fatigue, Almost-Free)"]
        OFF["offlineParser.ts (Local Regex/NLP Parser)"]
        GEM["geminiImporter.ts (Gemini 3.8 Flash Extractor)"]
        CODEC["shareCodec.ts (lz-string Encode/Decode)"]
        ICS["icsExport.ts (.ics Generator + Invite Text)"]
    end

    EXT["Google Gemini API (External, Optional)"]

    URL -->|"Decode on Load"| CODEC
    CODEC -->|"Valid Snapshot"| STORE
    LS <-->|"Read / Auto-Save"| STORE
    APP --> LP
    APP --> WS
    APP --> MODALS
    LP -->|"Launch / Demo / Find Time"| APP
    STORE -->|"useMemo"| SCHED
    SCHED -->|"Heatmap, Ranked, Near, Detail"| WS
    MODALS --> OFF
    MODALS --> GEM
    SS -->|"Session Key"| GEM
    GEM <-->|"ai.interactions.create"| EXT
    OFF -->|"Apply Slots"| STORE
    GEM -->|"Apply Slots"| STORE
    MODALS --> CODEC
    MODALS --> ICS
```

### Main User & Scheduling Workflow

```mermaid
flowchart TD
    START["Open SlotOS in Browser"] --> HASH{"Valid #s= hash in URL?"}
    HASH -- Yes --> WORKSPACE["Enter Workspace with Shared Team"]
    HASH -- No --> LANDING["Show Landing Page (When's good?)"]
    LANDING -->|"Edit 4-person preview"| LANDING
    LANDING -->|"Try 5-Member Demo Squad"| DEMO["Load Demo Squad & Enter Workspace"]
    LANDING -->|"Open / Resume App"| WORKSPACE
    DEMO --> ONBOARD{"First visit (no onboarding flag)?"}
    WORKSPACE --> ONBOARD
    ONBOARD -- Yes --> TOUR["Show 5-Step Spotlight Guide"]
    ONBOARD -- No --> EDIT["Edit Schedules (Paint, Copy Mon-Fri, or Import)"]
    TOUR --> EDIT
    EDIT --> MODE["Set Duration (1h/2h/3h) & Switch to Find a Time"]
    MODE --> CHECK{"Any 100% Free Window?"}
    CHECK -- Yes --> RANK["Pick Top Ranked Slot in Best Tab"]
    CHECK -- No --> NEAR["Inspect Near Tab (1-Clash Windows)"]
    NEAR --> OPT["Click Make Member Optional (What-If)"]
    OPT --> RANK
    RANK --> EXPORT["Copy #s= Link, Copy Invite Text, or Download .ics"]
```

### Key Interaction Sequence (Timetable Import & Live Re-Ranking)

```mermaid
sequenceDiagram
    actor User
    participant Modal as "AiImportModal"
    participant Store as "useScheduleStore"
    participant Engine as "scheduler.ts"
    participant Gemini as "Google Gemini API"
    participant Local as "offlineParser.ts"

    User->>Modal: Open Import Timetable for active member
    alt Photo Mode or Text with Session Key
        User->>Modal: Provide image/text + API key
        Modal->>Gemini: interactions.create (gemini-3.8-flash + JSON schema)
        alt Gemini returns valid slots
            Gemini-->>Modal: JSON slots array
        else Gemini fails or returns empty text slots
            Modal->>Local: parseTimetableTextOffline(text)
            Local-->>Modal: Parsed slots + fallback warning
        end
    else Text Mode without API Key
        User->>Modal: Paste schedule text
        Modal->>Local: parseTimetableTextOffline(text)
        Local-->>Modal: Parsed slots + warnings
    end

    Modal-->>User: Show editable review list
    User->>Modal: Click Merge or Replace
    Modal->>Store: applyImportedSlots(memberId, slots, mode)
    Store->>Store: Push undo snapshot + save to localStorage
    Store->>Engine: Recompute computeHeatmap, evaluateWindows, inspectWindow
    Engine-->>User: Updated grid, Best/Near lists, and Next Best Time
```

---

## 6. Repository & Configuration Map

### Folder & File Layout

```text
PRMIT/
├── index.html                           # HTML entry, title, favicon links, Google Fonts (Inter, Space Grotesk, JetBrains Mono)
├── package.json                         # Dependencies and npm scripts (dev, build, preview, typecheck, test)
├── tsconfig.json                        # Strict TypeScript compiler options (ES2022, noEmit, noUnusedLocals)
├── vite.config.ts                       # Vite 6 config with React plugin and Tailwind CSS v4 plugin
├── README.md                            # Original project overview (contains some pre-redesign references; see Section 11)
├── MISTAKES.md                          # Logged implementation/artwork lessons learned
├── CODEX_LANDING_BRIEF.txt              # Handoff brief used for the skating mascot landing redesign
├── public/
│   ├── slotos-favicon.svg               # Pixel-crisp Monochrome + Mint favicon
│   └── apple-touch-icon.png             # iOS home screen icon
├── docs/
│   └── USER_GUIDE.md                    # This guide
├── plan/                                # Early planning specs and post-build/redesign summaries
│   ├── README.md                        # Planning hub & 2-minute demo script
│   ├── PRD.md                           # Product requirements (FR-01 to FR-11)
│   ├── TRD.md                           # Technical architecture & data contracts
│   ├── DESIGN_SYSTEM.md                 # Initial Retro Daylight OS design spec (superseded by Neo-Brutalist theme)
│   ├── SCHEDULING_ENGINE.md             # Fatigue scoring math & worked examples
│   ├── AI_AND_SHARING.md                # Gemini Interactions API, offline parser, lz-string, and .ics specs
│   ├── IMPLEMENTATION_ROADMAP.md        # Build phases and 5-member Demo Squad matrix
│   ├── BUILD_SUMMARY.md                 # Post-build notes & UI redesign log
│   ├── LANDING_REDESIGN_SUMMARY.md      # Illustrated skating mascot landing summary
│   └── LANDING_STORY_SUMMARY.md         # Interactive landing walkthrough summary
└── src/
    ├── main.tsx                         # React 19 root mount + legacy service worker unregistration
    ├── App.tsx                          # Top-level Landing <-> Workspace router, responsive panes, modals
    ├── index.css                        # Tailwind v4 import, CSS theme tokens, .workspace & .nb-* Neo-Brutalist styles
    ├── types/
    │   └── schedule.ts                  # Shared TypeScript interfaces & union types
    ├── constants/
    │   └── schedule.ts                  # DAYS, HOURS, FATIGUE_WEIGHTS, TIER_THRESHOLDS, storage keys, helpers
    ├── data/
    │   └── demoSquad.ts                 # 5-member PRMITR engineering Demo Squad (Aarav, Diya, Kabir, Meera, Rohan)
    ├── hooks/
    │   └── useScheduleStore.ts          # Central state hook: hydration, 30-step undo/redo, paint batching, memos
    ├── engine/
    │   ├── scheduler.ts                 # computeHeatmap, evaluateWindows, inspectWindow
    │   ├── offlineParser.ts             # Deterministic text timetable parser (zero API key)
    │   ├── geminiImporter.ts            # @google/genai Interactions API extractor + sanitizer
    │   ├── shareCodec.ts                # lz-string #s= encoder/decoder + localStorage snapshot validator
    │   ├── icsExport.ts                 # RFC-5545 .ics calendar file builder + plain-text invite formatter
    │   └── __tests__/
    │       └── scheduler.test.ts        # Vitest suite (10 tests for engine, parser, codec, and .ics export)
    └── components/
        ├── ui/
        │   ├── Icons.tsx                # Inline SVG logo and 2px stroke UI icons (zero emojis)
        │   ├── Modal.tsx                # Accessible Neo-Brutalist modal shell with Escape handling
        │   └── StaminaBar.tsx           # 0-100 progress bar colored by score tier
        ├── landing/
        │   ├── LandingPage.tsx          # Hero, header, 3-step guide, interactive preview, finale, footer
        │   ├── LandingPage.css          # Landing hero, skating track keyframes, responsive & reduced-motion CSS
        │   ├── LandingStory.tsx         # Group chat, StaminaExample, AlmostFreeExample, ImportExample, FAQ
        │   ├── LandingStory.css         # Alternating story-row layout and animations
        │   ├── MiniHeatmapDemo.tsx      # 4-member x 4-day x 4-hour live clickable preview
        │   └── SkatingMascot.tsx        # Cursor-following & scroll-driven SVG skating mascot
        ├── app/
        │   ├── AppHeader.tsx            # Top bar: duration (1h/2h/3h), Schedule/Find a Time, Undo/Redo, Next Best Time, Demo, Guide, Share
        │   ├── TeamRoster.tsx           # Left sidebar: 2-6 members, required checkboxes, rename, Copy Mon-Fri, Clear
        │   ├── ScheduleGrid.tsx         # Center grid: drag-paint Schedule view (with Best Slot overlay) & Find a Time heatmap
        │   ├── InsightsPanel.tsx        # Right drawer shell: Best / Near / Details tabs, Next Best button, .ICS & Share actions
        │   ├── RankedSlotsTab.tsx       # Ranked conflict-free windows with StaminaBar, reason chips, and Export button
        │   ├── AlmostFreeTab.tsx        # 1-clash near-miss cards with 1-click Make Optional action
        │   └── ClashInspectorTab.tsx    # Per-member busy/adjacent/streak breakdown for selected window
        └── modals/
            ├── AiImportModal.tsx        # Text/Photo timetable importer, session key field, review table, Merge/Replace
            ├── ShareExportModal.tsx     # Compressed #s= link copy, meeting title, invite text, .ics download
            └── OnboardingModal.tsx      # 5-step interactive spotlight walkthrough tour
```

### Configuration, Environment Variables & Storage Locations

There are **no `.env` files, `.env.example`, or `docker-compose.yml` files** in this repository because SlotOS runs entirely in the client browser without a backend server.

All runtime configuration and state live in TypeScript constants and browser storage:

| Setting / Storage Key | Value / Location | Purpose |
|---|---|---|
| `STORAGE_KEY` | `slotos:state:v1` (`localStorage`) | Auto-saves the current `AppSnapshot` (`members`, `duration`, `optionalMemberIds`) across reloads. |
| `ONBOARDING_SEEN_KEY` | `slotos:onboarding_seen` (`localStorage`) | Set to `'1'` when the user closes or completes the 5-step onboarding tour. |
| `SESSION_GEMINI_KEY` | `slotos:gemini_key` (`sessionStorage`) | Temporarily holds the user's Gemini API key for the active browser tab session only. |
| `DAYS` | `['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']` | Fixed 6-day academic week ([src/constants/schedule.ts](../src/constants/schedule.ts)). |
| `HOURS` | `[8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18]` | 11 hourly slots covering 8:00 AM to 7:00 PM. |
| `MIN_MEMBERS` / `MAX_MEMBERS` | `2` / `6` | Allowed team size bounds. |
| `MAX_HISTORY` | `30` | Maximum Undo/Redo snapshots kept in memory. |
| `MAX_NAME_LENGTH` | `24` | Character cap for sanitized member names (and extracted labels). |
| `MAX_SHARE_HASH_LENGTH` | `8192` | Maximum accepted length of `#s=...` URL hash strings. |
| `dist/` | Generated by `npm run build` | Static production bundle (HTML/JS/CSS) output by Vite (gitignored). |

---

## 7. Internal System Processes (Deep Dive)

### 7.1 State Hydration, Undo/Redo & Drag-Paint Batching ([src/hooks/useScheduleStore.ts](../src/hooks/useScheduleStore.ts))

When the app mounts, `getInitialHydration()` runs a 3-tier fallback chain:
1. **Share URL Check:** Calls `decodeStateFromHash(window.location.hash)`. If valid, `initialOpenedFromShare` is `true`, and `App.tsx` skips the landing page to open the workspace immediately.
2. **Local Storage Check:** Reads `localStorage['slotos:state:v1']` and validates it with `validateStoredSnapshot()`. If valid, it restores the team in memory while still showing the landing page (`Resume App` CTA).
3. **Starter Default:** Creates 2 empty members (`Member 1`, `Member 2`) with `duration: 1`.

**Drag-Paint Undo Batching:** Painting 6 cells in one mouse/touch drag should undo in *one* step, not six. `ScheduleGrid.tsx` calls `beginPaintStroke()` on `pointerdown` (capturing `paintStartSnapshotRef`), calls `paintCell()` on `pointerenter` without polluting history, and calls `endPaintStroke()` on global `window` `pointerup`/`pointercancel`. `endPaintStroke()` compares `JSON.stringify(startSnap.members)` against `current.members` and pushes at most one entry onto `past` (capped at `MAX_HISTORY = 30`).

**Reactive Memoization:** Derived computations (`heatmap`, `rankedSlots`, `almostFreeSlots`, `clashDetail`) are wrapped in `useMemo` so they only recompute when `snapshot.members`, `snapshot.duration`, `snapshot.optionalMemberIds`, or `selectedWindow` changes.

### 7.2 Scheduling & Fatigue Engine ([src/engine/scheduler.ts](../src/engine/scheduler.ts))

The engine operates purely on `(members, duration, optionalMemberIds)` and is decoupled from React.

1. **Filtering Required Members:** Builds `required = members.filter(m => !optSet.has(m.id))`. If `required.length === 0` (prevented by the UI, which always keeps at least 1 required member), `evaluateWindows` returns empty arrays safely.
2. **Heatmap Generation (`computeHeatmap`):** Loops over all `6 * 11 = 66` `(day, hour)` cells, counting how many required members are `'free'`. Marks `allFree` when `freeCount === requiredCount`, and `almostFree` when `requiredCount >= 2 && freeCount === requiredCount - 1`, recording `singleBlockerName` and `singleBlockerType`.
3. **Sliding-Window Evaluation (`evaluateWindows`):** For each day (`Mon`–`Sat`) and valid `startHour` where `startHour + duration <= 19`:
   - Inspects every required member across `[startHour, startHour + duration)`. If any hour is `'lab'`, that member's clash type is `'lab'`; otherwise `'lecture'`.
   - **0 blockers (`rankedSlots`):** Scores the window across all required members using `scoreGroupForWindow()`.
   - **1 blocker (`almostFreeSlots`, when `required.length >= 2`):** Scores the remaining `N - 1` free members using `scoreGroupForWindow()`, then computes:
     `frictionScore = (blocker.type === 'lecture' ? 10 : 40) + blocker.hours.length * 10 + (100 - score) * 0.25`
     Rounded to 1 decimal place. This guarantees a 1-hour Lecture clash (`10 + 10 + ...`) always ranks lower friction (higher priority) than a Lab clash (`40 + ...`).
   - **2+ blockers:** Excluded from both lists, though still visible in the Heatmap and Clash Inspector.
4. **Fatigue Scoring (`scoreGroupForWindow`):**
   Starts at `100` (`FATIGUE_WEIGHTS.BASE_SCORE`) and applies each rule **once** if triggered by any member in the evaluated group (collecting `affectedMembers[]` for UI badges):
   - `POST_LAB` (`-18`): Any member has `'lab'` at `startHour - 1` or `endHour`.
   - `POST_LECTURE` (`-9`): Any member has `'lecture'` at `startHour - 1` or `endHour`.
   - `SANDWICH_TRAP` (`-15`): Any member is busy *both* immediately before and immediately after the window.
   - `LONG_STREAK` (`-12`): Any member reaches `projectedStreak >= 4` (left busy run + meeting `duration` + right busy run) OR already has `dailyBusyHours >= 5`.
   - `LUNCH_OVERLAP` (`-12`): Window covers both `12` and `13`, OR covers one lunch hour (`12` or `13`) while at least one member is already busy during the other lunch hour.
   - `EDGE_HOUR` (`-6`): `startHour === 8` (Early 8 AM edge) or `endHour === 19` (Late 6 PM edge).
   - `CLEAN_BUFFER` (`+8`): *Every* member in the group is free immediately before and after (`cleanBufferCount === group.length`).
   - Final score is clamped to `[0, 100]` and assigned tier `OPTIMAL` (`>= 80`), `GOOD` (`60–79`), or `FATIGUING` (`< 60`).
5. **Tie-Breaking Order (`rankedSlots`):**
   1. Higher `staminaScore`
   2. Higher `cleanBuffers` count
   3. Earlier day index (`Mon` -> `Sat`)
   4. Proximity to midday peaks (`min(|startHour - 11|, |startHour - 15|)`)
6. **Clash Inspector (`inspectWindow`):** Evaluates *all* members (required and optional) for a selected `(day, startHour, duration)` window, returning per-member `status`, `clashHours`, `prevSlot`, `nextSlot`, `dailyBusyHours`, and `projectedStreak`. Computes `staminaScore` only if zero required members clash; otherwise returns `null`.

### 7.3 Offline Timetable Parser ([src/engine/offlineParser.ts](../src/engine/offlineParser.ts))

Splits pasted text on newlines, semicolons (`;`), or commas followed by a day name (`Mon`, `Tue`, etc.). For each segment:
- Extracts day ranges (`Mon-Fri`, `Tue-Thu`) and individual day tokens (`Mon/Wed`). Silently skips `Sun`/`Sunday` with a warning message.
- Matches time ranges (`9-11`, `10am-12pm`, `14:00-16:00`, `11:00am-12:30pm`). Bare hours `1..7` without `am`/`pm` use an **academic afternoon heuristic** (`+12` -> `13..19`). Cross-noon shorthand like `11-2` adjusts the end hour to `14`. Non-zero end minutes round up (`12:30` -> `13`).
- Clips start to `[8, 18]` and end to `[9, 19]`.
- Marks `'lab'` if `/\b(lab|labs|practical|prac|workshop|studio|project)\b/i` matches; otherwise `'lecture'`.
- Strips days, times, punctuation, and generic words (`lecture`, `lec`, `class`, `tutorial`, `tut`) to preserve up to 24 characters as an optional subject `label`, and deduplicates identical `(day, startHour, endHour, type)` entries.

### 7.4 Gemini AI Timetable Importer ([src/engine/geminiImporter.ts](../src/engine/geminiImporter.ts))

Uses `@google/genai`'s `GoogleGenAI` client and calls `ai.interactions.create`:
- **Model:** `'gemini-3.8-flash'`
- **Input:** Prompt instructions (`EXTRACTION_PROMPT`) + optional user text + optional base64 image (`image/png`, `image/jpeg`, `image/webp`).
- **Structured Output:** Passes `response_format: { type: 'text', mime_type: 'application/json', schema: TIMETABLE_SCHEMA }` and parses `interaction.output_text`.
- **Sanitization:** `sanitizeParsedSlots()` validates days against `DAYS`, floors `startHour` (`8..18`), ceils `endHour` (`9..19`), drops invalid ranges (`endHour <= startHour`), normalizes `type` to `'lecture' | 'lab'`, caps `label` at 24 chars, and deduplicates entries.
- **Automatic Text Fallback:** Inside `AiImportModal.tsx`, if text mode runs with an API key and Gemini throws an error or returns 0 slots, the modal falls back to `parseTimetableTextOffline()` automatically and surfaces a warning banner.

### 7.5 Zero-DB Share Codec & Calendar Export ([src/engine/shareCodec.ts](../src/engine/shareCodec.ts), [src/engine/icsExport.ts](../src/engine/icsExport.ts))

- **URL Compression (`encodeStateToHash` / `decodeStateFromHash`):**
  Serializes `{ v: 1, d: duration, opt: optionalIndices, m: [{ n, c, g }] }` where `g` is a **66-character string** (`'0'` = free, `'1'` = lecture, `'2'` = lab) ordered `Mon 8..18` through `Sat 8..18`. Compresses with `lz-string`'s `compressToEncodedURIComponent` and prefixes `#s=`.
- **`.ics` Generator (`buildIcsContent` / `downloadIcsFile`):**
  Finds the next calendar date matching `slot.day` (if today is that day and `startHour` has already passed, advances 7 days), formats local `DTSTART`/`DTEND` and UTC `DTSTAMP` with CRLF (`\r\n`) line endings, escapes special characters (`\`, `;`, `,`, newlines), and triggers a download named `slotos-<day>-<startHour>h.ics`.
- **Invite Text (`formatInviteText`):** Builds a clean, emoji-free multi-line summary with title, day/time, Stamina Score and tier, scoring reasons, available required members, and any Almost-Free clash note.

---

## 8. Features & Functions Reference

### 8.1 UI Screens & Modals

#### Landing Page (`/` when no `#s=` hash or after clicking logo in workspace)
- **Header (`LandingPage.tsx`):** `SlotOS` logo, `#how-it-works` (`How it works`) link, `#questions` (`FAQ`) link, and `Open App` / `Resume App` CTA (shows `Resume App` if `localStorage['slotos:state:v1']` exists).
- **Hero (`LandingPage.tsx`, `SkatingMascot.tsx`):** Headline `"When's good?"`, `Try 5-Member Demo Squad` button, `View Find-a-Time Grid` link (loads demo squad directly in `heatmap` mode), and cursor-following/auto-cruising skating character with a Pause/Play button (hidden if `prefers-reduced-motion` is enabled).
- **Walkthrough & Interactive Examples (`LandingStory.tsx`, `MiniHeatmapDemo.tsx`):**
  - `GroupChat`: Animated chat illustrating the scheduling problem.
  - `How it works` + `MiniHeatmapDemo`: 3-step summary paired with a live 4-person (`Mon–Thu`, `10 AM / 11 AM / 2 PM / 3 PM`) preview grid where clicking cells cycles `Free -> Lec -> Lab` and recalculates available counts and Stamina Score.
  - `StaminaExample`: Toggle between `4 PM` (`70/100`, post-lab `-18` + long streak `-12`) and `5 PM` (`100/100`) after a 1–4 PM lab.
  - `AlmostFreeExample`: Toggle `Make Jay optional` to see `3 of 4 free` flip to `open for all 3 required teammates`.
  - `ImportExample`: Click `Preview sample import` to transform a class list into a weekly table.
  - `Your week, your call` + `Quick questions` (`#questions` FAQ accordion) + Finale (`Let's make time.`).

#### Workspace (`App.tsx`)
Desktop shows a 3-column layout (`TeamRoster` | `ScheduleGrid` | `InsightsPanel`). Viewports below `1024px` (`lg`) display a 3-tab mobile switcher: `Team`, `Calendar`, and `Best Times`.

- **Top Header (`AppHeader.tsx`):**
  - Logo button (`Back to landing page`)
  - Meeting duration selector: `1h`, `2h`, `3h`
  - Calendar mode toggle: `Schedule` (`edit`) vs `Find a Time` (`heatmap`)
  - `Undo` / `Redo` buttons (visible on `md`+ screens, 30-step history)
  - `Next Best Time` button with `#rank/total` badge (cycles through `rankedSlots`, or `almostFreeSlots` if zero conflict-free slots exist)
  - `Demo Squad` button (loads the 5-member PRMITR demo team)
  - `Guide` button (re-opens `OnboardingModal`)
  - `Share` button (opens `ShareExportModal`)
- **Quick Start Tip Bar (`App.tsx`):** Dismissible 3-step banner with an `Open guide` shortcut.
- **Left Sidebar (`TeamRoster.tsx`):**
  - `Mark Busy Slot` button (focuses active member in `Schedule` edit mode)
  - `Import Timetable` button (opens `AiImportModal`)
  - `Team Calendars` list (`2–6` members, `+` add button disabled at 6):
    - Checkbox: Checked = Required, Unchecked = Optional (disabled if only 1 required member remains)
    - Name button: Click to select, double-click or click `Rename` to edit inline (max 24 chars)
    - `Active` / `View` button and remove icon (disabled at 2 members)
    - Busy summary (`X Lec • Y Lab`)
  - `Tools: <Name>` card: Source day dropdown (`Mon`–`Sat`) + `Copy Mon-Fri` button + `Clear <Name>` button.
- **Center Grid (`ScheduleGrid.tsx`):**
  - In **`Schedule`** (`edit`) mode: Brush selector (`Lecture`, `Lab`, `Erase`), Mon–Sat x 8A–6P grid supporting pointer drag-to-paint (mouse & touch), click-to-toggle if clicking with the same brush, right-click quick erase, contiguous run blocks (`Lecture` vs hatched `Practical Lab`), and a clickable dashed overlay for the highlighted `Best Team Slot` / `Next Best #N` / `Near Slot #N`.
  - In **`Find a Time`** (`heatmap`) mode: Shows `All free`, `free/required` near-miss flags, and multi-clash counts for every hour; clicking any cell selects that `(day, startHour)` window (clamped to `19 - duration`) and opens `Details` in the right panel.
- **Right Panel (`InsightsPanel.tsx`):**
  - Tabs: `Best (N)`, `Near (M)`, `Details`
  - `Next Best (#rank/total)` button
  - `Best` (`RankedSlotsTab.tsx`): Cards with Stamina Score pill, `StaminaBar`, reason delta chips (`+8`, `-9`, `-18`, etc.), and per-card `Export` button.
  - `Near` (`AlmostFreeTab.tsx`): Dashed cards showing `free/required`, blocking member + `Lecture`/`Lab` icon, peer stamina score, and `Make <Name> optional` button.
  - `Details` (`ClashInspectorTab.tsx`): Window header + score pill + `StaminaBar`, followed by every teammate's `Free`/`Lec`/`Lab` pill, `Opt`/`Req` toggle, busy clash hours, `Load X/11h`, `Streak Xh`, and `Prev`/`Next` adjacent class indicators.
  - Footer actions: `.ICS` (quick download for the active/best slot as `Team Project Sync`) and `Share`.

#### Modals
- **`AiImportModal.tsx`:** Session-only Gemini key input (`slotos:gemini_key`), `Gemini Ready` / `Offline Parser` status pill, `Paste Text (No key needed)` tab (with `Load sample` preset), `Upload Photo (Gemini)` tab (PNG/JPG/WebP up to 5 MB), `Extract Slots` button, editable review list with trash-item removal, `Merge with existing`, and `Replace schedule`.
- **`ShareExportModal.tsx`:** Read-only compressed `#s=...` share link with `Copy link`, editable meeting title (default `Team Project Sync`), invite preview textarea with `Copy invite text`, and `Download .ics`.
- **`OnboardingModal.tsx`:** 5-step interactive spotlight walkthrough (`1. Meet Your Team`, `2. Color Busy Times`, `3. Switch to Find a Time`, `4. Pick the Best Slot & Share`, `5. Now You Know the Whole App!`) with live interaction detection and a `Load Demo Squad` option on Step 5.

### 8.2 API Endpoints & External Calls

- **Backend REST/GraphQL Endpoints:** **None.** SlotOS does not run an API server or expose HTTP endpoints.
- **External API Call (`src/engine/geminiImporter.ts`):**
  - Client-side call via `@google/genai` -> `ai.interactions.create({ model: 'gemini-3.8-flash', input, response_format })`.
  - **Auth:** User-supplied Gemini API key read from `sessionStorage` (`slotos:gemini_key`). Never hardcoded or sent to any other host.

### 8.3 CLI Commands (`package.json`)

| Command | Underlying Script | Purpose |
|---|---|---|
| `npm run dev` | `vite` | Starts the local Vite development server with hot module replacement (default Vite port `5173`). |
| `npm run build` | `vite build` | Bundles the TypeScript/React app into static production assets in `dist/`. |
| `npm run preview` | `vite preview` | Serves the built `dist/` bundle locally to verify production output (default Vite preview port `4173`). |
| `npm run typecheck` | `tsc --noEmit` | Runs strict TypeScript typechecking across `src/` without emitting JS files. |
| `npm run test` | `vitest run` | Executes the Vitest unit test suite in [src/engine/__tests__/scheduler.test.ts](../src/engine/__tests__/scheduler.test.ts). |

### 8.4 Automated & Background Processes

SlotOS has **no server cron jobs or background workers**. Inside the browser, it runs these lightweight client-side lifecycle effects:
- **Legacy Service Worker Cleanup (`src/main.tsx`):** Unregisters any stale service workers registered on the same origin at startup.
- **Auto-Save Effect (`src/hooks/useScheduleStore.ts`):** Persists `snapshot` to `localStorage['slotos:state:v1']` whenever team schedules, duration, or optional members change.
- **Reactive Engine Computation (`useScheduleStore.ts`):** Recomputes heatmap, ranked slots, almost-free slots, and clash details synchronously in `useMemo` (`<= ~1,200` operations per update).
- **Animation & Layout Observers:** `SkatingMascot.tsx` uses `motion/react` `useAnimationFrame` to auto-cruise after `1800ms` of pointer idle time (disabled under `prefers-reduced-motion` or pause), and `OnboardingModal.tsx` uses `ResizeObserver` + `scroll`/`resize` listeners to keep the spotlight cutout aligned while the tour is open.

---

## 9. Security, Reliability & Safeguards

- **Authentication:** Intentionally **none** (zero-login constraint). No user accounts, passwords, or PII databases exist.
- **API Key Isolation:** Any Gemini API key entered in `AiImportModal` is stored exclusively in `window.sessionStorage` (`slotos:gemini_key`), cleared automatically when the browser tab closes. It is never stored in `localStorage`, never included in `AppSnapshot`, and never serialized into `#s=...` share links.
- **External Input & Payload Validation (`shareCodec.ts`):**
  - Rejects URL hashes exceeding `8,192` characters (`MAX_SHARE_HASH_LENGTH`).
  - Rejects malformed `lz-string` payloads, invalid JSON, unsupported schema versions (`v !== 1`), invalid durations (`1 | 2 | 3`), or team sizes outside `2..6`.
  - Enforces `/^[012]{66}$/` on encoded grids, `/^#[0-9A-Fa-f]{6}$/` on hex colors, `24`-character caps on names (`sanitizeName`), and prevents all members from being marked optional simultaneously.
  - Validates `localStorage` snapshots through `validateStoredSnapshot()` before hydrating React state.
- **AI & File Upload Guards (`AiImportModal.tsx`, `geminiImporter.ts`):**
  - Accepts only `image/png`, `image/jpeg`, or `image/webp` files up to `5 MB`.
  - Sanitizes every Gemini-returned slot (clamping hours to `8..19`, validating day keys and slot types, capping labels at 24 chars, deduplicating) and always requires human review (`Merge` or `Replace`) before modifying the grid.
- **Graceful Fallbacks:**
  - If Gemini text extraction fails or yields zero slots, `AiImportModal` automatically falls back to `parseTimetableTextOffline()`.
  - `localStorage`, `sessionStorage`, and `navigator.clipboard` calls are wrapped in `try/catch` blocks so private browsing or restricted permissions do not crash the UI.
  - `<MotionConfig reducedMotion="user">` and CSS `@media (prefers-reduced-motion: reduce)` respect system motion preferences.
- **Rate Limiting & Audit Logging:** No client-side rate limiter is implemented; Gemini API errors (such as invalid key or quota limits) are caught and displayed in the modal error banner. Development lessons and design milestones are tracked in [MISTAKES.md](../MISTAKES.md) and the summary documents under [plan/](../plan/README.md).

---

## 10. How to Run & 5-Minute Demonstration Guide

### Prerequisites

- **Node.js** (v18+ or v20+ recommended for Vite 6 and Vitest 3) and **npm**.
- *(Optional)* A Google Gemini API key only if you want to test live screenshot timetable extraction; offline text parsing and all scheduling features work with zero keys.

### Local Installation & Verification Commands

```bash
# 1. Install dependencies
npm install

# 2. Run strict TypeScript check
npm run typecheck

# 3. Run unit tests (10 tests in src/engine/__tests__/scheduler.test.ts)
npm run test

# 4. Build production bundle into dist/
npm run build

# 5. Start local development server (opens on http://localhost:5173 by default)
npm run dev
```

*(Note: There is no `Dockerfile` or `docker-compose.yml` in the repository. To containerize or deploy, run `npm run build` and serve the static `dist/` directory using Nginx, Caddy, Vercel, Netlify, or GitHub Pages.)*

### 5-Minute Step-by-Step Demonstration Walkthrough

Follow this script using the built-in **5-Member Demo Squad** (`Aarav`, `Diya`, `Kabir`, `Meera`, `Rohan`) defined in [src/data/demoSquad.ts](../src/data/demoSquad.ts):

1. **Minute 1 — Interactive Landing Preview (`LandingPage.tsx` & `MiniHeatmapDemo.tsx`):**
   - Start on the landing page (`When's good?`). Move your cursor to watch the skating mascot follow along the track, or pause it with the circular control.
   - Scroll to **How it works** and click cells inside **Try a four-person week** (`MiniHeatmapDemo`) to see the `free / near` pill and bottom Stamina Bar recalculate immediately.
   - Scroll down or return to the hero and click **`Try 5-Member Demo Squad`**. (If the 5-step guided tour pops up on first launch, you can click through or click `Skip`.)
2. **Minute 2 — Explore Fatigue Ranking (`RankedSlotsTab.tsx`):**
   - In the right panel (`Best` tab), note the top slot: **`Wed 10 AM - 11 AM`** scoring **`100/100`** (`Clean buffer for all +8`, `OPTIMAL`), and **`Mon 11 AM - 12 PM`** scoring **`91/100`** (`Adjacent to lecture -9`).
   - Scroll down to **`Tue 4 PM - 5 PM`** scoring **`46/100`** (`FATIGUING`) with four penalty chips: `Adjacent to lab -18`, `Adjacent to lecture -9`, `Sandwich trap -15`, and `4h+ streak / heavy day -12`.
   - Click **`Next Best Time`** in the top bar to cycle through ranked windows and watch the dashed overlay move on the center grid.
3. **Minute 3 — Break a Deadlock with "Near" & What-If (`AlmostFreeTab.tsx`):**
   - Click the **`Near`** tab. Point out **`Thu 11 AM - 12 PM`** (`4/5`, `Only Diya (Lecture)`) ranked ahead of **`Fri 2 PM - 3 PM`** (`4/5`, `Only Kabir (Lab)`), because lecture clashes receive a lower `frictionScore` than rigid labs.
   - Click **`Make Diya optional`**. Watch `Diya` become unchecked in `Team Calendars` and `Thu 11 AM - 12 PM` unlock into the `Best` tab. Click **`Undo`** in the top bar to restore Diya as required.
4. **Minute 4 — Multi-Hour Windows, Editing & Timetable Import (`ScheduleGrid.tsx` & `AiImportModal.tsx`):**
   - Switch duration from `1h` to `2h` in the top bar and toggle **`Find a Time`** (`heatmap` mode) to inspect team overlap counts; click any cell to open its member-by-member breakdown in **`Details`**.
   - Switch back to **`Schedule`**, select a member, drag across empty cells to paint a `Lab` block, and hit **`Undo`**.
   - Click **`Import Timetable`**, leave the Gemini key blank (`Offline Parser` pill), click **`Load sample`** (loads `Mon/Wed 9-11 OS Lecture`, `Tue 2-4 DBMS Lab`, `Thu 10am-12pm CN Lec`, `Fri 2pm-5pm ML Practical`), and click **`Extract Slots`** to inspect the review table before closing or merging.
5. **Minute 5 — Zero-DB Share Link & `.ics` Export (`ShareExportModal.tsx`):**
   - Click **`Share`** in the header or insights footer.
   - Copy the `#s=...` URL, open it in a new browser tab to verify it hydrates the full team state straight into the workspace, and test **`Copy invite text`** and **`Download .ics`**.

---

## 11. Development Process & Key Improvements

### Commit & Phase Evolution

Based on repository history and [plan/](../plan/README.md) summaries:
1. **Architecture & Spec Initialization (`9048a4d`):** Created complete product, technical, scoring, AI/sharing, and design specs in `plan/`.
2. **SlotOS v1.0 Implementation (`93241c5`):** Built the pure TypeScript engine (`scheduler.ts`, `offlineParser.ts`, `geminiImporter.ts`, `shareCodec.ts`, `icsExport.ts`), `useScheduleStore.ts`, Vitest unit tests, and initial Retro Daylight OS UI.
3. **Monochrome + Mint Neo-Brutalist Redesign (`9a11fdb`):** Replaced `pixel-retroui` and `pixelarticons` imports with custom 2px inline SVG icons (`Icons.tsx`), `Modal.tsx`, and `StaminaBar.tsx`; restructured the workspace into a familiar Google Calendar layout (`Schedule` / `Find a Time`, `Team Calendars` checkboxes, `Best` / `Near` / `Details` drawer).
4. **Onboarding Tour & Brand Iconography (`f427389`):** Added the interactive 5-step `OnboardingModal` spotlight tour and custom `SlotOsLogo` / SVG favicon.
5. **Quick Slot Cycling (`c44074c`):** Added the `Next Best Time` header and panel action with `#rank/total` badge.
6. **Illustrated Landing Page & Story Walkthrough (`917914b`):** Added `SkatingMascot.tsx` (cursor-following SVG skater with segmented limbs and board motion, fixing a static-portrait issue logged in [MISTAKES.md](../MISTAKES.md)) and `LandingStory.tsx` (group chat, interactive stamina example, Almost-Free toggle example, import preview, and FAQ).
7. **Workspace Theme Refinement (`codex/workspace-theme` working tree):** Refined `--mint` (`#59D9AA`), `.workspace` CSS overrides, high-contrast dialog headers, and unified status pill styles (`status-free`, `status-near`, `status-blocked`).

### Architecture Trade-Offs & Doc Discrepancies

- **Trade-Off — Client-Only URL Hash vs Backend DB:** Putting state in `lz-string` `#s=...` hashes removes hosting costs and login friction, at the cost of snapshot links (edits create a *new* link rather than syncing live across teammates).
- **Trade-Off — Worst-Case Rule Trigger vs Per-Member Sum:** Applying each fatigue rule once (e.g., `-18` once if *any* required member has a lab edge) keeps scores comparable across 2-person and 6-person teams instead of letting a 6-person team hit `0` on every hour.
- **Discrepancies Between Older Docs (`README.md` / `plan/*`) and Live Code:**
  - `README.md` states *"Implementation begins next on a dedicated feature branch"* and describes the older *Retro Daylight OS* theme (`Silkscreen`, `Space Mono`, `pixel-retroui`, `pixelarticons`). The live app is fully implemented in the **Monochrome + Mint Neo-Brutalist** theme (`Space Grotesk`, `Inter`, `JetBrains Mono`, custom inline SVGs), though `pixel-retroui` and `pixelarticons` remain listed in `package.json`.
  - Older planning docs (`PRD.md`, `TRD.md`, `DESIGN_SYSTEM.md`) reference 3 views (`Edit`, `Heatmap`, `Split`) and `OsWindow.tsx`; the live workspace uses 2 views (`Schedule` and `Find a Time`) and `Modal.tsx` / `StaminaBar.tsx`.
  - `plan/TRD.md` sets a `< 300 lines` target per file; in the live codebase, six files (`App.tsx`, `useScheduleStore.ts`, `scheduler.ts`, `ScheduleGrid.tsx`, `AiImportModal.tsx`, `OnboardingModal.tsx`) exceed 300 lines and are noted as candidates for optional splitting.
  - `plan/SCHEDULING_ENGINE.md` lists 11 test rows, while [src/engine/__tests__/scheduler.test.ts](../src/engine/__tests__/scheduler.test.ts) implements 10 `it(...)` test cases covering those behaviors.
  - `plan/BUILD_SUMMARY.md` records earlier passing checks (`tsc --noEmit` and `vite build`) prior to the subsequent landing/theme updates; `plan/LANDING_STORY_SUMMARY.md` notes that in-browser layout/animation verification remains a manual check.

---

## 12. Troubleshooting & Common Questions (FAQ)

### Frequently Asked Questions

- **Do I need a Gemini API key to use SlotOS?**
  No. Painting slots, `Copy Mon-Fri`, fatigue scoring, `Near` clash resolution, `.ics` export, `#s=...` link sharing, and `Paste Text` timetable import all work offline with zero API key. A Gemini key is only required for `Upload Photo (Gemini)`.
- **Where is my schedule stored, and how long does it stay?**
  Your active workspace auto-saves to `localStorage` (`slotos:state:v1`) in the current browser. Clearing site data removes it, so copy a `#s=...` share link as a backup or to move to another device.
- **If I send a `#s=...` link, do teammates' edits update my screen live?**
  No. A `#s=...` link is a compressed snapshot. Anyone who opens it gets their own copy and should send back an updated link after making changes.
- **Why can't I uncheck the last required teammate or remove a member when there are 2 left?**
  SlotOS enforces `MIN_MEMBERS = 2` and requires at least `1` non-optional member so team comparisons and heatmaps remain meaningful.

### Common Errors & Fixes

| Symptom / Error Message | Cause | How to Fix |
|---|---|---|
| `"Only PNG, JPG, or WebP images are supported."` | Unsupported file format (such as PDF, HEIC, or SVG) selected in `AiImportModal`. | Convert or screenshot the timetable as a `.png`, `.jpg`, or `.webp` image. |
| `"Image exceeds 5 MB limit."` | Uploaded screenshot is larger than `5 * 1024 * 1024` bytes. | Compress or crop the timetable screenshot below 5 MB and re-upload. |
| `"Photo extraction requires a Gemini API key, or use Paste Text."` | Clicked `Extract Slots` in Photo mode while the session key box is empty. | Enter a valid Gemini API key in the session field, or switch to `Paste Text (No key needed)`. |
| `"Gemini failed; used built-in offline parser."` | Network issue, invalid API key, or Gemini quota error during text mode. | Review the offline-parsed slots shown in the table, or verify your API key if using Photo mode. |
| `"No valid day found in: ..."` or `"No valid time range found in: ..."` | Offline parser line lacked a Mon–Sat keyword or a `start-end` time range. | Format each line like `Mon/Wed 9-11 OS Lecture` or `Tue 2pm-4pm DBMS Lab`. |
| `"Skipped Sunday entry: ..."` | Line referenced `Sun` / `Sunday`. | Expected behavior—SlotOS covers `Mon–Sat` only. |
| Shared `#s=...` URL opens the Landing Page instead of the workspace | Hash exceeded `8,192` characters, was truncated by a chat app, or failed schema checks. | Re-copy the complete URL from `Share & Export` without extra trailing characters. |
| `npm run` / `vite` fails to start on older Node | Vite 6 + Vitest 3 + React 19 require modern Node.js. | Upgrade to Node.js 18+ or 20+, delete `node_modules`, and re-run `npm install`. |

---

## 13. Limitations & Future Work

### Current Constraints

- **Team & Grid Bounds:** Fixed to `2–6` members, `Mon–Sat`, `8:00 AM – 7:00 PM` in `1-hour` increments (`1h`, `2h`, or `3h` meeting durations). Sundays, half-hour slots (e.g., 9:30 AM), and multi-week date overrides are not supported.
- **No Real-Time Collaboration:** Zero-backend architecture means there is no live multiplayer editing or server-side database; teams coordinate via snapshot `#s=...` links.
- **URL Hash Length Cap:** Share links larger than `8,192` characters are rejected by `decodeStateFromHash()`.
- **No External Calendar Sync:** `.ics` export is one-way (for the next upcoming occurrence of that weekday); SlotOS does not read live Google Calendar or Outlook feeds.
- **Client-Side Gemini Key:** Each user supplies their own Gemini API key per tab session (`sessionStorage`) for photo extraction.
- **Verification State:** Unit tests (`npm run test`) and full browser visual/animation checks were not executed during the creation of this guide; refer to [plan/BUILD_SUMMARY.md](../plan/BUILD_SUMMARY.md) and [plan/LANDING_STORY_SUMMARY.md](../plan/LANDING_STORY_SUMMARY.md) for historical build checks.

### Planned Roadmap Items (From `plan/IMPLEMENTATION_ROADMAP.md` & `plan/PRD.md`)

- **Serverless / Proxy Option:** Optional lightweight backend proxy to hold a shared team Gemini API key safely on the server side.
- **Finer Grid & Date Controls:** Toggleable 30-minute grid resolution and multi-week date pickers/overrides for exam weeks.
- **Calendar Subscriptions:** Read-only Google Calendar / Outlook `.ics` URL ingestion to populate busy blocks automatically.
- **Codebase Modularization & Visual QA:** Splitting the six `> 300`-line source files into smaller modules and completing end-to-end browser layout/motion verification.
