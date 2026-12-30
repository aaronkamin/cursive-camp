import type { AssessmentBlueprint } from '../data/assessments';
import type { AssessmentDraft, TestAttempt } from '../types';

export function normalizeAnswer(text: string): string {
  return text.normalize('NFKC').toLowerCase().replace(/[\s\p{P}]+/gu, '');
}

export function startDraft(exam: AssessmentBlueprint): AssessmentDraft {
  return {
    id: `exam-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    assessmentId: exam.id,
    section: 'writing',
    index: 0,
    writingScores: [],
    readingAnswers: [],
    vocabularyScores: [],
    text: '',
    wordMatch: null,
    strokes: [],
    evaluation: null,
  };
}

export function makeAttempt(exam: AssessmentBlueprint, draft: AssessmentDraft): TestAttempt {
  const writing = Math.round(draft.writingScores.reduce((sum, score) => sum + score, 0) / exam.writingTasks.length);
  const correct = exam.readingTasks.filter((item, index) => {
    const answer = draft.readingAnswers[index];
    return typeof answer === 'string' && normalizeAnswer(answer) === normalizeAnswer(item.cursiveText);
  }).length;
  const reading = Math.round(correct / exam.readingTasks.length * 100);
  const vocabulary = Math.round(draft.vocabularyScores.reduce((sum, score) => sum + score, 0) / exam.vocabTasks.length);
  const overallPercent = Math.round(writing * 0.45 + reading * 0.25 + vocabulary * 0.3);
  const scores = { writing, reading, vocabulary };
  const weakest = Math.min(writing, reading, vocabulary);
  const reviewSections = ['writing', 'reading', 'vocabulary'] as const;

  return {
    id: draft.id,
    assessmentId: exam.id,
    assessmentTitle: exam.title,
    track: exam.track,
    date: new Date().toISOString(),
    overallPercent,
    passed: overallPercent >= exam.passPercent,
    sections: [
      {
        sectionTitle: 'Writing', score: writing, maxScore: 100,
        notes: writing >= 78
          ? 'Steady letterform control and clean baseline contact.'
          : 'Practice joining letters and resting them on the solid line.',
      },
      {
        sectionTitle: 'Reading Cursive', score: reading, maxScore: 100,
        notes: `${correct} of ${exam.readingTasks.length} words read accurately.`,
      },
      {
        sectionTitle: 'Vocabulary', score: vocabulary, maxScore: 100,
        notes: vocabulary >= 75
          ? 'Strong word recall paired with clear cursive writing.'
          : 'Review definitions in your Word Notebook before retaking.',
      },
    ],
    recommendedLessonIds: reviewSections
      .filter((section) => scores[section] === weakest)
      .map((section) => exam.reviewLessons[section]),
  };
}
