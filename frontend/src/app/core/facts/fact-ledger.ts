/**
 * Decisive board facts with provenance (known / inferred / unknown).
 * Does not wrap every GameState field — only slots that can bifurcate resolution.
 */

export type FactSource =
  | 'user'
  | 'oracle_api'
  | 'glossary'
  | 'inference'
  | 'engine'
  | 'assumption';

export type FactStatus = 'known' | 'inferred' | 'unknown' | 'assumed';

/** Glossary/oracle normalization of a user-asserted fact (separate from provenance). */
export type FactCanonicalization = {
  source: 'glossary';
  englishCanonical?: string;
  ruleId?: string;
};

export type BoardFact = {
  id: string;
  field: string;
  status: FactStatus;
  /** Who asserted the board fact (user / API / inference). */
  source: FactSource;
  value?: unknown;
  reason?: string;
  /** When true, absence/uncertainty must clarify or Conditional. */
  decisive: boolean;
  /** Optional normalization metadata (does not replace `source`). */
  canonicalization?: FactCanonicalization;
};

export type FactLedger = {
  facts: BoardFact[];
};

export function emptyFactLedger(): FactLedger {
  return { facts: [] };
}

export function upsertFact(ledger: FactLedger, fact: BoardFact): FactLedger {
  const rest = ledger.facts.filter((f) => f.id !== fact.id);
  return { facts: [...rest, fact] };
}

export function decisiveUnknowns(ledger: FactLedger): BoardFact[] {
  return ledger.facts.filter((f) => f.decisive && f.status === 'unknown');
}

export function knownValue<T>(
  ledger: FactLedger,
  field: string,
): T | undefined {
  const f = ledger.facts.find(
    (x) => x.field === field && (x.status === 'known' || x.status === 'assumed'),
  );
  return f?.value as T | undefined;
}

/** Find an existing keyword fact for an object (any alias id). */
export function findObjectKeywordFact(
  ledger: FactLedger,
  objectId: string,
  englishCanonical: string,
): BoardFact | undefined {
  const want = englishCanonical.trim().toLowerCase();
  return ledger.facts.find((f) => {
    if (!f.field.startsWith(`objects.${objectId}.keywords`)) {
      return false;
    }
    const v = String(f.value ?? '').toLowerCase();
    const canon = f.canonicalization?.englishCanonical?.toLowerCase();
    return v === want || canon === want || v.includes(want);
  });
}
