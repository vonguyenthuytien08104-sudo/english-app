import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Mic,
  MicOff,
  Play,
  RotateCcw,
  Timer,
  Volume2,
  Zap,
} from 'lucide-react';
import { REFLEX_DRILLS } from '../data/reflexDrills';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import type { ReflexDrillItem, SpeechRate } from '../types/learning';
import { speakEnglish, stopSpeaking } from '../utils/speech';
import { scoreSpeechAccuracy } from '../utils/textMatch';
import { SpeedToggle } from './SpeedToggle';

interface ReflexPracticeViewProps {
  showIPA: boolean;
  showVietPhonetic: boolean;
  speechRate: SpeechRate;
  onSpeechRateChange: (rate: SpeechRate) => void;
}

type CategoryFilter = 'all' | ReflexDrillItem['category'];

export function ReflexPracticeView({
  showIPA,
  showVietPhonetic,
  speechRate,
  onSpeechRateChange,
}: ReflexPracticeViewProps) {
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [timeLimitSec, setTimeLimitSec] = useState<12 | 6>(12);
  const [hideHints, setHideHints] = useState(false);

  const [idx, setIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState<number>(12);
  const [timerActive, setTimerActive] = useState(false);
  const [reactionTimeSec, setReactionTimeSec] = useState<number | null>(null);
  const [passedIds, setPassedIds] = useState<Set<string>>(() => new Set());
  const startTimestampRef = useRef<number | null>(null);

  const drills = useMemo(
    () => (category === 'all' ? REFLEX_DRILLS : REFLEX_DRILLS.filter((d) => d.category === category)),
    [category]
  );

  const drill = drills[idx % drills.length];

  const {
    isSupported: micSupported,
    isListening,
    result,
    errorMessage,
    startListening,
    stopListening,
    clearResult,
  } = useSpeechRecognition((res) => {
    setTimerActive(false);
    if (startTimestampRef.current) {
      const elapsed = Math.max(0.4, (Date.now() - startTimestampRef.current) / 1000);
      setReactionTimeSec(Number(elapsed.toFixed(1)));
    }
    const evalRes = scoreSpeechAccuracy(res.alternatives, drill.targetReplyEnglish);
    if (evalRes.percent >= 75) {
      setPassedIds((prev) => {
        if (prev.has(drill.id)) return prev;
        const next = new Set(prev);
        next.add(drill.id);
        return next;
      });
    }
  });

  useEffect(() => {
    return () => {
      stopSpeaking();
      stopListening();
    };
  }, [stopListening]);

  // Countdown interval when a reflex round is active
  useEffect(() => {
    if (!timerActive) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerActive(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerActive]);

  const evaluation = result
    ? scoreSpeechAccuracy(result.alternatives, drill.targetReplyEnglish)
    : null;

  const startReflexTurn = () => {
    stopListening();
    clearResult();
    setReactionTimeSec(null);
    setSecondsLeft(timeLimitSec);
    startTimestampRef.current = Date.now();
    setTimerActive(true);

    if (drill.promptEnglish) {
      speakEnglish(drill.promptEnglish, {
        rate: speechRate,
        onEnd: () => {
          startTimestampRef.current = Date.now();
        },
      });
    }
  };

  const goToDrill = (nextIdx: number) => {
    stopSpeaking();
    stopListening();
    clearResult();
    setTimerActive(false);
    setSecondsLeft(timeLimitSec);
    setReactionTimeSec(null);
    setIdx(nextIdx);
  };

  const handleCategoryChange = (nextCat: CategoryFilter) => {
    stopSpeaking();
    stopListening();
    clearResult();
    setTimerActive(false);
    setCategory(nextCat);
    setIdx(0);
    setSecondsLeft(timeLimitSec);
    setReactionTimeSec(null);
  };

  const categories: Array<{ key: CategoryFilter; label: string }> = [
    { key: 'all', label: 'Tất cả (12)' },
    { key: 'greetings', label: 'Chào hỏi' },
    { key: 'present', label: 'Hiện tại đơn' },
    { key: 'past', label: 'Quá khứ đơn' },
    { key: 'daily', label: 'Giao tiếp thực tế' },
  ];

  const timerPct = Math.round((secondsLeft / timeLimitSec) * 100);

  return (
    <div className="animate-fade-up mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-8 sm:py-7">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-extrabold text-amber-800 ring-1 ring-amber-200/80">
            <Zap className="h-3.5 w-3.5 text-amber-600" />
            Luyện Phản xạ & Chấm Phát âm AI
          </span>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Bật tiếng Anh nhanh & kiểm tra độ chuẩn phát âm
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Nghe câu hỏi hoặc nhìn tình huống tiếng Việt, bấm Micro trả lời trước khi hết giờ — app
            sẽ chấm tốc độ phản xạ và độ chuẩn từng từ của bạn.
          </p>
        </div>

        <SpeedToggle rate={speechRate} onChange={onSpeechRateChange} />
      </div>

      {/* Category Filter + Speed Mode + Hint Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs">
        <div className="flex flex-wrap gap-1.5">
          {categories.map((c) => (
            <button
              key={c.key}
              type="button"
              onClick={() => handleCategoryChange(c.key)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                category === c.key
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-0.5 text-xs font-bold">
            <button
              type="button"
              onClick={() => {
                setTimeLimitSec(12);
                setSecondsLeft(12);
              }}
              className={`rounded-lg px-2.5 py-1 ${
                timeLimitSec === 12 ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600'
              }`}
            >
              12 giây (Mới học)
            </button>
            <button
              type="button"
              onClick={() => {
                setTimeLimitSec(6);
                setSecondsLeft(6);
              }}
              className={`rounded-lg px-2.5 py-1 ${
                timeLimitSec === 6 ? 'bg-white text-amber-700 shadow-xs' : 'text-slate-600'
              }`}
            >
              6 giây (Phản xạ nhanh)
            </button>
          </div>

          <button
            type="button"
            onClick={() => setHideHints((h) => !h)}
            className={`inline-flex h-8 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition ${
              hideHints
                ? 'border-indigo-300 bg-indigo-50 text-indigo-700'
                : 'border-slate-200 bg-white text-slate-600'
            }`}
          >
            {hideHints ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            <span>{hideHints ? 'Đang ẩn gợi ý' : 'Ẩn gợi ý chữ'}</span>
          </button>
        </div>
      </div>

      {!micSupported && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <p>
            Trình duyệt hiện tại chưa hỗ trợ nhận diện giọng nói (SpeechRecognition). Vui lòng mở
            ứng dụng bằng <strong>Google Chrome</strong> hoặc <strong>Microsoft Edge</strong> để
            dùng Micro chấm phát âm tự động.
          </p>
        </div>
      )}

      {/* Main Reflex Drill Card */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[var(--shadow-card)] sm:p-8">
        {/* Top Metadata + Timer */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-bold text-white">
              Tình huống {(idx % drills.length) + 1} / {drills.length}
            </span>
            <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700">
              {drill.categoryLabel} · {drill.level}
            </span>
            <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
              Đạt chuẩn: {passedIds.size}/{REFLEX_DRILLS.length}
            </span>
          </div>

          <div
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold ${
              secondsLeft <= 3 && timerActive
                ? 'bg-rose-100 text-rose-700'
                : 'bg-slate-100 text-slate-700'
            }`}
          >
            <Timer className="h-3.5 w-3.5" />
            <span>{secondsLeft}s</span>
          </div>
        </div>

        {/* Visual Countdown Bar */}
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              secondsLeft <= 3 ? 'bg-rose-500' : 'bg-blue-600'
            }`}
            style={{ width: `${timerPct}%` }}
          />
        </div>

        {/* Prompt Box (Partner Question OR Vietnamese-to-English Challenge) */}
        <div className="mt-5 rounded-2xl border border-blue-200/80 bg-[#F0F5FF] p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-blue-700">
                {drill.mode === 'qa'
                  ? 'Người bản xứ hỏi bạn:'
                  : 'Thử thách dịch nói nhanh (Việt → Anh):'}
              </span>

              {drill.promptEnglish ? (
                <>
                  <p className="mt-1.5 text-xl font-extrabold text-slate-900 sm:text-2xl">
                    "{drill.promptEnglish}"
                  </p>
                  {showVietPhonetic && drill.promptVietPhonetic && !hideHints && (
                    <p className="mt-1.5 inline-block rounded-lg bg-white/90 px-2.5 py-0.5 text-sm font-bold text-amber-900 ring-1 ring-amber-200">
                      {drill.promptVietPhonetic}
                    </p>
                  )}
                  <p className="mt-1.5 text-sm text-slate-600">→ {drill.promptMeaningVi}</p>
                </>
              ) : (
                <p className="mt-1.5 text-xl font-extrabold text-slate-900 sm:text-2xl">
                  {drill.promptMeaningVi}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={startReflexTurn}
              className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-xl bg-blue-600 px-4 text-xs font-bold text-white shadow-xs hover:bg-blue-700"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>{drill.mode === 'qa' ? 'Nghe & Bấm giờ' : 'Bắt đầu bấm giờ'}</span>
            </button>
          </div>
        </div>

        {/* Target Answer Cue (visible unless Hide Hints mode is active, or revealed after speaking) */}
        <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50/80 p-5 text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Câu bạn cần bật nói ra bằng tiếng Anh
          </p>

          <p className="mt-1.5 text-base font-bold text-slate-800">
            Ý cần nói: "{drill.targetReplyMeaningVi}"
          </p>

          {(!hideHints || evaluation) ? (
            <div className="mt-3">
              <p className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
                {drill.targetReplyEnglish}
              </p>
              {showVietPhonetic && (
                <p className="mt-2 inline-block rounded-xl border border-amber-200 bg-amber-100 px-4 py-1 text-lg font-extrabold text-amber-900">
                  {drill.targetReplyVietPhonetic}
                </p>
              )}
              {showIPA && (
                <p className="mt-1.5 font-mono text-xs text-slate-500">{drill.targetReplyIpa}</p>
              )}
            </div>
          ) : (
            <p className="mt-3 text-xs font-semibold text-indigo-600">
              Đang bật chế độ Ẩn gợi ý — Hãy tự suy nghĩ và nói vào Micro (đáp án sẽ hiện ngay sau
              khi bạn nói!).
            </p>
          )}

          <p className="mt-3 text-xs font-medium text-blue-700">Mẹo: {drill.grammarNote}</p>

          <div className="mt-4 flex justify-center">
            <button
              type="button"
              onClick={() => speakEnglish(drill.targetReplyEnglish, { rate: speechRate })}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-4 text-xs font-bold text-blue-700 ring-1 ring-slate-200 hover:bg-blue-50"
            >
              <Volume2 className="h-4 w-4" />
              <span>Nghe đáp án mẫu ({speechRate}x)</span>
            </button>
          </div>
        </div>

        {/* Big Microphone Button */}
        <div className="mt-6 flex flex-col items-center">
          <div className="relative flex items-center justify-center">
            {isListening && (
              <span className="animate-mic-ripple pointer-events-none absolute inset-0 rounded-full bg-rose-400/50" />
            )}
            <button
              id="reflex-mic-btn"
              type="button"
              disabled={!micSupported}
              onClick={() => {
                if (isListening) {
                  stopListening();
                } else {
                  stopSpeaking();
                  if (!startTimestampRef.current) {
                    startTimestampRef.current = Date.now();
                  }
                  startListening();
                }
              }}
              className={`relative z-10 flex h-24 w-24 items-center justify-center rounded-full shadow-lg transition active:scale-95 disabled:bg-slate-200 disabled:text-slate-400 ${
                isListening
                  ? 'bg-rose-500 text-white hover:bg-rose-600'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              {micSupported ? <Mic className="h-10 w-10" /> : <MicOff className="h-10 w-10" />}
            </button>
          </div>
          <p className="mt-3 text-sm font-bold text-slate-700">
            {!micSupported
              ? 'Micro không khả dụng trên trình duyệt này'
              : isListening
                ? 'Đang nghe bạn nói... Bật câu tiếng Anh ngay!'
                : 'Bấm Micro để trả lời & chấm độ chuẩn phát âm'}
          </p>
        </div>

        {errorMessage && (
          <p className="mx-auto mt-4 max-w-lg rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-center text-sm font-medium text-rose-800">
            {errorMessage}
          </p>
        )}

        {/* Pronunciation & Reflex Speed Evaluation */}
        {evaluation && (
          <div
            className={`mx-auto mt-6 max-w-xl rounded-2xl border-2 p-5 ${
              evaluation.percent >= 80
                ? 'border-emerald-300 bg-emerald-50'
                : evaluation.percent >= 60
                  ? 'border-blue-300 bg-blue-50'
                  : 'border-amber-300 bg-amber-50'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {evaluation.percent >= 80 && <CheckCircle2 className="h-5 w-5 text-emerald-600" />}
                <span className="text-lg font-extrabold text-slate-900">
                  {evaluation.percent >= 80
                    ? 'Phát âm chuẩn rồi!'
                    : evaluation.percent >= 60
                      ? 'Khá tốt — chỉnh rõ vài từ màu đỏ nhé!'
                      : 'Thử lại nhé — nghe mẫu rồi nói chậm lại!'}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {reactionTimeSec !== null && (
                  <span className="rounded-full bg-white px-3 py-1 text-xs font-extrabold text-slate-700 ring-1 ring-slate-200">
                    ⚡ {reactionTimeSec}s
                  </span>
                )}
                <span
                  className={`rounded-full px-3 py-1 text-xs font-extrabold text-white ${
                    evaluation.percent >= 80
                      ? 'bg-emerald-600'
                      : evaluation.percent >= 60
                        ? 'bg-blue-600'
                        : 'bg-amber-600'
                  }`}
                >
                  Độ chuẩn: {evaluation.percent}%
                </span>
              </div>
            </div>

            <p className="mt-2.5 text-sm text-slate-700">
              App nghe được:{' '}
              <strong className="rounded-lg bg-white px-2.5 py-0.5 text-slate-900 ring-1 ring-slate-200">
                "{evaluation.bestTranscript}"
              </strong>
            </p>

            {/* Word-by-word pronunciation check */}
            <div className="mt-3 flex flex-wrap gap-1.5">
              {evaluation.wordMatches.map((wm, i) => (
                <span
                  key={`${wm.word}-${i}`}
                  className={`rounded-lg px-2.5 py-0.5 text-xs font-bold ${
                    wm.matched
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-rose-100 text-rose-800'
                  }`}
                >
                  {wm.matched ? '✓ ' : '× '}
                  {wm.word}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Bottom Navigation */}
        <div className="mt-7 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-5">
          <button
            type="button"
            onClick={startReflexTurn}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Luyện lại câu này
          </button>

          <button
            type="button"
            onClick={() => goToDrill((idx + 1) % drills.length)}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-bold text-white hover:bg-blue-700"
          >
            <span>Tình huống tiếp theo</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
