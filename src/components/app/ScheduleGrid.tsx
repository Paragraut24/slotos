import { useEffect, useState } from 'react';
import { DAYS, HOURS, formatHourShort } from '../../constants/schedule';
import type {
  BrushType,
  DayKey,
  HeatmapCell,
  HourSlot,
  MeetingDuration,
  SelectedWindowRef,
  SlotStatus,
  TeamMember,
  ViewMode,
} from '../../types/schedule';
import { OsWindow } from '../ui/OsWindow';
import {
  IconCheckDouble,
  IconClose,
  IconFlag,
  IconHeatmap,
  IconLab,
  IconLecture,
  IconSliders,
  IconTrash,
} from '../ui/PixelIcons';

interface ScheduleGridProps {
  viewMode: ViewMode;
  activeMember: TeamMember;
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

export function ScheduleGrid({
  viewMode,
  activeMember,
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
    const handleGlobalUp = () => {
      if (isPainting) {
        setIsPainting(false);
        onEndPaint();
      }
    };
    window.addEventListener('pointerup', handleGlobalUp);
    window.addEventListener('pointercancel', handleGlobalUp);
    return () => {
      window.removeEventListener('pointerup', handleGlobalUp);
      window.removeEventListener('pointercancel', handleGlobalUp);
    };
  }, [isPainting, onEndPaint]);

  const heatmapMap = new Map<string, HeatmapCell>();
  for (const cell of heatmap) {
    heatmapMap.set(`${cell.day}-${cell.hour}`, cell);
  }

  const showEdit = viewMode === 'edit' || viewMode === 'split';
  const showHeatmap = viewMode === 'heatmap' || viewMode === 'split';
  const rowHeight = viewMode === 'split' ? 'h-7' : 'h-9';

  const isCellInSelectedWindow = (day: DayKey, hour: HourSlot): boolean => {
    if (day !== selectedWindow.day) return false;
    const clampedStart = Math.min(selectedWindow.startHour, 19 - duration);
    return hour >= clampedStart && hour < clampedStart + duration;
  };

  const windowTitle =
    viewMode === 'split'
      ? `SPLIT_VIEW — PAINT ${activeMember.name.toUpperCase()} + TEAM HEATMAP`
      : viewMode === 'edit'
        ? `EDIT_GRID — MARKING BUSY SLOTS FOR ${activeMember.name.toUpperCase()}`
        : 'TEAM_AVAILABILITY_HEATMAP';

  return (
    <OsWindow
      title={windowTitle}
      icon={viewMode === 'edit' ? <IconSliders width={16} height={16} /> : <IconHeatmap width={16} height={16} />}
      className="h-full"
      bodyClassName="p-3 flex flex-col gap-4 overflow-y-auto pixel-scroll min-h-0"
    >
      {showEdit ? (
        <div className="flex flex-col gap-2">
          <div className="p-2 bg-[#ECE5D5] border-2 border-[#1A1A1F] flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs">
              <span
                className="w-3 h-3 border border-[#1A1A1F] shrink-0"
                style={{ backgroundColor: activeMember.color }}
              />
              <span className="font-pixel text-[10px]">
                STEP 1: PAINT {activeMember.name.toUpperCase()}&apos;S BUSY CLASSES
              </span>
            </div>
            <span className="text-[11px] text-[#52504A]">
              Drag to paint • Right-click erases
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-pixel text-[10px] text-[#52504A] mr-1">BRUSH:</span>
            {(
              [
                { id: 'lecture', label: 'LECTURE', activeCls: 'bg-[#2563EB] text-[#FFFDF7]', idleCls: 'bg-[#DBEAFE] text-[#1E3A8A]' },
                { id: 'lab', label: 'LAB (HIGH FATIGUE)', activeCls: 'bg-[#C2410C] text-[#FFFDF7]', idleCls: 'bg-[#FFEDD5] text-[#7C2D12]' },
                { id: 'free', label: 'ERASE (FREE)', activeCls: 'bg-[#1A1A1F] text-[#FFFDF7]', idleCls: 'bg-[#FFFDF7] text-[#1A1A1F]' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeBrush(item.id)}
                className={`px-2.5 py-1 text-[10px] font-pixel border-2 border-[#1A1A1F] flex items-center gap-1 cursor-pointer ${
                  brush === item.id ? item.activeCls : item.idleCls
                }`}
              >
                {item.id === 'lecture' ? (
                  <IconLecture width={12} height={12} />
                ) : item.id === 'lab' ? (
                  <IconLab width={12} height={12} />
                ) : (
                  <IconTrash width={12} height={12} />
                )}
                {item.label}
              </button>
            ))}
          </div>

          <div className="overflow-x-auto pixel-scroll">
            <div
              className="min-w-[520px] grid grid-cols-[50px_repeat(6,minmax(0,1fr))] gap-1 select-none"
              style={{ touchAction: 'none' }}
            >
              <div />
              {DAYS.map((day) => (
                <div
                  key={day}
                  className="py-1 text-center font-pixel text-[10px] bg-[#ECE5D5] border-2 border-[#1A1A1F]"
                >
                  {day}
                </div>
              ))}

              {HOURS.map((hour) => (
                <div key={hour} className="contents">
                  <div className="flex items-center justify-end pr-1.5 text-[10px] font-bold text-[#52504A]">
                    {formatHourShort(hour)}
                  </div>
                  {DAYS.map((day) => {
                    const status = activeMember.grid[day][hour];
                    let style =
                      'bg-[#FFFDF7] text-[#9E947D] border-2 border-[#CFC6B2] hover:border-[#1A1A1F]';
                    if (status === 'lecture') {
                      style = 'bg-[#DBEAFE] text-[#1E3A8A] border-2 border-[#1E3A8A] font-bold';
                    } else if (status === 'lab') {
                      style = 'lab-stripe text-[#7C2D12] border-2 border-[#7C2D12] font-bold';
                    }

                    return (
                      <button
                        key={`${day}-${hour}`}
                        type="button"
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
                        className={`${rowHeight} text-[10px] font-pixel flex items-center justify-center gap-1 cursor-pointer ${style}`}
                      >
                        {status === 'lecture' ? (
                          <>
                            <IconLecture width={11} height={11} />
                            <span>LEC</span>
                          </>
                        ) : status === 'lab' ? (
                          <>
                            <IconLab width={11} height={11} />
                            <span>LAB</span>
                          </>
                        ) : (
                          <span>·</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {showHeatmap ? (
        <div className={`flex flex-col gap-2 ${showEdit ? 'pt-3 border-t-[3px] border-dashed border-[#1A1A1F]' : ''}`}>
          <div className="p-2 bg-[#ECE5D5] border-2 border-[#1A1A1F] flex flex-wrap items-center justify-between gap-2">
            <span className="font-pixel text-[10px]">
              {showEdit ? 'STEP 2: ' : ''}TEAM HEATMAP (CLICK ANY CELL TO INSPECT CLASHES)
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="px-1.5 py-0.5 bg-[#DCFCE7] text-[#14532D] border border-[#1A1A1F] font-pixel text-[9px]">
                ALL FREE
              </span>
              <span className="px-1.5 py-0.5 bg-[#FFEDD5] text-[#7C2D12] border border-dashed border-[#9A3412] font-pixel text-[9px]">
                1 CLASH
              </span>
              <span className="px-1.5 py-0.5 bg-[#FEE2E2] text-[#7F1D1D] border border-[#7F1D1D] font-pixel text-[9px]">
                2+ CLASH
              </span>
            </div>
          </div>

          <div className="overflow-x-auto pixel-scroll">
            <div className="min-w-[520px] grid grid-cols-[50px_repeat(6,minmax(0,1fr))] gap-1">
              <div />
              {DAYS.map((day) => (
                <div
                  key={day}
                  className="py-1 text-center font-pixel text-[10px] bg-[#ECE5D5] border-2 border-[#1A1A1F]"
                >
                  {day}
                </div>
              ))}

              {HOURS.map((hour) => (
                <div key={hour} className="contents">
                  <div className="flex items-center justify-end pr-1.5 text-[10px] font-bold text-[#52504A]">
                    {formatHourShort(hour)}
                  </div>
                  {DAYS.map((day) => {
                    const cell = heatmapMap.get(`${day}-${hour}`)!;
                    const selected = isCellInSelectedWindow(day, hour);

                    let style = 'bg-[#FEE2E2] text-[#7F1D1D] border-2 border-[#7F1D1D]';
                    if (cell.allFree) {
                      style = 'bg-[#DCFCE7] text-[#14532D] border-2 border-[#1A1A1F]';
                    } else if (cell.almostFree) {
                      style = 'bg-[#FFEDD5] text-[#7C2D12] border-2 border-dashed border-[#9A3412]';
                    }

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
                            ? `${day} ${formatHourShort(hour)}: All ${cell.requiredCount} required members free`
                            : cell.almostFree
                              ? `${day} ${formatHourShort(hour)}: Only ${cell.singleBlockerName} busy (${cell.singleBlockerType})`
                              : `${day} ${formatHourShort(hour)}: ${cell.freeCount}/${cell.requiredCount} free`
                        }
                        className={`${rowHeight} px-1 flex items-center justify-center gap-1 cursor-pointer font-pixel text-[10px] ${style} ${
                          selected ? 'ring-3 ring-[#6D28D9] ring-offset-1' : ''
                        }`}
                      >
                        {cell.allFree ? (
                          <IconCheckDouble width={11} height={11} />
                        ) : cell.almostFree ? (
                          <IconFlag width={11} height={11} />
                        ) : (
                          <IconClose width={10} height={10} />
                        )}
                        <span>
                          {cell.freeCount}/{cell.requiredCount}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </OsWindow>
  );
}
