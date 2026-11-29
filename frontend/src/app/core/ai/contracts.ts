import type { ChatMessage, Domain, ToolDescriptor } from '../../shared';
import type { CorpusId } from '../../shared/models/domain';

import type { TraceSpan, TurnTrace } from './turn-trace';

export type SubmitTurnRequest = {
  conversationId: string;
  message: string;
  options?: {
    maxToolRounds?: number;
    temperature?: number;
  };
};

export type TurnEvent =
  | { type: 'status'; phase: 'classifying' | 'retrieving' | 'tooling' | 'generating' }
  | { type: 'token'; text: string }
  | { type: 'tool_start'; name: string; args: Record<string, unknown> }
  | { type: 'tool_end'; name: string; ok: boolean; result?: unknown }
  | { type: 'trace'; span: TraceSpan }
  | { type: 'trace_done'; trace: TurnTrace }
  | {
      type: 'done';
      turnId: string;
      cancelled?: boolean;
      /** Canonical assistant text after post-process (may differ from streamed buffer). */
      finalText?: string;
    }
  | { type: 'error'; code: string; message: string };

export type DetectedLanguage = {
  /** ISO 639-1 code, or `und` when unknown. */
  code: string;
  displayName: string;
  confidence: number;
};

/** Classify question class — drives expand budget and coverage honesty. */
export type QuestionKind = 'rule_interpretation' | 'state_resolution';

export type IntentResult = {
  domain: Domain;
  confidence: number;
  corpusId: CorpusId | null;
  language: DetectedLanguage;
  /** User-driven: rule text vs board-state resolution. */
  questionKind: QuestionKind;
  needsClarify: boolean;
  questions: string[];
  assumptions: string[];
  /** True when JSON parse failed and safe defaults were applied. */
  usedFallback?: boolean;
  rawJsonPreview?: string;
};

export type GenerateResponseFormat = {
  type: 'json_object';
  schema?: string;
};

export type GenerateRequest = {
  messages: ChatMessage[];
  tools?: ToolDescriptor[];
  stream: boolean;
  responseFormat?: GenerateResponseFormat;
  temperature?: number;
  maxTokens?: number;
};

export type GenerateEvent =
  | { type: 'token'; text: string }
  | { type: 'tool_call'; id: string; name: string; argsJson: string }
  | { type: 'done'; finishReason?: string | null };

export type ModelKind = 'chat' | 'embedding' | 'rerank';

export type ModelCatalogEntry = {
  modelId: string;
  kind: ModelKind;
  displayName: string;
  approxBytes: number;
  /** When false, WebLLM must not receive ChatCompletionRequest.tools. */
  supportsTools?: boolean;
};

export type ModelInstallStatus = {
  modelId: string;
  ready: boolean;
  progress: number;
  error?: string;
};

export interface AgentOrchestratorPort {
  submitTurn(req: SubmitTurnRequest): AsyncIterable<TurnEvent>;
  cancelTurn(conversationId: string): Promise<void>;
}

export interface IntentRouterPort {
  classify(input: {
    message: string;
    availableTools: string[];
    availableCorpora: CorpusId[];
    recentLocalHints?: string[];
  }): Promise<IntentResult>;
}

export interface LocalAiRuntimePort {
  isReady(): boolean;
  generate(req: GenerateRequest): AsyncIterable<GenerateEvent>;
}

export interface ModelManagerPort {
  listCatalog(): ModelCatalogEntry[];
  getStatus(modelId: string): ModelInstallStatus;
  ensureReady(modelIds: string[]): Promise<void>;
}
