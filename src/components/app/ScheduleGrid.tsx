import { useEffect, useState } from 'react';
import {
  DAYS,
  HOURS,
  formatHourShort,
  getMemberTint,
} from '../../constants/schedule';
import type {
  BrushType,
  CandidateWindow,
  DayKey,
  HeatmapCell,
  HourSlot,
  MeetingDuration,
  SelectedWindowRef,
  SlotStatus,
  TeamMember,
  ViewMode,
} from '../../types/schedule';
import {
  IconCheck,
  IconFlag,
  IconLab,
  IconLecture,
  IconTrash,
} from '../ui/Icons';

interface ScheduleGridProps {
  viewMode: ViewMode;
  activeMember: TeamMember;
  requiredCount: number;
  bestSlot: CandidateWindow | null;
  bestSlotRank?: number;
  isNearBestSlot?: boolean;
  brush: BrushType;
  duration: MeetingDuration;
  heatmap: HeatmapCell[];
  selectedWindow: SelectedWindowRef;
  onChangeBrush: (brush: BrushType) => void;
  onBeginPaint: () => void;
  onPaintCell: (memberId: string, day: DayKey, hour: HourSlot, status: SlotStatus) => void;
  onEndPaint: () => void;
  onSelectWindow: (ref: SelectedWindowRef) => void;
}

const ROW_H = 42;

export function ScheduleGrid({
  viewMode,
  activeMember,
  requiredCount,
  bestSlot,
  bestSlotRank = 1,
  isNearBestSlot = false,
  brush,
  duration,
  heatmap,
  selectedWindow,
  onChangeBrush,
  onBeginPaint,
  onPaintCell,
  onEndPaint,
  onSelectWindow,
}: ScheduleGridProps) {
  const [isPainting, setIsPainting] = useState(false);

  useEffect(() => {
    const onUp = () => {
      if (isPainting) {
        setIsPainting(false);
        onEndPaint();
      }
    };
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [isPainting, onEndPaint]);

  const heatmapMap = new Map<string, HeatmapCell>();
  for (const cell of heatmap) heatmapMap.set(`${cell.day}-${cell.hour}`, cell);

  const isSelectedHour = (day: DayKey, hour: HourSlot) => {
    if (day !== selectedWindow.day) return false;
    const clampedStart = Math.min(selectedWindow.startHour, 19 - duration);
    return hour >= clampedStart && hour < clampedStart + duration;
  };

  const memberTint = getMemberTint(activeMember.color);

  const renderEventBlocksView = () => (
    <div className="flex flex-col gap-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs font-bold flex items-center gap-2">
          <span
            className="w-2.5 h-2.5 rounded-[2px] inline-block"
            style={{ backgroundColor: 'var(--accent)' }}
          />
          <span>{activeMember.name}&apos;s weekly classes + best team slot</span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-semibold text-neutral-600">Paint:</span>
          {(
            [
              { id: 'lecture', label: 'Lecture', Icon: IconLecture },
              { id: 'lab', label: 'Lab', Icon: IconLab },
              { id: 'free', label: 'Erase', Icon: IconTrash },
            ] as const
          ).map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => onChangeBrush(id)}
              className={`nb-btn px-2 py-1 text-[11px] flex items-center gap-1 ${
                brush === id ? 'nb-btn-ink' : ''
              }`}
            >
              <Icon size={12} />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto nb-scroll">
        <div className="min-w-[600px] border-2 border-[#111111] rounded-[5px] overflow-hidden bg-[#FFFFFF] select-none">
          <div className="grid grid-cols-[54px_repeat(6,minmax(0,1fr))] bg-neutral-100 border-b-2 border-[#111111]">
            <div className="py-2 text-center text-[10px] font-semibold text-neutral-600">
              TIME
            </div>
            {DAYS.map((day) => (
              <div
                key={day}
                className="py-2 text-center font-display text-xs font-bold border-l border-neutral-200"
              >
                {day}
              </div>
            ))}
          </div>

          <div
            className="grid grid-cols-[54px_repeat(6,minmax(0,1fr))]"
            style={{ touchAction: 'none' }}
          >
            <div>
              {HOURS.map((hour) => (
                <div
                  key={hour}
                  className="text-right pr-2 pt-1 font-mono-num text-[11px] text-neutral-600 border-b border-neutral-200"
                  style={{ height: ROW_H }}
                >
                  {formatHourShort(hour)}
                </div>
              ))}
            </div>

            {DAYS.map((day) => {
              const runs: Array<{ start: number; end: number; type: 'lecture' | 'lab' }> = [];
              let h = 8;
              while (h <= 18) {
                const st = activeMember.grid[day][h as HourSlot];
                if (st !== 'free') {
                  let end = h;
                  while (end <= 18 && activeMember.grid[day][end as HourSlot] === st) end += 1;
                  runs.push({ start: h, end, type: st });
                  h = end;
                } else {
                  h += 1;
                }
              }

              return (
                <div key={day} className="relative border-l border-neutral-200">
                  {HOURS.map((hour) => {
                    const status = activeMember.grid[day][hour];
                    return (
                      <div
                        key={hour}
                        onContextMenu={(e) => {
                          e.preventDefault();
                          onBeginPaint();
                          onPaintCell(activeMember.id, day, hour, 'free');
                          onEndPaint();
                        }}
                        onPointerDown={(e) => {
                          if (e.button === 2) return;
                          e.preventDefault();
                          onBeginPaint();
                          setIsPainting(true);
                          onPaintCell(activeMember.id, day, hour, status === brush ? 'free' : brush);
                        }}
                        onPointerEnter={() => {
                          if (isPainting) onPaintCell(activeMember.id, day, hour, brush);
                        }}
                        className="border-b border-neutral-200 hover:bg-[#ECFDF5] cursor-crosshair"
                        style={{ height: ROW_H }}
                      />
                    );
                  })}

                  {runs.map((run) => {
                    const len = run.end - run.start;
                    const isLab = run.type === 'lab';
                    return (
                      <div
                        key={`${day}-${run.start}`}
                        className={`pointer-events-none absolute left-1 right-1 rounded-[4px] border-[1.5px] border-[#111111] shadow-[2px_2px_0_#111111] px-1.5 py-0.5 overflow-hidden ${
                          isLab ? 'lab-hatch' : ''
                        }`}
                        style={{
                          top: (run.start - 8) * ROW_H + 2,
                          height: len * ROW_H - 4,
                          backgroundColor: isLab ? 'var(--muted-bg)' : memberTint,
                          borderLeftWidth: 4,
                          borderLeftColor: isLab ? 'var(--muted-ink)' : 'var(--accent)',
                        }}
                      >
                        <div className="text-[11px] font-bold leading-tight truncate">
                          {isLab ? 'Practical Lab' : 'Lecture'}
                        </div>
                        <div className="text-[10px] font-mono-num text-neutral-600">
                          {formatHourShort(run.start)}-{formatHourShort(run.end)}
                        </div>
                      </div>
                    );
                  })}

                  {bestSlot && bestSlot.day === day ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectWindow({ day: bestSlot.day, startHour: bestSlot.startHour });
                      }}
                      className={`absolute left-1 right-1 rounded-[4px] border-2 border-dashed px-1.5 py-0.5 text-left cursor-pointer z-10 overflow-hidden ${
                        isNearBestSlot
                          ? 'border-neutral-600 bg-neutral-200/95 text-[#111111]'
                          : 'border-[#059669] bg-[#ECFDF5]/95 text-[#065F46]'
                      }`}
                      style={{
                        top: (bestSlot.startHour - 8) * ROW_H + 2,
                        height: duration * ROW_H - 4,
                      }}
                    >
                      <div className="text-[10px] font-bold flex items-center gap-1 leading-tight">
                        {isNearBestSlot ? <IconFlag size={10} /> : <IconCheck size={11} />}
                        <span className="truncate">
                          {isNearBestSlot
                            ? `Near Slot #${bestSlotRank}`
                            : bestSlotRank === 1
                              ? 'Best Team Slot'
                              : `Next Best #${bestSlotRank}`}
                        </span>
                      </div>
                      <div className="text-[10px] font-mono-num font-semibold">
                        {bestSlot.staminaScore}/100 {bestSlot.tier}
                      </div>
                    </button>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-neutral-600">
        <span>Drag empty slots to paint busy classes • Right-click to erase</span>
        <span className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-[2px] border border-[#111111] lab-hatch inline-block" />
            Hatched = Lab
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-[2px] border border-dashed border-[#059669] bg-[#ECFDF5] inline-block" />
            Dashed = Best slot
          </span>
        </span>
      </div>
    </div>
  );

  const renderOverlayView = () => (
    <div className="flex flex-col gap-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold">
          Team availability across {requiredCount} required members
        </span>
        <span className="text-[11px] text-neutral-600">Click any slot to inspect details</span>
      </div>

      <div className="overflow-x-auto nb-scroll">
        <div className="min-w-[600px] border-2 border-[#111111] rounded-[5px] overflow-hidden bg-[#FFFFFF]">
          <div className="grid grid-cols-[54px_repeat(6,minmax(0,1fr))] bg-neutral-100 border-b-2 border-[#111111]">
            <div className="py-2 text-center text-[10px] font-semibold text-neutral-600">
              TIME
            </div>
            {DAYS.map((day) => (
              <div
                key={day}
                className="py-2 text-center font-display text-xs font-bold border-l border-neutral-200"
              >
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-[54px_repeat(6,minmax(0,1fr))]">
            {HOURS.map((hour) => (
              <div key={hour} className="contents">
                <div className="h-[40px] pr-2 pt-2 text-right font-mono-num text-[11px] text-neutral-600 border-b border-neutral-200">
                  {formatHourShort(hour)}
                </div>
                {DAYS.map((day) => {
                  const cell = heatmapMap.get(`${day}-${hour}`)!;
                  const selected = isSelectedHour(day, hour);
                  let cls = 'bg-[#FFFFFF] text-neutral-600';
                  if (cell.allFree) cls = 'bg-[#D6F8EA] text-[#065F46]';
                  else if (cell.almostFree) cls = 'bg-neutral-200 text-[#111111]';

                  return (
                    <button
                      key={`${day}-${hour}`}
                      type="button"
                      onClick={() =>
                        onSelectWindow({
                          day,
                          startHour: Math.min(hour, 19 - duration) as HourSlot,
                        })
                      }
                      title={
                        cell.allFree
                          ? `${day} ${formatHourShort(hour)}: All ${cell.requiredCount} free`
                          : cell.almostFree
                            ? `${day} ${formatHourShort(hour)}: Only ${cell.singleBlockerName} busy (${cell.singleBlockerType})`
                            : `${day} ${formatHourShort(hour)}: ${cell.freeCount}/${cell.requiredCount} free`
                      }
                      className={`cal-cell h-[40px] flex items-center justify-center gap-1 text-[11px] font-semibold ${cls} ${
                        selected ? 'cal-selected' : ''
                      }`}
                    >
                      {cell.allFree ? (
                        <>
                          <IconCheck size={12} />
                          <span>All free</span>
                        </>
                      ) : cell.almostFree ? (
                        <>
                          <IconFlag size={11} />
                          <span>
                            {cell.freeCount}/{cell.requiredCount}
                          </span>
                        </>
                      ) : (
                        <span className="opacity-60 font-mono-num">
                          {cell.freeCount}/{cell.requiredCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 text-[11px] text-neutral-600">
        <span className="nb-pill status-free">All free</span>
        <span className="nb-pill status-near">1 clash (Near)</span>
        <span className="nb-pill bg-[#FFFFFF] text-neutral-600">2+ clashes</span>
      </div>
    </div>
  );

  return (
    <main data-tour="grid" className="min-w-0">
      {viewMode === 'edit' ? renderEventBlocksView() : renderOverlayView()}
    </main>
  );
}
