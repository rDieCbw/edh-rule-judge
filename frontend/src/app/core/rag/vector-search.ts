export type ScoredId = { id: string; score: number };

/** Cosine similarity; for L2-normalized vectors this equals the dot product. */
export function cosineSimilarity(a: number[], b: number[]): number {
  const n = Math.min(a.length, b.length);
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < n; i += 1) {
    dot += a[i]! * b[i]!;
    normA += a[i]! * a[i]!;
    normB += b[i]! * b[i]!;
  }
  if (normA === 0 || normB === 0) {
    return 0;
  }
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

export function vectorTopK(
  query: number[],
  vectors: { id: string; embedding: number[] }[],
  topK: number,
): ScoredId[] {
  const scored = vectors.map((item) => ({
    id: item.id,
    score: cosineSimilarity(query, item.embedding),
  }));
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, Math.max(0, topK));
}
