import { useMemo, useState } from 'react';
import { IconCheck, IconFlag } from '../ui/Icons';
import { StaminaBar } from '../ui/StaminaBar';

type MiniSlot = 'free' | 'lecture' | 'lab';
const MINI_DAYS = ['Mon', 'Tue', 'Wed', 'Thu'] as const;
const MINI_HOURS = [10, 11, 14, 15] as const;

const INITIAL_YOUR_SLOTS: Record<string, MiniSlot> = {
  'Mon-10': 'lecture',
  'Mon-11': 'free',
  'Mon-14': 'lab',
  'Mon-15': 'lab',
  'Tue-10': 'free',
  'Tue-11': 'lecture',
  'Tue-14': 'free',
  'Tue-15': 'free',
  'Wed-10': 'free',
  'Wed-11': 'free',
  'Wed-14': 'lecture',
  'Wed-15': 'free',
  'Thu-10': 'lecture',
  'Thu-11': 'free',
  'Thu-14': 'free',
  'Thu-15': 'lab',
};

const PEERS_FREE: Record<string, number> = {
  'Mon-10': 2,
  'Mon-11': 3,
  'Mon-14': 1,
  'Mon-15': 1,
  'Tue-10': 3,
  'Tue-11': 2,
  'Tue-14': 3,
  'Tue-15': 3,
  'Wed-10': 3,
  'Wed-11': 3,
  'Wed-14': 2,
  'Wed-15': 3,
  'Thu-10': 2,
  'Thu-11': 3,
  'Thu-14': 2,
  'Thu-15': 1,
};

function fmtMini(h: number): string {
  return h < 12 ? `${h} AM` : h === 12 ? '12 PM' : `${h - 12} PM`;
}

export function MiniHeatmapDemo() {
  const [slots, setSlots] = useState<Record<string, MiniSlot>>(INITIAL_YOUR_SLOTS);

  const cycleCell = (key: string) => {
    setSlots((prev) => {
      const cur = prev[key];
      const next: MiniSlot = cur === 'free' ? 'lecture' : cur === 'lecture' ? 'lab' : 'free';
      return { ...prev, [key]: next };
    });
  };

  const summary = useMemo(() => {
    let bestDay = 'None';
    let bestHour = 0;
    let bestScore = 0;
    let freeCount = 0;
    let nearCount = 0;

    for (const day of MINI_DAYS) {
      for (const hour of MINI_HOURS) {
        const key = `${day}-${hour}`;
        const totalFree = PEERS_FREE[key] + (slots[key] === 'free' ? 1 : 0);
        if (totalFree === 4) {
          freeCount += 1;
          const prevKey = `${day}-${hour - 1}`;
          const touchedLab = slots[prevKey] === 'lab' || hour === 15;
          const score = touchedLab ? 76 : 100;
          if (score > bestScore) {
            bestScore = score;
            bestDay = day;
            bestHour = hour;
          }
        } else if (totalFree === 3) {
          nearCount += 1;
        }
      }
    }

    return { bestDay, bestHour, bestScore, freeCount, nearCount };
  }, [slots]);

  return (
    <div className="nb-panel p-4 bg-[#F0EFEA]">
      <div className="nb-subpanel p-4 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="font-display text-xs font-bold uppercase tracking-wide">
              Interactive Preview
            </div>
            <div className="text-[11px] text-[#555552]">
              Click any cell to toggle your class and recalculate
            </div>
          </div>
          <span className="nb-pill bg-[#ECFDF5] text-[#065F46] border-[#059669]">
            <IconCheck size={12} />
            <span>{summary.freeCount} free • {summary.nearCount} near</span>
          </span>
        </div>

        <div className="border-2 border-[#111111] rounded-[5px] overflow-hidden bg-[#FFFFFF]">
          <div className="grid grid-cols-[50px_repeat(4,minmax(0,1fr))] bg-[#F0EFEA] border-b-2 border-[#111111]">
            <div className="py-1.5 text-center text-[10px] font-semibold text-[#555552]">
              TIME
            </div>
            {MINI_DAYS.map((day) => (
              <div
                key={day}
                className="py-1.5 text-center font-display text-xs font-bold border-l border-[#E5E4DE]"
              >
                {day}
              </div>
            ))}
          </div>

          {MINI_HOURS.map((hour) => (
            <div
              key={hour}
              className="grid grid-cols-[50px_repeat(4,minmax(0,1fr))]"
            >
              <div className="py-2 pr-2 text-right font-mono-num text-[10px] text-[#555552] border-b border-[#E5E4DE] flex items-center justify-end">
                {fmtMini(hour).replace(' ', '')}
              </div>
              {MINI_DAYS.map((day) => {
                const key = `${day}-${hour}`;
                const yours = slots[key];
                const totalFree = PEERS_FREE[key] + (yours === 'free' ? 1 : 0);
                const allFree = totalFree === 4;
                const almost = totalFree === 3;

                let bg = 'bg-[#FFFFFF] text-[#555552]';
                if (allFree) bg = 'bg-[#ECFDF5] text-[#065F46]';
                else if (almost) bg = 'bg-[#FEFCE8] text-[#854D0E]';

                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => cycleCell(key)}
                    title={`Your status: ${yours} (click to cycle)`}
                    className={`cal-cell py-1.5 px-1 flex flex-col items-center justify-center gap-0.5 ${bg}`}
                  >
                    <span className="text-[11px] font-bold flex items-center gap-1">
                      {allFree ? <IconCheck size={11} /> : almost ? <IconFlag size={10} /> : null}
                      <span>{totalFree}/4</span>
                    </span>
                    <span className="text-[9px] font-medium opacity-80">
                      {yours === 'free' ? 'Free' : yours === 'lab' ? 'Lab' : 'Lec'}
                    </span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        <div className="p-2.5 bg-[#FAF9F6] border border-[#E5E4DE] rounded-[4px] flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold">
              {summary.bestScore > 0
                ? `Best slot: ${summary.bestDay} ${fmtMini(summary.bestHour)}`
                : 'No 4/4 slot — try Near matches'}
            </span>
            <span className="font-mono-num text-[11px] font-semibold text-[#065F46]">
              {summary.bestScore}/100
            </span>
          </div>
          <StaminaBar value={summary.bestScore} />
        </div>
      </div>
    </div>
  );
}
