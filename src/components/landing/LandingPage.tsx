import { Button, Card } from 'pixel-retroui';
import { OsWindow } from '../ui/OsWindow';
import {
  IconArrowRight,
  IconCalendar,
  IconFlag,
  IconLab,
  IconSparkles,
  IconUsers,
} from '../ui/PixelIcons';
import { MiniHeatmapDemo } from './MiniHeatmapDemo';

interface LandingPageProps {
  hasSavedSession: boolean;
  onLaunchApp: () => void;
  onLoadDemo: () => void;
}

export function LandingPage({
  hasSavedSession,
  onLaunchApp,
  onLoadDemo,
}: LandingPageProps) {
  return (
    <div className="min-h-screen pixel-grid-bg flex flex-col">
      <header className="border-b-[3px] border-[#1A1A1F] bg-[#FFFDF7] px-4 sm:px-8 py-3">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 bg-[#2B5B84] text-[#FFFDF7] border-2 border-[#1A1A1F] flex items-center justify-center">
              <IconCalendar width={18} height={18} />
            </span>
            <div>
              <span className="font-pixel text-base sm:text-lg tracking-wide">SlotOS</span>
              <span className="ml-2 px-1.5 py-0.5 text-[10px] font-pixel bg-[#ECE5D5] border border-[#1A1A1F]">
                v1.0
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-[#52504A]">
            <span className="px-2 py-1 bg-[#ECE5D5] border-2 border-[#1A1A1F] font-pixel text-[10px] text-[#1A1A1F]">
              PS-09 • ZERO-DB • CLIENT-ONLY
            </span>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-6 sm:py-10 flex flex-col gap-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7">
            <OsWindow
              title="WELCOME.TXT — TEAM SCHEDULER"
              icon={<IconUsers width={16} height={16} />}
              bodyClassName="p-5 sm:p-7 flex flex-col gap-5"
            >
              <div className="inline-flex items-center gap-2 self-start px-2.5 py-1 bg-[#DCFCE7] border-2 border-[#1A1A1F] text-[#14532D] font-pixel text-[10px]">
                NO LOGIN • NO DATABASE • MON-SAT 8AM-7PM
              </div>

              <h1 className="font-pixel text-2xl sm:text-4xl leading-snug text-[#1A1A1F]">
                Find the meeting slot nobody dreads.
              </h1>

              <p className="text-sm sm:text-base text-[#52504A] leading-relaxed">
                Mark busy Lecture and Lab hours for 2-6 teammates on a shared weekly grid.
                SlotOS finds conflict-free common times, ranks them by real stamina to avoid
                post-lab burnout, and negotiates 1-clash near-misses.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button
                  bg="#2B9348"
                  textColor="#FFFDF7"
                  shadow="#1A1A1F"
                  borderColor="#1A1A1F"
                  onClick={onLoadDemo}
                  className="font-pixel text-xs px-5 py-3 flex items-center gap-2"
                >
                  <IconUsers width={16} height={16} />
                  LOAD 5-MEMBER DEMO SQUAD
                </Button>

                <Button
                  bg="#FFFDF7"
                  textColor="#1A1A1F"
                  shadow="#1A1A1F"
                  borderColor="#1A1A1F"
                  onClick={onLaunchApp}
                  className="font-pixel text-xs px-5 py-3 flex items-center gap-2"
                >
                  <span>{hasSavedSession ? 'RESUME WORKSPACE' : 'LAUNCH EMPTY WORKSPACE'}</span>
                  <IconArrowRight width={16} height={16} />
                </Button>
              </div>

              <div className="pt-2 border-t-2 border-dashed border-[#CFC6B2] grid grid-cols-3 gap-2 text-center">
                <div className="p-2 bg-[#ECE5D5] border border-[#1A1A1F]">
                  <div className="font-pixel text-sm text-[#2B5B84]">2 - 6</div>
                  <div className="text-[11px] text-[#52504A]">Team Members</div>
                </div>
                <div className="p-2 bg-[#ECE5D5] border border-[#1A1A1F]">
                  <div className="font-pixel text-sm text-[#2B9348]">0 - 100</div>
                  <div className="text-[11px] text-[#52504A]">Stamina Score</div>
                </div>
                <div className="p-2 bg-[#ECE5D5] border border-[#1A1A1F]">
                  <div className="font-pixel text-sm text-[#C2410C]">1H - 3H</div>
                  <div className="text-[11px] text-[#52504A]">Meeting Span</div>
                </div>
              </div>
            </OsWindow>
          </div>

          <div className="lg:col-span-5">
            <MiniHeatmapDemo />
          </div>
        </div>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Card
            bg="#FFFDF7"
            textColor="#1A1A1F"
            borderColor="#1A1A1F"
            shadowColor="#1A1A1F"
            className="p-5 flex flex-col gap-2.5"
          >
            <div className="w-9 h-9 bg-[#FFEDD5] border-2 border-[#1A1A1F] text-[#C2410C] flex items-center justify-center">
              <IconLab width={20} height={20} />
            </div>
            <h3 className="font-pixel text-sm">FATIGUE-AWARE RANKING</h3>
            <p className="text-xs text-[#52504A] leading-relaxed">
              Separates heavy Labs from Lectures, detects sandwich traps and 4+ hour streaks,
              protects lunch breaks, and explains every point gained or lost.
            </p>
          </Card>

          <Card
            bg="#FFFDF7"
            textColor="#1A1A1F"
            borderColor="#1A1A1F"
            shadowColor="#1A1A1F"
            className="p-5 flex flex-col gap-2.5"
          >
            <div className="w-9 h-9 bg-[#FEF9C3] border-2 border-[#1A1A1F] text-[#9A3412] flex items-center justify-center">
              <IconFlag width={20} height={20} />
            </div>
            <h3 className="font-pixel text-sm">ALMOST-FREE NEGOTIATOR</h3>
            <p className="text-xs text-[#52504A] leading-relaxed">
              Surfaces near-miss slots blocked by just 1 person, ranks movable Lectures ahead of
              Labs, and lets you test What-If optional attendance in one click.
            </p>
          </Card>

          <Card
            bg="#FFFDF7"
            textColor="#1A1A1F"
            borderColor="#1A1A1F"
            shadowColor="#1A1A1F"
            className="p-5 flex flex-col gap-2.5"
          >
            <div className="w-9 h-9 bg-[#EDE9FE] border-2 border-[#1A1A1F] text-[#6D28D9] flex items-center justify-center">
              <IconSparkles width={20} height={20} />
            </div>
            <h3 className="font-pixel text-sm">AI TIMETABLE IMPORT</h3>
            <p className="text-xs text-[#52504A] leading-relaxed">
              Upload a timetable screenshot via Gemini 3.8 Flash or paste schedule text using the
              built-in offline parser — then share the whole squad in a URL hash.
            </p>
          </Card>
        </section>
      </main>
    </div>
  );
}
