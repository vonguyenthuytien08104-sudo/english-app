export type TopicId = 'greetings' | 'family' | 'food' | 'daily-life';

export type SkillKey = 'reading' | 'listening' | 'speaking' | 'writing';

export type SpeechRate = 0.75 | 1.0;

export type CurriculumTrack = '6month' | 'advanced';

export type DailyGoalMinutes = 30 | 50;

export type ViewMode = 'grid' | 'list';

export type ThemeMode = 'light' | 'dark';

export type FontSize = 'sm' | 'md' | 'lg';

export type PlacementLevel = 'A0' | 'A1' | 'A2' | 'B1';

export interface PlacementResult {
  level: PlacementLevel;
  score: number;
  total: number;
  completedAt: string;
  recommendedStartWeek: number;
  isAbsoluteBeginner: boolean;
}

export type NavSection =
  | 'overview'
  | 'roadmap-6m'
  | 'roadmap-adv'
  | 'grammar-center'
  | 'current-week'
  | 'history'
  | 'vocab-today'
  | 'vocab-bank'
  | 'mini-games'
  | 'custom-decks'
  | 'specialty'
  | 'reflex-practice'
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

export interface GrammarFormulaPart {
  label: string;
  code: string;
  colorClass: string;
}

export interface GrammarExampleRow {
  type: 'Khẳng định (+)' | 'Phủ định (-)' | 'Câu hỏi (?)';
  english: string;
  vietPhonetic: string;
  ipa: string;
  meaning: string;
}

export interface GrammarBuildExercise {
  id: string;
  meaningVi: string;
  hintVi: string;
  correctSentence: string;
  vietPhonetic: string;
  explanation: string;
}

export interface GrammarQuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface GrammarLesson {
  id: string;
  order: number;
  level: string;
  titleVi: string;
  titleEn: string;
  tagline: string;
  explanationVi: string;
  vietTip: string;
  formulaParts: GrammarFormulaPart[];
  examples: GrammarExampleRow[];
  buildExercises: GrammarBuildExercise[];
  quizQuestions: GrammarQuizQuestion[];
}

export interface ReflexDrillItem {
  id: string;
  category: 'greetings' | 'present' | 'past' | 'daily';
  categoryLabel: string;
  level: string;
  mode: 'qa' | 'translate';
  promptEnglish?: string;
  promptVietPhonetic?: string;
  promptMeaningVi: string;
  targetReplyEnglish: string;
  targetReplyVietPhonetic: string;
  targetReplyIpa: string;
  targetReplyMeaningVi: string;
  grammarNote: string;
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

export interface CustomDeck {
  id: string;
  title: string;
  description: string;
  emoji: string;
  color: 'orange' | 'emerald' | 'sky' | 'amber' | 'rose';
  createdAt: string;
  items: VocabItem[];
}

export interface AppState {
  weekRecords: Record<string, WeekRecord>;
  quizHistory: QuizAttempt[];
  settings: {
    showIPA: boolean;
    showVietPhonetic: boolean;
    speechRate: SpeechRate;
    dailyGoalMinutes: DailyGoalMinutes;
    viewMode: ViewMode;
    theme: ThemeMode;
    fontSize: FontSize;
    previewUnlockAll: boolean;
    placementResult: PlacementResult | null;
    completedGrammarIds: string[];
    xp: number;
    dailyXp: number;
    dailyXpDate: string;
    masteredWordIds: string[];
    customDecks: CustomDeck[];
  };
  streakCount: number;
}
