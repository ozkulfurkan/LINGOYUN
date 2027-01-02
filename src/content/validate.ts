// The file itself, not the folder: answer-check reads content (import cycle).
import { MAX_FREE_ITEMS, splitAroundItems } from '@/features/answer-check/freeOrder';
import { findCourse, LANGUAGE_CODES } from '@/features/languages';
import { MAX_SENTENCE_TIER } from '@/features/path/tiers';
import { PROFILE_TYPES } from '@/features/profiles/types';

import type { ContentBundle, ContentIssue, Entry } from './types';

const CONCEPT_ID = /^[a-z][a-z0-9_]*(\.[a-z0-9_]+)+$/;
const KINDS = ['word', 'phrase', 'idiom', 'sentence'];
/** Four steps of ten new words each, so no step repeats an earlier one. */
const THEME_WORDS = 40;
/** Four steps with two sentences each, at every difficulty. */
const MIN_THEME_SENTENCES = 8;

/**
 * Checks the whole content bundle. Errors must be fixed before shipping;
 * warnings (e.g. translations marked for review) are reported but allowed.
 */
export function validateContent(bundle: ContentBundle): ContentIssue[] {
  const issues: ContentIssue[] = [];
  const error = (where: string, message: string) =>
    issues.push({ severity: 'error', where, message });
  const warn = (where: string, message: string) =>
    issues.push({ severity: 'warning', where, message });

  // Concepts
  const concepts = new Map<string, ContentBundle['concepts'][number]>();
  for (const c of bundle.concepts) {
    const where = `concepts › ${c.id}`;
    if (concepts.has(c.id)) error(where, 'duplicate concept id');
    concepts.set(c.id, c);
    if (!CONCEPT_ID.test(c.id)) error(where, 'id must look like "topic.name" (lowercase)');
    if (!c.topic.trim()) error(where, 'topic is empty');
    if (!KINDS.includes(c.kind)) error(where, `unknown kind "${c.kind}"`);
    if (c.ageGroups.length === 0) error(where, 'ageGroups is empty');
    for (const g of c.ageGroups) {
      if (!(PROFILE_TYPES as readonly string[]).includes(g))
        error(where, `unknown age group "${g}"`);
    }
    if (c.ageGroups.includes('mini') && !c.image) error(where, 'concepts for mini need an image');
  }

  // Language entries
  for (const code of LANGUAGE_CODES) {
    const lang = bundle.languages[code];
    if (!lang) {
      error(`languages/${code}`, 'language content is missing');
      continue;
    }
    for (const file of ['words', 'sentences'] as const) {
      for (const [id, entry] of Object.entries(lang[file])) {
        const where = `languages/${code}/${file}.json › ${id}`;
        const concept = concepts.get(id);
        if (!concept) {
          error(where, 'entry for unknown concept');
          continue;
        }
        const isSentence = concept.kind === 'sentence';
        if (isSentence !== (file === 'sentences')) {
          error(
            where,
            `kind "${concept.kind}" belongs in ${isSentence ? 'sentences' : 'words'}.json`,
          );
        }
        checkEntry(entry, where, error);
        if (entry.anyOrder !== undefined) {
          if (!isSentence) error(where, 'anyOrder is for sentences only');
          if (entry.anyOrder.length < 2 || entry.anyOrder.length > MAX_FREE_ITEMS) {
            error(where, `anyOrder needs 2 to ${MAX_FREE_ITEMS} items`);
          } else if (!splitAroundItems(entry.text, entry.anyOrder)) {
            error(where, 'anyOrder items must appear in the text, in this order, as whole words');
          }
        }
        if (entry.review) warn(where, 'translation marked for review');
      }
    }
  }

  // Same text for two concepts in one language (homonyms such as "orange"):
  // allowed, but worth a look; the quiz generator keeps them apart.
  for (const code of LANGUAGE_CODES) {
    const lang = bundle.languages[code];
    if (!lang) continue;
    const byText = new Map<string, string>();
    for (const [id, entry] of [...Object.entries(lang.words), ...Object.entries(lang.sentences)]) {
      const key = entry.text.toLowerCase();
      const other = byText.get(key);
      if (other) warn(`languages/${code} › ${id}`, `same text as ${other}: "${entry.text}"`);
      else byText.set(key, id);
    }
  }

  // Courses
  const courseIds = new Set<string>();
  for (const course of bundle.courses) {
    const def = findCourse(course.id);
    if (courseIds.has(course.id)) error(`courses/${course.id}`, 'duplicate course');
    courseIds.add(course.id);
    if (!def) {
      error(`courses/${course.id}`, 'no CourseDef in src/features/languages/courses.ts');
      continue;
    }
    const unitIds = new Set<string>();
    for (const unit of course.units) {
      const where = `courses/${course.id} › ${unit.id}`;
      if (unitIds.has(unit.id)) error(where, 'duplicate unit id');
      unitIds.add(unit.id);
      if (unit.concepts.length === 0) error(where, 'unit has no concepts');

      if (unit.profileType === 'mini') {
        if (unit.level !== undefined) error(where, 'mini units are topics and have no level');
        const sizes = unit.stageSizes;
        const total = sizes?.reduce((sum, n) => sum + n, 0);
        if (sizes && (sizes.length !== 4 || Math.min(...sizes) < 1)) {
          error(where, 'stageSizes needs four sizes above zero');
        } else if (sizes && total !== unit.concepts.length) {
          error(where, `stageSizes add up to ${total}, not ${unit.concepts.length}`);
        }
      } else if (!unit.level || !def.levels[unit.profileType].includes(unit.level)) {
        error(where, `level must be one of ${def.levels[unit.profileType].join(', ')}`);
      }

      const seen = new Set<string>();
      for (const id of unit.concepts) {
        if (seen.has(id)) error(where, `concept ${id} listed twice`);
        seen.add(id);
        const concept = concepts.get(id);
        if (!concept) {
          error(where, `unknown concept ${id}`);
          continue;
        }
        if (!concept.ageGroups.includes(unit.profileType)) {
          error(where, `concept ${id} is not meant for ${unit.profileType}`);
        }
        const file = concept.kind === 'sentence' ? 'sentences' : 'words';
        for (const code of [def.nativeLang, def.targetLang]) {
          if (!bundle.languages[code]?.[file][id]) {
            error(where, `concept ${id} has no ${code} text`);
          }
        }
      }
    }

    // Learning paths: ordered themes per leveled profile type.
    const themeIds = new Set<string>();
    for (const profileType of ['kid', 'adult'] as const) {
      const scale = def.levels[profileType];
      let lastBand = 0;
      // Each concept is taught in one theme of a path, so steps never repeat it.
      const taughtIn = new Map<string, string>();
      for (const theme of course.paths?.[profileType] ?? []) {
        const where = `courses/${course.id} › paths.${profileType} › ${theme.id}`;
        if (themeIds.has(theme.id)) error(where, 'duplicate theme id');
        themeIds.add(theme.id);
        if (!theme.title.trim()) error(where, 'theme has no title');
        const band = scale.indexOf(theme.band);
        if (band < 0) error(where, `band must be one of ${scale.join(', ')}`);
        else if (band < lastBand) error(where, 'themes must not get easier along the path');
        else lastBand = band;
        if (theme.words.length !== THEME_WORDS) {
          error(where, `${theme.words.length} words (a theme teaches ${THEME_WORDS})`);
        }
        for (const tier of ['1', '2', '3'] as const) {
          const n = theme.sentences[tier]?.length ?? 0;
          // The learner never sees this tier in the band, so a theme may do without it.
          if (n === 0 && Number(tier) > (MAX_SENTENCE_TIER[theme.band] ?? 3)) continue;
          if (n < MIN_THEME_SENTENCES) {
            error(where, `${n} sentences at difficulty ${tier} (needs ${MIN_THEME_SENTENCES})`);
          }
        }
        const check = (id: string, wantSentence: boolean) => {
          const other = taughtIn.get(id);
          if (other && other !== theme.id) error(where, `${id} is already taught in ${other}`);
          taughtIn.set(id, theme.id);
          const concept = concepts.get(id);
          if (!concept) return error(where, `unknown concept ${id}`);
          if ((concept.kind === 'sentence') !== wantSentence) {
            error(where, `${id} belongs in ${wantSentence ? 'words' : 'sentences'}`);
          }
          if (!concept.ageGroups.includes(profileType)) {
            error(where, `concept ${id} is not meant for ${profileType}`);
          }
        };
        if (new Set(theme.words).size !== theme.words.length) error(where, 'word listed twice');
        theme.words.forEach((id) => check(id, false));
        Object.values(theme.sentences).forEach((ids) => ids?.forEach((id) => check(id, true)));
      }
    }
  }

  return issues;
}

function checkEntry(entry: Entry, where: string, error: (w: string, m: string) => void) {
  const texts = [entry.text, ...(entry.alt ?? [])];
  if (entry.trap !== undefined) {
    if (!entry.trap.trim()) error(where, 'empty trap');
    else if (texts.some((t) => t.toLowerCase() === entry.trap!.toLowerCase())) {
      error(where, 'trap is also an accepted answer');
    }
  }
  if (entry.note !== undefined && !entry.note.trim()) error(where, 'empty note');
  for (const t of texts) {
    if (!t.trim()) error(where, 'empty text');
    else if (t !== t.trim() || /\s{2,}/.test(t)) error(where, `extra spaces in "${t}"`);
  }
  if (new Set(texts).size !== texts.length) error(where, 'alt repeats the text or itself');
}
