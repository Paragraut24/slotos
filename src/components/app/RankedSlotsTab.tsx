import { Button, ProgressBar } from 'pixel-retroui';
import { formatWindowRange } from '../../constants/schedule';
import type { CandidateWindow, SelectedWindowRef } from '../../types/schedule';
import { IconCheckDouble, IconDownload } from '../ui/PixelIcons';

interface RankedSlotsTabProps {
  slots: CandidateWindow[];
  selectedWindow: SelectedWindowRef;
  onSelectSlot: (slot: CandidateWindow) => void;
  onQuickExport: (slot: CandidateWindow) => void;
}

function getTierBadge(tier: CandidateWindow['tier']): { bg: string; text: string } {
  if (tier === 'OPTIMAL') return { bg: 'bg-[#DCFCE7]', text: 'text-[#14532D]' };
  if (tier === 'GOOD') return { bg: 'bg-[#ECFCCB]', text: 'text-[#1A2E05]' };
  return { bg: 'bg-[#FEF9C3]', text: 'text-[#713F12]' };
}

export function RankedSlotsTab({
  slots,
  selectedWindow,
  onSelectSlot,
  onQuickExport,
}: RankedSlotsTabProps) {
  if (slots.length === 0) {
    return (
      <div className="p-4 border-2 border-dashed border-[#1A1A1F] bg-[#ECE5D5] text-xs flex flex-col gap-2">
        <div className="font-pixel text-[11px] text-[#7F1D1D]">
          NO 100% CONFLICT-FREE SLOTS FOUND
        </div>
        <p className="text-[#52504A] leading-relaxed">
          Check the <strong>ALMOST FREE</strong> tab to see 1-person near-misses, or switch
          meeting span to 1H.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2.5">
      {slots.map((slot, index) => {
        const isSelected =
          selectedWindow.day === slot.day && selectedWindow.startHour === slot.startHour;
        const badge = getTierBadge(slot.tier);
        const barColor =
          slot.staminaScore >= 80
            ? '#2B9348'
            : slot.staminaScore >= 60
              ? '#65A30D'
              : '#CA8A04';

        return (
          <div
            key={slot.id}
            onClick={() => onSelectSlot(slot)}
            className={`p-3 border-2 border-[#1A1A1F] cursor-pointer transition-colors ${
              isSelected
                ? 'bg-[#EDE9FE] shadow-[3px_3px_0_#1A1A1F]'
                : 'bg-[#FFFDF7] hover:bg-[#ECE5D5]'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-pixel text-[10px] px-1.5 py-0.5 bg-[#1A1A1F] text-[#FFFDF7]">
                    #{index + 1}
                  </span>
                  <span className="font-pixel text-xs">
                    {slot.day} {formatWindowRange(slot.startHour, slot.endHour)}
                  </span>
                </div>
                <div className="mt-1 text-[11px] text-[#52504A] flex items-center gap-1">
                  <IconCheckDouble width={12} height={12} />
                  <span>
                    {slot.freeCount}/{slot.requiredCount} required free
                  </span>
                </div>
              </div>

              <span
                className={`px-2 py-0.5 border border-[#1A1A1F] font-pixel text-[10px] ${badge.bg} ${badge.text}`}
              >
                {slot.staminaScore} {slot.tier}
              </span>
            </div>

            <div className="mt-2">
              <ProgressBar
                progress={slot.staminaScore}
                size="sm"
                color={barColor}
                borderColor="#1A1A1F"
              />
            </div>

            {slot.reasons.length > 0 ? (
              <div className="mt-2 flex flex-wrap gap-1">
                {slot.reasons.map((reason) => (
                  <span
                    key={reason.code}
                    className={`px-1.5 py-0.5 text-[10px] border border-[#1A1A1F] ${
                      reason.delta >= 0
                        ? 'bg-[#DCFCE7] text-[#14532D]'
                        : 'bg-[#FEE2E2] text-[#7F1D1D]'
                    }`}
                  >
                    {reason.label} ({reason.delta >= 0 ? `+${reason.delta}` : reason.delta})
                  </span>
                ))}
              </div>
            ) : null}

            <div className="mt-2.5 flex justify-end">
              <Button
                bg="#FFFDF7"
                textColor="#1A1A1F"
                borderColor="#1A1A1F"
                shadow="#1A1A1F"
                onClick={(e) => {
                  e.stopPropagation();
                  onQuickExport(slot);
                }}
                className="font-pixel text-[10px] px-2.5 py-1 flex items-center gap-1"
              >
                <IconDownload width={12} height={12} />
                <span>EXPORT</span>
              </Button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
