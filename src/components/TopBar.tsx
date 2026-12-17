import { Clock, Eye, Home, Menu, PanelLeft, Settings } from 'lucide-react';
import type { DailyGoalMinutes } from '../types/learning';
import { IpaToggle } from './IpaToggle';
import { VietPhoneticToggle } from './VietPhoneticToggle';

interface TopBarProps {
  currentTitle: string;
  showOverviewCrumb: boolean;
  dailyGoalMinutes: DailyGoalMinutes;
  showIPA: boolean;
  showVietPhonetic: boolean;
  previewUnlockAll: boolean;
  onToggleSidebar: () => void;
  onOpenMobileMenu: () => void;
  onGoOverview: () => void;
  onDailyGoalChange: (minutes: DailyGoalMinutes) => void;
  onToggleIPA: () => void;
  onToggleVietPhonetic: () => void;
  onOpenSettings: () => void;
}

export function TopBar({
  currentTitle,
  showOverviewCrumb,
  dailyGoalMinutes,
  showIPA,
  showVietPhonetic,
  previewUnlockAll,
  onToggleSidebar,
  onOpenMobileMenu,
  onGoOverview,
  onDailyGoalChange,
  onToggleIPA,
  onToggleVietPhonetic,
  onOpenSettings,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between gap-2 px-4 sm:px-6">
        {/* Left: Sidebar toggle + Breadcrumb */}
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <button
            id="mobile-menu-btn"
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Mở menu điều hướng"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <button
            id="desktop-sidebar-toggle"
            type="button"
            onClick={onToggleSidebar}
            aria-label="Thu gọn hoặc mở rộng Sidebar"
            title="Thu gọn / Mở rộng thanh bên"
            className="hidden h-9 w-9 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900 lg:flex"
          >
            <PanelLeft className="h-5 w-5" />
          </button>

          <div className="flex min-w-0 items-center gap-2 text-sm">
            {showOverviewCrumb && (
              <button
                type="button"
                onClick={onGoOverview}
                className="hidden items-center gap-1.5 rounded-lg px-2 py-1 font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-900 sm:inline-flex"
              >
                <Home className="h-4 w-4" />
                <span>Tổng quan</span>
              </button>
            )}
            <span className="inline-flex max-w-[200px] items-center truncate rounded-xl bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 sm:max-w-xs sm:text-sm">
              {currentTitle}
            </span>
          </div>
        </div>

        {/* Right: Preview indicator + Goal switcher + IPA + Settings */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          {previewUnlockAll && (
            <button
              type="button"
              onClick={onOpenSettings}
              className="hidden items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 md:inline-flex"
              title="Chế độ xem thử đang mở khoá tất cả các tuần"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>Xem thử: Mở tất cả</span>
            </button>
          )}

          {/* Daily Goal Selector (30p/ngày | 50p/ngày) */}
          <div
            className="hidden items-center rounded-xl border border-slate-200 bg-slate-50 p-0.5 sm:inline-flex"
            role="group"
            aria-label="Chọn mục tiêu học mỗi ngày"
          >
            <span className="hidden items-center gap-1 px-2 text-xs font-medium text-slate-500 md:inline-flex">
              <Clock className="h-3.5 w-3.5" />
            </span>
            <button
              id="goal-30-btn"
              type="button"
              onClick={() => onDailyGoalChange(30)}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                dailyGoalMinutes === 30
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              30p/ngày
            </button>
            <button
              id="goal-50-btn"
              type="button"
              onClick={() => onDailyGoalChange(50)}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                dailyGoalMinutes === 50
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              50p/ngày
            </button>
          </div>

          <VietPhoneticToggle
            showVietPhonetic={showVietPhonetic}
            onToggle={onToggleVietPhonetic}
            compact
          />

          <IpaToggle showIPA={showIPA} onToggle={onToggleIPA} compact />

          <button
            id="open-settings-btn"
            type="button"
            onClick={onOpenSettings}
            aria-label="Cài đặt"
            title="Cài đặt & Chế độ xem thử"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
          >
            <Settings className="h-4.5 w-4.5" />
          </button>
        </div>
      </div>
    </header>
  );
}
