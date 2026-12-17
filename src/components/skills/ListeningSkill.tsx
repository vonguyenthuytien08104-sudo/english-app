import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  Trophy,
  Volume2,
  XCircle,
} from 'lucide-react';
import type { SpeechRate, Topic, VocabItem } from '../../types/learning';
import { isSpeechSynthesisSupported, speakEnglish, stopSpeaking } from '../../utils/speech';
import { shuffleArray } from '../../utils/textMatch';
import { SpeedToggle } from '../SpeedToggle';

interface ListeningSkillProps {
  topic: Topic;
  showIPA: boolean;
  showVietPhonetic?: boolean;
  speechRate: SpeechRate;
  onSpeechRateChange: (rate: SpeechRate) => void;
  onComplete: () => void;
  onGoNextSkill: () => void;
}

interface QuizQuestion {
  target: VocabItem;
  options: VocabItem[];
}

function buildQuestions(items: VocabItem[]): QuizQuestion[] {
  const ordered = shuffleArray(items);
  return ordered.map((target) => {
    const distractors = shuffleArray(items.filter((x) => x.id !== target.id)).slice(0, 3);
    return {
      target,
      options: shuffleArray([target, ...distractors]),
    };
  });
}

export function ListeningSkill({
  topic,
  showIPA,
  showVietPhonetic = false,
  speechRate,
  onSpeechRateChange,
  onComplete,
  onGoNextSkill,
}: ListeningSkillProps) {
  const speechSupported = isSpeechSynthesisSupported();
  const [questions, setQuestions] = useState<QuizQuestion[]>(() => buildQuestions(topic.items));

  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [finished, setFinished] = useState(false);

  const currentQuestion = questions[currentIdx];

  const playCurrentAudio = useCallback(
    (text: string) => {
      speakEnglish(text, {
        rate: speechRate,
        onStart: () => setIsPlaying(true),
        onEnd: () => setIsPlaying(false),
        onError: () => setIsPlaying(false),
      });
    },
    [speechRate]
  );

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const handleSelectOption = (option: VocabItem) => {
    if (selectedId !== null) return;
    setSelectedId(option.id);
    if (option.id === currentQuestion.target.id) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    stopSpeaking();
    setIsPlaying(false);
    if (currentIdx + 1 < questions.length) {
      const nextIdx = currentIdx + 1;
      setCurrentIdx(nextIdx);
      setSelectedId(null);
      // Play next question automatically after user click
      playCurrentAudio(questions[nextIdx].target.english);
    } else {
      setFinished(true);
      onComplete();
    }
  };

  const handleRestart = () => {
    stopSpeaking();
    setIsPlaying(false);
    setQuestions(buildQuestions(topic.items));
    setCurrentIdx(0);
    setSelectedId(null);
    setScore(0);
    setFinished(false);
  };

  if (finished) {
    const accuracy = Math.round((score / questions.length) * 100);
    return (
      <div className="animate-fade-up rounded-3xl border border-[#E8E2D8] bg-white p-6 text-center shadow-[var(--shadow-card)] sm:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
          <Trophy className="h-8 w-8" />
        </div>
        <h2 className="mt-4 text-2xl font-extrabold text-stone-900 sm:text-3xl">
          Hoàn thành phần Nghe!
        </h2>
        <p className="mt-2 text-base text-stone-600">
          Bạn trả lời đúng{' '}
          <span className="font-extrabold text-teal-700">
            {score}/{questions.length}
          </span>{' '}
          câu ({accuracy}%) trong chủ đề {topic.titleVi}.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex h-12 items-center gap-2 rounded-2xl border border-stone-200 bg-white px-5 text-sm font-bold text-stone-700 hover:bg-stone-50"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Nghe lại lượt mới</span>
          </button>
          <button
            type="button"
            onClick={onGoNextSkill}
            className="inline-flex h-12 items-center gap-2 rounded-2xl bg-teal-600 px-6 text-sm font-bold text-white hover:bg-teal-700"
          >
            <span>Chuyển sang phần Nói</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  const isAnswered = selectedId !== null;
  const isCorrect = selectedId === currentQuestion.target.id;

  return (
    <div className="animate-fade-up space-y-6">
      {!speechSupported && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <p>
            Trình duyệt hiện tại không hỗ trợ đọc âm thanh (SpeechSynthesis). Bạn nên dùng Google
            Chrome, Microsoft Edge hoặc Safari để nghe phát âm tiếng Anh chuẩn.
          </p>
        </div>
      )}

      {/* Top Status & Speed */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="rounded-full bg-stone-900 px-3 py-1 text-xs font-bold text-white">
            Câu {currentIdx + 1} / {questions.length}
          </span>
          <span className="text-sm font-semibold text-emerald-700">Đúng: {score}</span>
        </div>

        <SpeedToggle rate={speechRate} onChange={onSpeechRateChange} />
      </div>

      {/* Audio Prompt Card */}
      <div className="rounded-3xl border border-[#E8E2D8] bg-white p-6 text-center shadow-[var(--shadow-card)] sm:p-8">
        <p className="text-sm font-semibold text-stone-500">
          Nghe âm thanh tiếng Anh rồi chọn đáp án đúng bên dưới
        </p>

        <div className="mt-5 flex flex-col items-center justify-center gap-3">
          <button
            id="listening-play-btn"
            type="button"
            onClick={() => playCurrentAudio(currentQuestion.target.english)}
            className={`inline-flex h-20 w-20 items-center justify-center rounded-full shadow-md transition-all active:scale-95 ${
              isPlaying
                ? 'bg-teal-700 text-white ring-8 ring-teal-100'
                : 'bg-teal-600 text-white hover:bg-teal-700 hover:shadow-lg'
            }`}
            aria-label="Phát âm thanh câu hỏi"
          >
            {isPlaying ? (
              <div className="flex h-7 items-end gap-1">
                <span className="animate-wave-1 h-full w-1.5 rounded-full bg-white" />
                <span className="animate-wave-2 h-full w-1.5 rounded-full bg-white" />
                <span className="animate-wave-3 h-full w-1.5 rounded-full bg-white" />
                <span className="animate-wave-4 h-full w-1.5 rounded-full bg-white" />
              </div>
            ) : (
              <Volume2 className="h-9 w-9" />
            )}
          </button>

          <button
            type="button"
            onClick={() => playCurrentAudio(currentQuestion.target.english)}
            className="text-sm font-bold text-teal-700 hover:text-teal-800"
          >
            {isPlaying ? 'Đang phát âm (en-US)...' : 'Bấm để nghe / Nghe lại'}
          </button>
        </div>

        {/* 4 Answer Choices */}
        <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {currentQuestion.options.map((option, idx) => {
            const letter = ['A', 'B', 'C', 'D'][idx];
            const isSelected = selectedId === option.id;
            const isRightOption = option.id === currentQuestion.target.id;

            let cardStyle =
              'border-stone-200 bg-stone-50/70 hover:border-teal-400 hover:bg-teal-50/40 text-stone-900';

            if (isAnswered) {
              if (isRightOption) {
                cardStyle = 'border-emerald-500 bg-emerald-50 text-emerald-950 ring-1 ring-emerald-400';
              } else if (isSelected && !isRightOption) {
                cardStyle = 'border-rose-400 bg-rose-50 text-rose-950';
              } else {
                cardStyle = 'border-stone-200 bg-stone-50/40 text-stone-400 opacity-65';
              }
            }

            return (
              <button
                key={option.id}
                id={`listening-option-${idx}`}
                type="button"
                disabled={isAnswered}
                onClick={() => handleSelectOption(option)}
                className={`flex items-center justify-between gap-3 rounded-2xl border-2 p-4 text-left transition-all ${cardStyle}`}
              >
                <div className="flex items-center gap-3.5">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold ${
                      isAnswered && isRightOption
                        ? 'bg-emerald-600 text-white'
                        : isAnswered && isSelected
                          ? 'bg-rose-500 text-white'
                          : 'bg-white text-stone-700 shadow-xs ring-1 ring-stone-200'
                    }`}
                  >
                    {letter}
                  </span>
                  <div>
                    <span className="block text-lg font-bold">{option.english}</span>
                    <span className="block text-sm font-medium opacity-80">{option.meaning}</span>
                  </div>
                </div>

                {isAnswered && isRightOption && (
                  <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-600" />
                )}
                {isAnswered && isSelected && !isRightOption && (
                  <XCircle className="h-6 w-6 shrink-0 text-rose-500" />
                )}
              </button>
            );
          })}
        </div>

        {/* Immediate Feedback & Full Pronunciation Details */}
        {isAnswered && (
          <div
            className={`mt-6 rounded-2xl border p-4 text-left sm:p-5 ${
              isCorrect
                ? 'border-emerald-200 bg-emerald-50/80'
                : 'border-amber-200 bg-amber-50/80'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p
                  className={`text-base font-extrabold ${
                    isCorrect ? 'text-emerald-800' : 'text-amber-900'
                  }`}
                >
                  {isCorrect ? 'Chính xác rồi!' : 'Chưa đúng — xem lại cách đọc nhé:'}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className="text-lg font-extrabold text-stone-900">
                    {currentQuestion.target.english}
                  </span>
                  {showVietPhonetic && (
                    <span className="rounded-lg bg-amber-100 px-2.5 py-0.5 text-base font-bold text-amber-900 ring-1 ring-amber-200">
                      {currentQuestion.target.vietPhonetic}
                    </span>
                  )}
                  {showIPA && (
                    <span className="font-mono text-sm text-stone-500">
                      {currentQuestion.target.ipa}
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-sm text-stone-700">
                  Ví dụ: <strong>{currentQuestion.target.example.english}</strong>
                  {showVietPhonetic && (
                    <>
                      {' '}
                      (
                      <span className="font-medium text-amber-900">
                        {currentQuestion.target.example.vietPhonetic}
                      </span>
                      )
                    </>
                  )}{' '}
                  — {currentQuestion.target.example.meaning}
                </p>
              </div>

              <button
                id="listening-next-btn"
                type="button"
                onClick={handleNext}
                className="inline-flex h-12 items-center gap-2 rounded-2xl bg-teal-600 px-5 text-sm font-bold text-white hover:bg-teal-700"
              >
                <span>{currentIdx + 1 < questions.length ? 'Câu tiếp theo' : 'Xem kết quả'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
