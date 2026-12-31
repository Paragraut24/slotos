import { useState } from 'react';
import {
  DAYS,
  MAX_MEMBERS,
  MIN_MEMBERS,
  countMemberBusy,
} from '../../constants/schedule';
import type { DayKey, TeamMember } from '../../types/schedule';
import {
  IconCopy,
  IconEdit,
  IconPlus,
  IconSparkles,
  IconTrash,
  IconUserMinus,
  IconUserPlus,
} from '../ui/Icons';

interface TeamRosterProps {
  members: TeamMember[];
  activeMemberId: string;
  optionalMemberIds: string[];
  onSelectMember: (id: string) => void;
  onEditMemberSchedule: (id: string) => void;
  onAddMember: () => void;
  onRemoveMember: (id: string) => void;
  onRenameMember: (id: string, name: string) => void;
  onToggleOptional: (id: string) => void;
  onCopyDay: (memberId: string, sourceDay: DayKey, targetDays: DayKey[]) => void;
  onClearMember: (memberId: string) => void;
  onOpenAiImport: () => void;
}

export function TeamRoster({
  members,
  activeMemberId,
  optionalMemberIds,
  onSelectMember,
  onEditMemberSchedule,
  onAddMember,
  onRemoveMember,
  onRenameMember,
  onToggleOptional,
  onCopyDay,
  onClearMember,
  onOpenAiImport,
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

  const handleCopyWeekdays = () => {
    const targets = DAYS.filter((d) => d !== copySourceDay && d !== 'Sat');
    onCopyDay(activeMember.id, copySourceDay, targets);
  };

  return (
    <aside className="flex flex-col gap-3">
      <button
        type="button"
        onClick={() => onEditMemberSchedule(activeMember.id)}
        className="nb-btn nb-btn-primary w-full py-2.5 px-3 text-xs flex items-center justify-center gap-2"
      >
        <IconPlus size={15} />
        <span>Mark Busy Slot</span>
      </button>

      <button
        type="button"
        onClick={onOpenAiImport}
        className="nb-btn w-full py-2 px-3 text-xs flex items-center justify-center gap-2"
      >
        <IconSparkles size={14} />
        <span>Import Timetable</span>
      </button>

      <div data-tour="roster" className="nb-subpanel p-3 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="font-display text-xs font-bold uppercase tracking-wider">
            Team Calendars
          </span>
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] text-neutral-600">
              {requiredCount}/{members.length} req
            </span>
            <button
              type="button"
              onClick={onAddMember}
              disabled={members.length >= MAX_MEMBERS}
              title="Add teammate (max 6)"
              className="p-1 rounded-[4px] border border-[#111111] bg-neutral-100 hover:bg-neutral-200 cursor-pointer disabled:opacity-40"
            >
              <IconUserPlus size={13} />
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-1">
          {members.map((member) => {
            const isActive = member.id === activeMember.id;
            const isOptional = optSet.has(member.id);
            const { lecture, lab } = countMemberBusy(member);
            const canToggle = isOptional || requiredCount > 1;

            return (
              <div
                key={member.id}
                className={`p-1.5 rounded-[5px] border transition-colors ${
                  isActive
                    ? 'bg-[#D6F8EA] border-[#059669]'
                    : 'bg-[#FFFFFF] border-transparent hover:bg-[#ECFDF5]'
                }`}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <input
                      type="checkbox"
                      checked={!isOptional}
                      disabled={!canToggle}
                      onChange={() => onToggleOptional(member.id)}
                      title={
                        isOptional
                          ? 'Unchecked = Optional (click to require)'
                          : 'Checked = Required (click to make optional)'
                      }
                      className="w-4 h-4 cursor-pointer shrink-0 disabled:opacity-40"
                      style={{ accentColor: 'var(--accent)' }}
                    />
                    {editingId === member.id ? (
                      <input
                        autoFocus
                        value={draftName}
                        maxLength={24}
                        onChange={(e) => setDraftName(e.target.value)}
                        onBlur={() => commitRename(member.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') commitRename(member.id);
                          if (e.key === 'Escape') setEditingId(null);
                        }}
                        className="w-full px-1.5 py-0.5 text-xs font-semibold bg-[#FFFFFF] border border-[#111111] rounded-[3px]"
                      />
                    ) : (
                      <button
                        type="button"
                        onClick={() => onSelectMember(member.id)}
                        onDoubleClick={() => startRename(member)}
                        title="Click to select, double-click to rename"
                        className={`text-left text-xs font-semibold truncate cursor-pointer ${
                          isOptional ? 'line-through text-neutral-600' : 'text-[#111111]'
                        }`}
                      >
                        {member.name}
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onEditMemberSchedule(member.id)}
                      className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-[3px] border cursor-pointer ${
                        isActive
                          ? 'bg-[#111111] text-[#FFFFFF] border-[#111111]'
                          : 'bg-[#FFFFFF] text-neutral-600 border-neutral-200 hover:border-[#111111]'
                      }`}
                    >
                      {isActive ? 'Active' : 'View'}
                    </button>
                    {members.length > MIN_MEMBERS ? (
                      <button
                        type="button"
                        onClick={() => onRemoveMember(member.id)}
                        title={`Remove ${member.name}`}
                        className="p-0.5 text-neutral-600 hover:text-[#991B1B] cursor-pointer"
                      >
                        <IconUserMinus size={13} />
                      </button>
                    ) : null}
                  </div>
                </div>

                <div className="pl-6 mt-0.5 flex items-center justify-between text-[10px] text-neutral-600">
                  <span>
                    {lecture} Lec • {lab} Lab
                  </span>
                  <button
                    type="button"
                    onClick={() => startRename(member)}
                    title="Rename member"
                    className="flex items-center gap-0.5 hover:text-[#111111] cursor-pointer"
                  >
                    <IconEdit size={10} />
                    <span>Rename</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="pt-2 border-t border-neutral-200 text-[11px] text-neutral-600">
          Uncheck a teammate to simulate optional attendance.
        </div>
      </div>

      <div className="nb-subpanel p-3 flex flex-col gap-2">
        <div className="text-[11px] font-bold truncate">
          Tools: {activeMember.name}
        </div>
        <div className="flex items-center gap-1.5">
          <select
            aria-label="Source day to copy"
            value={copySourceDay}
            onChange={(e) => setCopySourceDay(e.target.value as DayKey)}
            className="nb-input py-1 px-1.5 text-[11px]"
          >
            {DAYS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleCopyWeekdays}
            className="nb-btn flex-1 py-1 px-2 text-[11px] flex items-center justify-center gap-1"
          >
            <IconCopy size={12} />
            <span>Copy Mon-Fri</span>
          </button>
        </div>
        <button
          type="button"
          onClick={() => onClearMember(activeMember.id)}
          className="nb-btn w-full py-1 px-2 text-[11px] text-[#991B1B] flex items-center justify-center gap-1"
        >
          <IconTrash size={12} />
          <span>Clear {activeMember.name}</span>
        </button>
      </div>
    </aside>
  );
}
