import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  Sparkles,
  Sprout,
  Volume2,
  X,
} from 'lucide-react';
import {
  evaluatePlacement,
  PLACEMENT_PROFILES,
  PLACEMENT_QUESTIONS,
} from '../data/placementTest';
import type { NavSection, PlacementResult } from '../types/learning';
import { speakEnglish, stopSpeaking } from '../utils/speech';

interface PlacementTestScreenProps {
  displayName: string;
  canClose?: boolean;
  onClose?: () => void;
  onComplete: (result: PlacementResult, targetSection: NavSection) => void;
}

export function PlacementTestScreen({
  displayName,
  canClose = false,
  onClose,
  onComplete,
}: PlacementTestScreenProps) {
  const [stage, setStage] = useState<'intro' | 'quiz' | 'result'>('intro');
  const [qIdx, setQIdx] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [result, setResult] = useState<PlacementResult | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const currentQ = PLACEMENT_QUESTIONS[qIdx];

  const handlePlayAudio = (text: string) => {
    speakEnglish(text, {
      rate: 0.75,
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
  };

  const handleZeroBeginner = () => {
    const zeroResult = evaluatePlacement(0, PLACEMENT_QUESTIONS.length);
    setResult(zeroResult);
    setStage('result');
  };

  const handlePickOption = (optIdx: number) => {
    if (selectedIdx !== null) return;
    setSelectedIdx(optIdx);
    const isCorrect = optIdx === currentQ.correctIndex;
    const nextCorrect = isCorrect ? correctCount + 1 : correctCount;

    setTimeout(() => {
      stopSpeaking();
      setIsSpeaking(false);
      if (qIdx + 1 < PLACEMENT_QUESTIONS.length) {
        setCorrectCount(nextCorrect);
        setQIdx((i) => i + 1);
        setSelectedIdx(null);
      } else {
        const finalRes = evaluatePlacement(nextCorrect, PLACEMENT_QUESTIONS.length);
        setCorrectCount(nextCorrect);
        setResult(finalRes);
        setStage('result');
      }
    }, 520);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F7F8FC] px-4 py-8 sm:px-6">
      <div className="animate-fade-up relative w-full max-w-2xl rounded-3xl border border-slate-200 bg-white p-6 shadow-xl sm:p-8">
        {canClose && onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng kiểm tra xếp lớp"
            className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        )}

        {/* STAGE 1: INTRO */}
        {stage === 'intro' && (
          <div className="text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-md">
              <GraduationCap className="h-9 w-9" />
            </div>

            <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
              <Sparkles className="h-3.5 w-3.5" />
              Kiểm tra đầu vào miễn phí · 2 phút
            </span>

            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Chào {displayName}! Kiểm tra nhanh trình độ tiếng Anh của bạn nhé
            </h1>
            <p className="mx-auto mt-2.5 max-w-lg text-sm leading-relaxed text-slate-600 sm:text-base">
              Bài test 8 câu giúp hệ thống xếp lớp chuẩn như trung tâm: nếu bạn mới bắt đầu từ con
              số 0, app sẽ dạy bài bản từ <strong>cách ghép câu, To Be, Hiện tại đơn, Quá khứ đơn</strong> và bật sẵn đọc chậm <strong>0.75x</strong>.
            </p>

            <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                id="placement-start-test-btn"
                type="button"
                onClick={() => setStage('quiz')}
                className="flex flex-col items-center justify-center gap-1.5 rounded-2xl bg-blue-600 p-5 text-white shadow-md transition hover:bg-blue-700"
              >
                <span className="inline-flex items-center gap-2 text-base font-extrabold">
                  <span>Làm bài Test 8 câu</span>
                  <ArrowRight className="h-4.5 w-4.5" />
                </span>
                <span className="text-xs text-blue-100">
                  Đánh giá Từ vựng, Ngữ pháp & Nghe hiểu
                </span>
              </button>

              <button
                id="placement-zero-btn"
                type="button"
                onClick={handleZeroBeginner}
                className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-slate-200 bg-slate-50 p-5 text-slate-800 transition hover:border-blue-400 hover:bg-blue-50/40"
              >
                <span className="inline-flex items-center gap-2 text-base font-extrabold text-slate-900">
                  <Sprout className="h-5 w-5 text-emerald-600" />
                  <span>Tôi chưa biết gì (A0)</span>
                </span>
                <span className="text-xs text-slate-500">
                  Bỏ qua test & bắt đầu từ Ngữ pháp căn bản
                </span>
              </button>
            </div>
          </div>
        )}

        {/* STAGE 2: 8-QUESTION QUIZ */}
        {stage === 'quiz' && currentQ && (
          <div>
            <div className="mb-5">
              <div className="mb-2 flex items-center justify-between text-xs font-bold">
                <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-blue-700">
                  Câu {qIdx + 1} / {PLACEMENT_QUESTIONS.length} · {currentQ.skillLabel}
                </span>
                <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-indigo-700">
                  Mức {currentQ.levelTag}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-blue-600 transition-all duration-300"
                  style={{ width: `${((qIdx + 1) / PLACEMENT_QUESTIONS.length) * 100}%` }}
                />
              </div>
            </div>

            <div className="text-center">
              <h2 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
                {currentQ.prompt}
              </h2>
              {currentQ.subPrompt && (
                <p className="mt-1.5 text-sm text-slate-500">{currentQ.subPrompt}</p>
              )}

              {currentQ.audioText && (
                <button
                  type="button"
                  onClick={() => handlePlayAudio(currentQ.audioText!)}
                  className={`mt-4 inline-flex h-14 items-center gap-2.5 rounded-2xl px-6 text-sm font-bold text-white shadow-sm transition ${
                    isSpeaking ? 'bg-indigo-700 ring-4 ring-indigo-100' : 'bg-blue-600 hover:bg-blue-700'
                  }`}
                >
                  <Volume2 className="h-5 w-5" />
                  <span>{isSpeaking ? 'Đang đọc...' : 'Bấm để nghe (0.75x)'}</span>
                </button>
              )}
            </div>

            <div className="mt-6 space-y-2.5">
              {currentQ.options.map((opt, oi) => {
                const isPicked = selectedIdx === oi;
                const isCorrect = oi === currentQ.correctIndex;
                let cls =
                  'border-slate-200 bg-slate-50/70 text-slate-900 hover:border-blue-400 hover:bg-blue-50/40';
                if (selectedIdx !== null) {
                  if (isCorrect) cls = 'border-emerald-500 bg-emerald-50 text-emerald-950';
                  else if (isPicked) cls = 'border-rose-400 bg-rose-50 text-rose-950';
                  else cls = 'border-slate-200 opacity-55';
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={selectedIdx !== null}
                    onClick={() => handlePickOption(oi)}
                    className={`flex w-full items-center justify-between rounded-2xl border-2 px-4 py-3.5 text-left text-sm font-bold transition sm:text-base ${cls}`}
                  >
                    <span>
                      {['A', 'B', 'C', 'D'][oi]}. {opt}
                    </span>
                    {selectedIdx !== null && isCorrect && (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={handleZeroBeginner}
                className="text-xs font-semibold text-slate-400 hover:text-blue-600"
              >
                Câu hỏi hơi khó? Bấm để xếp lớp A0 từ đầu →
              </button>
            </div>
          </div>
        )}

        {/* STAGE 3: RESULT & RECOMMENDED CENTER PLAN */}
        {stage === 'result' && result && (() => {
          const profile = PLACEMENT_PROFILES[result.level];
          return (
            <div className="text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                <Award className="h-9 w-9" />
              </div>

              <span className="mt-4 inline-block rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1 text-xs font-extrabold text-indigo-700">
                {profile.badge} · Đúng {result.score}/{result.total} câu
              </span>

              <h2 className="mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                {profile.title}
              </h2>
              <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-slate-600">
                {profile.description}
              </p>

              <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50/80 p-5 text-left">
                <p className="text-xs font-extrabold uppercase tracking-wider text-blue-700">
                  Lộ trình đề xuất dành riêng cho bạn
                </p>
                <ul className="mt-3 space-y-2 text-sm text-slate-700">
                  {profile.planBullets.map((b) => (
                    <li key={b} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <button
                  id="placement-go-grammar-btn"
                  type="button"
                  onClick={() => onComplete(result, 'grammar-center')}
                  className="inline-flex h-12 items-center gap-2 rounded-2xl bg-blue-600 px-6 text-sm font-extrabold text-white shadow-sm hover:bg-blue-700"
                >
                  <BookOpen className="h-4.5 w-4.5" />
                  <span>Học Ngữ pháp & Ghép câu ngay</span>
                </button>

                <button
                  id="placement-go-roadmap-btn"
                  type="button"
                  onClick={() => onComplete(result, 'roadmap-6m')}
                  className="inline-flex h-12 items-center gap-2 rounded-2xl border border-slate-200 bg-white px-6 text-sm font-bold text-slate-700 hover:border-blue-300 hover:text-blue-700"
                >
                  <span>Vào Lộ trình 6 tháng</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
}
