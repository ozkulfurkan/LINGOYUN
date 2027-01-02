/**
 * The hardest sentence tier a band may see. Tiers are written the same way in
 * every band (tier 3 is 10–12 words for kids, 16–23 for adults, with linked
 * clauses), so the lower bands stop at tier 2: an A1 learner who did well in
 * placement gets longer simple sentences, not B1 grammar (LNG-48). Bands not
 * listed (L3, B1 and up) use every tier.
 */
export const MAX_SENTENCE_TIER: Readonly<Record<string, 1 | 2 | 3>> = {
  L1: 2,
  L2: 2,
  A1: 2,
  A2: 2,
};
