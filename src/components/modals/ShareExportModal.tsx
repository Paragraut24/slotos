import { useMemo, useState } from 'react';
import { Button, Input, Popup, TextArea } from 'pixel-retroui';
import { formatWindowRange } from '../../constants/schedule';
import { downloadIcsFile, formatInviteText } from '../../engine/icsExport';
import { encodeStateToHash } from '../../engine/shareCodec';
import type { AppSnapshot, CandidateWindow } from '../../types/schedule';
import {
  IconCalendar,
  IconCheck,
  IconClose,
  IconCopy,
  IconDownload,
  IconLink,
} from '../ui/PixelIcons';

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
    const hash = encodeStateToHash(snapshot);
    return `${window.location.origin}${window.location.pathname}${hash}`;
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
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <Popup
      isOpen={isOpen}
      onClose={onClose}
      bg="#FFFDF7"
      baseBg="#F2ECE0"
      textColor="#1A1A1F"
      borderColor="#1A1A1F"
      className="max-w-xl w-full"
    >
      <div className="flex flex-col gap-3.5 p-1">
        <div className="flex items-center justify-between gap-2 pb-2 border-b-2 border-[#1A1A1F]">
          <div className="flex items-center gap-2">
            <IconLink width={18} height={18} />
            <h3 className="font-pixel text-sm">ZERO-DB SHARE &amp; EXPORT</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share modal"
            className="p-1 border-2 border-[#1A1A1F] bg-[#ECE5D5] cursor-pointer"
          >
            <IconClose width={14} height={14} />
          </button>
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="font-pixel text-[10px] text-[#52504A]">
            COMPRESSED SHARE LINK (NO DATABASE NEEDED)
          </div>
          <div className="flex items-center gap-2">
            <Input
              readOnly
              value={shareUrl}
              bg="#ECE5D5"
              textColor="#1A1A1F"
              borderColor="#1A1A1F"
              className="w-full text-xs"
            />
            <Button
              bg="#2B5B84"
              textColor="#FFFDF7"
              borderColor="#1A1A1F"
              shadow="#1A1A1F"
              onClick={() => copyValue(shareUrl, 'url')}
              className="font-pixel text-[10px] px-3 py-2 shrink-0 flex items-center gap-1"
            >
              {copiedKey === 'url' ? <IconCheck width={13} height={13} /> : <IconCopy width={13} height={13} />}
              <span>{copiedKey === 'url' ? 'COPIED' : 'COPY URL'}</span>
            </Button>
          </div>
        </div>

        <div className="border-t-2 border-dashed border-[#CFC6B2] pt-3 flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-pixel text-[10px] text-[#52504A] flex items-center gap-1">
              <IconCalendar width={13} height={13} />
              CALENDAR &amp; TEAM INVITE
            </span>
            {activeSlot ? (
              <span className="px-2 py-0.5 bg-[#DCFCE7] border border-[#1A1A1F] font-pixel text-[10px] text-[#14532D]">
                {activeSlot.day} {formatWindowRange(activeSlot.startHour, activeSlot.endHour)}
              </span>
            ) : null}
          </div>

          <Input
            value={meetingTitle}
            onChange={(e) => setMeetingTitle(e.target.value)}
            placeholder="Meeting title..."
            bg="#FFFDF7"
            textColor="#1A1A1F"
            borderColor="#1A1A1F"
            className="w-full text-xs"
          />

          {activeSlot ? (
            <>
              <TextArea
                readOnly
                rows={5}
                value={inviteText}
                bg="#ECE5D5"
                textColor="#1A1A1F"
                borderColor="#1A1A1F"
                className="w-full text-xs"
              />
              <div className="flex flex-wrap justify-end gap-2">
                <Button
                  bg="#ECE5D5"
                  textColor="#1A1A1F"
                  borderColor="#1A1A1F"
                  shadow="#1A1A1F"
                  onClick={() => copyValue(inviteText, 'invite')}
                  className="font-pixel text-[10px] px-3 py-2 flex items-center gap-1.5"
                >
                  {copiedKey === 'invite' ? <IconCheck width={13} height={13} /> : <IconCopy width={13} height={13} />}
                  <span>{copiedKey === 'invite' ? 'INVITE COPIED' : 'COPY INVITE TEXT'}</span>
                </Button>
                <Button
                  bg="#2B9348"
                  textColor="#FFFDF7"
                  borderColor="#1A1A1F"
                  shadow="#1A1A1F"
                  onClick={() =>
                    downloadIcsFile(
                      activeSlot,
                      snapshot.members,
                      meetingTitle,
                      snapshot.optionalMemberIds
                    )
                  }
                  className="font-pixel text-[10px] px-3 py-2 flex items-center gap-1.5"
                >
                  <IconDownload width={13} height={13} />
                  <span>DOWNLOAD .ICS</span>
                </Button>
              </div>
            </>
          ) : (
            <div className="p-3 bg-[#FEF9C3] border-2 border-[#713F12] text-xs text-[#713F12]">
              Select a conflict-free or Almost-Free slot first to generate an .ics calendar event.
            </div>
          )}
        </div>
      </div>
    </Popup>
  );
}
