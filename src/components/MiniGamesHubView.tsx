import { useMemo, useState } from 'react';
import { Cloud, Flower2, Gamepad2, Play, Sparkles, Waves } from 'lucide-react';
import { SIX_MONTH_WEEKS } from '../data/curriculum';
import type { CustomDeck, SpeechRate, VocabItem, WeekUnit } from '../types/learning';
import { BubblePopGame } from './games/BubblePopGame';
import { CloudPathGame } from './games/CloudPathGame';
import { WordGardenGame } from './games/WordGardenGame';
import { MochiMascot } from './MochiMascot';
import { SpeedToggle } from './SpeedToggle';

type ActiveGame = null | 'bubble-pop' | 'cloud-path' | 'word-garden';

interface MiniGamesHubViewProps {
  unlockedWeeks: WeekUnit[];
  customDecks: CustomDeck[];
  initialDeckId?: string | null;
  showIPA: boolean;
  showVietPhonetic: boolean;
  speechRate: SpeechRate;
  onSpeechRateChange: (rate: SpeechRate) => void;
  onEarnXp: (amount: number) => void;
  onWordMastered: (wordId: string) => void;
}

export function MiniGamesHubView({
  unlockedWeeks,
  customDecks,
  initialDeckId = null,
  showIPA,
  showVietPhonetic,
  speechRate,
  onSpeechRateChange,
  onEarnXp,
  onWordMastered,
}: MiniGamesHubViewProps) {
  const [activeGame, setActiveGame] = useState<ActiveGame>(null);
  const [sourceKey, setSourceKey] = useState<string>(
    initialDeckId ? `deck:${initialDeckId}` : 'unlocked'
  );

  const stage1Items = useMemo(
    () => SIX_MONTH_WEEKS.slice(0, 8).flatMap((w) => w.items),
    []
  );

  const unlockedItems = useMemo(() => {
    const raw = unlockedWeeks.flatMap((w) => w.items);
    return raw.length >= 6 ? raw : stage1Items;
  }, [stage1Items, unlockedWeeks]);

  const activePool: VocabItem[] = useMemo(() => {
    if (sourceKey === 'stage1') return stage1Items;
    if (sourceKey === 'all') return SIX_MONTH_WEEKS.flatMap((w) => w.items);
    if (sourceKey.startsWith('deck:')) {
      const id = sourceKey.slice(5);
      const deck = customDecks.find((d) => d.id === id);
      if (deck && deck.items.length >= 4) return deck.items;
      if (deck && deck.items.length > 0) {
        // Supplement small custom decks so 4-choice games still work smoothly
        const extras = unlockedItems.filter(
          (u) => !deck.items.some((c) => c.english.toLowerCase() === u.english.toLowerCase())
        );
        return [...deck.items, ...extras.slice(0, Math.max(0, 8 - deck.items.length))];
      }
    }
    return unlockedItems;
  }, [customDecks, sourceKey, stage1Items, unlockedItems]);

  if (activeGame === 'bubble-pop') {
    return (
      <div className="mx-auto max-w-4xl px-4 py-6 sm:px-8 sm:py-7">
        <BubblePopGame
          items={activePool}
          showIPA={showIPA}
          showVietPhonetic={showVietPhonetic}
          speechRate={speechRate}
          onEarnXp={onEarnXp}
          onWordMastered={onWordMastered}
          onBack={() => setActiveGame(null)}
        />
      </div>
    );
  }

  if (activeGame === 'cloud-path') {
    return (
      <div className="mx-auto max-w-4xl px-4 py-6 sm:px-8 sm:py-7">
        <CloudPathGame
          items={activePool}
          showIPA={showIPA}
          showVietPhonetic={showVietPhonetic}
          speechRate={speechRate}
          onEarnXp={onEarnXp}
          onWordMastered={onWordMastered}
          onBack={() => setActiveGame(null)}
        />
      </div>
    );
  }

  if (activeGame === 'word-garden') {
    return (
      <div className="mx-auto max-w-4xl px-4 py-6 sm:px-8 sm:py-7">
        <WordGardenGame
          items={activePool}
          showIPA={showIPA}
          showVietPhonetic={showVietPhonetic}
          speechRate={speechRate}
          onEarnXp={onEarnXp}
          onWordMastered={onWordMastered}
          onBack={() => setActiveGame(null)}
        />
      </div>
    );
  }

  const games = [
    {
      id: 'bubble-pop' as const,
      title: 'Bắn bong bóng',
      tag: 'Phản xạ nghe & chọn từ',
      xp: '+10 ~ 15 XP / từ',
      desc: 'Các bong bóng từ vựng nổi lên giữa bầu trời — chạm đúng bong bóng khớp nghĩa tiếng Việt để tạo chuỗi Combo!',
      icon: Waves,
      gradient: 'from-sky-500 to-cyan-500',
      surface: 'border-sky-200/90 hover:border-sky-400',
      badge: 'bg-sky-100 text-sky-800',
    },
    {
      id: 'cloud-path' as const,
      title: 'Con đường mây',
      tag: 'Vượt ải 8 bậc mây',
      xp: '+12 XP / bước +30 XP đích',
      desc: 'Dẫn linh vật Mochi nhảy qua 8 bậc mây trên bầu trời bằng cách chọn đúng nghĩa Anh ↔ Việt và phát âm chuẩn Mỹ.',
      icon: Cloud,
      gradient: 'from-amber-500 to-orange-500',
      surface: 'border-amber-200/90 hover:border-amber-400',
      badge: 'bg-amber-100 text-amber-800',
    },
    {
      id: 'word-garden' as const,
      title: 'Vườn từ nở hoa',
      tag: 'Gõ từ & nhớ mặt chữ',
      xp: '+15 XP / hoa +35 XP vườn',
      desc: 'Tưới nước cho 8 chậu hạt mầm bằng cách gõ đúng chính tả tiếng Anh để khu vườn bung nở 8 loài hoa rực rỡ!',
      icon: Flower2,
      gradient: 'from-emerald-500 to-teal-500',
      surface: 'border-emerald-200/90 hover:border-emerald-400',
      badge: 'bg-emerald-100 text-emerald-800',
    },
  ];

  return (
    <div className="animate-fade-up mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-8 sm:py-7">
      {/* Header Hero with Mochi */}
      <div className="ff-card flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-orange-200/80 bg-gradient-to-r from-orange-50/90 via-white to-amber-50/70 p-5 sm:p-6 dark:from-slate-900 dark:via-slate-800/90 dark:to-slate-900">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-orange-100 px-3 py-1 text-xs font-extrabold text-orange-700">
            <Gamepad2 className="h-3.5 w-3.5" />
            <span>Khu trò chơi Mochi · Chơi vui nhớ lâu</span>
          </div>
          <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            3 Mini-game Ôn từ cùng Mochi
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Vừa giải trí vừa khắc sâu mặt chữ, phát âm và nghĩa tiếng Việt — mỗi lượt chơi đều cộng
            XP trực tiếp nuôi lớn <strong>Cây tiến độ XP</strong>!
          </p>
        </div>

        <div className="flex items-center gap-3">
          <MochiMascot mood="excited" size="md" interactive />
          <SpeedToggle rate={speechRate} onChange={onSpeechRateChange} />
        </div>
      </div>

      {/* Vocabulary Source Selector */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
            Chọn nguồn từ vựng cho Mini-game ({activePool.length} từ sẵn sàng)
          </p>
          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
            <Sparkles className="h-3.5 w-3.5" />
            Tự động cộng XP vào Cây tiến độ
          </span>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSourceKey('unlocked')}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              sourceKey === 'unlocked'
                ? 'bg-orange-500 text-white shadow-xs'
                : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-orange-300'
            }`}
          >
            Tuần đang học ({unlockedItems.length} từ)
          </button>
          <button
            type="button"
            onClick={() => setSourceKey('stage1')}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              sourceKey === 'stage1'
                ? 'bg-orange-500 text-white shadow-xs'
                : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-orange-300'
            }`}
          >
            Giai đoạn 1 · A0–A1 ({stage1Items.length} từ)
          </button>
          <button
            type="button"
            onClick={() => setSourceKey('all')}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              sourceKey === 'all'
                ? 'bg-orange-500 text-white shadow-xs'
                : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-orange-300'
            }`}
          >
            Toàn bộ kho từ
          </button>

          {customDecks
            .filter((d) => d.items.length > 0)
            .map((deck) => {
              const key = `deck:${deck.id}`;
              return (
                <button
                  key={deck.id}
                  type="button"
                  onClick={() => setSourceKey(key)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                    sourceKey === key
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'border border-emerald-200 bg-emerald-50/60 text-emerald-800 hover:border-emerald-400'
                  }`}
                >
                  {deck.emoji} {deck.title} ({deck.items.length})
                </button>
              );
            })}
        </div>
      </div>

      {/* 3 Game Cards */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {games.map((game) => {
          const Icon = game.icon;
          return (
            <div
              key={game.id}
              className={`ff-card flex flex-col justify-between rounded-3xl border-2 bg-white p-6 transition-all hover:-translate-y-1 ${game.surface}`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-md ${game.gradient}`}
                  >
                    <Icon className="h-7 w-7" />
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-[11px] font-extrabold ${game.badge}`}>
                    {game.xp}
                  </span>
                </div>

                <h2 className="mt-4 font-display text-xl font-extrabold text-slate-900">
                  {game.title}
                </h2>
                <p className="mt-0.5 text-xs font-bold text-slate-500">{game.tag}</p>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">{game.desc}</p>
              </div>

              <button
                id={`play-game-${game.id}`}
                type="button"
                onClick={() => setActiveGame(game.id)}
                className="ff-btn-primary mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-2xl text-sm font-extrabold text-white"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>Chơi ngay</span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
