export type AmbiguityAnalysis = {
  needsClarify: boolean;
  /** Canonical clarifying questions in English — localized by the LLM. */
  questions: string[];
  /** Canonical assumptions in English — localized/restated by the LLM. */
  assumptions: string[];
};

/** Card-like Proper Names: two+ Capitalized words, or known single-token cards. */
const CARD_NAME_RE =
  /\b[A-Z][A-Za-z''-]{2,}(?:\s+[A-Z][A-Za-z''-]{2,})+\b|\b(?:Counterspell|Lightning Bolt|Path to Exile|Ephemerate|Blood Moon|Humility|Trample|Deathtouch|Infect)\b/;

/** Vague creature/spell references across common languages. */
const VAGUE_OBJECT_RE =
  /\b(meu bicho|minha criatura|essa m[aá]gica|essa spell|o bicho|a m[aá]gica|my creature|that spell|the creature|the spell|mi criatura|esa mágica|el hechizo|ma créature|ce sort)\b/i;

const STACK_RE =
  /\b(pilha|stack|em resposta|in response|en respuesta|en réponse)\b/i;

const TOURNAMENT_RE =
  /\b(torneio|tournament|torneio|torneo|judge call|REL|competitive|casual)\b/i;

/**
 * Board-state ambiguity heuristics. Questions are English-canonical;
 * the orchestrator localizes them with the chat model.
 */
export function analyzeAmbiguity(message: string): AmbiguityAnalysis {
  const trimmed = message.trim();
  const assumptions: string[] = [];
  const questions: string[] = [];

  if (trimmed.length < 3) {
    return {
      needsClarify: true,
      questions: [
        'Please restate your Magic rules question with more detail.',
      ],
      assumptions: [],
    };
  }

  const hasCardName = CARD_NAME_RE.test(message);
  const hasVagueObject = VAGUE_OBJECT_RE.test(message);

  if (hasVagueObject && !hasCardName) {
    questions.push(
      'What is the exact card name (Oracle) of the creature or spell involved?',
    );
  }

  if (STACK_RE.test(message) && !hasCardName && hasVagueObject) {
    questions.push(
      'Which objects are on the stack, and in what order?',
    );
  }

  if (TOURNAMENT_RE.test(message)) {
    assumptions.push(
      'Assuming game rules (Comprehensive Rules), not tournament policy, unless stated otherwise.',
    );
    questions.push(
      'Is this about game rules (CR) or tournament policy?',
    );
  }

  const needsClarify = questions.length > 0 && hasVagueObject && !hasCardName;

  if (!needsClarify && hasCardName) {
    assumptions.push(
      'Using current Oracle Text for named cards unless stated otherwise.',
    );
  }

  return { needsClarify, questions, assumptions };
}
