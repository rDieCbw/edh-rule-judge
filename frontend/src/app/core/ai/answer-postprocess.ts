const VERDICT_VALUES = ['Confirmed', 'Conditional', 'Insufficient'] as const;
export type VerdictValue = (typeof VERDICT_VALUES)[number];

/**
 * @deprecated Prefer structured JSON answer + degradeAnswerForCitationWarning.
 * Kept for legacy Markdown fixtures only.
 */
export function forceVerdictConditional(
  text: string,
  missingNote: string,
): string {
  // Legacy safety net — happy path must use structured JSON validators.
  console.warn(
    '[pipeline.verdict_forced_by_regex] forceVerdictConditional invoked; prefer structured answer validation',
  );
  let out = text;
  const verdictMatch = out.match(/^##\s*Verdict\s*\n[^\n]*/im);
  if (verdictMatch) {
    out = out.replace(verdictMatch[0], '## Verdict\nConditional');
  } else {
    out = `## Verdict\nConditional\n\n${out}`;
  }
  if (!/^##\s*Missing info\b/im.test(out)) {
    out = `${out.trimEnd()}\n\n## Missing info\n${missingNote}`;
  }
  return out;
}

/**
 * @deprecated Prefer parseAnswerResult on structured JSON.
 * Kept for legacy Markdown fixtures only.
 */
export function normalizeVerdictSection(text: string): {
  text: string;
  corrected: boolean;
  verdict: VerdictValue | null;
} {
  const match = text.match(/^##\s*Verdict\s*\n([^\n#]+)/im);
  if (!match) {
    return { text, corrected: false, verdict: null };
  }
  const raw = match[1]!.trim();
  const exact = VERDICT_VALUES.find(
    (v) => v.toLowerCase() === raw.toLowerCase(),
  );
  if (exact) {
    return { text, corrected: false, verdict: exact };
  }
  const mentioned = VERDICT_VALUES.filter((v) =>
    new RegExp(`\\b${v}\\b`, 'i').test(raw),
  );
  const chosen: VerdictValue =
    mentioned.length === 1 ? mentioned[0]! : 'Confirmed';
  const repaired = text.replace(match[0], `## Verdict\n${chosen}`);
  return { text: repaired, corrected: true, verdict: chosen };
}

/** Strip all model CoT wrappers (leading or mid-message). */
export function stripThinkTags(text: string): string {
  let out = text.replace(/<think\b[^>]*>[\s\S]*?<\/think>/gi, '');
  // Trailing unclosed think block.
  out = out.replace(/<think\b[^>]*>[\s\S]*$/i, (match) => {
    const heading = match.search(/^##\s+/m);
    return heading >= 0 ? match.slice(heading) : '';
  });
  return out.trim();
}

const CITATION_PATTERNS = [
  /\{\s*CR\s+([0-9]+(?:\.[0-9]+[a-z]?)?)\s*\}/gi,
  /\bCR\s+([0-9]+(?:\.[0-9]+[a-z]?)?)\b/gi,
];

/** Extract CR citation strings from answer text (format only — not domain keywords). */
export function extractCitationsFromText(text: string): string[] {
  const found: string[] = [];
  const seen = new Set<string>();
  for (const pattern of CITATION_PATTERNS) {
    pattern.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = pattern.exec(text)) !== null) {
      const id = match[1]?.trim();
      if (!id) {
        continue;
      }
      const key = id.toLowerCase();
      if (seen.has(key)) {
        continue;
      }
      seen.add(key);
      found.push(`CR ${id}`);
    }
  }
  return found;
}

export function filterCitationsToAllowed(
  citations: string[],
  allowedRuleRefs: ReadonlySet<string>,
): string[] {
  if (allowedRuleRefs.size === 0) {
    return citations;
  }
  const allowed = new Set(
    [...allowedRuleRefs].map((r) => r.trim().toLowerCase()),
  );
  return citations.filter((cite) => {
    const id = cite.replace(/^\{?\s*CR\s+/i, '').replace(/\s*\}?$/, '').trim();
    return allowed.has(id.toLowerCase());
  });
}
