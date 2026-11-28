import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { StudentProfile } from '../types';
import {
  HISTORICAL_SPECIMENS,
  HISTORY_CHAPTERS,
  SCRIPT_TIMELINE,
} from '../data/history';
import { CursivePreview } from '../components/CursivePreview';

interface HistoryPageProps {
  profile: StudentProfile;
  onMarkChapterRead: (chapterId: string) => void;
  onMarkSpecimenDecoded: (specimenId: string) => void;
}

type HistoryTab = 'chapters' | 'timeline' | 'specimens';

export const HistoryPage: React.FC<HistoryPageProps> = ({
  profile,
  onMarkChapterRead,
  onMarkSpecimenDecoded,
}) => {
  const [tab, setTab] = useState<HistoryTab>('chapters');
  const [selectedEraId, setSelectedEraId] = useState(SCRIPT_TIMELINE[0].id);
  const [specimenInputs, setSpecimenInputs] = useState<Record<string, string>>({});
  const [specimenFeedback, setSpecimenFeedback] = useState<
    Record<string, 'correct' | 'incorrect' | null>
  >({});

  const selectedEra =
    SCRIPT_TIMELINE.find((e) => e.id === selectedEraId) ?? SCRIPT_TIMELINE[0];

  const handleCheckSpecimen = (id: string, expected: string) => {
    const answer = (specimenInputs[id] ?? '').trim().toLowerCase();
    if (answer === expected.trim().toLowerCase()) {
      setSpecimenFeedback((prev) => ({ ...prev, [id]: 'correct' }));
      onMarkSpecimenDecoded(id);
    } else {
      setSpecimenFeedback((prev) => ({ ...prev, [id]: 'incorrect' }));
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 py-2">
      <header className="space-y-1">
        <h1 className="font-academic text-3xl font-semibold text-[#1A2B49]">
          The Story of Cursive
        </h1>
        <p className="text-sm text-[#5A6577]">
          Where connected writing came from, why it was invented, and how to read old handwriting.
        </p>
      </header>

      {/* Simple Quiet Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#E2DAC8] pb-3">
        {(
          [
            { id: 'chapters', label: 'Why Cursive?' },
            { id: 'timeline', label: 'Timeline' },
            { id: 'specimens', label: 'Read Old Script' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
              tab === t.id
                ? 'bg-[#1A2B49] text-[#FFFDF8]'
                : 'text-[#5A6577] hover:bg-[#EFEADE] hover:text-[#1A2B49]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: READING CHAPTERS (Book Essay Layout) */}
      {tab === 'chapters' && (
        <div className="space-y-8">
          {HISTORY_CHAPTERS.map((ch) => {
            const isRead = profile.readHistoryIds.includes(ch.id);
            return (
              <article key={ch.id} className="workbook-sheet rounded-xl p-6 sm:p-8">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-widest text-[#966E29]">
                    {ch.number} · {ch.readMinutes} min read
                  </span>
                  <button
                    type="button"
                    onClick={() => onMarkChapterRead(ch.id)}
                    className={`inline-flex items-center gap-1 text-xs font-semibold ${
                      isRead
                        ? 'text-[#2D5B4E]'
                        : 'text-[#5A6577] underline underline-offset-4 hover:text-[#1A2B49]'
                    }`}
                  >
                    {isRead && <Check className="h-3.5 w-3.5" />}
                    <span>{isRead ? 'Finished reading' : 'Mark as read'}</span>
                  </button>
                </div>

                <h2 className="mt-2 font-academic text-2xl font-semibold text-[#1A2B49]">
                  {ch.title}
                </h2>
                <p className="mt-0.5 text-sm italic text-[#647082]">{ch.subtitle}</p>

                <div className="mt-5 space-y-4 text-[16px] leading-relaxed text-[#253552]">
                  {ch.paragraphs.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>

                <p className="mt-6 border-l-2 border-[#1A2B49] pl-4 text-sm font-medium text-[#1A2B49]">
                  {ch.keyTakeaway}
                </p>
              </article>
            );
          })}
        </div>
      )}

      {/* TAB 2: TIMELINE */}
      {tab === 'timeline' && (
        <div className="space-y-5">
          {/* Clean Horizontal Era Selector */}
          <div className="flex flex-wrap gap-2">
            {SCRIPT_TIMELINE.map((era, idx) => (
              <button
                key={era.id}
                type="button"
                onClick={() => setSelectedEraId(era.id)}
                className={`rounded-lg border px-3.5 py-2 text-left text-sm transition-colors ${
                  era.id === selectedEra.id
                    ? 'border-[#1A2B49] bg-[#1A2B49] text-[#FFFDF8]'
                    : 'border-[#DFD7C5] bg-[#FFFDF8] text-[#1A2B49] hover:bg-[#EFEADE]'
                }`}
              >
                <span className="font-semibold">
                  {idx + 1}. {era.name.split(' ')[0]}
                </span>
              </button>
            ))}
          </div>

          <section className="workbook-sheet rounded-xl p-6 sm:p-8">
            <div className="text-xs font-semibold uppercase tracking-widest text-[#966E29]">
              {selectedEra.period} · {selectedEra.region}
            </div>
            <h2 className="mt-1 font-academic text-3xl font-semibold text-[#1A2B49]">
              {selectedEra.name}
            </h2>

            <div className="my-5 rounded-lg border border-[#EAE3D3] bg-[#FFFDF8] px-4 py-2.5">
              <CursivePreview
                text={selectedEra.sampleWord}
                height={94}
                variant="ink"
                showSlantGuides
              />
            </div>

            <p className="text-[16px] leading-relaxed text-[#253552]">{selectedEra.description}</p>

            <dl className="mt-6 grid gap-4 border-t border-[#EAE3D3] pt-5 text-sm sm:grid-cols-2">
              <div>
                <dt className="font-semibold text-[#1A2B49]">Writing Tool</dt>
                <dd className="mt-0.5 text-[#5A6577]">{selectedEra.writingTool}</dd>
              </div>
              <div>
                <dt className="font-semibold text-[#2D5B4E]">What Changed</dt>
                <dd className="mt-0.5 text-[#5A6577]">{selectedEra.innovation}</dd>
              </div>
            </dl>
          </section>
        </div>
      )}

      {/* TAB 3: READ OLD SCRIPT */}
      {tab === 'specimens' && (
        <div className="space-y-6">
          <p className="text-[15px] text-[#3B4C69]">
            Practice reading real-style cursive entries from notebooks, logs, and maps. Type what
            each line says to check your answer.
          </p>

          <div className="space-y-5">
            {HISTORICAL_SPECIMENS.map((spec) => {
              const decoded = profile.decodedSpecimenIds.includes(spec.id);
              const fb = specimenFeedback[spec.id];

              return (
                <div key={spec.id} className="workbook-sheet rounded-xl p-6">
                  <div className="flex items-baseline justify-between gap-2">
                    <div>
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#966E29]">
                        {spec.year}
                      </span>
                      <h3 className="font-academic text-xl font-semibold text-[#1A2B49]">
                        {spec.title}
                      </h3>
                    </div>
                    {decoded && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2D5B4E]">
                        <Check className="h-3.5 w-3.5" />
                        Decoded
                      </span>
                    )}
                  </div>

                  <p className="mt-1 text-sm text-[#5A6577]">{spec.sourceContext}</p>

                  <div className="my-4 rounded-lg border border-[#EAE3D3] bg-[#FFFDF8] px-3 py-2">
                    <CursivePreview text={spec.cursiveExcerpt} height={88} variant="ink" />
                  </div>

                  <p className="text-xs text-[#647082]">Hint: {spec.hint}</p>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <input
                      type="text"
                      value={specimenInputs[spec.id] ?? ''}
                      onChange={(e) =>
                        setSpecimenInputs((prev) => ({ ...prev, [spec.id]: e.target.value }))
                      }
                      placeholder="Type what this says..."
                      className="min-w-[200px] flex-1 rounded-lg border border-[#D8CEB8] bg-white px-3.5 py-2 text-sm text-[#1A2B49] focus:border-[#1A2B49] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleCheckSpecimen(spec.id, spec.cursiveExcerpt)}
                      className="rounded-lg bg-[#1A2B49] px-4 py-2 text-sm font-semibold text-white hover:bg-[#263C63]"
                    >
                      Check
                    </button>
                  </div>

                  {fb === 'correct' && (
                    <p className="mt-3 text-sm text-[#2D5B4E]">
                      <strong>Correct (“{spec.cursiveExcerpt}”):</strong> {spec.explanation}
                    </p>
                  )}
                  {fb === 'incorrect' && (
                    <p className="mt-3 text-sm text-[#966E29]">
                      Not quite yet—look closely at the tall loops and baseline curves, then try
                      again.
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
