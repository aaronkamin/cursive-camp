import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, Check, ClipboardCheck, RotateCcw } from 'lucide-react';
import type { AssessmentDraft, StudentProfile, TestAttempt } from '../types';
import { getAssessmentByTrack } from '../data/assessments';
import { getLessonById } from '../data/curriculum';
import { trackLabel } from '../storage/profileStore';
import { makeAttempt, normalizeAnswer, startDraft } from '../assessment/attempt';
import { evaluateCursiveAttempt } from '../cursive/evaluator';
import { buildCursiveWord } from '../cursive/wordBuilder';
import { CursiveCanvas } from '../components/CursiveCanvas';
import { CursivePreview } from '../components/CursivePreview';

interface AssessmentsPageProps {
  profile: StudentProfile;
  draft?: AssessmentDraft;
  onChangeDraft: (draft: AssessmentDraft) => void;
  onSaveAttempt: (attempt: TestAttempt, practicedVocabIds: string[]) => void;
  onOpenLesson: (lessonId: string) => void;
}

const sectionLabels = { writing: 'Writing', reading: 'Reading Cursive', vocabulary: 'Vocabulary' };
const sectionNumbers = { writing: 1, reading: 2, vocabulary: 3 };
const answerInput = 'mt-1 w-full max-w-sm rounded-lg border border-[#A99C84] bg-white px-3.5 py-2 text-base text-[#1A2B49]';

export const AssessmentsPage: React.FC<AssessmentsPageProps> = ({
  profile, draft, onChangeDraft, onSaveAttempt, onOpenLesson,
}) => {
  const exam = getAssessmentByTrack(profile.track);
  const [open, setOpen] = useState(false);
  const [drawing, setDrawing] = useState(false);
  const [completedAttempt, setCompletedAttempt] = useState<TestAttempt | null>(null);
  const advancedItem = useRef<string | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const actionRef = useRef<HTMLButtonElement>(null);
  const readingRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const stage = completedAttempt ? 'report' : open && draft ? draft.section : 'overview';
  const index = draft?.index ?? 0;
  const taskCount = draft && {
    writing: exam.writingTasks.length,
    reading: exam.readingTasks.length,
    vocabulary: exam.vocabTasks.length,
  }[draft.section];
  const itemKey = draft && `${draft.id}/${draft.section}/${index}`;

  useLayoutEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
    if (stage !== 'overview') window.scrollTo(0, 0);
  }, [stage, index]);

  useEffect(() => {
    const viewport = window.visualViewport;
    const panel = panelRef.current;
    const page = pageRef.current;
    if (!viewport || !panel || !page) return;
    let frame = 0;
    const layout = () => {
      page.style.setProperty('--keyboard-inset',
        `${Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop)}px`);
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const prompt = readingRef.current;
        if (!prompt?.contains(document.activeElement)) return;
        const bounds = prompt.getBoundingClientRect();
        const availableBottom = viewport.offsetTop + viewport.height - panel.offsetHeight;
        if (bounds.top < viewport.offsetTop + 8 || bounds.bottom > availableBottom - 8) {
          window.scrollBy(0, bounds.top - viewport.offsetTop - 8);
        }
      });
    };
    viewport.addEventListener('resize', layout);
    viewport.addEventListener('scroll', layout);
    layout();
    return () => {
      cancelAnimationFrame(frame);
      viewport.removeEventListener('resize', layout);
      viewport.removeEventListener('scroll', layout);
      page.style.removeProperty('--keyboard-inset');
    };
  }, [stage]);

  const startExam = () => {
    onChangeDraft(startDraft(exam));
    setCompletedAttempt(null);
    setOpen(true);
  };

  const exit = () => {
    if (window.confirm('Exit this test? You can resume where you left off.')) setOpen(false);
  };

  const readingTask = exam.readingTasks[index];
  const writingTask = exam.writingTasks[index];
  const vocabTask = exam.vocabTasks[index];
  const hasAnswer = Boolean(draft && normalizeAnswer(draft.text));
  const locked = draft?.wordMatch != null;
  const hasScore = Boolean(draft?.evaluation);
  const canScore = Boolean(draft?.strokes.length && !drawing);
  const atEnd = taskCount === index + 1;
  const actionLabel = stage === 'reading'
    ? atEnd ? 'Continue to Vocabulary' : 'Next Word'
    : !hasScore ? 'Score Writing'
      : stage === 'writing' ? atEnd ? 'Continue to Reading' : 'Next Prompt'
        : atEnd ? 'Finish Test' : 'Next Word';

  const score = () => {
    if (!draft || !canScore) return;
    const target = stage === 'writing' ? writingTask.target : vocabTask.word;
    const evaluation = evaluateCursiveAttempt(draft.strokes, buildCursiveWord(target), exam.track, { allowHorizontalOffset: true });
    const wordMatch = stage === 'vocabulary'
      ? draft.wordMatch ?? (normalizeAnswer(draft.text) === normalizeAnswer(vocabTask.word))
      : null;
    onChangeDraft({ ...draft, evaluation, wordMatch });
    requestAnimationFrame(() => {
      actionRef.current?.scrollIntoView({ block: 'nearest' });
      actionRef.current?.focus({ preventScroll: true });
    });
  };

  const advance = (skip = false) => {
    if (!draft || !itemKey || advancedItem.current === itemKey) return;
    if (stage === 'reading' ? !skip && !hasAnswer : !draft.evaluation || drawing) return;
    advancedItem.current = itemKey;
    const next: AssessmentDraft = {
      ...draft, index: index + 1, strokes: [], evaluation: null, text: '', wordMatch: null,
    };
    if (stage === 'writing') {
      next.writingScores = [...draft.writingScores, draft.evaluation!.overallScore];
      if (atEnd) Object.assign(next, { section: 'reading', index: 0 });
    } else if (stage === 'reading') {
      next.readingAnswers = [...draft.readingAnswers, skip ? null : draft.text];
      if (atEnd) Object.assign(next, { section: 'vocabulary', index: 0 });
    } else if (stage === 'vocabulary') {
      next.vocabularyScores = [
        ...draft.vocabularyScores,
        (draft.wordMatch ? 50 : 0) + draft.evaluation!.overallScore * 0.5,
      ];
      if (atEnd) {
        const attempt = makeAttempt(exam, next);
        onSaveAttempt(attempt, exam.vocabTasks.map((item) => item.vocabId));
        setCompletedAttempt(attempt);
        setOpen(false);
        return;
      }
    }
    onChangeDraft(next);
  };

  const actionHint = stage === 'reading'
    ? hasAnswer ? 'Ready for the next word.' : 'Type an answer or choose Skip Word.'
    : drawing ? 'Lift your finger or pencil to finish the stroke.'
      : hasScore ? `Scored ${draft?.evaluation?.overallScore}%. You can continue or edit your writing.`
        : stage === 'vocabulary' && !hasAnswer && !locked ? 'Type and write your answer. A blank typed answer counts as missed.'
          : draft?.strokes.length ? 'Score your writing to unlock the next step.'
            : 'Write on the lines, then score your writing to continue.';

  return (
    <div ref={pageRef} className="assessment-shell mx-auto max-w-3xl space-y-8 py-2">
      {/* OVERVIEW BOOKLET COVER */}
      {stage === 'overview' && (
        <>
          <section className="workbook-sheet rounded-xl p-6 sm:p-8">
            <div className="text-sm text-[#647082]">
              {trackLabel(exam.track)} Level · About {exam.estimatedMinutes} minutes
            </div>
            <h1 ref={headingRef} tabIndex={-1} className="mt-1 font-academic text-3xl font-semibold text-[#1A2B49]">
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
              {draft && <p className="text-sm text-[#3B4C69]" role="status">
                Saved at {sectionLabels[draft.section]}, item {draft.index + 1} of {taskCount}.
              </p>}
              <div className="flex flex-wrap gap-3">
              {draft && <button type="button" className="secondary-action" onClick={() => {
                if (window.confirm('Start over? This will replace your saved test.')) startExam();
              }}>Start Over</button>}
              <button
                type="button"
                onClick={draft ? () => setOpen(true) : startExam}
                className="inline-flex items-center gap-2 rounded-lg bg-[#1A2B49] px-6 py-3 text-base font-semibold text-[#FFFDF8] transition-colors hover:bg-[#263C63]"
              >
                <ClipboardCheck className="h-4 w-4" />
                <span>{draft ? 'Resume Test' : 'Start Test'}</span>
              </button>
              </div>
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
                        att.passed ? 'text-[#2D5B4E]' : 'text-[#866020]'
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

      {open && draft && stage === draft.section && (
        <section key={itemKey} className="workbook-sheet assessment-sheet rounded-xl p-5 sm:p-7">
          <div className="mb-4 flex items-start justify-between gap-2 border-b border-[#EAE3D3] pb-3">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#647082]">
                Part {sectionNumbers[stage]} of 3 · {sectionLabels[stage]} ({index + 1} of {taskCount})
              </div>
              <h1 ref={headingRef} tabIndex={-1} className="mt-1 font-academic text-2xl font-semibold text-[#1A2B49]">
                {stage === 'writing' ? writingTask.label : stage === 'reading'
                  ? 'What does this word say?' : 'Name the word and write it in cursive'}
              </h1>
              {stage === 'writing' && <p className="mt-0.5 text-sm text-[#3B4C69]">{writingTask.guidance}</p>}
            </div>
            <button type="button" onClick={exit} className="px-2 text-sm font-medium text-[#647082]">Exit</button>
          </div>

          {stage === 'reading' ? (
            <form onSubmit={(event) => { event.preventDefault(); advance(); }}>
              <div ref={readingRef} className="space-y-2">
                <p className="text-sm font-medium text-[#5A6577]">{readingTask.contextNote}</p>
                <div className="rounded-lg border border-[#EAE3D3] bg-[#FFFDF8] px-3 py-1">
                  <CursivePreview text={readingTask.cursiveText} height={78} ariaLabel="Cursive reading prompt" />
                </div>
                <label htmlFor="reading-answer" className="block text-sm font-medium">Type the word you read</label>
                <input id="reading-answer" type="text" autoCapitalize="none" autoCorrect="off"
                  autoComplete="off" spellCheck={false} maxLength={150} enterKeyHint="next"
                  value={draft.text} onChange={(event) => onChangeDraft({ ...draft, text: event.target.value })}
                  className={answerInput} aria-describedby="test-action-hint" />
              </div>
            </form>
          ) : (
            <>
              {stage === 'vocabulary' && (
                <div className="mb-4 space-y-2 border-l-2 border-[#2D5B4E] pl-4">
                  <p className="font-academic text-lg">{vocabTask.clue}</p>
                  <label htmlFor="vocab-answer" className="block text-sm font-medium">
                    {locked ? 'Your answer is locked' : 'First, type the word'}
                  </label>
                  <input id="vocab-answer" type="text" autoCapitalize="none" autoCorrect="off"
                    autoComplete="off" spellCheck={false} maxLength={150} enterKeyHint="done"
                    value={draft.text} readOnly={locked} className={answerInput}
                    onChange={(event) => { if (!locked) onChangeDraft({ ...draft, text: event.target.value }); }} />
                  {locked && <p role="status" className="text-sm">
                    Word check: <strong>{vocabTask.word}</strong>. {draft.wordMatch ? 'Recalled accurately.' : 'This is the word that matches the clue.'}
                  </p>}
                </div>
              )}
              <CursiveCanvas targetText={stage === 'writing' ? writingTask.target : vocabTask.word}
                track={exam.track} examMode hideReferenceInExam={stage === 'vocabulary'}
                examInk={draft} onDrawingChange={setDrawing}
                onInkEdit={(strokes) => onChangeDraft({ ...draft, strokes, evaluation: null })} />
            </>
          )}
        </section>
      )}

      {open && draft && stage === draft.section && (
        <div ref={panelRef} className="test-action-bar">
          <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2">
            <p id="test-action-hint" className="text-sm text-[#3B4C69]" aria-live="polite">{actionHint}</p>
            <div className="ml-auto flex items-center gap-2">
              {stage === 'reading' && <button type="button" className="secondary-action" onClick={(event) => { if (event.detail < 2) advance(true); }}>Skip Word</button>}
              <button ref={actionRef} type="button" aria-describedby="test-action-hint"
                disabled={stage === 'reading' ? !hasAnswer : !hasScore && !canScore}
                onClick={(event) => {
                  if (event.detail > 1) return;
                  if (stage === 'reading' || hasScore) advance(); else score();
                }}
                className="inline-flex items-center gap-2 rounded-lg bg-[#1A2B49] px-4 py-2 text-sm font-semibold text-white disabled:bg-[#EAE3D3] disabled:text-[#5A6577]">
                {actionLabel} {stage !== 'reading' && !hasScore ? <Check size={16} /> : <ArrowRight size={16} />}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* REPORT CARD */}
      {stage === 'report' && completedAttempt && (
        <section className="workbook-sheet rounded-xl p-6 sm:p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#EAE3D3] pb-5">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#647082]">
                Test Result · {profile.name}
              </div>
              <h1 ref={headingRef} tabIndex={-1} className="mt-1 font-academic text-3xl font-semibold text-[#1A2B49]">
                {completedAttempt.assessmentTitle}
              </h1>
            </div>
            <div className="text-right">
              <div
                className={`font-academic text-4xl font-bold ${
                  completedAttempt.passed ? 'text-[#2D5B4E]' : 'text-[#866020]'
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
              onClick={() => setCompletedAttempt(null)}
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
