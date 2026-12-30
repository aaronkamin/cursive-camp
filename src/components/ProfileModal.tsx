import React, { useEffect, useRef, useState } from 'react';
import { Check, Download, Plus, Trash2, Upload, UserCheck, X } from 'lucide-react';
import { AppStorageState, GradeBand, Handedness, StudentProfile, TrackLevel } from '../types';
import {
  createProfile,
  exportProfilesJson,
  gradeBandLabel,
  importProfilesJson,
  recommendedTrackForGrade,
  trackLabel,
} from '../storage/profileStore';

interface ProfileModalProps {
  state: AppStorageState;
  onClose: () => void;
  onSwitchProfile: (id: string) => void;
  onAddProfile: (profile: StudentProfile) => void;
  onUpdateProfile: (profile: StudentProfile) => void;
  onDeleteProfile: (id: string) => void;
  onReplaceAllState: (nextState: AppStorageState) => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  state,
  onClose,
  onSwitchProfile,
  onAddProfile,
  onUpdateProfile,
  onDeleteProfile,
  onReplaceAllState,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = dialogRef.current;
    const trigger = document.activeElement;
    dialog?.showModal();
    return () => {
      dialog?.close();
      if (trigger instanceof HTMLElement) trigger.focus();
    };
  }, []);

  const [mode, setMode] = useState<'list' | 'create' | 'edit'>('list');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [gradeBand, setGradeBand] = useState<GradeBand>('grades-1-2');
  const [track, setTrack] = useState<TrackLevel>('beginner');
  const [handedness, setHandedness] = useState<Handedness>('right');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const openCreate = () => {
    setMode('create');
    setEditingId(null);
    setName('');
    setGradeBand('grades-1-2');
    setTrack('beginner');
    setHandedness('right');
    setStatusMessage(null);
  };

  const openEdit = (p: StudentProfile) => {
    setMode('edit');
    setEditingId(p.id);
    setName(p.name);
    setGradeBand(p.gradeBand);
    setTrack(p.track);
    setHandedness(p.handedness);
    setStatusMessage(null);
  };

  const handleGradeChange = (nextGrade: GradeBand) => {
    setGradeBand(nextGrade);
    if (mode === 'create') {
      setTrack(recommendedTrackForGrade(nextGrade));
    }
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;

    if (mode === 'create') {
      const created = createProfile({ name: trimmed, gradeBand, track, handedness });
      onAddProfile(created);
      setMode('list');
      setStatusMessage(`Added profile for ${created.name}.`);
    } else if (mode === 'edit' && editingId) {
      const existing = state.profiles.find((p) => p.id === editingId);
      if (existing) {
        onUpdateProfile({
          ...existing,
          name: trimmed,
          gradeBand,
          track,
          handedness,
        });
      }
      setMode('list');
      setStatusMessage(`Updated settings for ${trimmed}.`);
    }
  };

  const handleExport = () => {
    const json = exportProfilesJson(state);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cursive-camp-profiles-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMessage('Exported local student roster backup.');
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = importProfilesJson(String(reader.result ?? ''));
      if (parsed) {
        onReplaceAllState(parsed);
        setStatusMessage(`Imported ${parsed.profiles.length} student profile(s).`);
      } else {
        setStatusMessage('Could not read that backup file. Please choose a valid Cursive Camp JSON file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <dialog ref={dialogRef} aria-labelledby="profile-dialog-title"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      className="no-print fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-2xl border border-[#DFD8C8] bg-[#FAF8F2] text-[#1A2B49] shadow-2xl backdrop:bg-[#1B2A4A]/45 backdrop:backdrop-blur-[2px]">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#DFD8C8] bg-[#F3EFE6] px-6 py-4">
          <div>
            <h2 id="profile-dialog-title" className="font-academic text-xl font-semibold text-[#1B2A4A]">
              Student Roster & Profiles
            </h2>
            <p className="text-xs text-[#526075]">
              Manage multiple local learners on this device—progress saves automatically.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#526075] hover:bg-[#E5DFD2] hover:text-[#1B2A4A]"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6">
          {statusMessage && (
            <div role="status" className="mb-4 rounded-lg border border-[#2A5C4E]/30 bg-[#F2F7F5] px-3.5 py-2 text-sm text-[#2A5C4E]">
              {statusMessage}
            </div>
          )}

          {mode === 'list' ? (
            <div className="space-y-4">
              <div className="space-y-2.5">
                {state.profiles.map((p) => {
                  const isActive = p.id === state.activeProfileId;
                  const masteredLessons = Object.values(p.lessonProgress).filter(
                    (lp) => lp.mastered,
                  ).length;

                  return (
                    <div
                      key={p.id}
                      className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 transition-colors ${
                        isActive
                          ? 'border-[#1B2A4A] bg-white shadow-xs'
                          : 'border-[#DFD8C8] bg-white/70 hover:bg-white'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-academic text-lg font-semibold text-[#1B2A4A]">
                            {p.name}
                          </span>
                          {isActive && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#2A5C4E]/15 px-2 py-0.5 text-[11px] font-semibold text-[#2A5C4E]">
                              <Check className="h-3 w-3" /> Active
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 text-xs text-[#526075]">
                          {gradeBandLabel(p.gradeBand)} · {trackLabel(p.track)} Track ·{' '}
                          {p.handedness === 'left' ? 'Left-Handed' : 'Right-Handed'}
                        </div>
                        <div className="mt-1 text-xs text-[#526075]">
                          {masteredLessons} lessons mastered · {p.masteredVocabIds.length} vocabulary
                          words · {p.testAttempts.length} exams recorded
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {!isActive && (
                          <button
                            type="button"
                            onClick={() => {
                              onSwitchProfile(p.id);
                              onClose();
                            }}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B2A4A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#273B66]"
                          >
                            <UserCheck className="h-3.5 w-3.5" />
                            <span>Select</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openEdit(p)}
                          className="rounded-lg border border-[#DFD8C8] bg-[#FAF8F2] px-3 py-1.5 text-xs font-medium text-[#35476B] hover:bg-[#EFE9DC]"
                        >
                          Edit
                        </button>
                        {state.profiles.length > 1 && (
                          <button
                            type="button"
                            onClick={() => onDeleteProfile(p.id)}
                            className="rounded-lg border border-[#9E3B3B]/25 p-1.5 text-[#9E3B3B] hover:bg-[#9E3B3B]/10"
                            aria-label={`Remove ${p.name}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#DFD8C8] pt-4">
                <button
                  type="button"
                  onClick={openCreate}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#1B2A4A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#273B66]"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Student Profile</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleExport}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#DFD8C8] bg-white px-3 py-2 text-xs font-medium text-[#35476B] hover:bg-[#F3EFE6]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Backup JSON</span>
                  </button>
                  <label className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-lg border border-[#DFD8C8] bg-white px-3 py-2 text-xs font-medium text-[#35476B] hover:bg-[#F3EFE6]">
                    <Upload className="h-3.5 w-3.5" />
                    <span>Restore</span>
                    <input
                      type="file"
                      accept="application/json"
                      className="hidden"
                      onChange={handleImport}
                    />
                  </label>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmitForm} className="space-y-4">
              <div>
                <label htmlFor="student-name" className="block text-xs font-semibold uppercase tracking-wider text-[#526075]">
                  Student Name
                </label>
                <input
                  id="student-name"
                  type="text"
                  required
                  maxLength={40}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Henry or Maya"
                  className="mt-1.5 w-full rounded-lg border border-[#D8D0BE] bg-white px-3.5 py-2 text-sm text-[#1B2A4A] focus:border-[#1B2A4A] focus:outline-none"
                />
              </div>

              <div>
                <p id="grade-band-label" className="block text-xs font-semibold uppercase tracking-wider text-[#526075]">
                  Grade Level Band
                </p>
                <div role="group" aria-labelledby="grade-band-label" className="mt-1.5 grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'grades-1-2', label: 'Grades 1–2', note: 'Beginner pace' },
                      { id: 'grades-3-4', label: 'Grades 3–4', note: 'Intermediate pace' },
                      { id: 'grades-5-plus', label: 'Grades 5+', note: 'Advanced pace' },
                    ] as const
                  ).map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      aria-pressed={gradeBand === g.id}
                      onClick={() => handleGradeChange(g.id)}
                      className={`rounded-lg border p-2.5 text-left transition-colors ${
                        gradeBand === g.id
                          ? 'border-[#1B2A4A] bg-[#1B2A4A] text-white'
                          : 'border-[#DFD8C8] bg-white text-[#1B2A4A] hover:bg-[#F3EFE6]'
                      }`}
                    >
                      <div className="text-sm font-semibold">{g.label}</div>
                      <div
                        className={`text-[11px] ${
                          gradeBand === g.id ? 'text-white/80' : 'text-[#526075]'
                        }`}
                      >
                        {g.note}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="profile-track" className="block text-xs font-semibold uppercase tracking-wider text-[#526075]">
                    Starting Difficulty Track
                  </label>
                  <select id="profile-track"
                    value={track}
                    onChange={(e) => setTrack(e.target.value as TrackLevel)}
                    className="mt-1.5 w-full rounded-lg border border-[#D8D0BE] bg-white px-3 py-2 text-sm text-[#1B2A4A] focus:border-[#1B2A4A] focus:outline-none"
                  >
                    <option value="beginner">Beginner (Strokes & Lowercase)</option>
                    <option value="intermediate">Intermediate (Capitals & Academic Vocab)</option>
                    <option value="advanced">Advanced (Roots, Fluency & Copywork)</option>
                  </select>
                </div>

                <div>
                  <p id="handedness-label" className="block text-xs font-semibold uppercase tracking-wider text-[#526075]">
                    Writing Handedness
                  </p>
                  <div role="group" aria-labelledby="handedness-label" className="mt-1.5 grid grid-cols-2 gap-2">
                    {(
                      [
                        { id: 'right', label: 'Right-Handed' },
                        { id: 'left', label: 'Left-Handed' },
                      ] as const
                    ).map((h) => (
                      <button
                        key={h.id}
                        type="button"
                        aria-pressed={handedness === h.id}
                        onClick={() => setHandedness(h.id)}
                        className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                          handedness === h.id
                            ? 'border-[#1B2A4A] bg-[#1B2A4A] text-white'
                            : 'border-[#DFD8C8] bg-white text-[#35476B] hover:bg-[#F3EFE6]'
                        }`}
                      >
                        {h.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-[#DFD8C8] pt-4">
                <button
                  type="button"
                  onClick={() => setMode('list')}
                  className="rounded-lg border border-[#DFD8C8] bg-white px-4 py-2 text-sm font-medium text-[#35476B] hover:bg-[#F3EFE6]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#1B2A4A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#273B66]"
                >
                  {mode === 'create' ? 'Create Student Profile' : 'Save Changes'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </dialog>
  );
};
