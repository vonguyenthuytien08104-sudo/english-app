import { ArrowRight, Award, BookOpen, CheckCircle2, Clock, Flame, Mic } from 'lucide-react';
import { SIX_MONTH_STAGES, SIX_MONTH_WEEKS } from '../data/curriculum';
import type { DailyGoalMinutes, NavSection, WeekRecord, WeekUnit } from '../types/learning';

interface OverviewViewProps {
  currentWeek: WeekUnit;
  dailyGoalMinutes: DailyGoalMinutes;
  streakCount: number;
  getWeekRecord: (weekId: string) => WeekRecord;
  onStartCurrentWeek: () => void;
  onNavigate: (section: NavSection) => void;
}

export function OverviewView({
  currentWeek,
  dailyGoalMinutes,
  streakCount,
  getWeekRecord,
  onStartCurrentWeek,
  onNavigate,
}: OverviewViewProps) {
  const passedWeeks = SIX_MONTH_WEEKS.filter((w) => getWeekRecord(w.id).passed);
  const scoredWeeks = SIX_MONTH_WEEKS.map((w) => getWeekRecord(w.id).bestScore).filter(
    (s): s is number => s !== null
  );
  const avgScore =
    scoredWeeks.length > 0
      ? Math.round(scoredWeeks.reduce((a, b) => a + b, 0) / scoredWeeks.length)
      : 0;
  const overallPercent = Math.round((passedWeeks.length / SIX_MONTH_WEEKS.length) * 100);

  return (
    <div className="animate-fade-up mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-8 sm:py-7">
      {/* Hero Continue Banner */}
      <section className="rounded-3xl border border-blue-200/80 bg-gradient-to-r from-[#EEF4FF] via-white to-[#F5F3FF] p-6 shadow-[var(--shadow-card)] sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-3 py-1 text-xs font-bold text-white">
              Tuần {currentWeek.weekNumber} đang học · {currentWeek.level}
            </span>
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              {currentWeek.titleVi}
            </h1>
            <p className="mt-1 max-w-xl text-sm text-slate-600">
              {currentWeek.summary} Hoàn thành bài kiểm tra cuối tuần đạt từ{' '}
              <strong>70 điểm trở lên</strong> để mở khoá tuần tiếp theo.
            </p>
          </div>

          <button
            type="button"
            onClick={onStartCurrentWeek}
            className="inline-flex h-12 items-center gap-2 rounded-2xl bg-blue-600 px-6 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700"
          >
            <span>Vào học Tuần {currentWeek.weekNumber}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* 4 Summary Metrics */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[var(--shadow-card)]">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span>Tuần đã đạt</span>
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {passedWeeks.length}
            <span className="text-sm font-semibold text-slate-400"> / 24</span>
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[var(--shadow-card)]">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Award className="h-4 w-4 text-blue-600" />
            <span>Điểm trung bình</span>
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {scoredWeeks.length > 0 ? avgScore : '--'}
            <span className="text-sm font-semibold text-slate-400"> / 100</span>
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[var(--shadow-card)]">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Flame className="h-4 w-4 text-amber-500" />
            <span>Chuỗi hoàn thành</span>
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {streakCount}
            <span className="text-sm font-semibold text-slate-400"> tuần</span>
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[var(--shadow-card)]">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Clock className="h-4 w-4 text-indigo-600" />
            <span>Mục tiêu hằng ngày</span>
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {dailyGoalMinutes}
            <span className="text-sm font-semibold text-slate-400"> phút/ngày</span>
          </p>
        </div>
      </section>

      {/* Progress by 3 Stages */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">Tiến độ Lộ trình 6 tháng</h2>
            <p className="text-xs text-slate-500">
              Hoàn thành tổng thể {overallPercent}% ({passedWeeks.length}/24 tuần)
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('roadmap-6m')}
            className="text-xs font-bold text-blue-600 hover:underline"
          >
            Xem toàn bộ 24 tuần →
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          {SIX_MONTH_STAGES.map((stage) => {
            const stageWeeks = SIX_MONTH_WEEKS.filter((w) => w.stageId === stage.id);
            const done = stageWeeks.filter((w) => getWeekRecord(w.id).passed).length;
            const pct = Math.round((done / stageWeeks.length) * 100);
            return (
              <div
                key={stage.id}
                className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-700">{stage.title}</span>
                  <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-bold text-indigo-700">
                    {stage.levelBadge}
                  </span>
                </div>
                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-blue-600 transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <p className="mt-2 text-xs font-semibold text-slate-500">
                  {done}/{stageWeeks.length} tuần hoàn thành ({pct}%)
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Quick Action Shortcuts */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <button
          type="button"
          onClick={() => onNavigate('vocab-today')}
          className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-[var(--shadow-card)] transition hover:border-blue-300"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <p className="font-bold text-slate-900">Ôn từ vựng hôm nay</p>
              <p className="text-xs text-slate-500">
                Lật nhanh các từ đã mở kèm phiên âm bồi tiếng Việt
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-slate-400" />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('ai-speaking')}
          className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-[var(--shadow-card)] transition hover:border-blue-300"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Mic className="h-5 w-5" />
            </div>
            <div>
              <p className="font-bold text-slate-900">Trợ lý AI Luyện nói</p>
              <p className="text-xs text-slate-500">
                Thực hành hội thoại tình huống với giọng đọc en-US và micro
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-slate-400" />
        </button>
      </section>
    </div>
  );
}
