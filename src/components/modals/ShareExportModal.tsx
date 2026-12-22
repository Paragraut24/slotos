import { useMemo, useState } from 'react';
import { formatWindowRange } from '../../constants/schedule';
import { downloadIcsFile, formatInviteText } from '../../engine/icsExport';
import { encodeStateToHash } from '../../engine/shareCodec';
import type { AppSnapshot, CandidateWindow } from '../../types/schedule';
import { IconCalendar, IconCheck, IconCopy, IconDownload, IconLink } from '../ui/Icons';
import { Modal } from '../ui/Modal';

interface ShareExportModalProps {
  isOpen: boolean;
  snapshot: AppSnapshot;
  activeSlot: CandidateWindow | null;
  onClose: () => void;
}

export function ShareExportModal({
  isOpen,
  snapshot,
  activeSlot,
  onClose,
}: ShareExportModalProps) {
  const [meetingTitle, setMeetingTitle] = useState('Team Project Sync');
  const [copiedKey, setCopiedKey] = useState<'url' | 'invite' | null>(null);

  const shareUrl = useMemo(() => {
    if (typeof window === 'undefined') return '';
    return `${window.location.origin}${window.location.pathname}${encodeStateToHash(snapshot)}`;
  }, [snapshot]);

  const inviteText = useMemo(() => {
    if (!activeSlot) return '';
    return formatInviteText(
      activeSlot,
      snapshot.members,
      meetingTitle,
      snapshot.optionalMemberIds
    );
  }, [activeSlot, meetingTitle, snapshot.members, snapshot.optionalMemberIds]);

  const copyValue = async (text: string, key: 'url' | 'invite') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Share & Export"
      subtitle="Zero-database compressed link, .ics file, and invite text"
      icon={<IconLink size={16} />}
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold">Shareable link (no database needed)</label>
          <div className="flex items-center gap-2">
            <input
              readOnly
              value={shareUrl}
              className="nb-input flex-1 bg-[#FAF9F6] font-mono-num text-[11px]"
            />
            <button
              type="button"
              onClick={() => copyValue(shareUrl, 'url')}
              className="nb-btn nb-btn-ink px-3 py-1.5 text-xs shrink-0 flex items-center gap-1.5"
            >
              {copiedKey === 'url' ? <IconCheck size={13} /> : <IconCopy size={13} />}
              <span>{copiedKey === 'url' ? 'Copied' : 'Copy link'}</span>
            </button>
          </div>
        </div>

        <div className="pt-3 border-t border-[#E5E4DE] flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold flex items-center gap-1.5">
              <IconCalendar size={14} />
              Calendar event &amp; invite message
            </span>
            {activeSlot ? (
              <span className="nb-pill bg-[#ECFDF5] text-[#065F46] border-[#059669]">
                {activeSlot.day} {formatWindowRange(activeSlot.startHour, activeSlot.endHour)}
              </span>
            ) : null}
          </div>

          <input
            value={meetingTitle}
            onChange={(e) => setMeetingTitle(e.target.value)}
            placeholder="Meeting title..."
            className="nb-input w-full"
          />

          {activeSlot ? (
            <>
              <textarea
                readOnly
                rows={5}
                value={inviteText}
                className="nb-input w-full bg-[#FAF9F6] font-mono-num text-[11px]"
              />
              <div className="flex flex-wrap justify-end gap-2">
                <button
                  type="button"
                  onClick={() => copyValue(inviteText, 'invite')}
                  className="nb-btn px-3 py-2 text-xs flex items-center gap-1.5"
                >
                  {copiedKey === 'invite' ? <IconCheck size={13} /> : <IconCopy size={13} />}
                  <span>{copiedKey === 'invite' ? 'Copied' : 'Copy invite text'}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    downloadIcsFile(
                      activeSlot,
                      snapshot.members,
                      meetingTitle,
                      snapshot.optionalMemberIds
                    )
                  }
                  className="nb-btn nb-btn-primary px-3 py-2 text-xs flex items-center gap-1.5"
                >
                  <IconDownload size={13} />
                  <span>Download .ics</span>
                </button>
              </div>
            </>
          ) : (
            <div className="p-3 rounded-[5px] bg-[#FEFCE8] border border-[#CA8A04] text-xs text-[#854D0E]">
              Select a conflict-free or Almost-Free slot first to export an .ics event.
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
