/** A piece of a sentence: a word (tappable) or the spaces and marks between words. */
export type Token = { text: string; word: boolean };

const WORD = /[\p{L}\p{N}]+(?:['’][\p{L}]+)*(?:-[\p{L}\p{N}]+)*/gu;

/** Splits a sentence into words and the text between them, keeping every character. */
export function tokenize(sentence: string): Token[] {
  const tokens: Token[] = [];
  let last = 0;
  for (const match of sentence.matchAll(WORD)) {
    const at = match.index ?? 0;
    if (at > last) tokens.push({ text: sentence.slice(last, at), word: false });
    tokens.push({ text: match[0], word: true });
    last = at + match[0].length;
  }
  if (last < sentence.length) tokens.push({ text: sentence.slice(last), word: false });
  return tokens;
}

/** Common irregular forms, mapped to the dictionary form. */
const IRREGULAR: Readonly<Record<string, string>> = {
  am: 'be',
  is: 'be',
  are: 'be',
  was: 'be',
  were: 'be',
  been: 'be',
  being: 'be',
  has: 'have',
  had: 'have',
  does: 'do',
  did: 'do',
  done: 'do',
  went: 'go',
  gone: 'go',
  goes: 'go',
  saw: 'see',
  seen: 'see',
  came: 'come',
  took: 'take',
  taken: 'take',
  gave: 'give',
  given: 'give',
  made: 'make',
  said: 'say',
  told: 'tell',
  got: 'get',
  found: 'find',
  thought: 'think',
  knew: 'know',
  known: 'know',
  ran: 'run',
  ate: 'eat',
  eaten: 'eat',
  drank: 'drink',
  slept: 'sleep',
  woke: 'wake',
  fell: 'fall',
  fallen: 'fall',
  left: 'leave',
  felt: 'feel',
  kept: 'keep',
  began: 'begin',
  brought: 'bring',
  bought: 'buy',
  caught: 'catch',
  taught: 'teach',
  sat: 'sit',
  stood: 'stand',
  spoke: 'speak',
  wrote: 'write',
  written: 'write',
  flew: 'fly',
  grew: 'grow',
  held: 'hold',
  heard: 'hear',
  met: 'meet',
  paid: 'pay',
  sold: 'sell',
  sent: 'send',
  swam: 'swim',
  threw: 'throw',
  won: 'win',
  lost: 'lose',
  built: 'build',
  chose: 'choose',
  drove: 'drive',
  forgot: 'forget',
  hid: 'hide',
  became: 'become',
  children: 'child',
  men: 'man',
  women: 'woman',
  feet: 'foot',
  teeth: 'tooth',
  mice: 'mouse',
  people: 'person',
  wolves: 'wolf',
  leaves: 'leaf',
  better: 'good',
  best: 'good',
  worse: 'bad',
  worst: 'bad',
};

/**
 * Forms to try in a dictionary, most likely first: the word itself, then
 * without English endings (-'s, -s, -es, -ies, -ed, -ing, -er, -est, -ly).
 */
export function lemmaCandidates(raw: string): string[] {
  const w = raw.toLowerCase().replace(/’/g, "'");
  const out = [w];
  const add = (s: string) => {
    if (s.length > 1 && !out.includes(s)) out.push(s);
  };
  if (IRREGULAR[w]) add(IRREGULAR[w]);
  const base = w.replace(/'s$|s'$/, '');
  add(base);
  const rules: [RegExp, string[]][] = [
    [/ies$/, ['y']],
    [/(ss|sh|ch|x|o)es$/, ['$1']],
    [/s$/, ['']],
    [/ied$/, ['y']],
    [/([b-df-hj-np-tv-z])\1ed$/, ['$1']],
    [/ed$/, ['e', '']],
    [/([b-df-hj-np-tv-z])\1ing$/, ['$1']],
    [/ing$/, ['e', '']],
    [/ier$/, ['y']],
    [/iest$/, ['y']],
    [/([b-df-hj-np-tv-z])\1er$/, ['$1']],
    [/([b-df-hj-np-tv-z])\1est$/, ['$1']],
    [/er$/, ['e', '']],
    [/est$/, ['e', '']],
    [/ily$/, ['y']],
    [/ly$/, ['']],
  ];
  for (const [pattern, ends] of rules) {
    if (!pattern.test(base)) continue;
    for (const end of ends) {
      const form = base.replace(pattern, end);
      // What is left of the word must still have a vowel: "thing" is not "th" + -ing,
      // so it must not become "the".
      const stem = end.startsWith('$') ? form : form.slice(0, form.length - end.length);
      if (/[aeiouy]/.test(stem)) add(form);
    }
  }
  return out;
}

/** Looks a word up: the first candidate form found in the glossary, then the dictionary. */
export function lookupWord(
  raw: string,
  glossary: Readonly<Record<string, string>>,
  dictionary: ReadonlyMap<string, string>,
): { lemma: string; meaning: string } | null {
  const candidates = lemmaCandidates(raw);
  for (const source of [glossary, dictionary]) {
    for (const c of candidates) {
      const meaning = source instanceof Map ? source.get(c) : (source as Record<string, string>)[c];
      if (meaning) return { lemma: c, meaning };
    }
  }
  return null;
}

/** Longest glossary phrase looked for around a tapped word. */
export const MAX_PHRASE = 6;

/**
 * A glossary phrase ("fell asleep") that covers the tapped word in this
 * sentence: its meaning is shown instead of the single word's.
 */
export function phraseAt(
  tokens: readonly Token[],
  index: number,
  glossary: Readonly<Record<string, string>>,
): { phrase: string; meaning: string } | null {
  const words = tokens.map((t, i) => ({ ...t, i })).filter((t) => t.word);
  const at = words.findIndex((w) => w.i === index);
  if (at < 0) return null;
  // Longest first, up to MAX_PHRASE words ("slow and steady wins the race"), that includes the tapped one.
  for (let len = MAX_PHRASE; len >= 2; len--) {
    for (let start = Math.max(0, at - len + 1); start <= at; start++) {
      const slice = words.slice(start, start + len);
      if (slice.length < len) continue;
      const phrase = slice.map((w) => w.text.toLowerCase()).join(' ');
      if (glossary[phrase]) return { phrase, meaning: glossary[phrase] };
    }
  }
  return null;
}

type DictionarySource = {
  target: Readonly<Record<string, { text: string; alt?: string[] }>>;
  native: Readonly<Record<string, { text: string }>>;
};

/**
 * Target word (lower case) → native meaning, from the course's word lists.
 * Alternatives count too ("mom" and "mum"); the first concept wins a clash.
 */
export function buildDictionary({ target, native }: DictionarySource): Map<string, string> {
  const map = new Map<string, string>();
  for (const [id, entry] of Object.entries(target)) {
    const meaning = native[id]?.text;
    if (!meaning) continue;
    for (const text of [entry.text, ...(entry.alt ?? [])]) {
      const key = text.toLowerCase().trim();
      if (key && !map.has(key)) map.set(key, meaning);
    }
  }
  return map;
}
