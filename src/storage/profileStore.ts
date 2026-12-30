import { getAssessmentByTrack } from '../data/assessments';
import {
  AppStorageState,
  AssessmentDraft,
  GradeBand,
  Handedness,
  LessonProgress,
  StudentProfile,
  TestAttempt,
  TrackLevel,
} from '../types';

const STORAGE_KEY = 'cursive-camp-state-v1';
const SCHEMA_VERSION = 2;

export function recommendedTrackForGrade(gradeBand: GradeBand): TrackLevel {
  switch (gradeBand) {
    case 'grades-1-2':
      return 'beginner';
    case 'grades-3-4':
      return 'intermediate';
    case 'grades-5-plus':
      return 'advanced';
  }
}

export function gradeBandLabel(gradeBand: GradeBand): string {
  switch (gradeBand) {
    case 'grades-1-2':
      return 'Grades 1–2';
    case 'grades-3-4':
      return 'Grades 3–4';
    case 'grades-5-plus':
      return 'Grades 5+';
  }
}

export function trackLabel(track: TrackLevel): string {
  switch (track) {
    case 'beginner':
      return 'Beginner';
    case 'intermediate':
      return 'Intermediate';
    case 'advanced':
      return 'Advanced';
  }
}

export function createProfile(params: {
  name: string;
  gradeBand: GradeBand;
  track?: TrackLevel;
  handedness?: Handedness;
}): StudentProfile {
  const id = `student-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  return {
    id,
    name: params.name.trim() || 'Student',
    gradeBand: params.gradeBand,
    track: params.track ?? recommendedTrackForGrade(params.gradeBand),
    handedness: params.handedness ?? 'right',
    createdAt: new Date().toISOString(),
    lessonProgress: {},
    masteredVocabIds: [],
    practicedVocabIds: [],
    readHistoryIds: [],
    decodedSpecimenIds: [],
    testAttempts: [],
  };
}

function createInitialState(): AppStorageState {
  const starter = createProfile({
    name: 'River',
    gradeBand: 'grades-1-2',
    track: 'beginner',
    handedness: 'right',
  });
  return {
    version: SCHEMA_VERSION,
    activeProfileId: starter.id,
    profiles: [starter],
  };
}

type StorageProblem = 'corrupt' | 'unavailable' | null;
let storageProblem: StorageProblem = null;

export function getStorageProblem(): StorageProblem {
  return storageProblem;
}

const tracks = ['beginner', 'intermediate', 'advanced'] as const;
const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((entry) => typeof entry === 'string');
const isScore = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 100;

function validProfile(profile: StudentProfile): boolean {
  return Boolean(profile &&
    typeof profile.id === 'string' && typeof profile.name === 'string' &&
    tracks.includes(profile.track) &&
    ['grades-1-2', 'grades-3-4', 'grades-5-plus'].includes(profile.gradeBand) &&
    ['right', 'left'].includes(profile.handedness) && typeof profile.createdAt === 'string' &&
    isStringArray(profile.masteredVocabIds) && isStringArray(profile.practicedVocabIds) &&
    isStringArray(profile.readHistoryIds) && isStringArray(profile.decodedSpecimenIds) &&
    profile.lessonProgress && typeof profile.lessonProgress === 'object' &&
    !Array.isArray(profile.lessonProgress) &&
    Object.values(profile.lessonProgress).every((lesson) =>
      lesson && typeof lesson.lessonId === 'string' && isScore(lesson.bestScore) &&
      isStringArray(lesson.completedItemIds) && typeof lesson.mastered === 'boolean' &&
      typeof lesson.lastPracticedAt === 'string',
    ) &&
    Array.isArray(profile.testAttempts) && profile.testAttempts.every((attempt) =>
      attempt && typeof attempt.id === 'string' && typeof attempt.assessmentId === 'string' &&
      typeof attempt.assessmentTitle === 'string' && tracks.includes(attempt.track) &&
      typeof attempt.date === 'string' && isScore(attempt.overallPercent) &&
      typeof attempt.passed === 'boolean' && isStringArray(attempt.recommendedLessonIds) &&
      Array.isArray(attempt.sections) && attempt.sections.every((section) =>
        section && typeof section.sectionTitle === 'string' && isScore(section.score) &&
        isScore(section.maxScore) && typeof section.notes === 'string',
      ),
    ));
}

function validDraft(draft: AssessmentDraft, track: TrackLevel): boolean {
  const exam = getAssessmentByTrack(track);
  if (!draft || typeof draft.id !== 'string' || draft.assessmentId !== exam.id ||
      !Number.isInteger(draft.index) || draft.index < 0) return false;
  const writing = draft.section === 'writing';
  const reading = draft.section === 'reading';
  const vocabulary = draft.section === 'vocabulary';
  const validIndex = (writing && draft.index < exam.writingTasks.length) ||
    (reading && draft.index < exam.readingTasks.length) ||
    (vocabulary && draft.index < exam.vocabTasks.length);
  const evaluation = draft.evaluation;
  return validIndex && typeof draft.text === 'string' &&
    (vocabulary && typeof draft.wordMatch === 'boolean' || draft.wordMatch === null) &&
    Array.isArray(draft.writingScores) && draft.writingScores.every(isScore) &&
    draft.writingScores.length === (writing ? draft.index : exam.writingTasks.length) &&
    Array.isArray(draft.readingAnswers) &&
    draft.readingAnswers.every((answer) => answer === null || typeof answer === 'string') &&
    draft.readingAnswers.length === (writing ? 0 : reading ? draft.index : exam.readingTasks.length) &&
    Array.isArray(draft.vocabularyScores) && draft.vocabularyScores.every(isScore) &&
    draft.vocabularyScores.length === (vocabulary ? draft.index : 0) &&
    Array.isArray(draft.strokes) && draft.strokes.every((stroke) =>
      Array.isArray(stroke) && stroke.every((point) => point &&
        Number.isFinite(point.x) && Number.isFinite(point.y) && Number.isFinite(point.pressure),
      ),
    ) &&
    (evaluation === null || Boolean(evaluation && !reading && draft.strokes.length &&
      (!vocabulary || draft.wordMatch !== null) &&
      [evaluation.overallScore, evaluation.pathAccuracy, evaluation.directionScore,
        evaluation.proportionScore, evaluation.continuityScore].every(isScore) &&
      typeof evaluation.passed === 'boolean' && typeof evaluation.headline === 'string' &&
      isStringArray(evaluation.feedback)));
}

function readProfiles(json: string): AppStorageState | null {
  const parsed = JSON.parse(json) as AppStorageState;
  if (!parsed || !Array.isArray(parsed.profiles) || !parsed.profiles.length ||
      !parsed.profiles.every(validProfile) ||
      new Set(parsed.profiles.map((profile) => profile.id)).size !== parsed.profiles.length) return null;
  for (const profile of parsed.profiles) {
    if (!profile.assessmentDrafts) continue;
    const drafts = profile.assessmentDrafts;
    profile.assessmentDrafts = {};
    for (const track of tracks) {
      const draft = drafts[track];
      if (draft && validDraft(draft, track) && !profile.testAttempts.some((attempt) => attempt.id === draft.id)) {
        profile.assessmentDrafts[track] = draft;
      }
    }
  }
  return parsed;
}

export function loadStorageState(): AppStorageState {
  storageProblem = null;
  let raw: string | null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    storageProblem = 'unavailable';
    return createInitialState();
  }
  if (raw === null) {
    const initial = createInitialState();
    saveStorageState(initial);
    return initial;
  }
  try {
    const parsed = readProfiles(raw);
    if (parsed) {
      let migrated = false;
      // Keep the original one-time starter-name migration.
      if ((parsed.version ?? 1) < 2) {
        parsed.profiles = parsed.profiles.map((profile) =>
          profile.name === 'Clara' ? { ...profile, name: 'River' } : profile);
        parsed.version = SCHEMA_VERSION;
        migrated = true;
      }
      if (!parsed.profiles.some((profile) => profile.id === parsed.activeProfileId)) {
        parsed.activeProfileId = parsed.profiles[0].id;
        migrated = true;
      }
      if (migrated) saveStorageState(parsed);
      return parsed;
    }
  } catch {
    // Leave the original data available for recovery.
  }
  storageProblem = 'corrupt';
  return createInitialState();
}

export function saveStorageState(state: AppStorageState, restore = false): boolean {
  if (storageProblem === 'corrupt' && !restore) return false;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    storageProblem = null;
    return true;
  } catch {
    if (storageProblem !== 'corrupt') storageProblem = 'unavailable';
    return false;
  }
}

export function updateProfileInState(
  state: AppStorageState,
  profileId: string,
  updater: (profile: StudentProfile) => StudentProfile,
): AppStorageState {
  return {
    ...state,
    profiles: state.profiles.map((p) => (p.id === profileId ? updater(p) : p)),
  };
}

export function recordItemCompletion(
  profile: StudentProfile,
  lessonId: string,
  itemId: string,
  score: number,
  totalItemsInLesson: number,
  vocabId?: string,
): StudentProfile {
  const existing: LessonProgress = profile.lessonProgress[lessonId] ?? {
    lessonId,
    bestScore: 0,
    completedItemIds: [],
    mastered: false,
    lastPracticedAt: new Date().toISOString(),
  };

  const completedSet = new Set(existing.completedItemIds);
  if (score >= 65) {
    completedSet.add(itemId);
  }
  const completedItemIds = Array.from(completedSet);
  const bestScore = Math.max(existing.bestScore, score);
  const mastered =
    existing.mastered || (completedItemIds.length >= totalItemsInLesson && bestScore >= 72);

  const practicedVocabIds = vocabId
    ? Array.from(new Set([...profile.practicedVocabIds, vocabId]))
    : profile.practicedVocabIds;

  const masteredVocabIds =
    vocabId && score >= 75
      ? Array.from(new Set([...profile.masteredVocabIds, vocabId]))
      : profile.masteredVocabIds;

  return {
    ...profile,
    practicedVocabIds,
    masteredVocabIds,
    lessonProgress: {
      ...profile.lessonProgress,
      [lessonId]: {
        lessonId,
        bestScore,
        completedItemIds,
        mastered,
        lastPracticedAt: new Date().toISOString(),
      },
    },
  };
}

export function recordTestAttempt(
  profile: StudentProfile,
  attempt: TestAttempt,
  practicedVocabIds: string[] = [],
): StudentProfile {
  if (profile.testAttempts.some((entry) => entry.id === attempt.id)) return profile;
  return {
    ...profile,
    practicedVocabIds: Array.from(new Set([...profile.practicedVocabIds, ...practicedVocabIds])),
    masteredVocabIds: attempt.passed
      ? Array.from(new Set([...profile.masteredVocabIds, ...practicedVocabIds]))
      : profile.masteredVocabIds,
    testAttempts: [attempt, ...profile.testAttempts].slice(0, 30),
  };
}

export function exportProfilesJson(state: AppStorageState): string {
  return JSON.stringify(state, null, 2);
}

export function importProfilesJson(jsonText: string): AppStorageState | null {
  try {
    const parsed = readProfiles(jsonText);
    if (!parsed) return null;
    return {
      version: SCHEMA_VERSION,
      activeProfileId: parsed.profiles.some((p) => p.id === parsed.activeProfileId)
        ? parsed.activeProfileId
        : parsed.profiles[0].id,
      profiles: parsed.profiles,
    };
  } catch {
    return null;
  }
}

export function finishDraft(profile: StudentProfile, attempt: TestAttempt, vocabIds: string[]): StudentProfile {
  if (profile.assessmentDrafts?.[attempt.track]?.id !== attempt.id) return profile;
  const assessmentDrafts = { ...profile.assessmentDrafts };
  delete assessmentDrafts[attempt.track];
  return { ...recordTestAttempt(profile, attempt, vocabIds), assessmentDrafts };
}
