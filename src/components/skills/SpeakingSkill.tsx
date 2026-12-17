import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Mic,
  MicOff,
  RefreshCw,
  Volume2,
} from 'lucide-react';
import { useSpeechRecognition } from '../../hooks/useSpeechRecognition';
import type { SpeechRate, Topic } from '../../types/learning';
import { speakEnglish, stopSpeaking } from '../../utils/speech';
import { isSpeechMatch } from '../../utils/textMatch';
import { SpeedToggle } from '../SpeedToggle';

interface SpeakingSkillProps {
  topic: Topic;
  showIPA: boolean;
  showVietPhonetic?: boolean;
  speechRate: SpeechRate;
  isCompleted: boolean;
  onSpeechRateChange: (rate: SpeechRate) => void;
  onComplete: () => void;
  onGoNextSkill: () => void;
}

export function SpeakingSkill({
  topic,
  showIPA,
  showVietPhonetic = false,
  speechRate,
  isCompleted,
  onSpeechRateChange,
  onComplete,
  onGoNextSkill,
}: SpeakingSkillProps) {
  const [index, setIndex] = useState(0);
  const [passedIds, setPassedIds] = useState<Set<string>>(() => new Set());
  const [isPlayingSample, setIsPlayingSample] = useState(false);

  const item = topic.items[index];
  const total = topic.items.length;

  const {
    isSupported,
    isListening,
    result,
    errorMessage,
    startListening,
    stopListening,
    clearResult,
  } = useSpeechRecognition((res) => {
    if (isSpeechMatch(res.alternatives, item.english)) {
      setPassedIds((prev) => {
        if (prev.has(item.id)) return prev;
        const next = new Set(prev);
        next.add(item.id);
        if (next.size >= Math.min(5, total)) {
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

  const matched = result ? isSpeechMatch(result.alternatives, item.english) : null;

  const goTo = (nextIndex: number) => {
    if (nextIndex < 0 || nextIndex >= total) return;
    stopListening();
    stopSpeaking();
    setIsPlayingSample(false);
    clearResult();
    setIndex(nextIndex);
  };

  const handlePlaySample = () => {
    stopListening();
    speakEnglish(item.english, {
      rate: speechRate,
      onStart: () => setIsPlayingSample(true),
      onEnd: () => setIsPlayingSample(false),
      onError: () => setIsPlayingSample(false),
    });
  };

  const handleToggleMic = () => {
    if (isListening) {
      stopListening();
    } else {
      stopSpeaking();
      setIsPlayingSample(false);
      startListening();
    }
  };

  return (
    <div className="animate-fade-up space-y-6">
      {/* Browser Support Warning */}
      {!isSupported && (
        <div
          id="speech-unsupported-alert"
          role="alert"
          className="flex items-start gap-3.5 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-950 shadow-xs sm:p-5"
        >
          <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-amber-600" />
          <div className="space-y-1 text-sm sm:text-base">
            <p className="font-bold">Trình duyệt của bạn chưa hỗ trợ nhận diện giọng nói</p>
            <p className="text-amber-900/90">
              Để bấm Micro và luyện nói tự động chấm điểm, vui lòng mở ứng dụng bằng{' '}
              <strong>Google Chrome</strong> hoặc <strong>Microsoft Edge</strong>. Bạn vẫn có thể
              bấm <em>Nghe mẫu</em> và đọc theo phiên âm tiếng Việt bên dưới.
            </p>
          </div>
        </div>
      )}

      {/* Top Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="rounded-full bg-stone-900 px-3 py-1 text-xs font-bold text-white">
            Từ {index + 1} / {total}
          </span>
          <span className="text-sm font-semibold text-emerald-700">
            Đọc chuẩn: {passedIds.size}/{total}
          </span>
        </div>

        <SpeedToggle rate={speechRate} onChange={onSpeechRateChange} />
      </div>

      {/* Main Speaking Card */}
      <div className="rounded-3xl border border-[#E8E2D8] bg-white p-6 text-center shadow-[var(--shadow-card)] sm:p-8">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-stone-400">
            Đọc to từ / câu dưới đây
          </span>
          {passedIds.has(item.id) && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Đã đọc chuẩn
            </span>
          )}
        </div>

        {/* Word Display */}
        <div className="mt-4">
          <h2 className="text-4xl font-extrabold tracking-tight text-stone-900 sm:text-5xl">
            {item.english}
          </h2>

          {/* Prominent Vietnamese Phonetic */}
          {showVietPhonetic && (
            <div className="mt-4 inline-flex flex-col items-center">
              <span className="rounded-2xl border border-amber-200 bg-amber-100/95 px-5 py-2 text-2xl font-extrabold text-amber-900 sm:text-3xl">
                {item.vietPhonetic}
              </span>
            </div>
          )}

          {showIPA && (
            <p className="mt-2.5 font-mono text-base text-stone-500">{item.ipa}</p>
          )}

          <p className="mt-2 text-base font-semibold text-stone-600">{item.meaning}</p>
        </div>

        {/* Sample Audio Button */}
        <div className="mt-5 flex justify-center">
          <button
            id="speaking-sample-btn"
            type="button"
            onClick={handlePlaySample}
            className={`inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-bold transition ${
              isPlayingSample
                ? 'bg-teal-600 text-white'
                : 'bg-teal-50 text-teal-800 hover:bg-teal-100'
            }`}
          >
            <Volume2 className="h-4 w-4" />
            <span>{isPlayingSample ? 'Đang phát mẫu...' : 'Nghe mẫu trước'}</span>
          </button>
        </div>

        {/* Microphone Action Area */}
        <div className="mt-7 flex flex-col items-center">
          <div className="relative flex items-center justify-center">
            {isListening && (
              <span className="animate-mic-ripple pointer-events-none absolute inset-0 rounded-full bg-rose-400/50" />
            )}
            <button
              id="speaking-mic-btn"
              type="button"
              disabled={!isSupported}
              onClick={handleToggleMic}
              aria-label={isListening ? 'Dừng ghi âm' : 'Bấm Micro để đọc theo'}
              className={`relative z-10 flex h-24 w-24 items-center justify-center rounded-full shadow-lg transition-all active:scale-95 disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-stone-400 disabled:shadow-none ${
                isListening
                  ? 'bg-rose-500 text-white hover:bg-rose-600'
                  : 'bg-teal-600 text-white hover:bg-teal-700'
              }`}
            >
              {isSupported ? (
                <Mic className="h-10 w-10" />
              ) : (
                <MicOff className="h-10 w-10" />
              )}
            </button>
          </div>

          <p className="mt-3.5 text-sm font-bold text-stone-700">
            {!isSupported
              ? 'Micro không khả dụng trên trình duyệt này'
              : isListening
                ? 'Đang nghe... Hãy đọc to tiếng Anh nhé!'
                : 'Bấm vào Micro rồi đọc theo'}
          </p>
        </div>

        {/* Error Feedback */}
        {errorMessage && (
          <div className="mx-auto mt-5 max-w-lg rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
            {errorMessage}
          </div>
        )}

        {/* Recognition Result Feedback */}
        {result && matched !== null && (
          <div
            id="speaking-feedback"
            className={`mx-auto mt-6 max-w-lg rounded-2xl border-2 p-4 sm:p-5 ${
              matched
                ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                : 'border-amber-300 bg-amber-50 text-amber-950'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              {matched ? (
                <CheckCircle2 className="h-6 w-6 text-emerald-600" />
              ) : (
                <RefreshCw className="h-5 w-5 text-amber-700" />
              )}
              <span className="text-xl font-extrabold">
                {matched ? 'Chuẩn rồi!' : 'Thử lại nhé'}
              </span>
            </div>

            <p className="mt-2 text-sm font-medium sm:text-base">
              App nghe được:{' '}
              <span className="rounded-lg bg-white/90 px-2.5 py-0.5 font-bold text-stone-900 ring-1 ring-stone-200">
                "{result.transcript}"
              </span>
            </p>

            {!matched && (
              <p className="mt-2 text-xs text-amber-800 sm:text-sm">
                Mẹo: Nghe mẫu ở tốc độ <strong>0.75x</strong> rồi đọc chậm lại
                {showVietPhonetic && (
                  <>
                    {' '}
                    theo phiên âm <strong>{item.vietPhonetic}</strong>
                  </>
                )}{' '}
                nhé.
              </p>
            )}
          </div>
        )}

        {/* Example Reference Footer */}
        <div className="mt-7 border-t border-stone-100 pt-4 text-left">
          <p className="text-xs font-bold uppercase tracking-wider text-stone-400">
            Câu ví dụ tham khảo
          </p>
          <p className="mt-1 text-sm font-semibold text-stone-800 sm:text-base">
            {item.example.english}
            {showVietPhonetic && (
              <>
                {' '}
                <span className="font-normal text-amber-800">({item.example.vietPhonetic})</span>
              </>
            )}{' '}
            — <span className="font-normal text-stone-600">{item.example.meaning}</span>
          </p>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          disabled={index === 0}
          onClick={() => goTo(index - 1)}
          className="inline-flex h-12 items-center gap-2 rounded-2xl border border-stone-200 bg-white px-4 text-sm font-bold text-stone-700 hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-40 sm:px-5"
        >
          <ChevronLeft className="h-5 w-5" />
          <span>Từ trước</span>
        </button>

        {!isCompleted && (
          <button
            type="button"
            onClick={onComplete}
            className="inline-flex h-11 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold text-stone-500 hover:bg-stone-100 hover:text-stone-800"
          >
            Đánh dấu đã luyện xong phần Nói
          </button>
        )}

        {index < total - 1 ? (
          <button
            type="button"
            onClick={() => goTo(index + 1)}
            className="inline-flex h-12 items-center gap-2 rounded-2xl bg-teal-600 px-5 text-sm font-bold text-white hover:bg-teal-700"
          >
            <span>Từ tiếp theo</span>
            <ChevronRight className="h-5 w-5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              onComplete();
              onGoNextSkill();
            }}
            className="inline-flex h-12 items-center gap-2 rounded-2xl bg-emerald-600 px-5 text-sm font-bold text-white hover:bg-emerald-700"
          >
            <span>Sang phần Viết</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </div>

      {isCompleted && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-600" />
            <div>
              <p className="font-bold text-emerald-900">Tuyệt vời! Đã hoàn thành phần Nói</p>
              <p className="text-sm text-emerald-700">
                Bạn có thể tiếp tục luyện thêm các từ còn lại hoặc chuyển sang phần Viết.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onGoNextSkill}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
          >
            <span>Luyện Viết ngay</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
