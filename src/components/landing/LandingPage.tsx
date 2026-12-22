import { IconArrowRight, IconCalendar } from '../ui/Icons';
import { MiniHeatmapDemo } from './MiniHeatmapDemo';

interface LandingPageProps {
  hasSavedSession: boolean;
  onLaunchApp: () => void;
  onLoadDemo: () => void;
  onOpenFindTime: () => void;
}

const FEATURES = [
  {
    title: 'Fatigue-Aware Ranking',
    body: 'Separates heavy practical labs from lectures, flags 4h+ streaks and sandwich traps, and protects lunch breaks.',
  },
  {
    title: 'Almost-Free Negotiator',
    body: 'Surfaces near-miss slots blocked by just 1 person and lets you test optional attendance with one click.',
  },
  {
    title: 'AI Timetable & Sharing',
    body: 'Extracts busy slots from screenshots (Gemini 3.8 Flash) or pasted text, then shares via compressed URL or .ics.',
  },
];

export function LandingPage({
  hasSavedSession,
  onLaunchApp,
  onLoadDemo,
  onOpenFindTime,
}: LandingPageProps) {
  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#111111] flex flex-col">
      <div className="max-w-6xl w-full mx-auto px-4 sm:px-8 py-6 sm:py-10 flex flex-col gap-8">
        <div className="nb-panel p-5 sm:p-8 flex flex-col gap-8">
          <header className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E5E4DE]">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-[5px] border-2 border-[#111111] shadow-[2px_2px_0_#111111] bg-[#059669] text-[#FFFFFF] flex items-center justify-center">
                <IconCalendar size={16} />
              </span>
              <span className="font-display text-lg font-bold">SlotOS</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="nb-pill hidden sm:inline-flex">No login • Zero database</span>
              <button
                type="button"
                onClick={onLaunchApp}
                className="nb-btn nb-btn-primary px-4 py-2 text-xs"
              >
                {hasSavedSession ? 'Resume App' : 'Open App'}
              </button>
            </div>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 flex flex-col gap-4">
              <span className="nb-pill self-start">
                PS-09 • Team Meeting &amp; Lab Scheduler
              </span>

              <h1 className="font-display text-3xl sm:text-5xl font-bold leading-[1.06] tracking-tight">
                Find the meeting slot nobody dreads.
              </h1>

              <p className="text-sm sm:text-[15px] leading-relaxed text-[#555552] max-w-lg">
                Add lectures and labs on a clean Google Calendar-style week grid. SlotOS finds
                conflict-free common times, ranks them by fatigue, and resolves single-person
                clashes in seconds.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={onLoadDemo}
                  className="nb-btn nb-btn-primary px-5 py-2.5 text-xs flex items-center gap-2"
                >
                  <span>Try 5-Member Demo Squad</span>
                  <IconArrowRight size={14} />
                </button>
                <button
                  type="button"
                  onClick={onOpenFindTime}
                  className="nb-btn px-5 py-2.5 text-xs"
                >
                  View Find-a-Time Grid
                </button>
              </div>

              <div className="pt-3 flex flex-wrap gap-x-6 gap-y-2 text-xs text-[#555552]">
                <span>
                  <strong className="text-[#111111]">2-6</strong> teammates
                </span>
                <span>
                  <strong className="text-[#111111]">Mon-Sat</strong> 8 AM - 7 PM
                </span>
                <span>
                  <strong className="text-[#111111]">1h / 2h / 3h</strong> spans
                </span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <MiniHeatmapDemo />
            </div>
          </div>

          <section className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-[#E5E4DE]">
            {FEATURES.map((feature) => (
              <div key={feature.title} className="nb-subpanel p-4">
                <h2 className="font-display text-sm font-bold mb-1.5">{feature.title}</h2>
                <p className="text-xs leading-relaxed text-[#555552]">{feature.body}</p>
              </div>
            ))}
          </section>
        </div>
      </div>
    </div>
  );
}
