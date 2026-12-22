import { formatWindowRange } from '../../constants/schedule';
import type { CandidateWindow, SelectedWindowRef } from '../../types/schedule';
import { IconDownload } from '../ui/Icons';
import { StaminaBar } from '../ui/StaminaBar';

interface RankedSlotsTabProps {
  slots: CandidateWindow[];
  selectedWindow: SelectedWindowRef;
  onSelectSlot: (slot: CandidateWindow) => void;
  onQuickExport: (slot: CandidateWindow) => void;
}

export function RankedSlotsTab({
  slots,
  selectedWindow,
  onSelectSlot,
  onQuickExport,
}: RankedSlotsTabProps) {
  if (slots.length === 0) {
    return (
      <div className="p-3.5 rounded-[5px] border-2 border-dashed border-[#111111] bg-[#FAF9F6] text-xs text-[#555552] leading-relaxed">
        <div className="font-bold text-[#111111] mb-1">No 100% free slots found</div>
        Check the <strong>Near</strong> tab for 1-person near-misses, or switch meeting length to
        1h.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {slots.map((slot, index) => {
        const isSelected =
          selectedWindow.day === slot.day && selectedWindow.startHour === slot.startHour;
        const pillStyle =
          slot.tier === 'OPTIMAL'
            ? 'bg-[#ECFDF5] text-[#065F46] border-[#059669]'
            : slot.tier === 'GOOD'
              ? 'bg-[#FEFCE8] text-[#854D0E] border-[#CA8A04]'
              : 'bg-[#FEF2F2] text-[#991B1B] border-[#DC2626]';

        return (
          <div
            key={slot.id}
            onClick={() => onSelectSlot(slot)}
            className={`nb-subpanel p-2.5 cursor-pointer transition-colors ${
              isSelected ? 'cal-selected' : 'hover:bg-[#FAF9F6]'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="text-xs font-bold truncate">
                  #{index + 1} {slot.day} {formatWindowRange(slot.startHour, slot.endHour)}
                </div>
                <div className="text-[11px] text-[#555552] mt-0.5">
                  {slot.freeCount}/{slot.requiredCount} required free
                </div>
              </div>
              <span className={`nb-pill font-mono-num shrink-0 ${pillStyle}`}>
                {slot.staminaScore}/100
              </span>
            </div>

            <StaminaBar value={slot.staminaScore} className="mt-2" />

            {slot.reasons.length > 0 ? (
              <div className="mt-2 flex flex-wrap gap-1">
                {slot.reasons.map((reason) => (
                  <span
                    key={reason.code}
                    className={`text-[10px] px-1.5 py-0.5 rounded-[3px] font-medium ${
                      reason.delta >= 0
                        ? 'bg-[#ECFDF5] text-[#065F46]'
                        : 'bg-[#F0EFEA] text-[#555552]'
                    }`}
                  >
                    {reason.label} {reason.delta >= 0 ? `+${reason.delta}` : reason.delta}
                  </span>
                ))}
              </div>
            ) : null}

            <div className="mt-2 flex justify-end">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onQuickExport(slot);
                }}
                className="text-[11px] font-semibold px-2 py-0.5 rounded-[4px] border border-[#111111] bg-[#FFFFFF] hover:bg-[#F0EFEA] flex items-center gap-1 cursor-pointer"
              >
                <IconDownload size={11} />
                <span>Export</span>
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
