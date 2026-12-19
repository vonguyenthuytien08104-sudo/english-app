import { useMemo, useState } from 'react';
import { Bookmark, Search, Volume2 } from 'lucide-react';
import { SIX_MONTH_STAGES, SIX_MONTH_WEEKS } from '../data/curriculum';
import type { SpeechRate, Topic, VocabItem, WeekUnit } from '../types/learning';
import { speakEnglish } from '../utils/speech';
import { ReadingSkill } from './skills/ReadingSkill';
import { SpeedToggle } from './SpeedToggle';

interface VocabBankViewProps {
  mode: 'today' | 'bank';
  unlockedWeeks: WeekUnit[];
  showIPA: boolean;
  showVietPhonetic: boolean;
  speechRate: SpeechRate;
  onSpeechRateChange: (rate: SpeechRate) => void;
  onToggleQuickSave?: (card: VocabItem) => void;
  isWordSaved?: (idOrEnglish: string) => boolean;
}

export function VocabBankView({
  mode,
  unlockedWeeks,
  showIPA,
  showVietPhonetic,
  speechRate,
  onSpeechRateChange,
  onToggleQuickSave,
  isWordSaved,
}: VocabBankViewProps) {
  const [query, setQuery] = useState('');
  const [stageFilter, setStageFilter] = useState<string>('all');

  const todayTopic: Topic = useMemo(() => {
    const sourceWeeks = unlockedWeeks.length > 0 ? unlockedWeeks.slice(-2) : [SIX_MONTH_WEEKS[0]];
    const items = sourceWeeks.flatMap((w) => w.items).slice(0, 10);
    return {
      id: 'greetings',
      titleVi: 'Ôn từ vựng hôm nay',
      titleEn: 'Daily Review',
      description: 'Ôn nhanh các từ vựng thuộc các tuần bạn đã mở khoá.',
      accentBg: 'bg-orange-50',
      accentText: 'text-orange-700',
      accentRing: 'ring-orange-200',
      progressColor: 'bg-orange-500',
      items,
    };
  }, [unlockedWeeks]);

  const allEntries = useMemo(() => {
    return SIX_MONTH_WEEKS.flatMap((week) =>
      week.items.map((item) => ({
        item,
        weekNumber: week.weekNumber,
        weekTitle: week.titleVi,
        stageId: week.stageId,
        level: week.level,
      }))
    );
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allEntries.filter((entry) => {
      if (stageFilter !== 'all' && entry.stageId !== stageFilter) return false;
      if (!q) return true;
      return (
        entry.item.english.toLowerCase().includes(q) ||
        entry.item.meaning.toLowerCase().includes(q) ||
        entry.item.vietPhonetic.toLowerCase().includes(q) ||
        entry.weekTitle.toLowerCase().includes(q)
      );
    });
  }, [allEntries, query, stageFilter]);

  if (mode === 'today') {
    return (
      <div className="animate-fade-up mx-auto max-w-4xl space-y-5 px-4 py-6 sm:px-8 sm:py-7">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900">Ôn từ vựng hôm nay</h1>
          <p className="mt-1 text-sm text-slate-500">
            Lật thẻ flashcard để ghi nhớ sâu các từ vựng từ những tuần bạn đang theo học.
          </p>
        </div>

        <ReadingSkill
          key="daily-review"
          topic={todayTopic}
          showIPA={showIPA}
          showVietPhonetic={showVietPhonetic}
          speechRate={speechRate}
          isCompleted={false}
          onSpeechRateChange={onSpeechRateChange}
          onComplete={() => {}}
          onGoNextSkill={() => {}}
        />
      </div>
    );
  }

  return (
    <div className="animate-fade-up mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-8 sm:py-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900">Kho từ thông dụng</h1>
          <p className="mt-1 text-sm text-slate-500">
            Tra cứu nhanh {allEntries.length} từ & mẫu câu cốt lõi theo lộ trình A0 → B1+ và bấm biểu
            tượng lưu để thêm vào Bộ thẻ cá nhân.
          </p>
        </div>
        <SpeedToggle rate={speechRate} onChange={onSpeechRateChange} />
      </div>

      {/* Search & Stage Filter */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[240px] flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm từ tiếng Anh, nghĩa tiếng Việt hoặc phiên âm..."
            className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-900 outline-none focus:border-orange-400"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setStageFilter('all')}
            className={`h-10 rounded-xl px-3.5 text-xs font-bold transition ${
              stageFilter === 'all'
                ? 'bg-orange-500 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            Tất cả ({allEntries.length})
          </button>
          {SIX_MONTH_STAGES.map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setStageFilter(st.id)}
              className={`h-10 rounded-xl px-3.5 text-xs font-bold transition ${
                stageFilter === st.id
                  ? 'bg-orange-500 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              GĐ {st.stageNumber} ({st.levelBadge})
            </button>
          ))}
        </div>
      </div>

      {/* Vocabulary Grid */}
      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
        {filtered.map(({ item, weekNumber, level }) => {
          const saved = isWordSaved?.(item.id) ?? false;
          return (
            <div
              key={item.id}
              className="ff-card flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-lg font-extrabold text-slate-900">{item.english}</span>
                    {showVietPhonetic && (
                      <span className="rounded-lg bg-amber-100 px-2.5 py-0.5 text-sm font-extrabold text-amber-900">
                        {item.vietPhonetic}
                      </span>
                    )}
                    {showIPA && <span className="font-mono text-xs text-slate-500">{item.ipa}</span>}
                  </div>
                  <p className="mt-1 text-sm font-semibold text-orange-600">{item.meaning}</p>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  {onToggleQuickSave && (
                    <button
                      type="button"
                      onClick={() => onToggleQuickSave(item)}
                      aria-label={saved ? `Bỏ lưu ${item.english}` : `Lưu ${item.english} vào bộ thẻ cá nhân`}
                      title={saved ? 'Đã lưu vào Bộ thẻ cá nhân' : 'Lưu vào Bộ thẻ cá nhân'}
                      className={`flex h-9 w-9 items-center justify-center rounded-xl border transition ${
                        saved
                          ? 'border-amber-300 bg-amber-100 text-amber-700'
                          : 'border-slate-200 bg-slate-50 text-slate-500 hover:border-amber-300 hover:text-amber-700'
                      }`}
                    >
                      <Bookmark className={`h-4 w-4 ${saved ? 'fill-amber-500' : ''}`} />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => speakEnglish(item.english, { rate: speechRate })}
                    aria-label={`Nghe từ ${item.english}`}
                    className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-50 text-orange-600 hover:bg-orange-100"
                  >
                    <Volume2 className="h-4.5 w-4.5" />
                  </button>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-xs text-slate-500">
                <span>
                  VD: <strong className="text-slate-700">{item.example.english}</strong>
                  {showVietPhonetic && ` (${item.example.vietPhonetic})`}
                </span>
                <span className="rounded-md bg-slate-100 px-2 py-0.5 font-semibold text-slate-600">
                  Tuần {weekNumber} · {level}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
