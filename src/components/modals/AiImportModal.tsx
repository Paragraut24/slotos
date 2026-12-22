import { useState, type ChangeEvent } from 'react';
import { SESSION_GEMINI_KEY, formatWindowRange } from '../../constants/schedule';
import { extractTimetableWithGemini } from '../../engine/geminiImporter';
import { parseTimetableTextOffline } from '../../engine/offlineParser';
import type { ParsedSlotEntry, TeamMember } from '../../types/schedule';
import { IconCheck, IconLock, IconSparkles, IconTrash, IconUpload } from '../ui/Icons';
import { Modal } from '../ui/Modal';

interface AiImportModalProps {
  isOpen: boolean;
  targetMember: TeamMember;
  onClose: () => void;
  onApply: (memberId: string, slots: ParsedSlotEntry[], mode: 'merge' | 'replace') => void;
}

const SAMPLE_TEXT = [
  'Mon/Wed 9-11 OS Lecture',
  'Tue 2-4 DBMS Lab',
  'Thu 10am-12pm CN Lec',
  'Fri 2pm-5pm ML Practical',
].join('\n');

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME = new Set(['image/png', 'image/jpeg', 'image/webp']);

function readSessionKey(): string {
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
  const [apiKey, setApiKey] = useState<string>(readSessionKey);
  const [textInput, setTextInput] = useState('');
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
      // Ignore storage error
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (!ALLOWED_MIME.has(file.type)) {
      setErrorMsg('Only PNG, JPG, or WebP images are supported.');
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setErrorMsg('Image exceeds 5 MB limit.');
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
      if (!imageData) return setErrorMsg('Select a timetable screenshot first.');
      if (!hasGeminiKey) {
        return setErrorMsg('Photo extraction requires a Gemini API key, or use Paste Text.');
      }
      setLoading(true);
      try {
        const slots = await extractTimetableWithGemini({
          apiKey,
          image: { base64: imageData.base64, mimeType: imageData.mimeType },
        });
        setParsedSlots(slots);
        if (slots.length === 0) setWarnings(['No lecture or lab blocks detected in the image.']);
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Gemini extraction failed.');
      } finally {
        setLoading(false);
      }
      return;
    }

    if (!textInput.trim()) return setErrorMsg('Paste timetable text or load the sample.');

    if (hasGeminiKey) {
      setLoading(true);
      try {
        const slots = await extractTimetableWithGemini({ apiKey, text: textInput });
        if (slots.length > 0) setParsedSlots(slots);
        else {
          const fb = parseTimetableTextOffline(textInput);
          setParsedSlots(fb.slots);
          setWarnings(fb.warnings);
        }
      } catch {
        const fb = parseTimetableTextOffline(textInput);
        setParsedSlots(fb.slots);
        setWarnings(['Gemini failed; used built-in offline parser.', ...fb.warnings]);
      } finally {
        setLoading(false);
      }
    } else {
      const result = parseTimetableTextOffline(textInput);
      setParsedSlots(result.slots);
      setWarnings(result.warnings);
      if (result.slots.length === 0 && result.warnings.length === 0) {
        setErrorMsg('Could not detect any valid day/time blocks.');
      }
    }
  };

  const applyAndClose = (applyMode: 'merge' | 'replace') => {
    onApply(targetMember.id, parsedSlots, applyMode);
    setParsedSlots([]);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Import Timetable for ${targetMember.name}`}
      subtitle="Paste text offline or extract screenshots with Gemini 3.8 Flash"
      icon={<IconSparkles size={16} />}
      maxWidthClass="max-w-2xl"
    >
      <div className="flex flex-col gap-3.5">
        <div className="p-2.5 bg-[#FAF9F6] border-[1.5px] border-[#111111] rounded-[5px] flex flex-wrap items-center gap-2">
          <span className="flex items-center gap-1.5 text-[11px] font-semibold text-[#555552]">
            <IconLock size={13} />
            Gemini key (session only)
          </span>
          <input
            type="password"
            value={apiKey}
            onChange={(e) => handleApiKeyChange(e.target.value)}
            placeholder="Optional for text, required for photo..."
            className="nb-input flex-1 min-w-[180px]"
          />
          <span
            className={`nb-pill ${
              hasGeminiKey
                ? 'bg-[#ECFDF5] text-[#065F46] border-[#059669]'
                : 'bg-[#F0EFEA] text-[#555552]'
            }`}
          >
            {hasGeminiKey ? 'Gemini Ready' : 'Offline Parser'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-1 p-1 bg-[#F0EFEA] border-[1.5px] border-[#111111] rounded-[5px]">
          <button
            type="button"
            onClick={() => setMode('text')}
            className={`py-1.5 text-xs font-semibold rounded-[3px] cursor-pointer ${
              mode === 'text' ? 'bg-[#111111] text-[#FFFFFF]' : 'text-[#555552]'
            }`}
          >
            Paste Text (No key needed)
          </button>
          <button
            type="button"
            onClick={() => setMode('photo')}
            className={`py-1.5 text-xs font-semibold rounded-[3px] cursor-pointer ${
              mode === 'photo' ? 'bg-[#111111] text-[#FFFFFF]' : 'text-[#555552]'
            }`}
          >
            Upload Photo (Gemini)
          </button>
        </div>

        {mode === 'text' ? (
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-[11px] text-[#555552]">
              <span>Example: &quot;Mon/Wed 9-11 OS Lec, Tue 2-4 DBMS Lab&quot;</span>
              <button
                type="button"
                onClick={() => setTextInput(SAMPLE_TEXT)}
                className="font-semibold text-[#111111] underline cursor-pointer"
              >
                Load sample
              </button>
            </div>
            <textarea
              rows={4}
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder="Paste your lecture and lab schedule..."
              className="nb-input w-full font-mono-num"
            />
          </div>
        ) : (
          <div className="p-5 border-2 border-dashed border-[#111111] rounded-[5px] bg-[#FAF9F6] flex flex-col items-center gap-3">
            <label className="cursor-pointer flex flex-col items-center gap-1.5 text-xs">
              <IconUpload size={22} />
              <span className="font-semibold">
                {imageData ? imageData.name : 'Select PNG, JPG, or WebP (max 5 MB)'}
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
                alt="Timetable preview"
                className="max-h-36 border border-[#111111] rounded-[4px] object-contain"
              />
            ) : null}
          </div>
        )}

        <button
          type="button"
          disabled={loading}
          onClick={handleExtract}
          className="nb-btn nb-btn-primary py-2 text-xs flex items-center justify-center gap-2"
        >
          <IconSparkles size={14} />
          <span>{loading ? 'Extracting slots...' : 'Extract Slots'}</span>
        </button>

        {errorMsg ? (
          <div className="p-2.5 rounded-[4px] bg-[#FEF2F2] border border-[#DC2626] text-xs text-[#991B1B]">
            {errorMsg}
          </div>
        ) : null}

        {warnings.length > 0 ? (
          <div className="p-2.5 rounded-[4px] bg-[#FEFCE8] border border-[#CA8A04] text-[11px] text-[#854D0E]">
            {warnings.map((w, i) => (
              <div key={i}>{w}</div>
            ))}
          </div>
        ) : null}

        {parsedSlots.length > 0 ? (
          <div className="pt-3 border-t border-[#E5E4DE] flex flex-col gap-2">
            <div className="text-xs font-bold">
              Review extracted blocks ({parsedSlots.length})
            </div>
            <div className="max-h-40 overflow-y-auto nb-scroll border-[1.5px] border-[#111111] rounded-[5px]">
              {parsedSlots.map((slot, idx) => (
                <div
                  key={`${slot.day}-${slot.startHour}-${idx}`}
                  className="px-3 py-1.5 border-b border-[#E5E4DE] flex items-center justify-between text-xs"
                >
                  <span className="flex items-center gap-2 flex-wrap">
                    <strong>{slot.day}</strong>
                    <span className="font-mono-num text-[11px] text-[#555552]">
                      {formatWindowRange(slot.startHour, slot.endHour)}
                    </span>
                    <span
                      className={`nb-pill text-[10px] py-0 px-1.5 ${
                        slot.type === 'lab'
                          ? 'bg-[#FEFCE8] text-[#854D0E] border-[#CA8A04]'
                          : 'bg-[#F0EFEA] text-[#111111]'
                      }`}
                    >
                      {slot.type === 'lab' ? 'Lab' : 'Lecture'}
                    </span>
                    {slot.label ? <span className="text-[#555552]">{slot.label}</span> : null}
                  </span>
                  <button
                    type="button"
                    onClick={() => setParsedSlots((p) => p.filter((_, i) => i !== idx))}
                    className="p-1 text-[#555552] hover:text-[#991B1B] cursor-pointer"
                  >
                    <IconTrash size={13} />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => applyAndClose('merge')}
                className="nb-btn px-3 py-1.5 text-xs flex items-center gap-1"
              >
                <IconCheck size={13} />
                <span>Merge with existing</span>
              </button>
              <button
                type="button"
                onClick={() => applyAndClose('replace')}
                className="nb-btn nb-btn-primary px-3 py-1.5 text-xs flex items-center gap-1"
              >
                <IconCheck size={13} />
                <span>Replace schedule</span>
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </Modal>
  );
}
