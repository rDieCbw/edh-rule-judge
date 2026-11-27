import type { ScoredId } from './vector-search';

/**
 * Unicode-general tokenizer (letters + numbers). No language-specific charset
 * and no regex extraction of domain entities from the query.
 */
export function tokenize(text: string): string[] {
  const lower = text.toLowerCase();
  const tokens = lower.match(/[\p{L}\p{N}]+/gu) ?? [];
  return tokens;
}

type LexDoc = {
  id: string;
  ruleRef: string;
  tokens: string[];
  tf: Map<string, number>;
};

/**
 * Lightweight BM25-ish ranker over chunk text.
 * Optional caller-supplied ruleIds boost exact ruleRef or children (id.suffix).
 */
export class LexicalIndex {
  private readonly docs: LexDoc[] = [];
  private readonly df = new Map<string, number>();
  private avgDl = 0;

  constructor(chunks: { id: string; ruleRef: string; text: string }[]) {
    for (const chunk of chunks) {
      const tokens = tokenize(`${chunk.ruleRef} ${chunk.text}`);
      const tf = new Map<string, number>();
      for (const token of tokens) {
        tf.set(token, (tf.get(token) ?? 0) + 1);
      }
      this.docs.push({
        id: chunk.id,
        ruleRef: chunk.ruleRef,
        tokens,
        tf,
      });
      const seen = new Set(tokens);
      for (const token of seen) {
        this.df.set(token, (this.df.get(token) ?? 0) + 1);
      }
    }
    this.avgDl =
      this.docs.length === 0
        ? 0
        : this.docs.reduce((sum, d) => sum + d.tokens.length, 0) /
          this.docs.length;
  }

  search(query: string, topK: number, ruleIds: string[] = []): ScoredId[] {
    const qTokens = tokenize(query);
    if ((qTokens.length === 0 && ruleIds.length === 0) || this.docs.length === 0) {
      return [];
    }

    const k1 = 1.2;
    const b = 0.75;
    const n = this.docs.length;
    const boostIds = new Set(
      ruleIds.map((id) => id.trim().toLowerCase()).filter(Boolean),
    );

    const scored: ScoredId[] = [];
    for (const doc of this.docs) {
      let score = 0;
      const dl = doc.tokens.length;
      for (const token of qTokens) {
        const f = doc.tf.get(token) ?? 0;
        if (f === 0) {
          continue;
        }
        const df = this.df.get(token) ?? 0;
        const idf = Math.log(1 + (n - df + 0.5) / (df + 0.5));
        const denom = f + k1 * (1 - b + (b * dl) / Math.max(this.avgDl, 1));
        score += idf * ((f * (k1 + 1)) / denom);
      }

      if (ruleRefMatchesBoost(doc.ruleRef, boostIds)) {
        score += 25;
      }

      if (score > 0) {
        scored.push({ id: doc.id, score });
      }
    }

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, Math.max(0, topK));
  }
}

/**
 * Exact rule id or child:
 * - `702` → `702.7` (dotted subsection)
 * - `702.7` → `702.7b` (letter suffix without extra dot)
 */
export function ruleRefMatchesBoost(
  ruleRef: string,
  boostIds: ReadonlySet<string>,
): boolean {
  const ref = ruleRef.trim().toLowerCase();
  if (!ref || boostIds.size === 0) {
    return false;
  }
  if (boostIds.has(ref)) {
    return true;
  }
  for (const id of boostIds) {
    if (!id || !ref.startsWith(id) || ref.length <= id.length) {
      continue;
    }
    const next = ref.charAt(id.length);
    if (next === '.' || /[a-z]/i.test(next)) {
      return true;
    }
  }
  return false;
}
