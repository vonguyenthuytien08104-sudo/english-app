import { Flame, Gamepad2, Layers, Sparkles, Sprout } from 'lucide-react';
import { getXpStageInfo, XP_STAGES } from '../utils/xp';
import { MochiMascot } from './MochiMascot';

interface XpTreeWidgetProps {
  xp: number;
  dailyXp: number;
  dailyGoalMinutes: 30 | 50;
  masteredWordsCount: number;
  streakCount: number;
  onPlayMiniGames: () => void;
  onOpenFlashcards: () => void;
}

export function XpTreeWidget({
  xp,
  dailyXp,
  dailyGoalMinutes,
  masteredWordsCount,
  streakCount,
  onPlayMiniGames,
  onOpenFlashcards,
}: XpTreeWidgetProps) {
  const stage = getXpStageInfo(xp);
  const dailyXpTarget = dailyGoalMinutes === 50 ? 120 : 60;
  const dailyPct = Math.min(100, Math.round((dailyXp / dailyXpTarget) * 100));

  return (
    <section
      id="xp-tree-section"
      className="ff-card overflow-hidden rounded-3xl border border-emerald-200/80 bg-white p-5 sm:p-6"
    >
      <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
        {/* Left: Interactive Visual Growth Tree + Mochi */}
        <div className="relative overflow-hidden rounded-3xl border border-emerald-200/70 bg-gradient-to-b from-sky-100/90 via-emerald-50/70 to-amber-50/80 p-4 lg:col-span-5 dark:from-slate-800 dark:via-emerald-950/50 dark:to-slate-900">
          {/* Stage pill */}
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-xs font-extrabold text-emerald-700 shadow-2xs ring-1 ring-emerald-200/80">
              <Sprout className="h-3.5 w-3.5 text-emerald-600" />
              Cấp {stage.level} · {stage.title}
            </span>
            <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-extrabold text-amber-800">
              {xp} XP
            </span>
          </div>

          {/* Illustrated Growth Tree SVG */}
          <div className="relative mt-2 flex items-end justify-center pt-2">
            <svg
              viewBox="0 0 280 200"
              className="h-44 w-full max-w-[270px] drop-shadow-xs sm:h-48"
              role="img"
              aria-label={`Cây tiến độ XP đang ở giai đoạn ${stage.title}`}
            >
              {/* Soft Sun */}
              <circle cx="232" cy="34" r="18" fill="#FDE047" fillOpacity="0.85" />
              <circle cx="232" cy="34" r="26" fill="#FDE047" fillOpacity="0.22" />

              {/* Fluffy Clouds */}
              <g fill="#FFFFFF" fillOpacity="0.82">
                <ellipse cx="48" cy="36" rx="18" ry="9" />
                <ellipse cx="62" cy="32" rx="15" ry="10" />
                <ellipse cx="74" cy="37" rx="14" ry="8" />
                <ellipse cx="182" cy="52" rx="14" ry="7" />
                <ellipse cx="195" cy="49" rx="12" ry="8" />
              </g>

              {/* Lush Ground Hill */}
              <path
                d="M0 176C45 154 235 154 280 176V200H0V176Z"
                fill="#86EFAC"
                fillOpacity="0.7"
              />
              <path d="M0 184C65 168 215 168 280 184V200H0V184Z" fill="#4ADE80" fillOpacity="0.85" />

              {/* Terracotta Pot / Base Soil */}
              <ellipse cx="140" cy="172" rx="34" ry="8" fill="#78350F" fillOpacity="0.28" />

              {/* STAGE 0: Acorn / Seedling */}
              {stage.stageIndex === 0 && (
                <g>
                  <path
                    d="M116 154H164L157 176H123L116 154Z"
                    fill="#EA580C"
                    stroke="#9A3412"
                    strokeWidth="2.5"
                  />
                  <rect
                    x="112"
                    y="147"
                    width="56"
                    height="9"
                    rx="4"
                    fill="#FB923C"
                    stroke="#9A3412"
                    strokeWidth="2.5"
                  />
                  <path
                    d="M140 147C140 132 140 120 140 112"
                    stroke="#16A34A"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M140 124C125 120 118 106 128 100C138 95 143 110 140 124Z"
                    fill="#22C55E"
                    stroke="#15803D"
                    strokeWidth="2.2"
                  />
                  <path
                    d="M140 121C154 117 162 104 152 98C142 93 137 108 140 121Z"
                    fill="#4ADE80"
                    stroke="#15803D"
                    strokeWidth="2.2"
                  />
                </g>
              )}

              {/* STAGE 1: Young Sprout */}
              {stage.stageIndex === 1 && (
                <g>
                  <path
                    d="M140 172C140 144 139 116 140 88"
                    stroke="#15803D"
                    strokeWidth="6.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M140 136C118 130 110 112 122 106C134 100 141 118 140 136Z"
                    fill="#22C55E"
                    stroke="#166534"
                    strokeWidth="2.2"
                  />
                  <path
                    d="M140 128C162 122 170 105 158 99C146 93 139 112 140 128Z"
                    fill="#4ADE80"
                    stroke="#166534"
                    strokeWidth="2.2"
                  />
                  <path
                    d="M140 98C123 90 118 72 132 68C142 66 144 82 140 98Z"
                    fill="#4ADE80"
                    stroke="#166534"
                    strokeWidth="2.2"
                  />
                  <path
                    d="M140 94C157 86 163 69 149 65C139 63 136 78 140 94Z"
                    fill="#86EFAC"
                    stroke="#166534"
                    strokeWidth="2.2"
                  />
                </g>
              )}

              {/* STAGE 2+: Trunk & Canopy */}
              {stage.stageIndex >= 2 && (
                <g>
                  {/* Sturdy Trunk */}
                  <path
                    d={
                      stage.stageIndex >= 4
                        ? 'M126 174C131 146 132 120 131 94H149C148 120 150 146 155 174Z'
                        : 'M131 174C134 150 135 124 135 104H145C145 124 146 150 149 174Z'
                    }
                    fill="#92400E"
                    stroke="#78350F"
                    strokeWidth="2.5"
                  />
                  {/* Branches */}
                  <path
                    d="M138 118L114 96M142 114L166 94"
                    stroke="#78350F"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />

                  {/* Lush Leaf Canopy */}
                  <circle
                    cx="140"
                    cy="74"
                    r={stage.stageIndex >= 4 ? 42 : 34}
                    fill={stage.stageIndex === 4 ? '#34D399' : '#22C55E'}
                  />
                  <circle
                    cx="106"
                    cy="92"
                    r={stage.stageIndex >= 3 ? 28 : 22}
                    fill={stage.stageIndex === 4 ? '#10B981' : '#16A34A'}
                  />
                  <circle
                    cx="174"
                    cy="92"
                    r={stage.stageIndex >= 3 ? 28 : 22}
                    fill={stage.stageIndex === 4 ? '#10B981' : '#16A34A'}
                  />
                  {stage.stageIndex >= 3 && (
                    <>
                      <circle cx="122" cy="56" r="24" fill="#4ADE80" />
                      <circle cx="158" cy="58" r="22" fill="#4ADE80" />
                    </>
                  )}

                  {/* Stage 4: Cherry Blossoms & Pink Flowers */}
                  {stage.stageIndex === 4 && (
                    <g>
                      {[
                        [110, 74],
                        [142, 48],
                        [168, 76],
                        [126, 94],
                        [156, 92],
                        [138, 72],
                      ].map(([cx, cy], i) => (
                        <g key={i}>
                          <circle cx={cx} cy={cy} r="6.5" fill="#FBCFE8" />
                          <circle cx={cx} cy={cy} r="2.8" fill="#FB7185" />
                        </g>
                      ))}
                    </g>
                  )}

                  {/* Stage 5: Majestic Golden Fruits & Sparkles */}
                  {stage.stageIndex >= 5 && (
                    <g>
                      {[
                        [106, 86],
                        [140, 48],
                        [172, 84],
                        [124, 70],
                        [158, 66],
                        [142, 92],
                      ].map(([cx, cy], i) => (
                        <g key={i}>
                          <circle cx={cx} cy={cy} r="7.5" fill="#FBBF24" stroke="#D97706" strokeWidth="1.8" />
                          <circle cx={cx - 2} cy={cy - 2} r="2" fill="#FEF3C7" />
                        </g>
                      ))}
                      <path
                        d="M78 52L81 44L84 52L92 55L84 58L81 66L78 58L70 55L78 52Z"
                        fill="#FACC15"
                      />
                      <path
                        d="M196 42L198.5 36L201 42L207 44.5L201 47L198.5 53L196 47L190 44.5L196 42Z"
                        fill="#FB923C"
                      />
                    </g>
                  )}
                </g>
              )}
            </svg>

            {/* Mochi Companion cheering right next to the tree */}
            <div className="absolute bottom-1 right-2">
              <MochiMascot
                mood={dailyPct >= 100 ? 'cheer' : stage.stageIndex >= 3 ? 'proud' : 'happy'}
                size="sm"
                interactive
              />
            </div>
          </div>

          {/* 6-Stage Mini Milestone Dots */}
          <div className="mt-3 flex items-center justify-between gap-1 px-1">
            {XP_STAGES.map((st, idx) => {
              const reached = idx <= stage.stageIndex;
              return (
                <div key={st.level} className="flex flex-1 flex-col items-center gap-1">
                  <div
                    className={`h-2 w-full rounded-full transition-all ${
                      reached ? 'bg-emerald-500' : 'bg-white/70 dark:bg-slate-700'
                    }`}
                  />
                  <span
                    className={`text-[10px] font-bold ${
                      reached ? 'text-emerald-800 dark:text-emerald-300' : 'text-slate-400'
                    }`}
                  >
                    Lv.{st.level}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: XP Details, Daily Goal & Quick Boosters */}
        <div className="space-y-4 lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-extrabold text-orange-700">
                <Sparkles className="h-3.5 w-3.5" />
                Cây tiến độ XP
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                <Flame className="h-3.5 w-3.5 text-orange-500" />
                Chuỗi {streakCount} tuần
              </span>
            </div>
            <h2 className="mt-2 font-display text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
              {stage.title}
            </h2>
            <p className="mt-1 text-sm text-slate-600">{stage.subtitle}</p>
          </div>

          {/* Next Level XP Bar */}
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-slate-700">
                {stage.isMaxLevel
                  ? 'Đã đạt cấp tối đa — Tiếp tục tích lũy XP!'
                  : `Tiến tới Cấp ${stage.level + 1}`}
              </span>
              <span className="text-emerald-700">
                {stage.isMaxLevel ? `${xp} XP` : `Còn ${stage.neededForNext} XP`}
              </span>
            </div>
            <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-slate-200/90">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500"
                style={{ width: `${Math.max(6, stage.progressPct)}%` }}
              />
            </div>

            <div className="mt-3 grid grid-cols-2 gap-3 border-t border-slate-200/70 pt-3">
              <div>
                <p className="text-[11px] font-semibold text-slate-500">XP hôm nay</p>
                <p className="mt-0.5 text-base font-extrabold text-orange-600">
                  {dailyXp}
                  <span className="text-xs font-semibold text-slate-400">
                    {' '}
                    / {dailyXpTarget} XP ({dailyPct}%)
                  </span>
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold text-slate-500">Từ đã thuộc</p>
                <p className="mt-0.5 text-base font-extrabold text-emerald-700">
                  {masteredWordsCount}
                  <span className="text-xs font-semibold text-slate-400"> thẻ</span>
                </p>
              </div>
            </div>
          </div>

          {/* Quick XP Action Buttons */}
          <div className="flex flex-wrap gap-2.5">
            <button
              id="xp-tree-play-games-btn"
              type="button"
              onClick={onPlayMiniGames}
              className="ff-btn-primary inline-flex h-11 items-center gap-2 rounded-2xl px-5 text-sm font-extrabold text-white"
            >
              <Gamepad2 className="h-4.5 w-4.5" />
              <span>Chơi Mini-game +XP</span>
            </button>

            <button
              id="xp-tree-flashcards-btn"
              type="button"
              onClick={onOpenFlashcards}
              className="ff-btn-secondary inline-flex h-11 items-center gap-2 rounded-2xl px-4 text-sm font-bold"
            >
              <Layers className="h-4 w-4 text-orange-500" />
              <span>Ôn thẻ đa chế độ</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
