import React, { useMemo, useState } from 'react';
import { Printer } from 'lucide-react';
import { StudentProfile, TrackLevel } from '../types';
import { getVocabByTrack } from '../data/vocabulary';
import { LOWERCASE_LETTERS, UPPERCASE_LETTERS } from '../cursive/glyphs';
import { gradeBandLabel, trackLabel } from '../storage/profileStore';
import { CursivePreview } from '../components/CursivePreview';

interface WorksheetsPageProps {
  profile: StudentProfile;
}

type SheetKind = 'letter-drill' | 'vocab-copywork' | 'blank-paper';

export const WorksheetsPage: React.FC<WorksheetsPageProps> = ({ profile }) => {
  const [sheetKind, setSheetKind] = useState<SheetKind>('letter-drill');
  const [selectedTarget, setSelectedTarget] = useState('a');
  const [customPhrase, setCustomPhrase] = useState('');
  const [vocabTrack, setVocabTrack] = useState<TrackLevel>(profile.track);
  const [vocabPage, setVocabPage] = useState(0);
  const [lineSpacing, setLineSpacing] = useState<TrackLevel>(profile.track);
  const [showSlant, setShowSlant] = useState(true);

  const drillTarget = customPhrase.trim() || selectedTarget;
  const allTrackVocab = useMemo(() => getVocabByTrack(vocabTrack), [vocabTrack]);
  const totalVocabPages = Math.max(1, Math.ceil(allTrackVocab.length / 4));
  const safeVocabPage = Math.min(vocabPage, totalVocabPages - 1);
  const vocabWords = useMemo(
    () => allTrackVocab.slice(safeVocabPage * 4, safeVocabPage * 4 + 4),
    [allTrackVocab, safeVocabPage],
  );

  const rowHeight = lineSpacing === 'beginner' ? 98 : lineSpacing === 'intermediate' ? 80 : 66;
  const blankRowCount = lineSpacing === 'beginner' ? 7 : lineSpacing === 'intermediate' ? 9 : 11;
  const repeatCount = drillTarget.length <= 1 ? 5 : drillTarget.length <= 4 ? 3 : 2;

  return (
    <div className="mx-auto max-w-4xl space-y-6 py-2">
      {/* Screen-only Header & Simple Controls */}
      <div className="no-print space-y-5">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-academic text-3xl font-semibold text-[#1A2B49]">
              Printable Practice Sheets
            </h1>
            <p className="mt-1 text-sm text-[#5A6577]">
              Print clean paper-and-pencil sheets for writing away from the screen.
            </p>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1A2B49] px-5 py-2.5 text-sm font-semibold text-[#FFFDF8] hover:bg-[#263C63]"
          >
            <Printer className="h-4 w-4" />
            <span>Print Sheet</span>
          </button>
        </header>

        {/* Simple Sheet Type Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2DAC8] pb-4">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'letter-drill', label: 'Letter or Word' },
                { id: 'vocab-copywork', label: 'Vocabulary Sheet' },
                { id: 'blank-paper', label: 'Blank Ruled Paper' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSheetKind(opt.id)}
                className={`rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
                  sheetKind === opt.id
                    ? 'bg-[#1A2B49] text-[#FFFDF8]'
                    : 'text-[#5A6577] hover:bg-[#EFEADE]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-sm text-[#3B4C69]">
            <input
              type="checkbox"
              checked={showSlant}
              onChange={(e) => setShowSlant(e.target.checked)}
              className="h-4 w-4 accent-[#1A2B49]"
            />
            <span>Slant guides</span>
          </label>
        </div>

        {/* Focused Options Row */}
        <div className="flex flex-wrap items-end gap-4">
          {sheetKind === 'letter-drill' && (
            <>
              <div>
                <label className="block text-xs font-medium text-[#647082]">Choose a letter</label>
                <select
                  value={selectedTarget}
                  onChange={(e) => {
                    setSelectedTarget(e.target.value);
                    setCustomPhrase('');
                  }}
                  className="mt-1 rounded-lg border border-[#D8CEB8] bg-[#FFFDF8] px-3 py-2 text-sm text-[#1A2B49]"
                >
                  <optgroup label="Basic Strokes">
                    <option value="stroke:undercurve">Undercurve Stroke</option>
                    <option value="stroke:downcurve">Downcurve Stroke</option>
                    <option value="stroke:overcurve">Overcurve Stroke</option>
                    <option value="stroke:slant">Slant Stroke</option>
                  </optgroup>
                  <optgroup label="Lowercase">
                    {LOWERCASE_LETTERS.map((ch) => (
                      <option key={ch} value={ch}>
                        Lowercase {ch}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Uppercase">
                    {UPPERCASE_LETTERS.map((ch) => (
                      <option key={ch} value={ch}>
                        Uppercase {ch}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#647082]">
                  Or write any word / name
                </label>
                <input
                  type="text"
                  maxLength={18}
                  value={customPhrase}
                  onChange={(e) => setCustomPhrase(e.target.value)}
                  placeholder={`e.g., ${profile.name}`}
                  className="mt-1 w-48 rounded-lg border border-[#D8CEB8] bg-[#FFFDF8] px-3 py-2 text-sm text-[#1A2B49] focus:border-[#1A2B49] focus:outline-none"
                />
              </div>
            </>
          )}

          {sheetKind === 'vocab-copywork' && (
            <>
              <div>
                <label className="block text-xs font-medium text-[#647082]">Word list level</label>
                <div className="mt-1 flex gap-1.5">
                  {(['beginner', 'intermediate', 'advanced'] as TrackLevel[]).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => {
                        setVocabTrack(t);
                        setVocabPage(0);
                      }}
                      className={`rounded-lg border px-3 py-1.5 text-sm font-medium ${
                        vocabTrack === t
                          ? 'border-[#1A2B49] bg-[#1A2B49] text-white'
                          : 'border-[#D8CEB8] bg-[#FFFDF8] text-[#3B4C69]'
                      }`}
                    >
                      {trackLabel(t)}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#647082]">Word set</label>
                <select
                  value={safeVocabPage}
                  onChange={(e) => setVocabPage(Number(e.target.value))}
                  className="mt-1 rounded-lg border border-[#D8CEB8] bg-[#FFFDF8] px-3 py-2 text-sm text-[#1A2B49]"
                >
                  {Array.from({ length: totalVocabPages }).map((_, idx) => {
                    const slice = allTrackVocab.slice(idx * 4, idx * 4 + 4);
                    const preview = slice.map((w) => w.word).join(', ');
                    return (
                      <option key={idx} value={idx}>
                        Set {idx + 1} of {totalVocabPages}: {preview}
                      </option>
                    );
                  })}
                </select>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-medium text-[#647082]">Line spacing</label>
            <select
              value={lineSpacing}
              onChange={(e) => setLineSpacing(e.target.value as TrackLevel)}
              className="mt-1 rounded-lg border border-[#D8CEB8] bg-[#FFFDF8] px-3 py-2 text-sm text-[#1A2B49]"
            >
              <option value="beginner">Wide (Beginner)</option>
              <option value="intermediate">Medium (Intermediate)</option>
              <option value="advanced">Narrow (Advanced)</option>
            </select>
          </div>
        </div>
      </div>

      {/* PRINTABLE PAPER SHEET */}
      <section className="print-sheet workbook-sheet mx-auto max-w-[820px] rounded-xl bg-white p-8">
        <div className="flex items-end justify-between border-b-2 border-[#1A2B49] pb-3">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-widest text-[#647082]">
              Cursive Camp · Zaner-Bloser Penmanship
            </div>
            <h2 className="font-academic text-2xl font-bold text-[#1A2B49]">
              {sheetKind === 'letter-drill'
                ? `Practice Sheet: ${drillTarget.startsWith('stroke:') ? drillTarget.replace('stroke:', '') : drillTarget}`
                : sheetKind === 'vocab-copywork'
                  ? `${trackLabel(vocabTrack)} Vocabulary Copywork`
                  : `Ruled Cursive Paper (${trackLabel(lineSpacing)})`}
            </h2>
          </div>
          <div className="text-right text-xs text-[#3B4C69]">
            <div>
              <strong>Name:</strong> {profile.name} ({gradeBandLabel(profile.gradeBand)})
            </div>
            <div>
              <strong>Date:</strong> ______________________
            </div>
          </div>
        </div>

        {sheetKind === 'letter-drill' && (
          <div className="mt-6 space-y-5">
            <div>
              <div className="mb-1 text-xs font-medium text-[#647082]">
                Row 1 · Trace each exemplar starting at the green dot
              </div>
              <CursivePreview
                text={drillTarget}
                height={rowHeight}
                variant="trace"
                repeatCount={repeatCount}
                showStartDots
                showSlantGuides={showSlant}
              />
            </div>

            <div>
              <div className="mb-1 text-xs font-medium text-[#647082]">
                Row 2 · Light guide trace
              </div>
              <CursivePreview
                text={drillTarget}
                height={rowHeight}
                variant="faded"
                repeatCount={repeatCount}
                showStartDots
                showSlantGuides={showSlant}
              />
            </div>

            {[3, 4, 5].map((rowNum) => (
              <div key={rowNum}>
                <div className="mb-1 text-xs font-medium text-[#647082]">
                  Row {rowNum} · Write on your own
                </div>
                <CursivePreview
                  text={drillTarget}
                  height={rowHeight}
                  variant="blank"
                  showSlantGuides={showSlant}
                />
              </div>
            ))}
          </div>
        )}

        {sheetKind === 'vocab-copywork' && (
          <div className="mt-6 space-y-6">
            {vocabWords.map((v) => (
              <div key={v.id} className="border-b border-[#EAE3D3] pb-4 last:border-b-0">
                <div className="flex items-baseline justify-between gap-2">
                  <div>
                    <span className="font-academic text-lg font-bold text-[#1A2B49]">{v.word}</span>
                    <span className="ml-2 text-xs italic text-[#647082]">
                      ({v.partOfSpeech}) · {v.syllables}
                    </span>
                  </div>
                  <span className="text-[11px] text-[#647082]">{v.etymology}</span>
                </div>
                <p className="mt-0.5 text-xs text-[#3B4C69]">{v.definition}</p>

                <div className="mt-2">
                  <CursivePreview
                    text={v.word}
                    height={Math.min(82, rowHeight)}
                    variant="trace"
                    repeatCount={2}
                    showStartDots
                    showSlantGuides={showSlant}
                  />
                </div>
                <div className="mt-1">
                  <CursivePreview
                    text={v.word}
                    height={Math.min(82, rowHeight)}
                    variant="blank"
                    showSlantGuides={showSlant}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {sheetKind === 'blank-paper' && (
          <div className="mt-5 space-y-3">
            {Array.from({ length: blankRowCount }).map((_, idx) => (
              <CursivePreview
                key={idx}
                text="a"
                height={rowHeight}
                variant="blank"
                showSlantGuides={showSlant}
              />
            ))}
          </div>
        )}

        <div className="mt-6 flex items-center justify-between border-t border-[#E2DAC8] pt-3 text-[11px] text-[#647082]">
          <span>
            {profile.handedness === 'left'
              ? 'Left-handed tip: tilt sheet clockwise and keep wrist below the baseline.'
              : 'Right-handed tip: tilt sheet counter-clockwise and glide forearm smoothly rightward.'}
          </span>
          <span>Cursive Camp</span>
        </div>
      </section>
    </div>
  );
};
