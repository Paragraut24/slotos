import { useState } from 'react';
import { Button, Popup, ProgressBar } from 'pixel-retroui';
import {
  IconArrowRight,
  IconCheck,
  IconClose,
  IconFlag,
  IconHeatmap,
  IconInfo,
  IconLab,
  IconLink,
  IconSparkles,
  IconUsers,
} from '../ui/PixelIcons';

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoadDemo: () => void;
}

interface TourStep {
  title: string;
  badge: string;
  summary: string;
  bullets: string[];
  tip: string;
  icon: 'users' | 'lab' | 'heatmap' | 'share';
}

const TOUR_STEPS: TourStep[] = [
  {
    title: '1. BUILD YOUR TEAM ROSTER',
    badge: 'LEFT PANEL • 2 TO 6 MEMBERS',
    summary:
      'Start by selecting a teammate on the left panel. Everything you paint or import applies to the highlighted teammate.',
    bullets: [
      'Click + ADD in the Roster header to add up to 6 members.',
      'Double-click any name (or click Rename) to personalize it.',
      'REQ = must attend the meeting. OPT = optional for What-If simulation.',
    ],
    tip: 'Want to see it working immediately? Use Load Demo Squad at the end of this guide.',
    icon: 'users',
  },
  {
    title: '2. MARK BUSY LECTURES & LABS',
    badge: 'CENTER PANEL • EDIT MODE OR AI IMPORT',
    summary:
      'Mark when each member is busy (Mon-Sat, 8 AM-7 PM). Leave free hours blank—SlotOS finds the gaps automatically.',
    bullets: [
      'Choose LECTURE (cobalt) or LAB (terracotta) brush, then click or drag across cells.',
      'Right-click any cell to erase it quickly, or use COPY TO MON-FRI for repeating mornings.',
      'Have a timetable screenshot or text? Click AI IMPORT in the top bar (works offline for text!).',
    ],
    tip: 'Labs carry a higher fatigue weight than Lectures so SlotOS avoids booking right after heavy practicals.',
    icon: 'lab',
  },
  {
    title: '3. READ THE HEATMAP & STAMINA SCORE',
    badge: 'CENTER HEATMAP • RIGHT PANEL RANKED',
    summary:
      'Switch SPAN (1H / 2H / 3H) in the top bar. Green cells show everyone is free; Ranked Slots scores each window from 0 to 100.',
    bullets: [
      'OPTIMAL (80-100): Clean buffer before and after classes for every required member.',
      'FATIGUING (<60): Penalized for post-lab exhaustion, sandwich traps, 4h+ streaks, or lunch overlap.',
      'Click any cell on the Team Heatmap to inspect exact clashes per teammate.',
    ],
    tip: 'In SPLIT view, both your active member Edit Grid and the Team Heatmap stay visible together.',
    icon: 'heatmap',
  },
  {
    title: '4. SOLVE DEADLOCKS & SHARE ZERO-DB',
    badge: 'ALMOST FREE • .ICS & URL HASH',
    summary:
      'When no 100% free slot exists, SlotOS does not dead-end. Use Almost Free and Share/Export to lock the meeting.',
    bullets: [
      'ALMOST FREE tab surfaces 1-clash near-misses and ranks movable Lectures ahead of Labs.',
      'Click MAKE [NAME] OPTIONAL to simulate skipping 1 person and instantly unlock the slot.',
      'Click SHARE / .ICS to copy a compressed #s= link (no login/DB) or download a calendar invite.',
    ],
    tip: 'You can reopen this guide anytime by clicking ? GUIDE in the top header.',
    icon: 'share',
  },
];

function StepIcon({ kind }: { kind: TourStep['icon'] }) {
  if (kind === 'users') return <IconUsers width={22} height={22} />;
  if (kind === 'lab') return <IconLab width={22} height={22} />;
  if (kind === 'heatmap') return <IconHeatmap width={22} height={22} />;
  return <IconLink width={22} height={22} />;
}

export function OnboardingModal({
  isOpen,
  onClose,
  onLoadDemo,
}: OnboardingModalProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const step = TOUR_STEPS[stepIdx];
  const progress = Math.round(((stepIdx + 1) / TOUR_STEPS.length) * 100);
  const isLast = stepIdx === TOUR_STEPS.length - 1;

  const handleClose = () => {
    setStepIdx(0);
    onClose();
  };

  const handleDemoFinish = () => {
    setStepIdx(0);
    onLoadDemo();
    onClose();
  };

  return (
    <Popup
      isOpen={isOpen}
      onClose={handleClose}
      bg="#FFFDF7"
      baseBg="#F2ECE0"
      textColor="#1A1A1F"
      borderColor="#1A1A1F"
      className="max-w-xl w-full"
    >
      <div className="flex flex-col gap-3.5 p-1">
        <div className="flex items-center justify-between gap-2 pb-2 border-b-2 border-[#1A1A1F]">
          <div className="flex items-center gap-2">
            <IconInfo width={18} height={18} />
            <h3 className="font-pixel text-xs sm:text-sm">
              SLOTOS QUICK GUIDE ({stepIdx + 1}/{TOUR_STEPS.length})
            </h3>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close guide"
            className="p-1 border-2 border-[#1A1A1F] bg-[#ECE5D5] cursor-pointer"
          >
            <IconClose width={14} height={14} />
          </button>
        </div>

        <ProgressBar
          progress={progress}
          size="sm"
          color="#2B5B84"
          borderColor="#1A1A1F"
        />

        <div className="grid grid-cols-4 gap-1.5">
          {TOUR_STEPS.map((item, idx) => (
            <button
              key={item.title}
              type="button"
              onClick={() => setStepIdx(idx)}
              className={`py-1.5 px-1 font-pixel text-[9px] border-2 border-[#1A1A1F] cursor-pointer ${
                idx === stepIdx
                  ? 'bg-[#2B5B84] text-[#FFFDF7]'
                  : idx < stepIdx
                    ? 'bg-[#DCFCE7] text-[#14532D]'
                    : 'bg-[#ECE5D5] text-[#52504A]'
              }`}
            >
              STEP {idx + 1}
            </button>
          ))}
        </div>

        <div className="p-3.5 bg-[#FFFDF7] border-2 border-[#1A1A1F] shadow-[3px_3px_0_#1A1A1F] flex flex-col gap-2.5">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 bg-[#ECE5D5] border-2 border-[#1A1A1F] flex items-center justify-center shrink-0">
              <StepIcon kind={step.icon} />
            </span>
            <div>
              <div className="font-pixel text-[9px] text-[#2B5B84]">{step.badge}</div>
              <h4 className="font-pixel text-xs sm:text-sm text-[#1A1A1F]">{step.title}</h4>
            </div>
          </div>

          <p className="text-xs text-[#1A1A1F] leading-relaxed">{step.summary}</p>

          <ul className="flex flex-col gap-1.5 text-xs text-[#52504A]">
            {step.bullets.map((bullet) => (
              <li key={bullet} className="flex items-start gap-2">
                <span className="mt-0.5 text-[#2B9348] shrink-0">
                  <IconCheck width={12} height={12} />
                </span>
                <span>{bullet}</span>
              </li>
            ))}
          </ul>

          <div className="p-2 bg-[#FEF9C3] border border-[#713F12] text-[11px] text-[#713F12] flex items-start gap-1.5">
            <span className="mt-0.5 shrink-0">
              <IconFlag width={12} height={12} />
            </span>
            <span>{step.tip}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleClose}
              className="text-xs underline text-[#52504A] hover:text-[#1A1A1F] cursor-pointer"
            >
              Skip Tour
            </button>
            <Button
              bg="#EDE9FE"
              textColor="#4C1D95"
              borderColor="#1A1A1F"
              shadow="#1A1A1F"
              onClick={handleDemoFinish}
              className="font-pixel text-[10px] px-2.5 py-1.5 flex items-center gap-1"
            >
              <IconSparkles width={12} height={12} />
              <span>LOAD DEMO SQUAD</span>
            </Button>
          </div>

          <div className="flex items-center gap-2">
            {stepIdx > 0 ? (
              <Button
                bg="#ECE5D5"
                textColor="#1A1A1F"
                borderColor="#1A1A1F"
                shadow="#1A1A1F"
                onClick={() => setStepIdx((i) => i - 1)}
                className="font-pixel text-[10px] px-3 py-1.5"
              >
                BACK
              </Button>
            ) : null}

            {isLast ? (
              <Button
                bg="#2B9348"
                textColor="#FFFDF7"
                borderColor="#1A1A1F"
                shadow="#1A1A1F"
                onClick={handleClose}
                className="font-pixel text-[10px] px-4 py-1.5 flex items-center gap-1"
              >
                <IconCheck width={12} height={12} />
                <span>START USING SLOTOS</span>
              </Button>
            ) : (
              <Button
                bg="#2B5B84"
                textColor="#FFFDF7"
                borderColor="#1A1A1F"
                shadow="#1A1A1F"
                onClick={() => setStepIdx((i) => i + 1)}
                className="font-pixel text-[10px] px-4 py-1.5 flex items-center gap-1"
              >
                <span>NEXT</span>
                <IconArrowRight width={12} height={12} />
              </Button>
            )}
          </div>
        </div>
      </div>
    </Popup>
  );
}
