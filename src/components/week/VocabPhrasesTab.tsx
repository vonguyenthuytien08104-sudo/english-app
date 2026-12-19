import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Layers,
  List,
  RotateCw,
  Volume2,
} from 'lucide-react';
import type { SpeechRate, VocabItem } from '../../types/learning';
import { speakEnglish, stopSpeaking } from '../../utils/speech';

interface VocabPhrasesTabProps {
  items: VocabItem[];
  showIPA: boolean;
  showVietPhonetic: boolean;
  isCompleted: boolean;
  onComplete: () => void;
  onGoNextTab: () => void;
  onToggleQuickSave?: (card: VocabItem) => void;
  isWordSaved?: (idOrEnglish: string) => boolean;
}

export function VocabPhrasesTab({
  items,
  showIPA,
  showVietPhonetic,
  isCompleted,
  onComplete,
  onGoNextTab,
  onToggleQuickSave,
  isWordSaved,
}: VocabPhrasesTabProps) {
  const [subView, setSubView] = useState<'list' | 'flashcard'>('list');
  const [speakingKey, setSpeakingKey] = useState<string | null>(null);
  const [heardIds, setHeardIds] = useState<Set<string>>(() => new Set());

  // Flashcard state
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const handlePlay = (text: string, rate: SpeechRate, key: string, itemId?: string) => {
    speakEnglish(text, {
      rate,
      onStart: () => setSpeakingKey(key),
      onEnd: () => setSpeakingKey(null),
      onError: () => setSpeakingKey(null),
    });
    if (itemId) {
      setHeardIds((prev) => {
        if (prev.has(itemId)) return prev;
        const next = new Set(prev);
        next.add(itemId);
        if (next.size >= Math.min(5, items.length)) {
          onComplete();
        }
        return next;
      });
    }
  };

  const currentCard = items[cardIdx];

  return (
    <div className="animate-fade-up space-y-5">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-2xs">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="rounded-lg bg-orange-50 px-2.5 py-1 text-xs font-extrabold text-orange-700">
            {items.length} từ & cụm câu
          </span>
          <span className="text-xs font-medium text-slate-500">
            Đã nghe luyện: <strong className="text-slate-800">{heardIds.size}/{items.length}</strong>
          </span>
          {isCompleted && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Đã hoàn thành
            </span>
          )}
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 text-xs font-bold">
          <button
            id="vocab-view-list"
            type="button"
            onClick={() => setSubView('list')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition ${
              subView === 'list' ? 'bg-white text-orange-600 shadow-xs' : 'text-slate-600'
            }`}
          >
            <List className="h-3.5 w-3.5" />
            <span>Danh sách ({items.length})</span>
          </button>
          <button
            id="vocab-view-flashcard"
            type="button"
            onClick={() => setSubView('flashcard')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition ${
              subView === 'flashcard' ? 'bg-white text-orange-600 shadow-xs' : 'text-slate-600'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Thẻ lật 3D</span>
          </button>
        </div>
      </div>

      {subView === 'list' ? (
        /* FULL LIST VIEW WITH 0.75x & 1.0x SPEAKERS ON EVERY ITEM */
        <div className="space-y-3">
          {items.map((item, idx) => {
            const slowKey = `${item.id}-slow`;
            const normKey = `${item.id}-norm`;
            const exKey = `${item.id}-ex`;
            const isHeard = heardIds.has(item.id);
            const saved = isWordSaved?.(item.id) ?? false;

            return (
              <article
                key={item.id}
                className={`rounded-2xl border bg-white p-4 shadow-[var(--shadow-card)] transition sm:p-5 ${
                  isHeard ? 'border-emerald-200/90' : 'border-slate-200/90'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-extrabold text-slate-600">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <h3 className="text-lg font-extrabold text-slate-900 sm:text-xl">
                        {item.english}
                      </h3>
                      {showVietPhonetic && (
                        <span className="rounded-xl border border-amber-200/90 bg-amber-100 px-3 py-0.5 text-sm font-extrabold text-amber-900 sm:text-base">
                          {item.vietPhonetic}
                        </span>
                      )}
                      {showIPA && (
                        <span className="font-mono text-xs text-slate-500 sm:text-sm">
                          {item.ipa}
                        </span>
                      )}
                    </div>

                    <p className="mt-2 pl-9 text-sm font-bold text-orange-600 sm:text-base">
                      {item.meaning}
                    </p>
                  </div>

                  {/* Direct Slow 0.75x, Normal 1.0x & Quick Save Buttons */}
                  <div className="flex shrink-0 items-center gap-1.5">
                    {onToggleQuickSave && (
                      <button
                        type="button"
                        onClick={() => onToggleQuickSave(item)}
                        aria-label={saved ? `Bỏ lưu ${item.english}` : `Lưu ${item.english} vào bộ thẻ cá nhân`}
                        title={saved ? 'Đã lưu vào Bộ thẻ cá nhân' : 'Lưu vào Bộ thẻ cá nhân'}
                        className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border transition ${
                          saved
                            ? 'border-amber-300 bg-amber-100 text-amber-700'
                            : 'border-slate-200 bg-slate-50 text-slate-500 hover:border-amber-300 hover:text-amber-700'
                        }`}
                      >
                        <Bookmark className={`h-4 w-4 ${saved ? 'fill-amber-500' : ''}`} />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handlePlay(item.english, 0.75, slowKey, item.id)}
                      className={`inline-flex h-9 items-center gap-1 rounded-xl px-3 text-xs font-bold transition ${
                        speakingKey === slowKey
                          ? 'bg-orange-500 text-white'
                          : 'border border-orange-200 bg-orange-50 text-orange-700 hover:bg-orange-100'
                      }`}
                      title="Nghe chậm 0.75x (dễ nghe rõ từng âm)"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      <span>0.75x</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePlay(item.english, 1.0, normKey, item.id)}
                      className={`inline-flex h-9 items-center gap-1 rounded-xl px-3 text-xs font-bold transition ${
                        speakingKey === normKey
                          ? 'bg-emerald-600 text-white'
                          : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                      }`}
                      title="Nghe tốc độ bình thường 1.0x"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      <span>1.0x</span>
                    </button>
                  </div>
                </div>

                {/* Example Sentence */}
                <div className="mt-3 ml-0 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/80 px-3.5 py-2.5 sm:ml-9">
                  <div className="text-xs sm:text-sm">
                    <span className="font-bold text-slate-800">{item.example.english}</span>
                    {showVietPhonetic && (
                      <>
                        <span className="mx-1.5 text-slate-300">·</span>
                        <span className="font-semibold text-amber-800">
                          {item.example.vietPhonetic}
                        </span>
                      </>
                    )}
                    <span className="block text-slate-500">→ {item.example.meaning}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handlePlay(item.example.english, 0.75, exKey, item.id)}
                    className={`inline-flex h-8 shrink-0 items-center gap-1 rounded-lg px-2.5 text-xs font-bold transition ${
                      speakingKey === exKey
                        ? 'bg-blue-600 text-white'
                        : 'bg-white text-blue-700 ring-1 ring-slate-200 hover:bg-blue-50'
                    }`}
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>Nghe câu</span>
                  </button>
                </div>
              </article>
            );
          })}

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={() => {
                onComplete();
                onGoNextTab();
              }}
              className="inline-flex h-12 items-center gap-2 rounded-2xl bg-blue-600 px-6 text-sm font-bold text-white shadow-sm hover:bg-blue-700"
            >
              <span>Sang Tab 2: Luyện Nghe</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : (
        /* 3D FLASHCARD VIEW */
        <div className="space-y-4">
          <div className="flashcard-scene">
            <div
              role="button"
              tabIndex={0}
              onClick={() => setFlipped((f) => !f)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.code === 'Space') {
                  e.preventDefault();
                  setFlipped((f) => !f);
                }
              }}
              className={`flashcard-inner min-h-[340px] ${flipped ? 'is-flipped' : ''}`}
            >
              <div className="flashcard-face absolute inset-0 flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-[var(--shadow-card)] sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
                    Thẻ {cardIdx + 1} / {items.length}
                  </span>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePlay(currentCard.english, 0.75, 'fc-slow', currentCard.id);
                      }}
                      className="inline-flex h-9 items-center gap-1 rounded-xl bg-blue-50 px-3 text-xs font-bold text-blue-700 hover:bg-blue-100"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      Chậm 0.75x
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePlay(currentCard.english, 1.0, 'fc-norm', currentCard.id);
                      }}
                      className="inline-flex h-9 items-center gap-1 rounded-xl bg-slate-100 px-3 text-xs font-bold text-slate-700 hover:bg-slate-200"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      Thường 1.0x
                    </button>
                  </div>
                </div>

                <div className="my-auto py-4 text-center">
                  <h3 className="text-3xl font-extrabold text-slate-900 sm:text-5xl">
                    {currentCard.english}
                  </h3>
                  {showVietPhonetic && (
                    <div className="mt-4">
                      <span className="inline-block rounded-2xl border border-amber-200 bg-amber-100 px-5 py-2 text-2xl font-extrabold text-amber-900 sm:text-3xl">
                        {currentCard.vietPhonetic}
                      </span>
                    </div>
                  )}
                  {showIPA && (
                    <p className="mt-3 font-mono text-base text-slate-500">{currentCard.ipa}</p>
                  )}
                </div>

                <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-400">
                  <RotateCw className="h-3.5 w-3.5" />
                  <span>Chạm vào thẻ để lật xem nghĩa & câu ví dụ</span>
                </div>
              </div>

              <div className="flashcard-face flashcard-back absolute inset-0 flex flex-col justify-between rounded-3xl border border-blue-200 bg-[#F4F8FF] p-6 shadow-[var(--shadow-card)] sm:p-8">
                <span className="w-fit rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-700">
                  Nghĩa & Câu ví dụ
                </span>
                <div className="my-auto space-y-4 text-center">
                  <p className="text-3xl font-extrabold text-blue-800">{currentCard.meaning}</p>
                  <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-4 text-left">
                    <p className="text-lg font-bold text-slate-900">{currentCard.example.english}</p>
                    {showVietPhonetic && (
                      <p className="mt-1 inline-block rounded-lg bg-amber-100 px-2.5 py-0.5 text-sm font-bold text-amber-900">
                        {currentCard.example.vietPhonetic}
                      </p>
                    )}
                    <p className="mt-1 text-sm text-slate-600">→ {currentCard.example.meaning}</p>
                  </div>
                </div>
                <p className="text-center text-xs font-semibold text-blue-700/70">
                  Chạm để lật lại mặt trước
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              disabled={cardIdx === 0}
              onClick={() => {
                setFlipped(false);
                setCardIdx((i) => i - 1);
              }}
              className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              Thẻ trước
            </button>

            <button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              className="h-11 rounded-xl bg-slate-900 px-5 text-sm font-bold text-white"
            >
              Lật thẻ
            </button>

            {cardIdx + 1 < items.length ? (
              <button
                type="button"
                onClick={() => {
                  setFlipped(false);
                  setCardIdx((i) => i + 1);
                }}
                className="inline-flex h-11 items-center gap-1.5 rounded-xl bg-blue-600 px-4 text-sm font-bold text-white hover:bg-blue-700"
              >
                Thẻ tiếp
                <ChevronRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onComplete();
                  onGoNextTab();
                }}
                className="inline-flex h-11 items-center gap-1.5 rounded-xl bg-emerald-600 px-5 text-sm font-bold text-white hover:bg-emerald-700"
              >
                Sang Luyện Nghe
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
