export type TrackLevel = 'beginner' | 'intermediate' | 'advanced';

export type GradeBand = 'grades-1-2' | 'grades-3-4' | 'grades-5-plus';

export type Handedness = 'right' | 'left';

export type PracticeScaffold = 'trace' | 'light' | 'freehand';

export type NavSection =
  | 'desk'
  | 'tutorials'
  | 'assessments'
  | 'vocabulary'
  | 'history'
  | 'worksheets';

export type StrokeFamily = 'undercurve' | 'downcurve' | 'overcurve' | 'slant';

export interface Point {
  x: number;
  y: number;
}

export interface SplineNode {
  x: number;
  y: number;
  /** Sharp directional reversal (e.g., retraced peak of i, t, u, a, d). */
  cusp?: boolean;
}

export interface GlyphDefinition {
  key: string;
  label: string;
  /** Advance width in canonical units (headline=0, midline=50, baseline=100, descender=150). */
  width: number;
  family: StrokeFamily;
  isUppercase?: boolean;
  /** Primary continuous stroke, plus optional lift strokes (i/j dot, t/x cross, etc.). */
  strokes: SplineNode[][];
  /**
   * How this glyph exits into a following lowercase letter:
   * - 'baseline': standard sweeping exit ending near y=78
   * - 'top': high exit near y=54 (b, o, v, w)
   * - 'lift': pen lifts after this glyph (many uppercase capitals, or standalone strokes)
   */
  exitType: 'baseline' | 'top' | 'lift';
  /**
   * Preferred entry point when preceded by a connected letter:
   * - 'baseline': enters from y=78 sweeping upward
   * - 'top': enters near midline (e.g., downcurve letters a, c, d, g, o, q)
   * - 'none': starts fresh (capitals / base strokes)
   */
  entryType: 'baseline' | 'top' | 'none';
  /** Brief instructional coaching note for this letterform. */
  instruction: string;
}

export interface RenderedStroke {
  points: Point[];
  svgPath: string;
  isSecondary?: boolean;
}

export interface RenderedWord {
  text: string;
  strokes: RenderedStroke[];
  totalWidth: number;
  /** Canonical vertical metrics: headline=0, midline=50, baseline=100, descender=150 */
  minY: number;
  maxY: number;
}

export interface StrokeEvaluation {
  overallScore: number; // 0-100
  pathAccuracy: number; // 0-100
  directionScore: number; // 0-100
  proportionScore: number; // 0-100
  continuityScore: number; // 0-100
  passed: boolean;
  headline: string;
  feedback: string[];
}

export interface VocabEntry {
  id: string;
  word: string;
  track: TrackLevel;
  syllables: string;
  partOfSpeech: string;
  definition: string;
  etymology: string;
  exampleSentence: string;
  cursiveNote: string;
}

export interface LessonItem {
  id: string;
  prompt: string;
  /** Canonical cursive string or stroke key (e.g. "stroke:undercurve", "a", "in", "lantern") */
  target: string;
  hint: string;
  vocabId?: string;
}

export interface Lesson {
  id: string;
  track: TrackLevel;
  moduleNumber: number;
  moduleTitle: string;
  title: string;
  subtitle: string;
  family?: StrokeFamily;
  objective: string;
  keyPoints: string[];
  items: LessonItem[];
}

export interface LessonProgress {
  lessonId: string;
  bestScore: number;
  completedItemIds: string[];
  mastered: boolean;
  lastPracticedAt: string;
}

export interface TestSectionScore {
  sectionTitle: string;
  score: number;
  maxScore: number;
  notes: string;
}

export interface TestAttempt {
  id: string;
  assessmentId: string;
  assessmentTitle: string;
  track: TrackLevel;
  date: string;
  overallPercent: number;
  passed: boolean;
  sections: TestSectionScore[];
  recommendedLessonIds: string[];
}

export interface StudentProfile {
  id: string;
  name: string;
  gradeBand: GradeBand;
  track: TrackLevel;
  handedness: Handedness;
  createdAt: string;
  lessonProgress: Record<string, LessonProgress>;
  masteredVocabIds: string[];
  practicedVocabIds: string[];
  readHistoryIds: string[];
  decodedSpecimenIds: string[];
  testAttempts: TestAttempt[];
  assessmentDrafts?: Partial<Record<TrackLevel, AssessmentDraft>>;
}

export interface AppStorageState {
  version: number;
  activeProfileId: string;
  profiles: StudentProfile[];
}

export interface InkPoint extends Point {
  pressure: number;
}

export interface AssessmentDraft {
  id: string;
  assessmentId: string;
  section: 'writing' | 'reading' | 'vocabulary';
  index: number;
  writingScores: number[];
  readingAnswers: (string | null)[];
  vocabularyScores: number[];
  text: string;
  wordMatch: boolean | null;
  strokes: InkPoint[][];
  evaluation: StrokeEvaluation | null;
}
