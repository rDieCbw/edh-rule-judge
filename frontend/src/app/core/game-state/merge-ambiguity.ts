import type { AmbiguityAnalysis } from '../judge/ambiguity';
import { scrubAssumptionsAgainstUnknownSlots } from './can-resolve';
import type { GameState, UnknownSlot } from './game-state.types';

/**
 * Feed GameState unknownSlots (+ optional assumptions) into the existing
 * ambiguity consumer. Structural unknownSlots have authority over classify.
 */
export function mergeGameStateIntoAmbiguity(
  ambiguity: AmbiguityAnalysis,
  gameState: GameState | null | undefined,
): AmbiguityAnalysis {
  if (!gameState) {
    return ambiguity;
  }
  const slots = gameState.meta.unknownSlots;
  const scrubbedClassify = scrubAssumptionsAgainstUnknownSlots(
    ambiguity.assumptions,
    slots,
  );
  if (slots.length === 0 && gameState.meta.assumptions.length === 0) {
    return {
      ...ambiguity,
      assumptions: uniqueStrings([
        ...scrubbedClassify,
        ...gameState.meta.assumptions,
      ]),
    };
  }

  const missingSlots = uniqueStrings([
    ...(ambiguity.missingSlots ?? []),
    ...slots.map((s) => s.id),
  ]);
  const questions = uniqueStrings([
    ...ambiguity.questions,
    ...slots.map((s) => s.question),
  ]);
  const assumptions = uniqueStrings([
    ...scrubbedClassify,
    ...gameState.meta.assumptions,
  ]);

  const needsClarify =
    ambiguity.needsClarify ||
    (slots.length > 0 && (questions.length > 0 || missingSlots.length > 0));

  return {
    needsClarify,
    questions,
    assumptions,
    missingSlots,
  };
}

export function unknownSlotsFromIds(
  slots: Array<Pick<UnknownSlot, 'id' | 'question' | 'reason'>>,
): UnknownSlot[] {
  return slots.map((s) => ({
    id: s.id,
    question: s.question,
    reason: s.reason,
  }));
}

function uniqueStrings(values: string[]): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const v of values) {
    const key = v.trim().toLowerCase();
    if (!key || seen.has(key)) {
      continue;
    }
    seen.add(key);
    out.push(v.trim());
  }
  return out;
}
