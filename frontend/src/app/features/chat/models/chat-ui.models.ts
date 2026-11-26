import type { TurnTrace } from '../../../core/ai';

export type ChatPhase =
  | 'idle'
  | 'classifying'
  | 'retrieving'
  | 'tooling'
  | 'generating'
  | 'done'
  | 'error';

export type CardPreviewData = {
  id?: string;
  name: string;
  manaCost?: string;
  typeLine?: string;
  oracleText?: string;
};

export type ToolChipData = {
  name: string;
  ok: boolean | null;
  args?: Record<string, unknown>;
};

export type TimelineUserMessage = {
  kind: 'user';
  id: string;
  text: string;
};

export type TimelineAssistantMessage = {
  kind: 'assistant';
  id: string;
  text: string;
  citations: string[];
  cards: CardPreviewData[];
  tools: ToolChipData[];
  streaming: boolean;
  trace?: TurnTrace | null;
};

export type TimelineItem = TimelineUserMessage | TimelineAssistantMessage;

export const WELCOME_SUGGESTIONS = [
  'Se eu castar meu comandante e o cara der Counterspell nele, o trigger de cast dele ainda vai pra pilha?',
  'O cara deu Path to Exile no meu bicho. Em resposta eu dei Ephemerate nele. Quando o Path tentar resolver, ele dá fizzle?',
  'What happens when a player draws from an empty library?',
] as const;
