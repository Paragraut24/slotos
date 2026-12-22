# SlotOS — Technical Requirements Document (TRD)

**Parent Index:** [README.md](./README.md) • **Related:** [PRD.md](./PRD.md) | [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) | [SCHEDULING_ENGINE.md](./SCHEDULING_ENGINE.md) | [AI_AND_SHARING.md](./AI_AND_SHARING.md) | [IMPLEMENTATION_ROADMAP.md](./IMPLEMENTATION_ROADMAP.md)

---

## 1. System Architecture

SlotOS is a **100% client-side SPA** (Vite + React 19 + TypeScript). All scheduling, ranking, URL compression, `.ics` generation, and offline text parsing execute deterministically in the browser. Only optional multimodal timetable extraction calls Google's Gemini API directly using a user-supplied key stored in `sessionStorage`.

```mermaid
flowchart LR
    subgraph Entry["Entry & Routing"]
        URL["window.location.hash\n(#s=...)"]
        LS["localStorage\n(slotos:state:v1)"]
        SS["sessionStorage\n(slotos:gemini_key)"]
    end

    subgraph App["React 19 Application"]
        LP["LandingPage\n+ MiniHeatmapDemo"]
        STORE["useScheduleStore\n(State + 30-Step Undo/Redo)"]
        UI["Workspace UI\n(Header | Roster | Grid | Insights)"]
        MODALS["Modals\n(AiImport | ShareExport)"]
    end

    subgraph Engine["Pure TS Engine (src/engine/)"]
        SCHED["scheduler.ts\nHeatmap, Fatigue, Almost-Free"]
        CODEC["shareCodec.ts\nlz-string Encode/Decode"]
        ICS["icsExport.ts\nRFC-5545 + Invite Text"]
        OFFLINE["offlineParser.ts\nDeterministic NLP"]
        GEMINI["geminiImporter.ts\n@google/genai Interactions API"]
    end

    URL --> CODEC
    CODEC --> STORE
    LS --> STORE
    STORE --> LS
    LP -->|"Launch / Demo"| UI
    STORE --> UI
    STORE -->|"useMemo"| SCHED
    SCHED --> UI
    MODALS --> OFFLINE
    MODALS --> GEMINI
    SS --> GEMINI
    OFFLINE -->|"Apply Slots"| STORE
    GEMINI -->|"Apply Slots"| STORE
    MODALS --> ICS
    MODALS --> CODEC
```

---

## 2. Verified Technology Stack

| Layer | Package / Tool | Purpose & Verified Compatibility Notes |
|---|---|---|
| Build / Dev | `vite`, `@vitejs/plugin-react` | Fast TS bundling for greenfield SPA (`dist/` output) |
| Framework | `react`, `react-dom` (React 19) | Component model + `useMemo`/`useCallback` state derivations |
| Language | `typescript` (`strict: true`) | Shared typed contracts across UI, engine, parser, and codecs |
| Styling | `tailwindcss` v4 + `@tailwindcss/vite` | CSS-first setup (`@import "tailwindcss";`) |
| Pixel UI Kit | `pixel-retroui` (`>= 2.1.0`) | `Button`, `Card`, `Input`, `TextArea`, `Popup`, `ProgressBar`, `Bubble` — React 19 & Tailwind v4 compatible via `@import "pixel-retroui/dist/index.css";` |
| Pixel Icons | `pixelarticons` | Native tree-shakeable 24×24 SVG React imports (`import { ... } from 'pixelarticons/react'`) — zero emojis |
| Motion | `motion` (`motion/react`) | Crisp stepped OS window transitions & landing micro-interactions |
| URL Sharing | `lz-string` | Lossless `compressToEncodedURIComponent` / `decompressFromEncodedURIComponent` |
| AI Import | `@google/genai` | Current SDK using `ai.interactions.create` (`model: 'gemini-3.8-flash'`) with May 2026 `response_format` schema |
| Unit Tests | `vitest` | Pure TS engine tests for scoring, parser, share codec, and `.ics` export |
| Fonts | Google Fonts | `Silkscreen` (pixel display chrome) + `Space Mono` (crisp monospace data) |

---

## 3. Core Data Contracts (`src/types/schedule.ts`)

All modules share these exact TypeScript interfaces so the engine remains decoupled from React:

```ts
export type DayKey = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat';
export type HourSlot = 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18;
export type SlotStatus = 'free' | 'lecture' | 'lab';
export type MeetingDuration = 1 | 2 | 3;
export type SlotTier = 'OPTIMAL' | 'GOOD' | 'FATIGUING';
export type ViewMode = 'edit' | 'heatmap' | 'split';
export type BrushType = SlotStatus;

/** Nested grid keyed by DayKey -> HourSlot -> SlotStatus */
export type MemberGrid = Record<DayKey, Record<HourSlot, SlotStatus>>;

export interface TeamMember {
  id: string;
  name: string;
  color: string; // Hex swatch from MEMBER_COLORS
  grid: MemberGrid;
}

export interface ScoringReason {
  code:
    | 'CLEAN_BUFFER'
    | 'POST_LAB'
    | 'POST_LECTURE'
    | 'SANDWICH_TRAP'
    | 'LONG_STREAK'
    | 'LUNCH_OVERLAP'
    | 'EDGE_HOUR';
  label: string;
  delta: number; // Positive for bonus, negative for penalty
  affectedMembers: string[]; // Member names
}

export interface MemberWindowDetail {
  memberId: string;
  memberName: string;
  color: string;
  isOptional: boolean;
  status: SlotStatus; // 'free' if entire window is free; 'lab' takes priority over 'lecture'
  clashHours: HourSlot[];
  prevSlot: SlotStatus | null;
  nextSlot: SlotStatus | null;
  dailyBusyHours: number;
  projectedStreak: number;
}

export interface CandidateWindow {
  id: string; // `${day}-${startHour}-${duration}`
  day: DayKey;
  startHour: HourSlot;
  endHour: number; // startHour + duration (9..19)
  duration: MeetingDuration;
  freeCount: number;
  requiredCount: number;
  staminaScore: number; // Clamped 0..100
  tier: SlotTier;
  reasons: ScoringReason[];
  blockingMember?: {
    id: string;
    name: string;
    clashType: 'lecture' | 'lab';
    clashHours: HourSlot[];
  };
  frictionScore?: number; // Lower = easier to negotiate (Almost-Free tab only)
}

export interface HeatmapCell {
  day: DayKey;
  hour: HourSlot;
  freeCount: number;
  requiredCount: number;
  ratio: number; // 0..1
  allFree: boolean;
  almostFree: boolean; // freeCount === requiredCount - 1
  singleBlockerName?: string;
  singleBlockerType?: 'lecture' | 'lab';
}

export interface ClashDetail {
  day: DayKey;
  startHour: HourSlot;
  endHour: number;
  duration: MeetingDuration;
  staminaScore: number | null; // null if >=1 required clash
  tier: SlotTier | null;
  memberDetails: MemberWindowDetail[];
}

export interface ParsedSlotEntry {
  day: DayKey;
  startHour: HourSlot;
  endHour: number; // Exclusive, 9..19
  type: 'lecture' | 'lab';
  label?: string;
}

export interface AppSnapshot {
  members: TeamMember[];
  duration: MeetingDuration;
  optionalMemberIds: string[];
}

export interface SharePayload {
  v: 1;
  d: MeetingDuration;
  opt: number[]; // Indices into m[]
  m: Array<{
    n: string; // Member name (max 24 chars)
    c: string; // Hex color
    g: string; // Compact 66-char string: '0'=free, '1'=lecture, '2'=lab
  }>;
}
```

---

## 4. Modular Repository Tree (`< 300` Lines Per File)

```text
e:\Hackathon\PRMIT\
├── index.html                           # Fonts (Silkscreen + Space Mono) + metadata
├── package.json                         # Dependencies & scripts
├── vite.config.ts                       # Vite + React + @tailwindcss/vite
├── tsconfig.json                        # Strict TypeScript config
├── plan/                                # Planning docs (this folder)
└── src/
    ├── main.tsx                         # React root mount
    ├── index.css                        # Tailwind v4 + pixel-retroui + Retro OS utilities
    ├── App.tsx                          # Landing <-> Workspace switcher + #s= detection (~110 lines)
    ├── types/
    │   └── schedule.ts                  # Shared TypeScript contracts (~120 lines)
    ├── constants/
    │   └── schedule.ts                  # DAYS, HOURS, colors, FATIGUE_WEIGHTS (~90 lines)
    ├── data/
    │   └── demoSquad.ts                 # 5-member preset (Aarav, Diya, Kabir, Meera, Rohan) (~130 lines)
    ├── engine/
    │   ├── scheduler.ts                 # computeHeatmap, evaluateWindows, inspectWindow (~240 lines)
    │   ├── shareCodec.ts                # lz-string encode/decode + schema validator (~120 lines)
    │   ├── icsExport.ts                 # RFC-5545 .ics generator + invite text (~110 lines)
    │   ├── offlineParser.ts             # Deterministic text timetable parser (~160 lines)
    │   ├── geminiImporter.ts            # @google/genai Interactions API extractor (~150 lines)
    │   └── __tests__/
    │       └── scheduler.test.ts        # Vitest suite for engine, parser, codec, .ics (~220 lines)
    ├── hooks/
    │   └── useScheduleStore.ts          # State, 30-step undo/redo, persistence, batch paint (~240 lines)
    └── components/
        ├── ui/
        │   └── OsWindow.tsx             # Reusable Retro Daylight OS window chrome (~65 lines)
        ├── landing/
        │   ├── LandingPage.tsx          # Hero, feature cards, CTAs (~170 lines)
        │   └── MiniHeatmapDemo.tsx      # Interactive 4-member preview widget (~140 lines)
        ├── app/
        │   ├── AppHeader.tsx            # Top toolbar: duration, view, undo/redo, modals (~130 lines)
        │   ├── TeamRoster.tsx           # 2-6 member list, rename, REQ/OPT, copy/clear (~200 lines)
        │   ├── ScheduleGrid.tsx         # Drag-paint Edit + Heatmap Mon-Sat grid (~240 lines)
        │   ├── InsightsPanel.tsx        # Tabbed shell for Ranked | Almost Free | Inspector (~90 lines)
        │   ├── RankedSlotsTab.tsx       # Stamina progress bars + reason badges (~120 lines)
        │   ├── AlmostFreeTab.tsx        # 1-clash near-miss list + Make Optional CTA (~110 lines)
        │   └── ClashInspectorTab.tsx    # Member-by-member status, adjacent load, streaks (~150 lines)
        └── modals/
            ├── AiImportModal.tsx        # Photo/Text tabs, sessionStorage key, review table (~250 lines)
            └── ShareExportModal.tsx     # #s= URL copy, .ics download, invite text (~160 lines)
```

---

## 5. State Management (`useScheduleStore.ts`)

- **Hydration Priority on Mount:**
  1. Valid `#s=...` hash decoded via `decodeStateFromHash()` -> opens directly in Workspace.
  2. Valid `localStorage['slotos:state:v1']` -> stays on Landing (clicking **Launch App** resumes saved team).
  3. Default fresh 2-member starter grid (`Member 1`, `Member 2`) when neither exists.
- **Undo / Redo Strategy:**
  - `past: AppSnapshot[]` (capped at `30` entries) and `future: AppSnapshot[]`.
  - During a drag-paint stroke (`onPointerDown` -> multiple `onPointerEnter` -> `onPointerUp`), stash the pre-stroke snapshot in a ref, update live cells cleanly, and push **exactly one** undo snapshot on `pointerUp` (or `pointerCancel`).
- **Memoization Keys:**
  - `heatmap = useMemo(() => computeHeatmap(members, optionalMemberIds), [members, optionalMemberIds])`
  - `evaluation = useMemo(() => evaluateWindows(members, duration, optionalMemberIds), [members, duration, optionalMemberIds])`
  - `clashDetail = useMemo(() => inspectWindow(members, optionalMemberIds, selectedWindow.day, selectedWindow.startHour, duration), [members, optionalMemberIds, selectedWindow, duration])`

---

## 6. Pre-Build Thinking Gate

```text
Plan: Build SlotOS (Vite + React 19 + TS + Tailwind v4 + pixel-retroui + pixelarticons + motion + lz-string + @google/genai) with a Retro Daylight OS landing page, 2-6 member Mon-Sat 8AM-7PM Lecture/Lab grid, deterministic fatigue-aware slot ranker, availability heatmap, Almost-Free negotiator, Clash Inspector, What-If optional toggles, compressed URL share + .ics export, undo/redo + localStorage persistence, and Gemini AI timetable photo/text importer with offline fallback.
Scale: Bounded growth — max 6 members x 6 days x 11 hourly slots = 396 cells. Heatmap, clash inspection, and 1h/2h/3h sliding-window scoring run in O(M * D * H) <= ~1,200 operations (<1ms). Undo/redo history capped at 30 snapshots. No database or Firestore indexes needed (no login/database constraint).
Security: Client-only app with zero backend or auth. User-supplied Gemini API key lives strictly in sessionStorage (never persisted to localStorage, never serialized into lz-string share URLs, never bundled). Imported URL hashes and localStorage payloads undergo strict schema validation (2..6 members, valid day/hour keys, allowed enum values, string length caps) before hydrating React state. No dangerouslySetInnerHTML or raw HTML injection.
Efficiency: All derived matrices and window rankings memoized with useMemo keyed on (members, duration, optionalMemberIds). Drag-paint commits one undo snapshot on pointer-up rather than per cell hover. Gemini AI requests send only the single uploaded image/text with a strict JSON schema — zero conversation history bloat.
Regression: Greenfield workspace (e:\Hackathon\PRMIT currently contains only plan/). No existing callers, routes, or Firestore rules exist. Shared interfaces in src/types/schedule.ts lock module contracts.
Tests planned: Vitest unit tests covering: (1) fatigue weights (post-lab > post-lecture, sandwich trap, streak, lunch overlap, edge hour, clean buffer bonus), (2) 1h/2h/3h conflict-free & Almost-Free detection + What-If optional toggle, (3) offline natural-language parser, (4) lz-string URL round-trip + malformed hash rejection, (5) RFC-5545 .ics export formatting.
```

---

## 7. Security & Input Validation Rules

1. **API Key Isolation:** Read/write Gemini key exclusively via `sessionStorage.getItem('slotos:gemini_key')` inside `AiImportModal`. Never pass it to `AppSnapshot`, `SharePayload`, or `localStorage`.
2. **External Payload Sanitization:**
   - Reject URL hashes longer than `8,192` chars or failing `JSON.parse`.
   - Enforce `2 <= members.length <= 6`, truncate member names to `24` chars, verify hex colors match `/^#[0-9A-Fa-f]{6}$/`, and require grid string length `=== 66` containing only `'0' | '1' | '2'`.
3. **AI Response Sanitization:** Filter out any AI-returned slot outside `DAYS` or `8 <= startHour < endHour <= 19` or invalid `type` enum before displaying in the review table.
4. **File Upload Guard:** Accept only `image/png`, `image/jpeg`, `image/webp` up to `5 MB` in `AiImportModal`.
