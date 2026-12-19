import {
  Eye,
  Home,
  Menu,
  Moon,
  PanelLeft,
  Settings,
  Sprout,
  Sun,
} from 'lucide-react';
import type { FontSize, ThemeMode } from '../types/learning';
import { getXpStageInfo } from '../utils/xp';
import { IpaToggle } from './IpaToggle';
import { VietPhoneticToggle } from './VietPhoneticToggle';

interface TopBarProps {
  currentTitle: string;
  showOverviewCrumb: boolean;
  xp: number;
  theme: ThemeMode;
  fontSize: FontSize;
  showIPA: boolean;
  showVietPhonetic: boolean;
  previewUnlockAll: boolean;
  onToggleSidebar: () => void;
  onOpenMobileMenu: () => void;
  onGoOverview: () => void;
  onToggleTheme: () => void;
  onFontSizeChange: (size: FontSize) => void;
  onToggleIPA: () => void;
  onToggleVietPhonetic: () => void;
  onOpenSettings: () => void;
}

export function TopBar({
  currentTitle,
  showOverviewCrumb,
  xp,
  theme,
  fontSize,
  showIPA,
  showVietPhonetic,
  previewUnlockAll,
  onToggleSidebar,
  onOpenMobileMenu,
  onGoOverview,
  onToggleTheme,
  onFontSizeChange,
  onToggleIPA,
  onToggleVietPhonetic,
  onOpenSettings,
}: TopBarProps) {
  const xpStage = getXpStageInfo(xp);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between gap-2 px-3 sm:px-6">
        {/* Left: Sidebar toggle + Breadcrumb */}
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <button
            id="mobile-menu-btn"
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Mở menu điều hướng"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <button
            id="desktop-sidebar-toggle"
            type="button"
            onClick={onToggleSidebar}
            aria-label="Thu gọn hoặc mở rộng Sidebar"
            title="Thu gọn / Mở rộng thanh bên"
            className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900 lg:flex"
          >
            <PanelLeft className="h-5 w-5" />
          </button>

          <div className="flex min-w-0 items-center gap-2 text-sm">
            {showOverviewCrumb && (
              <button
                type="button"
                onClick={onGoOverview}
                className="hidden items-center gap-1.5 rounded-xl px-2.5 py-1.5 font-semibold text-slate-500 hover:bg-orange-50 hover:text-orange-600 sm:inline-flex"
              >
                <Home className="h-4 w-4" />
                <span>Trang chủ</span>
              </button>
            )}
            <span className="inline-flex max-w-[160px] items-center truncate rounded-xl bg-orange-50 px-3 py-1.5 text-xs font-extrabold text-orange-700 sm:max-w-xs sm:text-sm">
              {currentTitle}
            </span>
          </div>
        </div>

        {/* Right: XP Pill + Preview + Font Size + Theme + Phonetics + Settings */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {previewUnlockAll && (
            <button
              type="button"
              onClick={onOpenSettings}
              className="hidden items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 xl:inline-flex"
              title="Chế độ xem thử đang mở khoá tất cả các tuần"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>Xem thử</span>
            </button>
          )}

          {/* Compact XP Level Badge */}
          <button
            id="topbar-xp-btn"
            type="button"
            onClick={onGoOverview}
            title={`Cây tiến độ XP: Cấp ${xpStage.level} (${xpStage.title}) · ${xp} XP`}
            className="hidden items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-extrabold text-emerald-700 transition hover:bg-emerald-100 md:inline-flex"
          >
            <Sprout className="h-3.5 w-3.5 text-emerald-600" />
            <span>Lv.{xpStage.level}</span>
            <span className="text-emerald-600/80">·</span>
            <span>{xp} XP</span>
          </button>

          {/* Compact Font Size Selector */}
          <div
            className="hidden items-center rounded-xl border border-slate-200 bg-slate-50 p-0.5 md:inline-flex"
            role="group"
            aria-label="Chọn cỡ chữ"
          >
            {(
              [
                { key: 'sm', label: 'A-' },
                { key: 'md', label: 'A' },
                { key: 'lg', label: 'A+' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.key}
                id={`topbar-font-${opt.key}`}
                type="button"
                onClick={() => onFontSizeChange(opt.key)}
                title={`Cỡ chữ ${opt.key === 'sm' ? 'nhỏ' : opt.key === 'md' ? 'vừa' : 'lớn'}`}
                className={`rounded-lg px-2 py-1 text-xs font-extrabold transition ${
                  fontSize === opt.key
                    ? 'bg-white text-orange-600 shadow-xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Light / Dark Theme Toggle */}
          <button
            id="theme-toggle-btn"
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Chuyển sang giao diện Sáng' : 'Chuyển sang giao diện Tối'}
            title={theme === 'dark' ? 'Chế độ Sáng' : 'Chế độ Tối'}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-orange-300 hover:bg-orange-50 hover:text-orange-600"
          >
            {theme === 'dark' ? (
              <Sun className="h-4.5 w-4.5 text-amber-400" />
            ) : (
              <Moon className="h-4.5 w-4.5" />
            )}
          </button>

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
            title="Cài đặt giao diện, cỡ chữ & chế độ học"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-orange-300 hover:bg-orange-50 hover:text-orange-600"
          >
            <Settings className="h-4.5 w-4.5" />
          </button>
        </div>
      </div>
    </header>
  );
}
