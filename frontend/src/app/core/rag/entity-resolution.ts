export type EntityDecomposition = {
  phrase: string;
  resolvedAs: 'descriptive' | 'card_name' | 'keyword';
  matchedKeywords: string[];
};

/**
 * Dynamic per-turn: descriptive cardNames that contain extract keywords
 * must not go to get_card_by_name (glossary handles the keywords).
 */
export function resolveEntityBuckets(input: {
  cardNames: string[];
  keywordPhrases: string[];
  abilityPhrases: string[];
}): {
  decompositions: EntityDecomposition[];
  cardNamesForLookup: string[];
  keywordsToEnsure: string[];
} {
  const keywordPool = uniqueLower([
    ...input.keywordPhrases,
    ...input.abilityPhrases,
  ]);
  const decompositions: EntityDecomposition[] = [];
  const cardNamesForLookup: string[] = [];
  const keywordsToEnsure = new Set<string>([
    ...input.keywordPhrases,
    ...input.abilityPhrases,
  ]);

  for (const phrase of input.cardNames) {
    const lower = phrase.trim().toLowerCase();
    if (!lower) {
      continue;
    }
    const matched = keywordPool.filter((kw) => lower.includes(kw));
    if (matched.length > 0) {
      decompositions.push({
        phrase,
        resolvedAs: 'descriptive',
        matchedKeywords: matched,
      });
      for (const kw of matched) {
        keywordsToEnsure.add(kw);
      }
      continue;
    }
    decompositions.push({
      phrase,
      resolvedAs: 'card_name',
      matchedKeywords: [],
    });
    cardNamesForLookup.push(phrase);
  }

  for (const kw of input.keywordPhrases) {
    if (!decompositions.some((d) => d.phrase === kw)) {
      decompositions.push({
        phrase: kw,
        resolvedAs: 'keyword',
        matchedKeywords: [kw],
      });
    }
  }

  return {
    decompositions,
    cardNamesForLookup,
    keywordsToEnsure: [...keywordsToEnsure],
  };
}

function uniqueLower(values: string[]): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const value of values) {
    const key = value.trim().toLowerCase();
    if (!key || seen.has(key)) {
      continue;
    }
    seen.add(key);
    out.push(key);
  }
  return out;
}
