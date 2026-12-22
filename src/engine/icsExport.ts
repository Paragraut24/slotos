import { DAY_FULL_NAMES, DAYS, formatHour, formatWindowRange } from '../constants/schedule';
import type { CandidateWindow, DayKey, TeamMember } from '../types/schedule';

const JS_DAY_INDEX: Record<DayKey, number> = {
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

function getNextOccurrence(day: DayKey, startHour: number, now: Date = new Date()): Date {
  const targetDow = JS_DAY_INDEX[day];
  const currentDow = now.getDay();
  let diff = (targetDow - currentDow + 7) % 7;

  const candidate = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + diff,
    startHour,
    0,
    0,
    0
  );

  if (diff === 0 && candidate.getTime() <= now.getTime()) {
    diff = 7;
    candidate.setDate(candidate.getDate() + 7);
  }
  return candidate;
}

function formatIcsLocal(date: Date): string {
  return (
    `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}` +
    `T${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`
  );
}

function formatIcsUtcStamp(date: Date): string {
  return (
    `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}` +
    `T${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}${pad(date.getUTCSeconds())}Z`
  );
}

export function buildIcsContent(
  slot: CandidateWindow,
  members: TeamMember[],
  title: string,
  optionalMemberIds: string[] = [],
  now: Date = new Date()
): string {
  const safeTitle = title.trim() || 'Team Project Sync';
  const start = getNextOccurrence(slot.day, slot.startHour, now);
  const end = new Date(start.getTime());
  end.setHours(slot.endHour, 0, 0, 0);

  const optSet = new Set(optionalMemberIds);
  const attendees = members
    .filter((m) => !optSet.has(m.id))
    .map((m) => m.name)
    .join(', ');

  const reasonSummary =
    slot.reasons.length > 0
      ? slot.reasons.map((r) => `${r.label} (${r.delta >= 0 ? '+' : ''}${r.delta})`).join(', ')
      : 'No fatigue flags';

  const descParts = [
    `Scheduled via SlotOS (Stamina Score: ${slot.staminaScore}/100 - ${slot.tier})`,
    `Available: ${attendees}`,
    `Notes: ${reasonSummary}`,
  ];
  if (slot.blockingMember) {
    descParts.push(
      `Clash note: ${slot.blockingMember.name} has a ${slot.blockingMember.clashType} block.`
    );
  }

  const dayIndex = DAYS.indexOf(slot.day);
  const uid = `slotos-${dayIndex}-${slot.startHour}-${slot.duration}-${start.getTime()}@slotos.local`;

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//SlotOS//PRMITR PS-09//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${formatIcsUtcStamp(now)}`,
    `DTSTART:${formatIcsLocal(start)}`,
    `DTEND:${formatIcsLocal(end)}`,
    `SUMMARY:${escapeIcsText(safeTitle)}`,
    `DESCRIPTION:${escapeIcsText(descParts.join('\n'))}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  return `${lines.join('\r\n')}\r\n`;
}

export function downloadIcsFile(
  slot: CandidateWindow,
  members: TeamMember[],
  title: string,
  optionalMemberIds: string[] = []
): void {
  const content = buildIcsContent(slot, members, title, optionalMemberIds);
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `slotos-${slot.day.toLowerCase()}-${slot.startHour}h.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function formatInviteText(
  slot: CandidateWindow,
  members: TeamMember[],
  title: string,
  optionalMemberIds: string[] = []
): string {
  const safeTitle = title.trim() || 'Project Sprint Sync';
  const optSet = new Set(optionalMemberIds);
  const requiredNames = members
    .filter((m) => !optSet.has(m.id))
    .filter((m) => m.id !== slot.blockingMember?.id)
    .map((m) => m.name);

  const why =
    slot.reasons.length > 0
      ? slot.reasons.map((r) => r.label).join(', ')
      : 'Conflict-free common slot';

  const lines = [
    `SlotOS Meeting Proposal: ${safeTitle}`,
    `When: ${DAY_FULL_NAMES[slot.day]}, ${formatWindowRange(slot.startHour, slot.endHour)} (${slot.duration}h)`,
    `Stamina Score: ${slot.staminaScore}/100 (${slot.tier})`,
    `Why it works: ${why}`,
    `Available (${slot.freeCount}/${slot.requiredCount}): ${requiredNames.join(', ')}`,
  ];

  if (slot.blockingMember) {
    const first = slot.blockingMember.clashHours[0];
    const last = slot.blockingMember.clashHours[slot.blockingMember.clashHours.length - 1] + 1;
    const typeLabel = slot.blockingMember.clashType === 'lab' ? 'Lab' : 'Lecture';
    lines.push(
      `Note: ${slot.blockingMember.name} has a ${typeLabel} clash (${formatHour(first)} - ${formatHour(last)}).`
    );
  }

  return lines.join('\n');
}
