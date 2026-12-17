import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  CheckCircle2,
  Mic,
  MicOff,
  RotateCcw,
  Volume2,
  XCircle,
} from 'lucide-react';
import { ALL_WEEKS } from '../data/curriculum';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import type { SpeechRate, VocabItem, WeekUnit } from '../types/learning';
import { speakEnglish, stopSpeaking } from '../utils/speech';
import {
  buildBlankExercise,
  buildSentenceWordTiles,
  isWritingMatch,
  scoreSpeechAccuracy,
  shuffleArray,
  type WordTile,
} from '../utils/textMatch';
import { SpeedToggle } from './SpeedToggle';

interface WeeklyQuizPanelProps {
  week: WeekUnit;
  hasNextWeek: boolean;
  bestScore: number | null;
  showIPA: boolean;
  showVietPhonetic: boolean;
  speechRate: SpeechRate;
  onSpeechRateChange: (rate: SpeechRate) => void;
  onSubmitScore: (score: number) => void;
  onGoNextWeek: () => void;
}

type QuestionKind =
  | 'read-meaning'
  | 'listen-mcq'
  | 'listen-blank'
  | 'speak'
  | 'write-builder'
  | 'write-type';

type SkillGroup = 'reading' | 'listening' | 'speaking' | 'writing';

interface TestQuestion {
  id: string;
  skill: SkillGroup;
  kind: QuestionKind;
  target: VocabItem;
  options: VocabItem[];
  blank?: { before: string; answer: string; after: string };
  wordTiles?: { orderedWords: string[]; tiles: WordTile[] };
}

const GLOBAL_POOL: VocabItem[] = ALL_WEEKS.slice(0, 8).flatMap((w) => w.items);

function build10QuestionTest(items: VocabItem[]): TestQuestion[] {
  const source = shuffleArray(items);
  const pick = (i: number) => source[i % source.length];

  const makeOptions = (target: VocabItem) => {
    const localOthers = items.filter((x) => x.id !== target.id);
    const pool =
      localOthers.length >= 3
        ? localOthers
        : GLOBAL_POOL.filter((x) => x.english !== target.english);
    return shuffleArray([target, ...shuffleArray(pool).slice(0, 3)]);
  };

  // Exact 10-question blueprint (10 pts each = 100 pts):
  // 3 Reading + 3 Listening + 2 Speaking + 2 Writing
  const blueprint: Array<{ skill: SkillGroup; kind: QuestionKind }> = [
    { skill: 'reading', kind: 'read-meaning' },
    { skill: 'reading', kind: 'read-meaning' },
    { skill: 'reading', kind: 'read-meaning' },
    { skill: 'listening', kind: 'listen-mcq' },
    { skill: 'listening', kind: 'listen-mcq' },
    { skill: 'listening', kind: 'listen-blank' },
    { skill: 'speaking', kind: 'speak' },
    { skill: 'speaking', kind: 'speak' },
    { skill: 'writing', kind: 'write-builder' },
    { skill: 'writing', kind: 'write-type' },
  ];

  return blueprint.map((bp, i) => {
    const target = pick(i);
    return {
      id: `q-${i + 1}-${target.id}`,
      skill: bp.skill,
      kind: bp.kind,
      target,
      options: makeOptions(target),
      blank:
        bp.kind === 'listen-blank'
          ? buildBlankExercise(target.example.english, target.english)
          : undefined,
      wordTiles:
        bp.kind === 'write-builder'
          ? buildSentenceWordTiles(target.example.english)
          : undefined,
    };
  });
}

const SKILL_BADGE: Record<SkillGroup, { label: string; color: string }> = {
  reading: { label: 'Phần Đọc', color: 'bg-blue-50 text-blue-700' },
  listening: { label: 'Phần Nghe', color: 'bg-indigo-50 text-indigo-700' },
  speaking: { label: 'Phần Nói', color: 'bg-purple-50 text-purple-700' },
  writing: { label: 'Phần Viết', color: 'bg-emerald-50 text-emerald-700' },
};

export function WeeklyQuizPanel({
  week,
  hasNextWeek,
  bestScore,
  showIPA,
  showVietPhonetic,
  speechRate,
  onSpeechRateChange,
  onSubmitScore,
  onGoNextWeek,
}: WeeklyQuizPanelProps) {
  const [questions, setQuestions] = useState<TestQuestion[]>(() =>
    build10QuestionTest(week.items)
  );
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, boolean>>({});
  const [locked, setLocked] = useState(false);
  const [selectedOptId, setSelectedOptId] = useState<string | null>(null);
  const [textInput, setTextInput] = useState('');
  const [placedTiles, setPlacedTiles] = useState<WordTile[]>([]);
  const [speakFallbackMcq, setSpeakFallbackMcq] = useState(false);
  const [speakFeedback, setSpeakFeedback] = useState<{
    percent: number;
    transcript: string;
    passed: boolean;
  } | null>(null);

  const [finished, setFinished] = useState(false);
  const [finalScore, setFinalScore] = useState(0);

  const q = questions[idx];

  const {
    isSupported: micSupported,
    isListening: micListening,
    errorMessage: micError,
    startListening,
    stopListening,
    clearResult,
  } = useSpeechRecognition((res) => {
    if (locked || !q) return;
    const evalRes = scoreSpeechAccuracy(res.alternatives, q.target.english);
    const passed = evalRes.percent >= 70;
    setSpeakFeedback({
      percent: evalRes.percent,
      transcript: evalRes.bestTranscript,
      passed,
    });
    setAnswers((prev) => ({ ...prev, [idx]: passed }));
    setLocked(true);
  });

  useEffect(() => {
    return () => {
      stopSpeaking();
      stopListening();
    };
  }, [stopListening]);

  const recordOutcome = (ok: boolean) => {
    setAnswers((prev) => ({ ...prev, [idx]: ok }));
    setLocked(true);
  };

  const handleNext = () => {
    stopSpeaking();
    stopListening();
    clearResult();

    if (idx + 1 < questions.length) {
      const nextIdx = idx + 1;
      setIdx(nextIdx);
      setLocked(false);
      setSelectedOptId(null);
      setTextInput('');
      setPlacedTiles([]);
      setSpeakFallbackMcq(false);
      setSpeakFeedback(null);

      const nextQ = questions[nextIdx];
      if (nextQ.kind === 'listen-mcq') {
        speakEnglish(nextQ.target.english, { rate: speechRate });
      } else if (nextQ.kind === 'listen-blank') {
        speakEnglish(nextQ.target.example.english, { rate: speechRate });
      }
    } else {
      const correctTotal = Object.values(answers).filter(Boolean).length;
      const score = Math.round((correctTotal / questions.length) * 100);
      setFinalScore(score);
      setFinished(true);
      onSubmitScore(score);
    }
  };

  const handleRestart = () => {
    stopSpeaking();
    stopListening();
    clearResult();
    setQuestions(build10QuestionTest(week.items));
    setIdx(0);
    setAnswers({});
    setLocked(false);
    setSelectedOptId(null);
    setTextInput('');
    setPlacedTiles([]);
    setSpeakFallbackMcq(false);
    setSpeakFeedback(null);
    setFinished(false);
    setFinalScore(0);
  };

  if (finished) {
    const passed = finalScore >= 70;
    const skillStats = (['reading', 'listening', 'speaking', 'writing'] as SkillGroup[]).map(
      (sk) => {
        const indices = questions
          .map((item, i) => (item.skill === sk ? i : -1))
          .filter((i) => i >= 0);
        const right = indices.filter((i) => answers[i]).length;
        return { skill: sk, right, total: indices.length };
      }
    );

    return (
      <div className="animate-fade-up rounded-2xl border border-slate-200 bg-white p-7 text-center shadow-[var(--shadow-card)] sm:p-10">
        <div
          className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl ${
            passed ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
          }`}
        >
          <Award className="h-9 w-9" />
        </div>

        <h2 className="mt-4 text-2xl font-extrabold text-slate-900 sm:text-3xl">
          {passed
            ? `Chúc mừng! Bạn đã đạt Tuần ${week.weekNumber}`
            : 'Chưa đạt mốc 70 điểm — Thử lại nhé!'}
        </h2>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <span
            className={`rounded-2xl px-5 py-2 text-2xl font-extrabold ${
              passed
                ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                : 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
            }`}
          >
            {finalScore} / 100 điểm
          </span>
          <span className="text-sm font-medium text-slate-500">
            Điểm tốt nhất: <strong>{Math.max(bestScore ?? 0, finalScore)}</strong>
          </span>
        </div>

        {/* 4-Skill Score Breakdown */}
        <div className="mx-auto mt-6 grid max-w-lg grid-cols-2 gap-2.5 sm:grid-cols-4">
          {skillStats.map((st) => (
            <div
              key={st.skill}
              className="rounded-xl border border-slate-200/80 bg-slate-50 p-3 text-center"
            >
              <p className="text-xs font-bold text-slate-500">{SKILL_BADGE[st.skill].label}</p>
              <p className="mt-1 text-lg font-extrabold text-slate-900">
                {st.right}/{st.total}
              </p>
            </div>
          ))}
        </div>

        <p className="mx-auto mt-4 max-w-md text-sm text-slate-600">
          {passed
            ? hasNextWeek
              ? `Hệ thống đã ghi nhận "Đã đạt" và tự động mở khoá Tuần ${week.weekNumber + 1} cho bạn!`
              : 'Bạn đã vượt qua tuần cuối cùng của lộ trình này!'
            : 'Cần đạt tối thiểu 70/100 điểm để mở khoá tuần tiếp theo. Hãy ôn lại các kỹ năng còn yếu rồi thi lại nhé.'}
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-sm font-bold text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Thi lại bài 10 câu</span>
          </button>

          {passed && hasNextWeek && (
            <button
              type="button"
              onClick={onGoNextWeek}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-blue-600 px-6 text-sm font-bold text-white shadow-sm hover:bg-blue-700"
            >
              <span>Mở Tuần {week.weekNumber + 1} ngay</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    );
  }

  const currentIsCorrect = answers[idx];
  const currentScoreSoFar = Object.values(answers).filter(Boolean).length * 10;

  return (
    <div className="animate-fade-up space-y-5">
      {/* Top Progress Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-2xs">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-extrabold text-white">
            Câu {idx + 1} / 10
          </span>
          <span
            className={`rounded-lg px-2.5 py-1 text-xs font-bold ${SKILL_BADGE[q.skill].color}`}
          >
            {SKILL_BADGE[q.skill].label} · 10 điểm
          </span>
          <span className="text-xs font-semibold text-slate-600">
            Điểm hiện tại: <strong className="text-blue-700">{currentScoreSoFar}/100</strong>
          </span>
        </div>

        <SpeedToggle rate={speechRate} onChange={onSpeechRateChange} />
      </div>

      {/* Question Body */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[var(--shadow-card)] sm:p-8">
        {/* 1. READING MCQ OR SPEAKING FALLBACK MCQ */}
        {(q.kind === 'read-meaning' || (q.kind === 'speak' && speakFallbackMcq)) && (
          <div>
            <div className="text-center">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Chọn nghĩa tiếng Việt chính xác
              </p>
              <h3 className="mt-2.5 text-3xl font-extrabold text-slate-900 sm:text-4xl">
                {q.target.english}
              </h3>
              {(showVietPhonetic || showIPA) && (
                <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                  {showVietPhonetic && (
                    <span className="rounded-xl bg-amber-100 px-3.5 py-1 text-base font-extrabold text-amber-900">
                      {q.target.vietPhonetic}
                    </span>
                  )}
                  {showIPA && <span className="font-mono text-sm text-slate-500">{q.target.ipa}</span>}
                </div>
              )}
            </div>

            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {q.options.map((opt, oi) => {
                const isSel = selectedOptId === opt.id;
                const rightOpt = opt.id === q.target.id;
                let cls =
                  'border-slate-200 bg-slate-50/80 hover:border-blue-400 text-slate-900';
                if (locked) {
                  if (rightOpt) cls = 'border-emerald-500 bg-emerald-50 text-emerald-950';
                  else if (isSel) cls = 'border-rose-400 bg-rose-50 text-rose-950';
                  else cls = 'border-slate-200 opacity-55';
                }
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={locked}
                    onClick={() => {
                      setSelectedOptId(opt.id);
                      recordOutcome(opt.id === q.target.id);
                    }}
                    className={`flex items-center justify-between rounded-2xl border-2 p-4 text-left font-bold transition ${cls}`}
                  >
                    <span>
                      {['A', 'B', 'C', 'D'][oi]}. {opt.meaning}
                    </span>
                    {locked && rightOpt && <CheckCircle2 className="h-5 w-5 text-emerald-600" />}
                    {locked && isSel && !rightOpt && <XCircle className="h-5 w-5 text-rose-500" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 2. LISTENING MCQ */}
        {q.kind === 'listen-mcq' && (
          <div className="text-center">
            <p className="text-sm font-semibold text-slate-500">
              Bấm nút loa nghe âm thanh rồi chọn cụm từ đúng
            </p>
            <button
              type="button"
              onClick={() => speakEnglish(q.target.english, { rate: speechRate })}
              className="mt-4 inline-flex h-18 w-18 items-center justify-center rounded-full bg-blue-600 text-white shadow-md hover:bg-blue-700"
            >
              <Volume2 className="h-8 w-8" />
            </button>

            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {q.options.map((opt, oi) => {
                const isSel = selectedOptId === opt.id;
                const rightOpt = opt.id === q.target.id;
                let cls =
                  'border-slate-200 bg-slate-50/80 hover:border-blue-400 text-slate-900';
                if (locked) {
                  if (rightOpt) cls = 'border-emerald-500 bg-emerald-50 text-emerald-950';
                  else if (isSel) cls = 'border-rose-400 bg-rose-50 text-rose-950';
                  else cls = 'border-slate-200 opacity-55';
                }
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={locked}
                    onClick={() => {
                      setSelectedOptId(opt.id);
                      recordOutcome(opt.id === q.target.id);
                    }}
                    className={`flex items-center justify-between rounded-2xl border-2 p-4 text-left transition ${cls}`}
                  >
                    <div>
                      <span className="block font-bold">
                        {['A', 'B', 'C', 'D'][oi]}. {opt.english}
                      </span>
                      <span className="block text-xs opacity-75">{opt.meaning}</span>
                    </div>
                    {locked && rightOpt && <CheckCircle2 className="h-5 w-5 text-emerald-600" />}
                    {locked && isSel && !rightOpt && <XCircle className="h-5 w-5 text-rose-500" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 3. LISTENING FILL IN THE BLANK */}
        {q.kind === 'listen-blank' && q.blank && (
          <div className="text-center">
            <p className="text-sm font-semibold text-slate-500">
              Nghe câu mẫu rồi gõ từ còn thiếu vào ô trống
            </p>
            <button
              type="button"
              onClick={() => speakEnglish(q.target.example.english, { rate: speechRate })}
              className="mt-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-indigo-600 text-white shadow-md hover:bg-indigo-700"
            >
              <Volume2 className="h-7 w-7" />
            </button>

            <div className="mx-auto mt-5 max-w-xl rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <p className="text-xl font-extrabold text-slate-900">
                {q.blank.before}
                <span className="mx-1 rounded-lg border-2 border-dashed border-blue-400 bg-white px-3 py-0.5 text-blue-700">
                  {textInput.trim() || '______'}
                </span>
                {q.blank.after}
              </p>
              <p className="mt-1.5 text-sm text-slate-500">Nghĩa: {q.target.example.meaning}</p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (locked || !textInput.trim()) return;
                recordOutcome(isWritingMatch(textInput, q.blank!.answer));
              }}
              className="mx-auto mt-5 flex max-w-md gap-2"
            >
              <input
                type="text"
                value={textInput}
                disabled={locked}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder="Gõ từ còn thiếu..."
                className="h-11 flex-1 rounded-xl border-2 border-slate-200 bg-slate-50 px-4 text-sm font-bold outline-none focus:border-blue-500 focus:bg-white"
              />
              {!locked && (
                <button
                  type="submit"
                  disabled={!textInput.trim()}
                  className="h-11 rounded-xl bg-blue-600 px-5 text-sm font-bold text-white disabled:opacity-45"
                >
                  Nộp câu
                </button>
              )}
            </form>
          </div>
        )}

        {/* 4. SPEAKING QUESTION */}
        {q.kind === 'speak' && !speakFallbackMcq && (
          <div className="text-center">
            {!micSupported && (
              <div className="mx-auto mb-4 flex max-w-lg items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-left text-xs text-amber-950">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <span>
                  Trình duyệt chưa hỗ trợ Micro. Bạn có thể bấm nút bên dưới để đổi sang câu hỏi
                  thay thế và vẫn đạt đủ 100 điểm.
                </span>
              </div>
            )}

            <p className="text-sm font-semibold text-slate-500">
              Bấm Micro và đọc to cụm tiếng Anh bên dưới (đạt ≥ 70% để nhận 10 điểm)
            </p>
            <h3 className="mt-3 text-3xl font-extrabold text-slate-900 sm:text-4xl">
              {q.target.english}
            </h3>
            {showVietPhonetic && (
              <p className="mt-3 inline-block rounded-xl bg-amber-100 px-4 py-1 text-lg font-extrabold text-amber-900">
                {q.target.vietPhonetic}
              </p>
            )}
            <p className="mt-1.5 text-sm text-slate-500">{q.target.meaning}</p>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => speakEnglish(q.target.english, { rate: speechRate })}
                className="inline-flex h-10 items-center gap-1.5 rounded-full bg-blue-50 px-4 text-xs font-bold text-blue-700"
              >
                <Volume2 className="h-4 w-4" />
                Nghe mẫu
              </button>

              <button
                type="button"
                disabled={!micSupported || locked}
                onClick={() => {
                  if (micListening) stopListening();
                  else {
                    stopSpeaking();
                    startListening();
                  }
                }}
                className={`inline-flex h-12 items-center gap-2 rounded-2xl px-6 text-sm font-bold text-white shadow disabled:bg-slate-200 disabled:text-slate-400 ${
                  micListening ? 'bg-rose-500' : 'bg-purple-600 hover:bg-purple-700'
                }`}
              >
                {micSupported ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
                <span>{micListening ? 'Đang nghe...' : 'Bấm để nói'}</span>
              </button>
            </div>

            {micError && (
              <p className="mx-auto mt-3 max-w-md text-xs font-semibold text-rose-700">
                {micError}
              </p>
            )}

            {!locked && (
              <button
                type="button"
                onClick={() => setSpeakFallbackMcq(true)}
                className="mt-5 text-xs font-bold text-slate-500 underline hover:text-blue-700"
              >
                Không tiện dùng Micro? Đổi sang câu hỏi trắc nghiệm thay thế
              </button>
            )}

            {speakFeedback && (
              <div className="mx-auto mt-4 max-w-md rounded-xl bg-slate-50 p-3 text-sm">
                App nghe được: <strong>"{speakFeedback.transcript}"</strong> · Độ chuẩn:{' '}
                <strong>{speakFeedback.percent}%</strong>
              </div>
            )}
          </div>
        )}

        {/* 5. WRITING SENTENCE BUILDER */}
        {q.kind === 'write-builder' && q.wordTiles && (
          <div className="text-center">
            <p className="text-sm font-semibold text-slate-500">
              Ghép các từ bên dưới thành câu tiếng Anh đúng
            </p>
            <h3 className="mt-2 text-2xl font-extrabold text-slate-900">
              "{q.target.example.meaning}"
            </h3>
            {showVietPhonetic && (
              <p className="mt-2 inline-block rounded-xl bg-amber-100 px-3 py-0.5 text-sm font-bold text-amber-900">
                {q.target.example.vietPhonetic}
              </p>
            )}

            <div className="mx-auto mt-5 flex min-h-[68px] max-w-xl flex-wrap items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-3.5">
              {placedTiles.length === 0 ? (
                <span className="text-xs text-slate-400">Chọn các từ bên dưới theo đúng thứ tự...</span>
              ) : (
                placedTiles.map((tile, si) => (
                  <button
                    key={tile.id}
                    type="button"
                    disabled={locked}
                    onClick={() => setPlacedTiles((p) => p.filter((_, i) => i !== si))}
                    className="rounded-xl border-2 border-blue-400 bg-white px-3 py-1.5 text-sm font-bold text-blue-900"
                  >
                    {tile.word}
                  </button>
                ))
              )}
            </div>

            <div className="mx-auto mt-4 flex max-w-xl flex-wrap justify-center gap-2">
              {q.wordTiles.tiles.map((t) => {
                const used = placedTiles.some((p) => p.id === t.id);
                return (
                  <button
                    key={t.id}
                    type="button"
                    disabled={used || locked}
                    onClick={() => setPlacedTiles((p) => [...p, t])}
                    className={`rounded-xl border-2 px-3.5 py-1.5 text-sm font-bold ${
                      used
                        ? 'border-slate-200 bg-slate-100 text-slate-300'
                        : 'border-slate-200 bg-white text-slate-800 hover:border-blue-400'
                    }`}
                  >
                    {t.word}
                  </button>
                );
              })}
            </div>

            {!locked && (
              <button
                type="button"
                disabled={placedTiles.length < q.wordTiles.orderedWords.length}
                onClick={() => {
                  const assembled = placedTiles.map((t) => t.word).join(' ');
                  recordOutcome(isWritingMatch(assembled, q.target.example.english));
                }}
                className="mt-5 h-11 rounded-xl bg-blue-600 px-6 text-sm font-bold text-white disabled:opacity-45"
              >
                Nộp câu
              </button>
            )}
          </div>
        )}

        {/* 6. WRITING TYPE FROM VIETNAMESE */}
        {q.kind === 'write-type' && (
          <div className="text-center">
            <p className="text-sm font-semibold text-slate-500">
              Gõ lại từ / cụm tiếng Anh tương ứng với nghĩa dưới đây
            </p>
            <h3 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              {q.target.meaning}
            </h3>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              {showVietPhonetic && (
                <span className="rounded-xl bg-amber-100 px-3.5 py-1 text-base font-extrabold text-amber-900">
                  {q.target.vietPhonetic}
                </span>
              )}
              <button
                type="button"
                onClick={() => speakEnglish(q.target.english, { rate: speechRate })}
                className="inline-flex h-9 items-center gap-1 rounded-full bg-blue-50 px-3 text-xs font-bold text-blue-700"
              >
                <Volume2 className="h-3.5 w-3.5" />
                Nghe gợi ý
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (locked || !textInput.trim()) return;
                recordOutcome(isWritingMatch(textInput, q.target.english));
              }}
              className="mx-auto mt-5 flex max-w-md gap-2"
            >
              <input
                type="text"
                value={textInput}
                disabled={locked}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder="Gõ từ / cụm tiếng Anh..."
                className="h-11 flex-1 rounded-xl border-2 border-slate-200 bg-slate-50 px-4 text-sm font-bold outline-none focus:border-blue-500 focus:bg-white"
              />
              {!locked && (
                <button
                  type="submit"
                  disabled={!textInput.trim()}
                  className="h-11 rounded-xl bg-blue-600 px-5 text-sm font-bold text-white disabled:opacity-45"
                >
                  Nộp câu
                </button>
              )}
            </form>
          </div>
        )}

        {/* Unified Post-Answer Footer */}
        {locked && (
          <div
            className={`mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 ${
              currentIsCorrect
                ? 'border-emerald-200 bg-emerald-50'
                : 'border-rose-200 bg-rose-50'
            }`}
          >
            <div className="text-sm">
              <p
                className={`font-extrabold ${
                  currentIsCorrect ? 'text-emerald-800' : 'text-rose-800'
                }`}
              >
                {currentIsCorrect ? '✓ Chính xác! (+10 điểm)' : '× Chưa chính xác (+0 điểm)'}
              </p>
              <p className="mt-0.5 text-slate-700">
                Đáp án:{' '}
                <strong>
                  {q.kind === 'listen-blank'
                    ? q.blank?.answer
                    : q.kind === 'write-builder'
                      ? q.target.example.english
                      : q.target.english}
                </strong>{' '}
                — {q.target.meaning}
              </p>
            </div>

            <button
              type="button"
              onClick={handleNext}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-indigo-600 px-5 text-sm font-bold text-white hover:bg-indigo-700"
            >
              <span>{idx + 1 < questions.length ? 'Câu tiếp theo' : 'Xem kết quả'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
