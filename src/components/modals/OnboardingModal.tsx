import { useState } from 'react';
import {
  IconArrowRight,
  IconCheck,
  IconGrid,
  IconInfo,
  IconLink,
  IconSparkles,
  IconUsers,
} from '../ui/Icons';
import { Modal } from '../ui/Modal';
import { StaminaBar } from '../ui/StaminaBar';

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoadDemo: () => void;
}

const STEPS = [
  {
    title: '1. Manage Team Calendars',
    badge: 'Left Sidebar',
    summary:
      'Just like Google Calendar, pick a teammate on the left to view or edit their week. Checkboxes control who is required for the meeting.',
    points: [
      'Click the + icon to add up to 6 team members.',
      'Uncheck a teammate to make them optional in What-If simulations.',
      'Double-click any name (or click Rename) to edit it.',
    ],
    Icon: IconUsers,
  },
  {
    title: '2. Mark Lectures & Labs',
    badge: 'Schedule View',
    summary:
      'In Schedule view, click or drag across empty hours to paint busy Lecture or Lab blocks. Leave free hours empty.',
    points: [
      'Practical Labs are hatched and carry higher fatigue weight than Lectures.',
      'Right-click any busy cell to erase it, or use Copy Mon-Fri.',
      'Click Import Timetable to extract a screenshot (Gemini) or pasted text offline.',
    ],
    Icon: IconSparkles,
  },
  {
    title: '3. Find the Best Time',
    badge: 'Find a Time & Best Tab',
    summary:
      'Switch to Find a Time to see team availability across the week. Pick 1h, 2h, or 3h in the top bar to re-rank instantly.',
    points: [
      'Mint green cells mean every required teammate is free.',
      'Best Times ranks slots 0-100, rewarding clean buffers and penalizing post-lab fatigue.',
      'Click any slot or the dashed Best Team Slot block to open Details.',
    ],
    Icon: IconGrid,
  },
  {
    title: '4. Resolve Clashes & Share',
    badge: 'Near Tab & Export',
    summary:
      'If only one person blocks a great time, open the Near tab to negotiate and share your decision with zero backend.',
    points: [
      'Movable Lecture clashes rank ahead of Lab clashes.',
      'Click Make optional to simulate unlocking a slot in one click.',
      'Share sends the entire schedule inside a compressed #s= URL or downloads an .ics file.',
    ],
    Icon: IconLink,
  },
];

export function OnboardingModal({
  isOpen,
  onClose,
  onLoadDemo,
}: OnboardingModalProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const step = STEPS[stepIdx];
  const StepIcon = step.Icon;
  const isLast = stepIdx === STEPS.length - 1;

  const close = () => {
    setStepIdx(0);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={close}
      title={`Quick Guide (${stepIdx + 1}/${STEPS.length})`}
      subtitle="How SlotOS works in 4 simple steps"
      icon={<IconInfo size={16} />}
    >
      <div className="flex flex-col gap-3.5">
        <StaminaBar value={Math.round(((stepIdx + 1) / STEPS.length) * 100)} />

        <div className="grid grid-cols-4 gap-1.5">
          {STEPS.map((item, idx) => (
            <button
              key={item.title}
              type="button"
              onClick={() => setStepIdx(idx)}
              className={`py-1.5 text-[11px] font-semibold rounded-[4px] border-[1.5px] border-[#111111] cursor-pointer ${
                idx === stepIdx
                  ? 'bg-[#111111] text-[#FFFFFF]'
                  : idx < stepIdx
                    ? 'bg-[#ECFDF5] text-[#065F46]'
                    : 'bg-[#F0EFEA] text-[#555552]'
              }`}
            >
              Step {idx + 1}
            </button>
          ))}
        </div>

        <div className="nb-subpanel p-4 flex flex-col gap-2.5 bg-[#FAF9F6]">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-[5px] border-2 border-[#111111] bg-[#FFFFFF] flex items-center justify-center shrink-0">
              <StepIcon size={18} />
            </span>
            <div>
              <div className="text-[11px] font-semibold text-[#059669]">{step.badge}</div>
              <h4 className="font-display text-sm font-bold">{step.title}</h4>
            </div>
          </div>

          <p className="text-xs text-[#111111] leading-relaxed">{step.summary}</p>

          <ul className="flex flex-col gap-1.5 text-xs text-[#555552]">
            {step.points.map((point) => (
              <li key={point} className="flex items-start gap-2">
                <span className="mt-0.5 text-[#059669] shrink-0">
                  <IconCheck size={13} />
                </span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={close}
              className="text-xs font-medium text-[#555552] underline hover:text-[#111111] cursor-pointer"
            >
              Skip
            </button>
            <button
              type="button"
              onClick={() => {
                onLoadDemo();
                close();
              }}
              className="nb-btn px-2.5 py-1.5 text-xs"
            >
              Load Demo Squad
            </button>
          </div>

          <div className="flex items-center gap-2">
            {stepIdx > 0 ? (
              <button
                type="button"
                onClick={() => setStepIdx((i) => i - 1)}
                className="nb-btn px-3 py-1.5 text-xs"
              >
                Back
              </button>
            ) : null}
            {isLast ? (
              <button
                type="button"
                onClick={close}
                className="nb-btn nb-btn-primary px-4 py-1.5 text-xs flex items-center gap-1"
              >
                <IconCheck size={13} />
                <span>Get Started</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setStepIdx((i) => i + 1)}
                className="nb-btn nb-btn-primary px-4 py-1.5 text-xs flex items-center gap-1"
              >
                <span>Next</span>
                <IconArrowRight size={13} />
              </button>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}
