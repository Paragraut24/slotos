import { formatHour, formatWindowRange } from '../../constants/schedule';
import type { ClashDetail } from '../../types/schedule';
import { StaminaBar } from '../ui/StaminaBar';

interface ClashInspectorTabProps {
  detail: ClashDetail;
  requiredCount: number;
  onToggleOptional: (memberId: string) => void;
}

export function ClashInspectorTab({
  detail,
  requiredCount,
  onToggleOptional,
}: ClashInspectorTabProps) {
  const pillStyle =
    detail.staminaScore === null
      ? 'bg-[#FEF2F2] text-[#991B1B] border-[#DC2626]'
      : detail.staminaScore >= 80
        ? 'bg-[#ECFDF5] text-[#065F46] border-[#059669]'
        : 'bg-[#FEFCE8] text-[#854D0E] border-[#CA8A04]';

  return (
    <div className="flex flex-col gap-3">
      <div className="p-2.5 rounded-[5px] bg-[#F0EFEA] border-[1.5px] border-[#111111] flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold">
            {detail.day} {formatWindowRange(detail.startHour, detail.endHour)}
          </span>
          <span className={`nb-pill font-mono-num ${pillStyle}`}>
            {detail.staminaScore === null ? 'Clash' : `${detail.staminaScore}/100`}
          </span>
        </div>
        {detail.staminaScore !== null ? <StaminaBar value={detail.staminaScore} /> : null}
      </div>

      <div className="flex flex-col">
        {detail.memberDetails.map((member) => {
          const canToggle = member.isOptional || requiredCount > 1;
          const isFree = member.status === 'free';
          const isLab = member.status === 'lab';

          return (
            <div
              key={member.memberId}
              className="py-2 border-b border-[#E5E4DE] flex flex-col gap-1"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-[2px] shrink-0"
                    style={{ backgroundColor: member.color }}
                  />
                  <span className="text-xs font-semibold truncate">
                    {member.memberName}
                    {member.isOptional ? (
                      <span className="ml-1 text-[10px] font-normal text-[#555552]">(Opt)</span>
                    ) : null}
                  </span>
                </span>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span
                    className={`nb-pill text-[10px] py-0.5 px-1.5 ${
                      isFree
                        ? 'bg-[#ECFDF5] text-[#065F46] border-[#059669]'
                        : isLab
                          ? 'bg-[#FEFCE8] text-[#854D0E] border-[#CA8A04]'
                          : 'bg-[#F0EFEA] text-[#111111]'
                    }`}
                  >
                    {isFree ? 'Free' : isLab ? 'Lab' : 'Lec'}
                  </span>
                  <button
                    type="button"
                    disabled={!canToggle}
                    onClick={() => onToggleOptional(member.memberId)}
                    className="text-[10px] font-semibold px-1.5 py-0.5 rounded-[3px] border border-[#E5E4DE] hover:border-[#111111] cursor-pointer disabled:opacity-40"
                  >
                    {member.isOptional ? 'Req' : 'Opt'}
                  </button>
                </div>
              </div>

              <div className="pl-4 flex flex-wrap gap-x-2.5 text-[10px] text-[#555552]">
                {member.clashHours.length > 0 ? (
                  <span className="text-[#991B1B] font-medium">
                    Busy {member.clashHours.map((h) => formatHour(h)).join(', ')}
                  </span>
                ) : null}
                <span>Load {member.dailyBusyHours}/11h</span>
                <span>Streak {member.projectedStreak}h</span>
                {member.prevSlot && member.prevSlot !== 'free' ? (
                  <span>Prev: {member.prevSlot}</span>
                ) : null}
                {member.nextSlot && member.nextSlot !== 'free' ? (
                  <span>Next: {member.nextSlot}</span>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
