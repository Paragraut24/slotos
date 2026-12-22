# SlotOS — Gemini AI Importer, Offline Parser & Zero-DB Sharing

**Parent Index:** [README.md](./README.md) • **Related:** [PRD.md](./PRD.md) | [TRD.md](./TRD.md) | [SCHEDULING_ENGINE.md](./SCHEDULING_ENGINE.md)

---

## 1. Gemini AI Timetable Importer (`src/engine/geminiImporter.ts`)

### SDK & API Compliance
- Package: **`@google/genai`** (current Google Gen AI TypeScript SDK).
- API: **Interactions API** (`ai.interactions.create`).
- Model: **`gemini-3.8-flash`** (fast multimodal structured extraction for timetable photos, screenshots, and messy text).
- Output format: May 2026 `response_format` schema (`{ type: 'text', mime_type: 'application/json', schema }`), reading **`interaction.output_text`**.
- **Do NOT** use legacy `@google/generative-ai`, `response_mime_type`, or deprecated models (`gemini-1.5-*`, `gemini-2.5-pro`).

### TypeScript Integration Contract

```ts
import { GoogleGenAI } from '@google/genai';
import type { ParsedSlotEntry } from '../types/schedule';

const TIMETABLE_SCHEMA = {
  type: 'object',
  properties: {
    slots: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          day: { type: 'string', enum: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] },
          startHour: { type: 'integer', minimum: 8, maximum: 18 },
          endHour: { type: 'integer', minimum: 9, maximum: 19 },
          type: { type: 'string', enum: ['lecture', 'lab'] },
          label: { type: 'string' },
        },
        required: ['day', 'startHour', 'endHour', 'type'],
      },
    },
  },
  required: ['slots'],
};

const EXTRACTION_PROMPT = [
  'Extract all busy class, lecture, tutorial, and lab blocks from this weekly timetable.',
  'Map days strictly to Mon, Tue, Wed, Thu, Fri, Sat.',
  'Use 24-hour integer hours rounded to covering slots within 8..19 (8 AM to 7 PM).',
  'Classify practicals, labs, workshops, and studio blocks as "lab"; all others as "lecture".',
  'Ignore lunch breaks, free periods, and Sundays.',
].join(' ');

export async function extractTimetableWithGemini(params: {
  apiKey: string;
  text?: string;
  image?: { base64: string; mimeType: 'image/png' | 'image/jpeg' | 'image/webp' };
}): Promise<ParsedSlotEntry[]> {
  const ai = new GoogleGenAI({ apiKey: params.apiKey });

  const input: Array<
    | { type: 'text'; text: string }
    | { type: 'image'; data: string; mime_type: string }
  > = [
    {
      type: 'text',
      text: params.text ? `${EXTRACTION_PROMPT}\n\nNotes:\n${params.text}` : EXTRACTION_PROMPT,
    },
  ];

  if (params.image) {
    input.push({
      type: 'image',
      data: params.image.base64,
      mime_type: params.image.mimeType,
    });
  }

  const interaction = await ai.interactions.create({
    model: 'gemini-3.8-flash',
    input,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: TIMETABLE_SCHEMA,
    },
  });

  const raw = JSON.parse(interaction.output_text || '{"slots":[]}');
  return sanitizeParsedSlots(raw?.slots);
}
```

### Privacy & Post-Parse Sanitization
1. API key is read from **`sessionStorage.getItem('slotos:gemini_key')`** — cleared automatically when the tab closes, never written to `localStorage`, and never included in share links.
2. `sanitizeParsedSlots(list)`:
   - Verifies `day` is in `DAYS`.
   - Clamps `startHour` to `8..18` and `endHour` to `9..19`, dropping entries where `endHour <= startHour`.
   - Forces `type` to `'lab'` or `'lecture'`.
   - Truncates optional `label` to `24` chars and deduplicates identical `(day, startHour, endHour, type)` entries.
3. User always reviews extracted rows inside `AiImportModal` before clicking **Merge** (keeps existing busy cells) or **Replace** (wipes member grid first).
4. Graceful errors: clear user-facing alerts for invalid key (401/403), quota limit (429), image too large (`> 5 MB`), or network failure — suggesting the built-in offline text parser as an instant fallback.

---

## 2. Deterministic Offline Text Parser (`src/engine/offlineParser.ts`)

Works **100% locally with zero API key** so anyone can paste quick schedules and import them in milliseconds.

### Supported Input Patterns
- **Slash / comma day lists:** `Mon/Wed/Fri 9-11 OS Lec`, `Tue, Thu 2pm-4pm DBMS Lab`
- **Day ranges:** `Mon-Fri 9-10 Math Lecture`, `Mon-Wed 14:00-16:00 Workshop`
- **12-hour & 24-hour times:** `9-11`, `9am-11am`, `2-4` *(academic heuristic: bare hours `1..7` map to PM `13..19`!)*, `14:00-16:00`, `11:00am-12:30pm` *(rounds `endHour` up to `13`)*
- **Type detection:**
  - `'lab'` if text contains `/\b(lab|practical|prac|workshop|studio|project)\b/i`
  - `'lecture'` otherwise (default safe classification)
- **Separators:** Lines separated by newline, semicolon (`;`), or comma when followed by a day name.

### Sample Input (Included as 1-Click Preset in Modal)
```text
Mon/Wed 9-11 OS Lecture
Tue 2-4 DBMS Lab
Thu 10am-12pm CN Lec
Fri 2pm-5pm ML Practical
```

### Edge Cases Handled
- Ignores `Sun` / `Sunday` silently and reports skipped lines in a non-blocking warning banner.
- Rejects inverted ranges (e.g., `11-9`) unless academic PM normalization resolves it cleanly (`11-2` -> `11-14`).
- Clips extracted ranges to `[8, 19]` so no out-of-bounds cell keys are ever generated.

---

## 3. Zero-Backend URL Sharing (`src/engine/shareCodec.ts`)

Uses **`lz-string`** (`compressToEncodedURIComponent` / `decompressFromEncodedURIComponent`) so an entire 6-member weekly schedule fits inside a compact `#s=...` URL fragment with zero database.

### Compact Wire Format (`SharePayload`)
- `v`: schema version (`1`)
- `d`: meeting duration (`1 | 2 | 3`)
- `opt`: array of member indices marked optional (e.g. `[1]` means `m[1]` is optional)
- `m`: array of `2..6` members:
  - `n`: name (max `24` chars)
  - `c`: hex swatch (`#RRGGBB`)
  - `g`: **66-character flat string** ordered `Mon 8..18, Tue 8..18, ..., Sat 8..18`:
    - `'0'` = `'free'`
    - `'1'` = `'lecture'`
    - `'2'` = `'lab'`

Typical compressed URL size for a full 5-member squad: **~250–380 characters**.

### Defensive Decode Contract
- Reject if hash string length `> 8,192`.
- Reject if decompression returns `null`, JSON parse throws, or `v !== 1`.
- Validate `d` in `[1, 2, 3]`, `2 <= m.length <= 6`, every `g` matches `/^[012]{66}$/`, every `c` matches `/^#[0-9A-Fa-f]{6}$/`.
- On failure, ignore the bad hash gracefully and open the normal Landing Page without crashing.

---

## 4. Calendar `.ics` Export & Copyable Invite (`src/engine/icsExport.ts`)

### RFC-5545 `.ics` Download
- Resolves the **next upcoming calendar date** matching `slot.day` (if today is that weekday and `startHour` has already passed, advances 7 days).
- Uses `\r\n` (CRLF) line endings per RFC-5545, escapes commas/semicolons/newlines inside `SUMMARY` and `DESCRIPTION`.
- Includes:
  - `BEGIN:VCALENDAR` / `VERSION:2.0` / `PRODID:-//SlotOS//PRMITR PS-09//EN`
  - `BEGIN:VEVENT` with `UID`, `DTSTAMP`, local `DTSTART`, `DTEND`, `SUMMARY`, `DESCRIPTION` listing attending members & stamina score
  - Triggers clean browser download as `slotos-<day>-<startHour>h.ics`.

### Copyable Team Invite Template (Zero Emojis)
```text
SlotOS Meeting Proposal: Project Sprint Sync
When: Wednesday, 10:00 AM - 11:00 AM (1h)
Stamina Score: 100/100 (OPTIMAL)
Why it works: Clean buffer before and after for all members
Available (5/5): Aarav, Diya, Kabir, Meera, Rohan
```
For an **Almost-Free** slot, appends:
```text
Note: Diya has a Lecture clash (11:00 AM - 12:00 PM) - marked optional in simulation.
```
