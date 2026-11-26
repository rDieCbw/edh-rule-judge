import type { ChatMessage } from '../../shared';
import type { RagPassage } from './contracts';

/**
 * WebLLM allows only one leading system message — fold RAG into the judge prompt.
 */
export function mergeSystemWithPassages(
  judgePrompt: string,
  passagesContent: string,
): string {
  return `${judgePrompt}\n\n---\n\n${passagesContent}`;
}

/**
 * Builds a system message that lists retrieved CR passages with official ids.
 */
export function passagesToSystemMessage(passages: RagPassage[]): ChatMessage {
  if (passages.length === 0) {
    return {
      role: 'system',
      content:
        'You are a Magic: The Gathering Comprehensive Rules assistant. ' +
        'No rule passages were retrieved for this question. ' +
        'Say when you lack a specific rule citation.',
    };
  }

  const lines = passages.map((passage, index) => {
    const ref = passage.ruleRef ?? passage.id;
    return `${index + 1}. CR ${ref}: ${passage.text}`;
  });

  return {
    role: 'system',
    content:
      'You are a Magic: The Gathering Comprehensive Rules assistant. ' +
      'Answer using only the passages below. Cite official rule identifiers ' +
      '(for example CR 100.1a) when you rely on a passage.\n\n' +
      lines.join('\n\n'),
  };
}
