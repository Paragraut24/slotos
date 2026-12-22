import { useState } from 'react';
import { Button } from 'pixel-retroui';
import {
  DAYS,
  MAX_MEMBERS,
  MIN_MEMBERS,
  countMemberBusy,
} from '../../constants/schedule';
import type { DayKey, TeamMember } from '../../types/schedule';
import { OsWindow } from '../ui/OsWindow';
import {
  IconCopy,
  IconTrash,
  IconUserMinus,
  IconUserPlus,
  IconUsers,
} from '../ui/PixelIcons';

interface TeamRosterProps {
  members: TeamMember[];
  activeMemberId: string;
  optionalMemberIds: string[];
  onSelectMember: (id: string) => void;
  onAddMember: () => void;
  onRemoveMember: (id: string) => void;
  onRenameMember: (id: string, name: string) => void;
  onToggleOptional: (id: string) => void;
  onCopyDay: (memberId: string, sourceDay: DayKey, targetDays: DayKey[]) => void;
  onClearMember: (memberId: string) => void;
}

export function TeamRoster({
  members,
  activeMemberId,
  optionalMemberIds,
  onSelectMember,
  onAddMember,
  onRemoveMember,
  onRenameMember,
  onToggleOptional,
  onCopyDay,
  onClearMember,
}: TeamRosterProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState('');
  const [copySourceDay, setCopySourceDay] = useState<DayKey>('Mon');

  const optSet = new Set(optionalMemberIds);
  const requiredCount = members.length - optionalMemberIds.length;
  const activeMember = members.find((m) => m.id === activeMemberId) ?? members[0];

  const startRename = (member: TeamMember) => {
    setEditingId(member.id);
    setDraftName(member.name);
  };

  const commitRename = (memberId: string) => {
    if (draftName.trim().length > 0) {
      onRenameMember(memberId, draftName);
    }
    setEditingId(null);
  };

  const handleCopyAllWeekdays = () => {
    const targets = DAYS.filter((d) => d !== copySourceDay && d !== 'Sat');
    onCopyDay(activeMember.id, copySourceDay, targets);
  };

  return (
    <OsWindow
      title={`TEAM_ROSTER (${members.length}/${MAX_MEMBERS})`}
      icon={<IconUsers width={16} height={16} />}
      className="h-full"
      bodyClassName="p-3 flex flex-col gap-3 overflow-y-auto pixel-scroll"
      rightSlot={
        <button
          type="button"
          onClick={onAddMember}
          disabled={members.length >= MAX_MEMBERS}
          title="Add team member (max 6)"
          className="px-1.5 py-0.5 bg-[#FFFDF7] text-[#1A1A1F] border-2 border-[#1A1A1F] font-pixel text-[10px] flex items-center gap-1 cursor-pointer disabled:opacity-45"
        >
          <IconUserPlus width={12} height={12} />
          ADD
        </button>
      }
    >
      <div className="p-2 bg-[#ECE5D5] border-2 border-[#1A1A1F] text-[11px] text-[#52504A] leading-snug">
        Pick a member below to edit their classes. <strong>REQ</strong> = required,{' '}
        <strong>OPT</strong> = What-If optional.
      </div>

      <div className="flex flex-col gap-2">
        {members.map((member) => {
          const isActive = member.id === activeMember.id;
          const isOptional = optSet.has(member.id);
          const { lecture, lab } = countMemberBusy(member);
          const canMakeOptional = isOptional || requiredCount > 1;

          return (
            <div
              key={member.id}
              onClick={() => onSelectMember(member.id)}
              className={`p-2.5 border-2 border-[#1A1A1F] cursor-pointer transition-colors ${
                isActive
                  ? 'bg-[#EDE9FE] shadow-[3px_3px_0_#1A1A1F]'
                  : 'bg-[#FFFDF7] hover:bg-[#ECE5D5]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <span
                    className="w-3.5 h-3.5 shrink-0 border-2 border-[#1A1A1F]"
                    style={{ backgroundColor: member.color }}
                  />
                  {editingId === member.id ? (
                    <input
                      autoFocus
                      value={draftName}
                      maxLength={24}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) => setDraftName(e.target.value)}
                      onBlur={() => commitRename(member.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') commitRename(member.id);
                        if (e.key === 'Escape') setEditingId(null);
                      }}
                      className="w-full px-1.5 py-0.5 text-xs font-bold bg-[#FFFDF7] border-2 border-[#1A1A1F]"
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectMember(member.id);
                      }}
                      onDoubleClick={(e) => {
                        e.stopPropagation();
                        startRename(member);
                      }}
                      title="Double-click to rename"
                      className="text-left text-xs font-bold truncate cursor-pointer"
                    >
                      {member.name}
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={!canMakeOptional}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleOptional(member.id);
                    }}
                    title={
                      isOptional
                        ? 'Optional in What-If simulation (click to require)'
                        : 'Required member (click to mark optional)'
                    }
                    className={`px-1.5 py-0.5 font-pixel text-[9px] border border-[#1A1A1F] cursor-pointer disabled:opacity-40 ${
                      isOptional
                        ? 'bg-[#FEF9C3] text-[#713F12]'
                        : 'bg-[#DCFCE7] text-[#14532D]'
                    }`}
                  >
                    {isOptional ? 'OPT' : 'REQ'}
                  </button>

                  {members.length > MIN_MEMBERS ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemoveMember(member.id);
                      }}
                      title={`Remove ${member.name}`}
                      className="p-0.5 text-[#7F1D1D] hover:bg-[#FEE2E2] border border-transparent hover:border-[#1A1A1F] cursor-pointer"
                    >
                      <IconUserMinus width={13} height={13} />
                    </button>
                  ) : null}
                </div>
              </div>

              <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#52504A]">
                <span>
                  <strong className="text-[#1E3A8A]">{lecture} Lec</strong> •{' '}
                  <strong className="text-[#7C2D12]">{lab} Lab</strong>
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    startRename(member);
                  }}
                  className="text-[10px] underline hover:text-[#1A1A1F] cursor-pointer"
                >
                  Rename
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-auto pt-3 border-t-2 border-dashed border-[#CFC6B2] flex flex-col gap-2">
        <div className="font-pixel text-[10px] text-[#52504A]">
          QUICK TOOLS: {activeMember.name.toUpperCase()}
        </div>

        <div className="flex items-center gap-1.5">
          <select
            aria-label="Source day to copy"
            value={copySourceDay}
            onChange={(e) => setCopySourceDay(e.target.value as DayKey)}
            className="px-2 py-1 text-xs bg-[#FFFDF7] border-2 border-[#1A1A1F] font-mono-body"
          >
            {DAYS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
          <Button
            bg="#ECE5D5"
            textColor="#1A1A1F"
            borderColor="#1A1A1F"
            shadow="#1A1A1F"
            onClick={handleCopyAllWeekdays}
            className="flex-1 font-pixel text-[10px] py-1 px-2 flex items-center justify-center gap-1"
          >
            <IconCopy width={12} height={12} />
            <span>COPY TO MON-FRI</span>
          </Button>
        </div>

        <Button
          bg="#FEE2E2"
          textColor="#7F1D1D"
          borderColor="#1A1A1F"
          shadow="#1A1A1F"
          onClick={() => onClearMember(activeMember.id)}
          className="w-full font-pixel text-[10px] py-1.5 flex items-center justify-center gap-1.5"
        >
          <IconTrash width={12} height={12} />
          <span>CLEAR {activeMember.name.toUpperCase()} GRID</span>
        </Button>
      </div>
    </OsWindow>
  );
}
