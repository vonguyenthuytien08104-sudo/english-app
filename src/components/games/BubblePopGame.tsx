import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Flame, Heart, RotateCcw, Sparkles, Trophy, Volume2 } from 'lucide-react';
import type { SpeechRate, VocabItem } from '../../types/learning';
import { speakEnglish, stopSpeaking } from '../../utils/speech';
import { shuffleArray } from '../../utils/textMatch';
import { MochiMascot } from '../MochiMascot';

interface BubblePopGameProps {
  items: VocabItem[];
  showIPA: boolean;
  showVietPhonetic: boolean;
  speechRate: SpeechRate;
  onEarnXp: (amount: number) => void;
  onWordMastered: (wordId: string) => void;
  onBack: () => void;
}

interface BubbleRound {
  target: VocabItem;
  bubbles: VocabItem[];
}

const BUBBLE_STYLES = [
  'from-sky-400 to-blue-500 border-sky-200 shadow-sky-500/25',
  'from-orange-400 to-rose-500 border-orange-200 shadow-orange-500/25',
  'from-emerald-400 to-teal-500 border-emerald-200 shadow-emerald-500/25',
  'from-amber-400 to-orange-500 border-amber-200 shadow-amber-500/25',
];

function buildRounds(pool: VocabItem[], count = 10): BubbleRound[] {
  const unique = Array.from(new Map(pool.map((i) => [i.id, i])).values());
  const picked = shuffleArray(unique).slice(0, Math.min(count, unique.length));
  return picked.map((target) => {
    const distractors = shuffleArray(unique.filter((x) => x.id !== target.id)).slice(0, 3);
    return {
      target,
      bubbles: shuffleArray([target, ...distractors]),
    };
  });
}

export function BubblePopGame({
  items,
  showIPA,
  showVietPhonetic,
  speechRate,
  onEarnXp,
  onWordMastered,
  onBack,
}: BubblePopGameProps) {
  const [rounds, setRounds] = useState<BubbleRound[]>(() => buildRounds(items, 10));
  const [roundIdx, setRoundIdx] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [earnedXp, setEarnedXp] = useState(0);
  const [poppedId, setPoppedId] = useState<string | null>(null);
  const [wrongIds, setWrongIds] = useState<string[]>([]);
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');

  const current = rounds[roundIdx];

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const mochiMood = useMemo(() => {
    if (status === 'won') return 'cheer' as const;
    if (status === 'lost') return 'thinking' as const;
    if (poppedId) return 'excited' as const;
    if (combo >= 3) return 'proud' as const;
    return 'happy' as const;
  }, [combo, poppedId, status]);

  const restart = () => {
    stopSpeaking();
    setRounds(buildRounds(items, 10));
    setRoundIdx(0);
    setHearts(3);
    setScore(0);
    setCombo(0);
    setMaxCombo(0);
    setEarnedXp(0);
    setPoppedId(null);
    setWrongIds([]);
    setStatus('playing');
  };

  const handlePop = (bubble: VocabItem) => {
    if (status !== 'playing' || poppedId || wrongIds.includes(bubble.id)) return;

    if (bubble.id === current.target.id) {
      const nextCombo = combo + 1;
      const gain = 10 + (nextCombo >= 3 ? 5 : 0);
      setPoppedId(bubble.id);
      setCombo(nextCombo);
      setMaxCombo((m) => Math.max(m, nextCombo));
      setScore((s) => s + 1);
      setEarnedXp((x) => x + gain);
      onEarnXp(gain);
      onWordMastered(bubble.id);
      speakEnglish(bubble.english, { rate: speechRate });

      window.setTimeout(() => {
        setPoppedId(null);
        setWrongIds([]);
        if (roundIdx + 1 < rounds.length) {
          setRoundIdx((i) => i + 1);
        } else {
          const bonus = 25;
          setEarnedXp((x) => x + bonus);
          onEarnXp(bonus);
          setStatus('won');
        }
      }, 650);
    } else {
      setWrongIds((prev) => [...prev, bubble.id]);
      setCombo(0);
      setHearts((h) => {
        const next = h - 1;
        if (next <= 0) {
          setStatus('lost');
        }
        return next;
      });
    }
  };

  if (status !== 'playing') {
    const isWin = status === 'won';
    return (
      <div className="animate-fade-up mx-auto max-w-2xl rounded-3xl border border-sky-200/80 bg-white p-6 text-center shadow-[var(--shadow-card)] sm:p-8">
        <div className="flex justify-center">
          <MochiMascot mood={isWin ? 'cheer' : 'happy'} size="lg" />
        </div>
        <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3.5 py-1 text-xs font-extrabold text-amber-800">
          <Sparkles className="h-3.5 w-3.5" />
          <span>+{earnedXp} XP cho Cây tiến độ!</span>
        </div>
        <h2 className="mt-3 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
          {isWin ? 'Bắn bong bóng xuất sắc!' : 'Hết tim mất rồi — thử lại nhé!'}
        </h2>
        <p className="mt-1.5 text-sm text-slate-600">
          Bạn bắn đúng <strong className="text-sky-700">{score}/{rounds.length}</strong> bong bóng ·
          Combo cao nhất: <strong className="text-orange-600">x{maxCombo}</strong>
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="ff-btn-secondary inline-flex h-11 items-center gap-2 rounded-2xl px-4 text-sm font-bold"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Về chọn Mini-game</span>
          </button>
          <button
            type="button"
            onClick={restart}
            className="ff-btn-primary inline-flex h-11 items-center gap-2 rounded-2xl px-6 text-sm font-extrabold text-white"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Chơi vòng mới</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-up space-y-5">
      {/* Top HUD */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-2xs">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-bold text-slate-700 hover:bg-slate-100"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Thoát</span>
          </button>
          <span className="rounded-xl bg-sky-100 px-3 py-1 text-xs font-extrabold text-sky-800">
            Bong bóng {roundIdx + 1}/{rounds.length}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1" aria-label={`Còn ${hearts} tim`}>
            {[0, 1, 2].map((i) => (
              <Heart
                key={i}
                className={`h-5 w-5 transition-all ${
                  i < hearts ? 'fill-rose-500 text-rose-500 scale-100' : 'text-slate-300 scale-90'
                }`}
              />
            ))}
          </div>

          <span className="inline-flex items-center gap-1 rounded-full bg-orange-100 px-2.5 py-1 text-xs font-extrabold text-orange-700">
            <Flame className="h-3.5 w-3.5" />
            Combo x{combo}
          </span>

          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-extrabold text-emerald-700">
            <Trophy className="h-3.5 w-3.5" />
            +{earnedXp} XP
          </span>
        </div>
      </div>

      {/* Main Sky/Ocean Bubble Stage */}
      <div className="relative overflow-hidden rounded-3xl border border-sky-200/80 bg-gradient-to-b from-sky-100 via-cyan-50 to-blue-100/80 p-5 shadow-[var(--shadow-card)] sm:p-7 dark:from-slate-900 dark:via-sky-950/50 dark:to-slate-900">
        {/* Prompt Card */}
        <div className="mx-auto max-w-xl rounded-3xl border border-white/80 bg-white/95 p-5 text-center shadow-sm backdrop-blur-xs">
          <p className="text-xs font-extrabold uppercase tracking-wider text-sky-600">
            Bắn vỡ bong bóng tiếng Anh có nghĩa là:
          </p>
          <h3 className="mt-1.5 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
            "{current.target.meaning}"
          </h3>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => speakEnglish(current.target.english, { rate: speechRate })}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-sky-100 px-3.5 text-xs font-bold text-sky-800 hover:bg-sky-200"
            >
              <Volume2 className="h-4 w-4" />
              <span>Nghe gợi ý phát âm</span>
            </button>
          </div>
        </div>

        {/* Floating Bubbles Grid */}
        <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {current.bubbles.map((bubble, idx) => {
            const isPopped = poppedId === bubble.id;
            const isWrong = wrongIds.includes(bubble.id);
            const style = BUBBLE_STYLES[idx % BUBBLE_STYLES.length];

            return (
              <button
                key={bubble.id}
                type="button"
                disabled={Boolean(poppedId) || isWrong}
                onClick={() => handlePop(bubble)}
                style={{ animationDelay: `${idx * 0.25}s` }}
                className={`group relative flex min-h-[118px] flex-col items-center justify-center rounded-[2rem] border-2 bg-gradient-to-br p-5 text-center text-white shadow-lg transition-all duration-300 ${style} ${
                  isPopped
                    ? 'scale-125 opacity-0'
                    : isWrong
                      ? 'scale-95 opacity-35 grayscale'
                      : 'animate-bubble-float hover:scale-[1.03] active:scale-95'
                }`}
              >
                {/* Bubble glossy highlight */}
                <span className="pointer-events-none absolute left-5 top-3 h-4 w-9 -rotate-12 rounded-full bg-white/35 blur-[1px]" />
                <span className="pointer-events-none absolute right-6 bottom-3 h-2.5 w-2.5 rounded-full bg-white/30" />

                <span className="font-display text-xl font-extrabold drop-shadow-xs sm:text-2xl">
                  {bubble.english}
                </span>
                {showVietPhonetic && (
                  <span className="mt-1 rounded-full bg-black/15 px-2.5 py-0.5 text-xs font-bold text-amber-100">
                    {bubble.vietPhonetic}
                  </span>
                )}
                {showIPA && (
                  <span className="mt-0.5 font-mono text-xs text-white/90">{bubble.ipa}</span>
                )}
              </button>
            );
          })}
        </div>

        {/* Bottom Mochi Companion */}
        <div className="mt-6 flex items-center justify-center">
          <MochiMascot
            mood={mochiMood}
            size="sm"
            message={
              poppedId
                ? `Bùm! Chuẩn không cần chỉnh! (${current.target.english})`
                : wrongIds.length > 0
                  ? 'Ối, nhầm bong bóng rồi! Nghe lại loa gợi ý rồi bắn tiếp nhé!'
                  : combo >= 3
                    ? `Quá đỉnh! Chuỗi x${combo} rồi, bắn tiếp thôi!`
                    : 'Chạm vào bong bóng khớp nghĩa tiếng Việt phía trên nhé!'
            }
          />
        </div>
      </div>
    </div>
  );
}
