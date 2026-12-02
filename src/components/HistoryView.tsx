import { CheckCircle2, Clock, RotateCcw, XCircle } from 'lucide-react';
import { ALL_WEEKS } from '../data/curriculum';
import type { QuizAttempt, WeekRecord, WeekUnit } from '../types/learning';

interface HistoryViewProps {
  quizHistory: QuizAttempt[];
  getWeekRecord: (weekId: string) => WeekRecord;
  onSelectWeek: (week: WeekUnit) => void;
}

export function HistoryView({ quizHistory, getWeekRecord, onSelectWeek }: HistoryViewProps) {
  const passedWeeks = ALL_WEEKS.filter((w) => getWeekRecord(w.id).passed);

  return (
    <div className="animate-fade-up mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-8 sm:py-7">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Lịch sử & Ôn tập</h1>
        <p className="mt-1 text-sm text-slate-500">
          Theo dõi điểm số các lần làm bài kiểm tra cuối tuần và ôn lại nhanh các tuần đã đạt.
        </p>
      </div>

      {/* Passed Weeks Quick Review */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[var(--shadow-card)]">
        <h2 className="text-base font-bold text-slate-900">
          Các tuần đã đạt ({passedWeeks.length})
        </h2>
        {passedWeeks.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">
            Bạn chưa hoàn thành tuần nào. Hãy vào Tuần 1 và đạt ≥ 70 điểm ở bài kiểm tra cuối tuần
            nhé!
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {passedWeeks.map((week) => {
              const rec = getWeekRecord(week.id);
              return (
                <div
                  key={week.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5"
                >
                  <div className="min-w-0">
                    <span className="text-[11px] font-bold uppercase text-emerald-700">
                      {week.track === 'advanced' ? 'Nâng cao · ' : ''}Tuần {week.weekNumber} · Điểm
                      tốt nhất: {rec.bestScore}
                    </span>
                    <p className="truncate text-sm font-bold text-slate-900">{week.titleVi}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectWeek(week)}
                    className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-bold text-slate-700 hover:border-blue-300 hover:text-blue-700"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Ôn lại
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Attempt Log */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[var(--shadow-card)]">
        <h2 className="text-base font-bold text-slate-900">Lịch sử làm bài kiểm tra</h2>
        {quizHistory.length === 0 ? (
          <div className="mt-4 flex items-center gap-2 text-sm text-slate-500">
            <Clock className="h-4 w-4 text-slate-400" />
            <span>Chưa có lượt kiểm tra nào được ghi nhận.</span>
          </div>
        ) : (
          <div className="mt-4 divide-y divide-slate-100">
            {quizHistory.map((attempt) => {
              const dateStr = new Date(attempt.dateIso).toLocaleString('vi-VN', {
                day: '2-digit',
                month: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
              });
              return (
                <div
                  key={attempt.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                >
                  <div>
                    <span className="font-bold text-slate-900">{attempt.weekLabel}</span>
                    <span className="mx-1.5 text-slate-300">·</span>
                    <span className="text-slate-600">{attempt.titleVi}</span>
                    <span className="block text-xs text-slate-400">{dateStr}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="font-extrabold text-slate-900">{attempt.score} điểm</span>
                    {attempt.passed ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Đạt
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-bold text-rose-700">
                        <XCircle className="h-3.5 w-3.5" />
                        Chưa đạt
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
