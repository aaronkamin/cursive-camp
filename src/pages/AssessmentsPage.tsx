import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, ClipboardCheck, RotateCcw } from 'lucide-react';
import { StrokeEvaluation, StudentProfile, TestAttempt } from '../types';
import { getAssessmentByTrack } from '../data/assessments';
import { getLessonById } from '../data/curriculum';
import { trackLabel } from '../storage/profileStore';
import { CursiveCanvas } from '../components/CursiveCanvas';
import { CursivePreview } from '../components/CursivePreview';

interface AssessmentsPageProps {
  profile: StudentProfile;
  onSaveAttempt: (attempt: TestAttempt, practicedVocabIds: string[]) => void;
  onOpenLesson: (lessonId: string) => void;
}

type ExamStage = 'overview' | 'writing' | 'reading' | 'vocabulary' | 'report';

export const AssessmentsPage: React.FC<AssessmentsPageProps> = ({
  profile,
  onSaveAttempt,
  onOpenLesson,
}) => {
  const exam = useMemo(() => getAssessmentByTrack(profile.track), [profile.track]);

  const [stage, setStage] = useState<ExamStage>('overview');
  const [writingIdx, setWritingIdx] = useState(0);
  const [writingScores, setWritingScores] = useState<Record<string, number>>({});
  const [currentWritingEval, setCurrentWritingEval] = useState<StrokeEvaluation | null>(null);

  const [readingAnswers, setReadingAnswers] = useState<Record<string, string>>({});

  const [vocabIdx, setVocabIdx] = useState(0);
  const [vocabTextInput, setVocabTextInput] = useState('');
  const [vocabResults, setVocabResults] = useState<
    Record<string, { wordMatch: boolean; penmanshipScore: number }>
  >({});
  const [currentVocabEval, setCurrentVocabEval] = useState<StrokeEvaluation | null>(null);

  const [completedAttempt, setCompletedAttempt] = useState<TestAttempt | null>(null);

  // Reset active exam cleanly if the student switches learning level mid-test
  useEffect(() => {
    setStage('overview');
    setWritingIdx(0);
    setWritingScores({});
    setCurrentWritingEval(null);
    setReadingAnswers({});
    setVocabIdx(0);
    setVocabTextInput('');
    setVocabResults({});
    setCurrentVocabEval(null);
    setCompletedAttempt(null);
  }, [profile.track]);

  const startExam = () => {
    setStage('writing');
    setWritingIdx(0);
    setWritingScores({});
    setCurrentWritingEval(null);
    setReadingAnswers({});
    setVocabIdx(0);
    setVocabTextInput('');
    setVocabResults({});
    setCurrentVocabEval(null);
    setCompletedAttempt(null);
  };

  const currentWritingTask = exam.writingTasks[writingIdx];
  const currentVocabTask = exam.vocabTasks[vocabIdx];

  const handleWritingEvaluated = (res: StrokeEvaluation) => {
    setCurrentWritingEval(res);
    setWritingScores((prev) => ({
      ...prev,
      [currentWritingTask.id]: Math.max(prev[currentWritingTask.id] ?? 0, res.overallScore),
    }));
  };

  const advanceWriting = () => {
    setCurrentWritingEval(null);
    if (writingIdx < exam.writingTasks.length - 1) {
      setWritingIdx((i) => i + 1);
    } else {
      setStage('reading');
    }
  };

  const handleVocabEvaluated = (res: StrokeEvaluation) => {
    setCurrentVocabEval(res);
    const wordMatch =
      vocabTextInput.trim().toLowerCase() === currentVocabTask.word.toLowerCase();
    setVocabResults((prev) => ({
      ...prev,
      [currentVocabTask.id]: {
        wordMatch,
        penmanshipScore: res.overallScore,
      },
    }));
  };

  const finalizeExam = (
    finalVocabMap: Record<string, { wordMatch: boolean; penmanshipScore: number }>,
  ) => {
    const writingAvg = Math.round(
      exam.writingTasks.reduce((sum, t) => sum + (writingScores[t.id] ?? 0), 0) /
        Math.max(1, exam.writingTasks.length),
    );

    const readingCorrect = exam.readingTasks.filter(
      (r) =>
        (readingAnswers[r.id] ?? '').trim().toLowerCase() === r.cursiveText.trim().toLowerCase(),
    ).length;
    const readingPct = Math.round((readingCorrect / Math.max(1, exam.readingTasks.length)) * 100);

    const vocabPct = Math.round(
      exam.vocabTasks.reduce((sum, v) => {
        const entry = finalVocabMap[v.id];
        if (!entry) return sum;
        return sum + (entry.wordMatch ? 50 : 0) + entry.penmanshipScore * 0.5;
      }, 0) / Math.max(1, exam.vocabTasks.length),
    );

    const overallPercent = Math.round(writingAvg * 0.45 + readingPct * 0.25 + vocabPct * 0.3);
    const passed = overallPercent >= exam.passPercent;

    const attempt: TestAttempt = {
      id: `exam-${Date.now()}`,
      assessmentId: exam.id,
      assessmentTitle: exam.title,
      track: exam.track,
      date: new Date().toISOString(),
      overallPercent,
      passed,
      sections: [
        {
          sectionTitle: 'Writing',
          score: writingAvg,
          maxScore: 100,
          notes:
            writingAvg >= 78
              ? 'Steady letterform control and clean baseline contact.'
              : 'Spend a few minutes reviewing the stroke-family tutorials.',
        },
        {
          sectionTitle: 'Reading Cursive',
          score: readingPct,
          maxScore: 100,
          notes: `${readingCorrect} of ${exam.readingTasks.length} words read accurately.`,
        },
        {
          sectionTitle: 'Vocabulary',
          score: vocabPct,
          maxScore: 100,
          notes:
            vocabPct >= 75
              ? 'Strong word recall paired with clear cursive writing.'
              : 'Review definitions in your Word Notebook before retaking.',
        },
      ],
      recommendedLessonIds: exam.recommendedLessonIds,
    };

    onSaveAttempt(
      attempt,
      exam.vocabTasks.map((v) => v.vocabId),
    );
    setCompletedAttempt(attempt);
    setStage('report');
  };

  const advanceVocab = () => {
    const wordMatch =
      vocabTextInput.trim().toLowerCase() === currentVocabTask.word.toLowerCase();
    const updatedMap = {
      ...vocabResults,
      [currentVocabTask.id]: {
        wordMatch,
        penmanshipScore:
          currentVocabEval?.overallScore ?? vocabResults[currentVocabTask.id]?.penmanshipScore ?? 0,
      },
    };
    setVocabResults(updatedMap);
    setCurrentVocabEval(null);
    setVocabTextInput('');

    if (vocabIdx < exam.vocabTasks.length - 1) {
      setVocabIdx((i) => i + 1);
    } else {
      finalizeExam(updatedMap);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-8 py-2">
      {/* OVERVIEW BOOKLET COVER */}
      {stage === 'overview' && (
        <>
          <section className="workbook-sheet rounded-xl p-6 sm:p-8">
            <div className="text-sm text-[#647082]">
              {trackLabel(exam.track)} Level · About {exam.estimatedMinutes} minutes
            </div>
            <h1 className="mt-1 font-academic text-3xl font-semibold text-[#1A2B49]">
              {exam.title}
            </h1>
            <p className="mt-2 text-[15px] text-[#3B4C69]">{exam.subtitle}</p>

            <ol className="mt-6 space-y-2.5 border-y border-[#EAE3D3] py-5 text-sm text-[#3B4C69]">
              <li>
                <strong className="text-[#1A2B49]">1. Write without tracing</strong> —{' '}
                {exam.writingTasks.length} short prompts on ruled lines.
              </li>
              <li>
                <strong className="text-[#1A2B49]">2. Read cursive</strong> —{' '}
                {exam.readingTasks.length} written words to read and type.
              </li>
              <li>
                <strong className="text-[#1A2B49]">3. Vocabulary in cursive</strong> —{' '}
                {exam.vocabTasks.length} word clues to recall and write.
              </li>
            </ol>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <span className="text-sm text-[#647082]">
                Passing standard: {exam.passPercent}%
              </span>
              <button
                type="button"
                onClick={startExam}
                className="inline-flex items-center gap-2 rounded-lg bg-[#1A2B49] px-6 py-3 text-base font-semibold text-[#FFFDF8] transition-colors hover:bg-[#263C63]"
              >
                <ClipboardCheck className="h-4 w-4" />
                <span>Start Test</span>
              </button>
            </div>
          </section>

          {/* Quiet Ledger of Past Test Results */}
          {profile.testAttempts.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-academic text-xl font-semibold text-[#1A2B49]">
                {profile.name}’s Past Results
              </h2>
              <div className="divide-y divide-[#E2DAC8] border-y border-[#E2DAC8]">
                {profile.testAttempts.map((att) => (
                  <div
                    key={att.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                  >
                    <div>
                      <div className="font-medium text-[#1A2B49]">{att.assessmentTitle}</div>
                      <div className="text-xs text-[#647082]">
                        {new Date(att.date).toLocaleDateString()} ·{' '}
                        {att.passed ? 'Passed' : 'Practice recommended'}
                      </div>
                    </div>
                    <div
                      className={`font-academic text-xl font-bold ${
                        att.passed ? 'text-[#2D5B4E]' : 'text-[#966E29]'
                      }`}
                    >
                      {att.overallPercent}%
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      )}

      {/* PART 1: FREEHAND WRITING */}
      {stage === 'writing' && currentWritingTask && (
        <section className="workbook-sheet rounded-xl p-6 sm:p-8">
          <div className="mb-5 flex items-baseline justify-between gap-2 border-b border-[#EAE3D3] pb-4">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#647082]">
                Part 1 of 3 · Writing ({writingIdx + 1} of {exam.writingTasks.length})
              </div>
              <h1 className="mt-1 font-academic text-2xl font-semibold text-[#1A2B49]">
                {currentWritingTask.label}
              </h1>
              <p className="mt-0.5 text-sm text-[#3B4C69]">{currentWritingTask.guidance}</p>
            </div>
            <button
              type="button"
              onClick={() => setStage('overview')}
              className="text-xs font-medium text-[#647082] hover:text-[#1A2B49]"
            >
              Exit
            </button>
          </div>

          <CursiveCanvas
            targetText={currentWritingTask.target}
            track={exam.track}
            examMode
            onEvaluated={handleWritingEvaluated}
            onNext={currentWritingEval ? advanceWriting : undefined}
            nextLabel={
              writingIdx < exam.writingTasks.length - 1 ? 'Next Prompt' : 'Continue to Reading'
            }
            submitLabel="Score Writing"
          />
        </section>
      )}

      {/* PART 2: CURSIVE READING */}
      {stage === 'reading' && (
        <section className="workbook-sheet rounded-xl p-6 sm:p-8">
          <div className="mb-6 flex items-baseline justify-between gap-2 border-b border-[#EAE3D3] pb-4">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#647082]">
                Part 2 of 3 · Reading Cursive
              </div>
              <h1 className="mt-1 font-academic text-2xl font-semibold text-[#1A2B49]">
                What does each word say?
              </h1>
            </div>
            <button
              type="button"
              onClick={() => setStage('overview')}
              className="text-xs font-medium text-[#647082] hover:text-[#1A2B49]"
            >
              Exit
            </button>
          </div>

          <div className="space-y-6">
            {exam.readingTasks.map((item, idx) => (
              <div key={item.id} className="space-y-2 border-b border-[#EFEADE] pb-6 last:border-b-0">
                <div className="text-sm font-medium text-[#5A6577]">
                  {idx + 1}. {item.contextNote}
                </div>
                <div className="rounded-lg border border-[#EAE3D3] bg-[#FFFDF8] px-3 py-2">
                  <CursivePreview text={item.cursiveText} height={92} variant="ink" />
                </div>
                <input
                  type="text"
                  autoCapitalize="none"
                  autoCorrect="off"
                  autoComplete="off"
                  spellCheck={false}
                  value={readingAnswers[item.id] ?? ''}
                  onChange={(e) =>
                    setReadingAnswers((prev) => ({ ...prev, [item.id]: e.target.value }))
                  }
                  placeholder="Type the word you read..."
                  className="w-full max-w-sm rounded-lg border border-[#D8CEB8] bg-white px-3.5 py-2 text-sm text-[#1A2B49] focus:border-[#1A2B49] focus:outline-none"
                />
              </div>
            ))}
          </div>

          <div className="mt-6 flex justify-end">
            <button
              type="button"
              onClick={() => setStage('vocabulary')}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1A2B49] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#263C63]"
            >
              <span>Continue to Vocabulary</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </section>
      )}

      {/* PART 3: VOCABULARY IN CURSIVE */}
      {stage === 'vocabulary' && currentVocabTask && (
        <section className="workbook-sheet rounded-xl p-6 sm:p-8">
          <div className="mb-5 flex items-baseline justify-between gap-2 border-b border-[#EAE3D3] pb-4">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#647082]">
                Part 3 of 3 · Vocabulary ({vocabIdx + 1} of {exam.vocabTasks.length})
              </div>
              <h1 className="mt-1 font-academic text-2xl font-semibold text-[#1A2B49]">
                Name the word and write it in cursive
              </h1>
            </div>
            <button
              type="button"
              onClick={() => setStage('overview')}
              className="text-xs font-medium text-[#647082] hover:text-[#1A2B49]"
            >
              Exit
            </button>
          </div>

          <div className="mb-6 space-y-3 border-l-2 border-[#2D5B4E] pl-4">
            <p className="font-academic text-lg text-[#1A2B49]">{currentVocabTask.clue}</p>
            <div>
              <label className="block text-xs font-medium text-[#5A6577]">
                First, type the word:
              </label>
              <input
                type="text"
                autoCapitalize="none"
                autoCorrect="off"
                autoComplete="off"
                spellCheck={false}
                value={vocabTextInput}
                onChange={(e) => setVocabTextInput(e.target.value)}
                placeholder="Type the word..."
                className="mt-1 w-full max-w-xs rounded-lg border border-[#D8CEB8] bg-white px-3.5 py-2 text-sm text-[#1A2B49] focus:border-[#1A2B49] focus:outline-none"
              />
            </div>
          </div>

          <CursiveCanvas
            targetText={currentVocabTask.word}
            track={exam.track}
            examMode
            hideReferenceInExam
            onEvaluated={handleVocabEvaluated}
            onNext={currentVocabEval ? advanceVocab : undefined}
            nextLabel={
              vocabIdx < exam.vocabTasks.length - 1 ? 'Next Word' : 'Finish Test'
            }
            submitLabel="Score Writing"
          />

          {currentVocabEval && (
            <div className="mt-4 rounded-lg border border-[#EAE3D3] bg-[#F7F4EC] px-4 py-3 text-sm text-[#1A2B49]">
              Word check:{' '}
              <strong className="font-academic">{currentVocabTask.word}</strong> —{' '}
              {vocabTextInput.trim().toLowerCase() === currentVocabTask.word.toLowerCase() ? (
                <span className="font-medium text-[#2D5B4E]">Recalled accurately.</span>
              ) : (
                <span className="font-medium text-[#966E29]">
                  The matching word for this clue was “{currentVocabTask.word}”.
                </span>
              )}
            </div>
          )}
        </section>
      )}

      {/* REPORT CARD */}
      {stage === 'report' && completedAttempt && (
        <section className="workbook-sheet rounded-xl p-6 sm:p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#EAE3D3] pb-5">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#647082]">
                Test Result · {profile.name}
              </div>
              <h1 className="mt-1 font-academic text-3xl font-semibold text-[#1A2B49]">
                {completedAttempt.assessmentTitle}
              </h1>
            </div>
            <div className="text-right">
              <div
                className={`font-academic text-4xl font-bold ${
                  completedAttempt.passed ? 'text-[#2D5B4E]' : 'text-[#966E29]'
                }`}
              >
                {completedAttempt.overallPercent}%
              </div>
              <div className="text-sm font-medium text-[#5A6577]">
                {completedAttempt.passed ? 'Standard Achieved' : 'More Practice Recommended'}
              </div>
            </div>
          </div>

          <div className="mt-5 divide-y divide-[#EFEADE]">
            {completedAttempt.sections.map((sec) => (
              <div key={sec.sectionTitle} className="flex items-start justify-between gap-4 py-3.5">
                <div>
                  <div className="font-semibold text-[#1A2B49]">{sec.sectionTitle}</div>
                  <div className="text-sm text-[#5A6577]">{sec.notes}</div>
                </div>
                <div className="font-academic text-xl font-bold text-[#1A2B49]">{sec.score}%</div>
              </div>
            ))}
          </div>

          <div className="mt-6 border-t border-[#EAE3D3] pt-5">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#647082]">
              Suggested Lessons to Review
            </div>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {completedAttempt.recommendedLessonIds.map((lid) => {
                const lesson = getLessonById(lid);
                if (!lesson) return null;
                return (
                  <button
                    key={lid}
                    type="button"
                    onClick={() => onOpenLesson(lid)}
                    className="rounded-lg border border-[#DDD5C3] bg-[#F7F4EC] px-3.5 py-1.5 text-sm font-medium text-[#1A2B49] hover:bg-[#EFEADE]"
                  >
                    {lesson.title}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={startExam}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DDD5C3] bg-[#FFFDF8] px-4 py-2 text-sm font-medium text-[#1A2B49] hover:bg-[#F7F4EC]"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Try Again</span>
            </button>
            <button
              type="button"
              onClick={() => setStage('overview')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1A2B49] px-5 py-2 text-sm font-semibold text-white hover:bg-[#263C63]"
            >
              <Check className="h-4 w-4" />
              <span>Done</span>
            </button>
          </div>
        </section>
      )}
    </div>
  );
};
