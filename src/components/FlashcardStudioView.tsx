import { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FolderPlus,
  Gamepad2,
  Grid2x2Check,
  Headphones,
  HelpCircle,
  Layers,
  Plus,
  RotateCcw,
  RotateCw,
  Sparkles,
  Trash2,
  Volume2,
  XCircle,
} from 'lucide-react';
import { SIX_MONTH_WEEKS } from '../data/curriculum';
import { DEFAULT_SAVED_DECK_ID } from '../hooks/useAppState';
import type { CustomDeck, SpeechRate, VocabItem, WeekUnit } from '../types/learning';
import { speakEnglish, stopSpeaking } from '../utils/speech';
import { isWritingMatch, shuffleArray } from '../utils/textMatch';
import { MochiMascot } from './MochiMascot';
import { SpeedToggle } from './SpeedToggle';

type StudioTab = 'study' | 'decks';
type StudyMode = 'flip' | 'quiz' | 'type' | 'match';

interface FlashcardStudioViewProps {
  initialTab: StudioTab;
  unlockedWeeks: WeekUnit[];
  customDecks: CustomDeck[];
  masteredWordIds: string[];
  showIPA: boolean;
  showVietPhonetic: boolean;
  speechRate: SpeechRate;
  onSpeechRateChange: (rate: SpeechRate) => void;
  onEarnXp: (amount: number) => void;
  onMarkWordMastered: (wordId: string, mastered?: boolean) => void;
  onCreateDeck: (input: {
    title: string;
    description: string;
    emoji: string;
    color: CustomDeck['color'];
  }) => string;
  onDeleteDeck: (deckId: string) => void;
  onAddCardToDeck: (deckId: string, card: VocabItem) => void;
  onRemoveCardFromDeck: (deckId: string, cardId: string) => void;
  onToggleQuickSave: (card: VocabItem) => void;
  isWordSaved: (idOrEnglish: string) => boolean;
  onPlayDeckInGames: (deckId: string) => void;
}

const DECK_EMOJIS = ['⭐', '📚', '💼', '✈️', '☕', '🎯', '🌸', '🔥'];
const DECK_COLORS: Array<{ key: CustomDeck['color']; label: string; badge: string; dot: string }> = [
  { key: 'orange', label: 'Cam san hô', badge: 'bg-orange-50 border-orange-200 text-orange-800', dot: 'bg-orange-500' },
  { key: 'emerald', label: 'Xanh lá', badge: 'bg-emerald-50 border-emerald-200 text-emerald-800', dot: 'bg-emerald-500' },
  { key: 'sky', label: 'Xanh trời', badge: 'bg-sky-50 border-sky-200 text-sky-800', dot: 'bg-sky-500' },
  { key: 'amber', label: 'Vàng nắng', badge: 'bg-amber-50 border-amber-200 text-amber-800', dot: 'bg-amber-500' },
  { key: 'rose', label: 'Hồng đào', badge: 'bg-rose-50 border-rose-200 text-rose-800', dot: 'bg-rose-500' },
];

export function FlashcardStudioView({
  initialTab,
  unlockedWeeks,
  customDecks,
  masteredWordIds,
  showIPA,
  showVietPhonetic,
  speechRate,
  onSpeechRateChange,
  onEarnXp,
  onMarkWordMastered,
  onCreateDeck,
  onDeleteDeck,
  onAddCardToDeck,
  onRemoveCardFromDeck,
  onToggleQuickSave,
  isWordSaved,
  onPlayDeckInGames,
}: FlashcardStudioViewProps) {
  const [studioTab, setStudioTab] = useState<StudioTab>(initialTab);
  const [studyMode, setStudyMode] = useState<StudyMode>('flip');
  const [sourceKey, setSourceKey] = useState<string>('today');

  // Sync tab when sidebar section changes
  useEffect(() => {
    setStudioTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const allCurriculumItems = useMemo(() => SIX_MONTH_WEEKS.flatMap((w) => w.items), []);

  const todayItems = useMemo(() => {
    const src = unlockedWeeks.length > 0 ? unlockedWeeks.slice(-2) : [SIX_MONTH_WEEKS[0]];
    const items = src.flatMap((w) => w.items);
    return items.slice(0, 12);
  }, [unlockedWeeks]);

  const activeItems = useMemo(() => {
    if (sourceKey === 'today') return todayItems;
    if (sourceKey === 'stage1') return SIX_MONTH_WEEKS.slice(0, 4).flatMap((w) => w.items);
    if (sourceKey.startsWith('deck:')) {
      const id = sourceKey.slice(5);
      const deck = customDecks.find((d) => d.id === id);
      if (deck && deck.items.length > 0) return deck.items;
    }
    return todayItems;
  }, [customDecks, sourceKey, todayItems]);

  const activeSourceLabel = useMemo(() => {
    if (sourceKey === 'today') return 'Ôn từ hôm nay';
    if (sourceKey === 'stage1') return 'Nền tảng Tuần 1–4';
    if (sourceKey.startsWith('deck:')) {
      const deck = customDecks.find((d) => d.id === sourceKey.slice(5));
      return deck ? `${deck.emoji} ${deck.title}` : 'Bộ thẻ cá nhân';
    }
    return 'Ôn từ hôm nay';
  }, [customDecks, sourceKey]);

  // --- Mode 1: 3D Flip state ---
  const [flipIdx, setFlipIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  // --- Mode 2: Quick Quiz state ---
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizSel, setQuizSel] = useState<string | null>(null);
  const [quizScore, setQuizScore] = useState(0);

  // --- Mode 3: Listen & Type state ---
  const [typeIdx, setTypeIdx] = useState(0);
  const [typedVal, setTypedVal] = useState('');
  const [typeStatus, setTypeStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [typeScore, setTypeScore] = useState(0);

  // --- Mode 4: Match Pairs state ---
  const [matchSeed, setMatchSeed] = useState(0);
  const [selectedEnId, setSelectedEnId] = useState<string | null>(null);
  const [selectedViId, setSelectedViId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<Set<string>>(() => new Set());
  const [matchWrongPair, setMatchWrongPair] = useState<[string, string] | null>(null);
  const [matchMoves, setMatchMoves] = useState(0);

  // --- Personal Decks Manager state ---
  const [selectedDeckId, setSelectedDeckId] = useState<string>(
    customDecks[0]?.id ?? DEFAULT_SAVED_DECK_ID
  );
  const [showNewDeckForm, setShowNewDeckForm] = useState(false);
  const [newDeckTitle, setNewDeckTitle] = useState('');
  const [newDeckDesc, setNewDeckDesc] = useState('');
  const [newDeckEmoji, setNewDeckEmoji] = useState('📚');
  const [newDeckColor, setNewDeckColor] = useState<CustomDeck['color']>('emerald');

  // Add manual card form
  const [cardEn, setCardEn] = useState('');
  const [cardVi, setCardVi] = useState('');
  const [cardIpa, setCardIpa] = useState('');
  const [cardPhonetic, setCardPhonetic] = useState('');
  const [cardExEn, setCardExEn] = useState('');
  const [cardExVi, setCardExVi] = useState('');
  const [quickPickQuery, setQuickPickQuery] = useState('');

  const resetStudyProgress = () => {
    setFlipIdx(0);
    setIsFlipped(false);
    setQuizIdx(0);
    setQuizSel(null);
    setQuizScore(0);
    setTypeIdx(0);
    setTypedVal('');
    setTypeStatus('idle');
    setTypeScore(0);
    setSelectedEnId(null);
    setSelectedViId(null);
    setMatchedIds(new Set());
    setMatchWrongPair(null);
    setMatchMoves(0);
    setMatchSeed((s) => s + 1);
  };

  const masteredSet = useMemo(() => new Set(masteredWordIds), [masteredWordIds]);

  const currentFlipCard = activeItems[flipIdx % activeItems.length];
  const currentQuizCard = activeItems[quizIdx % activeItems.length];
  const currentTypeCard = activeItems[typeIdx % activeItems.length];

  // Quiz options
  const quizOptions = useMemo(() => {
    if (!currentQuizCard) return [];
    const pool = activeItems.length >= 4 ? activeItems : allCurriculumItems;
    const distractors = shuffleArray(pool.filter((x) => x.id !== currentQuizCard.id)).slice(0, 3);
    return shuffleArray([currentQuizCard, ...distractors]);
  }, [activeItems, allCurriculumItems, currentQuizCard]);

  // Match Pairs cards (up to 6 pairs)
  const matchBoard = useMemo(() => {
    const seedOffset = matchSeed;
    const pool =
      activeItems.length >= 4
        ? activeItems
        : [...activeItems, ...allCurriculumItems.slice(0, 6 - activeItems.length)];
    const chosen = shuffleArray(pool).slice(0, Math.min(6, pool.length));
    return {
      seedOffset,
      enCards: shuffleArray(chosen),
      viCards: shuffleArray(chosen),
      total: chosen.length,
    };
  }, [activeItems, allCurriculumItems, matchSeed]);

  const tryMatch = (enId: string | null, viId: string | null) => {
    if (!enId || !viId) return;
    setMatchMoves((m) => m + 1);
    if (enId === viId) {
      const next = new Set(matchedIds);
      next.add(enId);
      setMatchedIds(next);
      setSelectedEnId(null);
      setSelectedViId(null);
      const matchedItem = matchBoard.enCards.find((c) => c.id === enId);
      if (matchedItem) speakEnglish(matchedItem.english, { rate: speechRate });
      onEarnXp(next.size === matchBoard.total ? 30 : 6);
      onMarkWordMastered(enId, true);
    } else {
      setMatchWrongPair([enId, viId]);
      window.setTimeout(() => {
        setMatchWrongPair(null);
        setSelectedEnId(null);
        setSelectedViId(null);
      }, 550);
    }
  };

  const selectedDeck =
    customDecks.find((d) => d.id === selectedDeckId) ?? customDecks[0] ?? null;

  const quickPickResults = useMemo(() => {
    const q = quickPickQuery.trim().toLowerCase();
    if (!q) return [];
    return allCurriculumItems
      .filter(
        (item) =>
          item.english.toLowerCase().includes(q) || item.meaning.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [allCurriculumItems, quickPickQuery]);

  const handleCreateDeckSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDeckTitle.trim()) return;
    const createdId = onCreateDeck({
      title: newDeckTitle,
      description: newDeckDesc,
      emoji: newDeckEmoji,
      color: newDeckColor,
    });
    setSelectedDeckId(createdId);
    setNewDeckTitle('');
    setNewDeckDesc('');
    setShowNewDeckForm(false);
  };

  const handleAddManualCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDeck || !cardEn.trim() || !cardVi.trim()) return;
    const newItem: VocabItem = {
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      english: cardEn.trim(),
      meaning: cardVi.trim(),
      ipa: cardIpa.trim() || '/.../',
      vietPhonetic: cardPhonetic.trim() || cardEn.trim(),
      example: {
        english: cardExEn.trim() || cardEn.trim(),
        vietPhonetic: cardPhonetic.trim() || cardEn.trim(),
        meaning: cardExVi.trim() || cardVi.trim(),
      },
    };
    onAddCardToDeck(selectedDeck.id, newItem);
    onEarnXp(5);
    setCardEn('');
    setCardVi('');
    setCardIpa('');
    setCardPhonetic('');
    setCardExEn('');
    setCardExVi('');
  };

  const handleStudyDeck = (deckId: string) => {
    setSourceKey(`deck:${deckId}`);
    resetStudyProgress();
    setStudioTab('study');
  };

  return (
    <div className="animate-fade-up mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-8 sm:py-7">
      {/* Top Banner */}
      <div className="ff-card flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-orange-200/80 bg-gradient-to-r from-amber-50/90 via-white to-orange-50/70 p-5 sm:p-6 dark:from-slate-900 dark:via-slate-800/90 dark:to-slate-900">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-100 px-3 py-1 text-xs font-extrabold text-orange-700">
            <Layers className="h-3.5 w-3.5" />
            ForumFlash Studio · Ôn thẻ & Bộ thẻ cá nhân
          </span>
          <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            {studioTab === 'study' ? 'Ôn thẻ đa chế độ' : 'Bộ thẻ cá nhân của bạn'}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Luyện nhớ sâu với 4 chế độ (Lật thẻ 3D · Trắc nghiệm · Nghe & Gõ · Ghép cặp) và tự tạo
            bộ thẻ riêng.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-2xl border border-slate-200 bg-slate-100 p-1 text-xs font-bold">
            <button
              id="studio-tab-study"
              type="button"
              onClick={() => setStudioTab('study')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 transition ${
                studioTab === 'study'
                  ? 'bg-white text-orange-600 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              <span>Ôn thẻ (4 chế độ)</span>
            </button>
            <button
              id="studio-tab-decks"
              type="button"
              onClick={() => setStudioTab('decks')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 transition ${
                studioTab === 'decks'
                  ? 'bg-white text-orange-600 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" />
              <span>Bộ thẻ cá nhân ({customDecks.length})</span>
            </button>
          </div>
          <SpeedToggle rate={speechRate} onChange={onSpeechRateChange} />
        </div>
      </div>

      {studioTab === 'study' ? (
        <div className="space-y-5">
          {/* Source Selector + 4 Mode Switcher */}
          <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs lg:flex-row lg:items-center lg:justify-between">
            {/* Deck / Source Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setSourceKey('today');
                  resetStudyProgress();
                }}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  sourceKey === 'today'
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80'
                }`}
              >
                Từ hôm nay ({todayItems.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  setSourceKey('stage1');
                  resetStudyProgress();
                }}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  sourceKey === 'stage1'
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80'
                }`}
              >
                Tuần 1–4
              </button>
              {customDecks
                .filter((d) => d.items.length > 0)
                .map((deck) => (
                  <button
                    key={deck.id}
                    type="button"
                    onClick={() => {
                      setSourceKey(`deck:${deck.id}`);
                      resetStudyProgress();
                    }}
                    className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                      sourceKey === `deck:${deck.id}`
                        ? 'bg-emerald-600 text-white'
                        : 'border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                    }`}
                  >
                    {deck.emoji} {deck.title} ({deck.items.length})
                  </button>
                ))}
            </div>

            {/* 4 Study Mode Buttons */}
            <div className="inline-flex flex-wrap rounded-xl border border-slate-200 bg-slate-100 p-1 text-xs font-bold">
              {[
                { key: 'flip' as const, label: 'Lật thẻ 3D', icon: Layers },
                { key: 'quiz' as const, label: 'Trắc nghiệm', icon: HelpCircle },
                { key: 'type' as const, label: 'Nghe & Gõ', icon: Headphones },
                { key: 'match' as const, label: 'Ghép cặp', icon: Grid2x2Check },
              ].map((m) => {
                const Icon = m.icon;
                const active = studyMode === m.key;
                return (
                  <button
                    key={m.key}
                    id={`study-mode-${m.key}`}
                    type="button"
                    onClick={() => {
                      stopSpeaking();
                      setStudyMode(m.key);
                      resetStudyProgress();
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition ${
                      active
                        ? 'bg-white text-orange-600 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* MODE 1: 3D FLIP FLASHCARDS */}
          {studyMode === 'flip' && currentFlipCard && (
            <div className="mx-auto max-w-3xl space-y-4">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                <span>
                  Đang ôn: <strong className="text-slate-900">{activeSourceLabel}</strong> · Thẻ{' '}
                  {(flipIdx % activeItems.length) + 1}/{activeItems.length}
                </span>
                {masteredSet.has(currentFlipCard.id) && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Đã thuộc
                  </span>
                )}
              </div>

              <div className="flashcard-scene">
                <div
                  id="studio-flashcard"
                  role="button"
                  tabIndex={0}
                  onClick={() => setIsFlipped((f) => !f)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.code === 'Space') {
                      e.preventDefault();
                      setIsFlipped((f) => !f);
                    }
                  }}
                  className={`flashcard-inner min-h-[340px] ${isFlipped ? 'is-flipped' : ''}`}
                >
                  {/* Front */}
                  <div className="flashcard-face ff-card absolute inset-0 flex flex-col justify-between rounded-3xl border-2 border-orange-200/80 bg-white p-6 sm:p-8">
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleQuickSave(currentFlipCard);
                        }}
                        className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition ${
                          isWordSaved(currentFlipCard.id)
                            ? 'border-amber-300 bg-amber-100 text-amber-800'
                            : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-amber-300'
                        }`}
                      >
                        <Bookmark
                          className={`h-3.5 w-3.5 ${
                            isWordSaved(currentFlipCard.id) ? 'fill-amber-500 text-amber-600' : ''
                          }`}
                        />
                        <span>{isWordSaved(currentFlipCard.id) ? 'Đã lưu' : 'Lưu thẻ'}</span>
                      </button>

                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            speakEnglish(currentFlipCard.english, { rate: 0.75 });
                          }}
                          className="inline-flex h-9 items-center gap-1 rounded-xl bg-orange-50 px-3 text-xs font-bold text-orange-700 hover:bg-orange-100"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                          0.75x
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            speakEnglish(currentFlipCard.english, { rate: 1.0 });
                          }}
                          className="inline-flex h-9 items-center gap-1 rounded-xl bg-slate-100 px-3 text-xs font-bold text-slate-700 hover:bg-slate-200"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                          1.0x
                        </button>
                      </div>
                    </div>

                    <div className="my-auto py-4 text-center">
                      <h2 className="font-display text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
                        {currentFlipCard.english}
                      </h2>
                      {showVietPhonetic && (
                        <div className="mt-4">
                          <span className="inline-block rounded-2xl border border-amber-200 bg-amber-100 px-5 py-1.5 text-xl font-extrabold text-amber-900 sm:text-2xl">
                            {currentFlipCard.vietPhonetic}
                          </span>
                        </div>
                      )}
                      {showIPA && (
                        <p className="mt-3 font-mono text-base text-slate-500">
                          {currentFlipCard.ipa}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-400">
                      <RotateCw className="h-3.5 w-3.5" />
                      <span>Chạm thẻ để lật xem nghĩa & ví dụ</span>
                    </div>
                  </div>

                  {/* Back */}
                  <div className="flashcard-face flashcard-back ff-card absolute inset-0 flex flex-col justify-between rounded-3xl border-2 border-emerald-200 bg-emerald-50/50 p-6 sm:p-8 dark:bg-slate-800">
                    <div className="flex items-center justify-between">
                      <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                        Nghĩa & Câu ví dụ
                      </span>
                      <span className="text-sm font-extrabold text-slate-700">
                        {currentFlipCard.english}
                      </span>
                    </div>

                    <div className="my-auto space-y-4 text-center">
                      <p className="font-display text-3xl font-extrabold text-emerald-700 sm:text-4xl">
                        {currentFlipCard.meaning}
                      </p>
                      <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-4 text-left">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-base font-bold text-slate-900">
                              {currentFlipCard.example.english}
                            </p>
                            {showVietPhonetic && (
                              <p className="mt-1 inline-block rounded-lg bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-900">
                                {currentFlipCard.example.vietPhonetic}
                              </p>
                            )}
                            <p className="mt-1 text-sm text-slate-600">
                              → {currentFlipCard.example.meaning}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              speakEnglish(currentFlipCard.example.english, { rate: speechRate });
                            }}
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                          >
                            <Volume2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>

                    <p className="text-center text-xs font-semibold text-emerald-700/80">
                      Chạm để lật lại mặt trước
                    </p>
                  </div>
                </div>
              </div>

              {/* Self-Rating + Nav Controls */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsFlipped(false);
                    setFlipIdx((i) => (i - 1 + activeItems.length) % activeItems.length);
                  }}
                  className="ff-btn-secondary inline-flex h-11 items-center gap-1.5 rounded-2xl px-4 text-sm font-bold"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>Trước</span>
                </button>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onMarkWordMastered(currentFlipCard.id, false);
                      setIsFlipped(false);
                      setFlipIdx((i) => (i + 1) % activeItems.length);
                    }}
                    className="h-11 rounded-2xl border border-amber-200 bg-amber-50 px-4 text-xs font-extrabold text-amber-800 hover:bg-amber-100"
                  >
                    Cần ôn thêm
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onMarkWordMastered(currentFlipCard.id, true);
                      setIsFlipped(false);
                      setFlipIdx((i) => (i + 1) % activeItems.length);
                    }}
                    className="ff-btn-emerald inline-flex h-11 items-center gap-1.5 rounded-2xl px-5 text-xs font-extrabold text-white"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Đã thuộc (+5 XP)</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setIsFlipped(false);
                    setFlipIdx((i) => (i + 1) % activeItems.length);
                  }}
                  className="ff-btn-primary inline-flex h-11 items-center gap-1.5 rounded-2xl px-4 text-sm font-extrabold text-white"
                >
                  <span>Tiếp</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* MODE 2: QUICK QUIZ */}
          {studyMode === 'quiz' && currentQuizCard && (
            <div className="mx-auto max-w-3xl rounded-3xl border border-slate-200 bg-white p-6 shadow-[var(--shadow-card)] sm:p-8">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="rounded-xl bg-slate-900 px-3 py-1 text-white">
                  Câu {(quizIdx % activeItems.length) + 1} / {activeItems.length}
                </span>
                <span className="rounded-xl bg-emerald-100 px-3 py-1 text-emerald-700">
                  Đúng: {quizScore}
                </span>
              </div>

              <div className="mt-5 text-center">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Chọn nghĩa đúng của từ / cụm câu này
                </p>
                <h2 className="mt-2 font-display text-3xl font-extrabold text-slate-900 sm:text-4xl">
                  {currentQuizCard.english}
                </h2>
                <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
                  {showVietPhonetic && (
                    <span className="rounded-xl bg-amber-100 px-3 py-0.5 text-sm font-extrabold text-amber-900">
                      {currentQuizCard.vietPhonetic}
                    </span>
                  )}
                  {showIPA && (
                    <span className="font-mono text-xs text-slate-500">{currentQuizCard.ipa}</span>
                  )}
                  <button
                    type="button"
                    onClick={() => speakEnglish(currentQuizCard.english, { rate: speechRate })}
                    className="inline-flex h-8 items-center gap-1 rounded-full bg-orange-50 px-3 text-xs font-bold text-orange-700 hover:bg-orange-100"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    Nghe
                  </button>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {quizOptions.map((opt, oi) => {
                  const answered = quizSel !== null;
                  const isSel = quizSel === opt.id;
                  const isRight = opt.id === currentQuizCard.id;
                  let cls =
                    'border-slate-200 bg-slate-50/80 hover:border-orange-400 text-slate-900';
                  if (answered) {
                    if (isRight) cls = 'border-emerald-500 bg-emerald-50 text-emerald-900';
                    else if (isSel) cls = 'border-rose-400 bg-rose-50 text-rose-900';
                    else cls = 'border-slate-200 opacity-55';
                  }
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={answered}
                      onClick={() => {
                        setQuizSel(opt.id);
                        if (isRight) {
                          setQuizScore((s) => s + 1);
                          onEarnXp(8);
                          onMarkWordMastered(currentQuizCard.id, true);
                          speakEnglish(currentQuizCard.english, { rate: speechRate });
                        }
                      }}
                      className={`flex items-center justify-between rounded-2xl border-2 p-4 text-left font-bold transition ${cls}`}
                    >
                      <span>
                        {['A', 'B', 'C', 'D'][oi]}. {opt.meaning}
                      </span>
                      {answered && isRight && <CheckCircle2 className="h-5 w-5 text-emerald-600" />}
                      {answered && isSel && !isRight && <XCircle className="h-5 w-5 text-rose-500" />}
                    </button>
                  );
                })}
              </div>

              {quizSel !== null && (
                <div className="mt-5 flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setQuizSel(null);
                      setQuizIdx((i) => (i + 1) % activeItems.length);
                    }}
                    className="ff-btn-primary inline-flex h-11 items-center gap-2 rounded-2xl px-6 text-sm font-extrabold text-white"
                  >
                    <span>Câu tiếp theo</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* MODE 3: LISTEN & TYPE */}
          {studyMode === 'type' && currentTypeCard && (
            <div className="mx-auto max-w-3xl rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-[var(--shadow-card)] sm:p-8">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="rounded-xl bg-slate-900 px-3 py-1 text-white">
                  Thẻ {(typeIdx % activeItems.length) + 1} / {activeItems.length}
                </span>
                <span className="rounded-xl bg-emerald-100 px-3 py-1 text-emerald-700">
                  Đúng: {typeScore}
                </span>
              </div>

              <button
                type="button"
                onClick={() => speakEnglish(currentTypeCard.english, { rate: speechRate })}
                className="mt-5 inline-flex h-18 w-18 items-center justify-center rounded-full bg-orange-500 text-white shadow-lg transition hover:bg-orange-600 active:scale-95"
              >
                <Volume2 className="h-8 w-8" />
              </button>
              <p className="mt-2 text-xs font-bold text-orange-600">Bấm loa nghe phát âm tiếng Anh</p>

              <h2 className="mt-3 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
                "{currentTypeCard.meaning}"
              </h2>
              {showVietPhonetic && (
                <p className="mt-2 inline-block rounded-xl bg-amber-100 px-3.5 py-1 text-sm font-extrabold text-amber-900">
                  {currentTypeCard.vietPhonetic}
                </p>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!typedVal.trim() || typeStatus === 'correct') return;
                  if (isWritingMatch(typedVal, currentTypeCard.english)) {
                    setTypeStatus('correct');
                    setTypeScore((s) => s + 1);
                    onEarnXp(10);
                    onMarkWordMastered(currentTypeCard.id, true);
                  } else {
                    setTypeStatus('wrong');
                  }
                }}
                className="mx-auto mt-5 flex max-w-lg flex-col gap-2.5 sm:flex-row"
              >
                <input
                  type="text"
                  value={typedVal}
                  disabled={typeStatus === 'correct'}
                  onChange={(e) => {
                    setTypedVal(e.target.value);
                    if (typeStatus === 'wrong') setTypeStatus('idle');
                  }}
                  placeholder="Gõ từ / cụm tiếng Anh bạn nghe được..."
                  autoComplete="off"
                  spellCheck={false}
                  className="h-12 flex-1 rounded-2xl border-2 border-slate-200 bg-slate-50 px-4 text-center text-base font-bold outline-none focus:border-orange-400 focus:bg-white"
                />
                {typeStatus !== 'correct' && (
                  <button
                    type="submit"
                    disabled={!typedVal.trim()}
                    className="ff-btn-primary h-12 rounded-2xl px-6 text-sm font-extrabold text-white disabled:opacity-45"
                  >
                    Kiểm tra
                  </button>
                )}
              </form>

              {typeStatus === 'correct' && (
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-left">
                  <p className="text-sm font-extrabold text-emerald-900">
                    Chính xác! "{currentTypeCard.english}" (+10 XP)
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setTypedVal('');
                      setTypeStatus('idle');
                      setTypeIdx((i) => (i + 1) % activeItems.length);
                    }}
                    className="ff-btn-emerald h-10 rounded-xl px-5 text-xs font-extrabold text-white"
                  >
                    Thẻ tiếp theo →
                  </button>
                </div>
              )}

              {typeStatus === 'wrong' && (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-left text-sm">
                  <p className="font-bold text-rose-900">
                    Đáp án đúng: <strong className="text-slate-900">{currentTypeCard.english}</strong>
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setTypedVal('');
                      setTypeStatus('idle');
                      setTypeIdx((i) => (i + 1) % activeItems.length);
                    }}
                    className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white"
                  >
                    Bỏ qua →
                  </button>
                </div>
              )}
            </div>
          )}

          {/* MODE 4: MATCH PAIRS */}
          {studyMode === 'match' && (
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-[var(--shadow-card)] sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                <div>
                  <h2 className="font-display text-lg font-extrabold text-slate-900">
                    Ghép cặp Tiếng Anh ↔ Nghĩa Tiếng Việt
                  </h2>
                  <p className="text-xs text-slate-500">
                    Đã ghép {matchedIds.size}/{matchBoard.total} cặp · Số lượt chọn: {matchMoves}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={resetStudyProgress}
                  className="ff-btn-secondary inline-flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Xáo bộ mới</span>
                </button>
              </div>

              {matchedIds.size >= matchBoard.total ? (
                <div className="py-8 text-center">
                  <div className="flex justify-center">
                    <MochiMascot mood="cheer" size="md" />
                  </div>
                  <h3 className="mt-3 font-display text-2xl font-extrabold text-emerald-700">
                    Hoàn hảo! Ghép xong tất cả {matchBoard.total} cặp!
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">
                    Bạn đã nhận thưởng XP cho Cây tiến độ. Thử xáo thêm bộ mới nhé!
                  </p>
                  <button
                    type="button"
                    onClick={resetStudyProgress}
                    className="ff-btn-primary mt-5 inline-flex h-11 items-center gap-2 rounded-2xl px-6 text-sm font-extrabold text-white"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>Ghép lượt mới</span>
                  </button>
                </div>
              ) : (
                <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2">
                  {/* Left column: English */}
                  <div className="space-y-2.5">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-orange-600">
                      Tiếng Anh
                    </p>
                    {matchBoard.enCards.map((card) => {
                      const done = matchedIds.has(card.id);
                      const sel = selectedEnId === card.id;
                      const wrong = matchWrongPair?.[0] === card.id;
                      return (
                        <button
                          key={`en-${card.id}`}
                          type="button"
                          disabled={done}
                          onClick={() => {
                            setSelectedEnId(card.id);
                            tryMatch(card.id, selectedViId);
                          }}
                          className={`flex w-full items-center justify-between rounded-2xl border-2 px-4 py-3 text-left transition ${
                            done
                              ? 'border-emerald-200 bg-emerald-50/70 text-emerald-700 opacity-60'
                              : wrong
                                ? 'border-rose-400 bg-rose-50 text-rose-900'
                                : sel
                                  ? 'border-orange-500 bg-orange-50 text-orange-950 shadow-xs'
                                  : 'border-slate-200 bg-slate-50/70 text-slate-900 hover:border-orange-300'
                          }`}
                        >
                          <div>
                            <p className="text-sm font-extrabold">{card.english}</p>
                            {showVietPhonetic && (
                              <p className="text-xs font-bold text-amber-800">{card.vietPhonetic}</p>
                            )}
                            {showIPA && (
                              <p className="font-mono text-[11px] text-slate-500">{card.ipa}</p>
                            )}
                          </div>
                          {done && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
                        </button>
                      );
                    })}
                  </div>

                  {/* Right column: Vietnamese */}
                  <div className="space-y-2.5">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-600">
                      Nghĩa Tiếng Việt
                    </p>
                    {matchBoard.viCards.map((card) => {
                      const done = matchedIds.has(card.id);
                      const sel = selectedViId === card.id;
                      const wrong = matchWrongPair?.[1] === card.id;
                      return (
                        <button
                          key={`vi-${card.id}`}
                          type="button"
                          disabled={done}
                          onClick={() => {
                            setSelectedViId(card.id);
                            tryMatch(selectedEnId, card.id);
                          }}
                          className={`flex w-full items-center justify-between rounded-2xl border-2 px-4 py-3.5 text-left transition ${
                            done
                              ? 'border-emerald-200 bg-emerald-50/70 text-emerald-700 opacity-60'
                              : wrong
                                ? 'border-rose-400 bg-rose-50 text-rose-900'
                                : sel
                                  ? 'border-emerald-500 bg-emerald-50 text-emerald-950 shadow-xs'
                                  : 'border-slate-200 bg-slate-50/70 text-slate-900 hover:border-emerald-300'
                          }`}
                        >
                          <span className="text-sm font-bold">{card.meaning}</span>
                          {done && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        /* PERSONAL CUSTOM DECKS MANAGER */
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Decks List + Create New Deck */}
          <div className="space-y-3 lg:col-span-4">
            <button
              id="create-custom-deck-btn"
              type="button"
              onClick={() => setShowNewDeckForm((v) => !v)}
              className="ff-btn-primary inline-flex h-11 w-full items-center justify-center gap-2 rounded-2xl text-sm font-extrabold text-white"
            >
              <FolderPlus className="h-4.5 w-4.5" />
              <span>Tạo bộ thẻ cá nhân mới</span>
            </button>

            {showNewDeckForm && (
              <form
                onSubmit={handleCreateDeckSubmit}
                className="space-y-3 rounded-2xl border border-orange-200 bg-white p-4 shadow-xs"
              >
                <p className="text-xs font-extrabold uppercase tracking-wider text-orange-600">
                  Bộ thẻ mới
                </p>
                <input
                  id="new-deck-title-input"
                  type="text"
                  required
                  value={newDeckTitle}
                  onChange={(e) => setNewDeckTitle(e.target.value)}
                  placeholder="Tên bộ thẻ (VD: Từ vựng đi làm)"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-semibold outline-none focus:border-orange-400 focus:bg-white"
                />
                <input
                  type="text"
                  value={newDeckDesc}
                  onChange={(e) => setNewDeckDesc(e.target.value)}
                  placeholder="Mô tả ngắn (tuỳ chọn)"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs outline-none focus:border-orange-400 focus:bg-white"
                />
                <div className="flex flex-wrap gap-1.5">
                  {DECK_EMOJIS.map((em) => (
                    <button
                      key={em}
                      type="button"
                      onClick={() => setNewDeckEmoji(em)}
                      className={`flex h-8 w-8 items-center justify-center rounded-lg border text-base ${
                        newDeckEmoji === em
                          ? 'border-orange-400 bg-orange-50'
                          : 'border-slate-200 bg-white'
                      }`}
                    >
                      {em}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  {DECK_COLORS.map((c) => (
                    <button
                      key={c.key}
                      type="button"
                      aria-label={c.label}
                      onClick={() => setNewDeckColor(c.key)}
                      className={`h-6 w-6 rounded-full ${c.dot} ${
                        newDeckColor === c.key ? 'ring-2 ring-slate-900 ring-offset-2' : ''
                      }`}
                    />
                  ))}
                </div>
                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowNewDeckForm(false)}
                    className="rounded-xl px-3 py-1.5 text-xs font-bold text-slate-500 hover:bg-slate-100"
                  >
                    Huỷ
                  </button>
                  <button
                    id="save-new-deck-btn"
                    type="submit"
                    className="rounded-xl bg-orange-500 px-4 py-1.5 text-xs font-extrabold text-white hover:bg-orange-600"
                  >
                    Lưu bộ thẻ
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-2.5">
              {customDecks.map((deck) => {
                const active = selectedDeck?.id === deck.id;
                return (
                  <div
                    key={deck.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedDeckId(deck.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') setSelectedDeckId(deck.id);
                    }}
                    className={`flex cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 p-3.5 transition ${
                      active
                        ? 'border-orange-400 bg-orange-50/70 shadow-xs'
                        : 'border-slate-200 bg-white hover:border-orange-200'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-xl shadow-2xs ring-1 ring-slate-200/80">
                        {deck.emoji}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-extrabold text-slate-900">
                          {deck.title}
                        </p>
                        <p className="text-xs font-semibold text-slate-500">
                          {deck.items.length} thẻ từ vựng
                        </p>
                      </div>
                    </div>

                    {deck.id !== DEFAULT_SAVED_DECK_ID && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteDeck(deck.id);
                          if (selectedDeckId === deck.id) {
                            setSelectedDeckId(DEFAULT_SAVED_DECK_ID);
                          }
                        }}
                        aria-label={`Xoá bộ thẻ ${deck.title}`}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Selected Deck Editor & Cards */}
          {selectedDeck && (
            <div className="space-y-5 lg:col-span-8">
              <div className="ff-card rounded-3xl border border-slate-200 bg-white p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-2xl ring-1 ring-orange-200">
                      {selectedDeck.emoji}
                    </span>
                    <div>
                      <h2 className="font-display text-xl font-extrabold text-slate-900">
                        {selectedDeck.title}
                      </h2>
                      <p className="text-xs text-slate-500">{selectedDeck.description}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={selectedDeck.items.length === 0}
                      onClick={() => handleStudyDeck(selectedDeck.id)}
                      className="ff-btn-primary inline-flex h-10 items-center gap-1.5 rounded-xl px-4 text-xs font-extrabold text-white disabled:opacity-45"
                    >
                      <Layers className="h-4 w-4" />
                      <span>Ôn 4 chế độ</span>
                    </button>
                    <button
                      type="button"
                      disabled={selectedDeck.items.length === 0}
                      onClick={() => onPlayDeckInGames(selectedDeck.id)}
                      className="ff-btn-emerald inline-flex h-10 items-center gap-1.5 rounded-xl px-4 text-xs font-extrabold text-white disabled:opacity-45"
                    >
                      <Gamepad2 className="h-4 w-4" />
                      <span>Chơi Mini-game</span>
                    </button>
                  </div>
                </div>

                {/* Add New Card Form */}
                <form onSubmit={handleAddManualCard} className="mt-5 space-y-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
                  <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-600">
                    <Plus className="h-3.5 w-3.5 text-orange-500" />
                    Thêm thẻ mới vào "{selectedDeck.title}" (+5 XP)
                  </p>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <input
                      id="custom-card-en-input"
                      type="text"
                      required
                      value={cardEn}
                      onChange={(e) => setCardEn(e.target.value)}
                      placeholder="Từ / cụm tiếng Anh *"
                      className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold outline-none focus:border-orange-400"
                    />
                    <input
                      id="custom-card-vi-input"
                      type="text"
                      required
                      value={cardVi}
                      onChange={(e) => setCardVi(e.target.value)}
                      placeholder="Nghĩa tiếng Việt *"
                      className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold outline-none focus:border-orange-400"
                    />
                    <input
                      type="text"
                      value={cardIpa}
                      onChange={(e) => setCardIpa(e.target.value)}
                      placeholder="IPA (tuỳ chọn, VD: /ˈkɔːfi/)"
                      className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs outline-none focus:border-orange-400"
                    />
                    <input
                      type="text"
                      value={cardPhonetic}
                      onChange={(e) => setCardPhonetic(e.target.value)}
                      placeholder="Phiên âm bồi (tuỳ chọn, VD: co-phi)"
                      className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs outline-none focus:border-orange-400"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <input
                      type="text"
                      value={cardExEn}
                      onChange={(e) => setCardExEn(e.target.value)}
                      placeholder="Câu ví dụ tiếng Anh (tuỳ chọn)"
                      className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs outline-none focus:border-orange-400"
                    />
                    <input
                      type="text"
                      value={cardExVi}
                      onChange={(e) => setCardExVi(e.target.value)}
                      placeholder="Nghĩa câu ví dụ (tuỳ chọn)"
                      className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs outline-none focus:border-orange-400"
                    />
                  </div>
                  <div className="flex justify-end">
                    <button
                      id="custom-card-add-btn"
                      type="submit"
                      className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-orange-500 px-4 text-xs font-extrabold text-white hover:bg-orange-600"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Lưu thẻ vào bộ</span>
                    </button>
                  </div>
                </form>

                {/* Quick Pick from Curriculum */}
                <div className="mt-4">
                  <input
                    type="text"
                    value={quickPickQuery}
                    onChange={(e) => setQuickPickQuery(e.target.value)}
                    placeholder="Hoặc tìm nhanh từ có sẵn trong giáo trình để thêm vào bộ này..."
                    className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-medium outline-none focus:border-emerald-400"
                  />
                  {quickPickResults.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {quickPickResults.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            onAddCardToDeck(selectedDeck.id, item);
                            setQuickPickQuery('');
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>{item.english}</span>
                          <span className="font-normal opacity-75">({item.meaning})</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Saved Cards List */}
                <div className="mt-5">
                  <p className="mb-3 text-xs font-extrabold uppercase tracking-wider text-slate-400">
                    Danh sách thẻ trong bộ ({selectedDeck.items.length})
                  </p>
                  {selectedDeck.items.length === 0 ? (
                    <div className="rounded-2xl border-2 border-dashed border-slate-200 p-6 text-center">
                      <div className="flex justify-center">
                        <MochiMascot mood="happy" size="sm" />
                      </div>
                      <p className="mt-2 text-sm font-bold text-slate-700">
                        Bộ thẻ này chưa có từ nào!
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Thêm từ mới ở biểu mẫu phía trên, hoặc bấm nút <strong>Lưu thẻ</strong> trên
                        bất kỳ từ vựng nào trong Kho từ & Tuần học nhé.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {selectedDeck.items.map((card) => (
                        <div
                          key={card.id}
                          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/50 px-4 py-3"
                        >
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-base font-extrabold text-slate-900">
                                {card.english}
                              </span>
                              {showVietPhonetic && (
                                <span className="rounded-lg bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-900">
                                  {card.vietPhonetic}
                                </span>
                              )}
                              {showIPA && (
                                <span className="font-mono text-xs text-slate-500">{card.ipa}</span>
                              )}
                            </div>
                            <p className="text-xs font-semibold text-emerald-700">{card.meaning}</p>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => speakEnglish(card.english, { rate: speechRate })}
                              aria-label={`Nghe ${card.english}`}
                              className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-50 text-orange-600 hover:bg-orange-100"
                            >
                              <Volume2 className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onRemoveCardFromDeck(selectedDeck.id, card.id)}
                              aria-label={`Xoá ${card.english}`}
                              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-center">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                  <Sparkles className="h-3.5 w-3.5 text-orange-500" />
                  Bộ thẻ cá nhân tự động lưu trên máy và đồng bộ đám mây khi bạn đăng nhập.
                </span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
