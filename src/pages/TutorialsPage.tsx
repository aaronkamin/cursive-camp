import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronUp,
  List,
} from 'lucide-react';
import { Lesson, StrokeEvaluation, StudentProfile, VocabEntry } from '../types';
import { BONUS_STROKES_LESSON, getLessonById, getLessonsByTrack } from '../data/curriculum';
import { getVocabById } from '../data/vocabulary';
import { getGlyph } from '../cursive/glyphs';
import { trackLabel } from '../storage/profileStore';
import { CursiveCanvas } from '../components/CursiveCanvas';
import { AudioPronounce } from '../components/AudioPronounce';

interface TutorialsPageProps {
  profile: StudentProfile;
  initialLessonId?: string | null;
  wordQueue?: { words: VocabEntry[]; startIndex: number } | null;
  onClearWordQueue?: () => void;
  onRecordItemResult: (
    lessonId: string,
    itemId: string,
    score: number,
    totalItems: number,
    vocabId?: string,
  ) => void;
  onRecordVocabStandalone: (vocabId: string, score: number) => void;
}

export const TutorialsPage: React.FC<TutorialsPageProps> = ({
  profile,
  initialLessonId,
  wordQueue,
  onClearWordQueue,
  onRecordItemResult,
  onRecordVocabStandalone,
}) => {
  const lessons = useMemo(() => getLessonsByTrack(profile.track), [profile.track]);

  const [selectedLessonId, setSelectedLessonId] = useState<string>(
    initialLessonId && getLessonById(initialLessonId) ? initialLessonId : lessons[0]?.id ?? '',
  );
  const [itemIndex, setItemIndex] = useState(0);
  const [queueIndex, setQueueIndex] = useState(wordQueue?.startIndex ?? 0);
  const [lessonDrawerOpen, setLessonDrawerOpen] = useState(false);
  const [showTips, setShowTips] = useState(false);

  // Sync word queue start position whenever a new queue is launched
  useEffect(() => {
    if (wordQueue) {
      setQueueIndex(Math.max(0, Math.min(wordQueue.words.length - 1, wordQueue.startIndex)));
    }
  }, [wordQueue]);

  // Apply explicit lesson navigation from Desk or Test Report only when initialLessonId changes
  useEffect(() => {
    if (!initialLessonId) return;
    const found = getLessonById(initialLessonId);
    if (found) {
      setSelectedLessonId(found.id);
      setItemIndex(0);
    }
  }, [initialLessonId]);

  // If the student switches learning track (Beginner / Intermediate / Advanced),
  // ensure the active lesson belongs to the new track.
  useEffect(() => {
    setSelectedLessonId((currentId) => {
      if (currentId === BONUS_STROKES_LESSON.id) return currentId;
      if (lessons.some((l) => l.id === currentId)) return currentId;
      setItemIndex(0);
      return lessons[0]?.id ?? '';
    });
  }, [lessons]);

  const isWordQueueMode = Boolean(wordQueue && wordQueue.words.length > 0);
  const currentQueueWord = isWordQueueMode
    ? wordQueue!.words[queueIndex] ?? wordQueue!.words[0]
    : undefined;

  const isBonusLesson = !isWordQueueMode && selectedLessonId === BONUS_STROKES_LESSON.id;
  const activeLessonIndex = isBonusLesson
    ? -1
    : Math.max(
        0,
        lessons.findIndex((l) => l.id === selectedLessonId),
      );
  const activeLesson: Lesson | undefined = isBonusLesson
    ? BONUS_STROKES_LESSON
    : lessons[activeLessonIndex] ?? lessons[0];
  const activeItem = activeLesson?.items[itemIndex] ?? activeLesson?.items[0];

  const activeVocab = currentQueueWord
    ? currentQueueWord
    : activeItem?.vocabId
      ? getVocabById(activeItem.vocabId)
      : undefined;

  const targetText = currentQueueWord ? currentQueueWord.word : activeItem?.target ?? 'a';
  const singleGlyphInfo = getGlyph(targetText);
  const lessonProg = activeLesson ? profile.lessonProgress[activeLesson.id] : undefined;

  const handleEvaluated = (result: StrokeEvaluation) => {
    if (currentQueueWord) {
      onRecordVocabStandalone(currentQueueWord.id, result.overallScore);
      return;
    }
    if (activeLesson && activeItem) {
      onRecordItemResult(
        activeLesson.id,
        activeItem.id,
        result.overallScore,
        activeLesson.items.length,
        activeItem.vocabId,
      );
    }
  };

  // Determine Next button availability & behavior for BOTH Word Queue and Lessons
  const hasNextQueueWord = Boolean(
    isWordQueueMode && wordQueue && wordQueue.words.length > 1,
  );
  const hasNextItem = Boolean(
    !isWordQueueMode && activeLesson && itemIndex < activeLesson.items.length - 1,
  );
  const hasNextLesson = Boolean(
    !isWordQueueMode && (isBonusLesson ? lessons.length > 0 : activeLessonIndex < lessons.length - 1),
  );

  const handleNextStep = () => {
    if (isWordQueueMode && wordQueue) {
      setQueueIndex((i) => (i + 1) % wordQueue.words.length);
      return;
    }
    if (hasNextItem) {
      setItemIndex((i) => i + 1);
    } else if (isBonusLesson && lessons[0]) {
      setSelectedLessonId(lessons[0].id);
      setItemIndex(0);
    } else if (hasNextLesson) {
      const next = lessons[activeLessonIndex + 1];
      setSelectedLessonId(next.id);
      setItemIndex(0);
    }
  };

  const nextButtonLabel = isWordQueueMode
    ? wordQueue && queueIndex >= wordQueue.words.length - 1
      ? 'Start List Again'
      : 'Next Word'
    : hasNextItem
      ? activeItem?.vocabId
        ? 'Next Word'
        : 'Next'
      : 'Next Lesson';

  const shortItemLabel = (target: string, fallbackPrompt: string) => {
    if (target.startsWith('stroke:')) {
      return fallbackPrompt.replace(' Stroke', '').replace(' Downstroke', '');
    }
    if (/^[A-Z] [a-z]$/.test(target)) {
      return target.replace(' ', '');
    }
    return target;
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5 py-1">
      {/* Quiet Top Lesson / Word Queue Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {isWordQueueMode && wordQueue ? (
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClearWordQueue}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#3B4C69] hover:text-[#1A2B49]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Lessons</span>
            </button>
            <span className="text-sm text-[#647082]">
              · Word {queueIndex + 1} of {wordQueue.words.length}
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setLessonDrawerOpen((v) => !v)}
              className="inline-flex items-center gap-2 rounded-lg border border-[#DDD5C3] bg-[#FFFDF8] px-3.5 py-1.5 text-sm font-semibold text-[#1A2B49] transition-colors hover:border-[#1A2B49]/40"
            >
              <List className="h-4 w-4 text-[#5A6577]" />
              <span>
                {isBonusLesson
                  ? 'Bonus Warm-Up'
                  : `Lesson ${activeLessonIndex + 1} of ${lessons.length}`}
              </span>
              {lessonDrawerOpen ? (
                <ChevronUp className="h-4 w-4 text-[#5A6577]" />
              ) : (
                <ChevronDown className="h-4 w-4 text-[#5A6577]" />
              )}
            </button>
            {activeLesson && (
              <span className="hidden text-sm text-[#5A6577] sm:inline">
                {activeLesson.title}
              </span>
            )}
          </div>
        )}

        {!isWordQueueMode && activeLesson && (
          <button
            type="button"
            onClick={() => setShowTips((v) => !v)}
            className="text-sm font-medium text-[#5A6577] hover:text-[#1A2B49]"
          >
            {showTips ? 'Hide lesson notes' : 'Lesson notes'}
          </button>
        )}
      </div>

      {/* Collapsible Lesson Chooser */}
      {!isWordQueueMode && lessonDrawerOpen && (
        <div className="workbook-sheet rounded-xl p-4">
          <div className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-[#647082]">
            {trackLabel(profile.track)} Lessons
          </div>
          <div className="divide-y divide-[#EFEADE]">
            {lessons.map((lesson, idx) => {
              const prog = profile.lessonProgress[lesson.id];
              const isSelected = activeLesson?.id === lesson.id;
              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => {
                    setSelectedLessonId(lesson.id);
                    setItemIndex(0);
                    setLessonDrawerOpen(false);
                  }}
                  className={`flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left transition-colors ${
                    isSelected ? 'bg-[#F3EFE4] font-semibold' : 'hover:bg-[#FAF7F0]'
                  }`}
                >
                  <div>
                    <div className="text-sm text-[#1A2B49]">
                      {idx + 1}. {lesson.title}
                    </div>
                    <div className="text-xs text-[#647082]">{lesson.subtitle}</div>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-[#5A6577]">
                    <span>
                      {prog?.completedItemIds.length ?? 0}/{lesson.items.length}
                    </span>
                    {prog?.mastered && <Check className="h-4 w-4 text-[#2D5B4E]" />}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Tucked-away optional bonus warm-up */}
          <div className="mt-3 border-t border-[#E2DAC8] pt-3">
            <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#647082]">
              Optional Bonus
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedLessonId(BONUS_STROKES_LESSON.id);
                setItemIndex(0);
                setLessonDrawerOpen(false);
              }}
              className={`flex w-full items-center justify-between gap-3 rounded-md px-3 py-2 text-left transition-colors ${
                isBonusLesson ? 'bg-[#F3EFE4] font-semibold' : 'hover:bg-[#FAF7F0]'
              }`}
            >
              <div>
                <div className="text-sm text-[#1A2B49]">{BONUS_STROKES_LESSON.title}</div>
                <div className="text-xs text-[#647082]">{BONUS_STROKES_LESSON.subtitle}</div>
              </div>
              <span className="text-xs text-[#647082]">Warm-up</span>
            </button>
          </div>
        </div>
      )}

      {/* Optional Lesson Notes */}
      {!isWordQueueMode && showTips && activeLesson && (
        <div className="rounded-lg border border-[#E2DAC8] bg-[#EFEADE]/60 px-5 py-4 text-sm text-[#3B4C69]">
          <p className="font-medium text-[#1A2B49]">{activeLesson.objective}</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
            {activeLesson.keyPoints.map((pt, idx) => (
              <li key={idx}>{pt}</li>
            ))}
          </ul>
        </div>
      )}

      {/* SINGLE OPEN WORKBOOK PAGE */}
      <section className="workbook-sheet rounded-xl p-5 sm:p-8">
        {/* Clean Item / Word Strip inside the page */}
        {isWordQueueMode && wordQueue ? (
          <div className="mb-6 flex flex-wrap items-center gap-1.5 border-b border-[#EAE3D3] pb-4">
            {wordQueue.words.map((entry, idx) => {
              const mastered = profile.masteredVocabIds.includes(entry.id);
              const current = idx === queueIndex;
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => setQueueIndex(idx)}
                  className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-sm font-medium transition-colors ${
                    current
                      ? 'bg-[#1A2B49] text-[#FFFDF8]'
                      : mastered
                        ? 'bg-[#EDF4F0] text-[#2D5B4E] hover:bg-[#E1ECE6]'
                        : 'bg-[#F5F1E7] text-[#3B4C69] hover:bg-[#EAE4D5]'
                  }`}
                >
                  {mastered && <Check className="h-3 w-3" />}
                  <span>{entry.word}</span>
                </button>
              );
            })}
          </div>
        ) : (
          activeLesson && (
            <div className="mb-6 flex flex-wrap items-center gap-1.5 border-b border-[#EAE3D3] pb-4">
              {activeLesson.items.map((item, idx) => {
                const done = lessonProg?.completedItemIds.includes(item.id);
                const current = idx === itemIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setItemIndex(idx)}
                    className={`inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                      current
                        ? 'bg-[#1A2B49] text-[#FFFDF8]'
                        : done
                          ? 'bg-[#EDF4F0] text-[#2D5B4E] hover:bg-[#E1ECE6]'
                          : 'bg-[#F5F1E7] text-[#3B4C69] hover:bg-[#EAE4D5]'
                    }`}
                  >
                    {done && <Check className="h-3.5 w-3.5" />}
                    <span>{shortItemLabel(item.target, item.prompt)}</span>
                  </button>
                );
              })}
            </div>
          )
        )}

        {/* Current Letter / Word Heading & Single Clear Instruction */}
        <div className="mb-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h1 className="font-academic text-3xl font-semibold text-[#1A2B49]">
              {currentQueueWord ? currentQueueWord.word : activeItem?.prompt}
            </h1>
            {activeVocab && <AudioPronounce text={activeVocab.word} label="Listen" />}
          </div>

          <p className="mt-1 text-[15px] text-[#3B4C69]">
            {activeVocab?.cursiveNote ?? singleGlyphInfo?.instruction ?? activeItem?.hint}
          </p>

          {/* Integrated Dictionary Line for vocabulary words */}
          {activeVocab && (
            <div className="mt-4 border-l-2 border-[#2D5B4E]/45 pl-4 text-sm text-[#3B4C69]">
              <div>
                <span className="font-semibold text-[#1A2B49]">{activeVocab.word}</span>{' '}
                <span className="italic text-[#647082]">
                  ({activeVocab.partOfSpeech} · {activeVocab.syllables})
                </span>{' '}
                — {activeVocab.definition}
              </div>
              <div className="mt-1 text-xs text-[#647082]">{activeVocab.etymology}</div>
            </div>
          )}
        </div>

        {/* Interactive Ruled Writing Sheet */}
        <CursiveCanvas
          targetText={targetText}
          track={profile.track}
          defaultScaffold="trace"
          onEvaluated={handleEvaluated}
          onNext={hasNextQueueWord || hasNextItem || hasNextLesson ? handleNextStep : undefined}
          nextLabel={nextButtonLabel}
        />
      </section>
    </div>
  );
};
