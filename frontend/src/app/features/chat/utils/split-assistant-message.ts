/** Structured judge answer headings from buildJudgeSystemPrompt. */
const ANSWER_HEADING =
  /^##\s+(Verdict|Assumptions|Answer|Citations|Missing info|Limites da resposta|Response limits)\b/im;

const THINK_BLOCK_GLOBAL = /<think\b[^>]*>([\s\S]*?)(?:<\/think\s*>|$)/gi;

export type SplitAssistantMessage = {
  /** Model preamble / chain-of-thought before structured sections. */
  thinking: string | null;
  /** Visible answer body (from first structured heading, or full text). */
  answer: string;
};

/**
 * Split leaked model "thinking" from the structured Markdown answer.
 * Collects every <think> block (including mid-message / unclosed) into Thinking.
 * While streaming without think tags and without a structured heading, show the
 * buffer in Answer so the bubble grows during llm_generate_answer.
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

  const thinkParts: string[] = [];
  let withoutThink = trimmed.replace(THINK_BLOCK_GLOBAL, (_full, body: string) => {
    const part = (body ?? '').trim();
    if (part) {
      thinkParts.push(part);
    }
    return '\n';
  });
  withoutThink = withoutThink.trim();

  if (!withoutThink) {
    return {
      thinking: thinkParts.join('\n\n') || null,
      answer: '',
    };
  }

  const match = withoutThink.match(ANSWER_HEADING);
  if (match && match.index !== undefined) {
    const preamble = withoutThink.slice(0, match.index).trim();
    const answer = withoutThink.slice(match.index).trim();
    const thinking = [...thinkParts, preamble].filter(Boolean).join('\n\n');
    return {
      thinking: thinking.length > 0 ? thinking : null,
      answer,
    };
  }

  if (thinkParts.length > 0) {
    // Closed think + trailing prose (no ## headings) → Thinking + Answer.
    // (Unclosed think leaves withoutThink empty via the regex above.)
    return {
      thinking: thinkParts.join('\n\n') || null,
      answer: withoutThink,
    };
  }

  // Streaming or finished unstructured text (no CoT tags) → Answer.
  return { thinking: null, answer: withoutThink };
}
