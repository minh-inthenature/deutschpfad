import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { stopAudio } from './services/audioService';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, ensureTodayMasterySnapshot } from './db/database';
import { seedDatabaseIfNeeded } from './db/seed';
import { BottomNav, type TabId } from './components/BottomNav';
import { BackNavigationProvider, BackNavigationScope } from './context/BackNavigationContext';
import { NotebookProvider } from './context/NotebookContext';
import { ReferenceModal } from './components/ReferenceModal';
import { MistakeNotebookModal } from './components/MistakeNotebookModal';
import { SettingsModal } from './components/SettingsModal';
import { SpiderVerseToast } from './components/SpiderVerseToast';
import { LearnedWordsModal } from './components/LearnedWordsModal';
import type { CefrLevel, NoteSourceRef, VocabItem } from './db/database';
import { HomeView } from './views/HomeView';
import { LearningAnalyticsView } from './views/LearningAnalyticsView';
import { NotebookView } from './views/NotebookView';
import { LearnView } from './views/LearnView';
import { VocabCheckView } from './views/VocabCheckView';
import { MilestonesView } from './views/MilestonesView';
import { DictionaryView } from './views/DictionaryView';
import { ensureMistakeNotesMigrated } from './services/notesService';
import { countDueGrammarReviewItems } from './utils/grammarReview';
import { hapticTap } from './utils/haptics';
import {
  loadReminderPreferences,
  registerNotificationActionListener,
  scheduleDailyReminder,
} from './services/notificationService';

type SecondaryScreen = 'analytics' | 'notebook';

export const App: React.FC = () => {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setCurrentTab] = useState<TabId>('home');
  const [secondaryScreen, setSecondaryScreen] = useState<SecondaryScreen | null>(null);
  const isSecondaryScreen = secondaryScreen !== null;
  const [visitedStudyTabs, setVisitedStudyTabs] = useState<Set<TabId>>(() => new Set());
  const currentTabRef = useRef<TabId>('home');
  const studyScroll = useRef<Partial<Record<TabId, number>>>({});
  const homeScrollYRef = useRef(0);
  const restoreHomeScrollRef = useRef(false);
  const setActiveTab = useCallback((next: TabId) => {
    restoreHomeScrollRef.current = false;
    setSecondaryScreen(null);
    const previous = currentTabRef.current;
    if (previous === next) return;
    if (previous === 'learn' || previous === 'vocab-check') {
      studyScroll.current[previous] = window.scrollY;
      void stopAudio();
    }
    if (next === 'learn' || next === 'vocab-check') {
      setVisitedStudyTabs((tabs) => tabs.has(next) ? tabs : new Set([...tabs, next]));
    }
    currentTabRef.current = next;
    setCurrentTab(next);
    void hapticTap();
  }, []);
  const [pendingMilestoneCode, setPendingMilestoneCode] = useState<string | null>(null);
  const [referenceOpen, setReferenceOpen] = useState(false);
  const [mistakesOpen, setMistakesOpen] = useState(false);
  const [mistakesAutoDrill, setMistakesAutoDrill] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [spiderToastWord, setSpiderToastWord] = useState<VocabItem | null>(null);
  const [focusLearnWordId, setFocusLearnWordId] = useState<number | null>(null);
  const [learnedModalLevel, setLearnedModalLevel] = useState<CefrLevel | null>(null);
  const [pendingLearnLevel, setPendingLearnLevel] = useState<CefrLevel | null>(null);
  const [pendingTestLevel, setPendingTestLevel] = useState<CefrLevel | null>(null);
  const [pendingDictionaryQuery, setPendingDictionaryQuery] = useState<string | null>(null);
  const [pendingTestArena, setPendingTestArena] = useState<'satzbau' | null>(null);

  useEffect(() => {
    seedDatabaseIfNeeded()
      .then(() => setReady(true))
      .catch((err) => {
        console.error('Failed to initialize DeutschPfad database:', err?.name, err?.message, err);
        setError('Could not initialize local offline database.');
      });
  }, []);

  useEffect(() => {
    if (!ready) return;

    let cleanup: (() => void) | null = null;
    void registerNotificationActionListener((route, vocabId) => {
      if (route === 'mistakes') {
        restoreHomeScrollRef.current = true;
        setSecondaryScreen(null);
        setMistakesAutoDrill(true);
        setMistakesOpen(true);
      } else if (route === 'vocab-check') {
        setActiveTab('vocab-check');
      } else {
        if (vocabId) setFocusLearnWordId(vocabId);
        setActiveTab('learn');
      }
    }).then((remove) => {
      cleanup = remove;
    });

    const prefs = loadReminderPreferences();
    if (prefs.enabled) {
      void scheduleDailyReminder(prefs.hour, prefs.minute).catch(() => {});
    }

    void ensureTodayMasterySnapshot().catch(() => {});
    void ensureMistakeNotesMigrated().catch(() => {});

    return () => {
      cleanup?.();
    };
  }, [ready, setActiveTab]);

  const dueVocabCount =
    useLiveQuery(async () => {
      if (!ready) return 0;
      const now = Date.now();
      return db.vocab
        .where('status')
        .anyOf('learning', 'mastered')
        .filter((v) => v.nextReviewAt <= now)
        .count();
    }, [ready]) ?? 0;

  const dueGrammarCount =
    useLiveQuery(async () => {
      if (!ready) return 0;
      const rows = await db.grammarProgress.toArray();
      return countDueGrammarReviewItems(rows, Date.now());
    }, [ready]) ?? 0;

  const dueCount = dueVocabCount + dueGrammarCount;

  const activeMistakesCount =
    useLiveQuery(async () => {
      if (!ready) return 0;
      return db.mistakeLogs.where('status').equals('active').count();
    }, [ready]) ?? 0;

  useLayoutEffect(() => {
    window.scrollTo(0, studyScroll.current[activeTab] ?? 0);
  }, [activeTab]);

  useLayoutEffect(() => {
    if (secondaryScreen !== null) {
      window.scrollTo(0, 0);
      return;
    }
    if (restoreHomeScrollRef.current) {
      restoreHomeScrollRef.current = false;
      const targetY = homeScrollYRef.current;
      window.scrollTo(0, targetY);
      const rafId = window.requestAnimationFrame(() => {
        if (Math.abs(window.scrollY - targetY) > 1) {
          window.scrollTo(0, targetY);
        }
      });
      return () => window.cancelAnimationFrame(rafId);
    }
  }, [secondaryScreen]);

  const handleOpenAnalytics = useCallback(() => {
    homeScrollYRef.current = window.scrollY;
    restoreHomeScrollRef.current = false;
    setSecondaryScreen('analytics');
    void hapticTap();
  }, []);

  const handleCloseSecondary = useCallback(() => {
    restoreHomeScrollRef.current = true;
    setSecondaryScreen(null);
  }, []);

  const handleOpenNotebook = useCallback(() => {
    homeScrollYRef.current = window.scrollY;
    restoreHomeScrollRef.current = false;
    setSecondaryScreen('notebook');
    void hapticTap();
  }, []);

  const handleJumpToNoteSource = useCallback(
    (ref: NoteSourceRef) => {
      restoreHomeScrollRef.current = false;
      setSecondaryScreen(null);
      if (ref.kind !== 'mistake') {
        setMistakesOpen(false);
        setMistakesAutoDrill(false);
      }
      if (ref.kind === 'vocab') {
        if (ref.vocabId !== undefined) {
          setFocusLearnWordId(ref.vocabId);
          setActiveTab('learn');
        } else if (ref.german) {
          setPendingDictionaryQuery(ref.german);
          setActiveTab('dictionary');
        }
      } else if (ref.kind === 'dictionary') {
        if (ref.german) setPendingDictionaryQuery(ref.german);
        setActiveTab('dictionary');
      } else if (ref.kind === 'grammar') {
        if (ref.chapterId) {
          setPendingMilestoneCode(ref.chapterId);
          setActiveTab('milestones');
        }
      } else if (ref.kind === 'satzbau') {
        setPendingTestArena('satzbau');
        setActiveTab('vocab-check');
      } else if (ref.kind === 'mistake') {
        setMistakesAutoDrill(false);
        setMistakesOpen(true);
      }
    },
    [setActiveTab],
  );

  const handleOpenMilestone = useCallback((code: string) => {
    setPendingMilestoneCode(code);
    setActiveTab('milestones');
  }, []);

  const handleClearInitialMilestone = useCallback(() => {
    setPendingMilestoneCode(null);
  }, []);

  const handleOpenReference = useCallback(() => {
    setReferenceOpen(true);
  }, []);

  const handleOpenMistakes = useCallback((autoStartDrill: boolean = false) => {
    setMistakesAutoDrill(autoStartDrill);
    setMistakesOpen(true);
  }, []);

  if (error) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-paper p-6 text-center">
        <div className="max-w-xs rounded-3xl border border-red-200 bg-white p-6 shadow-sm">
          <p className="text-base font-bold text-red-700">Storage Error</p>
          <p className="mt-1 text-xs text-slate-600">{error}</p>
        </div>
      </div>
    );
  }

  if (!ready) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-paper">
        <div className="flex flex-col items-center gap-3">
          <img src={import.meta.env.BASE_URL + 'favicon.png'} alt="" width={48} height={48} className="size-12 rounded-xl" />
          <p className="font-editorial text-base font-bold text-slate-900">Deus</p>
        </div>
      </div>
    );
  }

  return (
    <BackNavigationProvider activeTab={activeTab} onGoHome={() => setActiveTab('home')}>
      <NotebookProvider
        onOpenNotebook={handleOpenNotebook}
        onJumpToSource={handleJumpToNoteSource}
      >
      <div hidden={isSecondaryScreen} className="app-shell min-h-dvh w-full bg-[#f1efe9]">
      <BackNavigationScope active={!isSecondaryScreen}>
      {/* Opaque top safe-area barrier so scrolled/shifted content never bleeds under status bar */}
      <div
        aria-hidden="true"
        className="sv-safe-top-barrier pointer-events-none fixed top-0 right-0 left-0 z-40 h-[env(safe-area-inset-top,0px)]"
      />
      <div className="app-frame relative mx-auto flex min-h-dvh w-full max-w-md flex-col bg-paper shadow-xl ring-1 ring-stone-900/10 pt-safe">
        <main className="flex-1 pb-nav-safe">
          <div key={activeTab} className="tab-view-enter">
            {activeTab === 'home' && (
              <HomeView
                onNavigate={setActiveTab}
                onOpenMilestone={handleOpenMilestone}
                onOpenReference={handleOpenReference}
                onOpenMistakes={handleOpenMistakes}
                onOpenSettings={() => setSettingsOpen(true)}
                onOpenLevelModal={(lvl) => setLearnedModalLevel(lvl)}
                onOpenAnalytics={handleOpenAnalytics}
                onOpenNotebook={handleOpenNotebook}
                activeMistakesCount={activeMistakesCount}
              />
            )}
            {activeTab === 'milestones' && (
              <MilestonesView
                initialMilestoneCode={pendingMilestoneCode}
                onClearInitialMilestone={handleClearInitialMilestone}
                onOpenReference={handleOpenReference}
              />
            )}
            {activeTab === 'dictionary' && (
              <DictionaryView
                initialQuery={pendingDictionaryQuery}
                onClearInitialQuery={() => setPendingDictionaryQuery(null)}
              />
            )}
          </div>
          {visitedStudyTabs.has('learn') && (
            <div hidden={activeTab !== 'learn'} className={activeTab === 'learn' ? 'tab-view-enter' : undefined}>
              <BackNavigationScope active={activeTab === 'learn'}>
                <LearnView
                  focusWordId={focusLearnWordId}
                  onClearFocusWord={() => setFocusLearnWordId(null)}
                  initialLevel={pendingLearnLevel}
                  onClearInitialLevel={() => setPendingLearnLevel(null)}
                />
              </BackNavigationScope>
            </div>
          )}
          {visitedStudyTabs.has('vocab-check') && (
            <div hidden={activeTab !== 'vocab-check'} className={activeTab === 'vocab-check' ? 'tab-view-enter' : undefined}>
              <BackNavigationScope active={activeTab === 'vocab-check'}>
                <VocabCheckView
                  activeMistakesCount={activeMistakesCount}
                  onOpenMistakes={() => handleOpenMistakes(activeMistakesCount > 0)}
                  initialLevel={pendingTestLevel}
                  onClearInitialLevel={() => setPendingTestLevel(null)}
                  initialArena={pendingTestArena}
                  onClearInitialArena={() => setPendingTestArena(null)}
                  onGoToGrammar={() => setActiveTab('milestones')}
                />
              </BackNavigationScope>
            </div>
          )}
        </main>

        <BottomNav
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          dueCount={dueCount}
        />

        <LearnedWordsModal
          open={Boolean(learnedModalLevel)}
          initialLevel={learnedModalLevel ?? 'A0'}
          onClose={() => setLearnedModalLevel(null)}
          onStartLearningLevel={(lvl) => {
            setPendingLearnLevel(lvl);
            setActiveTab('learn');
          }}
          onPracticeLevel={(lvl) => {
            setPendingTestLevel(lvl);
            setActiveTab('vocab-check');
          }}
        />
        <ReferenceModal
          open={referenceOpen}
          onClose={() => setReferenceOpen(false)}
          onOpenChapter={(chapterId) => {
            setReferenceOpen(false);
            handleOpenMilestone(chapterId);
          }}
        />
        <SettingsModal
          open={settingsOpen}
          onClose={() => setSettingsOpen(false)}
          onTriggerSpiderToast={(word) => {
            setSettingsOpen(false);
            setSpiderToastWord(word);
          }}
        />
        <SpiderVerseToast
          word={spiderToastWord}
          onDismiss={() => setSpiderToastWord(null)}
          onDrill={(word) => {
            setSpiderToastWord(null);
            if (word.id) setFocusLearnWordId(word.id);
            setActiveTab('learn');
          }}
        />
        <MistakeNotebookModal
          open={mistakesOpen}
          autoStartDrill={mistakesAutoDrill}
          onClose={() => {
            setMistakesOpen(false);
            setMistakesAutoDrill(false);
          }}
        />
      </div>
      </BackNavigationScope>
    </div>
    {secondaryScreen === 'analytics' && (
      <LearningAnalyticsView onClose={handleCloseSecondary} />
    )}
    {secondaryScreen === 'notebook' && (
      <NotebookView onClose={handleCloseSecondary} />
    )}
      </NotebookProvider>
    </BackNavigationProvider>
  );
};

export default App;
