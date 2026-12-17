import { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  List,
  RotateCw,
  Volume2,
} from 'lucide-react';
import type { SpeechRate, Topic } from '../../types/learning';
import { speakEnglish, stopSpeaking } from '../../utils/speech';
import { SpeedToggle } from '../SpeedToggle';

interface ReadingSkillProps {
  topic: Topic;
  showIPA: boolean;
  showVietPhonetic: boolean;
  speechRate: SpeechRate;
  isCompleted: boolean;
  onSpeechRateChange: (rate: SpeechRate) => void;
  onComplete: () => void;
  onGoNextSkill: () => void;
}

export function ReadingSkill({
  topic,
  showIPA,
  showVietPhonetic,
  speechRate,
  isCompleted,
  onSpeechRateChange,
  onComplete,
  onGoNextSkill,
}: ReadingSkillProps) {
  const [index, setIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [viewedIds, setViewedIds] = useState<Set<string>>(() => new Set([topic.items[0].id]));
  const [speakingTarget, setSpeakingTarget] = useState<'word' | 'example' | null>(null);
  const [showAllList, setShowAllList] = useState(false);

  const item = topic.items[index];
  const total = topic.items.length;

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const goToIndex = useCallback(
    (nextIndex: number) => {
      if (nextIndex < 0 || nextIndex >= total) return;
      stopSpeaking();
      setSpeakingTarget(null);
      setIsFlipped(false);
      setIndex(nextIndex);
      setViewedIds((prev) => {
        const next = new Set(prev);
        next.add(topic.items[nextIndex].id);
        if (next.size === total) {
          onComplete();
        }
        return next;
      });
    },
    [onComplete, topic.items, total]
  );

  const handleFlip = useCallback(() => {
    setIsFlipped((prev) => !prev);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === 'Space') {
        e.preventDefault();
        handleFlip();
      } else if (e.code === 'ArrowRight') {
        goToIndex(index + 1);
      } else if (e.code === 'ArrowLeft') {
        goToIndex(index - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goToIndex, handleFlip, index]);

  const handleSpeak = (text: string, target: 'word' | 'example', e?: React.MouseEvent) => {
    e?.stopPropagation();
    speakEnglish(text, {
      rate: speechRate,
      onStart: () => setSpeakingTarget(target),
      onEnd: () => setSpeakingTarget(null),
      onError: () => setSpeakingTarget(null),
    });
  };

  return (
    <div className="animate-fade-up space-y-6">
      {/* Top Bar: Progress & Speed */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="rounded-full bg-stone-900 px-3 py-1 text-xs font-bold text-white">
            Thẻ {index + 1} / {total}
          </span>
          <span className="text-sm font-medium text-stone-500">
            Đã xem {viewedIds.size}/{total} từ
          </span>
        </div>

        <SpeedToggle rate={speechRate} onChange={onSpeechRateChange} />
      </div>

      {/* 3D Flip Flashcard */}
      <div className="flashcard-scene">
        <div
          id="reading-flashcard"
          role="button"
          tabIndex={0}
          aria-label={isFlipped ? 'Lật lại mặt trước thẻ từ vựng' : 'Lật thẻ để xem nghĩa và câu ví dụ'}
          onClick={handleFlip}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleFlip();
          }}
          className={`flashcard-inner min-h-[340px] sm:min-h-[360px] ${
            isFlipped ? 'is-flipped' : ''
          }`}
        >
          {/* FRONT FACE */}
          <div className="flashcard-face absolute inset-0 flex flex-col justify-between rounded-3xl border border-[#E8E2D8] bg-white p-6 shadow-[var(--shadow-card)] sm:p-8">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-stone-600">
                Mặt trước · Tiếng Anh
              </span>
              <button
                id="flashcard-speak-word-btn"
                type="button"
                onClick={(e) => handleSpeak(item.english, 'word', e)}
                className={`inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold transition ${
                  speakingTarget === 'word'
                    ? 'bg-teal-600 text-white shadow-sm'
                    : 'bg-teal-50 text-teal-800 hover:bg-teal-100'
                }`}
              >
                <Volume2 className="h-4 w-4" />
                <span>{speakingTarget === 'word' ? 'Đang đọc...' : 'Nghe phát âm'}</span>
              </button>
            </div>

            <div className="my-auto flex flex-col items-center py-6 text-center">
              <h2 className="text-4xl font-extrabold tracking-tight text-stone-900 sm:text-5xl">
                {item.english}
              </h2>

              {/* Prominent Vietnamese Phonetic */}
              {showVietPhonetic && (
                <div className="mt-5 inline-flex flex-col items-center">
                  <span className="mb-1 text-xs font-semibold uppercase tracking-wider text-amber-700/90">
                    Cách đọc tiếng Việt
                  </span>
                  <span className="rounded-2xl border border-amber-200/90 bg-amber-100/90 px-5 py-2 text-2xl font-extrabold text-amber-900 sm:text-3xl">
                    {item.vietPhonetic}
                  </span>
                </div>
              )}

              {/* Optional IPA */}
              {showIPA && (
                <p className="mt-3.5 font-mono text-base font-medium text-stone-500 sm:text-lg">
                  {item.ipa}
                </p>
              )}
            </div>

            <div className="flex items-center justify-center gap-2 text-sm font-medium text-stone-400">
              <RotateCw className="h-4 w-4" />
              <span>Chạm vào thẻ để xem nghĩa & câu ví dụ</span>
            </div>
          </div>

          {/* BACK FACE */}
          <div className="flashcard-face flashcard-back absolute inset-0 flex flex-col justify-between rounded-3xl border border-teal-200/80 bg-[#F7FCFB] p-6 shadow-[var(--shadow-card)] sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-full bg-teal-100 px-3 py-1 text-xs font-semibold text-teal-800">
                Mặt sau · Nghĩa & Ví dụ
              </span>
              <div className="flex items-center gap-2 text-sm font-semibold text-stone-600">
                <span>{item.english}</span>
                {showVietPhonetic && (
                  <span className="rounded-lg bg-amber-100 px-2 py-0.5 text-amber-900">
                    {item.vietPhonetic}
                  </span>
                )}
              </div>
            </div>

            <div className="my-auto space-y-5 py-4 text-center">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                  Nghĩa tiếng Việt
                </p>
                <p className="mt-1 text-3xl font-extrabold text-teal-800 sm:text-4xl">
                  {item.meaning}
                </p>
              </div>

              {/* Example Sentence Box */}
              <div className="mx-auto max-w-xl rounded-2xl border border-stone-200/80 bg-white p-4 text-left shadow-xs sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <span className="text-xs font-bold uppercase tracking-wider text-stone-400">
                      Câu ví dụ
                    </span>
                    <p className="text-lg font-bold text-stone-900 sm:text-xl">
                      {item.example.english}
                    </p>
                    {showVietPhonetic && (
                      <p className="inline-block rounded-lg bg-amber-50 px-2.5 py-1 text-sm font-semibold text-amber-900 ring-1 ring-amber-200/70 sm:text-base">
                        {item.example.vietPhonetic}
                      </p>
                    )}
                    <p className="text-sm font-medium text-stone-600 sm:text-base">
                      → {item.example.meaning}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => handleSpeak(item.example.english, 'example', e)}
                    aria-label="Nghe câu ví dụ"
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition ${
                      speakingTarget === 'example'
                        ? 'bg-teal-600 text-white'
                        : 'bg-teal-50 text-teal-700 hover:bg-teal-100'
                    }`}
                  >
                    <Volume2 className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-center gap-2 text-sm font-medium text-teal-700/70">
              <RotateCw className="h-4 w-4" />
              <span>Chạm để quay lại mặt trước</span>
            </div>
          </div>
        </div>
      </div>

      {/* Card Navigation Controls */}
      <div className="flex items-center justify-between gap-3">
        <button
          id="flashcard-prev-btn"
          type="button"
          disabled={index === 0}
          onClick={() => goToIndex(index - 1)}
          className="inline-flex h-12 items-center gap-2 rounded-2xl border border-stone-200 bg-white px-4 text-sm font-bold text-stone-700 shadow-xs transition hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-40 sm:px-5"
        >
          <ChevronLeft className="h-5 w-5" />
          <span>Từ trước</span>
        </button>

        <button
          id="flashcard-flip-btn"
          type="button"
          onClick={handleFlip}
          className="inline-flex h-12 items-center gap-2 rounded-2xl bg-stone-900 px-5 text-sm font-bold text-white transition hover:bg-stone-800"
        >
          <RotateCw className="h-4 w-4" />
          <span>Lật thẻ</span>
        </button>

        {index < total - 1 ? (
          <button
            id="flashcard-next-btn"
            type="button"
            onClick={() => goToIndex(index + 1)}
            className="inline-flex h-12 items-center gap-2 rounded-2xl bg-teal-600 px-4 text-sm font-bold text-white shadow-xs transition hover:bg-teal-700 sm:px-5"
          >
            <span>Từ tiếp</span>
            <ChevronRight className="h-5 w-5" />
          </button>
        ) : (
          <button
            id="flashcard-finish-btn"
            type="button"
            onClick={() => {
              onComplete();
              onGoNextSkill();
            }}
            className="inline-flex h-12 items-center gap-2 rounded-2xl bg-emerald-600 px-4 text-sm font-bold text-white shadow-xs transition hover:bg-emerald-700 sm:px-5"
          >
            <span>Sang phần Nghe</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Dot Progress Strip */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {topic.items.map((vocab, i) => {
          const isCurrent = i === index;
          const isViewed = viewedIds.has(vocab.id);
          return (
            <button
              key={vocab.id}
              type="button"
              onClick={() => goToIndex(i)}
              aria-label={`Chọn thẻ ${i + 1}: ${vocab.english}`}
              className={`h-2.5 rounded-full transition-all ${
                isCurrent
                  ? 'w-8 bg-teal-600'
                  : isViewed
                    ? 'w-2.5 bg-emerald-400 hover:bg-emerald-500'
                    : 'w-2.5 bg-stone-300 hover:bg-stone-400'
              }`}
            />
          );
        })}
      </div>

      {/* Completion Banner */}
      {isCompleted && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-600" />
            <div>
              <p className="font-bold text-emerald-900">Đã hoàn thành phần Đọc!</p>
              <p className="text-sm text-emerald-700">
                Bạn đã xem qua các từ vựng của chủ đề {topic.titleVi}. Chuyển sang luyện Nghe nhé!
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onGoNextSkill}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
          >
            <span>Luyện Nghe ngay</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Quick Reference List Toggle */}
      <div className="pt-2">
        <button
          id="toggle-vocab-list-btn"
          type="button"
          onClick={() => setShowAllList((prev) => !prev)}
          className="inline-flex items-center gap-2 text-sm font-semibold text-stone-600 hover:text-teal-700"
        >
          <List className="h-4 w-4" />
          <span>
            {showAllList
              ? 'Ẩn danh sách từ vựng'
              : `Xem nhanh tất cả ${total} từ trong chủ đề`}
          </span>
        </button>

        {showAllList && (
          <div className="mt-3 divide-y divide-stone-100 overflow-hidden rounded-2xl border border-[#E8E2D8] bg-white shadow-xs">
            {topic.items.map((vocab, i) => (
              <div
                key={vocab.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 hover:bg-stone-50/70"
              >
                <button
                  type="button"
                  onClick={() => goToIndex(i)}
                  className="flex flex-1 flex-wrap items-center gap-x-3 gap-y-1 text-left"
                >
                  <span className="w-6 text-xs font-bold text-stone-400">{i + 1}.</span>
                  <span className="text-base font-bold text-stone-900">{vocab.english}</span>
                  {showVietPhonetic && (
                    <span className="rounded-lg bg-amber-100 px-2 py-0.5 text-sm font-bold text-amber-900">
                      {vocab.vietPhonetic}
                    </span>
                  )}
                  {showIPA && (
                    <span className="font-mono text-xs text-stone-500">{vocab.ipa}</span>
                  )}
                  <span className="text-sm text-stone-600">— {vocab.meaning}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSpeak(vocab.english, 'word')}
                  aria-label={`Nghe từ ${vocab.english}`}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-teal-50 text-teal-700 hover:bg-teal-100"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
