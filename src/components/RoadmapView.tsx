import { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  LayoutGrid,
  List,
  Lock,
  PlayCircle,
  Rocket,
  Route,
} from 'lucide-react';
import { getTrackStages, getTrackWeeks } from '../data/curriculum';
import type {
  CurriculumTrack,
  DailyGoalMinutes,
  ViewMode,
  WeekRecord,
  WeekUnit,
} from '../types/learning';

interface RoadmapViewProps {
  track: CurriculumTrack;
  viewMode: ViewMode;
  dailyGoalMinutes: DailyGoalMinutes;
  previewUnlockAll: boolean;
  currentWeekNumber: number;
  getWeekRecord: (weekId: string) => WeekRecord;
  isWeekUnlocked: (week: WeekUnit) => boolean;
  onSwitchTrack: (track: CurriculumTrack) => void;
  onChangeViewMode: (mode: ViewMode) => void;
  onToggleDailyGoal: () => void;
  onSelectWeek: (week: WeekUnit) => void;
  onOpenSettings: () => void;
}

export function RoadmapView({
  track,
  viewMode,
  dailyGoalMinutes,
  previewUnlockAll,
  currentWeekNumber,
  getWeekRecord,
  isWeekUnlocked,
  onSwitchTrack,
  onChangeViewMode,
  onToggleDailyGoal,
  onSelectWeek,
  onOpenSettings,
}: RoadmapViewProps) {
  const [lockedNoticeWeek, setLockedNoticeWeek] = useState<number | null>(null);

  const stages = getTrackStages(track);
  const weeks = getTrackWeeks(track);

  const handleCardClick = (week: WeekUnit, unlocked: boolean) => {
    if (unlocked) {
      setLockedNoticeWeek(null);
      onSelectWeek(week);
    } else {
      setLockedNoticeWeek(week.weekNumber);
    }
  };

  return (
    <div className="animate-fade-up mx-auto max-w-6xl space-y-7 px-4 py-6 sm:px-8 sm:py-7">
      {/* Top 2 Switcher Cards: Lộ trình 6 tháng vs Lộ trình Nâng cao */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <button
          id="switch-track-6month"
          type="button"
          onClick={() => onSwitchTrack('6month')}
          className={`flex items-center gap-4 rounded-2xl border p-4 text-left transition-all sm:px-5 sm:py-4 ${
            track === '6month'
              ? 'border-blue-500 bg-[#F0F5FF] shadow-xs ring-1 ring-blue-500/20'
              : 'border-slate-200 bg-white hover:border-slate-300'
          }`}
        >
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
              track === '6month' ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-500'
            }`}
          >
            <Route className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-slate-900 sm:text-base">
              Lộ trình 6 tháng (A0 → B1+)
            </p>
            <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
              24 tuần nền tảng đến giao tiếp tự tin
            </p>
          </div>
        </button>

        <button
          id="switch-track-advanced"
          type="button"
          onClick={() => onSwitchTrack('advanced')}
          className={`flex items-center gap-4 rounded-2xl border p-4 text-left transition-all sm:px-5 sm:py-4 ${
            track === 'advanced'
              ? 'border-indigo-500 bg-[#F4F3FF] shadow-xs ring-1 ring-indigo-500/20'
              : 'border-slate-200 bg-white hover:border-slate-300'
          }`}
        >
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
              track === 'advanced'
                ? 'bg-indigo-100 text-indigo-600'
                : 'bg-purple-50 text-purple-600'
            }`}
          >
            <Rocket className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm font-bold text-slate-900 sm:text-base">
                Lộ trình Nâng cao (B2 → C1)
              </p>
              <span className="rounded-full bg-purple-600 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-white">
                Mới · Độ khó cao
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
              12 tuần chuyên sâu: Ẩn ý, Phản biện, Đàm phán & TED Talk
            </p>
          </div>
        </button>
      </div>

      {/* Roadmap Heading + View Switcher + Daily Goal Pill */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-blue-600">
            {track === '6month' ? 'Lộ trình 24 tuần' : 'Lộ trình 12 tuần nâng cao'}
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            {track === '6month'
              ? '6 tháng giao tiếp tự nhiên với người Mỹ'
              : '12 tuần làm chủ tư duy phản biện & thuyết trình'}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Đang ở tuần {currentWeekNumber} · Đạt ≥ 70 điểm kiểm tra để mở tuần kế tiếp
            {previewUnlockAll && (
              <span className="ml-2 inline-flex items-center rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-bold text-indigo-700">
                Đang bật Chế độ xem thử
              </span>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Grid / List View Switcher */}
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100/80 p-1">
            <button
              id="view-mode-grid"
              type="button"
              onClick={() => onChangeViewMode('grid')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                viewMode === 'grid'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>Lưới Card</span>
            </button>
            <button
              id="view-mode-list"
              type="button"
              onClick={() => onChangeViewMode('list')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                viewMode === 'list'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              <span>Danh sách</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleDailyGoal}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 shadow-2xs transition hover:border-blue-300 hover:text-blue-700"
            title="Bấm để chuyển nhanh giữa 30p/ngày và 50p/ngày"
          >
            <Clock className="h-3.5 w-3.5 text-slate-400" />
            <span>Lịch học {dailyGoalMinutes}p/ngày</span>
          </button>
        </div>
      </div>

      {/* Locked Week Gentle Alert */}
      {lockedNoticeWeek !== null && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          <div className="flex items-center gap-2.5">
            <Lock className="h-4 w-4 shrink-0 text-amber-700" />
            <span>
              <strong>Tuần {lockedNoticeWeek}</strong> chưa mở. Hãy đạt từ{' '}
              <strong>70 điểm trở lên</strong> ở bài kiểm tra Tuần {lockedNoticeWeek - 1} để tự động
              mở khoá — hoặc bật <em>Chế độ xem thử</em> trong Cài đặt.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenSettings}
              className="rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-amber-900 ring-1 ring-amber-300 hover:bg-amber-100"
            >
              Mở Cài đặt
            </button>
            <button
              type="button"
              onClick={() => setLockedNoticeWeek(null)}
              className="text-xs font-semibold text-amber-700 hover:underline"
            >
              Đóng
            </button>
          </div>
        </div>
      )}

      {/* Stages & Weeks */}
      <div className="space-y-9">
        {stages.map((stage) => {
          const stageWeeks = weeks.filter((w) => w.stageId === stage.id);

          return (
            <section key={stage.id} aria-labelledby={`heading-${stage.id}`}>
              <div className="mb-4">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2
                    id={`heading-${stage.id}`}
                    className="text-lg font-extrabold text-slate-900 sm:text-xl"
                  >
                    {stage.title}
                  </h2>
                  <span className="rounded-lg border border-indigo-200/80 bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700">
                    {stage.levelBadge}
                  </span>
                </div>
                <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-slate-500">
                  {stage.description}
                </p>
              </div>

              {viewMode === 'grid' ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {stageWeeks.map((week) => {
                    const record = getWeekRecord(week.id);
                    const unlocked = isWeekUnlocked(week);
                    const isPassed = record.passed;
                    const isCurrent = unlocked && !isPassed && week.weekNumber === currentWeekNumber;

                    return (
                      <button
                        key={week.id}
                        id={`week-card-${week.id}`}
                        type="button"
                        onClick={() => handleCardClick(week, unlocked)}
                        className={`group flex flex-col justify-between rounded-2xl border p-4 text-left transition-all duration-200 ${
                          isPassed
                            ? 'border-slate-200/90 bg-white shadow-[var(--shadow-card)] hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-[var(--shadow-card-hover)]'
                            : isCurrent
                              ? 'border-blue-400 bg-white shadow-[var(--shadow-card)] ring-2 ring-blue-100 hover:-translate-y-0.5 hover:shadow-[var(--shadow-card-hover)]'
                              : unlocked
                                ? 'border-slate-200/90 bg-white shadow-[var(--shadow-card)] hover:-translate-y-0.5 hover:border-blue-300'
                                : 'border-slate-200/70 bg-white/75 opacity-75 hover:opacity-95'
                        }`}
                      >
                        <div>
                          {/* Top Row: TUẦN X + Status Badge */}
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                              Tuần {week.weekNumber}
                            </span>

                            {isPassed ? (
                              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                                <CheckCircle2 className="h-3 w-3" />
                                Đã đạt
                              </span>
                            ) : unlocked ? (
                              <span className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-blue-700">
                                <PlayCircle className="h-3 w-3" />
                                Đang học
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-500">
                                <Lock className="h-3 w-3" />
                                Chưa mở
                              </span>
                            )}
                          </div>

                          {/* Title & English + Level */}
                          <h3
                            className={`mt-2.5 text-sm font-bold leading-snug sm:text-[15px] ${
                              unlocked
                                ? 'text-slate-900 group-hover:text-blue-700'
                                : 'text-slate-600'
                            }`}
                          >
                            {week.titleVi}
                          </h3>
                          <p className="mt-1 text-xs text-slate-400">
                            {week.titleEn} · {week.level}
                          </p>
                        </div>

                        {/* Footer Score / Hint */}
                        <div className="mt-4 pt-2.5 border-t border-slate-100/90 text-xs">
                          {record.bestScore !== null ? (
                            <p className="text-slate-600">
                              Điểm tốt nhất:{' '}
                              <strong
                                className={
                                  record.bestScore >= 70 ? 'text-slate-900' : 'text-amber-700'
                                }
                              >
                                {record.bestScore}
                              </strong>
                            </p>
                          ) : unlocked ? (
                            <p className="font-semibold text-blue-600">
                              Bấm để học & kiểm tra →
                            </p>
                          ) : (
                            <p className="text-slate-400">Đạt ≥ 70đ tuần trước</p>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                /* List View */
                <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[var(--shadow-card)] divide-y divide-slate-100">
                  {stageWeeks.map((week) => {
                    const record = getWeekRecord(week.id);
                    const unlocked = isWeekUnlocked(week);
                    const isPassed = record.passed;

                    return (
                      <button
                        key={week.id}
                        type="button"
                        onClick={() => handleCardClick(week, unlocked)}
                        className={`flex w-full flex-wrap items-center justify-between gap-3 px-4 py-3.5 text-left transition sm:px-5 ${
                          unlocked ? 'hover:bg-blue-50/40' : 'bg-slate-50/50 opacity-75'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3.5">
                          <span
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold ${
                              isPassed
                                ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                                : unlocked
                                  ? 'bg-blue-50 text-blue-700 ring-1 ring-blue-200'
                                  : 'bg-slate-100 text-slate-500'
                            }`}
                          >
                            T{week.weekNumber}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-slate-900">
                              {week.titleVi}
                            </p>
                            <p className="truncate text-xs text-slate-500">
                              {week.titleEn} · {week.level} · {week.items.length} từ/câu
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          {record.bestScore !== null && (
                            <span className="text-xs font-semibold text-slate-600">
                              Điểm tốt nhất: <strong className="text-slate-900">{record.bestScore}</strong>
                            </span>
                          )}

                          {isPassed ? (
                            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Đã đạt
                            </span>
                          ) : unlocked ? (
                            <span className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-blue-700">
                              <PlayCircle className="h-3.5 w-3.5" />
                              Đang học
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-500">
                              <Lock className="h-3.5 w-3.5" />
                              Chưa mở
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
