/** A sentence and its translation. */
export type Sentence = { target: string; native: string };

/**
 * A word the learner marked (LNG-66): a word of the course by its id, or a
 * word tapped in a story that the course lists do not have, kept as it was read.
 */
export type SavedWord =
  { conceptId: string } | { word: string; meaning: string; sentence?: Sentence };

/** A saved word ready to show. */
export type WordCard = {
  key: string;
  word: string;
  meaning: string;
  sentence: Sentence | null;
};

export function savedKey(saved: SavedWord): string {
  return 'conceptId' in saved ? saved.conceptId : `text:${saved.word}`;
}

export function isSaved(list: readonly SavedWord[], word: SavedWord): boolean {
  const key = savedKey(word);
  return list.some((s) => savedKey(s) === key);
}

/** Marks a word (newest first) or removes its mark. */
export function toggleSaved(list: readonly SavedWord[], word: SavedWord): SavedWord[] {
  const key = savedKey(word);
  const rest = list.filter((s) => savedKey(s) !== key);
  return rest.length < list.length ? rest : [word, ...list];
}

const isText = (v: unknown): v is string => typeof v === 'string' && v.trim() !== '';

function parseOne(raw: unknown): SavedWord | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const r = raw as Record<string, unknown>;
  if (isText(r.conceptId)) return { conceptId: r.conceptId };
  if (!isText(r.word) || !isText(r.meaning)) return null;
  const s = r.sentence as Partial<Sentence> | null | undefined;
  return s && isText(s.target) && isText(s.native)
    ? {
        word: r.word,
        meaning: r.meaning,
        sentence: { target: s.target, native: s.native },
      }
    : { word: r.word, meaning: r.meaning };
}

/** Reads the stored list; broken or doubled entries are dropped. */
export function parseSavedWords(raw: unknown): SavedWord[] {
  if (!Array.isArray(raw)) return [];
  const out: SavedWord[] = [];
  for (const item of raw) {
    const word = parseOne(item);
    if (word && !isSaved(out, word)) out.push(word);
  }
  return out;
}
