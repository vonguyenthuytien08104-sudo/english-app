import { useMemo, useState } from 'react';
import { AlertCircle, Cloud, LogIn } from 'lucide-react';
import { AiSpeakingView } from './components/AiSpeakingView';
import { AuthScreen } from './components/AuthScreen';
import { GrammarCenterView } from './components/GrammarCenterView';
import { HistoryView } from './components/HistoryView';
import { OverviewView } from './components/OverviewView';
import { PlacementTestScreen } from './components/PlacementTestScreen';
import { ReflexPracticeView } from './components/ReflexPracticeView';
import { RoadmapView } from './components/RoadmapView';
import { SettingsModal } from './components/SettingsModal';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { VocabBankView } from './components/VocabBankView';
import { WeekWorkspace } from './components/WeekWorkspace';
import { getTrackWeeks, SIX_MONTH_WEEKS } from './data/curriculum';
import { SPECIALTY_TRACKS } from './data/specialties';
import { useAppState } from './hooks/useAppState';
import { useAuth } from './hooks/useAuth';
import type { CurriculumTrack, NavSection, PlacementResult, WeekUnit } from './types/learning';

export function App() {
  const { user, displayName, loading: authLoading, isGuest, signIn, signUp, signOut, continueAsGuest } =
    useAuth();

  const {
    state,
    syncStatus,
    syncError,
    isCloudHydrating,
    getWeekRecord,
    isWeekUnlocked,
    getCurrentWeek,
    savePlacementResult,
    markGrammarDone,
    markWeekSkillDone,
    recordWeeklyQuiz,
    toggleShowIPA,
    toggleShowVietPhonetic,
    setSpeechRate,
    setDailyGoalMinutes,
    setViewMode,
    togglePreviewUnlockAll,
    resetAllProgress,
  } = useAppState(user?.id ?? null, displayName);

  const [activeSection, setActiveSection] = useState<NavSection>('roadmap-6m');
  const [activeSpecialtyId, setActiveSpecialtyId] = useState<string | null>(null);
  const [selectedWeek, setSelectedWeek] = useState<WeekUnit | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [retakePlacementOpen, setRetakePlacementOpen] = useState(false);

  const current6mWeek = getCurrentWeek('6month');
  const currentAdvWeek = getCurrentWeek('advanced');

  const unlocked6mWeeks = useMemo(
    () => SIX_MONTH_WEEKS.filter((w) => isWeekUnlocked(w)),
    [isWeekUnlocked]
  );

  const activeSpecialty = useMemo(
    () => SPECIALTY_TRACKS.find((s) => s.id === activeSpecialtyId) ?? null,
    [activeSpecialtyId]
  );

  const handleSelectSection = (section: NavSection, specialtyId?: string) => {
    setActiveSection(section);
    setSelectedWeek(null);
    if (section === 'specialty' && specialtyId) {
      setActiveSpecialtyId(specialtyId);
    } else {
      setActiveSpecialtyId(null);
    }
    if (section === 'current-week') {
      setSelectedWeek(current6mWeek);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenWeek = (week: WeekUnit) => {
    setSelectedWeek(week);
    setActiveSection(week.track === '6month' ? 'roadmap-6m' : 'roadmap-adv');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSwitchTrack = (track: CurriculumTrack) => {
    setSelectedWeek(null);
    setActiveSection(track === '6month' ? 'roadmap-6m' : 'roadmap-adv');
  };

  const handlePlacementComplete = (result: PlacementResult, targetSection: NavSection) => {
    savePlacementResult(result);
    setRetakePlacementOpen(false);
    setSelectedWeek(null);
    setActiveSection(targetSection);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const topBarTitle = useMemo(() => {
    if (selectedWeek) {
      return `${selectedWeek.track === 'advanced' ? 'Nâng cao · ' : ''}Tuần ${selectedWeek.weekNumber}: ${selectedWeek.titleVi}`;
    }
    if (activeSection === 'specialty' && activeSpecialty) {
      return activeSpecialty.titleVi;
    }
    const labels: Record<NavSection, string> = {
      overview: 'Tổng quan',
      'grammar-center': 'Ngữ pháp & Ghép câu',
      'roadmap-6m': 'Lộ trình 6 tháng',
      'roadmap-adv': 'Lộ trình Nâng cao',
      'current-week': `Tuần ${current6mWeek.weekNumber} đang học`,
      history: 'Lịch sử & Ôn tập',
      'vocab-today': 'Ôn từ vựng hôm nay',
      'vocab-bank': 'Kho từ thông dụng',
      specialty: 'Chuyên ngành',
      'reflex-practice': 'Luyện Phản xạ & Phát âm',
      'ai-speaking': 'Trợ lý AI Luyện nói',
    };
    return labels[activeSection];
  }, [activeSection, activeSpecialty, current6mWeek.weekNumber, selectedWeek]);

  // 1. Loading Auth or Cloud Progress
  if (authLoading || (user && isCloudHydrating)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F8FC]">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-lg font-extrabold text-white shadow-sm">
            E
          </div>
          <p className="mt-3 text-sm font-semibold text-slate-500">
            {authLoading ? 'Đang kiểm tra tài khoản...' : 'Đang tải tiến độ học từ đám mây...'}
          </p>
        </div>
      </div>
    );
  }

  // 2. First entry Auth Screen
  if (!user && !isGuest) {
    return (
      <AuthScreen
        onSignIn={signIn}
        onSignUp={signUp}
        onContinueAsGuest={continueAsGuest}
      />
    );
  }

  // 3. Automatic Placement Test right after registering a new account (or when user clicks "Test lại")
  if (!state.settings.placementResult || retakePlacementOpen) {
    return (
      <PlacementTestScreen
        displayName={displayName}
        canClose={Boolean(state.settings.placementResult)}
        onClose={() => setRetakePlacementOpen(false)}
        onComplete={handlePlacementComplete}
      />
    );
  }

  const activeTrackWeeks = selectedWeek ? getTrackWeeks(selectedWeek.track) : [];
  const nextWeekForSelected = selectedWeek
    ? activeTrackWeeks.find((w) => w.weekNumber === selectedWeek.weekNumber + 1) ?? null
    : null;

  return (
    <div className="flex min-h-screen bg-[#F7F8FC] text-slate-900">
      <Sidebar
        activeSection={activeSection}
        activeSpecialtyId={activeSpecialtyId}
        currentWeekNumber={current6mWeek.weekNumber}
        completedGrammarCount={state.settings.completedGrammarIds.length}
        collapsed={sidebarCollapsed}
        mobileOpen={mobileMenuOpen}
        userEmail={user?.email ?? null}
        displayName={displayName}
        syncStatus={syncStatus}
        onSelectSection={handleSelectSection}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onOpenAuth={() => setShowAuthModal(true)}
        onSignOut={() => {
          setSelectedWeek(null);
          void signOut();
        }}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          currentTitle={topBarTitle}
          showOverviewCrumb={activeSection !== 'overview' || Boolean(selectedWeek)}
          dailyGoalMinutes={state.settings.dailyGoalMinutes}
          showIPA={state.settings.showIPA}
          showVietPhonetic={state.settings.showVietPhonetic}
          previewUnlockAll={state.settings.previewUnlockAll}
          onToggleSidebar={() => setSidebarCollapsed((c) => !c)}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onGoOverview={() => handleSelectSection('overview')}
          onDailyGoalChange={setDailyGoalMinutes}
          onToggleIPA={toggleShowIPA}
          onToggleVietPhonetic={toggleShowVietPhonetic}
          onOpenSettings={() => setShowSettings(true)}
        />

        {!user && isGuest && (
          <div className="border-b border-amber-200/80 bg-amber-50/90 px-4 py-2.5 sm:px-6">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <div className="flex items-center gap-2 font-medium text-amber-950">
                <Cloud className="h-4 w-4 shrink-0 text-amber-600" />
                <span>
                  Bạn đang ở chế độ <strong>Học thử</strong> (lưu tạm trên máy này). Đăng nhập để
                  đồng bộ tiến độ lên đám mây!
                </span>
              </div>
              <button
                id="guest-banner-login-btn"
                type="button"
                onClick={() => setShowAuthModal(true)}
                className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg bg-blue-600 px-3 text-xs font-bold text-white hover:bg-blue-700"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Đăng nhập để lưu tiến độ</span>
              </button>
            </div>
          </div>
        )}

        {user && syncError && (
          <div className="border-b border-rose-200 bg-rose-50 px-4 py-2.5 sm:px-6">
            <div className="mx-auto flex max-w-6xl items-center gap-2 text-xs font-semibold text-rose-800">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" />
              <span>{syncError}</span>
            </div>
          </div>
        )}

        <main className="flex-1">
          {selectedWeek ? (
            <WeekWorkspace
              key={selectedWeek.id}
              week={selectedWeek}
              record={getWeekRecord(selectedWeek.id)}
              hasNextWeek={Boolean(nextWeekForSelected)}
              showIPA={state.settings.showIPA}
              showVietPhonetic={state.settings.showVietPhonetic}
              speechRate={state.settings.speechRate}
              onSpeechRateChange={setSpeechRate}
              onMarkSkillDone={(skill) => markWeekSkillDone(selectedWeek.id, skill)}
              onSubmitQuizScore={(score) => recordWeeklyQuiz(selectedWeek, score)}
              onGoNextWeek={() => {
                if (nextWeekForSelected) {
                  setSelectedWeek(nextWeekForSelected);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }}
              onBack={() => {
                const track = selectedWeek.track;
                setSelectedWeek(null);
                setActiveSection(track === '6month' ? 'roadmap-6m' : 'roadmap-adv');
              }}
            />
          ) : activeSection === 'overview' ? (
            <OverviewView
              currentWeek={current6mWeek}
              dailyGoalMinutes={state.settings.dailyGoalMinutes}
              streakCount={state.streakCount}
              placementResult={state.settings.placementResult}
              completedGrammarCount={state.settings.completedGrammarIds.length}
              getWeekRecord={getWeekRecord}
              onStartCurrentWeek={() => handleOpenWeek(current6mWeek)}
              onOpenPlacementTest={() => setRetakePlacementOpen(true)}
              onNavigate={handleSelectSection}
            />
          ) : activeSection === 'grammar-center' ? (
            <GrammarCenterView
              completedGrammarIds={state.settings.completedGrammarIds}
              showIPA={state.settings.showIPA}
              showVietPhonetic={state.settings.showVietPhonetic}
              speechRate={state.settings.speechRate}
              onSpeechRateChange={setSpeechRate}
              onMarkGrammarDone={markGrammarDone}
            />
          ) : activeSection === 'roadmap-6m' || activeSection === 'roadmap-adv' ? (
            <RoadmapView
              track={activeSection === 'roadmap-6m' ? '6month' : 'advanced'}
              viewMode={state.settings.viewMode}
              dailyGoalMinutes={state.settings.dailyGoalMinutes}
              previewUnlockAll={state.settings.previewUnlockAll}
              currentWeekNumber={
                activeSection === 'roadmap-6m'
                  ? current6mWeek.weekNumber
                  : currentAdvWeek.weekNumber
              }
              getWeekRecord={getWeekRecord}
              isWeekUnlocked={isWeekUnlocked}
              onSwitchTrack={handleSwitchTrack}
              onChangeViewMode={setViewMode}
              onToggleDailyGoal={() =>
                setDailyGoalMinutes(state.settings.dailyGoalMinutes === 30 ? 50 : 30)
              }
              onSelectWeek={handleOpenWeek}
              onOpenSettings={() => setShowSettings(true)}
            />
          ) : activeSection === 'history' ? (
            <HistoryView
              quizHistory={state.quizHistory}
              getWeekRecord={getWeekRecord}
              onSelectWeek={handleOpenWeek}
            />
          ) : activeSection === 'vocab-today' || activeSection === 'vocab-bank' ? (
            <VocabBankView
              mode={activeSection === 'vocab-today' ? 'today' : 'bank'}
              unlockedWeeks={unlocked6mWeeks}
              showIPA={state.settings.showIPA}
              showVietPhonetic={state.settings.showVietPhonetic}
              speechRate={state.settings.speechRate}
              onSpeechRateChange={setSpeechRate}
            />
          ) : activeSection === 'specialty' && activeSpecialty ? (
            <WeekWorkspace
              key={activeSpecialty.id}
              specialty={activeSpecialty}
              showIPA={state.settings.showIPA}
              showVietPhonetic={state.settings.showVietPhonetic}
              speechRate={state.settings.speechRate}
              onSpeechRateChange={setSpeechRate}
              onBack={() => handleSelectSection('roadmap-6m')}
            />
          ) : activeSection === 'reflex-practice' ? (
            <ReflexPracticeView
              showIPA={state.settings.showIPA}
              showVietPhonetic={state.settings.showVietPhonetic}
              speechRate={state.settings.speechRate}
              onSpeechRateChange={setSpeechRate}
            />
          ) : (
            <AiSpeakingView
              showIPA={state.settings.showIPA}
              showVietPhonetic={state.settings.showVietPhonetic}
              speechRate={state.settings.speechRate}
              onSpeechRateChange={setSpeechRate}
            />
          )}
        </main>
      </div>

      {showSettings && (
        <SettingsModal
          showIPA={state.settings.showIPA}
          showVietPhonetic={state.settings.showVietPhonetic}
          speechRate={state.settings.speechRate}
          dailyGoalMinutes={state.settings.dailyGoalMinutes}
          previewUnlockAll={state.settings.previewUnlockAll}
          placementResult={state.settings.placementResult}
          onToggleIPA={toggleShowIPA}
          onToggleVietPhonetic={toggleShowVietPhonetic}
          onSpeechRateChange={setSpeechRate}
          onDailyGoalChange={setDailyGoalMinutes}
          onTogglePreviewUnlockAll={togglePreviewUnlockAll}
          onRetakePlacementTest={() => {
            setShowSettings(false);
            setRetakePlacementOpen(true);
          }}
          onResetProgress={resetAllProgress}
          onClose={() => setShowSettings(false)}
        />
      )}

      {showAuthModal && (
        <AuthScreen
          isModal
          onClose={() => setShowAuthModal(false)}
          onSignIn={signIn}
          onSignUp={signUp}
          onContinueAsGuest={() => {
            continueAsGuest();
            setShowAuthModal(false);
          }}
        />
      )}
    </div>
  );
}

export default App;
