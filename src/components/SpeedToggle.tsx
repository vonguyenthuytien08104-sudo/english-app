import { Gauge } from 'lucide-react';
import type { SpeechRate } from '../types/learning';

interface SpeedToggleProps {
  rate: SpeechRate;
  onChange: (rate: SpeechRate) => void;
}

export function SpeedToggle({ rate, onChange }: SpeedToggleProps) {
  return (
    <div
      className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-stone-100/90 p-1"
      role="group"
      aria-label="Chọn tốc độ đọc tiếng Anh"
    >
      <span className="hidden items-center gap-1 pl-2.5 pr-1 text-xs font-semibold text-stone-500 sm:inline-flex">
        <Gauge className="h-3.5 w-3.5" />
        Tốc độ
      </span>
      <button
        id="speed-slow-btn"
        type="button"
        onClick={() => onChange(0.75)}
        className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-all sm:text-sm ${
          rate === 0.75
            ? 'bg-white text-teal-800 shadow-sm ring-1 ring-stone-200/70'
            : 'text-stone-600 hover:text-stone-900'
        }`}
      >
        Chậm 0.75x
      </button>
      <button
        id="speed-normal-btn"
        type="button"
        onClick={() => onChange(1.0)}
        className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-all sm:text-sm ${
          rate === 1.0
            ? 'bg-white text-teal-800 shadow-sm ring-1 ring-stone-200/70'
            : 'text-stone-600 hover:text-stone-900'
        }`}
      >
        Thường 1.0x
      </button>
    </div>
  );
}
