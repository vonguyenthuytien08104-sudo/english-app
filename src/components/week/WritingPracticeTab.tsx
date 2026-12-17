import { useEffect, useState } from 'react';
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
import type { SpeechRate, VocabItem } from '../../types/learning';
import { speakEnglish, stopSpeaking } from '../../utils/speech';
import { buildSentenceWordTiles, isWritingMatch, type WordTile } from '../../utils/textMatch';
import { SpeedToggle } from '../SpeedToggle';

interface WritingPracticeTabProps {
  items: VocabItem[];
  showVietPhonetic: boolean;
  speechRate: SpeechRate;
  onSpeechRateChange: (rate: SpeechRate) => void;
  onComplete: () => void;
  onGoNextTab: () => void;
}

type WriteMode = 'builder' | 'typing';

export function WritingPracticeTab({
  items,
  showVietPhonetic,
  speechRate,
  onSpeechRateChange,
  onComplete,
  onGoNextTab,
}: WritingPracticeTabProps) {
  const practiceItems = items.slice(0, Math.min(10, items.length));

  const [mode, setMode] = useState<WriteMode>('builder');
  const [idx, setIdx] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);

  // Sentence Builder state
  const [wordBank, setWordBank] = useState(() =>
    buildSentenceWordTiles(practiceItems[0].example.english)
  );
  const [placedTiles, setPlacedTiles] = useState<WordTile[]>([]);

  // Typing state
  const [typedSentence, setTypedSentence] = useState('');
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');

  const item = practiceItems[idx];

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const loadItem = (nextIdx: number) => {
    stopSpeaking();
    setIdx(nextIdx);
    setWordBank(buildSentenceWordTiles(practiceItems[nextIdx].example.english));
    setPlacedTiles([]);
    setTypedSentence('');
    setStatus('idle');
  };

  const handleCheck = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (status === 'correct') return;

    let ok = false;
    if (mode === 'builder') {
      const assembled = placedTiles.map((t) => t.word).join(' ');
      ok = isWritingMatch(assembled, item.example.english);
    } else {
      if (!typedSentence.trim()) return;
      ok = isWritingMatch(typedSentence, item.example.english);
    }

    if (ok) {
      setCorrectCount((c) => c + 1);
      setStatus('correct');
    } else {
      setStatus('wrong');
    }
  };

  const handleNext = () => {
    if (idx + 1 < practiceItems.length) {
      loadItem(idx + 1);
    } else {
      setFinished(true);
      onComplete();
    }
  };

  if (finished) {
    return (
      <div className="animate-fade-up rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-[var(--shadow-card)]">
        <Trophy className="mx-auto h-12 w-12 text-emerald-600" />
        <h3 className="mt-3 text-2xl font-extrabold text-slate-900">
          Hoàn thành phần Luyện Viết!
        </h3>
        <p className="mt-1.5 text-sm text-slate-600">
          Bạn hoàn thành đúng{' '}
          <strong className="text-blue-700">
            {correctCount}/{practiceItems.length}
          </strong>{' '}
          câu tiếng Anh. Sẵn sàng cho bài Kiểm tra cuối tuần 10 câu rồi!
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              setCorrectCount(0);
              setFinished(false);
              loadItem(0);
            }}
            className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700"
          >
            <RotateCcw className="h-4 w-4" />
            Luyện viết lại
          </button>
          <button
            type="button"
            onClick={onGoNextTab}
            className="inline-flex h-11 items-center gap-1.5 rounded-xl bg-indigo-600 px-6 text-sm font-bold text-white hover:bg-indigo-700"
          >
            <span>Vào Tab 5: Kiểm tra cuối tuần (10 câu)</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  const usedIds = new Set(placedTiles.map((t) => t.id));

  return (
    <div className="animate-fade-up space-y-5">
      {/* Mode Switcher + Speed */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-2xs">
        <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 text-xs font-bold">
          <button
            id="write-mode-builder"
            type="button"
            onClick={() => {
              setMode('builder');
              setStatus('idle');
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition ${
              mode === 'builder' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600'
            }`}
          >
            <Puzzle className="h-3.5 w-3.5" />
            <span>1. Ghép từ thành câu</span>
          </button>
          <button
            id="write-mode-typing"
            type="button"
            onClick={() => {
              setMode('typing');
              setStatus('idle');
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition ${
              mode === 'typing' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600'
            }`}
          >
            <Keyboard className="h-3.5 w-3.5" />
            <span>2. Gõ câu từ nghĩa Việt</span>
          </button>
        </div>

        <SpeedToggle rate={speechRate} onChange={onSpeechRateChange} />
      </div>

      {/* Main Writing Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[var(--shadow-card)] sm:p-8">
        <div className="flex items-center justify-between text-xs font-bold">
          <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-white">
            Câu {idx + 1} / {practiceItems.length}
          </span>
          <span className="text-emerald-700">Đúng: {correctCount}</span>
        </div>

        {/* Prompt */}
        <div className="mt-4 text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            {mode === 'builder'
              ? 'Sắp xếp các từ bên dưới thành câu tiếng Anh hoàn chỉnh'
              : 'Gõ lại câu tiếng Anh tương ứng với nghĩa dưới đây'}
          </p>
          <h3 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            "{item.example.meaning}"
          </h3>

          <div className="mt-3 flex flex-wrap items-center justify-center gap-2.5">
            {showVietPhonetic && (
              <span className="rounded-xl border border-amber-200 bg-amber-100 px-3.5 py-1 text-sm font-extrabold text-amber-900 sm:text-base">
                Gợi ý đọc: {item.example.vietPhonetic}
              </span>
            )}
            <button
              type="button"
              onClick={() => speakEnglish(item.example.english, { rate: speechRate })}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-blue-50 px-3.5 text-xs font-bold text-blue-700 hover:bg-blue-100"
            >
              <Volume2 className="h-4 w-4" />
              <span>Nghe câu mẫu</span>
            </button>
          </div>
        </div>

        {mode === 'builder' ? (
          /* MODE 1: SENTENCE WORD BUILDER */
          <div className="mx-auto mt-6 max-w-2xl space-y-5">
            {/* Assembled Sentence Drop Zone */}
            <div className="flex min-h-[76px] flex-wrap items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/80 p-4">
              {placedTiles.length === 0 ? (
                <span className="text-sm font-medium text-slate-400">
                  Bấm chọn từng từ bên dưới theo đúng thứ tự...
                </span>
              ) : (
                placedTiles.map((tile, slotIdx) => (
                  <button
                    key={tile.id}
                    type="button"
                    disabled={status === 'correct'}
                    onClick={() => {
                      if (status === 'wrong') setStatus('idle');
                      setPlacedTiles((prev) => prev.filter((_, i) => i !== slotIdx));
                    }}
                    className={`rounded-xl border-2 px-3.5 py-2 text-base font-bold transition ${
                      status === 'correct'
                        ? 'border-emerald-400 bg-emerald-100 text-emerald-900'
                        : status === 'wrong'
                          ? 'border-rose-400 bg-rose-100 text-rose-900'
                          : 'border-blue-400 bg-white text-blue-900 shadow-2xs hover:bg-rose-50'
                    }`}
                  >
                    {tile.word}
                  </button>
                ))
              )}
            </div>

            {/* Shuffled Word Pool */}
            <div className="flex flex-wrap justify-center gap-2">
              {wordBank.tiles.map((tile) => {
                const used = usedIds.has(tile.id);
                return (
                  <button
                    key={tile.id}
                    type="button"
                    disabled={used || status === 'correct'}
                    onClick={() => {
                      if (status === 'wrong') setStatus('idle');
                      setPlacedTiles((prev) => [...prev, tile]);
                    }}
                    className={`rounded-xl border-2 px-4 py-2 text-base font-bold transition active:scale-95 ${
                      used
                        ? 'border-slate-200 bg-slate-100 text-slate-300'
                        : 'border-slate-200 bg-white text-slate-800 shadow-2xs hover:border-blue-400 hover:bg-blue-50'
                    }`}
                  >
                    {tile.word}
                  </button>
                );
              })}
            </div>

            {status !== 'correct' && (
              <div className="flex flex-wrap justify-center gap-2.5">
                <button
                  type="button"
                  disabled={placedTiles.length === 0}
                  onClick={() => {
                    setStatus('idle');
                    setPlacedTiles((prev) => prev.slice(0, -1));
                  }}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-slate-700 disabled:opacity-40"
                >
                  <Delete className="h-4 w-4" />
                  Bỏ 1 từ
                </button>
                <button
                  type="button"
                  disabled={placedTiles.length === 0}
                  onClick={() => {
                    setStatus('idle');
                    setPlacedTiles([]);
                  }}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-slate-700 disabled:opacity-40"
                >
                  <RotateCcw className="h-4 w-4" />
                  Xếp lại
                </button>
                <button
                  type="button"
                  disabled={placedTiles.length < wordBank.orderedWords.length}
                  onClick={() => handleCheck()}
                  className="h-10 rounded-xl bg-blue-600 px-6 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-45"
                >
                  Kiểm tra câu
                </button>
              </div>
            )}
          </div>
        ) : (
          /* MODE 2: SENTENCE TYPING FROM VIETNAMESE MEANING */
          <form onSubmit={handleCheck} className="mx-auto mt-6 max-w-xl space-y-3.5">
            <input
              type="text"
              value={typedSentence}
              disabled={status === 'correct'}
              onChange={(e) => {
                setTypedSentence(e.target.value);
                if (status === 'wrong') setStatus('idle');
              }}
              placeholder="Gõ câu tiếng Anh hoàn chỉnh vào đây..."
              autoComplete="off"
              spellCheck={false}
              className={`w-full rounded-2xl border-2 px-5 py-4 text-center text-lg font-bold outline-none transition ${
                status === 'correct'
                  ? 'border-emerald-400 bg-emerald-50 text-emerald-900'
                  : status === 'wrong'
                    ? 'border-rose-400 bg-rose-50 text-rose-900'
                    : 'border-slate-200 bg-slate-50 focus:border-blue-500 focus:bg-white'
              }`}
            />
            {status !== 'correct' && (
              <button
                type="submit"
                disabled={!typedSentence.trim()}
                className="h-12 w-full rounded-2xl bg-blue-600 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-45"
              >
                Kiểm tra câu viết
              </button>
            )}
          </form>
        )}

        {/* Feedback */}
        {status === 'correct' && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
              <div className="text-sm">
                <p className="font-extrabold text-emerald-900">Chính xác tuyệt đối!</p>
                <p className="text-emerald-800">{item.example.english}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-emerald-600 px-5 text-sm font-bold text-white hover:bg-emerald-700"
            >
              <span>{idx + 1 < practiceItems.length ? 'Câu tiếp theo' : 'Hoàn thành'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}

        {status === 'wrong' && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4">
            <div className="flex items-start gap-2.5 text-sm">
              <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-500" />
              <div>
                <p className="font-extrabold text-rose-900">Chưa đúng thứ tự / chính tả!</p>
                <p className="mt-1 flex flex-wrap items-center gap-1.5 text-slate-700">
                  <Lightbulb className="h-4 w-4 text-amber-600" />
                  <span>Đáp án đúng:</span>
                  <strong className="rounded-lg bg-white px-2.5 py-0.5 text-blue-800 ring-1 ring-slate-200">
                    {item.example.english}
                  </strong>
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setPlacedTiles([]);
                  setTypedSentence('');
                  setStatus('idle');
                }}
                className="h-10 rounded-xl bg-white px-3.5 text-xs font-bold text-slate-700 ring-1 ring-slate-200"
              >
                Thử lại
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="h-10 rounded-xl bg-slate-900 px-3.5 text-xs font-bold text-white"
              >
                Bỏ qua →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
