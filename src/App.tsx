import { useMemo, useState } from 'react';
import { MotionConfig, motion } from 'motion/react';
import { STORAGE_KEY } from './constants/schedule';
import { AppHeader } from './components/app/AppHeader';
import { InsightsPanel, type InsightsTabKey } from './components/app/InsightsPanel';
import { ScheduleGrid } from './components/app/ScheduleGrid';
import { TeamRoster } from './components/app/TeamRoster';
import { LandingPage } from './components/landing/LandingPage';
import { AiImportModal } from './components/modals/AiImportModal';
import { OnboardingModal } from './components/modals/OnboardingModal';
import { ShareExportModal } from './components/modals/ShareExportModal';
import { IconClose, IconInfo } from './components/ui/PixelIcons';
import { useScheduleStore } from './hooks/useScheduleStore';
import type { CandidateWindow } from './types/schedule';

const ONBOARDING_SEEN_KEY = 'slotos:onboarding_seen';

function hasSeenOnboarding(): boolean {
  try {
    return window.localStorage.getItem(ONBOARDING_SEEN_KEY) === '1';
  } catch {
    return true;
  }
}

export function App() {
  const store = useScheduleStore();
  const [screen, setScreen] = useState<'landing' | 'workspace'>(
    store.initialOpenedFromShare ? 'workspace' : 'landing'
  );
  const [insightsTab, setInsightsTab] = useState<InsightsTabKey>('ranked');
  const [mobilePane, setMobilePane] = useState<'roster' | 'grid' | 'insights'>('grid');
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [showQuickBanner, setShowQuickBanner] = useState(true);
  const [exportSlotOverride, setExportSlotOverride] = useState<CandidateWindow | null>(null);

  const hasSavedSession = useMemo(() => {
    try {
      return Boolean(window.localStorage.getItem(STORAGE_KEY));
    } catch {
      return false;
    }
  }, []);

  const enterWorkspace = (withDemo: boolean) => {
    if (withDemo) {
      store.loadDemoSquad();
      setInsightsTab('ranked');
    }
    setScreen('workspace');
    if (!hasSeenOnboarding()) {
      setGuideOpen(true);
    }
  };

  const closeGuide = () => {
    setGuideOpen(false);
    try {
      window.localStorage.setItem(ONBOARDING_SEEN_KEY, '1');
    } catch {
      // Ignore storage error
    }
  };

  const handleSelectSlot = (slot: CandidateWindow) => {
    store.setSelectedWindow({ day: slot.day, startHour: slot.startHour });
  };

  const handleQuickExport = (slot: CandidateWindow) => {
    store.setSelectedWindow({ day: slot.day, startHour: slot.startHour });
    setExportSlotOverride(slot);
    setShareModalOpen(true);
  };

  const handleMakeOptional = (memberId: string, slot: CandidateWindow) => {
    store.toggleOptionalMember(memberId);
    store.setSelectedWindow({ day: slot.day, startHour: slot.startHour });
    setInsightsTab('ranked');
  };

  const activeExportSlot =
    exportSlotOverride ??
    store.rankedSlots.find(
      (s) =>
        s.day === store.selectedWindow.day && s.startHour === store.selectedWindow.startHour
    ) ??
    store.almostFreeSlots.find(
      (s) =>
        s.day === store.selectedWindow.day && s.startHour === store.selectedWindow.startHour
    ) ??
    store.rankedSlots[0] ??
    store.almostFreeSlots[0] ??
    null;

  const requiredCount = store.members.length - store.optionalMemberIds.length;

  return (
    <MotionConfig reducedMotion="user">
      {screen === 'landing' ? (
        <motion.div
          key="landing"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.16 }}
        >
          <LandingPage
            hasSavedSession={hasSavedSession}
            onLaunchApp={() => enterWorkspace(false)}
            onLoadDemo={() => enterWorkspace(true)}
          />
        </motion.div>
      ) : (
        <motion.div
          key="workspace"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.16 }}
          className="min-h-screen pixel-grid-bg flex flex-col"
        >
          <AppHeader
            duration={store.duration}
            viewMode={store.viewMode}
            canUndo={store.canUndo}
            canRedo={store.canRedo}
            onBackToLanding={() => setScreen('landing')}
            onChangeDuration={store.setDuration}
            onChangeView={store.setViewMode}
            onUndo={store.undo}
            onRedo={store.redo}
            onOpenAiImport={() => setAiModalOpen(true)}
            onLoadDemo={() => {
              store.loadDemoSquad();
              setInsightsTab('ranked');
            }}
            onOpenShare={() => {
              setExportSlotOverride(null);
              setShareModalOpen(true);
            }}
            onOpenGuide={() => setGuideOpen(true)}
          />

          {showQuickBanner ? (
            <div className="max-w-[1600px] w-full mx-auto px-3 sm:px-4 pt-3">
              <div className="p-2.5 bg-[#FEF9C3] border-2 border-[#1A1A1F] shadow-[3px_3px_0_#1A1A1F] flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  <span className="font-pixel text-[10px] text-[#713F12] flex items-center gap-1">
                    <IconInfo width={13} height={13} />
                    HOW TO USE:
                  </span>
                  <span>
                    <strong>1.</strong> Pick teammate (left) &amp; paint Lec/Lab or click{' '}
                    <strong>AI Import</strong>
                  </span>
                  <span>
                    <strong>2.</strong> Check <strong>Team Heatmap</strong> &amp;{' '}
                    <strong>Ranked</strong> scores
                  </span>
                  <span>
                    <strong>3.</strong> Use <strong>Almost Free</strong> or{' '}
                    <strong>Share / .ICS</strong>
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setGuideOpen(true)}
                    className="px-2 py-0.5 bg-[#FFFDF7] border border-[#1A1A1F] font-pixel text-[9px] cursor-pointer hover:bg-[#ECE5D5]"
                  >
                    OPEN 4-STEP TOUR
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowQuickBanner(false)}
                    aria-label="Dismiss workflow bar"
                    className="p-0.5 border border-[#1A1A1F] bg-[#FFFDF7] cursor-pointer"
                  >
                    <IconClose width={12} height={12} />
                  </button>
                </div>
              </div>
            </div>
          ) : null}

          <div className="lg:hidden px-3 pt-3">
            <div className="grid grid-cols-3 border-2 border-[#1A1A1F] bg-[#ECE5D5]">
              {(
                [
                  { id: 'roster', label: '1. ROSTER' },
                  { id: 'grid', label: '2. GRIDS' },
                  { id: 'insights', label: '3. RESULTS' },
                ] as const
              ).map((pane) => (
                <button
                  key={pane.id}
                  type="button"
                  onClick={() => setMobilePane(pane.id)}
                  className={`py-2 font-pixel text-[10px] cursor-pointer ${
                    mobilePane === pane.id ? 'bg-[#2B5B84] text-[#FFFDF7]' : 'text-[#1A1A1F]'
                  }`}
                >
                  {pane.label}
                </button>
              ))}
            </div>
          </div>

          <main className="flex-1 max-w-[1600px] w-full mx-auto p-3 sm:p-4 grid grid-cols-1 lg:grid-cols-[270px_minmax(0,1fr)_360px] gap-4 items-stretch">
            <div className={`${mobilePane === 'roster' ? 'block' : 'hidden'} lg:block min-h-[480px]`}>
              <TeamRoster
                members={store.members}
                activeMemberId={store.activeMemberId}
                optionalMemberIds={store.optionalMemberIds}
                onSelectMember={store.setActiveMemberId}
                onAddMember={store.addMember}
                onRemoveMember={store.removeMember}
                onRenameMember={store.renameMember}
                onToggleOptional={store.toggleOptionalMember}
                onCopyDay={store.copyDayToOtherDays}
                onClearMember={store.clearMemberGrid}
              />
            </div>

            <div className={`${mobilePane === 'grid' ? 'block' : 'hidden'} lg:block min-h-[480px]`}>
              <ScheduleGrid
                viewMode={store.viewMode}
                activeMember={store.activeMember}
                brush={store.brush}
                duration={store.duration}
                heatmap={store.heatmap}
                selectedWindow={store.selectedWindow}
                onChangeBrush={store.setBrush}
                onBeginPaint={store.beginPaintStroke}
                onPaintCell={store.paintCell}
                onEndPaint={store.endPaintStroke}
                onSelectWindow={(ref) => {
                  store.setSelectedWindow(ref);
                  setInsightsTab('inspector');
                }}
              />
            </div>

            <div className={`${mobilePane === 'insights' ? 'block' : 'hidden'} lg:block min-h-[480px]`}>
              <InsightsPanel
                activeTab={insightsTab}
                onChangeTab={setInsightsTab}
                rankedSlots={store.rankedSlots}
                almostFreeSlots={store.almostFreeSlots}
                clashDetail={store.clashDetail}
                selectedWindow={store.selectedWindow}
                requiredCount={requiredCount}
                onSelectSlot={handleSelectSlot}
                onQuickExport={handleQuickExport}
                onMakeOptional={handleMakeOptional}
                onToggleOptional={store.toggleOptionalMember}
              />
            </div>
          </main>

          <AiImportModal
            isOpen={aiModalOpen}
            targetMember={store.activeMember}
            onClose={() => setAiModalOpen(false)}
            onApply={store.applyImportedSlots}
          />

          <ShareExportModal
            isOpen={shareModalOpen}
            snapshot={store.snapshot}
            activeSlot={activeExportSlot}
            onClose={() => setShareModalOpen(false)}
          />

          <OnboardingModal
            isOpen={guideOpen}
            onClose={closeGuide}
            onLoadDemo={() => {
              store.loadDemoSquad();
              setInsightsTab('ranked');
            }}
          />
        </motion.div>
      )}
    </MotionConfig>
  );
}

export default App;
