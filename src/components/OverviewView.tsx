import {
  ArrowRight,
  Award,
  Bookmark,
  CheckCircle2,
  Clock,
  Flame,
  Gamepad2,
  GraduationCap,
  Layers,
  Zap,
} from 'lucide-react';
import { SIX_MONTH_STAGES, SIX_MONTH_WEEKS } from '../data/curriculum';
import { GRAMMAR_LESSONS } from '../data/grammarLessons';
import type {
  DailyGoalMinutes,
  NavSection,
  PlacementResult,
  WeekRecord,
  WeekUnit,
} from '../types/learning';
import { MochiMascot } from './MochiMascot';
import { XpTreeWidget } from './XpTreeWidget';

interface OverviewViewProps {
  displayName: string;
  currentWeek: WeekUnit;
  dailyGoalMinutes: DailyGoalMinutes;
  streakCount: number;
  xp: number;
  dailyXp: number;
  masteredWordsCount: number;
  customDecksCount: number;
  savedCardsCount: number;
  placementResult: PlacementResult | null;
  completedGrammarCount: number;
  getWeekRecord: (weekId: string) => WeekRecord;
  onStartCurrentWeek: () => void;
  onOpenPlacementTest: () => void;
  onNavigate: (section: NavSection) => void;
}

export function OverviewView({
  displayName,
  currentWeek,
  dailyGoalMinutes,
  streakCount,
  xp,
  dailyXp,
  masteredWordsCount,
  customDecksCount,
  savedCardsCount,
  placementResult,
  completedGrammarCount,
  getWeekRecord,
  onStartCurrentWeek,
  onOpenPlacementTest,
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
      {/* Hero Continue Banner with Mochi Companion */}
      <section className="ff-card rounded-3xl border border-orange-200/80 bg-gradient-to-r from-orange-50/90 via-white to-amber-50/70 p-6 sm:p-7 dark:from-slate-900 dark:via-slate-800/90 dark:to-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-500 px-3 py-1 text-xs font-extrabold text-white shadow-2xs">
                Tuần {currentWeek.weekNumber} đang học · {currentWeek.level}
              </span>
              {placementResult && (
                <button
                  type="button"
                  onClick={onOpenPlacementTest}
                  className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-white px-3 py-1 text-xs font-bold text-amber-800 hover:bg-amber-50"
                >
                  <GraduationCap className="h-3.5 w-3.5" />
                  <span>Đầu vào: {placementResult.level} · Test lại</span>
                </button>
              )}
            </div>

            <h1 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Chào {displayName || 'bạn'}! {currentWeek.titleVi}
            </h1>
            <p className="mt-1 max-w-xl text-sm text-slate-600">
              {currentWeek.summary} Hoàn thành bài kiểm tra cuối tuần đạt từ{' '}
              <strong>70 điểm trở lên</strong> để nhận +80 XP và mở khoá tuần tiếp theo.
            </p>

            <div className="mt-4">
              <MochiMascot mood="happy" size="sm" interactive />
            </div>
          </div>

          <button
            type="button"
            onClick={onStartCurrentWeek}
            className="ff-btn-primary inline-flex h-12 shrink-0 items-center gap-2 rounded-2xl px-6 text-sm font-extrabold text-white"
          >
            <span>Vào học Tuần {currentWeek.weekNumber}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* XP Progress Tree Widget */}
      <XpTreeWidget
        xp={xp}
        dailyXp={dailyXp}
        dailyGoalMinutes={dailyGoalMinutes}
        masteredWordsCount={masteredWordsCount}
        streakCount={streakCount}
        onPlayMiniGames={() => onNavigate('mini-games')}
        onOpenFlashcards={() => onNavigate('vocab-today')}
      />

      {/* ForumFlash Featured Trio: 3 Mini-games, Multi-mode Flashcards, Personal Decks */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <button
          id="overview-card-minigames"
          type="button"
          onClick={() => onNavigate('mini-games')}
          className="ff-card flex flex-col justify-between rounded-2xl border border-orange-200/90 bg-white p-5 text-left transition hover:-translate-y-0.5 hover:border-orange-400"
        >
          <div>
            <div className="flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-100 text-orange-600">
                <Gamepad2 className="h-5.5 w-5.5" />
              </div>
              <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-[11px] font-extrabold text-orange-700">
                3 Mini-game
              </span>
            </div>
            <p className="mt-3 font-display text-base font-extrabold text-slate-900">
              Bắn bong bóng · Con đường mây · Vườn từ nở hoa
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Chơi game ôn từ vựng vui nhộn cùng Mochi và kiếm XP nuôi lớn Cây tiến độ.
            </p>
          </div>
          <span className="mt-4 inline-flex items-center gap-1 text-xs font-extrabold text-orange-600">
            Vào chơi ngay <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </button>

        <button
          id="overview-card-flashcards"
          type="button"
          onClick={() => onNavigate('vocab-today')}
          className="ff-card flex flex-col justify-between rounded-2xl border border-emerald-200/90 bg-white p-5 text-left transition hover:-translate-y-0.5 hover:border-emerald-400"
        >
          <div>
            <div className="flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                <Layers className="h-5.5 w-5.5" />
              </div>
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-700">
                4 chế độ ôn
              </span>
            </div>
            <p className="mt-3 font-display text-base font-extrabold text-slate-900">
              Ôn thẻ đa chế độ
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Lật thẻ 3D, Trắc nghiệm nhanh, Nghe & Gõ từ và Ghép cặp thẻ nhớ siêu lâu.
            </p>
          </div>
          <span className="mt-4 inline-flex items-center gap-1 text-xs font-extrabold text-emerald-700">
            Bắt đầu ôn thẻ <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </button>

        <button
          id="overview-card-decks"
          type="button"
          onClick={() => onNavigate('custom-decks')}
          className="ff-card flex flex-col justify-between rounded-2xl border border-amber-200/90 bg-white p-5 text-left transition hover:-translate-y-0.5 hover:border-amber-400"
        >
          <div>
            <div className="flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
                <Bookmark className="h-5.5 w-5.5" />
              </div>
              <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-800">
                {customDecksCount} bộ · {savedCardsCount} thẻ
              </span>
            </div>
            <p className="mt-3 font-display text-base font-extrabold text-slate-900">
              Bộ thẻ cá nhân của bạn
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Tự tạo bộ thẻ theo chủ đề riêng hoặc lưu nhanh từ hay quên để ôn lại mọi lúc.
            </p>
          </div>
          <span className="mt-4 inline-flex items-center gap-1 text-xs font-extrabold text-amber-700">
            Quản lý bộ thẻ <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </button>
      </section>

      {/* 4 Summary Metrics */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="ff-card rounded-2xl border border-slate-200/90 bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span>Tuần đã đạt</span>
          </div>
          <p className="mt-2 font-display text-2xl font-extrabold text-slate-900">
            {passedWeeks.length}
            <span className="text-sm font-semibold text-slate-400"> / 24</span>
          </p>
        </div>

        <div className="ff-card rounded-2xl border border-slate-200/90 bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Award className="h-4 w-4 text-orange-500" />
            <span>Điểm trung bình</span>
          </div>
          <p className="mt-2 font-display text-2xl font-extrabold text-slate-900">
            {scoredWeeks.length > 0 ? avgScore : '--'}
            <span className="text-sm font-semibold text-slate-400"> / 100</span>
          </p>
        </div>

        <div className="ff-card rounded-2xl border border-slate-200/90 bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Flame className="h-4 w-4 text-amber-500" />
            <span>Chuỗi hoàn thành</span>
          </div>
          <p className="mt-2 font-display text-2xl font-extrabold text-slate-900">
            {streakCount}
            <span className="text-sm font-semibold text-slate-400"> tuần</span>
          </p>
        </div>

        <div className="ff-card rounded-2xl border border-slate-200/90 bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Clock className="h-4 w-4 text-sky-600" />
            <span>Mục tiêu hằng ngày</span>
          </div>
          <p className="mt-2 font-display text-2xl font-extrabold text-slate-900">
            {dailyGoalMinutes}
            <span className="text-sm font-semibold text-slate-400"> phút/ngày</span>
          </p>
        </div>
      </section>

      {/* Featured Center Shortcuts: Grammar & Reflex */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <button
          type="button"
          onClick={() => onNavigate('grammar-center')}
          className="ff-card flex items-center justify-between rounded-2xl border border-sky-200/80 bg-white p-5 text-left transition hover:border-sky-400"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sky-50 text-sky-600">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <p className="font-extrabold text-slate-900">Ngữ pháp & Ghép câu bài bản</p>
                <span className="rounded-md bg-sky-50 px-2 py-0.5 text-[11px] font-bold text-sky-700">
                  {completedGrammarCount}/{GRAMMAR_LESSONS.length}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                Học theo trình tự trung tâm: S+V+O, To Be, Hiện tại đơn, Quá khứ đơn, Tương lai...
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('reflex-practice')}
          className="ff-card flex items-center justify-between rounded-2xl border border-amber-200/80 bg-white p-5 text-left transition hover:border-amber-400"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
              <Zap className="h-6 w-6" />
            </div>
            <div>
              <p className="font-extrabold text-slate-900">Luyện Phản xạ & Chấm Phát âm</p>
              <p className="mt-0.5 text-xs text-slate-500">
                Bấm giờ 6s/12s hỏi đáp & dịch nói nhanh, nhận diện giọng nói chấm % chuẩn từng từ.
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
        </button>
      </section>

      {/* Progress by 3 Stages */}
      <section className="ff-card rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-extrabold text-slate-900">
              Tiến độ Lộ trình 6 tháng
            </h2>
            <p className="text-xs text-slate-500">
              Hoàn thành tổng thể {overallPercent}% ({passedWeeks.length}/24 tuần)
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('roadmap-6m')}
            className="text-xs font-extrabold text-orange-600 hover:underline"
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
                  <span className="rounded-md bg-orange-50 px-2 py-0.5 text-[11px] font-bold text-orange-700">
                    {stage.levelBadge}
                  </span>
                </div>
                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-500 transition-all"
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
    </div>
  );
}
