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
