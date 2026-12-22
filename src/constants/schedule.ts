import type {
  DayKey,
  HourSlot,
  MeetingDuration,
  MemberGrid,
  SlotStatus,
  TeamMember,
} from '../types/schedule';

export const DAYS: DayKey[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const DAY_FULL_NAMES: Record<DayKey, string> = {
  Mon: 'Monday',
  Tue: 'Tuesday',
  Wed: 'Wednesday',
  Thu: 'Thursday',
  Fri: 'Friday',
  Sat: 'Saturday',
};

export const HOURS: HourSlot[] = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18];

export const MEETING_DURATIONS: MeetingDuration[] = [1, 2, 3];
export const LUNCH_HOURS: HourSlot[] = [12, 13];
export const EDGE_HOURS: HourSlot[] = [8, 18];

export const MIN_MEMBERS = 2;
export const MAX_MEMBERS = 6;
export const MAX_HISTORY = 30;
export const MAX_NAME_LENGTH = 24;
export const MAX_SHARE_HASH_LENGTH = 8192;

export const STORAGE_KEY = 'slotos:state:v1';
export const SESSION_GEMINI_KEY = 'slotos:gemini_key';

export const MEMBER_COLORS: string[] = [
  '#2563EB',
  '#0D9488',
  '#D97706',
  '#7C3AED',
  '#DC2626',
  '#4F46E5',
];

const MEMBER_TINTS: Record<string, string> = {
  '#2563EB': '#EFF6FF',
  '#0D9488': '#F0FDFA',
  '#D97706': '#FFFBEB',
  '#7C3AED': '#F5F3FF',
  '#DC2626': '#FEF2F2',
  '#4F46E5': '#EEF2FF',
};

export function getMemberTint(color: string): string {
  return MEMBER_TINTS[color.toUpperCase()] ?? MEMBER_TINTS[color] ?? '#F0EFEA';
}

export const FATIGUE_WEIGHTS = {
  BASE_SCORE: 100,
  POST_LAB_ADJACENCY: -18,
  POST_LECTURE_ADJACENCY: -9,
  SANDWICH_TRAP: -15,
  LONG_STREAK: -12,
  LUNCH_OVERLAP: -12,
  EDGE_HOUR: -6,
  CLEAN_BUFFER_BONUS: 8,
} as const;

export const TIER_THRESHOLDS = {
  OPTIMAL: 80,
  GOOD: 60,
} as const;

export function formatHour(hour: number): string {
  const normalized = Math.floor(hour);
  if (normalized === 0 || normalized === 24) return '12 AM';
  if (normalized === 12) return '12 PM';
  if (normalized < 12) return `${normalized} AM`;
  return `${normalized - 12} PM`;
}

export function formatHourShort(hour: number): string {
  if (hour === 12) return '12P';
  if (hour < 12) return `${hour}A`;
  return `${hour - 12}P`;
}

export function formatWindowRange(startHour: number, endHour: number): string {
  return `${formatHour(startHour)} - ${formatHour(endHour)}`;
}

export function createEmptyGrid(): MemberGrid {
  const grid = {} as MemberGrid;
  for (const day of DAYS) {
    const dayMap = {} as Record<HourSlot, SlotStatus>;
    for (const hour of HOURS) {
      dayMap[hour] = 'free';
    }
    grid[day] = dayMap;
  }
  return grid;
}

export function createStarterMembers(): TeamMember[] {
  return [
    {
      id: 'member-1',
      name: 'Member 1',
      color: MEMBER_COLORS[0],
      grid: createEmptyGrid(),
    },
    {
      id: 'member-2',
      name: 'Member 2',
      color: MEMBER_COLORS[1],
      grid: createEmptyGrid(),
    },
  ];
}

export function cloneGrid(grid: MemberGrid): MemberGrid {
  const next = {} as MemberGrid;
  for (const day of DAYS) {
    next[day] = { ...grid[day] };
  }
  return next;
}

export function cloneMembers(members: TeamMember[]): TeamMember[] {
  return members.map((member) => ({
    ...member,
    grid: cloneGrid(member.grid),
  }));
}

export function countMemberBusy(member: TeamMember): { lecture: number; lab: number } {
  let lecture = 0;
  let lab = 0;
  for (const day of DAYS) {
    for (const hour of HOURS) {
      const status = member.grid[day][hour];
      if (status === 'lecture') lecture += 1;
      else if (status === 'lab') lab += 1;
    }
  }
  return { lecture, lab };
}

export function isValidHexColor(value: string): boolean {
  return /^#[0-9A-Fa-f]{6}$/.test(value);
}

export function sanitizeName(raw: string, fallback: string): string {
  const trimmed = raw.trim().replace(/\s+/g, ' ').slice(0, MAX_NAME_LENGTH);
  return trimmed.length > 0 ? trimmed : fallback;
}
