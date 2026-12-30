import { TrackLevel } from '../types';

export interface WritingExamItem {
  id: string;
  label: string;
  target: string;
  guidance: string;
}

export interface ReadingExamItem {
  id: string;
  cursiveText: string;
  contextNote: string;
}

export interface VocabExamItem {
  id: string;
  vocabId: string;
  clue: string;
  word: string;
}

export interface AssessmentBlueprint {
  id: string;
  track: TrackLevel;
  title: string;
  subtitle: string;
  passPercent: number;
  estimatedMinutes: number;
  writingTasks: WritingExamItem[];
  readingTasks: ReadingExamItem[];
  vocabTasks: VocabExamItem[];
  reviewLessons: Record<'writing' | 'reading' | 'vocabulary', string>;
}

export const ASSESSMENTS: AssessmentBlueprint[] = [
  {
    id: 'exam-beginner',
    track: 'beginner',
    title: 'Beginner Cursive Test',
    subtitle: 'Write easy words on your own, read cursive words, and match simple definitions',
    passPercent: 70,
    estimatedMinutes: 6,
    writingTasks: [
      {
        id: 'bw-1',
        label: 'Write: at',
        target: 'at',
        guidance: 'Write "at" smoothly on the lines, then cross the t.',
      },
      {
        id: 'bw-2',
        label: 'Write: cat',
        target: 'cat',
        guidance: 'Keep c and a round, climb tall for t, and cross t at the end.',
      },
      {
        id: 'bw-3',
        label: 'Write: sun',
        target: 'sun',
        guidance: 'Keep all three letters tucked neatly under the dashed midline.',
      },
    ],
    readingTasks: [
      {
        id: 'br-1',
        cursiveText: 'hat',
        contextNote: 'Something you wear on your head.',
      },
      {
        id: 'br-2',
        cursiveText: 'map',
        contextNote: 'Count the three hills of m carefully.',
      },
      {
        id: 'br-3',
        cursiveText: 'moon',
        contextNote: 'Look for the two round o’s in the middle.',
      },
    ],
    vocabTasks: [
      {
        id: 'bv-1',
        vocabId: 'pen',
        word: 'pen',
        clue: 'A writing tool that uses ink to make letters on paper (3 letters, starts with p).',
      },
      {
        id: 'bv-2',
        vocabId: 'star',
        word: 'star',
        clue: 'A giant glowing light shining far away in the night sky (4 letters, starts with s).',
      },
    ],
    reviewLessons: {
      writing: 'beg-1-alphabet-am',
      reading: 'beg-3-first-words',
      vocabulary: 'beg-4-nature-words',
    },
  },
  {
    id: 'exam-intermediate',
    track: 'intermediate',
    title: 'Intermediate Cursive Test',
    subtitle: 'Capitals, high-bridge joins, longer words, and academic vocabulary',
    passPercent: 76,
    estimatedMinutes: 10,
    writingTasks: [
      {
        id: 'iw-1',
        label: 'Write: harbor',
        target: 'harbor',
        guidance: 'Write harbor cleanly with high bridges after b and o.',
      },
      {
        id: 'iw-2',
        label: 'Write: Atlas',
        target: 'Atlas',
        guidance: 'Connect uppercase A seamlessly into lowercase tlas.',
      },
      {
        id: 'iw-3',
        label: 'Write: fossil',
        target: 'fossil',
        guidance: 'Balance the upper and forward lower loop of f.',
      },
    ],
    readingTasks: [
      {
        id: 'ir-1',
        cursiveText: 'acorn',
        contextNote: 'The smooth nut of an oak tree.',
      },
      {
        id: 'ir-2',
        cursiveText: 'manuscript',
        contextNote: 'From Latin roots meaning "written by hand."',
      },
      {
        id: 'ir-3',
        cursiveText: 'meridian',
        contextNote: 'A geography term describing lines between the poles.',
      },
    ],
    vocabTasks: [
      {
        id: 'iv-1',
        vocabId: 'compass',
        word: 'compass',
        clue: 'A navigation instrument whose magnetized needle points north (7 letters).',
      },
      {
        id: 'iv-2',
        vocabId: 'lantern',
        word: 'lantern',
        clue: 'A portable lamp with a glass or metal frame to shield its light (7 letters).',
      },
    ],
    reviewLessons: {
      writing: 'int-2-connecting-capitals',
      reading: 'int-1-landscape-words',
      vocabulary: 'int-5-science-history-words',
    },
  },
  {
    id: 'exam-advanced',
    track: 'advanced',
    title: 'Advanced Cursive Test',
    subtitle: 'Phrase spacing, scholarly transcription, and Greek/Latin root vocabulary in cursive',
    passPercent: 80,
    estimatedMinutes: 12,
    writingTasks: [
      {
        id: 'aw-1',
        label: 'Write: chronicle',
        target: 'chronicle',
        guidance: 'Maintain consistent slant and high bridge from o to n.',
      },
      {
        id: 'aw-2',
        label: 'Write: transcribe',
        target: 'transcribe',
        guidance: 'Write all ten letters continuously; cross t and dot i last.',
      },
      {
        id: 'aw-3',
        label: 'Write: Clear script',
        target: 'Clear script',
        guidance: 'Leave roughly one lowercase-o space between words.',
      },
    ],
    readingTasks: [
      {
        id: 'ar-1',
        cursiveText: 'calligraphy',
        contextNote: 'From Greek roots meaning "beautiful writing."',
      },
      {
        id: 'ar-2',
        cursiveText: 'meticulous',
        contextNote: 'An adjective describing thorough, exacting precision.',
      },
      {
        id: 'ar-3',
        cursiveText: 'Steady hand',
        contextNote: 'Transcribe both words including capitalization.',
      },
    ],
    vocabTasks: [
      {
        id: 'av-1',
        vocabId: 'postscript',
        word: 'postscript',
        clue: 'An additional remark written after the signature of a letter (Latin: post + scriptum).',
      },
      {
        id: 'av-2',
        vocabId: 'eloquent',
        word: 'eloquent',
        clue: 'Clear, fluent, and persuasive in writing or speech (Latin: e- + loqui).',
      },
    ],
    reviewLessons: {
      writing: 'adv-4-copywork',
      reading: 'adv-1-writing-roots',
      vocabulary: 'adv-2-earth-science',
    },
  },
];

export function getAssessmentByTrack(track: TrackLevel): AssessmentBlueprint {
  return ASSESSMENTS.find((a) => a.track === track) ?? ASSESSMENTS[0];
}
