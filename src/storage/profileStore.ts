import {
  AppStorageState,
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

export function loadStorageState(): AppStorageState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createInitialState();
      saveStorageState(initial);
      return initial;
    }
    const parsed = JSON.parse(raw) as AppStorageState;
    if (!parsed || !Array.isArray(parsed.profiles) || parsed.profiles.length === 0) {
      const initial = createInitialState();
      saveStorageState(initial);
      return initial;
    }
    // One-time v1 -> v2 migration for legacy starter profile "Clara" -> "River".
    // Never renames profiles created on v2+, so new students named Clara keep their name.
    let migrated = false;
    if ((parsed.version ?? 1) < 2) {
      parsed.profiles = parsed.profiles.map((p) => {
        if (p.name === 'Clara') {
          return { ...p, name: 'River' };
        }
        return p;
      });
      parsed.version = SCHEMA_VERSION;
      migrated = true;
    }
    const activeExists = parsed.profiles.some((p) => p.id === parsed.activeProfileId);
    if (!activeExists) {
      parsed.activeProfileId = parsed.profiles[0].id;
      migrated = true;
    }
    if (migrated) {
      saveStorageState(parsed);
    }
    return parsed;
  } catch {
    return createInitialState();
  }
}

export function saveStorageState(state: AppStorageState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota/private-mode errors gracefully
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
    const parsed = JSON.parse(jsonText) as AppStorageState;
    if (!parsed || !Array.isArray(parsed.profiles) || parsed.profiles.length === 0) {
      return null;
    }
    const valid = parsed.profiles.every(
      (p) => typeof p.id === 'string' && typeof p.name === 'string' && typeof p.track === 'string',
    );
    if (!valid) return null;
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
