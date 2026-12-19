import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Droplets,
  Flower2,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import type { SpeechRate, VocabItem } from '../../types/learning';
import { speakEnglish, stopSpeaking } from '../../utils/speech';
import { isWritingMatch, shuffleArray } from '../../utils/textMatch';
import { MochiMascot } from '../MochiMascot';

interface WordGardenGameProps {
  items: VocabItem[];
  showIPA: boolean;
  showVietPhonetic: boolean;
  speechRate: SpeechRate;
  onEarnXp: (amount: number) => void;
  onWordMastered: (wordId: string) => void;
  onBack: () => void;
}

const FLOWER_PALETTES = [
  { petal: '#FB7185', center: '#FDE047', name: 'Hoa hồng' },
  { petal: '#FBBF24', center: '#92400E', name: 'Hướng dương' },
  { petal: '#38BDF8', center: '#FEF08A', name: 'Chuông xanh' },
  { petal: '#F472B6', center: '#FEF3C7', name: 'Anh đào' },
  { petal: '#FB923C', center: '#FEF08A', name: 'Cúc vạn thọ' },
  { petal: '#34D399', center: '#FEF08A', name: 'Lan ngọc' },
  { petal: '#F87171', center: '#FDE68A', name: 'Tulip đỏ' },
  { petal: '#FACC15', center: '#F97316', name: 'Cúc vàng' },
];

function BloomFlowerSvg({ paletteIdx, bloomed }: { paletteIdx: number; bloomed: boolean }) {
  const palette = FLOWER_PALETTES[paletteIdx % FLOWER_PALETTES.length];
  if (!bloomed) {
    return (
      <svg viewBox="0 0 80 80" className="h-14 w-14" aria-hidden="true">
        <ellipse cx="40" cy="68" rx="22" ry="6" fill="#92400E" fillOpacity="0.3" />
        <path d="M40 66V46" stroke="#16A34A" strokeWidth="4" strokeLinecap="round" />
        <path d="M40 53C30 50 27 40 34 38C40 36 42 45 40 53Z" fill="#4ADE80" />
        <path d="M40 50C50 47 53 38 46 36C40 34 38 43 40 50Z" fill="#22C55E" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 80 80" className="h-14 w-14 animate-fade-up" aria-hidden="true">
      <ellipse cx="40" cy="70" rx="22" ry="5.5" fill="#15803D" fillOpacity="0.25" />
      <path d="M40 68V38" stroke="#16A34A" strokeWidth="4.5" strokeLinecap="round" />
      <path d="M40 56C29 53 26 44 33 42C39 40 41 49 40 56Z" fill="#22C55E" />
      <path d="M40 53C51 50 54 41 47 39C41 37 39 46 40 53Z" fill="#4ADE80" />
      {/* 6 Blooming Petals */}
      {[0, 60, 120, 180, 240, 300].map((deg) => (
        <ellipse
          key={deg}
          cx="40"
          cy="19"
          rx="7.5"
          ry="11"
          fill={palette.petal}
          transform={`rotate(${deg} 40 30)`}
        />
      ))}
      <circle cx="40" cy="30" r="8" fill={palette.center} />
    </svg>
  );
}

function buildGardenPlots(pool: VocabItem[], count = 8): VocabItem[] {
  const unique = Array.from(new Map(pool.map((i) => [i.id, i])).values());
  return shuffleArray(unique).slice(0, Math.min(count, unique.length));
}

export function WordGardenGame({
  items,
  showIPA,
  showVietPhonetic,
  speechRate,
  onEarnXp,
  onWordMastered,
  onBack,
}: WordGardenGameProps) {
  const [plots, setPlots] = useState<VocabItem[]>(() => buildGardenPlots(items, 8));
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [bloomedIds, setBloomedIds] = useState<Set<string>>(() => new Set());
  const [typed, setTyped] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState<'idle' | 'bloom' | 'wrong'>('idle');
  const [earnedXp, setEarnedXp] = useState(0);

  const activeWord = plots[selectedIdx];
  const allBloomed = bloomedIds.size >= plots.length && plots.length > 0;

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const restart = () => {
    stopSpeaking();
    setPlots(buildGardenPlots(items, 8));
    setSelectedIdx(0);
    setBloomedIds(new Set());
    setTyped('');
    setShowHint(false);
    setFeedback('idle');
    setEarnedXp(0);
  };

  const selectPlot = (idx: number) => {
    setSelectedIdx(idx);
    setTyped('');
    setShowHint(false);
    setFeedback('idle');
    if (bloomedIds.has(plots[idx].id)) {
      speakEnglish(plots[idx].english, { rate: speechRate });
    }
  };

  const handleWater = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeWord || !typed.trim() || bloomedIds.has(activeWord.id)) return;

    if (isWritingMatch(typed, activeWord.english)) {
      const nextSet = new Set(bloomedIds);
      nextSet.add(activeWord.id);
      setBloomedIds(nextSet);
      setFeedback('bloom');
      const isGardenFull = nextSet.size >= plots.length;
      const gain = 15 + (isGardenFull ? 35 : 0);
      setEarnedXp((x) => x + gain);
      onEarnXp(gain);
      onWordMastered(activeWord.id);
      speakEnglish(activeWord.english, { rate: speechRate });

      window.setTimeout(() => {
        setTyped('');
        setShowHint(false);
        setFeedback('idle');
        const nextUnbloomed = plots.findIndex((p) => !nextSet.has(p.id));
        if (nextUnbloomed !== -1) {
          setSelectedIdx(nextUnbloomed);
        }
      }, 900);
    } else {
      setFeedback('wrong');
    }
  };

  const maskedHint = activeWord
    ? activeWord.english
        .split(' ')
        .map((w) => (w.length <= 2 ? w : `${w[0]}${'_'.repeat(w.length - 2)}${w[w.length - 1]}`))
        .join(' ')
    : '';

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
          <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-800">
            <Flower2 className="h-3.5 w-3.5" />
            Đã nở: {bloomedIds.size}/{plots.length} bông
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-800">
            <Sparkles className="h-3.5 w-3.5" />
            +{earnedXp} XP
          </span>
          <button
            type="button"
            onClick={restart}
            className="inline-flex h-9 items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Vườn mới</span>
          </button>
        </div>
      </div>

      {/* Garden Plots Grid */}
      <div className="rounded-3xl border border-emerald-200/80 bg-gradient-to-b from-emerald-50/90 via-lime-50/60 to-amber-50/70 p-5 shadow-[var(--shadow-card)] sm:p-6 dark:from-slate-900 dark:via-emerald-950/40 dark:to-slate-900">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {plots.map((word, idx) => {
            const bloomed = bloomedIds.has(word.id);
            const selected = idx === selectedIdx;
            return (
              <button
                key={word.id}
                type="button"
                onClick={() => selectPlot(idx)}
                className={`flex flex-col items-center justify-between rounded-2xl border-2 p-3 text-center transition-all ${
                  bloomed
                    ? 'border-emerald-300 bg-white shadow-xs hover:border-emerald-400'
                    : selected
                      ? 'border-orange-400 bg-white shadow-md ring-4 ring-orange-200/50'
                      : 'border-emerald-200/70 bg-white/75 hover:border-emerald-300'
                }`}
              >
                <BloomFlowerSvg paletteIdx={idx} bloomed={bloomed} />
                <p className="mt-1 line-clamp-1 text-xs font-extrabold text-slate-800">
                  {bloomed ? word.english : `Chậu #${idx + 1}`}
                </p>
                <span
                  className={`mt-0.5 line-clamp-1 text-[11px] font-semibold ${
                    bloomed ? 'text-emerald-700' : 'text-slate-500'
                  }`}
                >
                  {word.meaning}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Watering Station OR Full Garden Celebration */}
        {allBloomed ? (
          <div className="mt-6 rounded-3xl border border-emerald-300 bg-white p-6 text-center shadow-sm">
            <div className="flex justify-center">
              <MochiMascot mood="cheer" size="md" />
            </div>
            <h3 className="mt-2 font-display text-2xl font-extrabold text-emerald-800">
              Khu vườn từ vựng đã nở hoa rực rỡ!
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Bạn đã gieo và tưới nở cả {plots.length} bông hoa (+{earnedXp} XP). Bấm vào từng bông
              hoa phía trên để nghe lại phát âm nhé!
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={onBack}
                className="ff-btn-secondary inline-flex h-11 items-center gap-2 rounded-2xl px-4 text-sm font-bold"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Chọn game khác</span>
              </button>
              <button
                type="button"
                onClick={restart}
                className="ff-btn-primary inline-flex h-11 items-center gap-2 rounded-2xl px-6 text-sm font-extrabold text-white"
              >
                <Flower2 className="h-4 w-4" />
                <span>Trồng vườn hoa mới</span>
              </button>
            </div>
          </div>
        ) : (
          activeWord && (
            <div className="mt-6 rounded-3xl border border-white bg-white/95 p-5 shadow-sm sm:p-6">
              {bloomedIds.has(activeWord.id) ? (
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="h-8 w-8 text-emerald-600" />
                    <div>
                      <p className="text-lg font-extrabold text-slate-900">
                        {activeWord.english}{' '}
                        {showVietPhonetic && (
                          <span className="ml-1 rounded-lg bg-amber-100 px-2 py-0.5 text-sm text-amber-900">
                            {activeWord.vietPhonetic}
                          </span>
                        )}
                      </p>
                      <p className="text-sm text-slate-600">
                        {activeWord.meaning} {showIPA && `· ${activeWord.ipa}`}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakEnglish(activeWord.english, { rate: speechRate })}
                    className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-emerald-100 px-4 text-xs font-bold text-emerald-800 hover:bg-emerald-200"
                  >
                    <Volume2 className="h-4 w-4" />
                    <span>Nghe lại</span>
                  </button>
                </div>
              ) : (
                <form onSubmit={handleWater} className="space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-extrabold text-emerald-800">
                        <Droplets className="h-3.5 w-3.5" />
                        Tưới nước cho Chậu #{selectedIdx + 1}
                      </span>
                      <h3 className="mt-2 font-display text-2xl font-extrabold text-slate-900">
                        "{activeWord.meaning}"
                      </h3>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        {showVietPhonetic && (
                          <span className="rounded-lg bg-amber-100 px-2.5 py-0.5 text-xs font-extrabold text-amber-900">
                            {activeWord.vietPhonetic}
                          </span>
                        )}
                        {showIPA && (
                          <span className="font-mono text-xs text-slate-500">{activeWord.ipa}</span>
                        )}
                        {showHint && (
                          <span className="rounded-lg bg-sky-100 px-2.5 py-0.5 font-mono text-xs font-bold text-sky-800">
                            Gợi ý: {maskedHint}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => speakEnglish(activeWord.english, { rate: speechRate })}
                        className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-sky-100 px-3 text-xs font-bold text-sky-800 hover:bg-sky-200"
                      >
                        <Volume2 className="h-4 w-4" />
                        <span>Nghe từ</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowHint(true)}
                        className="inline-flex h-9 items-center gap-1 rounded-xl bg-amber-100 px-3 text-xs font-bold text-amber-800 hover:bg-amber-200"
                      >
                        <Lightbulb className="h-4 w-4" />
                        <span>Gợi ý</span>
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2.5 sm:flex-row">
                    <input
                      id="word-garden-input"
                      type="text"
                      value={typed}
                      onChange={(e) => {
                        setTyped(e.target.value);
                        if (feedback === 'wrong') setFeedback('idle');
                      }}
                      placeholder="Gõ từ / cụm tiếng Anh để tưới nở hoa..."
                      autoComplete="off"
                      spellCheck={false}
                      className={`h-12 flex-1 rounded-2xl border-2 px-4 text-base font-bold outline-none transition ${
                        feedback === 'bloom'
                          ? 'border-emerald-400 bg-emerald-50 text-emerald-900'
                          : feedback === 'wrong'
                            ? 'border-rose-400 bg-rose-50 text-rose-900'
                            : 'border-slate-200 bg-slate-50 focus:border-emerald-500 focus:bg-white'
                      }`}
                    />
                    <button
                      id="word-garden-submit-btn"
                      type="submit"
                      disabled={!typed.trim()}
                      className="ff-btn-emerald inline-flex h-12 items-center justify-center gap-2 rounded-2xl px-6 text-sm font-extrabold text-white disabled:opacity-45"
                    >
                      <Droplets className="h-4 w-4" />
                      <span>Tưới hoa (+15 XP)</span>
                    </button>
                  </div>

                  {feedback === 'wrong' && (
                    <p className="text-xs font-bold text-rose-600">
                      Chưa đúng chính tả rồi — bấm "Nghe từ" hoặc "Gợi ý" để Mochi giúp nhé!
                    </p>
                  )}
                  {feedback === 'bloom' && (
                    <p className="text-sm font-extrabold text-emerald-700">
                      Tuyệt quá! Hoa đã bung nở rực rỡ (+15 XP)!
                    </p>
                  )}
                </form>
              )}
            </div>
          )
        )}
      </div>
    </div>
  );
}
