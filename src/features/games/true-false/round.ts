import { getEntry, type ContentBundle } from '@/content';
import { planConcepts } from '@/features/games/multiple-choice/round';
import type { CourseId, LanguageCode } from '@/features/languages';
import { buildQuestion } from '@/features/quiz';
import { shuffle, type Rng } from '@/features/quiz/rng';
import type { Deck, Grade } from '@/features/srs';

export const TRUE_FALSE_LENGTH = 12;

/** A word and a meaning that belong together, or do not. */
export type Claim = {
  conceptId: string;
  /** The word to learn, e.g. "apple". */
  word: string;
  wordLang: LanguageCode;
  /** The meaning shown with it, right or wrong. */
  meaning: string;
  image?: string;
  /** The real meaning, shown after a miss. */
  truth: string;
  isTrue: boolean;
};

export type ClaimRound = { claims: Claim[]; answers: boolean[]; index: number };

type StartInput = {
  bundle: ContentBundle;
  courseId: CourseId;
  deck: Deck;
  today: number;
  words: readonly string[];
  rng: Rng;
};

/**
 * Twelve claims, half of them true. The false meaning comes from the quiz
 * generator, so it is never secretly right (synonyms, homonyms).
 */
export function startClaims({ bundle, courseId, deck, today, words, rng }: StartInput): ClaimRound {
  const claims: Claim[] = [];
  for (const conceptId of planConcepts(deck, today, words)) {
    if (claims.length >= TRUE_FALSE_LENGTH) break;
    const q = buildQuestion({
      bundle,
      courseId,
      conceptId,
      direction: 'targetToNative',
      distractorIds: words,
      optionCount: 2,
      rng,
    });
    if (!q) continue;
    const isTrue = claims.length % 2 === 0;
    const right = q.options[q.correctIndex];
    const wrong = q.options[1 - q.correctIndex];
    // "welcome" with the meaning of "you're welcome" would be a trick, not a question.
    const other = getEntry(bundle, q.promptLang, wrong.conceptId)?.text ?? '';
    if (other.includes(q.prompt) || q.prompt.includes(other)) continue;
    const shown = isTrue ? right : wrong;
    claims.push({
      conceptId,
      word: q.prompt,
      wordLang: q.promptLang,
      meaning: shown.text,
      ...(shown.image ? { image: shown.image } : {}),
      truth: right.text,
      isTrue,
    });
  }
  return { claims: shuffle(claims, rng), answers: [], index: 0 };
}

export function currentClaim(r: ClaimRound): Claim | null {
  return r.claims[r.index] ?? null;
}

/** Whether the current claim was judged right, or null while it is open. */
export function verdict(r: ClaimRound): boolean | null {
  const said = r.answers[r.index];
  return said === undefined ? null : said === r.claims[r.index].isTrue;
}

export function judge(r: ClaimRound, says: boolean): ClaimRound {
  if (!currentClaim(r) || verdict(r) !== null) return r;
  return { ...r, answers: [...r.answers, says] };
}

export function nextClaim(r: ClaimRound): ClaimRound {
  return verdict(r) === null ? r : { ...r, index: r.index + 1 };
}

export function claimGrades(r: ClaimRound): Grade[] {
  return r.answers.map((said, i) => (said === r.claims[i].isTrue ? 'good' : 'again'));
}
