import { removeSavedWords } from '@/storage/savedWords';
import { loadProfiles, saveProfiles } from '@/storage/profiles';
import { removeGrammar } from '@/storage/grammar';
import { removePaths } from '@/storage/path';
import { removeStories } from '@/storage/stories';
import { removeProgress } from '@/storage/progress';
import { removeDecks } from '@/storage/srs';
import { removeAlbum } from '@/storage/stickers';
import { removeTopics } from '@/storage/topics';

import { getActiveProfile, removeProfile } from './profiles';
import { createProfilesStore, useProfilesState } from './store';
import type { Profile, ProfilesState } from './types';

export * from './types';
export * from './profiles';
export * from './reading';
export { createProfilesStore, type ProfilesStore } from './store';
export * from './session';

/** The app's profile store, persisted in MMKV. */
export const profilesStore = createProfilesStore({ load: loadProfiles, save: saveProfiles });

export function useProfiles(): ProfilesState {
  return useProfilesState(profilesStore);
}

export function useActiveProfile(): Profile | null {
  return getActiveProfile(useProfiles());
}

/** Deletes a profile and everything stored for it on the device. */
export function deleteProfile(id: string): void {
  profilesStore.update((state) => ({ ok: true, value: removeProfile(state, id) }));
  removeDecks(id);
  removeProgress(id);
  removePaths(id);
  removeGrammar(id);
  removeStories(id);
  removeSavedWords(id);
  removeAlbum(id);
  removeTopics(id);
}
