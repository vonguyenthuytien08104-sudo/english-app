import {
  BookOpen,
  Briefcase,
  Clock,
  Cloud,
  CloudOff,
  GraduationCap,
  Home,
  Library,
  LogIn,
  LogOut,
  MessageSquare,
  Mic,
  RefreshCw,
  Rocket,
  Route,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import { GRAMMAR_LESSONS } from '../data/grammarLessons';
import { SPECIALTY_TRACKS } from '../data/specialties';
import type { CloudSyncStatus } from '../hooks/useAppState';
import type { NavSection } from '../types/learning';

interface SidebarProps {
  activeSection: NavSection;
  activeSpecialtyId: string | null;
  currentWeekNumber: number;
  completedGrammarCount: number;
  collapsed: boolean;
  mobileOpen: boolean;
  userEmail: string | null;
  displayName: string;
  syncStatus: CloudSyncStatus;
  onSelectSection: (section: NavSection, specialtyId?: string) => void;
  onCloseMobile: () => void;
  onOpenAuth: () => void;
  onSignOut: () => void;
}

export function Sidebar({
  activeSection,
  activeSpecialtyId,
  currentWeekNumber,
  completedGrammarCount,
  collapsed,
  mobileOpen,
  userEmail,
  displayName,
  syncStatus,
  onSelectSection,
  onCloseMobile,
  onOpenAuth,
  onSignOut,
}: SidebarProps) {
  const navBtnClass = (isActive: boolean) =>
    `flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
      isActive
        ? 'bg-blue-50 text-blue-600 font-semibold'
        : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
    }`;

  const handleClick = (section: NavSection, specialtyId?: string) => {
    onSelectSection(section, specialtyId);
    onCloseMobile();
  };

  const avatarInitial = (displayName || 'H').charAt(0).toUpperCase();

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white">
      {/* Brand Header */}
      <div className="flex h-16 items-center justify-between border-b border-slate-100 px-4">
        <button
          type="button"
          onClick={() => handleClick('roadmap-6m')}
          className="flex items-center gap-2.5 text-left"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-base font-extrabold text-white shadow-sm">
            E
          </div>
          <span className="text-base font-extrabold tracking-tight text-slate-900">
            EnglishForMe
          </span>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Đóng menu"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* 4 Navigation Groups */}
      <nav aria-label="Menu điều hướng chính" className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
        {/* Group 1: Lộ trình học */}
        <div>
          <p className="mb-2 px-3 text-xs font-semibold text-slate-400">Lộ trình học</p>
          <div className="space-y-1">
            <button
              id="nav-overview"
              type="button"
              onClick={() => handleClick('overview')}
              className={navBtnClass(activeSection === 'overview')}
            >
              <Home className="h-4.5 w-4.5 shrink-0" />
              <span className="truncate">Tổng quan</span>
            </button>

            <button
              id="nav-grammar-center"
              type="button"
              onClick={() => handleClick('grammar-center')}
              className={navBtnClass(activeSection === 'grammar-center')}
            >
              <GraduationCap className="h-4.5 w-4.5 shrink-0" />
              <span className="truncate">Ngữ pháp & Ghép câu</span>
              <span className="ml-auto rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-500">
                {completedGrammarCount}/{GRAMMAR_LESSONS.length}
              </span>
            </button>

            <button
              id="nav-roadmap-6m"
              type="button"
              onClick={() => handleClick('roadmap-6m')}
              className={navBtnClass(activeSection === 'roadmap-6m')}
            >
              <Route className="h-4.5 w-4.5 shrink-0" />
              <span className="truncate">Lộ trình 6 tháng</span>
            </button>

            <button
              id="nav-roadmap-adv"
              type="button"
              onClick={() => handleClick('roadmap-adv')}
              className={navBtnClass(activeSection === 'roadmap-adv')}
            >
              <Rocket className="h-4.5 w-4.5 shrink-0" />
              <span className="truncate">Lộ trình Nâng cao</span>
            </button>

            <button
              id="nav-current-week"
              type="button"
              onClick={() => handleClick('current-week')}
              className={navBtnClass(activeSection === 'current-week')}
            >
              <BookOpen className="h-4.5 w-4.5 shrink-0" />
              <span className="truncate">Tuần {currentWeekNumber} đang học</span>
            </button>

            <button
              id="nav-history"
              type="button"
              onClick={() => handleClick('history')}
              className={navBtnClass(activeSection === 'history')}
            >
              <Clock className="h-4.5 w-4.5 shrink-0" />
              <span className="truncate">Lịch sử & Ôn tập</span>
            </button>
          </div>
        </div>

        {/* Group 2: Từ vựng */}
        <div>
          <p className="mb-2 px-3 text-xs font-semibold text-slate-400">Từ vựng</p>
          <div className="space-y-1">
            <button
              id="nav-vocab-today"
              type="button"
              onClick={() => handleClick('vocab-today')}
              className={navBtnClass(activeSection === 'vocab-today')}
            >
              <RefreshCw className="h-4.5 w-4.5 shrink-0" />
              <span className="truncate">Ôn từ vựng hôm nay</span>
            </button>

            <button
              id="nav-vocab-bank"
              type="button"
              onClick={() => handleClick('vocab-bank')}
              className={navBtnClass(activeSection === 'vocab-bank')}
            >
              <Library className="h-4.5 w-4.5 shrink-0" />
              <span className="truncate">Kho từ thông dụng</span>
            </button>
          </div>
        </div>

        {/* Group 3: Chuyên ngành */}
        <div>
          <p className="mb-2 px-3 text-xs font-semibold text-slate-400">Chuyên ngành</p>
          <div className="space-y-1">
            {SPECIALTY_TRACKS.map((spec) => {
              const Icon = spec.icon === 'briefcase' ? Briefcase : MessageSquare;
              const isActive = activeSection === 'specialty' && activeSpecialtyId === spec.id;
              return (
                <button
                  key={spec.id}
                  id={`nav-spec-${spec.id}`}
                  type="button"
                  onClick={() => handleClick('specialty', spec.id)}
                  className={navBtnClass(isActive)}
                >
                  <Icon className="h-4.5 w-4.5 shrink-0" />
                  <span className="truncate">{spec.titleVi}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Group 4: Luyện tập & Kỹ năng */}
        <div>
          <p className="mb-2 px-3 text-xs font-semibold text-slate-400">Luyện tập & Kỹ năng</p>
          <div className="space-y-1">
            <button
              id="nav-reflex-practice"
              type="button"
              onClick={() => handleClick('reflex-practice')}
              className={navBtnClass(activeSection === 'reflex-practice')}
            >
              <Zap className="h-4.5 w-4.5 shrink-0 text-amber-500" />
              <span className="truncate">Luyện Phản xạ & Phát âm</span>
            </button>

            <button
              id="nav-ai-speaking"
              type="button"
              onClick={() => handleClick('ai-speaking')}
              className={navBtnClass(activeSection === 'ai-speaking')}
            >
              <Mic className="h-4.5 w-4.5 shrink-0" />
              <span className="truncate">Trợ lý AI Luyện nói</span>
              <Sparkles className="ml-auto h-3.5 w-3.5 shrink-0 text-indigo-500" />
            </button>
          </div>
        </div>
      </nav>

      {/* Bottom User Account / Auth Footer */}
      <div className="border-t border-slate-100 p-3">
        {userEmail ? (
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-sm font-extrabold text-white">
                {avatarInitial}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-slate-900">{displayName}</p>
                <p className="truncate text-[11px] text-slate-500">{userEmail}</p>
              </div>
            </div>

            <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-slate-200/70 pt-2.5">
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold">
                {syncStatus === 'syncing' ? (
                  <span className="text-blue-600">Đang đồng bộ...</span>
                ) : syncStatus === 'error' ? (
                  <span className="inline-flex items-center gap-1 text-amber-700">
                    <CloudOff className="h-3.5 w-3.5" />
                    Lưu tạm
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-emerald-700">
                    <Cloud className="h-3.5 w-3.5" />
                    Đã đồng bộ
                  </span>
                )}
              </span>

              <button
                id="sidebar-logout-btn"
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold text-slate-600 transition hover:bg-rose-50 hover:text-rose-600"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Đăng xuất</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-amber-200/80 bg-amber-50/70 p-3">
            <p className="text-xs font-bold text-amber-950">Đang học thử (Khách)</p>
            <p className="mt-0.5 text-[11px] text-amber-800">
              Đăng nhập để đồng bộ tiến độ lên đám mây.
            </p>
            <button
              id="sidebar-login-btn"
              type="button"
              onClick={() => {
                onCloseMobile();
                onOpenAuth();
              }}
              className="mt-2.5 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3 text-xs font-bold text-white hover:bg-blue-700"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Đăng nhập / Đăng ký</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={`hidden shrink-0 border-r border-slate-200/80 bg-white transition-all duration-200 lg:block ${
          collapsed ? 'w-0 overflow-hidden border-r-0' : 'w-64'
        }`}
      >
        <div className="sticky top-0 h-screen w-64">{sidebarContent}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full w-72 max-w-[82vw] shadow-2xl">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
