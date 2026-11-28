import type {
  InterpretationPlan,
  InterpretationPlanPhase,
  InterpretationPlanStep,
} from './judge-prompt';

function normalizeStep(
  item: unknown,
  allowed: Set<string>,
  allowedOriginal: Map<string, string>,
): InterpretationPlanStep | null {
  if (!item || typeof item !== 'object') {
    return null;
  }
  const label = (item as { label?: unknown }).label;
  const refsRaw = (item as { ruleRefs?: unknown }).ruleRefs;
  if (typeof label !== 'string' || !label.trim()) {
    return null;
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
  return { label: label.trim(), ruleRefs };
}

function flattenPhases(
  phases: InterpretationPlanPhase[],
): InterpretationPlanStep[] {
  return phases.flatMap((p) => p.steps);
}

/** Keep only steps/phases whose ruleRefs intersect the allowed closure set. */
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
    return { phases: [], steps: [] };
  }

  if (!parsed || typeof parsed !== 'object') {
    return { phases: [], steps: [] };
  }

  const phasesRaw = (parsed as { phases?: unknown }).phases;
  if (Array.isArray(phasesRaw) && phasesRaw.length > 0) {
    const phases: InterpretationPlanPhase[] = [];
    for (let i = 0; i < phasesRaw.length; i += 1) {
      const item = phasesRaw[i];
      if (!item || typeof item !== 'object') {
        continue;
      }
      const labelRaw = (item as { label?: unknown }).label;
      const label =
        typeof labelRaw === 'string' && labelRaw.trim()
          ? labelRaw.trim()
          : `Phase ${i + 1}`;
      const idRaw = (item as { id?: unknown }).id;
      const id =
        typeof idRaw === 'string' && idRaw.trim()
          ? idRaw.trim()
          : String(i + 1);
      const noteRaw = (item as { note?: unknown }).note;
      const note =
        typeof noteRaw === 'string' && noteRaw.trim()
          ? noteRaw.trim()
          : undefined;
      const stepsRaw = (item as { steps?: unknown }).steps;
      const steps: InterpretationPlanStep[] = [];
      if (Array.isArray(stepsRaw)) {
        for (const s of stepsRaw) {
          const step = normalizeStep(s, allowed, allowedOriginal);
          if (step) {
            steps.push(step);
          }
        }
      }
      if (steps.length === 0) {
        continue;
      }
      phases.push({
        id,
        label,
        steps,
        ...(note ? { note } : {}),
      });
    }
    return { phases, steps: flattenPhases(phases) };
  }

  // Legacy flat steps → single phase wrapper.
  const stepsRaw = (parsed as { steps?: unknown }).steps;
  if (!Array.isArray(stepsRaw)) {
    return { phases: [], steps: [] };
  }

  const steps: InterpretationPlanStep[] = [];
  for (const item of stepsRaw) {
    const step = normalizeStep(item, allowed, allowedOriginal);
    if (step) {
      steps.push(step);
    }
  }
  if (steps.length === 0) {
    return { phases: [], steps: [] };
  }
  const phases: InterpretationPlanPhase[] = [
    { id: '1', label: 'Interpretation', steps },
  ];
  return { phases, steps };
}
