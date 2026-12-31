import { useMemo, useState } from 'react';
import { MotionConfig, motion } from 'motion/react';
import { STORAGE_KEY, countMemberBusy } from './constants/schedule';
import { downloadIcsFile } from './engine/icsExport';
import { AppHeader } from './components/app/AppHeader';
import { InsightsPanel, type InsightsTabKey } from './components/app/InsightsPanel';
import { ScheduleGrid } from './components/app/ScheduleGrid';
import { TeamRoster } from './components/app/TeamRoster';
import { LandingPage } from './components/landing/LandingPage';
import { AiImportModal } from './components/modals/AiImportModal';
import { OnboardingModal } from './components/modals/OnboardingModal';
import { ShareExportModal } from './components/modals/ShareExportModal';
import { IconClose, IconInfo } from './components/ui/Icons';
import { useScheduleStore } from './hooks/useScheduleStore';
import type { CandidateWindow, ViewMode } from './types/schedule';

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
  const [showTipBar, setShowTipBar] = useState(true);
  const [exportSlotOverride, setExportSlotOverride] = useState<CandidateWindow | null>(null);
  const [bestRankIdx, setBestRankIdx] = useState(0);

  const hasSavedSession = useMemo(() => {
    try {
      return Boolean(window.localStorage.getItem(STORAGE_KEY));
    } catch {
      return false;
    }
  }, []);

  const enterWorkspace = (opts: { demo?: boolean; mode?: ViewMode }) => {
    if (opts.demo) {
      store.loadDemoSquad();
      setBestRankIdx(0);
      setInsightsTab('ranked');
    }
    if (opts.mode) {
      store.setViewMode(opts.mode);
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
    const rankedMatchIdx = store.rankedSlots.findIndex((s) => s.id === slot.id);
    if (rankedMatchIdx >= 0) {
      setBestRankIdx(rankedMatchIdx);
    } else {
      const nearMatchIdx = store.almostFreeSlots.findIndex((s) => s.id === slot.id);
      if (nearMatchIdx >= 0) setBestRankIdx(nearMatchIdx);
    }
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

  const usingNearFallback = store.rankedSlots.length === 0 && store.almostFreeSlots.length > 0;
  const bestPool = usingNearFallback ? store.almostFreeSlots : store.rankedSlots;
  const safeBestIdx = bestPool.length > 0 ? bestRankIdx % bestPool.length : 0;
  const highlightedBestSlot = bestPool[safeBestIdx] ?? null;
  const bestSlotRankLabel =
    bestPool.length > 0 ? `#${safeBestIdx + 1}/${bestPool.length}` : '';

  const handleNextBestTime = () => {
    if (bestPool.length === 0) return;
    const nextIdx = (safeBestIdx + 1) % bestPool.length;
    const nextSlot = bestPool[nextIdx];
    setBestRankIdx(nextIdx);
    store.setSelectedWindow({ day: nextSlot.day, startHour: nextSlot.startHour });
    setInsightsTab(usingNearFallback ? 'almost' : 'ranked');
  };

  const bestSlot = store.rankedSlots[0] ?? null;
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
    bestSlot ??
    store.almostFreeSlots[0] ??
    null;

  const requiredCount = store.members.length - store.optionalMemberIds.length;
  const tourSignals = useMemo(() => {
    const totalBusyCount = store.members.reduce((sum, member) => {
      const counts = countMemberBusy(member);
      return sum + counts.lecture + counts.lab;
    }, 0);
    return {
      activeMemberId: store.activeMemberId,
      membersCount: store.members.length,
      optionalCount: store.optionalMemberIds.length,
      memberNamesKey: store.members.map((m) => m.name).join('|'),
      totalBusyCount,
      viewMode: store.viewMode,
      duration: store.duration,
      selectedWindowKey: `${store.selectedWindow.day}-${store.selectedWindow.startHour}`,
      insightsTab,
    };
  }, [
    store.members,
    store.activeMemberId,
    store.optionalMemberIds.length,
    store.viewMode,
    store.duration,
    store.selectedWindow,
    insightsTab,
  ]);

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
            onLaunchApp={() => enterWorkspace({ mode: 'edit' })}
            onLoadDemo={() => enterWorkspace({ demo: true, mode: 'edit' })}
            onOpenFindTime={() => enterWorkspace({ demo: true, mode: 'heatmap' })}
          />
        </motion.div>
      ) : (
        <motion.div
          key="workspace"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.16 }}
          className="workspace min-h-screen bg-white text-[#111111] p-3 sm:p-4"
        >
          <div className="max-w-[1520px] mx-auto nb-panel p-3.5 sm:p-5 flex flex-col gap-4">
            <AppHeader
              duration={store.duration}
              viewMode={store.viewMode}
              canUndo={store.canUndo}
              canRedo={store.canRedo}
              hasNextBest={bestPool.length > 0}
              bestSlotRankLabel={bestSlotRankLabel}
              onNextBestTime={handleNextBestTime}
              onBackToLanding={() => setScreen('landing')}
              onChangeDuration={(d) => {
                setBestRankIdx(0);
                store.setDuration(d);
              }}
              onChangeView={store.setViewMode}
              onUndo={store.undo}
              onRedo={store.redo}
              onLoadDemo={() => {
                store.loadDemoSquad();
                setBestRankIdx(0);
                setInsightsTab('ranked');
              }}
              onOpenShare={() => {
                setExportSlotOverride(null);
                setShareModalOpen(true);
              }}
              onOpenGuide={() => setGuideOpen(true)}
            />

            {showTipBar ? (
              <div className="px-3 py-2 bg-neutral-50 border border-neutral-200 rounded-[5px] flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-600">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  <span className="font-semibold text-[#111111] flex items-center gap-1.5">
                    <IconInfo size={13} />
                    Quick start:
                  </span>
                  <span>1. Pick a teammate &amp; paint busy classes</span>
                  <span>2. Switch to Find a Time for team overlap</span>
                  <span>3. Use Near to break 1-person clashes</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setGuideOpen(true)}
                    className="font-semibold text-[#065F46] underline cursor-pointer"
                  >
                    Open guide
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowTipBar(false)}
                    aria-label="Dismiss tip bar"
                    className="p-0.5 hover:text-[#111111] cursor-pointer"
                  >
                    <IconClose size={13} />
                  </button>
                </div>
              </div>
            ) : null}

            <div className="lg:hidden grid grid-cols-3 gap-1 p-1 bg-neutral-100 border-2 border-[#111111] rounded-[5px]">
              {(
                [
                  { id: 'roster', label: 'Team' },
                  { id: 'grid', label: 'Calendar' },
                  { id: 'insights', label: 'Best Times' },
                ] as const
              ).map((pane) => (
                <button
                  key={pane.id}
                  type="button"
                  onClick={() => setMobilePane(pane.id)}
                  className={`py-1.5 text-xs font-bold rounded-[3px] cursor-pointer ${
                    mobilePane === pane.id
                      ? 'bg-[#111111] text-[#FFFFFF]'
                      : 'text-neutral-600'
                  }`}
                >
                  {pane.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-[225px_minmax(0,1fr)_295px] gap-4 items-start">
              <div className={`${mobilePane === 'roster' ? 'block' : 'hidden'} lg:block`}>
                <TeamRoster
                  members={store.members}
                  activeMemberId={store.activeMemberId}
                  optionalMemberIds={store.optionalMemberIds}
                  onSelectMember={store.setActiveMemberId}
                  onEditMemberSchedule={(id) => {
                    store.setActiveMemberId(id);
                    if (!guideOpen) {
                      store.setViewMode('edit');
                      setMobilePane('grid');
                    }
                  }}
                  onAddMember={store.addMember}
                  onRemoveMember={store.removeMember}
                  onRenameMember={store.renameMember}
                  onToggleOptional={store.toggleOptionalMember}
                  onCopyDay={store.copyDayToOtherDays}
                  onClearMember={store.clearMemberGrid}
                  onOpenAiImport={() => setAiModalOpen(true)}
                />
              </div>

              <div className={`${mobilePane === 'grid' ? 'block' : 'hidden'} lg:block min-w-0`}>
                <ScheduleGrid
                  viewMode={store.viewMode}
                  activeMember={store.activeMember}
                  requiredCount={requiredCount}
                  bestSlot={highlightedBestSlot}
                  bestSlotRank={safeBestIdx + 1}
                  isNearBestSlot={usingNearFallback}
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
                    if (!guideOpen) {
                      setInsightsTab('inspector');
                      setMobilePane('insights');
                    }
                  }}
                />
              </div>

              <div className={`${mobilePane === 'insights' ? 'block' : 'hidden'} lg:block`}>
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
                  onOpenShare={() => {
                    setExportSlotOverride(null);
                    setShareModalOpen(true);
                  }}
                  onDownloadBest={() => {
                    if (activeExportSlot) {
                      downloadIcsFile(
                        activeExportSlot,
                        store.members,
                        'Team Project Sync',
                        store.optionalMemberIds
                      );
                    }
                  }}
                  hasExportSlot={Boolean(activeExportSlot)}
                  hasNextBest={bestPool.length > 0}
                  activeBestLabel={bestSlotRankLabel}
                  onNextBestTime={handleNextBestTime}
                />
              </div>
            </div>
          </div>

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
            isOpen={guideOpen && !aiModalOpen && !shareModalOpen}
            onClose={closeGuide}
            onLoadDemo={() => {
              store.loadDemoSquad();
              setInsightsTab('ranked');
            }}
            signals={tourSignals}
            onChangeView={store.setViewMode}
            onChangeMobilePane={setMobilePane}
          />
        </motion.div>
      )}
    </MotionConfig>
  );
}

export default App;
