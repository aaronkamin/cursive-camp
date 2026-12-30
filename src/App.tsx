import React, { useLayoutEffect, useState } from 'react';
import {
  AppStorageState,
  AssessmentDraft,
  NavSection,
  StudentProfile,
  TestAttempt,
  TrackLevel,
  VocabEntry,
} from './types';
import {
  finishDraft,
  getStorageProblem,
  loadStorageState,
  recordItemCompletion,
  saveStorageState,
  updateProfileInState,
} from './storage/profileStore';
import { getVocabByTrack } from './data/vocabulary';
import { TopBar } from './components/TopBar';
import { ProfileModal } from './components/ProfileModal';
import { DeskPage } from './pages/DeskPage';
import { TutorialsPage } from './pages/TutorialsPage';
import { AssessmentsPage } from './pages/AssessmentsPage';
import { VocabularyPage } from './pages/VocabularyPage';
import { HistoryPage } from './pages/HistoryPage';
import { WorksheetsPage } from './pages/WorksheetsPage';

export const App: React.FC = () => {
  const [storage, setStorage] = useState<AppStorageState>(() => loadStorageState());
  const [activeSection, setActiveSection] = useState<NavSection>('desk');
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  const [pendingLessonId, setPendingLessonId] = useState<string | null>(null);
  const [wordPracticeQueue, setWordPracticeQueue] = useState<{
    words: VocabEntry[];
    startIndex: number;
  } | null>(null);

  const [storageProblem, setStorageProblem] = useState(getStorageProblem);
  useLayoutEffect(() => {
    saveStorageState(storage);
    setStorageProblem(getStorageProblem());
  }, [storage]);

  const activeProfile: StudentProfile =
    storage.profiles.find((p) => p.id === storage.activeProfileId) ?? storage.profiles[0];

  const updateActiveProfile = (updater: (p: StudentProfile) => StudentProfile) => {
    setStorage((prev) => updateProfileInState(prev, activeProfile.id, updater));
  };

  const handleChangeTrack = (track: TrackLevel) => {
    updateActiveProfile((p) => ({ ...p, track }));
    setPendingLessonId(null);
    setWordPracticeQueue(null);
  };

  const handleOpenLesson = (lessonId: string) => {
    setWordPracticeQueue(null);
    setPendingLessonId(lessonId);
    setActiveSection('tutorials');
  };

  const handlePracticeVocab = (_word: string, vocabId: string, customList?: VocabEntry[]) => {
    const list =
      customList && customList.length > 0 ? customList : getVocabByTrack(activeProfile.track);
    const idx = Math.max(
      0,
      list.findIndex((v) => v.id === vocabId),
    );
    setWordPracticeQueue({ words: list, startIndex: idx });
    setActiveSection('tutorials');
  };

  const handleRecordItemResult = (
    lessonId: string,
    itemId: string,
    score: number,
    totalItems: number,
    vocabId?: string,
  ) => {
    updateActiveProfile((p) =>
      recordItemCompletion(p, lessonId, itemId, score, totalItems, vocabId),
    );
  };

  const handleRecordVocabStandalone = (vocabId: string, score: number) => {
    updateActiveProfile((p) => ({
      ...p,
      practicedVocabIds: Array.from(new Set([...p.practicedVocabIds, vocabId])),
      masteredVocabIds:
        score >= 75
          ? Array.from(new Set([...p.masteredVocabIds, vocabId]))
          : p.masteredVocabIds,
    }));
  };

  const handleSaveTestAttempt = (attempt: TestAttempt, practicedVocabIds: string[]) => {
    updateActiveProfile((p) => finishDraft(p, attempt, practicedVocabIds));
  };

  const handleChangeDraft = (draft: AssessmentDraft) => {
    updateActiveProfile((profile) => ({
      ...profile,
      assessmentDrafts: { ...profile.assessmentDrafts, [activeProfile.track]: draft },
    }));
  };

  const handleMarkChapterRead = (chapterId: string) => {
    updateActiveProfile((p) => ({
      ...p,
      readHistoryIds: p.readHistoryIds.includes(chapterId)
        ? p.readHistoryIds
        : [...p.readHistoryIds, chapterId],
    }));
  };

  const handleMarkSpecimenDecoded = (specimenId: string) => {
    updateActiveProfile((p) => ({
      ...p,
      decodedSpecimenIds: p.decodedSpecimenIds.includes(specimenId)
        ? p.decodedSpecimenIds
        : [...p.decodedSpecimenIds, specimenId],
    }));
  };

  const handleSwitchProfile = (id: string) => {
    setStorage((prev) => ({ ...prev, activeProfileId: id }));
    setPendingLessonId(null);
    setWordPracticeQueue(null);
  };

  const handleAddProfile = (profile: StudentProfile) => {
    setStorage((prev) => ({
      ...prev,
      activeProfileId: profile.id,
      profiles: [...prev.profiles, profile],
    }));
  };

  const handleUpdateProfile = (updated: StudentProfile) => {
    setStorage((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) => (p.id === updated.id ? updated : p)),
    }));
  };

  const handleDeleteProfile = (id: string) => {
    setStorage((prev) => {
      if (prev.profiles.length <= 1) return prev;
      const nextProfiles = prev.profiles.filter((p) => p.id !== id);
      return {
        ...prev,
        profiles: nextProfiles,
        activeProfileId:
          prev.activeProfileId === id ? nextProfiles[0].id : prev.activeProfileId,
      };
    });
  };

  return (
    <div className="min-h-screen bg-[#F7F4EC] text-[#1A2B49]">
      <TopBar
        activeSection={activeSection}
        onSelectSection={(sec) => {
          setActiveSection(sec);
          if (sec !== 'tutorials') {
            setWordPracticeQueue(null);
          }
        }}
        activeProfile={activeProfile}
        profileCount={storage.profiles.length}
        onChangeTrack={handleChangeTrack}
        onOpenProfiles={() => setProfileModalOpen(true)}
      />

      {storageProblem && <p role="alert" className="mx-auto max-w-3xl px-4 pt-4 text-sm font-semibold text-[#9C3A3A]">
        {storageProblem === 'corrupt'
          ? 'Saved profiles could not be read. The original data is still on this device. You can restore a backup from Profiles.'
          : 'This device could not save your progress. Keep this page open and use Profiles to export a backup.'}
      </p>}
      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
        {activeSection === 'desk' && (
          <DeskPage
            profile={activeProfile}
            onNavigate={setActiveSection}
            onOpenLesson={handleOpenLesson}
            onPracticeVocab={handlePracticeVocab}
          />
        )}

        {activeSection === 'tutorials' && (
          <TutorialsPage
            profile={activeProfile}
            initialLessonId={pendingLessonId}
            wordQueue={wordPracticeQueue}
            onClearWordQueue={() => setWordPracticeQueue(null)}
            onRecordItemResult={handleRecordItemResult}
            onRecordVocabStandalone={handleRecordVocabStandalone}
          />
        )}

        {activeSection === 'assessments' && (
          <AssessmentsPage
            key={`${activeProfile.id}/${activeProfile.track}`}
            profile={activeProfile}
            draft={activeProfile.assessmentDrafts?.[activeProfile.track]}
            onChangeDraft={handleChangeDraft}
            onSaveAttempt={handleSaveTestAttempt}
            onOpenLesson={handleOpenLesson}
          />
        )}

        {activeSection === 'vocabulary' && (
          <VocabularyPage
            profile={activeProfile}
            onPracticeWord={handlePracticeVocab}
          />
        )}

        {activeSection === 'history' && (
          <HistoryPage
            profile={activeProfile}
            onMarkChapterRead={handleMarkChapterRead}
            onMarkSpecimenDecoded={handleMarkSpecimenDecoded}
          />
        )}

        {activeSection === 'worksheets' && <WorksheetsPage profile={activeProfile} />}
      </main>

      {profileModalOpen && (
        <ProfileModal
          state={storage}
          onClose={() => setProfileModalOpen(false)}
          onSwitchProfile={handleSwitchProfile}
          onAddProfile={handleAddProfile}
          onUpdateProfile={handleUpdateProfile}
          onDeleteProfile={handleDeleteProfile}
          onReplaceAllState={(next) => {
            saveStorageState(next, true);
            setStorage(next);
          }}
        />
      )}
    </div>
  );
};

export default App;
