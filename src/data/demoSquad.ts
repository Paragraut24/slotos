import { DAYS, HOURS, MEMBER_COLORS, createEmptyGrid } from '../constants/schedule';
import type { DayKey, MemberGrid, SlotStatus, TeamMember } from '../types/schedule';

/**
 * Decodes a compact row string of 11 chars ('L' = lecture, 'B' = lab, '.' = free)
 * corresponding to HOURS [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18].
 */
function parsePattern(rows: Record<DayKey, string>): MemberGrid {
  const grid = createEmptyGrid();
  for (const day of DAYS) {
    const compact = rows[day].replace(/\s+/g, '');
    for (let i = 0; i < HOURS.length; i += 1) {
      const ch = compact[i];
      let status: SlotStatus = 'free';
      if (ch === 'L') status = 'lecture';
      else if (ch === 'B') status = 'lab';
      grid[day][HOURS[i]] = status;
    }
  }
  return grid;
}

/**
 * Crafted 5-member PRMITR engineering squad showcasing:
 * - Wed 10-11 AM: 100/100 OPTIMAL (clean buffer before & after for all 5)
 * - Mon 11 AM-12 PM: 91/100 OPTIMAL (mild lecture edge)
 * - Tue 4-5 PM: 46/100 FATIGUING (post-lab + post-lecture + sandwich + streak)
 * - Thu 11 AM-12 PM: Almost-Free 4/5 (only Diya busy with Lecture)
 * - Fri 2-3 PM: Almost-Free 4/5 (only Kabir busy with Lab, ranked below Lecture)
 */
export function buildDemoSquad(): TeamMember[] {
  return [
    {
      id: 'demo-aarav',
      name: 'Aarav',
      color: MEMBER_COLORS[0],
      grid: parsePattern({
        Mon: '.LL...BB...',
        Tue: '.LL...BB.L.',
        Wed: '......LL...',
        Thu: '.L....BB...',
        Fri: '.LL.....L..',
        Sat: '...LL......',
      }),
    },
    {
      id: 'demo-diya',
      name: 'Diya',
      color: MEMBER_COLORS[1],
      grid: parsePattern({
        Mon: '.LL...L....',
        Tue: '..LL..BB.L.',
        Wed: '......BB...',
        Thu: '...L....L..',
        Fri: '.L......LL.',
        Sat: '..LL.......',
      }),
    },
    {
      id: 'demo-kabir',
      name: 'Kabir',
      color: MEMBER_COLORS[2],
      grid: parsePattern({
        Mon: '..L...BB...',
        Tue: '.LL...BB.L.',
        Wed: '......L..L.',
        Thu: '.L....L....',
        Fri: '.LL...BB...',
        Sat: '....LL.....',
      }),
    },
    {
      id: 'demo-meera',
      name: 'Meera',
      color: MEMBER_COLORS[3],
      grid: parsePattern({
        Mon: '.LL...LL...',
        Tue: '...L..BB.L.',
        Wed: '......BB...',
        Thu: '......LL...',
        Fri: '..L......L.',
        Sat: '..L........',
      }),
    },
    {
      id: 'demo-rohan',
      name: 'Rohan',
      color: MEMBER_COLORS[4],
      grid: parsePattern({
        Mon: '..L...L....',
        Tue: '..LL..BB.L.',
        Wed: '......LL...',
        Thu: '.L....BB...',
        Fri: '.L......L..',
        Sat: '...L.......',
      }),
    },
  ];
}
