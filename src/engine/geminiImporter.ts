import { GoogleGenAI } from '@google/genai';
import { DAYS } from '../constants/schedule';
import type { DayKey, HourSlot, ParsedSlotEntry } from '../types/schedule';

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

export function sanitizeParsedSlots(rawSlots: unknown): ParsedSlotEntry[] {
  if (!Array.isArray(rawSlots)) return [];
  const validDays = new Set<string>(DAYS);
  const seen = new Set<string>();
  const clean: ParsedSlotEntry[] = [];

  for (const item of rawSlots) {
    if (!item || typeof item !== 'object') continue;
    const entry = item as Record<string, unknown>;
    const day = typeof entry.day === 'string' ? entry.day.trim() : '';
    if (!validDays.has(day)) continue;

    const startRaw = Number(entry.startHour);
    const endRaw = Number(entry.endHour);
    if (!Number.isFinite(startRaw) || !Number.isFinite(endRaw)) continue;

    const startHour = Math.max(8, Math.min(18, Math.floor(startRaw)));
    const endHour = Math.max(9, Math.min(19, Math.ceil(endRaw)));
    if (endHour <= startHour) continue;

    const type: 'lecture' | 'lab' = entry.type === 'lab' ? 'lab' : 'lecture';
    const label =
      typeof entry.label === 'string' && entry.label.trim().length > 0
        ? entry.label.trim().slice(0, 24)
        : undefined;

    const dedupeKey = `${day}-${startHour}-${endHour}-${type}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    clean.push({
      day: day as DayKey,
      startHour: startHour as HourSlot,
      endHour,
      type,
      label,
    });
  }

  return clean;
}

export async function extractTimetableWithGemini(params: {
  apiKey: string;
  text?: string;
  image?: { base64: string; mimeType: 'image/png' | 'image/jpeg' | 'image/webp' };
}): Promise<ParsedSlotEntry[]> {
  const ai = new GoogleGenAI({ apiKey: params.apiKey.trim() });

  const inputParts: Array<
    | { type: 'text'; text: string }
    | { type: 'image'; data: string; mime_type: string }
  > = [
    {
      type: 'text',
      text: params.text
        ? `${EXTRACTION_PROMPT}\n\nTimetable notes:\n${params.text}`
        : EXTRACTION_PROMPT,
    },
  ];

  if (params.image) {
    inputParts.push({
      type: 'image',
      data: params.image.base64,
      mime_type: params.image.mimeType,
    });
  }

  const interaction = await ai.interactions.create({
    model: 'gemini-3.8-flash',
    input: inputParts,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: TIMETABLE_SCHEMA,
    },
  });

  const textOutput = interaction.output_text ?? '{"slots":[]}';
  const parsed = JSON.parse(textOutput) as { slots?: unknown };
  return sanitizeParsedSlots(parsed.slots);
}
