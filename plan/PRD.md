# SlotOS — Product Requirements Document (PRD)

**Parent Index:** [README.md](./README.md) • **Related:** [TRD.md](./TRD.md) | [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) | [SCHEDULING_ENGINE.md](./SCHEDULING_ENGINE.md) | [AI_AND_SHARING.md](./AI_AND_SHARING.md)

---

## 1. Product Vision & Problem Statement

College project teams of **2–6 students** routinely lose 20–30 minutes in group chats trying to compare mismatched lecture timetables and 2-hour practical lab blocks. Existing polling tools either require accounts or treat every free hour as equal—ignoring the real-world exhaustion of scheduling a project meeting right after a 2-hour lab, between back-to-back classes, or over lunch.

**SlotOS** solves this with a zero-login, browser-only **Retro Daylight OS** workspace that:
1. Captures each member's **Lecture** vs **Lab** busy blocks quickly (drag-to-paint, copy-day, or AI/text timetable import).
2. Finds **100% conflict-free common windows** for 1, 2, or 3 hours.
3. Ranks those windows by an **explainable Fatigue & Stamina Score (0–100)**.
4. Surfaces **"Almost Free" 1-clash near-misses** and lets teams simulate optional attendance or export the final choice directly to calendars and chat apps.

---

## 2. Target Personas

| Persona | Goal | Primary Pain Point | SlotOS Feature |
|---|---|---|---|
| **Team Lead (Organizer)** | Lock a 1–2h sprint meeting where nobody burns out | Chasing 5 screenshots in WhatsApp and resolving 1-person deadlocks | Team Heatmap, Ranked Slots, Almost-Free Negotiator, `.ics` + Share Link |
| **Team Member (Student)** | Enter weekly timetable in under 30 seconds | Clicking 66 individual grid cells every semester | Drag-to-paint, Copy Day, Gemini AI Photo Import, Offline Text Parser |
| **Hackathon Judge** | Evaluate working logic, UX clarity, and uniqueness in 2 minutes | Blank empty states slow down demos | Live interactive landing preview + 1-click **Load Demo Squad** |

---

## 3. Functional Requirements (`FR-01` – `FR-11`)

### `FR-01` — Retro Daylight OS Landing Page
- Greets visitors inside a warm cream OS desktop before entering the full app.
- Contains:
  - Pixel OS hero window introducing **SlotOS v1.0** and its one-line value proposition.
  - **Live clickable 4-member mini-heatmap preview** where clicking a cell toggles a sample member's slot and visibly recalculates the displayed availability & stamina score.
  - **3 pixel feature cards:** *Fatigue-Aware Ranking*, *Almost-Free Negotiator*, *AI Timetable Import*.
  - Two primary CTAs: **Launch App** (opens clean workspace or restored `localStorage` session) and **Load Demo Squad** (opens workspace pre-populated with the 5-member demo team).
- If the browser opens a URL containing a valid `#s=...` share hash, skip the landing page and hydrate straight into the workspace.

### `FR-02` — Team Roster Management (2–6 Members)
- Supports a minimum of **2** and maximum of **6** team members.
- Each member card shows: color-blind-safe pixel swatch, editable display name (inline rename), busy counts (`X Lec / Y Lab`), and `REQ` / `OPT` What-If toggle badge.
- Actions: **Add Member** (disabled at 6), **Remove Member** (disabled at 2), **Copy Day to Other Days** (pick source day -> apply to selected target days or all remaining days), and **Clear Member Grid**.

### `FR-03` — Weekly Schedule Grid (Mon–Sat, 8:00 AM – 7:00 PM)
- Fixed domain: **6 days** (`Mon`, `Tue`, `Wed`, `Thu`, `Fri`, `Sat`) × **11 hourly slots** (`8 AM` to `6 PM`, covering `8:00 AM – 7:00 PM`).
- Each cell holds one of three states: `'free'`, `'lecture'`, or `'lab'`.
- Brush selector in Edit mode: **Lecture** (cobalt), **Lab** (terracotta, higher fatigue weight), **Eraser / Free**.
- Pointer drag-to-paint works across both mouse and touch (`onPointerDown`, `onPointerEnter`, `onPointerUp`). Right-clicking a cell in Edit mode quick-erases it to `'free'`.
- Dragging a multi-cell stroke commits a **single Undo snapshot** on pointer release.

### `FR-04` — Conflict-Free Common Slot Finder
- User selects desired meeting duration: **`1H`**, **`2H`**, or **`3H`** (contiguous hourly blocks on the same day).
- A candidate window is **conflict-free** when every **required** (non-optional) member is `'free'` for all hours inside `[startHour, startHour + duration)`.

### `FR-05` — Explainable Fatigue & Stamina Ranking Engine
- Every conflict-free candidate window receives a deterministic **0–100 Stamina Score** (exact weights & math in [SCHEDULING_ENGINE.md](./SCHEDULING_ENGINE.md)).
- Tier labels: **`OPTIMAL` (`>= 80`)**, **`GOOD` (`60–79`)**, **`FATIGUING` (`< 60`)**.
- Displayed in the **Ranked Slots** tab with a `pixel-retroui` `ProgressBar` stamina bar and explicit point-delta reason badges (e.g., `Clean buffer +8`, `Post-lab -18`, `Sandwich trap -15`, `Lunch overlap -12`).

### `FR-06` — Availability Heatmap & View Switcher
- Header provides 3 workspace views: **`Edit Grid`**, **`Team Heatmap`**, and **`Split`** (default on desktop).
- Heatmap displays `freeCount / requiredCount` inside each cell with color-blind-safe fills, icon cues (star/check for 100% free optimal, alert/dash for amber near-miss, cross for multi-clash), and dashed borders on Almost-Free cells.
- Hovering/selecting a candidate window highlights its full `duration`-hour vertical span on the heatmap.

### `FR-07` — "Almost Free" 1-Clash Negotiator
- Surfaces contiguous windows where **exactly 1 required member** has a clash (`requiredCount - 1` free) and zero other required members clash.
- Names the exact blocking member and the clash type (**Lecture** vs **Lab**).
- Ranks **Lecture** clashes as lower reschedule friction than **Lab** clashes, breaking ties by the stamina score of the remaining free members.
- Provides a 1-click **"Make Optional (What-If)"** action to instantly promote that blocking member to optional and re-rank the schedule.

### `FR-08` — Clash Inspector & "What-If" Simulator
- Clicking any heatmap cell, Ranked Slot card, or Almost-Free card focuses the **Clash Inspector** on `(day, startHour, duration)`.
- Lists every team member (`required` and `optional`) with:
  - Free / Lecture Clash / Lab Clash status across the window.
  - Adjacent class indicators (e.g., `Preceded by 2h Lab`, `Followed by Lecture`).
  - Current daily busy load (`X/11 hrs`) and resulting consecutive busy streak.
- Allows toggling any member between `REQ` and `OPT` directly from the inspector or roster.

### `FR-09` — Power-User Productivity & Persistence
- **Undo / Redo:** 30-step bounded history stack covering grid edits, day copies, clears, member add/remove/rename, optional toggles, and AI imports.
- **`localStorage` Auto-Save:** Persists workspace state automatically with schema validation on load.
- **1-Click Demo Squad:** Loads the crafted 5-member preset defined in [IMPLEMENTATION_ROADMAP.md](./IMPLEMENTATION_ROADMAP.md).

### `FR-10` — Zero-Backend Share & Export
- **Compressed Share URL:** Generates a `#s=...` link using `lz-string` (`compressToEncodedURIComponent`) containing only team schedules, names, colors, duration, and optional flags (never API keys).
- **Calendar `.ics` Export:** Downloads a valid RFC-5545 `.ics` file for the selected window targeting the next upcoming occurrence of that weekday.
- **Copyable Team Invite:** Generates a clean, emoji-free plain-text message summarizing the chosen slot, stamina score, attendee list, and optional caveats, ready for WhatsApp/Discord/Slack.

### `FR-11` — Gemini AI Timetable Importer & Offline Text Fallback
- Opens in a modal targeting the currently selected member.
- Two input modes:
  1. **Timetable Photo / Screenshot:** Upload/drop PNG, JPG, or WebP -> extracted via `@google/genai` (`client.interactions.create`, `model: 'gemini-3.8-flash'`, structured JSON `response_format`).
  2. **Paste Text:** Accepts free-form timetable notes (e.g., `"Mon/Wed 9-11 OS Lec, Tue 2-4 DBMS Lab"`). Uses **Gemini** when a key is entered, or falls back automatically to the **deterministic offline parser** when no key is set.
- Optional **Gemini API Key** input stored strictly in `sessionStorage` with a live status badge (`Gemini 3.8 Flash Ready` vs `Offline Text Parser Active`).
- Always shows an **editable preview/review table** of extracted slots (day, time, Lecture/Lab, subject) before applying via **Merge** or **Replace**.

---

## 4. Primary User Journey

```mermaid
flowchart TD
    A["Open SlotOS"] --> B{"URL has valid #s= hash?"}
    B -- Yes --> D["Hydrate Shared State & Enter Workspace"]
    B -- No --> C["Retro Daylight OS Landing Page"]
    C -->|"Try Mini-Heatmap"| C
    C -->|"Load Demo Squad"| E["Workspace with 5-Member Preset"]
    C -->|"Launch App"| D
    E --> F["Edit / Import Member Schedules"]
    D --> F
    F --> G["Toggle Duration (1H/2H/3H) & Optional Members"]
    G --> H["Inspect Ranked Slots / Almost Free / Clash Inspector"]
    H --> I{"100% Free Optimal Slot?"}
    I -- Yes --> J["Share #s= URL / Download .ics / Copy Invite"]
    I -- No --> K["Almost-Free: Make Blocking Member Optional"]
    K --> H
```

---

## 5. Non-Functional Requirements

| Category | Target | Verification |
|---|---|---|
| **Performance** | Full heatmap + ranking recompute `< 1ms` (`<= 396` cells, `<= 1,200` ops) | Algorithm complexity audit in [SCHEDULING_ENGINE.md](./SCHEDULING_ENGINE.md) |
| **Accessibility** | WCAG AA contrast, visible keyboard focus rings, color + icon + count pairing | Design review against [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) |
| **Responsiveness** | Usable at 375px mobile width (stacked tabs) and 1280px+ projector width (split view) | Layout specs in [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) |
| **Privacy & Security** | Zero backend telemetry; API key strictly in `sessionStorage`; sanitized URL/storage loads | Validation rules in [TRD.md](./TRD.md) & [AI_AND_SHARING.md](./AI_AND_SHARING.md) |
| **Modularity** | Every source file `< 300` lines; zero dead code or emojis | File tree budget in [TRD.md](./TRD.md) |

---

## 6. Out of Scope (v1.0 Sprint)

- User authentication, accounts, or backend database storage (explicitly excluded by PS-09 sprint note).
- Real-time multiplayer WebSocket presence or Google Calendar OAuth sync.
- Multi-week date pickers or 30-minute sub-hour grid resolution (kept 1-hour Mon–Sat for clarity & speed).
- Chiptune SFX audio synthesis and confetti particle bursts (deferred beyond v1.0).
