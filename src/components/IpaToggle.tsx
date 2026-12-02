interface IpaToggleProps {
  showIPA: boolean;
  onToggle: () => void;
  compact?: boolean;
}

export function IpaToggle({ showIPA, onToggle, compact = false }: IpaToggleProps) {
  return (
    <button
      id="ipa-toggle-btn"
      type="button"
      role="switch"
      aria-checked={showIPA}
      onClick={onToggle}
      className={`inline-flex items-center gap-2.5 rounded-full border transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${
        compact ? 'px-3 py-1.5 text-xs sm:text-sm' : 'px-3.5 py-2 text-sm'
      } ${
        showIPA
          ? 'border-teal-200 bg-teal-50 text-teal-800 hover:bg-teal-100/80'
          : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
      }`}
      title="Bật hoặc tắt phiên âm quốc tế IPA"
    >
      <span className="font-semibold tracking-tight">
        IPA
      </span>
      <span
        className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-200 ${
          showIPA ? 'bg-teal-600' : 'bg-stone-300'
        }`}
      >
        <span
          className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
            showIPA ? 'translate-x-4.5' : 'translate-x-1'
          }`}
        />
      </span>
      {!compact && (
        <span className="hidden text-xs font-medium sm:inline">
          {showIPA ? 'Đang hiện' : 'Đang ẩn'}
        </span>
      )}
    </button>
  );
}
