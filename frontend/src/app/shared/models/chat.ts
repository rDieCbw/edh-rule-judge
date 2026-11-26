export type ChatRole = 'system' | 'user' | 'assistant' | 'tool';

export type ChatMessage = {
  role: ChatRole;
  content: string;
  name?: string;
  /** Required for role=tool when feeding OpenAI-compatible tool results. */
  toolCallId?: string;
};
