import { MEETING_DURATIONS } from '../../constants/schedule';
import type { MeetingDuration, ViewMode } from '../../types/schedule';
import {
  IconInfo,
  IconLink,
  IconRedo,
  IconSparkles,
  IconUndo,
  IconUsers,
  SlotOsLogo,
} from '../ui/Icons';

interface AppHeaderProps {
  duration: MeetingDuration;
  viewMode: ViewMode;
  canUndo: boolean;
  canRedo: boolean;
  hasNextBest: boolean;
  bestSlotRankLabel: string;
  onNextBestTime: () => void;
  onBackToLanding: () => void;
  onChangeDuration: (duration: MeetingDuration) => void;
  onChangeView: (view: ViewMode) => void;
  onUndo: () => void;
  onRedo: () => void;
  onLoadDemo: () => void;
  onOpenShare: () => void;
  onOpenGuide: () => void;
}

export function AppHeader({
  duration,
  viewMode,
  canUndo,
  canRedo,
  hasNextBest,
  bestSlotRankLabel,
  onNextBestTime,
  onBackToLanding,
  onChangeDuration,
  onChangeView,
  onUndo,
  onRedo,
  onLoadDemo,
  onOpenShare,
  onOpenGuide,
}: AppHeaderProps) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b-2 border-[#111111]">
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onBackToLanding}
          title="Back to landing page"
          className="flex items-center gap-2.5 cursor-pointer group"
        >
          <span className="shrink-0 flex items-center group-hover:-translate-x-px group-hover:-translate-y-px transition-transform">
            <SlotOsLogo size={32} />
          </span>
          <div className="text-left">
            <div className="font-display text-base font-bold leading-none">SlotOS</div>
            <div className="text-[11px] text-neutral-600 hidden sm:block">
              Team Meeting &amp; Lab Free-Slot Finder
            </div>
          </div>
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div
          data-tour="view-controls"
          className="flex flex-wrap items-center gap-2 rounded-[6px]"
        >
          <div className="flex items-center gap-1" aria-label="Meeting duration">
            {MEETING_DURATIONS.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => onChangeDuration(d)}
                className={`nb-btn px-2.5 py-1 text-xs ${
                  duration === d ? 'nb-btn-ink' : ''
                }`}
              >
                {d}h
              </button>
            ))}
          </div>

          <div
            className="flex items-center p-0.5 bg-neutral-100 border-2 border-[#111111] rounded-[5px]"
            aria-label="Calendar mode"
          >
            <button
              type="button"
              onClick={() => onChangeView('edit')}
              className={`px-3 py-1 text-xs font-semibold rounded-[3px] cursor-pointer ${
                viewMode === 'edit'
                  ? 'bg-[#111111] text-[#FFFFFF]'
                  : 'text-neutral-600 hover:text-[#111111]'
              }`}
            >
              Schedule
            </button>
            <button
              type="button"
              onClick={() => onChangeView('heatmap')}
              className={`px-3 py-1 text-xs font-semibold rounded-[3px] cursor-pointer ${
                viewMode === 'heatmap'
                  ? 'bg-[#111111] text-[#FFFFFF]'
                  : 'text-neutral-600 hover:text-[#111111]'
              }`}
            >
              Find a Time
            </button>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-1">
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            title="Undo"
            className="nb-btn p-1.5"
          >
            <IconUndo size={14} />
          </button>
          <button
            type="button"
            onClick={onRedo}
            disabled={!canRedo}
            title="Redo"
            className="nb-btn p-1.5"
          >
            <IconRedo size={14} />
          </button>
        </div>

        <button
          type="button"
          onClick={onNextBestTime}
          disabled={!hasNextBest}
          title="Jump to the next best available meeting time"
          className="nb-btn nb-btn-primary px-3 py-1.5 text-xs flex items-center gap-1.5"
        >
          <IconSparkles size={13} />
          <span>Next Best Time</span>
          {bestSlotRankLabel ? (
            <span className="font-mono-num text-[10px] px-1.5 py-0.5 rounded-[3px] bg-white/50 border border-black/25 leading-none">
              {bestSlotRankLabel}
            </span>
          ) : null}
        </button>

        <button
          type="button"
          onClick={onLoadDemo}
          className="nb-btn px-2.5 py-1.5 text-xs flex items-center gap-1.5"
        >
          <IconUsers size={14} />
          <span className="hidden sm:inline">Demo Squad</span>
        </button>

        <button
          type="button"
          onClick={onOpenGuide}
          className="nb-btn px-2.5 py-1.5 text-xs flex items-center gap-1"
          title="Open quick guide"
        >
          <IconInfo size={14} />
          <span className="hidden sm:inline">Guide</span>
        </button>

        <button
          type="button"
          onClick={onOpenShare}
          className="nb-btn nb-btn-primary px-3 py-1.5 text-xs flex items-center gap-1.5"
        >
          <IconLink size={14} />
          <span>Share</span>
        </button>
      </div>
    </header>
  );
}
