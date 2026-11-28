import React, { useMemo, useState } from 'react';
import { ArrowRight, Check, Search } from 'lucide-react';
import { StudentProfile, TrackLevel, VocabEntry } from '../types';
import { VOCABULARY } from '../data/vocabulary';
import { trackLabel } from '../storage/profileStore';
import { CursivePreview } from '../components/CursivePreview';
import { AudioPronounce } from '../components/AudioPronounce';

interface VocabularyPageProps {
  profile: StudentProfile;
  onPracticeWord: (word: string, vocabId: string, list: VocabEntry[]) => void;
}

export const VocabularyPage: React.FC<VocabularyPageProps> = ({ profile, onPracticeWord }) => {
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState<'all' | TrackLevel>(profile.track);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return VOCABULARY.filter((v) => {
      if (levelFilter !== 'all' && v.track !== levelFilter) return false;
      if (!q) return true;
      return (
        v.word.toLowerCase().includes(q) ||
        v.definition.toLowerCase().includes(q) ||
        v.etymology.toLowerCase().includes(q)
      );
    });
  }, [levelFilter, search]);

  const firstUnmastered =
    filtered.find((v) => !profile.masteredVocabIds.includes(v.id)) ?? filtered[0];

  return (
    <div className="mx-auto max-w-3xl space-y-6 py-2">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-academic text-3xl font-semibold text-[#1A2B49]">Word Notebook</h1>
          <p className="text-sm text-[#5A6577]">
            {profile.masteredVocabIds.length} of {VOCABULARY.length} words mastered. Practice any
            word and tap Next to cycle straight through the list.
          </p>
        </div>

        {firstUnmastered && (
          <button
            type="button"
            onClick={() => onPracticeWord(firstUnmastered.word, firstUnmastered.id, filtered)}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1A2B49] px-4 py-2.5 text-sm font-semibold text-[#FFFDF8] transition-colors hover:bg-[#263C63]"
          >
            <span>Practice Words ({filtered.length})</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </header>

      {/* Simple Single-Row Filter & Search */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2DAC8] pb-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'all', label: 'All Levels' },
              { id: 'beginner', label: 'Beginner' },
              { id: 'intermediate', label: 'Intermediate' },
              { id: 'advanced', label: 'Advanced' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setLevelFilter(f.id)}
              className={`rounded-full px-3 py-1 text-sm font-medium transition-colors ${
                levelFilter === f.id
                  ? 'bg-[#1A2B49] text-[#FFFDF8]'
                  : 'text-[#5A6577] hover:bg-[#EFEADE]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-56">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#647082]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Find a word..."
            className="w-full rounded-full border border-[#DDD5C3] bg-[#FFFDF8] py-1.5 pl-9 pr-3 text-sm text-[#1A2B49] focus:border-[#1A2B49] focus:outline-none"
          />
        </div>
      </div>

      {/* Editorial Glossary Entries */}
      {filtered.length === 0 ? (
        <p className="py-12 text-center text-sm text-[#647082]">No words match your search.</p>
      ) : (
        <div className="divide-y divide-[#E2DAC8]">
          {filtered.map((entry) => {
            const mastered = profile.masteredVocabIds.includes(entry.id);
            return (
              <article key={entry.id} className="py-6 first:pt-2">
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <div className="flex flex-wrap items-baseline gap-2.5">
                    <h2 className="font-academic text-2xl font-semibold text-[#1A2B49]">
                      {entry.word}
                    </h2>
                    <span className="text-sm italic text-[#647082]">
                      {entry.partOfSpeech} · {entry.syllables}
                    </span>
                    <span className="text-xs text-[#647082]">({trackLabel(entry.track)})</span>
                    {mastered && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2D5B4E]">
                        <Check className="h-3.5 w-3.5" />
                        Mastered
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <AudioPronounce text={entry.word} compact />
                    <button
                      type="button"
                      onClick={() => onPracticeWord(entry.word, entry.id, filtered)}
                      className="rounded-lg bg-[#1A2B49] px-3.5 py-1.5 text-xs font-semibold text-[#FFFDF8] transition-colors hover:bg-[#263C63]"
                    >
                      Practice
                    </button>
                  </div>
                </div>

                {/* Clean Vector Cursive Specimen */}
                <div className="my-3 rounded-lg border border-[#EAE3D3] bg-[#FFFDF8] px-3 py-1.5">
                  <CursivePreview text={entry.word} height={70} variant="ink" />
                </div>

                <p className="text-[15px] text-[#1A2B49]">{entry.definition}</p>
                <p className="mt-1.5 text-sm text-[#5A6577]">
                  <span className="italic">“{entry.exampleSentence}”</span> · {entry.etymology}
                </p>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
