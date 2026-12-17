import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  Delete,
  GraduationCap,
  HelpCircle,
  Lightbulb,
  Puzzle,
  RotateCcw,
  Volume2,
  XCircle,
} from 'lucide-react';
import { GRAMMAR_LESSONS } from '../data/grammarLessons';
import type { GrammarLesson, SpeechRate } from '../types/learning';
import { speakEnglish, stopSpeaking } from '../utils/speech';
import { buildSentenceWordTiles, isWritingMatch, type WordTile } from '../utils/textMatch';
import { SpeedToggle } from './SpeedToggle';

interface GrammarCenterViewProps {
  completedGrammarIds: string[];
  showIPA: boolean;
  showVietPhonetic: boolean;
  speechRate: SpeechRate;
  onSpeechRateChange: (rate: SpeechRate) => void;
  onMarkGrammarDone: (lessonId: string) => void;
}

type LessonStep = 'theory' | 'build' | 'quiz';

export function GrammarCenterView({
  completedGrammarIds,
  showIPA,
  showVietPhonetic,
  speechRate,
  onSpeechRateChange,
  onMarkGrammarDone,
}: GrammarCenterViewProps) {
  const [activeLessonId, setActiveLessonId] = useState<string>(GRAMMAR_LESSONS[0].id);
  const [step, setStep] = useState<LessonStep>('theory');

  // Step 2: Sentence building state
  const [buildIdx, setBuildIdx] = useState(0);
  const [wordBank, setWordBank] = useState(() =>
    buildSentenceWordTiles(GRAMMAR_LESSONS[0].buildExercises[0].correctSentence)
  );
  const [placedTiles, setPlacedTiles] = useState<WordTile[]>([]);
  const [buildStatus, setBuildStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');

  // Step 3: Grammar quiz state
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizSelected, setQuizSelected] = useState<number | null>(null);
  const [quizCorrectCount, setQuizCorrectCount] = useState(0);
  const [quizDone, setQuizDone] = useState(false);

  const completedSet = new Set(completedGrammarIds);
  const lesson: GrammarLesson =
    GRAMMAR_LESSONS.find((l) => l.id === activeLessonId) ?? GRAMMAR_LESSONS[0];

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const selectLesson = (target: GrammarLesson) => {
    stopSpeaking();
    setActiveLessonId(target.id);
    setStep('theory');
    setBuildIdx(0);
    setWordBank(buildSentenceWordTiles(target.buildExercises[0].correctSentence));
    setPlacedTiles([]);
    setBuildStatus('idle');
    setQuizIdx(0);
    setQuizSelected(null);
    setQuizCorrectCount(0);
    setQuizDone(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const loadBuildExercise = (nextIdx: number) => {
    setBuildIdx(nextIdx);
    setWordBank(buildSentenceWordTiles(lesson.buildExercises[nextIdx].correctSentence));
    setPlacedTiles([]);
    setBuildStatus('idle');
  };

  const doneCount = GRAMMAR_LESSONS.filter((l) => completedSet.has(l.id)).length;
  const progressPct = Math.round((doneCount / GRAMMAR_LESSONS.length) * 100);

  const currentBuild = lesson.buildExercises[buildIdx];
  const currentQuiz = lesson.quizQuestions[quizIdx];
  const nextLesson = GRAMMAR_LESSONS.find((l) => l.order === lesson.order + 1) ?? null;

  return (
    <div className="animate-fade-up mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-8 sm:py-7">
      {/* Header Banner */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
            <GraduationCap className="h-3.5 w-3.5" />
            Giáo trình chuẩn trung tâm · Học từ mất gốc A0
          </span>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Ngữ pháp & Cách ghép câu theo trình tự
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Đi lần lượt từ cấu trúc câu đơn S+V+O, To Be đến Thì Hiện tại đơn, Tiếp diễn, Quá khứ
            đơn và Tương lai.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700">
            Tiến độ: <span className="text-blue-700">{doneCount}/{GRAMMAR_LESSONS.length} bài</span>{' '}
            ({progressPct}%)
          </div>
          <SpeedToggle rate={speechRate} onChange={onSpeechRateChange} />
        </div>
      </div>

      {/* 2-Column Layout: Left Curriculum List + Right Interactive Lesson Studio */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: 8 Ordered Grammar Lessons */}
        <aside className="space-y-2 lg:col-span-4">
          {GRAMMAR_LESSONS.map((item) => {
            const active = item.id === lesson.id;
            const done = completedSet.has(item.id);
            return (
              <button
                key={item.id}
                id={`grammar-lesson-${item.order}`}
                type="button"
                onClick={() => selectLesson(item)}
                className={`flex w-full items-start gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                  active
                    ? 'border-blue-500 bg-[#F0F5FF] shadow-xs ring-1 ring-blue-500/20'
                    : 'border-slate-200/90 bg-white hover:border-blue-300'
                }`}
              >
                <span
                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold ${
                    done
                      ? 'bg-emerald-100 text-emerald-700'
                      : active
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {done ? <CheckCircle2 className="h-4.5 w-4.5" /> : item.order}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-bold text-indigo-700">
                      {item.level}
                    </span>
                    {done && (
                      <span className="text-[11px] font-bold text-emerald-700">Đã học xong</span>
                    )}
                  </div>
                  <p
                    className={`mt-1 text-sm font-bold leading-snug ${
                      active ? 'text-blue-900' : 'text-slate-900'
                    }`}
                  >
                    {item.titleVi}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-slate-400">{item.titleEn}</p>
                </div>
              </button>
            );
          })}
        </aside>

        {/* Right: Active Lesson Studio */}
        <section className="space-y-5 lg:col-span-8">
          {/* Lesson Title & 3-Step Switcher */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-blue-600 px-2.5 py-0.5 text-xs font-extrabold text-white">
                Bài {lesson.order}
              </span>
              <span className="rounded-lg bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700">
                Trình độ {lesson.level}
              </span>
              {completedSet.has(lesson.id) && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Đã hoàn thành
                </span>
              )}
            </div>
            <h2 className="mt-2 text-xl font-extrabold text-slate-900 sm:text-2xl">
              {lesson.titleVi}
            </h2>
            <p className="mt-1 text-sm text-slate-500">{lesson.tagline}</p>

            {/* 3 Steps inside Lesson */}
            <div className="mt-5 grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setStep('theory')}
                className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-bold transition sm:text-sm ${
                  step === 'theory'
                    ? 'border-blue-600 bg-blue-600 text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-300'
                }`}
              >
                <BookOpenCheck className="h-4 w-4" />
                <span>1. Công thức</span>
              </button>
              <button
                type="button"
                onClick={() => setStep('build')}
                className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-bold transition sm:text-sm ${
                  step === 'build'
                    ? 'border-blue-600 bg-blue-600 text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-300'
                }`}
              >
                <Puzzle className="h-4 w-4" />
                <span>2. Ghép câu</span>
              </button>
              <button
                type="button"
                onClick={() => setStep('quiz')}
                className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-bold transition sm:text-sm ${
                  step === 'quiz'
                    ? 'border-indigo-600 bg-indigo-600 text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-300'
                }`}
              >
                <HelpCircle className="h-4 w-4" />
                <span>3. Kiểm tra</span>
              </button>
            </div>
          </div>

          {/* STEP 1: THEORY, FORMULA & EXAMPLES */}
          {step === 'theory' && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6">
                <h3 className="text-base font-extrabold text-slate-900">
                  Hiểu bản chất trong 1 phút
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
                  {lesson.explanationVi}
                </p>

                {/* Color-coded Formula Blocks */}
                <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {lesson.formulaParts.map((part) => (
                    <div
                      key={part.label}
                      className={`rounded-2xl border p-3.5 ${part.colorClass}`}
                    >
                      <span className="block text-[11px] font-bold uppercase tracking-wider opacity-80">
                        {part.label}
                      </span>
                      <span className="mt-1 block text-sm font-extrabold">{part.code}</span>
                    </div>
                  ))}
                </div>

                {/* Vietnamese Tip */}
                <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
                  <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                  <p className="font-medium">{lesson.vietTip}</p>
                </div>
              </div>

              {/* Examples with Audio + Vietnamese Phonetics */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6">
                <h3 className="text-base font-extrabold text-slate-900">
                  Ví dụ mẫu (bấm loa nghe chuẩn Mỹ)
                </h3>
                <div className="mt-3.5 space-y-3">
                  {lesson.examples.map((ex) => (
                    <div
                      key={ex.english}
                      className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-slate-100 bg-slate-50/80 p-4"
                    >
                      <div>
                        <span className="inline-block rounded-md bg-white px-2 py-0.5 text-[11px] font-bold text-slate-600 ring-1 ring-slate-200">
                          {ex.type}
                        </span>
                        <p className="mt-1.5 text-base font-extrabold text-slate-900 sm:text-lg">
                          {ex.english}
                        </p>
                        {showVietPhonetic && (
                          <p className="mt-1 inline-block rounded-lg bg-amber-100 px-2.5 py-0.5 text-sm font-bold text-amber-900">
                            {ex.vietPhonetic}
                          </p>
                        )}
                        {showIPA && (
                          <p className="mt-1 font-mono text-xs text-slate-500">{ex.ipa}</p>
                        )}
                        <p className="mt-1 text-sm text-slate-600">→ {ex.meaning}</p>
                      </div>

                      <button
                        type="button"
                        onClick={() => speakEnglish(ex.english, { rate: speechRate })}
                        className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-blue-50 px-3.5 text-xs font-bold text-blue-700 hover:bg-blue-100"
                      >
                        <Volume2 className="h-4 w-4" />
                        <span>Nghe ({speechRate}x)</span>
                      </button>
                    </div>
                  ))}
                </div>

                <div className="mt-5 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setStep('build')}
                    className="inline-flex h-11 items-center gap-2 rounded-xl bg-blue-600 px-6 text-sm font-bold text-white hover:bg-blue-700"
                  >
                    <span>Sang Bước 2: Thực hành Ghép câu</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: INTERACTIVE SENTENCE BUILDER */}
          {step === 'build' && currentBuild && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[var(--shadow-card)]">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-white">
                  Câu ghép {buildIdx + 1} / {lesson.buildExercises.length}
                </span>
                <button
                  type="button"
                  onClick={() => speakEnglish(currentBuild.correctSentence, { rate: speechRate })}
                  className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-3 py-1 text-blue-700 hover:bg-blue-100"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  Nghe câu gợi ý
                </button>
              </div>

              <div className="mt-4 text-center">
                <p className="text-xs font-bold uppercase text-slate-400">
                  Ghép các mảnh từ bên dưới đúng ngữ pháp
                </p>
                <h3 className="mt-1.5 text-2xl font-extrabold text-slate-900">
                  "{currentBuild.meaningVi}"
                </h3>
                <p className="mt-1.5 text-xs font-medium text-blue-700">
                  Gợi ý cấu trúc: {currentBuild.hintVi}
                </p>
              </div>

              {/* Drop zone */}
              <div className="mt-5 flex min-h-[70px] flex-wrap items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-4">
                {placedTiles.length === 0 ? (
                  <span className="text-xs text-slate-400">
                    Bấm chọn các mảnh từ bên dưới theo đúng trật tự...
                  </span>
                ) : (
                  placedTiles.map((tile, si) => (
                    <button
                      key={tile.id}
                      type="button"
                      disabled={buildStatus === 'correct'}
                      onClick={() => {
                        setBuildStatus('idle');
                        setPlacedTiles((p) => p.filter((_, i) => i !== si));
                      }}
                      className={`rounded-xl border-2 px-3.5 py-2 text-sm font-bold transition ${
                        buildStatus === 'correct'
                          ? 'border-emerald-400 bg-emerald-100 text-emerald-900'
                          : buildStatus === 'wrong'
                            ? 'border-rose-400 bg-rose-100 text-rose-900'
                            : 'border-blue-400 bg-white text-blue-900'
                      }`}
                    >
                      {tile.word}
                    </button>
                  ))
                )}
              </div>

              {/* Word pool */}
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {wordBank.tiles.map((tile) => {
                  const used = placedTiles.some((p) => p.id === tile.id);
                  return (
                    <button
                      key={tile.id}
                      type="button"
                      disabled={used || buildStatus === 'correct'}
                      onClick={() => {
                        setBuildStatus('idle');
                        setPlacedTiles((p) => [...p, tile]);
                      }}
                      className={`rounded-xl border-2 px-4 py-2 text-sm font-bold transition ${
                        used
                          ? 'border-slate-200 bg-slate-100 text-slate-300'
                          : 'border-slate-200 bg-white text-slate-800 hover:border-blue-400'
                      }`}
                    >
                      {tile.word}
                    </button>
                  );
                })}
              </div>

              {buildStatus !== 'correct' && (
                <div className="mt-5 flex justify-center gap-2">
                  <button
                    type="button"
                    disabled={placedTiles.length === 0}
                    onClick={() => {
                      setBuildStatus('idle');
                      setPlacedTiles((p) => p.slice(0, -1));
                    }}
                    className="inline-flex h-10 items-center gap-1 rounded-xl border border-slate-200 px-3 text-xs font-bold text-slate-700 disabled:opacity-40"
                  >
                    <Delete className="h-3.5 w-3.5" />
                    Bỏ 1 từ
                  </button>
                  <button
                    type="button"
                    disabled={placedTiles.length < wordBank.orderedWords.length}
                    onClick={() => {
                      const assembled = placedTiles.map((t) => t.word).join(' ');
                      const ok = isWritingMatch(assembled, currentBuild.correctSentence);
                      setBuildStatus(ok ? 'correct' : 'wrong');
                      if (ok) speakEnglish(currentBuild.correctSentence, { rate: speechRate });
                    }}
                    className="h-10 rounded-xl bg-blue-600 px-5 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-45"
                  >
                    Kiểm tra câu
                  </button>
                </div>
              )}

              {buildStatus !== 'idle' && (
                <div
                  className={`mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 text-sm ${
                    buildStatus === 'correct'
                      ? 'border-emerald-200 bg-emerald-50'
                      : 'border-rose-200 bg-rose-50'
                  }`}
                >
                  <div>
                    <p
                      className={`font-extrabold ${
                        buildStatus === 'correct' ? 'text-emerald-800' : 'text-rose-800'
                      }`}
                    >
                      {buildStatus === 'correct'
                        ? `✓ Chuẩn ngữ pháp! "${currentBuild.correctSentence}"`
                        : `× Chưa đúng — Câu chuẩn: "${currentBuild.correctSentence}"`}
                    </p>
                    <p className="mt-1 text-xs text-slate-700">{currentBuild.explanation}</p>
                  </div>

                  {buildStatus === 'correct' ? (
                    <button
                      type="button"
                      onClick={() => {
                        if (buildIdx + 1 < lesson.buildExercises.length) {
                          loadBuildExercise(buildIdx + 1);
                        } else {
                          setStep('quiz');
                        }
                      }}
                      className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-xs font-bold text-white hover:bg-emerald-700"
                    >
                      <span>
                        {buildIdx + 1 < lesson.buildExercises.length
                          ? 'Câu ghép tiếp'
                          : 'Sang Bước 3: Kiểm tra'}
                      </span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setPlacedTiles([]);
                        setBuildStatus('idle');
                      }}
                      className="inline-flex h-9 items-center gap-1 rounded-xl bg-white px-3 text-xs font-bold text-slate-700 ring-1 ring-slate-200"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Xếp lại
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* STEP 3: QUICK GRAMMAR QUIZ */}
          {step === 'quiz' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[var(--shadow-card)]">
              {quizDone ? (
                <div className="py-4 text-center">
                  <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
                  <h3 className="mt-3 text-2xl font-extrabold text-slate-900">
                    Hoàn thành {lesson.titleVi}!
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">
                    Bạn trả lời đúng{' '}
                    <strong className="text-blue-700">
                      {quizCorrectCount}/{lesson.quizQuestions.length}
                    </strong>{' '}
                    câu ngữ pháp.
                  </p>
                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setQuizIdx(0);
                        setQuizSelected(null);
                        setQuizCorrectCount(0);
                        setQuizDone(false);
                      }}
                      className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 px-4 text-sm font-bold text-slate-700"
                    >
                      <RotateCcw className="h-4 w-4" />
                      Làm lại
                    </button>
                    {nextLesson && (
                      <button
                        type="button"
                        onClick={() => selectLesson(nextLesson)}
                        className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-blue-600 px-5 text-sm font-bold text-white hover:bg-blue-700"
                      >
                        <span>Học tiếp Bài {nextLesson.order}</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div>
                  <span className="rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-bold text-white">
                    Câu hỏi {quizIdx + 1} / {lesson.quizQuestions.length}
                  </span>
                  <h3 className="mt-3 text-lg font-extrabold text-slate-900 sm:text-xl">
                    {currentQuiz.prompt}
                  </h3>

                  <div className="mt-5 space-y-2.5">
                    {currentQuiz.options.map((opt, oi) => {
                      const answered = quizSelected !== null;
                      const isRight = oi === currentQuiz.correctIndex;
                      const isSel = quizSelected === oi;
                      let cls =
                        'border-slate-200 bg-slate-50/70 hover:border-blue-400 text-slate-900';
                      if (answered) {
                        if (isRight) cls = 'border-emerald-500 bg-emerald-50 text-emerald-950';
                        else if (isSel) cls = 'border-rose-400 bg-rose-50 text-rose-950';
                        else cls = 'border-slate-200 opacity-55';
                      }
                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={answered}
                          onClick={() => {
                            setQuizSelected(oi);
                            if (oi === currentQuiz.correctIndex) {
                              setQuizCorrectCount((c) => c + 1);
                            }
                          }}
                          className={`flex w-full items-center justify-between rounded-xl border-2 p-3.5 text-left text-sm font-bold transition ${cls}`}
                        >
                          <span>
                            {['A', 'B', 'C', 'D'][oi]}. {opt}
                          </span>
                          {answered && isRight && (
                            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                          )}
                          {answered && isSel && !isRight && (
                            <XCircle className="h-5 w-5 text-rose-500" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {quizSelected !== null && (
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-200 bg-blue-50/70 p-4 text-sm">
                      <p className="font-medium text-slate-800">{currentQuiz.explanation}</p>
                      <button
                        type="button"
                        onClick={() => {
                          if (quizIdx + 1 < lesson.quizQuestions.length) {
                            setQuizIdx((i) => i + 1);
                            setQuizSelected(null);
                          } else {
                            setQuizDone(true);
                            onMarkGrammarDone(lesson.id);
                          }
                        }}
                        className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-blue-600 px-5 text-xs font-bold text-white hover:bg-blue-700"
                      >
                        <span>
                          {quizIdx + 1 < lesson.quizQuestions.length
                            ? 'Câu tiếp'
                            : 'Hoàn thành bài'}
                        </span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
