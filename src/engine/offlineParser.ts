import { DAYS } from '../constants/schedule';
import type { DayKey, HourSlot, ParsedSlotEntry } from '../types/schedule';

const DAY_ALIAS: Record<string, DayKey | 'Sun'> = {
  mon: 'Mon',
  monday: 'Mon',
  tue: 'Tue',
  tues: 'Tue',
  tuesday: 'Tue',
  wed: 'Wed',
  wednesday: 'Wed',
  thu: 'Thu',
  thur: 'Thu',
  thurs: 'Thu',
  thursday: 'Thu',
  fri: 'Fri',
  friday: 'Fri',
  sat: 'Sat',
  saturday: 'Sat',
  sun: 'Sun',
  sunday: 'Sun',
};

const LAB_KEYWORD_RE = /\b(lab|labs|practical|prac|workshop|studio|project)\b/i;
const DAY_TOKEN_RE =
  /\b(mon(?:day)?|tue(?:s|sday)?|wed(?:nesday)?|thu(?:r|rs|rsday)?|fri(?:day)?|sat(?:urday)?|sun(?:day)?)\b/gi;
const DAY_RANGE_RE =
  /\b(mon(?:day)?|tue(?:s|sday)?|wed(?:nesday)?|thu(?:r|rs|rsday)?|fri(?:day)?|sat(?:urday)?)\s*(?:-|to)\s*(mon(?:day)?|tue(?:s|sday)?|wed(?:nesday)?|thu(?:r|rs|rsday)?|fri(?:day)?|sat(?:urday)?)\b/gi;
const TIME_RANGE_RE =
  /(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\s*(?:-|to|\u2013|\u2014)\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i;

function normalizeHour(
  hourRaw: number,
  minuteRaw: number,
  meridiem: string | undefined,
  isEnd: boolean
): number {
  let h = hourRaw;
  const mer = meridiem?.toLowerCase();

  if (mer === 'pm' && h < 12) h += 12;
  else if (mer === 'am' && h === 12) h = 0;
  else if (!mer && h >= 1 && h <= 7) {
    // Academic heuristic: bare hours 1..7 represent afternoon 1 PM - 7 PM
    h += 12;
  }

  if (isEnd && minuteRaw > 0) h += 1;
  return h;
}

function extractDays(segment: string): { days: DayKey[]; skippedSunday: boolean } {
  const found = new Set<DayKey>();
  let skippedSunday = false;

  const rangeMatches = [...segment.matchAll(DAY_RANGE_RE)];
  for (const match of rangeMatches) {
    const startKey = DAY_ALIAS[match[1].toLowerCase()];
    const endKey = DAY_ALIAS[match[2].toLowerCase()];
    if (startKey && startKey !== 'Sun' && endKey && endKey !== 'Sun') {
      const s = DAYS.indexOf(startKey);
      const e = DAYS.indexOf(endKey);
      if (s !== -1 && e !== -1 && s <= e) {
        for (let i = s; i <= e; i += 1) found.add(DAYS[i]);
      }
    }
  }

  const tokenMatches = [...segment.matchAll(DAY_TOKEN_RE)];
  for (const match of tokenMatches) {
    const mapped = DAY_ALIAS[match[1].toLowerCase()];
    if (mapped === 'Sun') skippedSunday = true;
    else if (mapped) found.add(mapped);
  }

  return {
    days: DAYS.filter((d) => found.has(d)),
    skippedSunday,
  };
}

function cleanLabel(line: string, timeMatch: string): string | undefined {
  const stripped = line
    .replace(DAY_RANGE_RE, ' ')
    .replace(DAY_TOKEN_RE, ' ')
    .replace(timeMatch, ' ')
    .replace(/[\/,;:-]+/g, ' ')
    .replace(/\b(lecture|lec|class|tutorial|tut)\b/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!stripped) return undefined;
  return stripped.slice(0, 24);
}

export function parseTimetableTextOffline(input: string): {
  slots: ParsedSlotEntry[];
  warnings: string[];
} {
  const slots: ParsedSlotEntry[] = [];
  const warnings: string[] = [];
  const seen = new Set<string>();

  // Split by newline or semicolon, or comma followed by a day keyword
  const segments = input
    .split(/[\r\n;]+|,\s*(?=(?:mon|tue|wed|thu|fri|sat|sun)\b)/i)
    .map((s) => s.trim())
    .filter(Boolean);

  for (const line of segments) {
    const { days, skippedSunday } = extractDays(line);
    if (days.length === 0) {
      if (skippedSunday) {
        warnings.push(`Skipped Sunday entry: "${line}"`);
      } else {
        warnings.push(`No valid day found in: "${line}"`);
      }
      continue;
    }

    const timeMatch = line.match(TIME_RANGE_RE);
    if (!timeMatch) {
      warnings.push(`No valid time range found in: "${line}"`);
      continue;
    }

    const startRaw = Number(timeMatch[1]);
    const startMin = timeMatch[2] ? Number(timeMatch[2]) : 0;
    const startMer = timeMatch[3];
    const endRaw = Number(timeMatch[4]);
    const endMin = timeMatch[5] ? Number(timeMatch[5]) : 0;
    const endMer = timeMatch[6];

    let startHour = normalizeHour(startRaw, startMin, startMer, false);
    let endHour = normalizeHour(endRaw, endMin, endMer ?? (startMer?.toLowerCase() === 'pm' ? 'pm' : undefined), true);

    // Handle cross-noon shorthand like "11-2" -> 11:00 to 14:00
    if (endHour <= startHour && !endMer && endRaw >= 1 && endRaw <= 7) {
      endHour = endRaw + 12 + (endMin > 0 ? 1 : 0);
    }

    const clampedStart = Math.max(8, Math.min(18, startHour));
    const clampedEnd = Math.max(9, Math.min(19, endHour));

    if (clampedEnd <= clampedStart) {
      warnings.push(`Ignored invalid time range in: "${line}"`);
      continue;
    }

    const type: 'lecture' | 'lab' = LAB_KEYWORD_RE.test(line) ? 'lab' : 'lecture';
    const label = cleanLabel(line, timeMatch[0]);

    for (const day of days) {
      const key = `${day}-${clampedStart}-${clampedEnd}-${type}`;
      if (seen.has(key)) continue;
      seen.add(key);
      slots.push({
        day,
        startHour: clampedStart as HourSlot,
        endHour: clampedEnd,
        type,
        label,
      });
    }
  }

  return { slots, warnings };
}
