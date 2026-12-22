import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import type { MeetingDuration, ViewMode } from '../../types/schedule';
import type { InsightsTabKey } from '../app/InsightsPanel';
import {
  IconArrowRight,
  IconCheck,
  IconClose,
  IconGrid,
  IconInfo,
  IconLink,
  IconSparkles,
  IconUsers,
} from '../ui/Icons';
import { StaminaBar } from '../ui/StaminaBar';

export type TourPane = 'roster' | 'grid' | 'insights';

export interface OnboardingProgressSignals {
  activeMemberId: string;
  membersCount: number;
  optionalCount: number;
  memberNamesKey: string;
  totalBusyCount: number;
  viewMode: ViewMode;
  duration: MeetingDuration;
  selectedWindowKey: string;
  insightsTab: InsightsTabKey;
}

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoadDemo: () => void;
  signals: OnboardingProgressSignals;
  onChangeView: (mode: ViewMode) => void;
  onChangeMobilePane: (pane: TourPane) => void;
}

type TourTarget = 'roster' | 'grid' | 'view-controls' | 'insights' | null;

interface TourStep {
  id: 'roster' | 'grid' | 'controls' | 'insights' | 'summary';
  target: TourTarget;
  title: string;
  badge: string;
  summary: string;
  tryPrompt: string;
  doneMessage: string;
  requiredViewMode?: ViewMode;
  requiredMobilePane?: TourPane;
  Icon: typeof IconUsers;
}

interface CutoutRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

const STEPS: TourStep[] = [
  {
    id: 'roster',
    target: 'roster',
    title: '1. Meet Your Team',
    badge: 'Left Box • Team Calendars',
    summary:
      'Every person on your team lives here. Pick a name to see their week, click + to add someone, or uncheck a box if they are optional.',
    tryPrompt: 'Try it here: tap another teammate, rename someone, or click +',
    doneMessage: 'Nice! You tried out Team Calendars.',
    requiredViewMode: 'edit',
    requiredMobilePane: 'roster',
    Icon: IconUsers,
  },
  {
    id: 'grid',
    target: 'grid',
    title: '2. Color Busy Times',
    badge: 'Center • Weekly Calendar',
    summary:
      'This week grid belongs to the teammate you picked. Click or drag over empty boxes when they have class (Lab = extra tiring).',
    tryPrompt: 'Try it here: click or drag any box on the grid to mark busy time',
    doneMessage: 'Awesome! You painted the calendar.',
    requiredViewMode: 'edit',
    requiredMobilePane: 'grid',
    Icon: IconSparkles,
  },
  {
    id: 'controls',
    target: 'view-controls',
    title: '3. Switch to Find a Time',
    badge: 'Top Bar • Length & Mode',
    summary:
      'Done marking busy hours? Pick how long your meeting is (1h, 2h, or 3h) and switch to Find a Time to see where everyone overlaps.',
    tryPrompt: 'Try it here: click "Find a Time" or pick 1h / 2h / 3h above',
    doneMessage: 'Great! Now green shows when everyone is free.',
    requiredViewMode: 'edit',
    requiredMobilePane: 'grid',
    Icon: IconGrid,
  },
  {
    id: 'insights',
    target: 'insights',
    title: '4. Pick the Best Slot & Share',
    badge: 'Right Box • Results & Share',
    summary:
      'Best ranks the easiest free times from 0-100. Check Near if only 1 person blocks a slot, then download .ICS or copy a Share link.',
    tryPrompt: 'Try it here: tap a Best slot, check Near/Details, or click Share',
    doneMessage: 'Sweet! You know how to pick and share a slot.',
    requiredViewMode: 'heatmap',
    requiredMobilePane: 'insights',
    Icon: IconLink,
  },
  {
    id: 'summary',
    target: null,
    title: '5. Now You Know the Whole App!',
    badge: 'All Pieces Connected',
    summary:
      'You tried every piece one by one: Team (left) -> Busy Grid (center) -> Find a Time (top) -> Best Slot & Share (right).',
    tryPrompt: 'Want sample schedules to explore, or jump straight in?',
    doneMessage: '',
    requiredViewMode: 'heatmap',
    requiredMobilePane: 'grid',
    Icon: IconInfo,
  },
];

const PAD = 8;

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function hasStepInteracted(
  stepId: TourStep['id'],
  baseline: OnboardingProgressSignals | null,
  current: OnboardingProgressSignals
): boolean {
  if (!baseline) return false;
  switch (stepId) {
    case 'roster':
      return (
        current.activeMemberId !== baseline.activeMemberId ||
        current.membersCount !== baseline.membersCount ||
        current.optionalCount !== baseline.optionalCount ||
        current.memberNamesKey !== baseline.memberNamesKey
      );
    case 'grid':
      return current.totalBusyCount !== baseline.totalBusyCount;
    case 'controls':
      return current.viewMode === 'heatmap' || current.duration !== baseline.duration;
    case 'insights':
      return (
        current.selectedWindowKey !== baseline.selectedWindowKey ||
        current.insightsTab !== baseline.insightsTab
      );
    default:
      return false;
  }
}

function getPopoverStyle(
  cutout: CutoutRect | null,
  vw: number,
  vh: number
): CSSProperties {
  if (!cutout) {
    return {};
  }

  if (vw < 640) {
    const placeTop = cutout.bottom > vh * 0.65 && cutout.top > 240;
    return placeTop
      ? { top: 12, left: 12, right: 12 }
      : { bottom: 12, left: 12, right: 12 };
  }

  const popW = Math.min(320, vw - 24);
  const popH = 290;
  const gap = 14;

  const rightSpace = vw - cutout.right - gap;
  const leftSpace = cutout.left - gap;
  const bottomSpace = vh - cutout.bottom - gap;
  const topSpace = cutout.top - gap;

  if (rightSpace >= popW) {
    return {
      width: popW,
      left: cutout.right + gap,
      top: clamp(cutout.top, 12, Math.max(12, vh - popH - 12)),
    };
  }
  if (leftSpace >= popW) {
    return {
      width: popW,
      left: cutout.left - popW - gap,
      top: clamp(cutout.top, 12, Math.max(12, vh - popH - 12)),
    };
  }
  if (bottomSpace >= 220) {
    return {
      width: popW,
      left: clamp(cutout.left, 12, Math.max(12, vw - popW - 12)),
      top: cutout.bottom + gap,
    };
  }
  if (topSpace >= 220) {
    return {
      width: popW,
      left: clamp(cutout.left, 12, Math.max(12, vw - popW - 12)),
      top: Math.max(12, cutout.top - popH - gap),
    };
  }

  return {
    width: popW,
    right: 16,
    bottom: 16,
  };
}

export function OnboardingModal({
  isOpen,
  onClose,
  onLoadDemo,
  signals,
  onChangeView,
  onChangeMobilePane,
}: OnboardingModalProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const [completedIds, setCompletedIds] = useState<Record<string, boolean>>({});
  const [cutout, setCutout] = useState<CutoutRect | null>(null);
  const [viewport, setViewport] = useState({ w: 1280, h: 800 });

  const baselineRef = useRef<OnboardingProgressSignals | null>(null);
  const signalsRef = useRef(signals);
  signalsRef.current = signals;
  const onChangeViewRef = useRef(onChangeView);
  onChangeViewRef.current = onChangeView;
  const onChangeMobilePaneRef = useRef(onChangeMobilePane);
  onChangeMobilePaneRef.current = onChangeMobilePane;

  const step = STEPS[stepIdx];
  const StepIcon = step.Icon;
  const isLast = stepIdx === STEPS.length - 1;

  const close = useCallback(() => {
    setStepIdx(0);
    setCompletedIds({});
    baselineRef.current = null;
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, close]);

  // Isolate the target pane and mode when stepping into each silo.
  useEffect(() => {
    if (!isOpen) return;
    const currentStep = STEPS[stepIdx];
    baselineRef.current = { ...signalsRef.current };
    if (currentStep.requiredMobilePane) {
      onChangeMobilePaneRef.current(currentStep.requiredMobilePane);
    }
    if (currentStep.requiredViewMode) {
      onChangeViewRef.current(currentStep.requiredViewMode);
    }
  }, [isOpen, stepIdx]);

  // Detect live interaction inside the active silo.
  useEffect(() => {
    if (!isOpen) return;
    if (hasStepInteracted(step.id, baselineRef.current, signals)) {
      setCompletedIds((prev) => (prev[step.id] ? prev : { ...prev, [step.id]: true }));
    }
  }, [isOpen, step.id, signals]);

  const measureTarget = useCallback(() => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    setViewport({ w: vw, h: vh });

    if (!step.target) {
      setCutout(null);
      return;
    }

    const el = document.querySelector(`[data-tour="${step.target}"]`);
    if (!el) {
      setCutout(null);
      return;
    }

    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) {
      setCutout(null);
      return;
    }

    const left = clamp(rect.left - PAD, 0, vw);
    const top = clamp(rect.top - PAD, 0, vh);
    const right = clamp(rect.right + PAD, 0, vw);
    const bottom = clamp(rect.bottom + PAD, 0, vh);

    setCutout({
      left,
      top,
      right,
      bottom,
      width: Math.max(0, right - left),
      height: Math.max(0, bottom - top),
    });
  }, [step.target]);

  useLayoutEffect(() => {
    if (!isOpen) return;

    const el = step.target ? document.querySelector(`[data-tour="${step.target}"]`) : null;
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
    }

    const rafId = window.requestAnimationFrame(measureTarget);
    const timerId = window.setTimeout(measureTarget, 180);

    const observer = el ? new ResizeObserver(measureTarget) : null;
    if (el && observer) observer.observe(el);

    window.addEventListener('resize', measureTarget);
    window.addEventListener('scroll', measureTarget, true);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      observer?.disconnect();
      window.removeEventListener('resize', measureTarget);
      window.removeEventListener('scroll', measureTarget, true);
    };
  }, [isOpen, step.target, stepIdx, signals.viewMode, measureTarget]);

  if (!isOpen) return null;

  const isDone = Boolean(completedIds[step.id]);
  const popoverStyle = getPopoverStyle(cutout, viewport.w, viewport.h);

  const cardContent = (
    <div className="bg-[#FFFFFF] border-2 border-[#111111] shadow-[6px_6px_0_#111111] rounded-[6px] overflow-hidden flex flex-col">
      <header className="flex items-start justify-between gap-2 px-3.5 py-2.5 border-b-2 border-[#111111] bg-[#FAF9F6]">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-7 h-7 rounded-[5px] border-2 border-[#111111] bg-[#059669] text-[#FFFFFF] flex items-center justify-center shrink-0">
            <StepIcon size={14} />
          </span>
          <div className="min-w-0">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#059669] truncate">
              {step.badge}
            </div>
            <h3 className="font-display text-sm font-bold leading-tight truncate">
              {step.title}
            </h3>
          </div>
        </div>
        <button
          type="button"
          onClick={close}
          aria-label="Close guide"
          className="nb-btn p-1 shrink-0"
        >
          <IconClose size={13} />
        </button>
      </header>

      <div className="p-3.5 flex flex-col gap-3">
        <StaminaBar value={Math.round(((stepIdx + 1) / STEPS.length) * 100)} />

        <div className="grid grid-cols-5 gap-1">
          {STEPS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setStepIdx(idx)}
              aria-label={`Jump to step ${idx + 1}`}
              className={`py-1 text-[10px] font-bold rounded-[4px] border-[1.5px] border-[#111111] cursor-pointer ${
                idx === stepIdx
                  ? 'bg-[#111111] text-[#FFFFFF]'
                  : completedIds[item.id] || idx < stepIdx
                    ? 'bg-[#ECFDF5] text-[#065F46]'
                    : 'bg-[#F0EFEA] text-[#555552]'
              }`}
            >
              {idx + 1}
            </button>
          ))}
        </div>

        <p className="text-xs text-[#111111] leading-relaxed">{step.summary}</p>

        {step.target ? (
          <div
            className={`px-2.5 py-2 rounded-[5px] border-[1.5px] text-xs font-medium flex items-start gap-2 ${
              isDone
                ? 'bg-[#ECFDF5] border-[#059669] text-[#065F46]'
                : 'bg-[#FEFCE8] border-[#CA8A04] text-[#854D0E]'
            }`}
          >
            <span className="mt-0.5 shrink-0">
              {isDone ? <IconCheck size={14} /> : <IconSparkles size={13} />}
            </span>
            <span>{isDone ? step.doneMessage : step.tryPrompt}</span>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-1.5 text-[11px]">
            <div className="p-2 rounded-[4px] bg-[#FAF9F6] border border-[#E5E4DE]">
              <strong className="block text-[#111111]">1. Team (Left)</strong>
              <span className="text-[#555552]">Pick or add people</span>
            </div>
            <div className="p-2 rounded-[4px] bg-[#FAF9F6] border border-[#E5E4DE]">
              <strong className="block text-[#111111]">2. Grid (Middle)</strong>
              <span className="text-[#555552]">Paint busy classes</span>
            </div>
            <div className="p-2 rounded-[4px] bg-[#FAF9F6] border border-[#E5E4DE]">
              <strong className="block text-[#111111]">3. Find a Time (Top)</strong>
              <span className="text-[#555552]">Spot green overlap</span>
            </div>
            <div className="p-2 rounded-[4px] bg-[#FAF9F6] border border-[#E5E4DE]">
              <strong className="block text-[#111111]">4. Results (Right)</strong>
              <span className="text-[#555552]">Pick best &amp; share</span>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={close}
              className="text-[11px] font-medium text-[#555552] underline hover:text-[#111111] cursor-pointer"
            >
              Skip
            </button>
            {isLast ? (
              <button
                type="button"
                onClick={() => {
                  onLoadDemo();
                  close();
                }}
                className="nb-btn px-2.5 py-1.5 text-[11px]"
              >
                Load Demo Squad
              </button>
            ) : null}
          </div>

          <div className="flex items-center gap-1.5">
            {stepIdx > 0 ? (
              <button
                type="button"
                onClick={() => setStepIdx((i) => i - 1)}
                className="nb-btn px-2.5 py-1.5 text-xs"
              >
                Back
              </button>
            ) : null}
            {isLast ? (
              <button
                type="button"
                onClick={close}
                className="nb-btn nb-btn-primary px-3.5 py-1.5 text-xs flex items-center gap-1"
              >
                <IconCheck size={13} />
                <span>Start Using SlotOS</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setStepIdx((i) => i + 1)}
                className="nb-btn nb-btn-primary px-3.5 py-1.5 text-xs flex items-center gap-1"
              >
                <span>{isDone ? 'Next Step' : 'Next'}</span>
                <IconArrowRight size={13} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  // Final wrap-up step uses a centered backdrop card after the 4 isolated silos.
  if (!step.target || !cutout) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111111]/55"
        role="dialog"
        aria-modal="true"
        aria-label={step.title}
      >
        <div className="w-full max-w-md">{cardContent}</div>
      </div>
    );
  }

  return (
    <div role="dialog" aria-modal="false" aria-label={step.title}>
      {/* Four backdrop panels surround the cutout so only the spotlighted silo is clickable. */}
      <div
        className="fixed left-0 right-0 top-0 z-40 bg-[#111111]/55 pointer-events-auto"
        style={{ height: cutout.top }}
      />
      <div
        className="fixed left-0 right-0 bottom-0 z-40 bg-[#111111]/55 pointer-events-auto"
        style={{ top: cutout.bottom }}
      />
      <div
        className="fixed left-0 z-40 bg-[#111111]/55 pointer-events-auto"
        style={{
          top: cutout.top,
          width: cutout.left,
          height: cutout.height,
        }}
      />
      <div
        className="fixed right-0 z-40 bg-[#111111]/55 pointer-events-auto"
        style={{
          top: cutout.top,
          left: cutout.right,
          height: cutout.height,
        }}
      />

      <div
        className="fixed z-40 pointer-events-none rounded-[8px] border-[3px] border-[#059669] shadow-[0_0_0_2px_#111111]"
        style={{
          left: cutout.left,
          top: cutout.top,
          width: cutout.width,
          height: cutout.height,
        }}
      />

      <div className="fixed z-50" style={popoverStyle}>
        {cardContent}
      </div>
    </div>
  );
}
