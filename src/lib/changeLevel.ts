import { pathOf } from '@/content';
import { content } from '@/content/bundle';
import { findCourse } from '@/features/languages';
import { bandAt, moveToBand } from '@/features/path';
import { profilesStore, setCourseLevel, type Profile } from '@/features/profiles';
import { loadPath, savePath } from '@/storage/path';

/**
 * Lets a profile go on learning at another level: the path moves there and the
 * profile's level follows. Returns the level reached, which is the nearest one
 * the course has (its top level when asked for a higher one).
 */
export function changeLevel(profile: Profile, level: string): string | null {
  if (profile.type === 'mini') return null;
  const themes = pathOf(content, profile.courseId, profile.type);
  const scale = findCourse(profile.courseId)?.levels[profile.type] ?? [];
  const path = moveToBand(loadPath(profile), themes, scale, level);
  const band = bandAt(themes, path.themeIndex);
  if (!band) return null;
  savePath(profile.id, profile.courseId, path);
  profilesStore.update((state) => setCourseLevel(state, profile.id, band));
  return band;
}
