import type { LanguageDef } from '@/features/languages';

/**
 * The texts plus, for each "If A, B." among them, the same sentence with the
 * condition last ("B if A."). The given texts keep their places first. Only a
 * single sentence is turned: "If only …" is a wish, "If so, …" has no clause.
 */
export function withConditionLast(lang: LanguageDef, texts: readonly string[]): string[] {
  const out = new Set(texts);
  for (const word of lang.conditionals ?? []) {
    for (const text of texts) {
      const parts = /^(\S+) ([^,.!?]+ [^,.!?]+), ([^.!?]+)([.!?]*)$/u.exec(text.trim());
      if (!parts) continue;
      const [, opening, condition, result, ending] = parts;
      if (lang.toLower(opening) !== word || /^only /i.test(condition)) continue;
      const [first, ...rest] = result;
      out.add(`${lang.toUpper(first)}${rest.join('')} ${word} ${condition}${ending}`);
    }
  }
  return [...out];
}
