import type { CandidateWindow, ClashDetail, SelectedWindowRef } from '../../types/schedule';
import { IconArrowRight, IconDownload, IconLink } from '../ui/Icons';
import { AlmostFreeTab } from './AlmostFreeTab';
import { ClashInspectorTab } from './ClashInspectorTab';
import { RankedSlotsTab } from './RankedSlotsTab';

export type InsightsTabKey = 'ranked' | 'almost' | 'inspector';

interface InsightsPanelProps {
  activeTab: InsightsTabKey;
  onChangeTab: (tab: InsightsTabKey) => void;
  rankedSlots: CandidateWindow[];
  almostFreeSlots: CandidateWindow[];
  clashDetail: ClashDetail;
  selectedWindow: SelectedWindowRef;
  requiredCount: number;
  onSelectSlot: (slot: CandidateWindow) => void;
  onQuickExport: (slot: CandidateWindow) => void;
  onMakeOptional: (memberId: string, slot: CandidateWindow) => void;
  onToggleOptional: (memberId: string) => void;
  onOpenShare: () => void;
  onDownloadBest: () => void;
  hasExportSlot: boolean;
  hasNextBest: boolean;
  activeBestLabel: string;
  onNextBestTime: () => void;
}

export function InsightsPanel({
  activeTab,
  onChangeTab,
  rankedSlots,
  almostFreeSlots,
  clashDetail,
  selectedWindow,
  requiredCount,
  onSelectSlot,
  onQuickExport,
  onMakeOptional,
  onToggleOptional,
  onOpenShare,
  onDownloadBest,
  hasExportSlot,
  hasNextBest,
  activeBestLabel,
  onNextBestTime,
}: InsightsPanelProps) {
  return (
    <aside
      data-tour="insights"
      className="nb-subpanel p-3 flex flex-col gap-3 max-h-[600px]"
    >
      <div className="grid grid-cols-3 gap-1 p-1 rounded-[5px] bg-neutral-100 border-[1.5px] border-[#111111]">
        {(
          [
            { key: 'ranked', label: `Best (${rankedSlots.length})` },
            { key: 'almost', label: `Near (${almostFreeSlots.length})` },
            { key: 'inspector', label: 'Details' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => onChangeTab(tab.key)}
            className={`py-1.5 text-[11px] font-bold rounded-[3px] cursor-pointer ${
              activeTab === tab.key
                ? 'bg-[#111111] text-[#FFFFFF]'
                : 'text-neutral-600 hover:text-[#111111]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <button
        type="button"
        disabled={!hasNextBest}
        onClick={onNextBestTime}
        className="nb-btn nb-btn-primary w-full py-2 px-3 text-xs flex items-center justify-between gap-2"
      >
        <span className="truncate font-bold">
          {activeBestLabel ? `Next Best (${activeBestLabel})` : 'Next Best Time'}
        </span>
        <IconArrowRight size={14} className="shrink-0" />
      </button>

      <div className="flex-1 min-h-0 overflow-y-auto nb-scroll pr-0.5">
        {activeTab === 'ranked' ? (
          <RankedSlotsTab
            slots={rankedSlots}
            selectedWindow={selectedWindow}
            onSelectSlot={onSelectSlot}
            onQuickExport={onQuickExport}
          />
        ) : activeTab === 'almost' ? (
          <AlmostFreeTab
            slots={almostFreeSlots}
            selectedWindow={selectedWindow}
            canMakeOptional={requiredCount > 1}
            onSelectSlot={onSelectSlot}
            onMakeOptional={onMakeOptional}
          />
        ) : (
          <ClashInspectorTab
            detail={clashDetail}
            requiredCount={requiredCount}
            onToggleOptional={onToggleOptional}
          />
        )}
      </div>

      <div className="pt-2.5 border-t border-neutral-200 flex gap-2">
        <button
          type="button"
          disabled={!hasExportSlot}
          onClick={onDownloadBest}
          className="nb-btn flex-1 py-2 text-xs flex items-center justify-center gap-1.5"
        >
          <IconDownload size={13} />
          <span>.ICS</span>
        </button>
        <button
          type="button"
          onClick={onOpenShare}
          className="nb-btn nb-btn-primary flex-1 py-2 text-xs flex items-center justify-center gap-1.5"
        >
          <IconLink size={13} />
          <span>Share</span>
        </button>
      </div>
    </aside>
  );
}
