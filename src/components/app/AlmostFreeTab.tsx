import { formatWindowRange } from '../../constants/schedule';
import type { CandidateWindow, SelectedWindowRef } from '../../types/schedule';
import { IconFlag, IconLab, IconLecture } from '../ui/Icons';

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
      <div className="p-3.5 rounded-[5px] border-2 border-dashed border-[#E5E4DE] bg-[#FAF9F6] text-xs text-[#555552]">
        No 1-clash near-miss slots found for this meeting length.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <p className="text-[11px] text-[#555552] bg-[#FAF9F6] border border-[#E5E4DE] rounded-[4px] px-2.5 py-1.5">
        Ranked by easiest reschedule (Lectures appear ahead of Labs).
      </p>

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
            className={`nb-subpanel p-2.5 cursor-pointer border-dashed ${
              isSelected ? 'cal-selected' : 'hover:bg-[#FAF9F6]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold">
                {slot.day} {formatWindowRange(slot.startHour, slot.endHour)}
              </span>
              <span className="nb-pill bg-[#FEFCE8] text-[#854D0E] border-[#CA8A04]">
                <IconFlag size={10} />
                <span>
                  {slot.freeCount}/{slot.requiredCount}
                </span>
              </span>
            </div>

            <div className="mt-1.5 flex items-center justify-between gap-2 text-xs text-[#555552]">
              <span className="flex items-center gap-1.5 text-[#111111]">
                {isLab ? <IconLab size={12} /> : <IconLecture size={12} />}
                <span>
                  Only <strong>{blocker.name}</strong> ({isLab ? 'Lab' : 'Lecture'})
                </span>
              </span>
              <span className="font-mono-num text-[10px]">Peer {slot.staminaScore}</span>
            </div>

            <div className="mt-2">
              <button
                type="button"
                disabled={!canMakeOptional}
                onClick={(e) => {
                  e.stopPropagation();
                  onMakeOptional(blocker.id, slot);
                }}
                className="nb-btn px-2.5 py-1 text-[11px]"
              >
                Make {blocker.name} optional
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
