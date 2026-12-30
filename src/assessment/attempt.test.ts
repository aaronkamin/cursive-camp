import { describe, expect, it } from 'vitest';
import { getAssessmentByTrack } from '../data/assessments';
import { createProfile, finishDraft } from '../storage/profileStore';
import { makeAttempt, startDraft } from './attempt';

const exam = getAssessmentByTrack('beginner');

describe('assessment reports', () => {
  it('recommends lessons for the lowest section and includes ties', () => {
    const draft = {
      ...startDraft(exam),
      writingScores: [80, 80, 80],
      readingAnswers: ['hat', 'map', 'moon'],
      vocabularyScores: [80, 80],
    };
    expect(makeAttempt(exam, draft).recommendedLessonIds).toEqual([
      'beg-1-alphabet-am', 'beg-4-nature-words',
    ]);
    expect(makeAttempt(exam, { ...draft, readingAnswers: [null, 'map', 'moon'] })
      .recommendedLessonIds).toEqual(['beg-3-first-words']);
  });

  it('archives the matching draft only once and keeps drafts for other tracks', () => {
    const beginner = startDraft(exam);
    const intermediate = startDraft(getAssessmentByTrack('intermediate'));
    const original = {
      ...createProfile({ name: 'Test Learner', gradeBand: 'grades-1-2' }),
      assessmentDrafts: { beginner, intermediate },
    };
    const attempt = makeAttempt(exam, beginner);
    const saved = finishDraft(original, attempt, ['pen']);
    const replayed = finishDraft(saved, attempt, ['pen']);
    expect(replayed).toBe(saved);
    expect(saved.testAttempts).toEqual([attempt]);
    expect(saved.assessmentDrafts).toEqual({ intermediate });
    expect(saved.practicedVocabIds).toEqual(['pen']);
  });
});
