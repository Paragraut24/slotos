import { IconArrowRight, SlotOsLogo } from '../ui/Icons';
import { MiniHeatmapDemo } from './MiniHeatmapDemo';
import { SkatingMascot } from './SkatingMascot';
import './LandingPage.css';
import { GroupChat, FeatureStory, StorySkater } from './LandingStory';
import './LandingStory.css';

interface LandingPageProps {
  hasSavedSession: boolean;
  onLaunchApp: () => void;
  onLoadDemo: () => void;
  onOpenFindTime: () => void;
}

const STEPS = [
  {
    title: 'Mark lectures and labs',
    body: 'Paint busy hours on the grid, import a timetable screenshot with AI, or paste class times for offline parsing.',
  },
  {
    title: 'Compare open slots',
    body: 'Each slot gets a stamina score from 0 to 100. SlotOS flags back-to-back labs, four-hour stretches and meetings that cut into lunch.',
  },
  {
    title: 'Resolve clashes and share',
    body: 'If one teammate is busy, try making them optional in Almost Free. Share the schedule by link or export a calendar file (.ics).',
  },
];

export function LandingPage({
  hasSavedSession,
  onLaunchApp,
  onLoadDemo,
  onOpenFindTime,
}: LandingPageProps) {
  const launch = () => {
    window.scrollTo(0, 0);
    onLaunchApp();
  };

  return (
    <div className="landing">
      <header className="landing-header flex items-center justify-between gap-4">
        <div className="font-display flex items-center gap-2 text-2xl font-bold">
          <SlotOsLogo size={36} />
          SlotOS
        </div>
        <nav aria-label="Main" className="flex items-center gap-6">
          <a className="landing-link hidden sm:inline" href="#how-it-works">How it works</a>
          <a className="landing-link hidden md:inline" href="#questions">FAQ</a>
          <button type="button" className="landing-button" onClick={launch}>
            {hasSavedSession ? 'Resume App' : 'Open App'}
            <IconArrowRight size={18} />
          </button>
        </nav>
      </header>

      <main>
        <section className="landing-hero" aria-labelledby="landing-title">
          <h1 id="landing-title" className="font-display">When’s good?</h1>
          <div className="landing-scene">
            <div className="landing-intro">
              <p className="landing-tagline">Find the meeting slot nobody dreads.</p>
              <p className="landing-description">
                Match your team’s timetables and find a break between lectures and labs.
              </p>
              <div className="landing-actions">
                <button type="button" className="landing-button" onClick={onLoadDemo}>
                  Try 5-Member Demo Squad
                  <IconArrowRight size={18} />
                </button>
                <button type="button" className="landing-link" onClick={onOpenFindTime}>
                  View Find-a-Time Grid
                </button>
              </div>
            </div>
            <SkatingMascot />
          </div>
        </section>

        <GroupChat />
        <section id="how-it-works" className="landing-guide" aria-labelledby="guide-title">
          <div>
            <h2 className="font-display text-4xl sm:text-5xl font-bold" id="guide-title">
              How it works
            </h2>
            <ol className="mt-8 grid gap-6">
              {STEPS.map(({ title, body }, index) => (
                <li key={title} className="flex gap-4">
                  <span aria-hidden="true" className="landing-step">{index + 1}</span>
                  <div>
                    <h3 className="font-display font-bold text-xl">{title}</h3>
                    <p className="mt-1 text-sm leading-relaxed sm:text-base">{body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="min-w-0">
            <h3 className="font-display text-2xl font-bold mb-2">Try a four-person week</h3>
            <p className="mb-4">Change your classes here to see which hours work for everyone. This sample stays on the page.</p>
            <MiniHeatmapDemo />
          </div>
        </section>
        <FeatureStory />
        <section className="story-row story-finale">
          <div>
            <h2 className="font-display">Let’s make time.</h2>
            <button type="button" className="landing-button" onClick={launch}>
              {hasSavedSession ? 'Resume App' : 'Open App'}
              <IconArrowRight size={18} />
            </button>
          </div>
          <StorySkater pose="calendar" tip="I’ve got the slot. Send the calendar invite!" />
        </section>
      </main>

      <footer className="landing-footer flex flex-wrap justify-between gap-4 text-sm">
        <span>2–6 teammates</span>
        <span>Mon–Sat, 8 AM–7 PM</span>
        <span>1, 2 or 3 hour meetings</span>
        <span>No login or database</span>
      </footer>
    </div>
  );
}
