import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Mic,
  MicOff,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { ROLEPLAY_SCENARIOS } from '../data/roleplays';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import type { RoleplayOption, SpeechRate } from '../types/learning';
import { speakEnglish, stopSpeaking } from '../utils/speech';
import { isSpeechMatch } from '../utils/textMatch';
import { SpeedToggle } from './SpeedToggle';

interface AiSpeakingViewProps {
  showIPA: boolean;
  showVietPhonetic: boolean;
  speechRate: SpeechRate;
  onSpeechRateChange: (rate: SpeechRate) => void;
}

export function AiSpeakingView({
  showIPA,
  showVietPhonetic,
  speechRate,
  onSpeechRateChange,
}: AiSpeakingViewProps) {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [turnIdx, setTurnIdx] = useState(0);
  const [pickedOpt, setPickedOpt] = useState<RoleplayOption | null>(null);
  const [finished, setFinished] = useState(false);

  const scenario = ROLEPLAY_SCENARIOS[scenarioIdx];
  const turn = scenario.turns[turnIdx];
  const targetAnswer = turn.options.find((o) => o.isCorrect) ?? turn.options[0];

  const {
    isSupported: micSupported,
    isListening,
    result,
    errorMessage,
    startListening,
    stopListening,
    clearResult,
  } = useSpeechRecognition((res) => {
    if (isSpeechMatch(res.alternatives, targetAnswer.english)) {
      setPickedOpt(targetAnswer);
    }
  });

  useEffect(() => {
    return () => {
      stopSpeaking();
      stopListening();
    };
  }, [stopListening]);

  const selectScenario = (idx: number) => {
    stopSpeaking();
    stopListening();
    clearResult();
    setScenarioIdx(idx);
    setTurnIdx(0);
    setPickedOpt(null);
    setFinished(false);
  };

  const micMatched = result ? isSpeechMatch(result.alternatives, targetAnswer.english) : null;

  return (
    <div className="animate-fade-up mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-8 sm:py-7">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Trợ lý AI Luyện nói · Hội thoại thực tế</span>
          </div>
          <h1 className="mt-2 text-2xl font-extrabold text-slate-900">
            Luyện phản xạ nói theo tình huống
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Nghe trợ lý AI nói tiếng Anh, sau đó bấm chọn câu trả lời hoặc bấm Micro để nói trực
            tiếp.
          </p>
        </div>
        <SpeedToggle rate={speechRate} onChange={onSpeechRateChange} />
      </div>

      {/* Scenario Switcher */}
      <div className="flex flex-wrap gap-2">
        {ROLEPLAY_SCENARIOS.map((sc, i) => (
          <button
            key={sc.id}
            type="button"
            onClick={() => selectScenario(i)}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
              i === scenarioIdx
                ? 'bg-blue-600 text-white shadow-xs'
                : 'border border-slate-200 bg-white text-slate-700 hover:border-blue-300'
            }`}
          >
            {sc.title}
          </button>
        ))}
      </div>

      {!micSupported && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <p>
            Trình duyệt hiện tại chưa hỗ trợ Micro nhận diện giọng nói. Hãy mở bằng{' '}
            <strong>Google Chrome</strong> hoặc <strong>Microsoft Edge</strong> để nói trực tiếp,
            hoặc bấm chọn câu trả lời bên dưới để luyện phản xạ.
          </p>
        </div>
      )}

      {finished ? (
        <div className="rounded-2xl border border-emerald-200 bg-white p-8 text-center shadow-[var(--shadow-card)]">
          <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
          <h2 className="mt-3 text-2xl font-extrabold text-slate-900">
            Hoàn thành hội thoại: {scenario.title}!
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Bạn đã phản xạ xong tất cả các lượt nói trong tình huống này.
          </p>
          <button
            type="button"
            onClick={() => selectScenario(scenarioIdx)}
            className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-bold text-white hover:bg-blue-700"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Luyện lại hội thoại này</span>
          </button>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[var(--shadow-card)] sm:p-7">
          <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">{scenario.title}</h2>
              <p className="text-xs text-slate-500">{scenario.subtitle}</p>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
              Lượt {turnIdx + 1} / {scenario.turns.length}
            </span>
          </div>

          {/* AI Partner Speech Bubble */}
          <div className="flex items-start justify-between gap-3 rounded-2xl border border-blue-200/80 bg-[#F0F5FF] p-4 sm:p-5">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-blue-700">
                {turn.speakerName} (AI) nói:
              </span>
              <p className="mt-1 text-xl font-extrabold text-slate-900">"{turn.partnerEnglish}"</p>
              {showVietPhonetic && (
                <p className="mt-2 inline-block rounded-lg bg-amber-100 px-2.5 py-0.5 text-sm font-extrabold text-amber-900">
                  {turn.partnerVietPhonetic}
                </p>
              )}
              {showIPA && (
                <p className="mt-1 font-mono text-xs text-slate-500">{turn.partnerIpa}</p>
              )}
              <p className="mt-1.5 text-sm text-slate-600">→ {turn.partnerMeaning}</p>
            </div>

            <button
              type="button"
              onClick={() => speakEnglish(turn.partnerEnglish, { rate: speechRate })}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white shadow-xs hover:bg-blue-700"
              aria-label="Nghe trợ lý AI nói"
            >
              <Volume2 className="h-5 w-5" />
            </button>
          </div>

          {/* Learner Reply Options + Mic */}
          <div className="mt-6">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-bold text-slate-800">{turn.promptVi}</p>
              <button
                type="button"
                disabled={!micSupported}
                onClick={() => {
                  if (isListening) stopListening();
                  else {
                    stopSpeaking();
                    startListening();
                  }
                }}
                className={`inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-bold text-white transition disabled:bg-slate-200 disabled:text-slate-400 ${
                  isListening ? 'bg-rose-500' : 'bg-indigo-600 hover:bg-indigo-700'
                }`}
              >
                {micSupported ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
                <span>{isListening ? 'Đang nghe bạn nói...' : 'Nói bằng Micro'}</span>
              </button>
            </div>

            {errorMessage && (
              <p className="mb-3 rounded-xl bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700">
                {errorMessage}
              </p>
            )}

            {result && micMatched !== null && (
              <div
                className={`mb-4 rounded-xl border p-3 text-sm ${
                  micMatched
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                    : 'border-amber-200 bg-amber-50 text-amber-900'
                }`}
              >
                <strong>{micMatched ? 'Chuẩn rồi!' : 'Thử lại nhé'}</strong> — App nghe được:{' '}
                <em>"{result.transcript}"</em>
              </div>
            )}

            <div className="space-y-3">
              {turn.options.map((opt) => {
                const isPicked = pickedOpt?.english === opt.english;
                const cls = isPicked
                  ? opt.isCorrect
                    ? 'border-emerald-500 bg-emerald-50'
                    : 'border-rose-400 bg-rose-50'
                  : 'border-slate-200 bg-slate-50/70 hover:border-blue-400 hover:bg-blue-50/40';
                return (
                  <button
                    key={opt.english}
                    type="button"
                    onClick={() => {
                      setPickedOpt(opt);
                      if (opt.isCorrect) speakEnglish(opt.english, { rate: speechRate });
                    }}
                    className={`w-full rounded-2xl border-2 p-4 text-left transition ${cls}`}
                  >
                    <p className="text-base font-extrabold text-slate-900">{opt.english}</p>
                    {showVietPhonetic && (
                      <p className="mt-1 inline-block rounded-lg bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-900">
                        {opt.vietPhonetic}
                      </p>
                    )}
                    {showIPA && <p className="mt-1 font-mono text-xs text-slate-500">{opt.ipa}</p>}
                    <p className="mt-1 text-sm text-slate-600">{opt.meaning}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {pickedOpt && (
            <div
              className={`mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 ${
                pickedOpt.isCorrect
                  ? 'border-emerald-200 bg-emerald-50'
                  : 'border-amber-200 bg-amber-50'
              }`}
            >
              <p className="text-sm font-bold text-slate-800">{pickedOpt.feedback}</p>
              {pickedOpt.isCorrect && (
                <button
                  type="button"
                  onClick={() => {
                    stopSpeaking();
                    clearResult();
                    setPickedOpt(null);
                    if (turnIdx + 1 < scenario.turns.length) {
                      setTurnIdx((i) => i + 1);
                    } else {
                      setFinished(true);
                    }
                  }}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-emerald-600 px-5 text-sm font-bold text-white hover:bg-emerald-700"
                >
                  <span>{turnIdx + 1 < scenario.turns.length ? 'Lượt tiếp theo' : 'Hoàn thành'}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
