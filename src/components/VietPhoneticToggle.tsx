interface VietPhoneticToggleProps {
  showVietPhonetic: boolean;
  onToggle: () => void;
  compact?: boolean;
  id?: string;
}

export function VietPhoneticToggle({
  showVietPhonetic,
  onToggle,
  compact = false,
  id = 'viet-phonetic-toggle-btn',
}: VietPhoneticToggleProps) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={showVietPhonetic}
      aria-label="Bật hoặc tắt phiên âm bồi tiếng Việt"
      onClick={onToggle}
      className={`inline-flex shrink-0 items-center gap-2 rounded-full border transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
        compact ? 'px-2.5 py-1.5 text-xs sm:px-3 sm:text-sm' : 'px-3.5 py-2 text-sm'
      } ${
        showVietPhonetic
          ? 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100/80'
          : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
      }`}
      title="Bật hoặc tắt phiên âm bồi tiếng Việt"
    >
      <span className="whitespace-nowrap font-semibold tracking-tight">
        {compact ? (
          <>
            <span className="hidden sm:inline">Phiên âm bồi</span>
            <span className="sm:hidden">Âm bồi</span>
          </>
        ) : (
          'Phiên âm bồi'
        )}
      </span>
      <span
        className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-200 ${
          showVietPhonetic ? 'bg-amber-500' : 'bg-stone-300'
        }`}
      >
        <span
          className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
            showVietPhonetic ? 'translate-x-4.5' : 'translate-x-1'
          }`}
        />
      </span>
      {!compact && (
        <span className="hidden text-xs font-medium sm:inline">
          {showVietPhonetic ? 'Đang hiện' : 'Đang ẩn'}
        </span>
      )}
    </button>
  );
}
