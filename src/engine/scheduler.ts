import {
  DAYS,
  EDGE_HOURS,
  FATIGUE_WEIGHTS,
  HOURS,
  LUNCH_HOURS,
  TIER_THRESHOLDS,
} from '../constants/schedule';
import type {
  CandidateWindow,
  ClashDetail,
  DayKey,
  HeatmapCell,
  HourSlot,
  MeetingDuration,
  MemberWindowDetail,
  ScoringReason,
  SlotStatus,
  SlotTier,
  TeamMember,
} from '../types/schedule';

function isBusy(status: SlotStatus | null): boolean {
  return status === 'lecture' || status === 'lab';
}

function getSlot(member: TeamMember, day: DayKey, hour: number): SlotStatus | null {
  if (hour < 8 || hour > 18) return null;
  return member.grid[day][hour as HourSlot];
}

function getTier(score: number): SlotTier {
  if (score >= TIER_THRESHOLDS.OPTIMAL) return 'OPTIMAL';
  if (score >= TIER_THRESHOLDS.GOOD) return 'GOOD';
  return 'FATIGUING';
}

function countDailyBusyHours(member: TeamMember, day: DayKey): number {
  let count = 0;
  for (const h of HOURS) {
    if (isBusy(member.grid[day][h])) count += 1;
  }
  return count;
}

function computeProjectedStreak(
  member: TeamMember,
  day: DayKey,
  startHour: number,
  duration: number
): number {
  const endHour = startHour + duration;
  let left = 0;
  for (let h = startHour - 1; h >= 8; h -= 1) {
    if (isBusy(getSlot(member, day, h))) left += 1;
    else break;
  }
  let right = 0;
  for (let h = endHour; h <= 18; h += 1) {
    if (isBusy(getSlot(member, day, h))) right += 1;
    else break;
  }
  return left + duration + right;
}

function scoreGroupForWindow(
  group: TeamMember[],
  day: DayKey,
  startHour: HourSlot,
  duration: MeetingDuration
): { score: number; reasons: ScoringReason[]; cleanBufferCount: number } {
  const endHour = startHour + duration;
  const reasons: ScoringReason[] = [];
  let score: number = FATIGUE_WEIGHTS.BASE_SCORE;

  const postLabMembers: string[] = [];
  const postLecMembers: string[] = [];
  const sandwichMembers: string[] = [];
  const streakMembers: string[] = [];
  const lunchBlockedMembers: string[] = [];
  let cleanBufferCount = 0;

  const covers12 = startHour <= 12 && endHour > 12;
  const covers13 = startHour <= 13 && endHour > 13;

  for (const member of group) {
    const prev = getSlot(member, day, startHour - 1);
    const next = getSlot(member, day, endHour);
    const busyPrev = isBusy(prev);
    const busyNext = isBusy(next);

    if (prev === 'lab' || next === 'lab') {
      postLabMembers.push(member.name);
    }
    if (prev === 'lecture' || next === 'lecture') {
      postLecMembers.push(member.name);
    }
    if (busyPrev && busyNext) {
      sandwichMembers.push(member.name);
    }
    if (!busyPrev && !busyNext) {
      cleanBufferCount += 1;
    }

    const streak = computeProjectedStreak(member, day, startHour, duration);
    const dailyBusy = countDailyBusyHours(member, day);
    if (streak >= 4 || dailyBusy >= 5) {
      streakMembers.push(member.name);
    }

    if (covers12 && covers13) {
      lunchBlockedMembers.push(member.name);
    } else if (covers12 && isBusy(getSlot(member, day, LUNCH_HOURS[1]))) {
      lunchBlockedMembers.push(member.name);
    } else if (covers13 && isBusy(getSlot(member, day, LUNCH_HOURS[0]))) {
      lunchBlockedMembers.push(member.name);
    }
  }

  if (postLabMembers.length > 0) {
    score += FATIGUE_WEIGHTS.POST_LAB_ADJACENCY;
    reasons.push({
      code: 'POST_LAB',
      label: 'Adjacent to lab',
      delta: FATIGUE_WEIGHTS.POST_LAB_ADJACENCY,
      affectedMembers: postLabMembers,
    });
  }
  if (postLecMembers.length > 0) {
    score += FATIGUE_WEIGHTS.POST_LECTURE_ADJACENCY;
    reasons.push({
      code: 'POST_LECTURE',
      label: 'Adjacent to lecture',
      delta: FATIGUE_WEIGHTS.POST_LECTURE_ADJACENCY,
      affectedMembers: postLecMembers,
    });
  }
  if (sandwichMembers.length > 0) {
    score += FATIGUE_WEIGHTS.SANDWICH_TRAP;
    reasons.push({
      code: 'SANDWICH_TRAP',
      label: 'Sandwich trap',
      delta: FATIGUE_WEIGHTS.SANDWICH_TRAP,
      affectedMembers: sandwichMembers,
    });
  }
  if (streakMembers.length > 0) {
    score += FATIGUE_WEIGHTS.LONG_STREAK;
    reasons.push({
      code: 'LONG_STREAK',
      label: '4h+ streak / heavy day',
      delta: FATIGUE_WEIGHTS.LONG_STREAK,
      affectedMembers: streakMembers,
    });
  }
  if (lunchBlockedMembers.length > 0) {
    score += FATIGUE_WEIGHTS.LUNCH_OVERLAP;
    reasons.push({
      code: 'LUNCH_OVERLAP',
      label: 'No lunch break (12-2 PM)',
      delta: FATIGUE_WEIGHTS.LUNCH_OVERLAP,
      affectedMembers: lunchBlockedMembers,
    });
  }
  if (startHour === EDGE_HOURS[0] || endHour === EDGE_HOURS[1] + 1) {
    score += FATIGUE_WEIGHTS.EDGE_HOUR;
    reasons.push({
      code: 'EDGE_HOUR',
      label: startHour === EDGE_HOURS[0] ? 'Early 8 AM edge' : 'Late 6 PM edge',
      delta: FATIGUE_WEIGHTS.EDGE_HOUR,
      affectedMembers: group.map((m) => m.name),
    });
  }
  if (group.length > 0 && cleanBufferCount === group.length) {
    score += FATIGUE_WEIGHTS.CLEAN_BUFFER_BONUS;
    reasons.push({
      code: 'CLEAN_BUFFER',
      label: 'Clean buffer for all',
      delta: FATIGUE_WEIGHTS.CLEAN_BUFFER_BONUS,
      affectedMembers: group.map((m) => m.name),
    });
  }

  return {
    score: Math.max(0, Math.min(100, Math.round(score))),
    reasons,
    cleanBufferCount,
  };
}

export function computeHeatmap(
  members: TeamMember[],
  optionalMemberIds: string[]
): HeatmapCell[] {
  const optSet = new Set(optionalMemberIds);
  const required = members.filter((m) => !optSet.has(m.id));
  const cells: HeatmapCell[] = [];

  for (const day of DAYS) {
    for (const hour of HOURS) {
      let freeCount = 0;
      let lastBlocker: { name: string; type: 'lecture' | 'lab' } | undefined;

      for (const member of required) {
        const status = member.grid[day][hour];
        if (status === 'free') freeCount += 1;
        else lastBlocker = { name: member.name, type: status };
      }

      const requiredCount = required.length;
      const allFree = requiredCount > 0 && freeCount === requiredCount;
      const almostFree = requiredCount >= 2 && freeCount === requiredCount - 1;

      cells.push({
        day,
        hour,
        freeCount,
        requiredCount,
        ratio: requiredCount === 0 ? 1 : freeCount / requiredCount,
        allFree,
        almostFree,
        singleBlockerName: almostFree ? lastBlocker?.name : undefined,
        singleBlockerType: almostFree ? lastBlocker?.type : undefined,
      });
    }
  }

  return cells;
}

export function evaluateWindows(
  members: TeamMember[],
  duration: MeetingDuration,
  optionalMemberIds: string[]
): { rankedSlots: CandidateWindow[]; almostFreeSlots: CandidateWindow[] } {
  const optSet = new Set(optionalMemberIds);
  const required = members.filter((m) => !optSet.has(m.id));
  const rankedWithMeta: Array<{ window: CandidateWindow; cleanBuffers: number; dayIdx: number }> = [];
  const almostFreeSlots: CandidateWindow[] = [];

  if (required.length === 0) {
    return { rankedSlots: [], almostFreeSlots: [] };
  }

  for (let dayIdx = 0; dayIdx < DAYS.length; dayIdx += 1) {
    const day = DAYS[dayIdx];
    for (const startHour of HOURS) {
      const endHour = startHour + duration;
      if (endHour > 19) continue;

      const blockers: Array<{ member: TeamMember; hours: HourSlot[]; type: 'lecture' | 'lab' }> = [];

      for (const member of required) {
        const clashHours: HourSlot[] = [];
        let hasLab = false;
        for (let h = startHour; h < endHour; h += 1) {
          const st = member.grid[day][h as HourSlot];
          if (st !== 'free') {
            clashHours.push(h as HourSlot);
            if (st === 'lab') hasLab = true;
          }
        }
        if (clashHours.length > 0) {
          blockers.push({ member, hours: clashHours, type: hasLab ? 'lab' : 'lecture' });
        }
      }

      const id = `${day}-${startHour}-${duration}`;

      if (blockers.length === 0) {
        const { score, reasons, cleanBufferCount } = scoreGroupForWindow(
          required,
          day,
          startHour,
          duration
        );
        rankedWithMeta.push({
          window: {
            id,
            day,
            startHour,
            endHour,
            duration,
            freeCount: required.length,
            requiredCount: required.length,
            staminaScore: score,
            tier: getTier(score),
            reasons,
          },
          cleanBuffers: cleanBufferCount,
          dayIdx,
        });
      } else if (blockers.length === 1 && required.length >= 2) {
        const blocker = blockers[0];
        const remaining = required.filter((m) => m.id !== blocker.member.id);
        const { score, reasons } = scoreGroupForWindow(remaining, day, startHour, duration);
        const frictionScore =
          (blocker.type === 'lecture' ? 10 : 40) +
          blocker.hours.length * 10 +
          (100 - score) * 0.25;

        almostFreeSlots.push({
          id,
          day,
          startHour,
          endHour,
          duration,
          freeCount: remaining.length,
          requiredCount: required.length,
          staminaScore: score,
          tier: getTier(score),
          reasons,
          blockingMember: {
            id: blocker.member.id,
            name: blocker.member.name,
            clashType: blocker.type,
            clashHours: blocker.hours,
          },
          frictionScore: Math.round(frictionScore * 10) / 10,
        });
      }
    }
  }

  rankedWithMeta.sort((a, b) => {
    if (b.window.staminaScore !== a.window.staminaScore) {
      return b.window.staminaScore - a.window.staminaScore;
    }
    if (b.cleanBuffers !== a.cleanBuffers) {
      return b.cleanBuffers - a.cleanBuffers;
    }
    if (a.dayIdx !== b.dayIdx) return a.dayIdx - b.dayIdx;
    const midA = Math.min(
      Math.abs(a.window.startHour - 11),
      Math.abs(a.window.startHour - 15)
    );
    const midB = Math.min(
      Math.abs(b.window.startHour - 11),
      Math.abs(b.window.startHour - 15)
    );
    return midA - midB;
  });

  almostFreeSlots.sort((a, b) => {
    const fa = a.frictionScore ?? 999;
    const fb = b.frictionScore ?? 999;
    if (fa !== fb) return fa - fb;
    return b.staminaScore - a.staminaScore;
  });

  return {
    rankedSlots: rankedWithMeta.map((item) => item.window),
    almostFreeSlots,
  };
}

export function inspectWindow(
  members: TeamMember[],
  optionalMemberIds: string[],
  day: DayKey,
  startHour: HourSlot,
  duration: MeetingDuration
): ClashDetail {
  const clampedStart = Math.min(startHour, 19 - duration) as HourSlot;
  const endHour = clampedStart + duration;
  const optSet = new Set(optionalMemberIds);

  const memberDetails: MemberWindowDetail[] = members.map((member) => {
    const clashHours: HourSlot[] = [];
    let hasLab = false;
    for (let h = clampedStart; h < endHour; h += 1) {
      const st = member.grid[day][h as HourSlot];
      if (st !== 'free') {
        clashHours.push(h as HourSlot);
        if (st === 'lab') hasLab = true;
      }
    }

    const status: SlotStatus =
      clashHours.length === 0 ? 'free' : hasLab ? 'lab' : 'lecture';

    return {
      memberId: member.id,
      memberName: member.name,
      color: member.color,
      isOptional: optSet.has(member.id),
      status,
      clashHours,
      prevSlot: getSlot(member, day, clampedStart - 1),
      nextSlot: getSlot(member, day, endHour),
      dailyBusyHours: countDailyBusyHours(member, day),
      projectedStreak: computeProjectedStreak(member, day, clampedStart, duration),
    };
  });

  const required = members.filter((m) => !optSet.has(m.id));
  const hasRequiredClash = memberDetails.some(
    (detail) => !detail.isOptional && detail.clashHours.length > 0
  );

  if (required.length === 0 || hasRequiredClash) {
    return {
      day,
      startHour: clampedStart,
      endHour,
      duration,
      staminaScore: null,
      tier: null,
      reasons: [],
      memberDetails,
    };
  }

  const { score, reasons } = scoreGroupForWindow(required, day, clampedStart, duration);
  return {
    day,
    startHour: clampedStart,
    endHour,
    duration,
    staminaScore: score,
    tier: getTier(score),
    reasons,
    memberDetails,
  };
}
