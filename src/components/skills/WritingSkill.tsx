import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Delete,
  Keyboard,
  Lightbulb,
  Puzzle,
  RotateCcw,
  Trophy,
  Volume2,
  XCircle,
} from 'lucide-react';
import type { SpeechRate, Topic } from '../../types/learning';
import { speakEnglish, stopSpeaking } from '../../utils/speech';
import { buildScrambleData, isWritingMatch, type LetterTile } from '../../utils/textMatch';
import { SpeedToggle } from '../SpeedToggle';

interface WritingSkillProps {
  topic: Topic;
  showIPA: boolean;
  showVietPhonetic?: boolean;
  speechRate: SpeechRate;
  onSpeechRateChange: (rate: SpeechRate) => void;
  onComplete: () => void;
  onBackHome: () => void;
}

type WritingMode = 'type' | 'scramble';

export function WritingSkill({
  topic,
  showIPA,
  showVietPhonetic = false,
  speechRate,
  onSpeechRateChange,
  onComplete,
  onBackHome,
}: WritingSkillProps) {
  const [index, setIndex] = useState(0);
  const [mode, setMode] = useState<WritingMode>('type');
  const [typedValue, setTypedValue] = useState('');
  const [selectedTiles, setSelectedTiles] = useState<LetterTile[]>([]);
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [scrambleSeed, setScrambleSeed] = useState(0);

  const inputRef = useRef<HTMLInputElement | null>(null);

  const item = topic.items[index];
  const total = topic.items.length;

  const scramble = useMemo(
    () => buildScrambleData(item.english),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [item.id, scrambleSeed]
  );

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  useEffect(() => {
    if (mode === 'type' && status === 'idle' && !finished) {
      inputRef.current?.focus();
    }
  }, [index, mode, status, finished]);

  const handleSpeakHint = () => {
    speakEnglish(item.english, {
      rate: speechRate,
      onStart: () => setIsPlaying(true),
      onEnd: () => setIsPlaying(false),
      onError: () => setIsPlaying(false),
    });
  };

  const resetCurrentAttempt = () => {
    setTypedValue('');
    setSelectedTiles([]);
    setStatus('idle');
    if (mode === 'type') {
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  };

  const switchMode = (nextMode: WritingMode) => {
    setMode(nextMode);
    setTypedValue('');
    setSelectedTiles([]);
    setStatus('idle');
  };

  const handleCheck = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (status === 'correct') {
      handleNext();
      return;
    }

    let isRight = false;
    if (mode === 'type') {
      if (!typedValue.trim()) return;
      isRight = isWritingMatch(typedValue, item.english);
    } else {
      if (selectedTiles.length === 0) return;
      const assembled = selectedTiles.map((t) => t.char).join('').toLowerCase();
      isRight = assembled === scramble.targetLetters;
    }

    if (isRight) {
      setCorrectCount((c) => c + 1);
      setStatus('correct');
    } else {
      setStatus('wrong');
    }
  };

  const handleNext = () => {
    stopSpeaking();
    setIsPlaying(false);
    if (index + 1 < total) {
      setIndex((i) => i + 1);
      setTypedValue('');
      setSelectedTiles([]);
      setStatus('idle');
    } else {
      setFinished(true);
      onComplete();
    }
  };

  const handlePickTile = (tile: LetterTile) => {
    if (status === 'correct') return;
    if (status === 'wrong') setStatus('idle');
    if (selectedTiles.some((t) => t.id === tile.id)) return;
    setSelectedTiles((prev) => [...prev, tile]);
  };

  const handleRemoveTileAt = (slotIdx: number) => {
    if (status === 'correct') return;
    if (status === 'wrong') setStatus('idle');
    setSelectedTiles((prev) => prev.filter((_, i) => i !== slotIdx));
  };

  const handleBackspaceTile = () => {
    if (status === 'correct' || selectedTiles.length === 0) return;
    if (status === 'wrong') setStatus('idle');
    setSelectedTiles((prev) => prev.slice(0, -1));
  };

  if (finished) {
    return (
      <div className="animate-fade-up rounded-3xl border border-[#E8E2D8] bg-white p-6 text-center shadow-[var(--shadow-card)] sm:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
          <Trophy className="h-8 w-8" />
        </div>
        <h2 className="mt-4 text-2xl font-extrabold text-stone-900 sm:text-3xl">
          Xuất sắc! Hoàn thành phần Viết
        </h2>
        <p className="mt-2 text-base text-stone-600">
          Bạn đã viết đúng{' '}
          <span className="font-extrabold text-teal-700">
            {correctCount}/{total}
          </span>{' '}
          từ trong chủ đề <strong>{topic.titleVi}</strong>.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              setIndex(0);
              setTypedValue('');
              setSelectedTiles([]);
              setStatus('idle');
              setCorrectCount(0);
              setFinished(false);
              setScrambleSeed((s) => s + 1);
            }}
            className="inline-flex h-12 items-center gap-2 rounded-2xl border border-stone-200 bg-white px-5 text-sm font-bold text-stone-700 hover:bg-stone-50"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Viết lại từ đầu</span>
          </button>
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex h-12 items-center gap-2 rounded-2xl bg-teal-600 px-6 text-sm font-bold text-white hover:bg-teal-700"
          >
            <span>Về danh sách chủ đề</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  // Compute word slot offsets for scramble UI
  const wordSlots: Array<{ wordIndex: number; slots: number[] }> = [];
  let cursor = 0;
  scramble.words.forEach((word, wordIndex) => {
    const slots: number[] = [];
    for (let i = 0; i < word.length; i++) {
      slots.push(cursor++);
    }
    wordSlots.push({ wordIndex, slots });
  });

  const usedTileIds = new Set(selectedTiles.map((t) => t.id));

  return (
    <div className="animate-fade-up space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="rounded-full bg-stone-900 px-3 py-1 text-xs font-bold text-white">
            Từ {index + 1} / {total}
          </span>
          <span className="text-sm font-semibold text-emerald-700">Đúng: {correctCount}</span>
        </div>

        <SpeedToggle rate={speechRate} onChange={onSpeechRateChange} />
      </div>

      {/* Main Writing Card */}
      <div className="rounded-3xl border border-[#E8E2D8] bg-white p-6 shadow-[var(--shadow-card)] sm:p-8">
        {/* Prompt Info */}
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-400">
            Viết từ tiếng Anh tương ứng
          </p>
          <h2 className="mt-2 text-3xl font-extrabold text-stone-900 sm:text-4xl">
            {item.meaning}
          </h2>

          {/* Prominent Vietnamese Phonetic + Audio Hint */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            {showVietPhonetic && (
              <span className="rounded-2xl border border-amber-200 bg-amber-100/95 px-4 py-1.5 text-xl font-extrabold text-amber-900 sm:text-2xl">
                {item.vietPhonetic}
              </span>
            )}

            <button
              id="writing-audio-hint-btn"
              type="button"
              onClick={handleSpeakHint}
              className={`inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-bold transition ${
                isPlaying
                  ? 'bg-teal-600 text-white'
                  : 'bg-teal-50 text-teal-800 hover:bg-teal-100'
              }`}
            >
              <Volume2 className="h-4 w-4" />
              <span>{isPlaying ? 'Đang đọc...' : 'Nghe gợi ý'}</span>
            </button>
          </div>

          {showIPA && (
            <p className="mt-2.5 font-mono text-sm text-stone-500">{item.ipa}</p>
          )}
        </div>

        {/* Mode Switcher */}
        <div className="mt-6 flex justify-center">
          <div
            className="inline-flex rounded-2xl border border-stone-200 bg-stone-100 p-1"
            role="tablist"
            aria-label="Chọn cách nhập đáp án"
          >
            <button
              id="writing-mode-type"
              type="button"
              role="tab"
              aria-selected={mode === 'type'}
              onClick={() => switchMode('type')}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${
                mode === 'type'
                  ? 'bg-white text-stone-900 shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Keyboard className="h-4 w-4" />
              <span>Gõ từ</span>
            </button>
            <button
              id="writing-mode-scramble"
              type="button"
              role="tab"
              aria-selected={mode === 'scramble'}
              onClick={() => switchMode('scramble')}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${
                mode === 'scramble'
                  ? 'bg-white text-stone-900 shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Puzzle className="h-4 w-4" />
              <span>Ghép chữ cái</span>
            </button>
          </div>
        </div>

        {/* Input Mode 1: Typing */}
        {mode === 'type' ? (
          <form onSubmit={handleCheck} className="mx-auto mt-6 max-w-md space-y-4">
            <input
              id="writing-text-input"
              ref={inputRef}
              type="text"
              value={typedValue}
              disabled={status === 'correct'}
              onChange={(e) => {
                setTypedValue(e.target.value);
                if (status === 'wrong') setStatus('idle');
              }}
              placeholder="Gõ từ tiếng Anh vào đây..."
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              className={`w-full rounded-2xl border-2 px-5 py-4 text-center text-xl font-bold outline-none transition sm:text-2xl ${
                status === 'correct'
                  ? 'border-emerald-400 bg-emerald-50 text-emerald-900'
                  : status === 'wrong'
                    ? 'border-rose-400 bg-rose-50/70 text-rose-900'
                    : 'border-stone-200 bg-stone-50/60 text-stone-900 focus:border-teal-500 focus:bg-white'
              }`}
            />

            {status !== 'correct' && (
              <button
                id="writing-check-btn"
                type="submit"
                disabled={!typedValue.trim()}
                className="h-12 w-full rounded-2xl bg-teal-600 text-base font-bold text-white shadow-xs transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-45"
              >
                Kiểm tra đáp án
              </button>
            )}
          </form>
        ) : (
          /* Input Mode 2: Scramble Letter Tiles */
          <div className="mx-auto mt-6 max-w-xl space-y-5">
            {/* Target Slots grouped by words */}
            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-3 rounded-2xl border border-stone-200 bg-stone-50/80 p-4 sm:p-5">
              {wordSlots.map(({ wordIndex, slots }) => (
                <div key={wordIndex} className="flex flex-wrap items-center justify-center gap-1.5">
                  {slots.map((slotIdx) => {
                    const tile = selectedTiles[slotIdx];
                    return (
                      <button
                        key={slotIdx}
                        type="button"
                        disabled={!tile || status === 'correct'}
                        onClick={() => handleRemoveTileAt(slotIdx)}
                        className={`flex h-11 w-10 items-center justify-center rounded-xl border-2 text-lg font-extrabold uppercase transition sm:h-12 sm:w-11 sm:text-xl ${
                          tile
                            ? status === 'correct'
                              ? 'border-emerald-400 bg-emerald-100 text-emerald-900'
                              : status === 'wrong'
                                ? 'border-rose-400 bg-rose-100 text-rose-900'
                                : 'border-teal-400 bg-white text-teal-900 shadow-xs hover:bg-rose-50'
                            : 'border-dashed border-stone-300 bg-white/60 text-transparent'
                        }`}
                      >
                        {tile ? tile.char : '_'}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>

            {/* Scrambled Letter Pool */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              {scramble.tiles.map((tile) => {
                const isUsed = usedTileIds.has(tile.id);
                return (
                  <button
                    key={tile.id}
                    type="button"
                    disabled={isUsed || status === 'correct'}
                    onClick={() => handlePickTile(tile)}
                    className={`flex h-12 min-w-11 items-center justify-center rounded-xl border-2 px-3 text-lg font-extrabold uppercase transition active:scale-95 ${
                      isUsed
                        ? 'border-stone-200 bg-stone-100 text-stone-300'
                        : 'border-stone-200 bg-white text-stone-800 shadow-xs hover:border-teal-400 hover:bg-teal-50'
                    }`}
                  >
                    {tile.char}
                  </button>
                );
              })}
            </div>

            {/* Scramble Action Row */}
            {status !== 'correct' && (
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  disabled={selectedTiles.length === 0}
                  onClick={handleBackspaceTile}
                  className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-4 text-sm font-semibold text-stone-700 hover:bg-stone-50 disabled:opacity-40"
                >
                  <Delete className="h-4 w-4" />
                  <span>Xoá 1 chữ</span>
                </button>
                <button
                  type="button"
                  disabled={selectedTiles.length === 0}
                  onClick={resetCurrentAttempt}
                  className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-4 text-sm font-semibold text-stone-700 hover:bg-stone-50 disabled:opacity-40"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Xếp lại</span>
                </button>
                <button
                  id="writing-scramble-check-btn"
                  type="button"
                  disabled={selectedTiles.length < scramble.targetLetters.length}
                  onClick={() => handleCheck()}
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-teal-600 px-6 text-sm font-bold text-white hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <span>Kiểm tra</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* Instant Feedback Box */}
        {status === 'correct' && (
          <div
            id="writing-correct-feedback"
            className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 sm:p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" />
                <div>
                  <p className="text-lg font-extrabold text-emerald-900">Chính xác!</p>
                  <p className="mt-0.5 text-sm text-emerald-800">
                    <strong>{item.english}</strong>
                    {showVietPhonetic && ` (${item.vietPhonetic})`} — {item.meaning}
                  </p>
                  <p className="mt-1 text-xs text-stone-600 sm:text-sm">
                    Ví dụ: <em>{item.example.english}</em>
                    {showVietPhonetic && ` (${item.example.vietPhonetic})`}
                  </p>
                </div>
              </div>

              <button
                id="writing-next-btn"
                type="button"
                onClick={handleNext}
                className="inline-flex h-12 items-center gap-2 rounded-2xl bg-emerald-600 px-5 text-sm font-bold text-white hover:bg-emerald-700"
              >
                <span>{index + 1 < total ? 'Từ tiếp theo' : 'Hoàn thành'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {status === 'wrong' && (
          <div
            id="writing-wrong-feedback"
            className="mt-6 rounded-2xl border border-rose-200 bg-rose-50/90 p-4 sm:p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <XCircle className="mt-0.5 h-6 w-6 shrink-0 text-rose-500" />
                <div>
                  <p className="text-base font-extrabold text-rose-900">Chưa chính xác lắm!</p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-sm text-stone-800">
                    <Lightbulb className="h-4 w-4 text-amber-600" />
                    <span>Gợi ý đáp án đúng:</span>
                    <span className="rounded-lg bg-white px-2.5 py-0.5 text-base font-extrabold text-teal-800 ring-1 ring-stone-200">
                      {item.english}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={resetCurrentAttempt}
                  className="inline-flex h-11 items-center gap-1.5 rounded-xl bg-white px-4 text-sm font-bold text-stone-700 ring-1 ring-stone-200 hover:bg-stone-50"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Thử lại</span>
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex h-11 items-center gap-1.5 rounded-xl bg-stone-900 px-4 text-sm font-bold text-white hover:bg-stone-800"
                >
                  <span>Bỏ qua</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
