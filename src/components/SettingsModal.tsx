import { useState } from 'react';
import {
  Clock,
  Eye,
  GraduationCap,
  Moon,
  RotateCcw,
  Sun,
  Type,
  X,
} from 'lucide-react';
import type {
  DailyGoalMinutes,
  FontSize,
  PlacementResult,
  SpeechRate,
  ThemeMode,
} from '../types/learning';
import { IpaToggle } from './IpaToggle';
import { SpeedToggle } from './SpeedToggle';
import { VietPhoneticToggle } from './VietPhoneticToggle';

interface SettingsModalProps {
  theme: ThemeMode;
  fontSize: FontSize;
  showIPA: boolean;
  showVietPhonetic: boolean;
  speechRate: SpeechRate;
  dailyGoalMinutes: DailyGoalMinutes;
  previewUnlockAll: boolean;
  placementResult: PlacementResult | null;
  onThemeChange: (theme: ThemeMode) => void;
  onFontSizeChange: (size: FontSize) => void;
  onToggleIPA: () => void;
  onToggleVietPhonetic: () => void;
  onSpeechRateChange: (rate: SpeechRate) => void;
  onDailyGoalChange: (minutes: DailyGoalMinutes) => void;
  onTogglePreviewUnlockAll: () => void;
  onRetakePlacementTest: () => void;
  onResetProgress: () => void;
  onClose: () => void;
}

export function SettingsModal({
  theme,
  fontSize,
  showIPA,
  showVietPhonetic,
  speechRate,
  dailyGoalMinutes,
  previewUnlockAll,
  placementResult,
  onThemeChange,
  onFontSizeChange,
  onToggleIPA,
  onToggleVietPhonetic,
  onSpeechRateChange,
  onDailyGoalChange,
  onTogglePreviewUnlockAll,
  onRetakePlacementTest,
  onResetProgress,
  onClose,
}: SettingsModalProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Cài đặt học tập"
    >
      <div className="animate-fade-up max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <h2 className="font-display text-xl font-extrabold text-slate-900">
            Cài đặt giao diện & học tập
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cài đặt"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          {/* Light / Dark Mode Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-orange-200/80 bg-orange-50/50 p-4">
            <div className="flex items-center gap-2.5">
              {theme === 'dark' ? (
                <Moon className="h-5 w-5 text-amber-500" />
              ) : (
                <Sun className="h-5 w-5 text-orange-500" />
              )}
              <div>
                <p className="text-sm font-extrabold text-slate-900">Giao diện Sáng / Tối</p>
                <p className="text-xs text-slate-500">Bảo vệ mắt khi học buổi tối hoặc ban ngày</p>
              </div>
            </div>
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1">
              <button
                id="settings-theme-light"
                type="button"
                onClick={() => onThemeChange('light')}
                className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  theme === 'light'
                    ? 'bg-white text-orange-600 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Sun className="h-3.5 w-3.5" />
                <span>Sáng</span>
              </button>
              <button
                id="settings-theme-dark"
                type="button"
                onClick={() => onThemeChange('dark')}
                className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  theme === 'dark'
                    ? 'bg-slate-900 text-amber-300 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Moon className="h-3.5 w-3.5" />
                <span>Tối</span>
              </button>
            </div>
          </div>

          {/* Font Size Selector */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 p-4">
            <div className="flex items-center gap-2.5">
              <Type className="h-5 w-5 text-emerald-600" />
              <div>
                <p className="text-sm font-bold text-slate-900">Cỡ chữ hiển thị</p>
                <p className="text-xs text-slate-500">Tùy chỉnh độ lớn chữ trên toàn ứng dụng</p>
              </div>
            </div>
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1">
              {(
                [
                  { key: 'sm', label: 'Nhỏ' },
                  { key: 'md', label: 'Vừa' },
                  { key: 'lg', label: 'Lớn' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.key}
                  id={`settings-font-${opt.key}`}
                  type="button"
                  onClick={() => onFontSizeChange(opt.key)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    fontSize === opt.key
                      ? 'bg-white text-orange-600 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Vietnamese Phonetic Toggle */}
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 p-4">
            <div>
              <p className="text-sm font-bold text-slate-900">Phiên âm bồi tiếng Việt</p>
              <p className="text-xs text-slate-500">
                Bật hoặc tắt hiển thị cách đọc bồi tiếng Việt bên dưới từ và câu ví dụ
              </p>
            </div>
            <VietPhoneticToggle
              id="settings-viet-phonetic-toggle-btn"
              showVietPhonetic={showVietPhonetic}
              onToggle={onToggleVietPhonetic}
              compact
            />
          </div>

          {/* IPA Toggle */}
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 p-4">
            <div>
              <p className="text-sm font-bold text-slate-900">Phiên âm quốc tế IPA</p>
              <p className="text-xs text-slate-500">Bật hoặc tắt hiển thị ký hiệu IPA bên dưới từ</p>
            </div>
            <IpaToggle showIPA={showIPA} onToggle={onToggleIPA} compact />
          </div>

          {/* Speech Speed */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 p-4">
            <div>
              <p className="text-sm font-bold text-slate-900">Tốc độ phát âm en-US</p>
              <p className="text-xs text-slate-500">Chọn chậm 0.75x cho người mới bắt đầu</p>
            </div>
            <SpeedToggle rate={speechRate} onChange={onSpeechRateChange} />
          </div>

          {/* Daily Goal 30p / 50p */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 p-4">
            <div className="flex items-center gap-2.5">
              <Clock className="h-4.5 w-4.5 text-orange-500" />
              <div>
                <p className="text-sm font-bold text-slate-900">Mục tiêu học mỗi ngày</p>
                <p className="text-xs text-slate-500">Điều chỉnh lịch học & mục tiêu XP hằng ngày</p>
              </div>
            </div>
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => onDailyGoalChange(30)}
                className={`rounded-lg px-3 py-1 text-xs font-bold ${
                  dailyGoalMinutes === 30 ? 'bg-white text-orange-600 shadow-xs' : 'text-slate-600'
                }`}
              >
                30p/ngày
              </button>
              <button
                type="button"
                onClick={() => onDailyGoalChange(50)}
                className={`rounded-lg px-3 py-1 text-xs font-bold ${
                  dailyGoalMinutes === 50 ? 'bg-white text-orange-600 shadow-xs' : 'text-slate-600'
                }`}
              >
                50p/ngày
              </button>
            </div>
          </div>

          {/* Preview Mode: Unlock All Weeks */}
          <div className="flex items-center justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
                <Eye className="h-4.5 w-4.5" />
              </div>
              <div>
                <p className="text-sm font-extrabold text-slate-900">
                  Chế độ xem thử (Mở khóa tất cả)
                </p>
                <p className="mt-0.5 text-xs text-slate-600">
                  Tạm mở khoá toàn bộ 24 tuần và 12 tuần nâng cao để bạn kiểm tra nhanh nội dung.
                </p>
              </div>
            </div>

            <button
              id="preview-unlock-all-toggle"
              type="button"
              role="switch"
              aria-checked={previewUnlockAll}
              onClick={onTogglePreviewUnlockAll}
              className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
                previewUnlockAll ? 'bg-emerald-600' : 'bg-slate-300'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                  previewUnlockAll ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Placement Test Retake */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sky-200/80 bg-sky-50/50 p-4">
            <div className="flex items-center gap-2.5">
              <GraduationCap className="h-5 w-5 text-sky-600" />
              <div>
                <p className="text-sm font-bold text-slate-900">
                  Trình độ xếp lớp:{' '}
                  <span className="text-sky-700">{placementResult?.level ?? 'Chưa kiểm tra'}</span>
                </p>
                <p className="text-xs text-slate-500">
                  Làm lại bài kiểm tra 8 câu để đánh giá lại trình độ
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onRetakePlacementTest}
              className="h-9 rounded-xl bg-sky-600 px-3.5 text-xs font-bold text-white hover:bg-sky-700"
            >
              Test xếp lớp lại
            </button>
          </div>

          {/* Reset Progress */}
          <div className="border-t border-slate-100 pt-4">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600 hover:text-rose-700"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Đặt lại toàn bộ tiến độ & điểm số</span>
              </button>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-rose-50 p-3 text-xs">
                <span className="font-semibold text-rose-900">
                  Xoá điểm tất cả các tuần và khoá lại từ Tuần 1? (Bộ thẻ cá nhân được giữ lại)
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onResetProgress();
                      setConfirmReset(false);
                    }}
                    className="rounded-lg bg-rose-600 px-3 py-1.5 font-bold text-white hover:bg-rose-700"
                  >
                    Xác nhận xoá
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="rounded-lg bg-white px-3 py-1.5 font-bold text-slate-600 ring-1 ring-slate-200"
                  >
                    Huỷ
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
