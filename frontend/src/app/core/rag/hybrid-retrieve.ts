import type { RagPassage } from './contracts';
import { LexicalIndex } from './lexical-search';
import { vectorTopK, type ScoredId } from './vector-search';

const RRF_K = 60;

export type HybridChunk = {
  id: string;
  ruleRef: string;
  text: string;
  embedding: number[];
};

/**
 * Reciprocal Rank Fusion of vector nearest-neighbor and BM25-lite ranks.
 */
export function hybridRetrieve(
  queryText: string,
  queryEmbedding: number[],
  chunks: HybridChunk[],
  topK: number,
  ruleIds: string[] = [],
): RagPassage[] {
  const pool = Math.max(topK * 4, topK);
  const vectorHits = vectorTopK(
    queryEmbedding,
    chunks.map((c) => ({ id: c.id, embedding: c.embedding })),
    pool,
  );

  const lexical = new LexicalIndex(
    chunks.map((c) => ({ id: c.id, ruleRef: c.ruleRef, text: c.text })),
  );
  const lexicalHits = lexical.search(queryText, pool, ruleIds);

  const fused = reciprocalRankFusion([vectorHits, lexicalHits]);
  const byId = new Map(chunks.map((c) => [c.id, c]));

  const passages: RagPassage[] = [];
  for (const hit of fused.slice(0, topK)) {
    const chunk = byId.get(hit.id);
    if (!chunk) {
      continue;
    }
    passages.push({
      id: chunk.id,
      ruleRef: chunk.ruleRef,
      text: chunk.text,
      score: hit.score,
    });
  }
  return passages;
}

export function reciprocalRankFusion(
  rankedLists: ScoredId[][],
  k: number = RRF_K,
): ScoredId[] {
  const scores = new Map<string, number>();
  for (const list of rankedLists) {
    list.forEach((item, index) => {
      const contrib = 1 / (k + index + 1);
      scores.set(item.id, (scores.get(item.id) ?? 0) + contrib);
    });
  }
  return [...scores.entries()]
    .map(([id, score]) => ({ id, score }))
    .sort((a, b) => b.score - a.score);
}
