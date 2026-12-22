import { useState, type ChangeEvent } from 'react';
import { Button, Input, Popup, TextArea } from 'pixel-retroui';
import { SESSION_GEMINI_KEY, formatWindowRange } from '../../constants/schedule';
import { extractTimetableWithGemini } from '../../engine/geminiImporter';
import { parseTimetableTextOffline } from '../../engine/offlineParser';
import type { ParsedSlotEntry, TeamMember } from '../../types/schedule';
import {
  IconCheck,
  IconClose,
  IconLock,
  IconSparkles,
  IconTrash,
  IconUpload,
} from '../ui/PixelIcons';

interface AiImportModalProps {
  isOpen: boolean;
  targetMember: TeamMember;
  onClose: () => void;
  onApply: (memberId: string, slots: ParsedSlotEntry[], mode: 'merge' | 'replace') => void;
}

const SAMPLE_TIMETABLE_TEXT = [
  'Mon/Wed 9-11 OS Lecture',
  'Tue 2-4 DBMS Lab',
  'Thu 10am-12pm CN Lec',
  'Fri 2pm-5pm ML Practical',
].join('\n');

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME = new Set(['image/png', 'image/jpeg', 'image/webp']);

function readInitialSessionKey(): string {
  try {
    return window.sessionStorage.getItem(SESSION_GEMINI_KEY) ?? '';
  } catch {
    return '';
  }
}

export function AiImportModal({
  isOpen,
  targetMember,
  onClose,
  onApply,
}: AiImportModalProps) {
  const [mode, setMode] = useState<'text' | 'photo'>('text');
  const [apiKey, setApiKey] = useState<string>(readInitialSessionKey);
  const [textInput, setTextInput] = useState<string>('');
  const [imageData, setImageData] = useState<{
    base64: string;
    mimeType: 'image/png' | 'image/jpeg' | 'image/webp';
    name: string;
    previewUrl: string;
  } | null>(null);
  const [parsedSlots, setParsedSlots] = useState<ParsedSlotEntry[]>([]);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const hasGeminiKey = apiKey.trim().length > 0;

  const handleApiKeyChange = (val: string) => {
    setApiKey(val);
    try {
      if (val.trim()) window.sessionStorage.setItem(SESSION_GEMINI_KEY, val.trim());
      else window.sessionStorage.removeItem(SESSION_GEMINI_KEY);
    } catch {
      // Ignore sessionStorage errors
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (!ALLOWED_MIME.has(file.type)) {
      setErrorMsg('Only PNG, JPG, or WebP timetable images are supported.');
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setErrorMsg('Image exceeds 5 MB limit. Please upload a smaller screenshot.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      setImageData({
        base64,
        mimeType: file.type as 'image/png' | 'image/jpeg' | 'image/webp',
        name: file.name,
        previewUrl: result,
      });
    };
    reader.readAsDataURL(file);
  };

  const handleExtract = async () => {
    setErrorMsg(null);
    setWarnings([]);

    if (mode === 'photo') {
      if (!imageData) {
        setErrorMsg('Select a timetable screenshot or photo first.');
        return;
      }
      if (!hasGeminiKey) {
        setErrorMsg('Photo extraction requires a Gemini API key, or switch to Paste Text.');
        return;
      }
      setLoading(true);
      try {
        const slots = await extractTimetableWithGemini({
          apiKey,
          image: { base64: imageData.base64, mimeType: imageData.mimeType },
        });
        setParsedSlots(slots);
        if (slots.length === 0) {
          setWarnings(['No lecture or lab blocks detected in the image.']);
        }
      } catch (err) {
        setErrorMsg(
          err instanceof Error
            ? `Gemini extraction failed: ${err.message}`
            : 'Gemini extraction failed. Check your API key or use Paste Text.'
        );
      } finally {
        setLoading(false);
      }
      return;
    }

    if (!textInput.trim()) {
      setErrorMsg('Paste timetable text or click Load Sample Text.');
      return;
    }

    if (hasGeminiKey) {
      setLoading(true);
      try {
        const slots = await extractTimetableWithGemini({ apiKey, text: textInput });
        setParsedSlots(slots);
        if (slots.length === 0) {
          const fallback = parseTimetableTextOffline(textInput);
          setParsedSlots(fallback.slots);
          setWarnings(fallback.warnings);
        }
      } catch {
        const fallback = parseTimetableTextOffline(textInput);
        setParsedSlots(fallback.slots);
        setWarnings([
          'Gemini call failed; fell back to built-in offline text parser.',
          ...fallback.warnings,
        ]);
      } finally {
        setLoading(false);
      }
    } else {
      const result = parseTimetableTextOffline(textInput);
      setParsedSlots(result.slots);
      setWarnings(result.warnings);
      if (result.slots.length === 0 && result.warnings.length === 0) {
        setErrorMsg('Could not detect any day/time blocks.');
      }
    }
  };

  const applyAndClose = (applyMode: 'merge' | 'replace') => {
    onApply(targetMember.id, parsedSlots, applyMode);
    setParsedSlots([]);
    onClose();
  };

  return (
    <Popup
      isOpen={isOpen}
      onClose={onClose}
      bg="#FFFDF7"
      baseBg="#F2ECE0"
      textColor="#1A1A1F"
      borderColor="#1A1A1F"
      className="max-w-2xl w-full"
    >
      <div className="flex flex-col gap-3 max-h-[82vh] overflow-y-auto pixel-scroll p-1">
        <div className="flex items-center justify-between gap-2 pb-2 border-b-2 border-[#1A1A1F]">
          <div className="flex items-center gap-2">
            <IconSparkles width={18} height={18} />
            <h3 className="font-pixel text-sm">
              IMPORT TIMETABLE -&gt; {targetMember.name.toUpperCase()}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close import modal"
            className="p-1 border-2 border-[#1A1A1F] bg-[#ECE5D5] cursor-pointer"
          >
            <IconClose width={14} height={14} />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 bg-[#ECE5D5] border-2 border-[#1A1A1F]">
          <div className="flex items-center gap-1.5 text-xs">
            <IconLock width={14} height={14} />
            <span className="font-pixel text-[10px]">GEMINI API KEY (SESSION ONLY):</span>
          </div>
          <div className="flex items-center gap-2 flex-1 min-w-[210px]">
            <Input
              type="password"
              value={apiKey}
              onChange={(e) => handleApiKeyChange(e.target.value)}
              placeholder="Optional for text, required for photo..."
              bg="#FFFDF7"
              textColor="#1A1A1F"
              borderColor="#1A1A1F"
              className="w-full text-xs"
            />
            <span
              className={`px-2 py-1 border border-[#1A1A1F] font-pixel text-[9px] shrink-0 ${
                hasGeminiKey ? 'bg-[#DCFCE7] text-[#14532D]' : 'bg-[#FEF9C3] text-[#713F12]'
              }`}
            >
              {hasGeminiKey ? 'GEMINI 3.8 FLASH' : 'OFFLINE PARSER'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setMode('text')}
            className={`py-2 font-pixel text-xs border-2 border-[#1A1A1F] cursor-pointer ${
              mode === 'text' ? 'bg-[#2B5B84] text-[#FFFDF7]' : 'bg-[#ECE5D5]'
            }`}
          >
            PASTE TEXT (NO KEY NEEDED)
          </button>
          <button
            type="button"
            onClick={() => setMode('photo')}
            className={`py-2 font-pixel text-xs border-2 border-[#1A1A1F] cursor-pointer ${
              mode === 'photo' ? 'bg-[#2B5B84] text-[#FFFDF7]' : 'bg-[#ECE5D5]'
            }`}
          >
            TIMETABLE PHOTO (GEMINI)
          </button>
        </div>

        {mode === 'text' ? (
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#52504A]">
                Example: &quot;Mon/Wed 9-11 OS Lec, Tue 2-4 DBMS Lab&quot;
              </span>
              <button
                type="button"
                onClick={() => setTextInput(SAMPLE_TIMETABLE_TEXT)}
                className="underline font-bold cursor-pointer"
              >
                Load Sample Text
              </button>
            </div>
            <TextArea
              rows={4}
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder="Paste your class & lab schedule..."
              bg="#FFFDF7"
              textColor="#1A1A1F"
              borderColor="#1A1A1F"
              className="w-full text-xs"
            />
          </div>
        ) : (
          <div className="p-4 border-2 border-dashed border-[#1A1A1F] bg-[#FFFDF7] flex flex-col items-center gap-3">
            <label className="cursor-pointer flex flex-col items-center gap-1.5 text-xs">
              <IconUpload width={24} height={24} />
              <span className="font-pixel text-[11px]">
                {imageData ? imageData.name : 'SELECT TIMETABLE PNG / JPG / WEBP (<= 5 MB)'}
              </span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
            {imageData ? (
              <img
                src={imageData.previewUrl}
                alt="Uploaded timetable preview"
                className="max-h-36 border-2 border-[#1A1A1F] object-contain"
              />
            ) : null}
          </div>
        )}

        <Button
          bg="#2B5B84"
          textColor="#FFFDF7"
          borderColor="#1A1A1F"
          shadow="#1A1A1F"
          disabled={loading}
          onClick={handleExtract}
          className="font-pixel text-xs py-2 flex items-center justify-center gap-2"
        >
          <IconSparkles width={14} height={14} />
          <span>{loading ? 'EXTRACTING SLOTS...' : 'EXTRACT SLOTS'}</span>
        </Button>

        {errorMsg ? (
          <div className="p-2.5 bg-[#FEE2E2] border-2 border-[#7F1D1D] text-xs text-[#7F1D1D]">
            {errorMsg}
          </div>
        ) : null}

        {warnings.length > 0 ? (
          <div className="p-2 bg-[#FEF9C3] border-2 border-[#713F12] text-[11px] text-[#713F12]">
            {warnings.map((w, i) => (
              <div key={i}>{w}</div>
            ))}
          </div>
        ) : null}

        {parsedSlots.length > 0 ? (
          <div className="flex flex-col gap-2 border-t-2 border-[#1A1A1F] pt-3">
            <div className="font-pixel text-[11px]">
              EXTRACTED REVIEW ({parsedSlots.length} BLOCKS)
            </div>
            <div className="max-h-40 overflow-y-auto pixel-scroll border-2 border-[#1A1A1F] bg-[#FFFDF7]">
              {parsedSlots.map((slot, idx) => (
                <div
                  key={`${slot.day}-${slot.startHour}-${idx}`}
                  className="px-2.5 py-1.5 border-b border-[#ECE5D5] flex items-center justify-between text-xs"
                >
                  <span>
                    <strong>{slot.day}</strong> {formatWindowRange(slot.startHour, slot.endHour)}{' '}
                    <span
                      className={`ml-1 px-1.5 py-0.5 font-pixel text-[9px] border border-[#1A1A1F] ${
                        slot.type === 'lab'
                          ? 'bg-[#FFEDD5] text-[#7C2D12]'
                          : 'bg-[#DBEAFE] text-[#1E3A8A]'
                      }`}
                    >
                      {slot.type.toUpperCase()}
                    </span>
                    {slot.label ? <span className="ml-2 text-[#52504A]">{slot.label}</span> : null}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setParsedSlots((prev) => prev.filter((_, itemIdx) => itemIdx !== idx))
                    }
                    className="p-1 text-[#7F1D1D] cursor-pointer"
                  >
                    <IconTrash width={12} height={12} />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap justify-end gap-2 pt-1">
              <Button
                bg="#ECE5D5"
                textColor="#1A1A1F"
                borderColor="#1A1A1F"
                shadow="#1A1A1F"
                onClick={() => applyAndClose('merge')}
                className="font-pixel text-[11px] px-3 py-1.5 flex items-center gap-1"
              >
                <IconCheck width={13} height={13} />
                <span>MERGE WITH EXISTING</span>
              </Button>
              <Button
                bg="#2B9348"
                textColor="#FFFDF7"
                borderColor="#1A1A1F"
                shadow="#1A1A1F"
                onClick={() => applyAndClose('replace')}
                className="font-pixel text-[11px] px-3 py-1.5 flex items-center gap-1"
              >
                <IconCheck width={13} height={13} />
                <span>REPLACE GRID</span>
              </Button>
            </div>
          </div>
        ) : null}
      </div>
    </Popup>
  );
}
