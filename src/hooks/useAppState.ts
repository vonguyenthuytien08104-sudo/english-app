import { useCallback, useEffect, useRef, useState } from 'react';
import { getTrackWeeks, SIX_MONTH_WEEKS } from '../data/curriculum';
import { supabase } from '../lib/supabase';
import type {
  AppState,
  CurriculumTrack,
  CustomDeck,
  DailyGoalMinutes,
  FontSize,
  PlacementResult,
  QuizAttempt,
  SkillKey,
  SpeechRate,
  ThemeMode,
  ViewMode,
  VocabItem,
  WeekRecord,
  WeekUnit,
} from '../types/learning';

const STORAGE_KEY = 'englishforme_state_v1';

export type CloudSyncStatus = 'local' | 'syncing' | 'synced' | 'error';

function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const DEFAULT_SAVED_DECK_ID = 'deck-saved-default';

function createDefaultDecks(): CustomDeck[] {
  return [
    {
      id: DEFAULT_SAVED_DECK_ID,
      title: 'Từ đã lưu của tôi',
      description: 'Bộ thẻ cá nhân lưu nhanh các từ hay quên hoặc cần ôn lại hằng ngày.',
      emoji: '⭐',
      color: 'orange',
      createdAt: new Date().toISOString(),
      items: [],
    },
  ];
}

const EMPTY_WEEK_RECORD: WeekRecord = {
  passed: false,
  bestScore: null,
  attempts: 0,
  lastPracticedAt: null,
  skillsDone: {
    reading: false,
    listening: false,
    speaking: false,
    writing: false,
  },
};

function sanitizeDecks(raw: unknown): CustomDeck[] {
  if (!Array.isArray(raw) || raw.length === 0) return createDefaultDecks();
  const valid = raw.filter(
    (d): d is CustomDeck =>
      Boolean(d && typeof d === 'object' && typeof (d as CustomDeck).id === 'string' && Array.isArray((d as CustomDeck).items))
  );
  return valid.length > 0 ? valid : createDefaultDecks();
}

function createInitialState(): AppState {
  return {
    weekRecords: {},
    quizHistory: [],
    settings: {
      showIPA: true,
      showVietPhonetic: false,
      speechRate: 0.75,
      dailyGoalMinutes: 30,
      viewMode: 'grid',
      theme: 'light',
      fontSize: 'md',
      previewUnlockAll: false,
      placementResult: null,
      completedGrammarIds: [],
      xp: 0,
      dailyXp: 0,
      dailyXpDate: getTodayDateKey(),
      masteredWordIds: [],
      customDecks: createDefaultDecks(),
    },
    streakCount: 0,
  };
}

function loadLocalState(): AppState {
  const base = createInitialState();
  if (typeof window === 'undefined') return base;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const today = getTodayDateKey();
    const savedDailyDate =
      typeof parsed.settings?.dailyXpDate === 'string' ? parsed.settings.dailyXpDate : today;
    return {
      weekRecords:
        parsed.weekRecords && typeof parsed.weekRecords === 'object' ? parsed.weekRecords : {},
      quizHistory: Array.isArray(parsed.quizHistory) ? parsed.quizHistory : [],
      settings: {
        showIPA:
          typeof parsed.settings?.showIPA === 'boolean'
            ? parsed.settings.showIPA
            : base.settings.showIPA,
        showVietPhonetic:
          typeof parsed.settings?.showVietPhonetic === 'boolean'
            ? parsed.settings.showVietPhonetic
            : base.settings.showVietPhonetic,
        speechRate: parsed.settings?.speechRate === 1.0 ? 1.0 : 0.75,
        dailyGoalMinutes: parsed.settings?.dailyGoalMinutes === 50 ? 50 : 30,
        viewMode: parsed.settings?.viewMode === 'list' ? 'list' : 'grid',
        theme: parsed.settings?.theme === 'dark' ? 'dark' : 'light',
        fontSize:
          parsed.settings?.fontSize === 'sm' || parsed.settings?.fontSize === 'lg'
            ? parsed.settings.fontSize
            : 'md',
        previewUnlockAll: Boolean(parsed.settings?.previewUnlockAll),
        placementResult: parsed.settings?.placementResult ?? null,
        completedGrammarIds: Array.isArray(parsed.settings?.completedGrammarIds)
          ? parsed.settings.completedGrammarIds
          : [],
        xp: typeof parsed.settings?.xp === 'number' && parsed.settings.xp >= 0 ? parsed.settings.xp : 0,
        dailyXp:
          savedDailyDate === today && typeof parsed.settings?.dailyXp === 'number'
            ? parsed.settings.dailyXp
            : 0,
        dailyXpDate: today,
        masteredWordIds: Array.isArray(parsed.settings?.masteredWordIds)
          ? parsed.settings.masteredWordIds
          : [],
        customDecks: sanitizeDecks(parsed.settings?.customDecks),
      },
      streakCount: typeof parsed.streakCount === 'number' ? parsed.streakCount : 0,
    };
  } catch {
    return base;
  }
}

function computeCloudSummary(appState: AppState) {
  const unlockedWeeks: number[] = [1];
  for (const w of SIX_MONTH_WEEKS) {
    if (w.weekNumber > 1) {
      const prev = SIX_MONTH_WEEKS[w.weekNumber - 2];
      if (appState.weekRecords[prev.id]?.passed) {
        unlockedWeeks.push(w.weekNumber);
      }
    }
  }
  const firstUnpassed = SIX_MONTH_WEEKS.find((w) => !appState.weekRecords[w.id]?.passed);
  const currentWeek = firstUnpassed ? firstUnpassed.weekNumber : SIX_MONTH_WEEKS.length;
  return { currentWeek, unlockedWeeks };
}

interface CloudProgressRow {
  user_id: string;
  display_name: string | null;
  current_week: number;
  unlocked_weeks: number[];
  week_records: Record<string, WeekRecord> | null;
  quiz_history: QuizAttempt[] | null;
  streak_count: number;
  daily_goal_minutes: number;
  settings: Partial<AppState['settings']> | null;
}

export function useAppState(userId: string | null, displayName: string) {
  const [state, setState] = useState<AppState>(loadLocalState);
  const [syncStatus, setSyncStatus] = useState<CloudSyncStatus>(userId ? 'syncing' : 'local');
  const [syncError, setSyncError] = useState<string | null>(null);
  const [hydratedForUserId, setHydratedForUserId] = useState<string | null>(null);

  const hydratedUserIdRef = useRef<string | null>(null);
  const stateRef = useRef<AppState>(state);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const pushStateToSupabase = useCallback(
    async (uid: string, name: string, snapshot: AppState) => {
      if (!supabase) return;
      setSyncStatus('syncing');
      setSyncError(null);

      const { currentWeek, unlockedWeeks } = computeCloudSummary(snapshot);

      const { error } = await supabase.from('user_progress').upsert(
        {
          user_id: uid,
          display_name: name,
          current_week: currentWeek,
          unlocked_weeks: unlockedWeeks,
          week_records: snapshot.weekRecords,
          quiz_history: snapshot.quizHistory,
          streak_count: snapshot.streakCount,
          daily_goal_minutes: snapshot.settings.dailyGoalMinutes,
          settings: snapshot.settings,
        },
        { onConflict: 'user_id' }
      );

      if (error) {
        setSyncStatus('error');
        setSyncError('Chưa lưu được lên Supabase (hãy kiểm tra đã chạy SQL cấp quyền bảng user_progress).');
      } else {
        setSyncStatus('synced');
      }
    },
    []
  );

  // Persist locally
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);

  // Apply Light/Dark theme and Font Size to document root
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    root.dataset.theme = state.settings.theme;
    root.dataset.fontSize = state.settings.fontSize;
    root.classList.toggle('dark', state.settings.theme === 'dark');
  }, [state.settings.theme, state.settings.fontSize]);

  // Auto-load progress from Supabase when logged in
  useEffect(() => {
    if (!userId || !supabase) {
      hydratedUserIdRef.current = null;
      return;
    }

    let cancelled = false;
    hydratedUserIdRef.current = null;

    const loadCloud = async () => {
      setSyncStatus('syncing');
      setSyncError(null);

      const { data, error } = await supabase!
        .from('user_progress')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle<CloudProgressRow>();

      if (cancelled) return;

      if (error) {
        setSyncStatus('error');
        setSyncError('Không tải được tiến độ đám mây (hãy chạy mã SQL tạo & cấp quyền bảng user_progress).');
        hydratedUserIdRef.current = userId;
        setHydratedForUserId(userId);
        return;
      }

      if (data) {
        const base = createInitialState();
        const today = getTodayDateKey();
        const savedDailyDate =
          typeof data.settings?.dailyXpDate === 'string' ? data.settings.dailyXpDate : today;
        const cloudState: AppState = {
          weekRecords: data.week_records && typeof data.week_records === 'object' ? data.week_records : {},
          quizHistory: Array.isArray(data.quiz_history) ? data.quiz_history : [],
          streakCount: typeof data.streak_count === 'number' ? data.streak_count : 0,
          settings: {
            showIPA:
              typeof data.settings?.showIPA === 'boolean'
                ? data.settings.showIPA
                : base.settings.showIPA,
            showVietPhonetic:
              typeof data.settings?.showVietPhonetic === 'boolean'
                ? data.settings.showVietPhonetic
                : base.settings.showVietPhonetic,
            speechRate: data.settings?.speechRate === 1.0 ? 1.0 : 0.75,
            dailyGoalMinutes: data.daily_goal_minutes === 50 ? 50 : 30,
            viewMode: data.settings?.viewMode === 'list' ? 'list' : 'grid',
            theme: data.settings?.theme === 'dark' ? 'dark' : 'light',
            fontSize:
              data.settings?.fontSize === 'sm' || data.settings?.fontSize === 'lg'
                ? data.settings.fontSize
                : 'md',
            previewUnlockAll: Boolean(data.settings?.previewUnlockAll),
            placementResult: data.settings?.placementResult ?? null,
            completedGrammarIds: Array.isArray(data.settings?.completedGrammarIds)
              ? data.settings.completedGrammarIds
              : [],
            xp: typeof data.settings?.xp === 'number' && data.settings.xp >= 0 ? data.settings.xp : 0,
            dailyXp:
              savedDailyDate === today && typeof data.settings?.dailyXp === 'number'
                ? data.settings.dailyXp
                : 0,
            dailyXpDate: today,
            masteredWordIds: Array.isArray(data.settings?.masteredWordIds)
              ? data.settings.masteredWordIds
              : [],
            customDecks: sanitizeDecks(data.settings?.customDecks),
          },
        };
        setState(cloudState);
        hydratedUserIdRef.current = userId;
        setHydratedForUserId(userId);
        setSyncStatus('synced');
      } else {
        // Brand new user account: start fresh (so Placement Test runs for new signups!)
        const fresh = createInitialState();
        setState(fresh);
        hydratedUserIdRef.current = userId;
        setHydratedForUserId(userId);
        await pushStateToSupabase(userId, displayName, fresh);
      }
    };

    void loadCloud();

    return () => {
      cancelled = true;
    };
  }, [displayName, pushStateToSupabase, userId]);

  const updateState = useCallback(
    (updater: (prev: AppState) => AppState) => {
      setState((prev) => {
        const next = updater(prev);
        if (next !== prev && userId && hydratedUserIdRef.current === userId) {
          void pushStateToSupabase(userId, displayName, next);
        }
        return next;
      });
    },
    [displayName, pushStateToSupabase, userId]
  );

  const applyXpDelta = (settings: AppState['settings'], amount: number): AppState['settings'] => {
    if (amount <= 0) return settings;
    const today = getTodayDateKey();
    const baseDaily = settings.dailyXpDate === today ? settings.dailyXp : 0;
    return {
      ...settings,
      xp: settings.xp + amount,
      dailyXp: baseDaily + amount,
      dailyXpDate: today,
    };
  };

  const getWeekRecord = useCallback(
    (weekId: string): WeekRecord => state.weekRecords[weekId] ?? EMPTY_WEEK_RECORD,
    [state.weekRecords]
  );

  const isWeekUnlocked = useCallback(
    (week: WeekUnit): boolean => {
      if (state.settings.previewUnlockAll) return true;
      if (week.weekNumber === 1) return true;
      const trackWeeks = getTrackWeeks(week.track);
      const prevWeek = trackWeeks.find((w) => w.weekNumber === week.weekNumber - 1);
      if (!prevWeek) return true;
      return Boolean(state.weekRecords[prevWeek.id]?.passed);
    },
    [state.settings.previewUnlockAll, state.weekRecords]
  );

  const getCurrentWeek = useCallback(
    (track: CurriculumTrack): WeekUnit => {
      const weeks = getTrackWeeks(track);
      for (const w of weeks) {
        if (!state.weekRecords[w.id]?.passed) {
          return w;
        }
      }
      return weeks[weeks.length - 1];
    },
    [state.weekRecords]
  );

  const savePlacementResult = useCallback(
    (result: PlacementResult) => {
      updateState((prev) => ({
        ...prev,
        settings: applyXpDelta(
          {
            ...prev.settings,
            placementResult: result,
            speechRate: result.level === 'A0' || result.level === 'A1' ? 0.75 : 1.0,
          },
          prev.settings.placementResult ? 0 : 20
        ),
      }));
    },
    [updateState]
  );

  const addXp = useCallback(
    (amount: number) => {
      if (amount <= 0) return;
      updateState((prev) => ({
        ...prev,
        settings: applyXpDelta(prev.settings, amount),
      }));
    },
    [updateState]
  );

  const markWordMastered = useCallback(
    (wordId: string, mastered = true) => {
      updateState((prev) => {
        const exists = prev.settings.masteredWordIds.includes(wordId);
        if (mastered && exists) return prev;
        if (!mastered && !exists) return prev;
        const nextIds = mastered
          ? [...prev.settings.masteredWordIds, wordId]
          : prev.settings.masteredWordIds.filter((id) => id !== wordId);
        const nextSettings = mastered
          ? applyXpDelta({ ...prev.settings, masteredWordIds: nextIds }, 5)
          : { ...prev.settings, masteredWordIds: nextIds };
        return { ...prev, settings: nextSettings };
      });
    },
    [updateState]
  );

  const markGrammarDone = useCallback(
    (lessonId: string) => {
      updateState((prev) => {
        if (prev.settings.completedGrammarIds.includes(lessonId)) return prev;
        return {
          ...prev,
          settings: applyXpDelta(
            {
              ...prev.settings,
              completedGrammarIds: [...prev.settings.completedGrammarIds, lessonId],
            },
            40
          ),
        };
      });
    },
    [updateState]
  );

  const markWeekSkillDone = useCallback(
    (weekId: string, skill: SkillKey) => {
      updateState((prev) => {
        const existing = prev.weekRecords[weekId] ?? {
          ...EMPTY_WEEK_RECORD,
          skillsDone: { ...EMPTY_WEEK_RECORD.skillsDone },
        };
        if (existing.skillsDone[skill]) return prev;
        return {
          ...prev,
          settings: applyXpDelta(prev.settings, 25),
          weekRecords: {
            ...prev.weekRecords,
            [weekId]: {
              ...existing,
              lastPracticedAt: new Date().toISOString(),
              skillsDone: {
                ...existing.skillsDone,
                [skill]: true,
              },
            },
          },
        };
      });
    },
    [updateState]
  );

  const recordWeeklyQuiz = useCallback(
    (week: WeekUnit, score: number) => {
      const passed = score >= 70;
      const nowIso = new Date().toISOString();

      updateState((prev) => {
        const existing = prev.weekRecords[week.id] ?? {
          ...EMPTY_WEEK_RECORD,
          skillsDone: { ...EMPTY_WEEK_RECORD.skillsDone },
        };
        const bestScore = existing.bestScore === null ? score : Math.max(existing.bestScore, score);
        const newlyPassed = passed && !existing.passed;
        const xpGain = passed ? (newlyPassed ? 80 : 40) : 15;

        return {
          ...prev,
          streakCount: newlyPassed ? prev.streakCount + 1 : prev.streakCount,
          settings: applyXpDelta(prev.settings, xpGain),
          weekRecords: {
            ...prev.weekRecords,
            [week.id]: {
              ...existing,
              passed: existing.passed || passed,
              bestScore,
              attempts: existing.attempts + 1,
              lastPracticedAt: nowIso,
            },
          },
          quizHistory: [
            {
              id: `${week.id}-${Date.now()}`,
              weekId: week.id,
              weekLabel: `${week.track === 'advanced' ? 'Nâng cao · ' : ''}Tuần ${week.weekNumber}`,
              titleVi: week.titleVi,
              score,
              passed,
              dateIso: nowIso,
            },
            ...prev.quizHistory.slice(0, 49),
          ],
        };
      });
    },
    [updateState]
  );

  const toggleShowIPA = useCallback(() => {
    updateState((prev) => ({
      ...prev,
      settings: { ...prev.settings, showIPA: !prev.settings.showIPA },
    }));
  }, [updateState]);

  const toggleShowVietPhonetic = useCallback(() => {
    updateState((prev) => ({
      ...prev,
      settings: { ...prev.settings, showVietPhonetic: !prev.settings.showVietPhonetic },
    }));
  }, [updateState]);

  const setSpeechRate = useCallback(
    (rate: SpeechRate) => {
      updateState((prev) => ({
        ...prev,
        settings: { ...prev.settings, speechRate: rate },
      }));
    },
    [updateState]
  );

  const setDailyGoalMinutes = useCallback(
    (minutes: DailyGoalMinutes) => {
      updateState((prev) => ({
        ...prev,
        settings: { ...prev.settings, dailyGoalMinutes: minutes },
      }));
    },
    [updateState]
  );

  const setViewMode = useCallback(
    (viewMode: ViewMode) => {
      updateState((prev) => ({
        ...prev,
        settings: { ...prev.settings, viewMode },
      }));
    },
    [updateState]
  );

  const setTheme = useCallback(
    (theme: ThemeMode) => {
      updateState((prev) => ({
        ...prev,
        settings: { ...prev.settings, theme },
      }));
    },
    [updateState]
  );

  const toggleTheme = useCallback(() => {
    updateState((prev) => ({
      ...prev,
      settings: { ...prev.settings, theme: prev.settings.theme === 'dark' ? 'light' : 'dark' },
    }));
  }, [updateState]);

  const setFontSize = useCallback(
    (fontSize: FontSize) => {
      updateState((prev) => ({
        ...prev,
        settings: { ...prev.settings, fontSize },
      }));
    },
    [updateState]
  );

  const togglePreviewUnlockAll = useCallback(() => {
    updateState((prev) => ({
      ...prev,
      settings: { ...prev.settings, previewUnlockAll: !prev.settings.previewUnlockAll },
    }));
  }, [updateState]);

  // Custom Deck Management
  const createCustomDeck = useCallback(
    (input: { title: string; description: string; emoji: string; color: CustomDeck['color'] }) => {
      const newDeck: CustomDeck = {
        id: `deck-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: input.title.trim() || 'Bộ thẻ mới',
        description: input.description.trim() || 'Bộ thẻ ôn tập cá nhân',
        emoji: input.emoji || '📚',
        color: input.color,
        createdAt: new Date().toISOString(),
        items: [],
      };
      updateState((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          customDecks: [...prev.settings.customDecks, newDeck],
        },
      }));
      return newDeck.id;
    },
    [updateState]
  );

  const renameCustomDeck = useCallback(
    (deckId: string, title: string, description?: string) => {
      updateState((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          customDecks: prev.settings.customDecks.map((deck) =>
            deck.id === deckId
              ? {
                  ...deck,
                  title: title.trim() || deck.title,
                  description: description !== undefined ? description.trim() : deck.description,
                }
              : deck
          ),
        },
      }));
    },
    [updateState]
  );

  const deleteCustomDeck = useCallback(
    (deckId: string) => {
      if (deckId === DEFAULT_SAVED_DECK_ID) return;
      updateState((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          customDecks: prev.settings.customDecks.filter((d) => d.id !== deckId),
        },
      }));
    },
    [updateState]
  );

  const addCardToDeck = useCallback(
    (deckId: string, card: VocabItem) => {
      updateState((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          customDecks: prev.settings.customDecks.map((deck) => {
            if (deck.id !== deckId) return deck;
            const duplicate = deck.items.some(
              (x) => x.id === card.id || x.english.toLowerCase() === card.english.toLowerCase()
            );
            if (duplicate) return deck;
            return { ...deck, items: [card, ...deck.items] };
          }),
        },
      }));
    },
    [updateState]
  );

  const removeCardFromDeck = useCallback(
    (deckId: string, cardId: string) => {
      updateState((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          customDecks: prev.settings.customDecks.map((deck) =>
            deck.id === deckId
              ? { ...deck, items: deck.items.filter((x) => x.id !== cardId) }
              : deck
          ),
        },
      }));
    },
    [updateState]
  );

  const toggleQuickSaveWord = useCallback(
    (card: VocabItem) => {
      updateState((prev) => {
        const hasDefault = prev.settings.customDecks.some((d) => d.id === DEFAULT_SAVED_DECK_ID);
        const decks = hasDefault
          ? prev.settings.customDecks
          : [...createDefaultDecks(), ...prev.settings.customDecks];
        const nextDecks = decks.map((deck) => {
          if (deck.id !== DEFAULT_SAVED_DECK_ID) return deck;
          const exists = deck.items.some(
            (x) => x.id === card.id || x.english.toLowerCase() === card.english.toLowerCase()
          );
          return exists
            ? {
                ...deck,
                items: deck.items.filter(
                  (x) => x.id !== card.id && x.english.toLowerCase() !== card.english.toLowerCase()
                ),
              }
            : { ...deck, items: [card, ...deck.items] };
        });
        return {
          ...prev,
          settings: {
            ...prev.settings,
            customDecks: nextDecks,
          },
        };
      });
    },
    [updateState]
  );

  const isWordSaved = useCallback(
    (wordIdOrEnglish: string): boolean => {
      const lower = wordIdOrEnglish.toLowerCase();
      return state.settings.customDecks.some((deck) =>
        deck.items.some((x) => x.id === wordIdOrEnglish || x.english.toLowerCase() === lower)
      );
    },
    [state.settings.customDecks]
  );

  const resetAllProgress = useCallback(() => {
    updateState((prev) => ({
      ...createInitialState(),
      settings: {
        ...createInitialState().settings,
        placementResult: prev.settings.placementResult,
        theme: prev.settings.theme,
        fontSize: prev.settings.fontSize,
        showIPA: prev.settings.showIPA,
        showVietPhonetic: prev.settings.showVietPhonetic,
        customDecks: prev.settings.customDecks,
      },
    }));
  }, [updateState]);

  const effectiveSyncStatus: CloudSyncStatus = userId ? syncStatus : 'local';
  const isCloudHydrating = Boolean(userId && supabase && hydratedForUserId !== userId);

  return {
    state,
    syncStatus: effectiveSyncStatus,
    syncError: userId ? syncError : null,
    isCloudHydrating,
    getWeekRecord,
    isWeekUnlocked,
    getCurrentWeek,
    savePlacementResult,
    addXp,
    markWordMastered,
    markGrammarDone,
    markWeekSkillDone,
    recordWeeklyQuiz,
    toggleShowIPA,
    toggleShowVietPhonetic,
    setSpeechRate,
    setDailyGoalMinutes,
    setViewMode,
    setTheme,
    toggleTheme,
    setFontSize,
    togglePreviewUnlockAll,
    createCustomDeck,
    renameCustomDeck,
    deleteCustomDeck,
    addCardToDeck,
    removeCardFromDeck,
    toggleQuickSaveWord,
    isWordSaved,
    resetAllProgress,
  };
}
