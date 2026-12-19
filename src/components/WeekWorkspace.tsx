import { useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  Headphones,
  Mic,
  PenLine,
} from 'lucide-react';
import type {
  SkillKey,
  SpecialtyTrack,
  SpeechRate,
  VocabItem,
  WeekRecord,
  WeekUnit,
} from '../types/learning';
import { ListeningPracticeTab } from './week/ListeningPracticeTab';
import { ShadowingTab } from './week/ShadowingTab';
import { VocabPhrasesTab } from './week/VocabPhrasesTab';
import { WritingPracticeTab } from './week/WritingPracticeTab';
import { WeeklyQuizPanel } from './WeeklyQuizPanel';

type WorkspaceTab = SkillKey | 'quiz';

interface WeekWorkspaceProps {
  week?: WeekUnit;
  specialty?: SpecialtyTrack;
  record?: WeekRecord;
  hasNextWeek?: boolean;
  showIPA: boolean;
  showVietPhonetic: boolean;
  speechRate: SpeechRate;
  onSpeechRateChange: (rate: SpeechRate) => void;
  onMarkSkillDone?: (skill: SkillKey) => void;
  onSubmitQuizScore?: (score: number) => void;
  onGoNextWeek?: () => void;
  onToggleQuickSave?: (card: VocabItem) => void;
  isWordSaved?: (idOrEnglish: string) => boolean;
  onBack: () => void;
}

export function WeekWorkspace({
  week,
  specialty,
  record,
  hasNextWeek = false,
  showIPA,
  showVietPhonetic,
  speechRate,
  onSpeechRateChange,
  onMarkSkillDone,
  onSubmitQuizScore,
  onGoNextWeek,
  onToggleQuickSave,
  isWordSaved,
  onBack,
}: WeekWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('reading');

  const titleVi = week ? week.titleVi : specialty?.titleVi ?? '';
  const description = week ? week.summary : specialty?.description ?? '';
  const items = week ? week.items : specialty?.items ?? [];
  const isStage1Full = Boolean(week && week.track === '6month' && week.weekNumber <= 8);

  const tabs: Array<{ key: WorkspaceTab; label: string; sub: string; icon: typeof BookOpen }> = [
    { key: 'reading', label: 'Từ vựng & Cụm câu', sub: `${items.length} mục`, icon: BookOpen },
    { key: 'listening', label: 'Luyện Nghe', sub: 'Trắc nghiệm & Điền từ', icon: Headphones },
    { key: 'speaking', label: 'Luyện Nói', sub: 'Shadowing Micro', icon: Mic },
    { key: 'writing', label: 'Luyện Viết', sub: 'Ghép câu & Gõ câu', icon: PenLine },
    ...(week
      ? [{ key: 'quiz' as const, label: 'Kiểm tra tuần', sub: '10 câu · ≥70đ', icon: Award }]
      : []),
  ];

  return (
    <div className="animate-fade-up mx-auto max-w-5xl px-4 py-6 sm:px-8 sm:py-7">
      {/* Header Row */}
      <div className="mb-6">
        <button
          type="button"
          onClick={onBack}
          className="mb-3 inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{week ? 'Quay lại Lộ trình' : 'Quay lại'}</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {week && (
            <span className="rounded-lg bg-blue-600 px-2.5 py-0.5 text-xs font-extrabold uppercase text-white">
              Tuần {week.weekNumber}
            </span>
          )}
          <span className="rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700">
            {week ? week.level : specialty?.level}
          </span>
          {week && !isStage1Full && (
            <span className="rounded-lg border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
              Khung chuẩn · Mở rộng dần
            </span>
          )}
          {record?.passed && (
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Đã đạt · {record.bestScore} điểm
            </span>
          )}
        </div>

        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          {titleVi}
        </h1>
        <p className="mt-1 text-sm text-slate-500">{description}</p>
      </div>

      {/* 5 Sequential Learning Tabs */}
      <nav
        aria-label="5 phần học trong tuần"
        className={`mb-6 grid gap-2 ${
          week ? 'grid-cols-2 sm:grid-cols-5' : 'grid-cols-2 sm:grid-cols-4'
        }`}
      >
        {tabs.map((tab, idx) => {
          const Icon = tab.icon;
          const active = activeTab === tab.key;
          const isSkillDone =
            tab.key === 'quiz'
              ? Boolean(record?.passed)
              : Boolean(record?.skillsDone?.[tab.key]);

          return (
            <button
              key={tab.key}
              id={`ws-tab-${tab.key}`}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2.5 rounded-2xl border px-3 py-3 text-left transition-all ${
                active
                  ? tab.key === 'quiz'
                    ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm'
                    : 'border-blue-600 bg-blue-600 text-white shadow-sm'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50/30'
              }`}
            >
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                  active
                    ? 'bg-white/20 text-white'
                    : isSkillDone
                      ? 'bg-emerald-50 text-emerald-600'
                      : 'bg-slate-100 text-slate-500'
                }`}
              >
                <Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1">
                  <span className="truncate text-xs font-extrabold sm:text-[13px]">
                    {idx + 1}. {tab.label}
                  </span>
                  {isSkillDone && (
                    <CheckCircle2
                      className={`h-3.5 w-3.5 shrink-0 ${
                        active ? 'text-emerald-200' : 'text-emerald-600'
                      }`}
                    />
                  )}
                </div>
                <span
                  className={`block truncate text-[11px] ${
                    active ? 'text-blue-100' : 'text-slate-400'
                  }`}
                >
                  {tab.sub}
                </span>
              </div>
            </button>
          );
        })}
      </nav>

      {/* Active Tab Content */}
      {activeTab === 'reading' && (
        <VocabPhrasesTab
          key={`vocab-${week?.id ?? specialty?.id}`}
          items={items}
          showIPA={showIPA}
          showVietPhonetic={showVietPhonetic}
          isCompleted={Boolean(record?.skillsDone.reading)}
          onComplete={() => onMarkSkillDone?.('reading')}
          onGoNextTab={() => setActiveTab('listening')}
          onToggleQuickSave={onToggleQuickSave}
          isWordSaved={isWordSaved}
        />
      )}

      {activeTab === 'listening' && (
        <ListeningPracticeTab
          key={`listen-${week?.id ?? specialty?.id}`}
          items={items}
          showIPA={showIPA}
          showVietPhonetic={showVietPhonetic}
          speechRate={speechRate}
          onSpeechRateChange={onSpeechRateChange}
          onComplete={() => onMarkSkillDone?.('listening')}
          onGoNextTab={() => setActiveTab('speaking')}
        />
      )}

      {activeTab === 'speaking' && (
        <ShadowingTab
          key={`speak-${week?.id ?? specialty?.id}`}
          items={items}
          showIPA={showIPA}
          showVietPhonetic={showVietPhonetic}
          speechRate={speechRate}
          isCompleted={Boolean(record?.skillsDone.speaking)}
          onSpeechRateChange={onSpeechRateChange}
          onComplete={() => onMarkSkillDone?.('speaking')}
          onGoNextTab={() => setActiveTab('writing')}
        />
      )}

      {activeTab === 'writing' && (
        <WritingPracticeTab
          key={`write-${week?.id ?? specialty?.id}`}
          items={items}
          showVietPhonetic={showVietPhonetic}
          speechRate={speechRate}
          onSpeechRateChange={onSpeechRateChange}
          onComplete={() => onMarkSkillDone?.('writing')}
          onGoNextTab={() => (week ? setActiveTab('quiz') : onBack())}
        />
      )}

      {activeTab === 'quiz' && week && onSubmitQuizScore && (
        <WeeklyQuizPanel
          key={`quiz-${week.id}`}
          week={week}
          hasNextWeek={hasNextWeek}
          bestScore={record?.bestScore ?? null}
          showIPA={showIPA}
          showVietPhonetic={showVietPhonetic}
          speechRate={speechRate}
          onSpeechRateChange={onSpeechRateChange}
          onSubmitScore={onSubmitQuizScore}
          onGoNextWeek={() => onGoNextWeek?.()}
        />
      )}
    </div>
  );
}
