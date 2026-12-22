import type { CandidateWindow, ClashDetail, SelectedWindowRef } from '../../types/schedule';
import { OsWindow } from '../ui/OsWindow';
import { IconEye } from '../ui/PixelIcons';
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
}: InsightsPanelProps) {
  return (
    <OsWindow
      title="SLOT_INSIGHTS.EXE"
      icon={<IconEye width={16} height={16} />}
      className="h-full"
      bodyClassName="flex flex-col min-h-0"
    >
      <div className="grid grid-cols-3 border-b-[3px] border-[#1A1A1F] bg-[#ECE5D5]">
        <button
          type="button"
          onClick={() => onChangeTab('ranked')}
          className={`py-2 px-1.5 font-pixel text-[10px] border-r-2 border-[#1A1A1F] cursor-pointer ${
            activeTab === 'ranked' ? 'bg-[#FFFDF7] text-[#14532D]' : 'text-[#52504A] hover:bg-[#E4DCC8]'
          }`}
        >
          RANKED ({rankedSlots.length})
        </button>
        <button
          type="button"
          onClick={() => onChangeTab('almost')}
          className={`py-2 px-1.5 font-pixel text-[10px] border-r-2 border-[#1A1A1F] cursor-pointer ${
            activeTab === 'almost' ? 'bg-[#FFFDF7] text-[#7C2D12]' : 'text-[#52504A] hover:bg-[#E4DCC8]'
          }`}
        >
          ALMOST ({almostFreeSlots.length})
        </button>
        <button
          type="button"
          onClick={() => onChangeTab('inspector')}
          className={`py-2 px-1.5 font-pixel text-[10px] cursor-pointer ${
            activeTab === 'inspector' ? 'bg-[#FFFDF7] text-[#2B5B84]' : 'text-[#52504A] hover:bg-[#E4DCC8]'
          }`}
        >
          INSPECTOR
        </button>
      </div>

      <div className="p-3 overflow-y-auto pixel-scroll flex-1">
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
    </OsWindow>
  );
}
