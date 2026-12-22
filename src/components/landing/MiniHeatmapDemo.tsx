import { useMemo, useState } from 'react';
import { ProgressBar } from 'pixel-retroui';
import { OsWindow } from '../ui/OsWindow';
import { IconCheckDouble, IconFlag, IconHeatmap, IconLab } from '../ui/PixelIcons';

type MiniSlot = 'free' | 'lecture' | 'lab';
const MINI_DAYS = ['Mon', 'Tue', 'Wed', 'Thu'] as const;
const MINI_HOURS = [10, 11, 14, 15] as const;

const INITIAL_INTERACTIVE_ROW: Record<string, MiniSlot> = {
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

const PEERS_FREE_COUNT: Record<string, number> = {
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

function formatMiniHour(h: number): string {
  return h < 12 ? `${h}AM` : h === 12 ? '12PM' : `${h - 12}PM`;
}

export function MiniHeatmapDemo() {
  const [youSlots, setYouSlots] = useState<Record<string, MiniSlot>>(INITIAL_INTERACTIVE_ROW);

  const toggleCell = (key: string) => {
    setYouSlots((prev) => {
      const cur = prev[key];
      const next: MiniSlot = cur === 'free' ? 'lecture' : cur === 'lecture' ? 'lab' : 'free';
      return { ...prev, [key]: next };
    });
  };

  const summary = useMemo(() => {
    let bestDay = 'None';
    let bestHour = 0;
    let bestScore = 0;
    let freeWindows = 0;
    let almostFreeWindows = 0;

    for (const day of MINI_DAYS) {
      for (const hour of MINI_HOURS) {
        const key = `${day}-${hour}`;
        const youFree = youSlots[key] === 'free' ? 1 : 0;
        const totalFree = PEERS_FREE_COUNT[key] + youFree;

        if (totalFree === 4) {
          freeWindows += 1;
          const prevKey = `${day}-${hour - 1}`;
          const touchedLab = youSlots[prevKey] === 'lab' || hour === 15;
          const score = touchedLab ? 76 : 98;
          if (score > bestScore) {
            bestScore = score;
            bestDay = day;
            bestHour = hour;
          }
        } else if (totalFree === 3) {
          almostFreeWindows += 1;
        }
      }
    }

    return { bestDay, bestHour, bestScore, freeWindows, almostFreeWindows };
  }, [youSlots]);

  return (
    <OsWindow
      title="LIVE_HEATMAP.EXE (CLICK ANY CELL)"
      icon={<IconHeatmap width={16} height={16} />}
      className="w-full"
      bodyClassName="p-4 flex flex-col gap-3"
    >
      <div className="flex items-center justify-between text-xs">
        <span className="font-pixel text-[11px] text-[#1A1A1F]">4-MEMBER SQUAD PREVIEW</span>
        <span className="px-2 py-0.5 border-2 border-[#1A1A1F] bg-[#ECE5D5] font-pixel text-[10px]">
          {summary.freeWindows} FREE / {summary.almostFreeWindows} ALMOST
        </span>
      </div>

      <div className="grid grid-cols-[48px_repeat(4,minmax(0,1fr))] gap-1.5 text-center">
        <div />
        {MINI_DAYS.map((day) => (
          <div key={day} className="font-pixel text-[11px] py-1 bg-[#ECE5D5] border-2 border-[#1A1A1F]">
            {day}
          </div>
        ))}

        {MINI_HOURS.map((hour) => (
          <div key={hour} className="contents">
            <div className="font-mono-body text-[11px] font-bold flex items-center justify-end pr-1 text-[#52504A]">
              {formatMiniHour(hour)}
            </div>
            {MINI_DAYS.map((day) => {
              const key = `${day}-${hour}`;
              const yourStatus = youSlots[key];
              const totalFree = PEERS_FREE_COUNT[key] + (yourStatus === 'free' ? 1 : 0);
              const isAllFree = totalFree === 4;
              const isAlmost = totalFree === 3;

              let cellStyle = 'bg-[#FEE2E2] text-[#7F1D1D] border-2 border-[#7F1D1D]';
              if (isAllFree) {
                cellStyle = 'bg-[#DCFCE7] text-[#14532D] border-2 border-[#1A1A1F]';
              } else if (isAlmost) {
                cellStyle = 'bg-[#FFEDD5] text-[#7C2D12] border-2 border-dashed border-[#9A3412]';
              }

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => toggleCell(key)}
                  title={`Click to cycle your status (currently ${yourStatus})`}
                  className={`p-1.5 cursor-pointer flex flex-col items-center justify-center gap-0.5 transition-transform active:translate-y-0.5 ${cellStyle}`}
                >
                  <span className="font-pixel text-[11px] flex items-center gap-1">
                    {isAllFree ? <IconCheckDouble width={12} height={12} /> : null}
                    {isAlmost ? <IconFlag width={12} height={12} /> : null}
                    {totalFree}/4
                  </span>
                  <span className="text-[9px] uppercase tracking-tight opacity-85 flex items-center gap-0.5">
                    {yourStatus === 'lab' ? <IconLab width={10} height={10} /> : null}
                    {yourStatus === 'free' ? 'YOU:FREE' : `YOU:${yourStatus.slice(0, 3).toUpperCase()}`}
                  </span>
                </button>
              );
            })}
          </div>
        ))}
      </div>

      <div className="p-2.5 bg-[#ECE5D5] border-2 border-[#1A1A1F] flex flex-col gap-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-pixel text-[10px]">
            {summary.bestScore > 0
              ? `TOP SLOT: ${summary.bestDay.toUpperCase()} ${formatMiniHour(summary.bestHour)}`
              : 'NO 4/4 SLOT - CHECK ALMOST-FREE'}
          </span>
          <span className="font-pixel text-[11px] text-[#14532D]">
            {summary.bestScore}/100
          </span>
        </div>
        <ProgressBar
          progress={summary.bestScore}
          size="sm"
          color={summary.bestScore >= 80 ? '#2B9348' : '#D97706'}
          borderColor="#1A1A1F"
        />
      </div>
    </OsWindow>
  );
}
