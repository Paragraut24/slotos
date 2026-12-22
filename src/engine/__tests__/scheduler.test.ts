import { describe, expect, it } from 'vitest';
import { createEmptyGrid, MEMBER_COLORS } from '../../constants/schedule';
import { buildDemoSquad } from '../../data/demoSquad';
import { buildIcsContent, formatInviteText } from '../icsExport';
import { parseTimetableTextOffline } from '../offlineParser';
import { computeHeatmap, evaluateWindows, inspectWindow } from '../scheduler';
import { decodeStateFromHash, encodeStateToHash } from '../shareCodec';
import type { TeamMember } from '../../types/schedule';

function makeMember(id: string, name: string, colorIdx = 0): TeamMember {
  return { id, name, color: MEMBER_COLORS[colorIdx], grid: createEmptyGrid() };
}

describe('SlotOS Fatigue & Scheduling Engine', () => {
  it('penalizes post-lab adjacency more strictly than post-lecture adjacency', () => {
    const labMember = makeMember('a', 'Aarav', 0);
    labMember.grid.Mon[14] = 'lab';
    const labPeer = makeMember('b', 'Diya', 1);

    const lecMember = makeMember('a', 'Aarav', 0);
    lecMember.grid.Mon[14] = 'lecture';
    const lecPeer = makeMember('b', 'Diya', 1);

    const labEval = evaluateWindows([labMember, labPeer], 1, []);
    const lecEval = evaluateWindows([lecMember, lecPeer], 1, []);

    const afterLab = labEval.rankedSlots.find((w) => w.day === 'Mon' && w.startHour === 15)!;
    const afterLec = lecEval.rankedSlots.find((w) => w.day === 'Mon' && w.startHour === 15)!;

    expect(afterLab.staminaScore).toBeLessThan(afterLec.staminaScore);
    expect(afterLab.reasons.some((r) => r.code === 'POST_LAB')).toBe(true);
    expect(afterLec.reasons.some((r) => r.code === 'POST_LECTURE')).toBe(true);
  });

  it('triggers sandwich trap and long streak penalties on Demo Squad Tue 4-5 PM', () => {
    const squad = buildDemoSquad();
    const { rankedSlots } = evaluateWindows(squad, 1, []);

    const optimal = rankedSlots.find((w) => w.day === 'Wed' && w.startHour === 10)!;
    const fatigued = rankedSlots.find((w) => w.day === 'Tue' && w.startHour === 16)!;

    expect(optimal.staminaScore).toBe(100);
    expect(optimal.tier).toBe('OPTIMAL');
    expect(optimal.reasons.some((r) => r.code === 'CLEAN_BUFFER')).toBe(true);

    expect(fatigued.staminaScore).toBe(46);
    expect(fatigued.tier).toBe('FATIGUING');
    expect(fatigued.reasons.some((r) => r.code === 'POST_LAB')).toBe(true);
    expect(fatigued.reasons.some((r) => r.code === 'POST_LECTURE')).toBe(true);
    expect(fatigued.reasons.some((r) => r.code === 'SANDWICH_TRAP')).toBe(true);
    expect(fatigued.reasons.some((r) => r.code === 'LONG_STREAK')).toBe(true);
  });

  it('applies lunch overlap penalty when window blocks 12-2 PM break', () => {
    const a = makeMember('a', 'Aarav', 0);
    const b = makeMember('b', 'Diya', 1);
    const { rankedSlots } = evaluateWindows([a, b], 2, []);
    const lunch = rankedSlots.find((w) => w.day === 'Mon' && w.startHour === 12)!;

    expect(lunch.reasons.some((r) => r.code === 'LUNCH_OVERLAP')).toBe(true);
  });

  it('handles 2h and 3h multi-hour sliding windows accurately', () => {
    const a = makeMember('a', 'Aarav', 0);
    const b = makeMember('b', 'Diya', 1);
    a.grid.Wed[11] = 'lecture';

    const twoH = evaluateWindows([a, b], 2, []);
    expect(twoH.rankedSlots.some((w) => w.day === 'Wed' && w.startHour === 10)).toBe(false);
    expect(twoH.almostFreeSlots.some((w) => w.day === 'Wed' && w.startHour === 10)).toBe(true);

    const threeH = evaluateWindows([a, b], 3, []);
    expect(threeH.rankedSlots.some((w) => w.day === 'Wed' && w.startHour === 9)).toBe(false);
  });

  it('ranks Almost-Free Lecture clash ahead of Lab clash and excludes 2+ clashes', () => {
    const squad = buildDemoSquad();
    const { almostFreeSlots } = evaluateWindows(squad, 1, []);

    const diyaLec = almostFreeSlots.find((w) => w.day === 'Thu' && w.startHour === 11)!;
    const kabirLab = almostFreeSlots.find((w) => w.day === 'Fri' && w.startHour === 14)!;

    expect(diyaLec.blockingMember?.name).toBe('Diya');
    expect(diyaLec.blockingMember?.clashType).toBe('lecture');
    expect(kabirLab.blockingMember?.name).toBe('Kabir');
    expect(kabirLab.blockingMember?.clashType).toBe('lab');
    expect((diyaLec.frictionScore ?? 999) < (kabirLab.frictionScore ?? 999)).toBe(true);

    // Mon 10 AM has multiple clashes so must NOT appear in almostFreeSlots
    expect(almostFreeSlots.some((w) => w.day === 'Mon' && w.startHour === 10)).toBe(false);
  });

  it('unlocks Almost-Free window when blocking member is toggled optional', () => {
    const squad = buildDemoSquad();
    const before = evaluateWindows(squad, 1, []);
    expect(before.rankedSlots.some((w) => w.day === 'Thu' && w.startHour === 11)).toBe(false);

    const after = evaluateWindows(squad, 1, ['demo-diya']);
    expect(after.rankedSlots.some((w) => w.day === 'Thu' && w.startHour === 11)).toBe(true);

    const inspected = inspectWindow(squad, ['demo-diya'], 'Thu', 11, 1);
    expect(inspected.staminaScore).not.toBeNull();
  });

  it('computes accurate heatmap counts and single blocker metadata', () => {
    const squad = buildDemoSquad();
    const cells = computeHeatmap(squad, []);
    const thu11 = cells.find((c) => c.day === 'Thu' && c.hour === 11)!;
    expect(thu11.freeCount).toBe(4);
    expect(thu11.requiredCount).toBe(5);
    expect(thu11.almostFree).toBe(true);
    expect(thu11.singleBlockerName).toBe('Diya');
    expect(thu11.singleBlockerType).toBe('lecture');
  });
});

describe('Offline Timetable Parser', () => {
  it('parses day lists, ranges, 12h/24h times, and lecture vs lab keywords', () => {
    const sample = [
      'Mon/Wed 9-11 OS Lecture',
      'Tue-Thu 2pm-4pm DBMS Lab',
      'Fri 14:00-16:00 ML Practical',
    ].join('\n');

    const { slots, warnings } = parseTimetableTextOffline(sample);
    expect(warnings).toHaveLength(0);
    expect(slots).toContainEqual(
      expect.objectContaining({ day: 'Mon', startHour: 9, endHour: 11, type: 'lecture' })
    );
    expect(slots).toContainEqual(
      expect.objectContaining({ day: 'Wed', startHour: 9, endHour: 11, type: 'lecture' })
    );
    expect(slots).toContainEqual(
      expect.objectContaining({ day: 'Tue', startHour: 14, endHour: 16, type: 'lab' })
    );
    expect(slots).toContainEqual(
      expect.objectContaining({ day: 'Wed', startHour: 14, endHour: 16, type: 'lab' })
    );
    expect(slots).toContainEqual(
      expect.objectContaining({ day: 'Fri', startHour: 14, endHour: 16, type: 'lab' })
    );
  });
});

describe('Share Codec & ICS Export', () => {
  it('round-trips schedule state via lz-string hash and rejects malformed hashes', () => {
    const squad = buildDemoSquad();
    const hash = encodeStateToHash({
      members: squad,
      duration: 2,
      optionalMemberIds: ['demo-diya'],
    });
    expect(hash.startsWith('#s=')).toBe(true);

    const decoded = decodeStateFromHash(hash)!;
    expect(decoded).not.toBeNull();
    expect(decoded.duration).toBe(2);
    expect(decoded.members).toHaveLength(5);
    expect(decoded.members[1].name).toBe('Diya');
    expect(decoded.optionalMemberIds).toEqual([decoded.members[1].id]);
    expect(decoded.members[0].grid.Tue[14]).toBe('lab');

    expect(decodeStateFromHash('#s=not-valid-data')).toBeNull();
    expect(decodeStateFromHash(`#s=${'a'.repeat(9000)}`)).toBeNull();
  });

  it('builds valid RFC-5545 .ics content and clean invite text', () => {
    const squad = buildDemoSquad();
    const { rankedSlots } = evaluateWindows(squad, 1, []);
    const best = rankedSlots[0];
    const ics = buildIcsContent(best, squad, 'Sprint Sync', [], new Date(2026, 11, 22, 10, 0, 0));

    expect(ics).toContain('BEGIN:VCALENDAR\r\n');
    expect(ics).toContain('BEGIN:VEVENT\r\n');
    expect(ics).toContain('DTSTART:');
    expect(ics).toContain('DTEND:');
    expect(ics).toContain('SUMMARY:Sprint Sync\r\n');
    expect(ics).toContain('END:VCALENDAR\r\n');

    const invite = formatInviteText(best, squad, 'Sprint Sync');
    expect(invite).toContain('SlotOS Meeting Proposal: Sprint Sync');
    expect(invite).toContain('Stamina Score:');
  });
});
