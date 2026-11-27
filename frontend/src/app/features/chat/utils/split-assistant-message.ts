/** Structured judge answer headings from buildJudgeSystemPrompt. */
const ANSWER_HEADING =
  /^##\s+(Verdict|Assumptions|Answer|Citations|Missing info)\b/im;

export type SplitAssistantMessage = {
  /** Model preamble / chain-of-thought before structured sections. */
  thinking: string | null;
  /** Visible answer body (from first structured heading, or full text). */
  answer: string;
};

/**
 * Split leaked model "thinking" from the structured Markdown answer.
 * While streaming with no heading yet, treat the whole buffer as thinking.
 */
export function splitAssistantMessage(
  text: string,
  options: { streaming?: boolean } = {},
): SplitAssistantMessage {
  const raw = text ?? '';
  const trimmed = raw.trim();
  if (!trimmed) {
    return { thinking: null, answer: '' };
  }

  const match = raw.match(ANSWER_HEADING);
  if (match && match.index !== undefined) {
    const thinking = raw.slice(0, match.index).trim();
    const answer = raw.slice(match.index).trim();
    return {
      thinking: thinking.length > 0 ? thinking : null,
      answer,
    };
  }

  if (options.streaming) {
    return { thinking: trimmed, answer: '' };
  }

  return { thinking: null, answer: trimmed };
}
