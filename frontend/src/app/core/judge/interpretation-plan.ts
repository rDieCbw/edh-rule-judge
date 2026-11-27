import type { InterpretationPlan, InterpretationPlanStep } from './judge-prompt';

/** Keep only steps whose ruleRefs intersect the allowed closure set. */
export function parseAndValidateInterpretationPlan(
  raw: string,
  allowedRuleRefs: ReadonlySet<string>,
): InterpretationPlan {
  const allowed = new Set(
    [...allowedRuleRefs].map((r) => r.trim().toLowerCase()),
  );
  const allowedOriginal = new Map(
    [...allowedRuleRefs].map((r) => [r.trim().toLowerCase(), r.trim()]),
  );

  let parsed: unknown;
  try {
    const trimmed = raw.trim();
    const start = trimmed.indexOf('{');
    const end = trimmed.lastIndexOf('}');
    const json =
      start >= 0 && end > start ? trimmed.slice(start, end + 1) : trimmed;
    parsed = JSON.parse(json);
  } catch {
    return { steps: [] };
  }

  if (!parsed || typeof parsed !== 'object') {
    return { steps: [] };
  }
  const stepsRaw = (parsed as { steps?: unknown }).steps;
  if (!Array.isArray(stepsRaw)) {
    return { steps: [] };
  }

  const steps: InterpretationPlanStep[] = [];
  for (const item of stepsRaw) {
    if (!item || typeof item !== 'object') {
      continue;
    }
    const label = (item as { label?: unknown }).label;
    const refsRaw = (item as { ruleRefs?: unknown }).ruleRefs;
    if (typeof label !== 'string' || !label.trim()) {
      continue;
    }
    const ruleRefs: string[] = [];
    if (Array.isArray(refsRaw)) {
      for (const ref of refsRaw) {
        if (typeof ref !== 'string') {
          continue;
        }
        const key = ref.trim().toLowerCase();
        if (!allowed.has(key)) {
          continue;
        }
        ruleRefs.push(allowedOriginal.get(key) ?? ref.trim());
      }
    }
    steps.push({ label: label.trim(), ruleRefs });
  }
  return { steps };
}
