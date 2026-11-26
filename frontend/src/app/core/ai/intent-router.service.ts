import { Injectable, inject } from '@angular/core';

import {
  buildClassifyPrompt,
  classifyJsonSchema,
  parseClassifyResult,
  safeClassifyFallback,
  toIntentResult,
} from '../judge';
import type {
  GenerateEvent,
  IntentResult,
  IntentRouterPort,
} from './contracts';
import { LOCAL_AI_RUNTIME } from './tokens';
import { truncateText } from './turn-trace';

const CLASSIFY_MAX_TOKENS = 512;
const CLASSIFY_TEMPERATURE = 0;
const MAX_ATTEMPTS = 2;

@Injectable()
export class IntentRouterService implements IntentRouterPort {
  private readonly runtime = inject(LOCAL_AI_RUNTIME);

  async classify(input: {
    message: string;
    availableTools: string[];
    availableCorpora: string[];
    recentLocalHints?: string[];
  }): Promise<IntentResult> {
    void input.recentLocalHints;
    const tools = [...input.availableTools];
    const corpora = [...input.availableCorpora];
    const inventory = {
      tools: new Set(tools),
      corpora: new Set(corpora),
    };

    if (!this.runtime.isReady()) {
      return safeClassifyFallback({ tools, corpora });
    }

    const prompt = buildClassifyPrompt({
      message: input.message,
      availableTools: tools,
      availableCorpora: corpora,
    });
    const schema = classifyJsonSchema(corpora);

    let lastRaw = '';
    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
      try {
        const raw = await collectText(
          this.runtime.generate({
            messages: [{ role: 'user', content: prompt }],
            stream: false,
            temperature: CLASSIFY_TEMPERATURE,
            maxTokens: CLASSIFY_MAX_TOKENS,
            responseFormat: { type: 'json_object', schema },
          }),
        );
        lastRaw = raw;
        const parsed = parseClassifyResult(raw, inventory);
        return toIntentResult(parsed, {
          usedFallback: false,
          rawJsonPreview: truncateText(raw, 400),
        });
      } catch {
        // Retry once; then fall through to safe defaults.
      }
    }

    const fallback = safeClassifyFallback({ tools, corpora });
    return {
      ...fallback,
      rawJsonPreview: truncateText(lastRaw, 400),
    };
  }
}

async function collectText(
  iterable: AsyncIterable<GenerateEvent>,
): Promise<string> {
  const parts: string[] = [];
  for await (const event of iterable) {
    if (event.type === 'token') {
      parts.push(event.text);
    }
  }
  return parts.join('').trim();
}
