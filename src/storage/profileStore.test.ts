import { describe, expect, it } from 'vitest';
import {
  createProfile,
  exportProfilesJson,
  importProfilesJson,
  recordItemCompletion,
  recordTestAttempt,
} from './profileStore';
import { BONUS_STROKES_LESSON, CURRICULUM, getLessonById } from '../data/curriculum';
import { VOCABULARY, getVocabById, getVocabByTrack } from '../data/vocabulary';
import { ASSESSMENTS } from '../data/assessments';
import { buildCursiveWord } from '../cursive/wordBuilder';

describe('Multi-Profile Store & Curriculum Integrity', () => {
  it('creates grade-aligned student profiles with handedness and exports/imports cleanly', () => {
    const river = createProfile({ name: 'River', gradeBand: 'grades-1-2', handedness: 'right' });
    const henry = createProfile({ name: 'Henry', gradeBand: 'grades-3-4', handedness: 'left' });

    expect(river.track).toBe('beginner');
    expect(henry.track).toBe('intermediate');
    expect(henry.handedness).toBe('left');

    const json = exportProfilesJson({
      version: 1,
      activeProfileId: henry.id,
      profiles: [river, henry],
    });
    const restored = importProfilesJson(json);
    expect(restored).not.toBeNull();
    expect(restored?.profiles).toHaveLength(2);
    expect(restored?.activeProfileId).toBe(henry.id);
  });

  it('tracks lesson mastery and vocabulary mastery accurately', () => {
    let student = createProfile({ name: 'Maya', gradeBand: 'grades-1-2' });
    student = recordItemCompletion(student, 'beg-3-first-words', 'beg-3-cat', 84, 2, 'cat');
    expect(student.lessonProgress['beg-3-first-words'].mastered).toBe(false);
    expect(student.masteredVocabIds).toContain('cat');

    student = recordItemCompletion(student, 'beg-3-first-words', 'beg-3-sun', 78, 2, 'sun');
    expect(student.lessonProgress['beg-3-first-words'].mastered).toBe(true);
    expect(student.masteredVocabIds).toEqual(['cat', 'sun']);
  });

  it('archives examination transcripts to student profiles', () => {
    let student = createProfile({ name: 'Noah', gradeBand: 'grades-5-plus' });
    student = recordTestAttempt(
      student,
      {
        id: 'exam-1',
        assessmentId: 'exam-advanced',
        assessmentTitle: 'Advanced Penmanship & Literacy Examination',
        track: 'advanced',
        date: '2026-11-22T00:00:00Z',
        overallPercent: 86,
        passed: true,
        sections: [],
        recommendedLessonIds: ['adv-1-latin-roots'],
      },
      ['postscript', 'eloquent'],
    );
    expect(student.testAttempts).toHaveLength(1);
    expect(student.masteredVocabIds).toContain('postscript');
    expect(student.masteredVocabIds).toContain('eloquent');
  });

  it('verifies all curriculum lessons, bonus warm-up, vocabulary entries, and exams resolve and compile cleanly', () => {
    for (const lesson of [...CURRICULUM, BONUS_STROKES_LESSON]) {
      expect(lesson.items.length).toBeGreaterThan(0);
      for (const item of lesson.items) {
        const rendered = buildCursiveWord(item.target);
        expect(rendered.strokes.length).toBeGreaterThan(0);
        if (item.vocabId) {
          expect(getVocabById(item.vocabId)).toBeDefined();
        }
      }
    }

    expect(getVocabByTrack('beginner').length).toBeGreaterThanOrEqual(24);
    expect(getVocabByTrack('intermediate').length).toBeGreaterThanOrEqual(24);
    expect(getVocabByTrack('advanced').length).toBeGreaterThanOrEqual(24);

    for (const vocab of VOCABULARY) {
      const rendered = buildCursiveWord(vocab.word);
      expect(rendered.strokes.length).toBeGreaterThan(0);
    }

    for (const exam of ASSESSMENTS) {
      for (const w of exam.writingTasks) {
        expect(buildCursiveWord(w.target).strokes.length).toBeGreaterThan(0);
      }
      for (const r of exam.readingTasks) {
        expect(buildCursiveWord(r.cursiveText).strokes.length).toBeGreaterThan(0);
      }
      for (const v of exam.vocabTasks) {
        expect(getVocabById(v.vocabId)).toBeDefined();
        expect(buildCursiveWord(v.word).strokes.length).toBeGreaterThan(0);
      }
      for (const lid of Object.values(exam.reviewLessons)) {
        expect(getLessonById(lid)).toBeDefined();
      }
    }
  });
});
