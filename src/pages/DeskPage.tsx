import React, { useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  History,
  Printer,
} from 'lucide-react';
import { NavSection, StudentProfile } from '../types';
import { getLessonsByTrack } from '../data/curriculum';
import { getVocabByTrack } from '../data/vocabulary';
import { trackLabel } from '../storage/profileStore';
import { CursivePreview } from '../components/CursivePreview';
import { AudioPronounce } from '../components/AudioPronounce';

interface DeskPageProps {
  profile: StudentProfile;
  onNavigate: (section: NavSection) => void;
  onOpenLesson: (lessonId: string) => void;
  onPracticeVocab: (word: string, vocabId: string) => void;
}

export const DeskPage: React.FC<DeskPageProps> = ({
  profile,
  onNavigate,
  onOpenLesson,
  onPracticeVocab,
}) => {
  const [showPosture, setShowPosture] = useState(false);

  const trackLessons = getLessonsByTrack(profile.track);
  const trackVocab = getVocabByTrack(profile.track);

  const masteredInTrack = trackLessons.filter(
    (l) => profile.lessonProgress[l.id]?.mastered,
  ).length;

  const nextLessonIndex = trackLessons.findIndex(
    (l) => !profile.lessonProgress[l.id]?.mastered,
  );
  const nextLesson =
    nextLessonIndex >= 0 ? trackLessons[nextLessonIndex] : trackLessons[0];
  const displayLessonNumber = nextLessonIndex >= 0 ? nextLessonIndex + 1 : 1;

  const featuredWord =
    trackVocab.find((v) => !profile.masteredVocabIds.includes(v.id)) ?? trackVocab[0];

  const latestTest = profile.testAttempts.find((t) => t.track === profile.track);

  const postureText =
    profile.handedness === 'left'
      ? 'Tilt your paper 20°–30° clockwise (top-right corner higher) and keep your left wrist straight below the baseline so you can see clearly without smudging.'
      : 'Tilt your paper 20°–30° counter-clockwise (top-left corner higher), rest your forearm lightly, and let your whole arm glide steadily rightward.';

  return (
    <div className="mx-auto max-w-3xl space-y-8 py-2">
      {/* Calm Greeting & Single-Line Progress */}
      <header className="space-y-1.5">
        <h1 className="font-academic text-3xl font-semibold tracking-tight text-[#1A2B49] sm:text-4xl">
          Welcome back, {profile.name}.
        </h1>
        <p className="text-sm text-[#5A6577]">
          {trackLabel(profile.track)} level · {masteredInTrack} of {trackLessons.length} lessons
          complete · {profile.masteredVocabIds.length} vocabulary words mastered
          {latestTest ? ` · Latest test: ${latestTest.overallPercent}%` : ''}
        </p>
      </header>

      {/* ONE Clear Primary Focal Point: Today's Lesson Sheet */}
      <section className="workbook-sheet rounded-xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-[#647082]">
          <span>
            Lesson {displayLessonNumber} of {trackLessons.length} · {trackLabel(profile.track)}
          </span>
          <span>{nextLesson.moduleTitle}</span>
        </div>

        <h2 className="mt-2 font-academic text-2xl font-semibold text-[#1A2B49] sm:text-3xl">
          {nextLesson.title}
        </h2>
        <p className="mt-1.5 max-w-2xl text-[15px] text-[#3B4C69]">{nextLesson.objective}</p>

        {/* Large Ruled Cursive Specimen */}
        <div className="my-6 rounded-lg border border-[#EAE3D3] bg-[#FFFDF8] px-4 py-3">
          <CursivePreview
            text={
              nextLesson.items.find((i) => i.vocabId)?.target ??
              nextLesson.items[0]?.target ??
              'cat'
            }
            height={118}
            variant="ink"
            showStartDots
            showSlantGuides
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onOpenLesson(nextLesson.id)}
            className="inline-flex items-center gap-2.5 rounded-lg bg-[#1A2B49] px-6 py-3 text-base font-semibold text-[#FFFDF8] transition-colors hover:bg-[#263C63]"
          >
            <span>Start Lesson</span>
            <ArrowRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setShowPosture((v) => !v)}
            className="inline-flex items-center gap-1 text-sm font-medium text-[#5A6577] hover:text-[#1A2B49]"
          >
            <span>
              {profile.handedness === 'left' ? 'Left-handed' : 'Right-handed'} posture tip
            </span>
            {showPosture ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </button>
        </div>

        {showPosture && (
          <p className="mt-4 border-t border-[#EAE3D3] pt-4 text-sm leading-relaxed text-[#3B4C69]">
            {postureText}
          </p>
        )}
      </section>

      {/* Quiet Editorial Vocabulary Strip */}
      {featuredWord && (
        <section className="border-t border-[#E2DAC8] pt-6">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <div className="flex items-baseline gap-2.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#2D5B4E]">
                Word to Know
              </span>
              <h3 className="font-academic text-2xl font-semibold text-[#1A2B49]">
                {featuredWord.word}
              </h3>
              <span className="text-sm italic text-[#647082]">
                {featuredWord.partOfSpeech} · {featuredWord.syllables}
              </span>
            </div>
            <AudioPronounce text={featuredWord.word} label="Listen" />
          </div>

          <p className="mt-2 text-[15px] text-[#3B4C69]">{featuredWord.definition}</p>

          <div className="mt-3 flex flex-wrap items-center gap-5 text-sm">
            <button
              type="button"
              onClick={() => onPracticeVocab(featuredWord.word, featuredWord.id)}
              className="font-semibold text-[#1A2B49] underline decoration-[#1A2B49]/40 underline-offset-4 hover:decoration-[#1A2B49]"
            >
              Practice writing “{featuredWord.word}” →
            </button>
            <button
              type="button"
              onClick={() => onNavigate('vocabulary')}
              className="text-[#5A6577] hover:text-[#1A2B49]"
            >
              Open full word notebook
            </button>
          </div>
        </section>
      )}

      {/* Quiet Secondary Doorways (No heavy competing cards) */}
      <nav
        aria-label="Other Camp Activities"
        className="grid gap-3 border-t border-[#E2DAC8] pt-6 sm:grid-cols-3"
      >
        <button
          type="button"
          onClick={() => onNavigate('assessments')}
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-[#EFEADE]"
        >
          <ClipboardCheck className="h-5 w-5 shrink-0 text-[#966E29]" />
          <div>
            <div className="text-sm font-semibold text-[#1A2B49]">Take a Test</div>
            <div className="text-xs text-[#647082]">{trackLabel(profile.track)} checkup</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('history')}
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-[#EFEADE]"
        >
          <History className="h-5 w-5 shrink-0 text-[#2D5B4E]" />
          <div>
            <div className="text-sm font-semibold text-[#1A2B49]">Why Cursive?</div>
            <div className="text-xs text-[#647082]">History & old scripts</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('worksheets')}
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-[#EFEADE]"
        >
          <Printer className="h-5 w-5 shrink-0 text-[#3B4C69]" />
          <div>
            <div className="text-sm font-semibold text-[#1A2B49]">Print Sheets</div>
            <div className="text-xs text-[#647082]">Paper & pencil practice</div>
          </div>
        </button>
      </nav>
    </div>
  );
};
