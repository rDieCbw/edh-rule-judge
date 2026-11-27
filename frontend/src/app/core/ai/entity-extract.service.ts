import { Injectable, inject } from '@angular/core';

import {
  buildEntityExtractPrompt,
  emptyEntityExtract,
  entityExtractJsonSchema,
  parseEntityExtractResult,
  planResearchCalls,
  type EntityExtractPayload,
} from '../judge';
import type { GenerateEvent } from './contracts';
import { LOCAL_AI_RUNTIME } from './tokens';
import { truncateText } from './turn-trace';

const EXTRACT_MAX_TOKENS = 768;
const EXTRACT_TEMPERATURE = 0;
const MAX_ATTEMPTS = 2;

/** Tools the entity-extract planner may select for pre-RAG research. */
export const RESEARCH_TOOL_NAMES = [
  'lookup_glossary',
  'get_catalog',
  'get_card_by_name',
  'get_card',
  'get_card_rulings',
  'search_cards',
] as const;

@Injectable()
export class EntityExtractService {
  private readonly runtime = inject(LOCAL_AI_RUNTIME);

  async extract(input: {
    message: string;
    languageCode: string;
    availableTools: string[];
  }): Promise<EntityExtractPayload & { rawJsonPreview?: string }> {
    const tools = input.availableTools.filter((name) =>
      (RESEARCH_TOOL_NAMES as readonly string[]).includes(name),
    );
    const inventory = new Set(tools);

    if (!this.runtime.isReady()) {
      return emptyEntityExtract();
    }

    const promptTools =
      tools.length > 0 ? tools : ['lookup_glossary', 'get_card_by_name'];

    const prompt = buildEntityExtractPrompt({
      message: input.message,
      availableTools: promptTools,
      languageCode: input.languageCode,
    });
    const schema = entityExtractJsonSchema(promptTools);

    let lastRaw = '';
    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
      try {
        const raw = await collectText(
          this.runtime.generate({
            messages: [{ role: 'user', content: prompt }],
            stream: false,
            temperature: EXTRACT_TEMPERATURE,
            maxTokens: EXTRACT_MAX_TOKENS,
            responseFormat: { type: 'json_object', schema },
          }),
        );
        lastRaw = raw;
        const toolSet = inventory.size ? inventory : new Set(promptTools);
        const parsed = parseEntityExtractResult(raw, toolSet);
        const planned = planResearchCalls(parsed, {
          languageCode: input.languageCode,
          availableTools: toolSet,
        });
        const liveCalls = planned.researchCalls.filter((call) =>
          input.availableTools.includes(call.name),
        );
        return {
          ...planned,
          researchCalls: liveCalls,
          rawJsonPreview: truncateText(raw, 400),
        };
      } catch {
        // Retry once.
      }
    }
    return {
      ...emptyEntityExtract(),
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
