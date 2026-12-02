export type TopicId = 'greetings' | 'family' | 'food' | 'daily-life';

export type SkillKey = 'reading' | 'listening' | 'speaking' | 'writing';

export type SpeechRate = 0.75 | 1.0;

export type CurriculumTrack = '6month' | 'advanced';

export type DailyGoalMinutes = 30 | 50;

export type ViewMode = 'grid' | 'list';

export type NavSection =
  | 'overview'
  | 'roadmap-6m'
  | 'roadmap-adv'
  | 'current-week'
  | 'history'
  | 'vocab-today'
  | 'vocab-bank'
  | 'specialty'
  | 'ai-speaking';

export interface ExampleSentence {
  english: string;
  vietPhonetic: string;
  meaning: string;
}

export interface VocabItem {
  id: string;
  english: string;
  vietPhonetic: string;
  ipa: string;
  meaning: string;
  example: ExampleSentence;
}

export interface Topic {
  id: TopicId;
  titleVi: string;
  titleEn: string;
  description: string;
  accentBg: string;
  accentText: string;
  accentRing: string;
  progressColor: string;
  items: VocabItem[];
}

export interface StageMeta {
  id: string;
  track: CurriculumTrack;
  stageNumber: number;
  title: string;
  levelBadge: string;
  description: string;
  weekRange: [number, number];
}

export interface WeekUnit {
  id: string;
  track: CurriculumTrack;
  weekNumber: number;
  stageId: string;
  titleVi: string;
  titleEn: string;
  level: string;
  summary: string;
  items: VocabItem[];
}

export interface SpecialtyTrack {
  id: string;
  titleVi: string;
  titleEn: string;
  level: string;
  icon: 'briefcase' | 'message-square' | 'monitor' | 'sparkles';
  description: string;
  items: VocabItem[];
}

export interface RoleplayOption {
  english: string;
  vietPhonetic: string;
  ipa: string;
  meaning: string;
  isCorrect: boolean;
  feedback: string;
}

export interface RoleplayTurn {
  speakerName: string;
  partnerEnglish: string;
  partnerVietPhonetic: string;
  partnerIpa: string;
  partnerMeaning: string;
  promptVi: string;
  options: RoleplayOption[];
}

export interface RoleplayScenario {
  id: string;
  title: string;
  subtitle: string;
  topicId: TopicId;
  turns: RoleplayTurn[];
}

export interface WeekRecord {
  passed: boolean;
  bestScore: number | null;
  attempts: number;
  lastPracticedAt: string | null;
  skillsDone: Record<SkillKey, boolean>;
}

export interface QuizAttempt {
  id: string;
  weekId: string;
  weekLabel: string;
  titleVi: string;
  score: number;
  passed: boolean;
  dateIso: string;
}

export interface AppState {
  weekRecords: Record<string, WeekRecord>;
  quizHistory: QuizAttempt[];
  settings: {
    showIPA: boolean;
    speechRate: SpeechRate;
    dailyGoalMinutes: DailyGoalMinutes;
    viewMode: ViewMode;
    previewUnlockAll: boolean;
  };
  streakCount: number;
}
