import { Injectable } from '@angular/core';
import type {
  ChatCompletionMessageParam,
  ChatCompletionTool,
  InitProgressCallback,
  MLCEngineInterface,
} from '@mlc-ai/web-llm';

import type { ToolDescriptor } from '../../shared';
import type {
  GenerateEvent,
  GenerateRequest,
  LocalAiRuntimePort,
} from './contracts';
import { toOpenAiChatMessages } from './chat-message.mapper';
import { getCatalogEntry } from './model-catalog';

export type WebLlmModule = {
  CreateWebWorkerMLCEngine: (
    worker: Worker,
    modelId: string,
    engineConfig?: { initProgressCallback?: InitProgressCallback },
  ) => Promise<MLCEngineInterface>;
};

export type AiRuntimeEngineFactory = (
  worker: Worker,
  modelId: string,
  initProgressCallback?: InitProgressCallback,
) => Promise<MLCEngineInterface>;

@Injectable()
export class AIRuntimeService implements LocalAiRuntimePort {
  private engine: MLCEngineInterface | null = null;
  private worker: Worker | null = null;
  private loadedModelId: string | null = null;
  private engineFactory: AiRuntimeEngineFactory | null = null;

  /** Test seam — inject a fake CreateWebWorkerMLCEngine. */
  setEngineFactory(factory: AiRuntimeEngineFactory | null): void {
    this.engineFactory = factory;
  }

  isReady(): boolean {
    return this.engine !== null && this.loadedModelId !== null;
  }

  getLoadedModelId(): string | null {
    return this.loadedModelId;
  }

  async initialize(
    modelId: string,
    initProgressCallback?: InitProgressCallback,
  ): Promise<void> {
    await this.unload();

    const worker = new Worker(
      new URL('./workers/ai-runtime.worker', import.meta.url),
      { type: 'module' },
    );
    this.worker = worker;

    try {
      const factory =
        this.engineFactory ?? (await this.defaultEngineFactory());
      this.engine = await factory(worker, modelId, initProgressCallback);
      this.loadedModelId = modelId;
    } catch (error) {
      worker.terminate();
      this.worker = null;
      this.engine = null;
      this.loadedModelId = null;
      throw error;
    }
  }

  async *generate(req: GenerateRequest): AsyncIterable<GenerateEvent> {
    if (!this.engine) {
      throw new Error('AI runtime is not initialized.');
    }

    const messages = toOpenAiChatMessages(
      req.messages,
    ) as ChatCompletionMessageParam[];
    const catalog = this.loadedModelId
      ? getCatalogEntry(this.loadedModelId)
      : undefined;
    // Opt-out: only strip tools when the catalog marks the model as unsupported.
    const toolsAllowed = catalog?.supportsTools !== false;
    const tools =
      toolsAllowed && req.tools?.length
        ? toWebLlmTools(req.tools)
        : undefined;

    const generationOpts = {
      ...(typeof req.temperature === 'number'
        ? { temperature: req.temperature }
        : {}),
      ...(typeof req.maxTokens === 'number'
        ? { max_tokens: req.maxTokens }
        : {}),
      ...(req.responseFormat
        ? {
            response_format: {
              type: req.responseFormat.type,
              ...(req.responseFormat.schema
                ? { schema: req.responseFormat.schema }
                : {}),
            },
          }
        : {}),
    };

    if (!req.stream) {
      const completion = await this.engine.chat.completions.create({
        messages,
        stream: false,
        ...generationOpts,
        ...(tools ? { tools, tool_choice: 'auto' } : {}),
      });
      const message = completion.choices[0]?.message;
      const toolCalls = message?.tool_calls;
      const choice = completion.choices[0] as
        | { finish_reason?: string; native_finish_reason?: string }
        | undefined;
      const finishReason = choice?.finish_reason ?? null;
      if (toolCalls?.length) {
        for (const call of toolCalls) {
          yield {
            type: 'tool_call',
            id: call.id ?? `call_${call.function.name}`,
            name: call.function.name,
            argsJson: call.function.arguments ?? '{}',
          };
        }
        yield { type: 'done', finishReason };
        return;
      }

      const text = message?.content ?? '';
      if (text) {
        yield { type: 'token', text };
      }
      yield { type: 'done', finishReason };
      return;
    }

    const stream = await this.engine.chat.completions.create({
      messages,
      stream: true,
      stream_options: { include_usage: false },
      ...generationOpts,
      ...(tools ? { tools, tool_choice: 'auto' } : {}),
    });

    let lastFinish: string | null = null;
    for await (const chunk of stream) {
      const choice = chunk.choices[0] as
        | {
            delta?: { content?: string };
            finish_reason?: string | null;
          }
        | undefined;
      if (choice?.finish_reason) {
        lastFinish = choice.finish_reason;
      }
      const delta = choice?.delta?.content;
      if (delta) {
        yield { type: 'token', text: delta };
      }
    }
    yield { type: 'done', finishReason: lastFinish };
  }

  async unload(): Promise<void> {
    if (this.engine) {
      try {
        await this.engine.unload();
      } catch {
        // Best-effort release when the device was already lost.
      }
    }
    this.engine = null;
    this.loadedModelId = null;
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
  }

  private async defaultEngineFactory(): Promise<AiRuntimeEngineFactory> {
    const webllm = (await import('@mlc-ai/web-llm')) as WebLlmModule;
    return async (worker, modelId, initProgressCallback) =>
      webllm.CreateWebWorkerMLCEngine(worker, modelId, {
        initProgressCallback,
      });
  }
}

export function toWebLlmTools(
  tools: ToolDescriptor[],
): ChatCompletionTool[] {
  return tools.map((tool) => ({
    type: 'function',
    function: {
      name: tool.name,
      description: tool.description,
      parameters: tool.inputSchema as ChatCompletionTool['function']['parameters'],
    },
  }));
}
