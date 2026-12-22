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
  color: string;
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
  delta: number;
  affectedMembers: string[];
}

export interface MemberWindowDetail {
  memberId: string;
  memberName: string;
  color: string;
  isOptional: boolean;
  status: SlotStatus;
  clashHours: HourSlot[];
  prevSlot: SlotStatus | null;
  nextSlot: SlotStatus | null;
  dailyBusyHours: number;
  projectedStreak: number;
}

export interface CandidateWindow {
  id: string;
  day: DayKey;
  startHour: HourSlot;
  endHour: number;
  duration: MeetingDuration;
  freeCount: number;
  requiredCount: number;
  staminaScore: number;
  tier: SlotTier;
  reasons: ScoringReason[];
  blockingMember?: {
    id: string;
    name: string;
    clashType: 'lecture' | 'lab';
    clashHours: HourSlot[];
  };
  frictionScore?: number;
}

export interface HeatmapCell {
  day: DayKey;
  hour: HourSlot;
  freeCount: number;
  requiredCount: number;
  ratio: number;
  allFree: boolean;
  almostFree: boolean;
  singleBlockerName?: string;
  singleBlockerType?: 'lecture' | 'lab';
}

export interface ClashDetail {
  day: DayKey;
  startHour: HourSlot;
  endHour: number;
  duration: MeetingDuration;
  staminaScore: number | null;
  tier: SlotTier | null;
  reasons: ScoringReason[];
  memberDetails: MemberWindowDetail[];
}

export interface ParsedSlotEntry {
  day: DayKey;
  startHour: HourSlot;
  endHour: number;
  type: 'lecture' | 'lab';
  label?: string;
}

export interface AppSnapshot {
  members: TeamMember[];
  duration: MeetingDuration;
  optionalMemberIds: string[];
}

export interface SelectedWindowRef {
  day: DayKey;
  startHour: HourSlot;
}

export interface SharePayload {
  v: 1;
  d: MeetingDuration;
  opt: number[];
  m: Array<{
    n: string;
    c: string;
    g: string;
  }>;
}
