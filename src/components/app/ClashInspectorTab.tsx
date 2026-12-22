import { ProgressBar } from 'pixel-retroui';
import { formatHour, formatWindowRange } from '../../constants/schedule';
import type { ClashDetail } from '../../types/schedule';
import { IconCheck, IconClock, IconLab, IconLecture } from '../ui/PixelIcons';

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
  return (
    <div className="flex flex-col gap-3">
      <div className="p-3 bg-[#ECE5D5] border-2 border-[#1A1A1F] flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="font-pixel text-xs flex items-center gap-1.5">
            <IconClock width={14} height={14} />
            {detail.day} {formatWindowRange(detail.startHour, detail.endHour)}
          </span>
          <span
            className={`px-2 py-0.5 border border-[#1A1A1F] font-pixel text-[10px] ${
              detail.staminaScore === null
                ? 'bg-[#FEE2E2] text-[#7F1D1D]'
                : detail.staminaScore >= 80
                  ? 'bg-[#DCFCE7] text-[#14532D]'
                  : 'bg-[#FEF9C3] text-[#713F12]'
            }`}
          >
            {detail.staminaScore === null ? 'CLASH DETECTED' : `${detail.staminaScore}/100 ${detail.tier}`}
          </span>
        </div>

        {detail.staminaScore !== null ? (
          <ProgressBar
            progress={detail.staminaScore}
            size="sm"
            color={detail.staminaScore >= 80 ? '#2B9348' : '#CA8A04'}
            borderColor="#1A1A1F"
          />
        ) : null}
      </div>

      <div className="flex flex-col gap-2">
        {detail.memberDetails.map((member) => {
          const canToggle = member.isOptional || requiredCount > 1;
          const isFree = member.status === 'free';
          const isLab = member.status === 'lab';

          return (
            <div
              key={member.memberId}
              className={`p-2.5 border-2 border-[#1A1A1F] ${
                isFree
                  ? 'bg-[#FFFDF7]'
                  : member.isOptional
                    ? 'bg-[#FEF9C3]/60'
                    : 'bg-[#FEE2E2]/70'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-3 h-3 shrink-0 border border-[#1A1A1F]"
                    style={{ backgroundColor: member.color }}
                  />
                  <span className="text-xs font-bold truncate">{member.memberName}</span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span
                    className={`px-1.5 py-0.5 border border-[#1A1A1F] font-pixel text-[9px] flex items-center gap-1 ${
                      isFree
                        ? 'bg-[#DCFCE7] text-[#14532D]'
                        : isLab
                          ? 'bg-[#FFEDD5] text-[#7C2D12]'
                          : 'bg-[#DBEAFE] text-[#1E3A8A]'
                    }`}
                  >
                    {isFree ? (
                      <>
                        <IconCheck width={10} height={10} /> FREE
                      </>
                    ) : isLab ? (
                      <>
                        <IconLab width={10} height={10} /> LAB CLASH
                      </>
                    ) : (
                      <>
                        <IconLecture width={10} height={10} /> LEC CLASH
                      </>
                    )}
                  </span>

                  <button
                    type="button"
                    disabled={!canToggle}
                    onClick={() => onToggleOptional(member.memberId)}
                    className={`px-1.5 py-0.5 border border-[#1A1A1F] font-pixel text-[9px] cursor-pointer disabled:opacity-40 ${
                      member.isOptional ? 'bg-[#FEF9C3]' : 'bg-[#ECE5D5]'
                    }`}
                  >
                    {member.isOptional ? 'OPT' : 'REQ'}
                  </button>
                </div>
              </div>

              <div className="mt-1.5 text-[11px] text-[#52504A] flex flex-wrap gap-x-3 gap-y-0.5">
                {member.clashHours.length > 0 ? (
                  <span className="text-[#7F1D1D] font-bold">
                    Busy: {member.clashHours.map((h) => formatHour(h)).join(', ')}
                  </span>
                ) : null}
                <span>Day load: {member.dailyBusyHours}/11h</span>
                <span>Streak: {member.projectedStreak}h</span>
                {member.prevSlot && member.prevSlot !== 'free' ? (
                  <span>Before: {member.prevSlot.toUpperCase()}</span>
                ) : null}
                {member.nextSlot && member.nextSlot !== 'free' ? (
                  <span>After: {member.nextSlot.toUpperCase()}</span>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
