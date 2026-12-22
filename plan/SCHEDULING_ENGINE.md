# SlotOS — Scheduling & Fatigue Scoring Engine

**Parent Index:** [README.md](./README.md) • **Related:** [PRD.md](./PRD.md) | [TRD.md](./TRD.md) | [IMPLEMENTATION_ROADMAP.md](./IMPLEMENTATION_ROADMAP.md)

---

## 1. Grid Domain & Constants (`src/constants/schedule.ts`)

```ts
export const DAYS: DayKey[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const HOURS: HourSlot[] = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18];
// Each HourSlot `h` represents the interval [h:00, h+1:00).
// Full coverage: 8:00 AM - 7:00 PM (11 slots/day, 66 slots/member).

export const MEETING_DURATIONS: MeetingDuration[] = [1, 2, 3];
export const LUNCH_HOURS: HourSlot[] = [12, 13]; // 12:00 PM - 2:00 PM
export const EDGE_HOURS: HourSlot[] = [8, 18];   // 8-9 AM and 6-7 PM

export const FATIGUE_WEIGHTS = {
  BASE_SCORE: 100,
  POST_LAB_ADJACENCY: -18,
  POST_LECTURE_ADJACENCY: -9,
  SANDWICH_TRAP: -15,
  LONG_STREAK: -12,        // Projected consecutive busy >= 4 hrs, OR day already >= 5 busy hrs
  LUNCH_OVERLAP: -12,      // Window overlaps 12-14 without leaving at least one lunch hour free
  EDGE_HOUR: -6,           // Window starts at 8 AM or includes 6 PM (endHour === 19)
  CLEAN_BUFFER_BONUS: 8,   // Every required member has >= 1 free hour before AND after window
} as const;

export const TIER_THRESHOLDS = {
  OPTIMAL: 80,
  GOOD: 60,
} as const;
```

---

## 2. Helper Definitions

For a **required member** `m`, a day `d`, and a candidate meeting window `W = [startHour, endHour)` where `endHour = startHour + duration`:

- `prevSlot`: `m.grid[d][startHour - 1]` (or `null` if `startHour === 8`).
- `nextSlot`: `m.grid[d][endHour]` (or `null` if `endHour === 19`).
- `isBusy(s)`: `s === 'lecture' || s === 'lab'`.
- `projectedStreak`: Count of consecutive busy hours containing `W` assuming the team books `W`:
  - Walk left from `startHour - 1` while `isBusy(slot)`.
  - Walk right from `endHour` while `isBusy(slot)`.
  - `projectedStreak = leftRun + duration + rightRun`.
- `dailyBusyHours`: Count of `h` in `HOURS` where `isBusy(m.grid[d][h])`.

---

## 3. Fatigue Stamina Score Formula (0–100)

To keep scores consistent and intuitive across team sizes **2–6**, each **rule penalty applies once** for the worst-case trigger across required members—scaling smoothly regardless of team size—and records the exact `affectedMembers[]` inside `ScoringReason[]`:

1. Start at `score = 100`.
2. **Post-Lab Adjacency (`-18`):** At least one required member has `prevSlot === 'lab'` OR `nextSlot === 'lab'`. *(Takes precedence over Post-Lecture for the same member's edge; if another member has a Lecture edge, both reasons appear in `reasons[]`, wait — check clarity: apply Post-Lab `-18` when ANY required member touches a `lab`; apply Post-Lecture `-9` when ANY required member touches a `lecture`.)*
3. **Sandwich Trap (`-15`):** At least one required member is busy **both** immediately before (`isBusy(prevSlot)`) **and** immediately after (`isBusy(nextSlot)`).
4. **Long Streak / Heavy Day (`-12`):** At least one required member has `projectedStreak >= 4` OR `dailyBusyHours >= 5`.
5. **Lunch Overlap (`-12`):** Window `W` covers **both** lunch hours (`12` and `13`), OR overlaps one lunch hour while at least one required member is already busy during the other lunch hour (leaving them zero lunch break between 12:00 PM and 2:00 PM).
6. **Edge Hour (`-6`):** Window starts at `8` (`8:00 AM`) or includes `18` (`6:00–7:00 PM`).
7. **Clean Buffer Bonus (`+8`):** **Every** required member has **no** adjacent busy class (`!isBusy(prevSlot) && !isBusy(nextSlot)`).
8. **Clamp & Tier:**
   - `staminaScore = Math.max(0, Math.min(100, score))`
   - `>= 80` -> `'OPTIMAL'`
   - `60..79` -> `'GOOD'`
   - `< 60` -> `'FATIGUING'`

### Tie-Breaking Order for Ranked Slots
1. Higher `staminaScore` descending.
2. Higher count of members with clean buffers descending.
3. Earlier day index (`Mon` -> `Sat`).
4. Midday preference (closer to `11:00 AM` / `3:00 PM`).

---

## 4. Worked Numerical Examples (Matches Demo Squad)

| Scenario | Day & Window | Triggers Applied | Final Score | Tier |
|---|---|---|---|---|
| **Clean Buffer** | Wed `10:00–11:00 AM` (1h) | Base `100` + `CLEAN_BUFFER (+8)` = `108` -> clamped `100` | **100 / 100** | `OPTIMAL` |
| **Mild Lecture Edge** | Mon `11:00 AM–12:00 PM` (1h) | Base `100` + `POST_LECTURE (-9)` (`prevSlot` = Lec) | **91 / 100** | `OPTIMAL` |
| **Edge Hour Early** | Sat `8:00–9:00 AM` (1h) | Base `100` + `EDGE_HOUR (-6)` + `CLEAN_BUFFER (+8)` = `102` -> `100` (or with Lec at `9`: `100 - 6 - 9 = 85`) | **85–100** | `OPTIMAL` |
| **Lunch Crunch** | Thu `12:00–2:00 PM` (2h) | Base `100` + `LUNCH_OVERLAP (-12)` + `POST_LECTURE (-9)` | **79 / 100** | `GOOD` |
| **Post-Lab Sandwich** | Tue `4:00–5:00 PM` (1h) | Base `100` + `POST_LAB (-18)` + `POST_LECTURE (-9)` + `SANDWICH_TRAP (-15)` + `LONG_STREAK (-12)` | **46 / 100** | `FATIGUING` |

> Notice how clearly **Wed 10–11 AM (`100/100 OPTIMAL`)** outranks **Tue 4–5 PM (`46/100 FATIGUING`)**—making the "avoiding back-to-back fatigue" requirement immediately obvious during a live judge demo.

---

## 5. Algorithm Specifications

### A. `computeHeatmap(members, optionalIds)`
- Filter `required = members.filter(m => !optionalIds.includes(m.id))`.
- If `required.length === 0`, treat all `members` as fallback display group? Better: UI prevents making all members optional (or returns `requiredCount = 0, ratio = 1` safely so no divide-by-zero occurs).
- For each `(day, hour)` cell:
  - Count `freeCount` across `required`.
  - Set `allFree = freeCount === required.length && required.length > 0`.
  - Set `almostFree = required.length >= 2 && freeCount === required.length - 1`.
  - If `almostFree`, attach `singleBlockerName` and `singleBlockerType` (`'lecture' | 'lab'`).

### B. `evaluateWindows(members, duration, optionalIds)`
- Slide `startHour` across `HOURS` where `startHour + duration <= 19` (valid start indices per day: `11 - duration + 1`, so `11` for 1h, `10` for 2h, `9` for 3h).
- Partition all `6 * (12 - duration)` windows:
  - **0 required clashes** -> compute `staminaScore` + `reasons` -> push to `rankedSlots`.
  - **Exactly 1 unique required member clashing** (even across multiple hours of a 2h/3h window!) -> compute:
    - `clashType`: `'lab'` if any clashing hour is `'lab'`, else `'lecture'`.
    - `remainingStamina`: stamina score computed across the `N - 1` free required members.
    - `frictionScore`: `(clashType === 'lecture' ? 10 : 40) + clashHours.length * 10 + (100 - remainingStamina) * 0.25`.
    - Push to `almostFreeSlots`, sorted ascending by `frictionScore` (so a 1h **Lecture** clash with fresh peers always outranks a **Lab** clash!).
  - **`>= 2` required members clashing** -> excluded from both lists (still inspectable in Heatmap & Clash Inspector).

### C. `inspectWindow(members, optionalIds, day, startHour, duration)`
- Evaluates **every** member (both required and optional) for `(day, startHour, duration)`.
- Returns `clashHours`, dominant `status` (`'lab'` > `'lecture'` > `'free'`), `prevSlot`, `nextSlot`, `dailyBusyHours`, and `projectedStreak`.
- Computes `staminaScore` when zero required members clash; `null` otherwise.

---

## 6. Complexity Analysis

- Max team size `M = 6`, days `D = 6`, hours `H = 11`, max window `W = 3`.
- `computeHeatmap`: `O(D * H * M)` = `396` ops.
- `evaluateWindows`: `O(D * H * M * W)` `<= 1,188` ops (`< 0.5 ms` in modern JS engines).
- `inspectWindow`: `O(M * H)` `<= 66` ops.

---

## 7. Planned Vitest Unit Tests (`src/engine/__tests__/scheduler.test.ts`)

| Test Case | Assertion |
|---|---|
| Post-lab > Post-lecture | Window after `lab` scores strictly lower than identical window after `lecture` |
| Sandwich trap | Window busy on both sides triggers `SANDWICH_TRAP (-15)` |
| Long streak | 2h `lab` + 1h meeting + 1h `lecture` triggers `LONG_STREAK (-12)` |
| Lunch protection | 12–2 PM overlap (or blocking the only remaining lunch hour) triggers `LUNCH_OVERLAP (-12)` |
| Clean buffer bonus | Window free before/after for all members gets `CLEAN_BUFFER (+8)` and clamps to `100` |
| Multi-hour sliding windows | `2H` and `3H` windows reject partial overlaps accurately |
| Almost-Free negotiator | 1-clash Lecture window ranks ahead of 1-clash Lab window; 2-clash windows excluded |
| What-If optional toggle | Adding blocking member to `optionalMemberIds` moves window from `almostFreeSlots` into `rankedSlots` |
| Offline parser | Day ranges, slash lists, 12h/24h times, Lecture vs Lab keywords |
| Share codec | Round-trip preserves grids/names/colors/optionalIds; rejects malformed/oversized hashes |
| `.ics` export | Valid `BEGIN:VCALENDAR` / `BEGIN:VEVENT` / `DTSTART` / `DTEND` / `END:VCALENDAR` with CRLF endings |
