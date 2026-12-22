import { Button } from 'pixel-retroui';
import { MEETING_DURATIONS } from '../../constants/schedule';
import type { MeetingDuration, ViewMode } from '../../types/schedule';
import {
  IconCalendar,
  IconInfo,
  IconLink,
  IconRedo,
  IconSparkles,
  IconUndo,
  IconUsers,
} from '../ui/PixelIcons';

interface AppHeaderProps {
  duration: MeetingDuration;
  viewMode: ViewMode;
  canUndo: boolean;
  canRedo: boolean;
  onBackToLanding: () => void;
  onChangeDuration: (duration: MeetingDuration) => void;
  onChangeView: (view: ViewMode) => void;
  onUndo: () => void;
  onRedo: () => void;
  onOpenAiImport: () => void;
  onLoadDemo: () => void;
  onOpenShare: () => void;
  onOpenGuide: () => void;
}

export function AppHeader({
  duration,
  viewMode,
  canUndo,
  canRedo,
  onBackToLanding,
  onChangeDuration,
  onChangeView,
  onUndo,
  onRedo,
  onOpenAiImport,
  onLoadDemo,
  onOpenShare,
  onOpenGuide,
}: AppHeaderProps) {
  return (
    <header className="border-b-[3px] border-[#1A1A1F] bg-[#FFFDF7] px-3 sm:px-5 py-2.5">
      <div className="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToLanding}
            title="Return to Landing Page"
            className="flex items-center gap-2 cursor-pointer hover:opacity-85"
          >
            <span className="w-8 h-8 bg-[#2B5B84] text-[#FFFDF7] border-2 border-[#1A1A1F] flex items-center justify-center">
              <IconCalendar width={18} height={18} />
            </span>
            <span className="font-pixel text-sm sm:text-base tracking-wide">SlotOS</span>
          </button>

          <div className="h-6 w-[2px] bg-[#CFC6B2] hidden sm:block" />

          <div className="flex items-center gap-1" aria-label="Meeting duration">
            <span className="text-[11px] font-pixel text-[#52504A] mr-1 hidden md:inline">
              MEETING:
            </span>
            {MEETING_DURATIONS.map((d) => {
              const active = duration === d;
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => onChangeDuration(d)}
                  className={`px-2 py-1 text-[11px] font-pixel border-2 border-[#1A1A1F] cursor-pointer ${
                    active
                      ? 'bg-[#2B5B84] text-[#FFFDF7]'
                      : 'bg-[#ECE5D5] text-[#1A1A1F] hover:bg-[#E4DCC8]'
                  }`}
                >
                  {d}H
                </button>
              );
            })}
          </div>

          <div className="hidden sm:flex items-center gap-1" aria-label="Grid view mode">
            {(
              [
                { mode: 'split', label: 'BOTH', tip: 'Show Edit Grid and Team Heatmap together' },
                { mode: 'edit', label: 'EDIT ONLY', tip: 'Focus on painting the active member schedule' },
                { mode: 'heatmap', label: 'HEATMAP', tip: 'Focus on team availability heatmap' },
              ] as const
            ).map(({ mode, label, tip }) => {
              const active = viewMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  title={tip}
                  onClick={() => onChangeView(mode)}
                  className={`px-2.5 py-1 text-[11px] font-pixel border-2 border-[#1A1A1F] cursor-pointer ${
                    active
                      ? 'bg-[#1A1A1F] text-[#FFFDF7]'
                      : 'bg-[#FFFDF7] text-[#1A1A1F] hover:bg-[#ECE5D5]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onUndo}
              disabled={!canUndo}
              title="Undo"
              className="pixel-btn bg-[#FFFDF7] px-2 py-1.5 flex items-center gap-1 text-[11px] font-pixel"
            >
              <IconUndo width={14} height={14} />
              <span className="hidden xl:inline">UNDO</span>
            </button>
            <button
              type="button"
              onClick={onRedo}
              disabled={!canRedo}
              title="Redo"
              className="pixel-btn bg-[#FFFDF7] px-2 py-1.5 flex items-center gap-1 text-[11px] font-pixel"
            >
              <IconRedo width={14} height={14} />
              <span className="hidden xl:inline">REDO</span>
            </button>
          </div>

          <Button
            bg="#EDE9FE"
            textColor="#4C1D95"
            borderColor="#1A1A1F"
            shadow="#1A1A1F"
            onClick={onOpenAiImport}
            className="font-pixel text-[11px] px-3 py-1.5 flex items-center gap-1.5"
          >
            <IconSparkles width={14} height={14} />
            <span>AI IMPORT</span>
          </Button>

          <Button
            bg="#ECE5D5"
            textColor="#1A1A1F"
            borderColor="#1A1A1F"
            shadow="#1A1A1F"
            onClick={onLoadDemo}
            className="font-pixel text-[11px] px-3 py-1.5 flex items-center gap-1.5"
          >
            <IconUsers width={14} height={14} />
            <span className="hidden md:inline">DEMO SQUAD</span>
            <span className="md:hidden">DEMO</span>
          </Button>

          <Button
            bg="#FEF9C3"
            textColor="#713F12"
            borderColor="#1A1A1F"
            shadow="#1A1A1F"
            onClick={onOpenGuide}
            className="font-pixel text-[11px] px-2.5 py-1.5 flex items-center gap-1"
          >
            <IconInfo width={14} height={14} />
            <span>GUIDE</span>
          </Button>

          <Button
            bg="#2B9348"
            textColor="#FFFDF7"
            borderColor="#1A1A1F"
            shadow="#1A1A1F"
            onClick={onOpenShare}
            className="font-pixel text-[11px] px-3 py-1.5 flex items-center gap-1.5"
          >
            <IconLink width={14} height={14} />
            <span>SHARE / .ICS</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
