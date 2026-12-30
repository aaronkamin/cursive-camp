import { afterEach, describe, expect, it, vi } from 'vitest';
import { createProfile, getStorageProblem, loadStorageState, recordItemCompletion, recordTestAttempt, saveStorageState } from './profileStore';

afterEach(() => vi.unstubAllGlobals());

describe('existing iPad data', () => {
  it.each([1, 2])('preserves profile IDs, progress and test history from v%i', (version) => {
    const clara = createProfile({ name: 'Clara', gradeBand: 'grades-1-2', handedness: 'left' });
    const second = createProfile({ name: 'Sam', gradeBand: 'grades-3-4' });
    const profile = recordTestAttempt(
      recordItemCompletion(clara, 'beg-3-first-words', 'beg-3-cat', 91, 2, 'cat'),
      {
        id: 'existing-attempt', assessmentId: 'exam-beginner', assessmentTitle: 'Beginner Cursive Test',
        track: 'beginner', date: '2026-11-07T00:00:00Z', overallPercent: 90,
        passed: true, sections: [], recommendedLessonIds: ['beg-3-first-words'],
      },
      ['sun'],
    );
    const original = { version, activeProfileId: second.id, profiles: [profile, second] };
    const storage = { getItem: vi.fn(() => JSON.stringify(original)), setItem: vi.fn() };
    vi.stubGlobal('window', { localStorage: storage });
    expect(loadStorageState()).toEqual({
      version: 2, activeProfileId: second.id,
      profiles: [{ ...profile, name: version === 1 ? 'River' : 'Clara' }, second],
    });
    expect(storage.getItem).toHaveBeenCalledWith('cursive-camp-state-v1');
    if (version === 2) expect(storage.setItem).not.toHaveBeenCalled();
  });
});

describe('unreadable or unavailable storage', () => {
  it.each(['{broken', '{"profiles":[null]}'])('keeps the original value when storage contains %s', (raw) => {
    const storage = { getItem: () => raw, setItem: vi.fn() };
    vi.stubGlobal('window', { localStorage: storage });
    const fallback = loadStorageState();
    expect(fallback.profiles).toHaveLength(1);
    expect(getStorageProblem()).toBe('corrupt');
    expect(saveStorageState(fallback)).toBe(false);
    expect(storage.setItem).not.toHaveBeenCalled();
  });

  it('reports quota failure, keeps the old save and permits a later retry', () => {
    const setItem = vi.fn().mockImplementationOnce(() => { throw new Error('QuotaExceededError'); });
    const getItem = () => JSON.stringify({
      version: 2, activeProfileId: profile.id, profiles: [profile],
    });
    const profile = createProfile({ name: 'Test Learner', gradeBand: 'grades-1-2' });
    vi.stubGlobal('window', { localStorage: { getItem, setItem } });
    const state = loadStorageState();
    expect(saveStorageState(state)).toBe(false);
    expect(state.profiles[0].id).toBe(profile.id);
    expect(getStorageProblem()).toBe('unavailable');
    expect(saveStorageState(state)).toBe(true);
    expect(getStorageProblem()).toBeNull();
  });
});
