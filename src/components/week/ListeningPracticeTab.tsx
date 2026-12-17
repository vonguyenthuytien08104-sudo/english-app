import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Edit3,
  Headphones,
  RotateCcw,
  Trophy,
  Volume2,
  XCircle,
} from 'lucide-react';
import type { SpeechRate, VocabItem } from '../../types/learning';
import { speakEnglish, stopSpeaking } from '../../utils/speech';
import { buildBlankExercise, isWritingMatch, shuffleArray } from '../../utils/textMatch';
import { SpeedToggle } from '../SpeedToggle';

interface ListeningPracticeTabProps {
  items: VocabItem[];
  showIPA: boolean;
  showVietPhonetic: boolean;
  speechRate: SpeechRate;
  onSpeechRateChange: (rate: SpeechRate) => void;
  onComplete: () => void;
  onGoNextTab: () => void;
}

type ListenMode = 'mcq' | 'blank';

function buildMcqSet(items: VocabItem[]) {
  return shuffleArray(items)
    .slice(0, Math.min(8, items.length))
    .map((target) => ({
      target,
      options: shuffleArray([
        target,
        ...shuffleArray(items.filter((x) => x.id !== target.id)).slice(0, 3),
      ]),
    }));
}

function buildBlankSet(items: VocabItem[]) {
  const chosen = shuffleArray(items).slice(0, Math.min(8, items.length));
  return chosen.map((item) => {
    const blank = buildBlankExercise(item.example.english, item.english);
    const otherWords = shuffleArray(
      items
        .filter((x) => x.id !== item.id)
        .map((x) => buildBlankExercise(x.example.english, x.english).answer)
        .filter((w) => w.toLowerCase() !== blank.answer.toLowerCase())
    );
    const uniqueDistractors = Array.from(new Set(otherWords)).slice(0, 3);
    return {
      item,
      blank,
      chips: shuffleArray([blank.answer, ...uniqueDistractors]),
    };
  });
}

export function ListeningPracticeTab({
  items,
  showIPA,
  showVietPhonetic,
  speechRate,
  onSpeechRateChange,
  onComplete,
  onGoNextTab,
}: ListeningPracticeTabProps) {
  const [mode, setMode] = useState<ListenMode>('mcq');
  const [isPlaying, setIsPlaying] = useState(false);

  // Mode 1: MCQ
  const [mcqList, setMcqList] = useState(() => buildMcqSet(items));
  const [mcqIdx, setMcqIdx] = useState(0);
  const [mcqSel, setMcqSel] = useState<string | null>(null);
  const [mcqScore, setMcqScore] = useState(0);
  const [mcqDone, setMcqDone] = useState(false);

  // Mode 2: Fill in the Blank
  const [blankList, setBlankList] = useState(() => buildBlankSet(items));
  const [blankIdx, setBlankIdx] = useState(0);
  const [blankInput, setBlankInput] = useState('');
  const [blankStatus, setBlankStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [blankScore, setBlankScore] = useState(0);
  const [blankDone, setBlankDone] = useState(false);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const playAudio = (text: string) => {
    speakEnglish(text, {
      rate: speechRate,
      onStart: () => setIsPlaying(true),
      onEnd: () => setIsPlaying(false),
      onError: () => setIsPlaying(false),
    });
  };

  const resetMcq = () => {
    stopSpeaking();
    setMcqList(buildMcqSet(items));
    setMcqIdx(0);
    setMcqSel(null);
    setMcqScore(0);
    setMcqDone(false);
  };

  const resetBlank = () => {
    stopSpeaking();
    setBlankList(buildBlankSet(items));
    setBlankIdx(0);
    setBlankInput('');
    setBlankStatus('idle');
    setBlankScore(0);
    setBlankDone(false);
  };

  return (
    <div className="animate-fade-up space-y-5">
      {/* Mode Switcher + Speed */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-2xs">
        <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 text-xs font-bold">
          <button
            id="listen-mode-mcq"
            type="button"
            onClick={() => {
              stopSpeaking();
              setMode('mcq');
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition ${
              mode === 'mcq' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600'
            }`}
          >
            <Headphones className="h-3.5 w-3.5" />
            <span>1. Chọn đáp án đúng</span>
          </button>
          <button
            id="listen-mode-blank"
            type="button"
            onClick={() => {
              stopSpeaking();
              setMode('blank');
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition ${
              mode === 'blank' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600'
            }`}
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>2. Điền từ còn thiếu</span>
          </button>
        </div>

        <SpeedToggle rate={speechRate} onChange={onSpeechRateChange} />
      </div>

      {mode === 'mcq' ? (
        mcqDone ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-[var(--shadow-card)]">
            <Trophy className="mx-auto h-12 w-12 text-emerald-600" />
            <h3 className="mt-3 text-2xl font-extrabold text-slate-900">
              Hoàn thành bài Nghe chọn đáp án!
            </h3>
            <p className="mt-1.5 text-sm text-slate-600">
              Bạn nghe đúng <strong className="text-blue-700">{mcqScore}/{mcqList.length}</strong>{' '}
              câu. Thử ngay phần <strong>Điền từ còn thiếu</strong> nhé!
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={resetMcq}
                className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700"
              >
                <RotateCcw className="h-4 w-4" />
                Làm lại
              </button>
              <button
                type="button"
                onClick={() => setMode('blank')}
                className="inline-flex h-11 items-center gap-1.5 rounded-xl bg-blue-600 px-5 text-sm font-bold text-white hover:bg-blue-700"
              >
                <span>Sang bài Điền từ còn thiếu</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : (
          (() => {
            const q = mcqList[mcqIdx];
            const answered = mcqSel !== null;
            const isRight = mcqSel === q.target.id;

            return (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-[var(--shadow-card)] sm:p-8">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-white">
                    Câu {mcqIdx + 1} / {mcqList.length}
                  </span>
                  <span className="text-emerald-700">Đúng: {mcqScore}</span>
                </div>

                <p className="mt-4 text-sm font-semibold text-slate-500">
                  Nghe âm thanh tiếng Anh rồi chọn đáp án đúng
                </p>

                <button
                  type="button"
                  onClick={() => playAudio(q.target.english)}
                  className={`mt-4 inline-flex h-20 w-20 items-center justify-center rounded-full shadow-md transition ${
                    isPlaying
                      ? 'bg-blue-700 text-white ring-8 ring-blue-100'
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  <Volume2 className="h-9 w-9" />
                </button>
                <p className="mt-2 text-xs font-bold text-blue-700">
                  {isPlaying ? 'Đang phát âm...' : 'Bấm để nghe / Nghe lại'}
                </p>

                <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {q.options.map((opt, oi) => {
                    const isSel = mcqSel === opt.id;
                    const rightOpt = opt.id === q.target.id;
                    let cls =
                      'border-slate-200 bg-slate-50/70 hover:border-blue-400 hover:bg-blue-50/40 text-slate-900';
                    if (answered) {
                      if (rightOpt) cls = 'border-emerald-500 bg-emerald-50 text-emerald-950';
                      else if (isSel) cls = 'border-rose-400 bg-rose-50 text-rose-950';
                      else cls = 'border-slate-200 opacity-55';
                    }
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={answered}
                        onClick={() => {
                          setMcqSel(opt.id);
                          if (opt.id === q.target.id) setMcqScore((s) => s + 1);
                        }}
                        className={`flex items-center justify-between rounded-2xl border-2 p-4 text-left transition ${cls}`}
                      >
                        <div>
                          <span className="block text-base font-bold">
                            {['A', 'B', 'C', 'D'][oi]}. {opt.english}
                          </span>
                          <span className="block text-xs opacity-80">{opt.meaning}</span>
                        </div>
                        {answered && rightOpt && (
                          <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                        )}
                        {answered && isSel && !rightOpt && (
                          <XCircle className="h-5 w-5 text-rose-500" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {answered && (
                  <div
                    className={`mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 text-left ${
                      isRight
                        ? 'border-emerald-200 bg-emerald-50'
                        : 'border-amber-200 bg-amber-50'
                    }`}
                  >
                    <div>
                      <p className="font-extrabold text-slate-900">
                        {isRight ? 'Chính xác!' : 'Đáp án đúng:'}{' '}
                        <span className="text-blue-700">{q.target.english}</span>
                        {showVietPhonetic && (
                          <>
                            {' '}
                            <span className="rounded-lg bg-amber-100 px-2 py-0.5 text-sm text-amber-900">
                              {q.target.vietPhonetic}
                            </span>
                          </>
                        )}
                      </p>
                      {showIPA && (
                        <p className="mt-0.5 font-mono text-xs text-slate-500">{q.target.ipa}</p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        stopSpeaking();
                        if (mcqIdx + 1 < mcqList.length) {
                          const next = mcqIdx + 1;
                          setMcqIdx(next);
                          setMcqSel(null);
                          playAudio(mcqList[next].target.english);
                        } else {
                          setMcqDone(true);
                          onComplete();
                        }
                      }}
                      className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-blue-600 px-5 text-sm font-bold text-white hover:bg-blue-700"
                    >
                      <span>{mcqIdx + 1 < mcqList.length ? 'Câu tiếp' : 'Xem kết quả'}</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            );
          })()
        )
      ) : blankDone ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-[var(--shadow-card)]">
          <Trophy className="mx-auto h-12 w-12 text-emerald-600" />
          <h3 className="mt-3 text-2xl font-extrabold text-slate-900">
            Xuất sắc! Hoàn thành Nghe điền từ
          </h3>
          <p className="mt-1.5 text-sm text-slate-600">
            Bạn điền đúng <strong className="text-blue-700">{blankScore}/{blankList.length}</strong>{' '}
            từ còn thiếu.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={resetBlank}
              className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700"
            >
              <RotateCcw className="h-4 w-4" />
              Làm lại
            </button>
            <button
              type="button"
              onClick={onGoNextTab}
              className="inline-flex h-11 items-center gap-1.5 rounded-xl bg-blue-600 px-5 text-sm font-bold text-white hover:bg-blue-700"
            >
              <span>Sang Tab 3: Luyện Nói (Shadowing)</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : (
        /* MODE 2: FILL IN THE BLANK */
        (() => {
          const entry = blankList[blankIdx];

          const submitBlank = (candidate?: string) => {
            const val = (candidate ?? blankInput).trim();
            if (!val) return;
            const ok = isWritingMatch(val, entry.blank.answer);
            if (ok && blankStatus !== 'correct') {
              setBlankScore((s) => s + 1);
            }
            setBlankStatus(ok ? 'correct' : 'wrong');
          };

          const nextBlank = () => {
            stopSpeaking();
            if (blankIdx + 1 < blankList.length) {
              const next = blankIdx + 1;
              setBlankIdx(next);
              setBlankInput('');
              setBlankStatus('idle');
              playAudio(blankList[next].item.example.english);
            } else {
              setBlankDone(true);
              onComplete();
            }
          };

          return (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[var(--shadow-card)] sm:p-8">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-white">
                  Câu {blankIdx + 1} / {blankList.length}
                </span>
                <span className="text-emerald-700">Đúng: {blankScore}</span>
              </div>

              <div className="mt-5 text-center">
                <p className="text-sm font-semibold text-slate-500">
                  Nghe câu hoàn chỉnh rồi gõ hoặc chọn từ còn thiếu
                </p>
                <button
                  type="button"
                  onClick={() => playAudio(entry.item.example.english)}
                  className={`mt-3 inline-flex h-16 w-16 items-center justify-center rounded-full shadow-md transition ${
                    isPlaying
                      ? 'bg-blue-700 text-white ring-8 ring-blue-100'
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  <Volume2 className="h-7 w-7" />
                </button>

                {/* Sentence with Blank */}
                <div className="mx-auto mt-5 max-w-xl rounded-2xl border border-slate-200 bg-slate-50 p-5">
                  <p className="text-xl font-extrabold leading-relaxed text-slate-900 sm:text-2xl">
                    <span>{entry.blank.before}</span>
                    <span
                      className={`mx-1 inline-block min-w-[92px] rounded-xl border-2 px-3 py-0.5 align-baseline ${
                        blankStatus === 'correct'
                          ? 'border-emerald-500 bg-emerald-100 text-emerald-900'
                          : blankStatus === 'wrong'
                            ? 'border-rose-400 bg-rose-100 text-rose-900'
                            : 'border-dashed border-blue-400 bg-white text-blue-700'
                      }`}
                    >
                      {blankInput.trim() || '______'}
                    </span>
                    <span>{entry.blank.after}</span>
                  </p>
                  <p className="mt-2 text-sm text-slate-500">
                    Nghĩa: {entry.item.example.meaning}
                  </p>
                </div>

                {/* Quick Hint Word Chips */}
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  {entry.chips.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      disabled={blankStatus === 'correct'}
                      onClick={() => {
                        setBlankInput(chip);
                        submitBlank(chip);
                      }}
                      className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 shadow-2xs transition hover:border-blue-400 hover:bg-blue-50 disabled:opacity-50"
                    >
                      {chip}
                    </button>
                  ))}
                </div>

                {/* Or Type Input */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    submitBlank();
                  }}
                  className="mx-auto mt-4 flex max-w-md gap-2"
                >
                  <input
                    type="text"
                    value={blankInput}
                    disabled={blankStatus === 'correct'}
                    onChange={(e) => {
                      setBlankInput(e.target.value);
                      if (blankStatus === 'wrong') setBlankStatus('idle');
                    }}
                    placeholder="Hoặc tự gõ từ còn thiếu..."
                    className="h-11 flex-1 rounded-xl border-2 border-slate-200 bg-slate-50 px-4 text-sm font-bold outline-none focus:border-blue-500 focus:bg-white"
                  />
                  {blankStatus !== 'correct' && (
                    <button
                      type="submit"
                      disabled={!blankInput.trim()}
                      className="h-11 rounded-xl bg-blue-600 px-5 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-45"
                    >
                      Kiểm tra
                    </button>
                  )}
                </form>

                {blankStatus !== 'idle' && (
                  <div
                    className={`mx-auto mt-5 flex max-w-xl flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 text-left ${
                      blankStatus === 'correct'
                        ? 'border-emerald-200 bg-emerald-50'
                        : 'border-rose-200 bg-rose-50'
                    }`}
                  >
                    <div className="text-sm">
                      <p
                        className={`font-extrabold ${
                          blankStatus === 'correct' ? 'text-emerald-800' : 'text-rose-800'
                        }`}
                      >
                        {blankStatus === 'correct'
                          ? 'Chính xác!'
                          : `Chưa đúng — Từ cần điền là: "${entry.blank.answer}"`}
                      </p>
                      <p className="mt-1 text-slate-700">
                        <strong>{entry.item.example.english}</strong>
                        {showVietPhonetic && (
                          <>
                            {' '}
                            (
                            <span className="font-semibold text-amber-900">
                              {entry.item.example.vietPhonetic}
                            </span>
                            )
                          </>
                        )}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={nextBlank}
                      className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-blue-600 px-5 text-sm font-bold text-white hover:bg-blue-700"
                    >
                      <span>{blankIdx + 1 < blankList.length ? 'Câu tiếp' : 'Hoàn thành'}</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })()
      )}
    </div>
  );
}
