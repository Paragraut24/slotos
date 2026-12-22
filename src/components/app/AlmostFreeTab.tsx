import { Button } from 'pixel-retroui';
import { formatWindowRange } from '../../constants/schedule';
import type { CandidateWindow, SelectedWindowRef } from '../../types/schedule';
import { IconFlag, IconLab, IconLecture } from '../ui/PixelIcons';

interface AlmostFreeTabProps {
  slots: CandidateWindow[];
  selectedWindow: SelectedWindowRef;
  canMakeOptional: boolean;
  onSelectSlot: (slot: CandidateWindow) => void;
  onMakeOptional: (memberId: string, slot: CandidateWindow) => void;
}

export function AlmostFreeTab({
  slots,
  selectedWindow,
  canMakeOptional,
  onSelectSlot,
  onMakeOptional,
}: AlmostFreeTabProps) {
  if (slots.length === 0) {
    return (
      <div className="p-4 border-2 border-dashed border-[#1A1A1F] bg-[#ECE5D5] text-xs text-[#52504A]">
        No 1-clash near-miss windows found for this duration.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2.5">
      <div className="p-2 bg-[#FFEDD5] border-2 border-[#9A3412] text-[11px] text-[#7C2D12]">
        Ranked by lowest reschedule friction (Lectures outrank Labs).
      </div>

      {slots.map((slot) => {
        const blocker = slot.blockingMember;
        if (!blocker) return null;
        const isSelected =
          selectedWindow.day === slot.day && selectedWindow.startHour === slot.startHour;
        const isLab = blocker.clashType === 'lab';

        return (
          <div
            key={slot.id}
            onClick={() => onSelectSlot(slot)}
            className={`p-3 border-2 border-dashed cursor-pointer ${
              isSelected
                ? 'bg-[#EDE9FE] border-[#4C1D95] shadow-[3px_3px_0_#1A1A1F]'
                : 'bg-[#FFFDF7] border-[#9A3412] hover:bg-[#FFEDD5]/50'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="font-pixel text-xs flex items-center gap-1.5">
                <IconFlag width={13} height={13} />
                <span>
                  {slot.day} {formatWindowRange(slot.startHour, slot.endHour)}
                </span>
              </div>
              <span className="px-1.5 py-0.5 bg-[#FFEDD5] border border-[#1A1A1F] font-pixel text-[10px] text-[#7C2D12]">
                {slot.freeCount}/{slot.requiredCount} FREE
              </span>
            </div>

            <div className="mt-2 flex items-center justify-between gap-2 text-xs">
              <span className="flex items-center gap-1.5 font-bold">
                {isLab ? <IconLab width={13} height={13} /> : <IconLecture width={13} height={13} />}
                <span>
                  Only {blocker.name} busy ({isLab ? 'Lab' : 'Lecture'})
                </span>
              </span>
              <span className="text-[11px] text-[#52504A]">
                Peer stamina {slot.staminaScore}
              </span>
            </div>

            <div className="mt-2.5 flex justify-end">
              <Button
                bg="#FEF9C3"
                textColor="#713F12"
                borderColor="#1A1A1F"
                shadow="#1A1A1F"
                disabled={!canMakeOptional}
                onClick={(e) => {
                  e.stopPropagation();
                  onMakeOptional(blocker.id, slot);
                }}
                className="font-pixel text-[10px] px-2.5 py-1"
              >
                MAKE {blocker.name.toUpperCase()} OPTIONAL
              </Button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
