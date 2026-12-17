import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Mic,
  MicOff,
  Volume2,
} from 'lucide-react';
import { useSpeechRecognition } from '../../hooks/useSpeechRecognition';
import type { SpeechRate, VocabItem } from '../../types/learning';
import { speakEnglish, stopSpeaking } from '../../utils/speech';
import { scoreSpeechAccuracy } from '../../utils/textMatch';
import { SpeedToggle } from '../SpeedToggle';

interface ShadowingTabProps {
  items: VocabItem[];
  showIPA: boolean;
  showVietPhonetic: boolean;
  speechRate: SpeechRate;
  isCompleted: boolean;
  onSpeechRateChange: (rate: SpeechRate) => void;
  onComplete: () => void;
  onGoNextTab: () => void;
}

export function ShadowingTab({
  items,
  showIPA,
  showVietPhonetic,
  speechRate,
  isCompleted,
  onSpeechRateChange,
  onComplete,
  onGoNextTab,
}: ShadowingTabProps) {
  const [index, setIndex] = useState(0);
  const [targetMode, setTargetMode] = useState<'sentence' | 'phrase'>('sentence');
  const [passedIds, setPassedIds] = useState<Set<string>>(() => new Set());
  const [playingSample, setPlayingSample] = useState(false);

  const item = items[index];
  const targetText = targetMode === 'sentence' ? item.example.english : item.english;
  const targetPhonetic =
    targetMode === 'sentence' ? item.example.vietPhonetic : item.vietPhonetic;
  const targetMeaning = targetMode === 'sentence' ? item.example.meaning : item.meaning;

  const {
    isSupported,
    isListening,
    result,
    errorMessage,
    startListening,
    stopListening,
    clearResult,
  } = useSpeechRecognition((res) => {
    const evaluation = scoreSpeechAccuracy(res.alternatives, targetText);
    if (evaluation.percent >= 75) {
      setPassedIds((prev) => {
        if (prev.has(item.id)) return prev;
        const next = new Set(prev);
        next.add(item.id);
        if (next.size >= Math.min(5, items.length)) {
          onComplete();
        }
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

  const evaluation = result ? scoreSpeechAccuracy(result.alternatives, targetText) : null;

  const goTo = (nextIdx: number) => {
    if (nextIdx < 0 || nextIdx >= items.length) return;
    stopListening();
    stopSpeaking();
    clearResult();
    setIndex(nextIdx);
  };

  return (
    <div className="animate-fade-up space-y-5">
      {!isSupported && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <p>
            Trình duyệt hiện tại chưa hỗ trợ Micro nhận diện giọng nói. Vui lòng mở bằng{' '}
            <strong>Google Chrome</strong> hoặc <strong>Microsoft Edge</strong> để chấm độ chuẩn
            Shadowing. Bạn vẫn có thể bấm <em>Nghe câu mẫu</em> và nhại theo phiên âm nối âm Mỹ.
          </p>
        </div>
      )}

      {/* Top Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-2xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-bold text-white">
            Câu {index + 1} / {items.length}
          </span>
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-0.5 text-xs font-bold">
            <button
              type="button"
              onClick={() => {
                clearResult();
                setTargetMode('sentence');
              }}
              className={`rounded-lg px-2.5 py-1 ${
                targetMode === 'sentence' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600'
              }`}
            >
              Câu mẫu (Shadowing)
            </button>
            <button
              type="button"
              onClick={() => {
                clearResult();
                setTargetMode('phrase');
              }}
              className={`rounded-lg px-2.5 py-1 ${
                targetMode === 'phrase' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600'
              }`}
            >
              Cụm từ ngắn
            </button>
          </div>
          <span className="text-xs font-semibold text-emerald-700">
            Đạt chuẩn: {passedIds.size}/{items.length}
          </span>
        </div>

        <SpeedToggle rate={speechRate} onChange={onSpeechRateChange} />
      </div>

      {/* Main Shadowing Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-[var(--shadow-card)] sm:p-8">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Nghe mẫu rồi nhại lại đúng ngữ điệu Mỹ
          </span>
          {passedIds.has(item.id) && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Đạt chuẩn
            </span>
          )}
        </div>

        <div className="mt-5">
          <h3 className="text-2xl font-extrabold leading-snug text-slate-900 sm:text-4xl">
            {targetText}
          </h3>
          {showVietPhonetic && (
            <div className="mt-4">
              <span className="inline-block rounded-2xl border border-amber-200 bg-amber-100 px-5 py-2 text-lg font-extrabold text-amber-900 sm:text-2xl">
                {targetPhonetic}
              </span>
            </div>
          )}
          {showIPA && targetMode === 'phrase' && (
            <p className="mt-2 font-mono text-sm text-slate-500">{item.ipa}</p>
          )}
          <p className="mt-2.5 text-sm font-semibold text-slate-600 sm:text-base">
            → {targetMeaning}
          </p>
        </div>

        {/* Play Sample */}
        <div className="mt-5 flex justify-center">
          <button
            type="button"
            onClick={() => {
              stopListening();
              speakEnglish(targetText, {
                rate: speechRate,
                onStart: () => setPlayingSample(true),
                onEnd: () => setPlayingSample(false),
                onError: () => setPlayingSample(false),
              });
            }}
            className={`inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-bold transition ${
              playingSample
                ? 'bg-blue-600 text-white'
                : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
            }`}
          >
            <Volume2 className="h-4 w-4" />
            <span>{playingSample ? 'Đang đọc mẫu...' : 'Nghe câu mẫu trước'}</span>
          </button>
        </div>

        {/* Microphone Action */}
        <div className="mt-7 flex flex-col items-center">
          <div className="relative flex items-center justify-center">
            {isListening && (
              <span className="animate-mic-ripple pointer-events-none absolute inset-0 rounded-full bg-rose-400/50" />
            )}
            <button
              type="button"
              disabled={!isSupported}
              onClick={() => {
                if (isListening) stopListening();
                else {
                  stopSpeaking();
                  startListening();
                }
              }}
              className={`relative z-10 flex h-24 w-24 items-center justify-center rounded-full shadow-lg transition active:scale-95 disabled:bg-slate-200 disabled:text-slate-400 ${
                isListening
                  ? 'bg-rose-500 text-white hover:bg-rose-600'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              {isSupported ? <Mic className="h-10 w-10" /> : <MicOff className="h-10 w-10" />}
            </button>
          </div>
          <p className="mt-3 text-sm font-bold text-slate-700">
            {!isSupported
              ? 'Micro chưa khả dụng trên trình duyệt này'
              : isListening
                ? 'Đang thu âm... Hãy đọc to rõ câu mẫu!'
                : 'Bấm Micro để đọc Shadowing'}
          </p>
        </div>

        {errorMessage && (
          <p className="mx-auto mt-4 max-w-lg rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-800">
            {errorMessage}
          </p>
        )}

        {/* Accuracy Evaluation & Word-by-Word Feedback */}
        {evaluation && (
          <div
            className={`mx-auto mt-6 max-w-xl rounded-2xl border-2 p-5 text-left ${
              evaluation.percent >= 80
                ? 'border-emerald-300 bg-emerald-50'
                : evaluation.percent >= 60
                  ? 'border-blue-300 bg-blue-50'
                  : 'border-amber-300 bg-amber-50'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-lg font-extrabold text-slate-900">
                {evaluation.percent >= 80
                  ? 'Chuẩn rồi!'
                  : evaluation.percent >= 60
                    ? 'Khá tốt! Cố thêm chút nữa nhé'
                    : 'Thử lại nhé'}
              </span>
              <span
                className={`rounded-full px-3 py-1 text-sm font-extrabold ${
                  evaluation.percent >= 80
                    ? 'bg-emerald-600 text-white'
                    : evaluation.percent >= 60
                      ? 'bg-blue-600 text-white'
                      : 'bg-amber-600 text-white'
                }`}
              >
                Độ chuẩn: {evaluation.percent}%
              </span>
            </div>

            <p className="mt-2 text-sm text-slate-700">
              App nghe được:{' '}
              <strong className="rounded-lg bg-white px-2 py-0.5 text-slate-900 ring-1 ring-slate-200">
                "{evaluation.bestTranscript}"
              </strong>
            </p>

            {/* Word-by-word match pills */}
            <div className="mt-3 flex flex-wrap gap-1.5">
              {evaluation.wordMatches.map((wm, idx) => (
                <span
                  key={`${wm.word}-${idx}`}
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
      </div>

      {/* Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          disabled={index === 0}
          onClick={() => goTo(index - 1)}
          className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" />
          Câu trước
        </button>

        {!isCompleted && (
          <button
            type="button"
            onClick={onComplete}
            className="text-xs font-semibold text-slate-500 hover:text-blue-700"
          >
            Đánh dấu đã luyện xong Shadowing
          </button>
        )}

        {index + 1 < items.length ? (
          <button
            type="button"
            onClick={() => goTo(index + 1)}
            className="inline-flex h-11 items-center gap-1.5 rounded-xl bg-blue-600 px-5 text-sm font-bold text-white hover:bg-blue-700"
          >
            Câu tiếp theo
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
            Sang Tab 4: Luyện Viết
            <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}
