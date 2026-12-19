import { useEffect, useState } from 'react';
import { ArrowLeft, Cloud, Crown, Heart, RotateCcw, Sparkles, Volume2 } from 'lucide-react';
import type { SpeechRate, VocabItem } from '../../types/learning';
import { speakEnglish, stopSpeaking } from '../../utils/speech';
import { shuffleArray } from '../../utils/textMatch';
import { MochiMascot } from '../MochiMascot';

interface CloudPathGameProps {
  items: VocabItem[];
  showIPA: boolean;
  showVietPhonetic: boolean;
  speechRate: SpeechRate;
  onEarnXp: (amount: number) => void;
  onWordMastered: (wordId: string) => void;
  onBack: () => void;
}

interface CloudStep {
  target: VocabItem;
  mode: 'en-to-vi' | 'vi-to-en';
  choices: VocabItem[];
}

function buildCloudSteps(pool: VocabItem[], totalSteps = 8): CloudStep[] {
  const unique = Array.from(new Map(pool.map((i) => [i.id, i])).values());
  const picked = shuffleArray(unique).slice(0, Math.min(totalSteps, unique.length));
  return picked.map((target, idx) => {
    const distractors = shuffleArray(unique.filter((x) => x.id !== target.id)).slice(0, 2);
    return {
      target,
      mode: idx % 2 === 0 ? 'en-to-vi' : 'vi-to-en',
      choices: shuffleArray([target, ...distractors]),
    };
  });
}

export function CloudPathGame({
  items,
  showIPA,
  showVietPhonetic,
  speechRate,
  onEarnXp,
  onWordMastered,
  onBack,
}: CloudPathGameProps) {
  const [steps, setSteps] = useState<CloudStep[]>(() => buildCloudSteps(items, 8));
  const [stepIdx, setStepIdx] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [earnedXp, setEarnedXp] = useState(0);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [wrongIds, setWrongIds] = useState<string[]>([]);
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');

  const current = steps[stepIdx];

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const restart = () => {
    stopSpeaking();
    setSteps(buildCloudSteps(items, 8));
    setStepIdx(0);
    setHearts(3);
    setEarnedXp(0);
    setPickedId(null);
    setWrongIds([]);
    setStatus('playing');
  };

  const handleChooseCloud = (choice: VocabItem) => {
    if (status !== 'playing' || pickedId || wrongIds.includes(choice.id)) return;

    if (choice.id === current.target.id) {
      setPickedId(choice.id);
      const gain = 12;
      setEarnedXp((x) => x + gain);
      onEarnXp(gain);
      onWordMastered(choice.id);
      speakEnglish(choice.english, { rate: speechRate });

      window.setTimeout(() => {
        setPickedId(null);
        setWrongIds([]);
        if (stepIdx + 1 < steps.length) {
          setStepIdx((i) => i + 1);
        } else {
          const summitBonus = 30;
          setEarnedXp((x) => x + summitBonus);
          onEarnXp(summitBonus);
          setStatus('won');
        }
      }, 650);
    } else {
      setWrongIds((prev) => [...prev, choice.id]);
      setHearts((h) => {
        const next = h - 1;
        if (next <= 0) setStatus('lost');
        return next;
      });
    }
  };

  if (status !== 'playing') {
    const isWin = status === 'won';
    return (
      <div className="animate-fade-up mx-auto max-w-2xl rounded-3xl border border-amber-200/80 bg-white p-6 text-center shadow-[var(--shadow-card)] sm:p-8">
        <div className="flex justify-center">
          <MochiMascot mood={isWin ? 'cheer' : 'thinking'} size="lg" />
        </div>
        <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3.5 py-1 text-xs font-extrabold text-amber-800">
          <Sparkles className="h-3.5 w-3.5" />
          <span>+{earnedXp} XP đã cộng vào Cây tiến độ!</span>
        </div>
        <h2 className="mt-3 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
          {isWin ? 'Mochi đã lên tới Đỉnh Mây Vàng!' : 'Mây tan mất rồi — nhảy lại nhé!'}
        </h2>
        <p className="mt-1.5 text-sm text-slate-600">
          {isWin
            ? `Bạn đã dẫn Mochi vượt qua trọn vẹn ${steps.length}/${steps.length} bậc mây từ vựng!`
            : `Bạn đã đi được ${stepIdx}/${steps.length} bậc mây. Thử lại để đưa Mochi về đích nhé!`}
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
            <span>Chơi lại Con đường mây</span>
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
          <span className="rounded-xl bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-800">
            Bậc mây {stepIdx + 1}/{steps.length}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1" aria-label={`Còn ${hearts} tim`}>
            {[0, 1, 2].map((i) => (
              <Heart
                key={i}
                className={`h-5 w-5 ${
                  i < hearts ? 'fill-rose-500 text-rose-500' : 'text-slate-300'
                }`}
              />
            ))}
          </div>
          <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-extrabold text-emerald-700">
            +{earnedXp} XP
          </span>
        </div>
      </div>

      {/* Sky Journey Map */}
      <div className="overflow-hidden rounded-3xl border border-amber-200/80 bg-gradient-to-b from-sky-200/80 via-sky-100/70 to-amber-50 p-5 shadow-[var(--shadow-card)] sm:p-7 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
        {/* Cloud Stepping Track */}
        <div className="overflow-x-auto pb-2">
          <div className="mx-auto flex min-w-[540px] items-end justify-between gap-2 px-2 pt-8">
            {steps.map((_, idx) => {
              const passed = idx < stepIdx;
              const active = idx === stepIdx;
              return (
                <div key={idx} className="relative flex flex-1 flex-col items-center">
                  {active && (
                    <div className="mb-1 -mt-8 transition-all duration-300">
                      <MochiMascot mood={pickedId ? 'cheer' : 'happy'} size="xs" />
                    </div>
                  )}
                  <div
                    className={`flex h-10 w-full max-w-[62px] items-center justify-center rounded-full border-2 text-xs font-extrabold transition-all ${
                      passed
                        ? 'border-emerald-300 bg-emerald-500 text-white shadow-xs'
                        : active
                          ? 'border-orange-300 bg-white text-orange-600 shadow-md ring-4 ring-orange-200/60'
                          : 'border-white/90 bg-white/75 text-slate-400'
                    }`}
                  >
                    <Cloud className="mr-0.5 h-3.5 w-3.5" />
                    {idx + 1}
                  </div>
                </div>
              );
            })}
            <div className="flex flex-col items-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-amber-300 bg-amber-400 text-white shadow-sm">
                <Crown className="h-5 w-5" />
              </div>
            </div>
          </div>
        </div>

        {/* Active Step Prompt */}
        <div className="mx-auto mt-6 max-w-xl rounded-3xl border border-white bg-white/95 p-5 text-center shadow-sm">
          <span className="inline-block rounded-full bg-orange-100 px-3 py-0.5 text-xs font-extrabold text-orange-700">
            {current.mode === 'en-to-vi'
              ? 'Chọn đám mây mang nghĩa tiếng Việt đúng'
              : 'Chọn đám mây mang từ tiếng Anh đúng'}
          </span>

          {current.mode === 'en-to-vi' ? (
            <>
              <h3 className="mt-2 font-display text-3xl font-extrabold text-slate-900 sm:text-4xl">
                {current.target.english}
              </h3>
              <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
                {showVietPhonetic && (
                  <span className="rounded-xl bg-amber-100 px-3 py-0.5 text-sm font-extrabold text-amber-900">
                    {current.target.vietPhonetic}
                  </span>
                )}
                {showIPA && (
                  <span className="font-mono text-xs text-slate-500">{current.target.ipa}</span>
                )}
              </div>
            </>
          ) : (
            <h3 className="mt-2 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
              "{current.target.meaning}"
            </h3>
          )}

          <button
            type="button"
            onClick={() => speakEnglish(current.target.english, { rate: speechRate })}
            className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-full bg-sky-100 px-4 text-xs font-bold text-sky-800 hover:bg-sky-200"
          >
            <Volume2 className="h-4 w-4" />
            <span>Nghe phát âm chuẩn Mỹ</span>
          </button>
        </div>

        {/* 3 Fluffy Cloud Choices */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {current.choices.map((choice) => {
            const isCorrectPick = pickedId === choice.id;
            const isWrong = wrongIds.includes(choice.id);

            return (
              <button
                key={choice.id}
                type="button"
                disabled={Boolean(pickedId) || isWrong}
                onClick={() => handleChooseCloud(choice)}
                className={`relative flex min-h-[110px] flex-col items-center justify-center rounded-[2.2rem] border-2 px-5 py-4 text-center transition-all duration-200 ${
                  isCorrectPick
                    ? 'scale-105 border-emerald-400 bg-emerald-500 text-white shadow-lg'
                    : isWrong
                      ? 'translate-y-2 border-rose-200 bg-rose-50/70 text-rose-400 opacity-50'
                      : 'border-white bg-white/95 text-slate-900 shadow-[0_6px_0_rgba(148,163,184,0.28)] hover:-translate-y-1 hover:border-orange-300 active:translate-y-0.5'
                }`}
              >
                <Cloud
                  className={`mb-1.5 h-5 w-5 ${
                    isCorrectPick ? 'text-emerald-100' : 'text-sky-400'
                  }`}
                />
                {current.mode === 'en-to-vi' ? (
                  <span className="text-base font-extrabold leading-snug">{choice.meaning}</span>
                ) : (
                  <>
                    <span className="font-display text-lg font-extrabold">{choice.english}</span>
                    {showVietPhonetic && (
                      <span className="mt-1 text-xs font-bold opacity-80">
                        {choice.vietPhonetic}
                      </span>
                    )}
                    {showIPA && (
                      <span className="mt-0.5 font-mono text-[11px] opacity-70">{choice.ipa}</span>
                    )}
                  </>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
