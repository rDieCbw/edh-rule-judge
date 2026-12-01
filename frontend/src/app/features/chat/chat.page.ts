import {
  Component,
  OnInit,
  inject,
  signal,
  viewChild,
} from '@angular/core';

import {
  AGENT_ORCHESTRATOR,
  type TraceSpan,
  type TurnEvent,
  type TurnTrace,
} from '../../core/ai';
import { AppBootstrapService } from '../../core/bootstrap';
import { ConversationService } from '../../core/chat';
import { AppShellComponent } from '../../layout/app-shell.component';
import { ChatComposerComponent } from './components/chat-composer';
import { ChatSidebarComponent } from './components/chat-sidebar';
import { ChatThreadComponent } from './components/chat-thread';
import { SystemStatusBannerComponent } from './components/system-status-banner';
import type {
  CardPreviewData,
  ChatPhase,
  TimelineAssistantMessage,
  TimelineItem,
} from './models/chat-ui.models';
import { cardsFromToolResult } from './utils/card-from-tool';

@Component({
  selector: 'app-chat-page',
  imports: [
    AppShellComponent,
    ChatComposerComponent,
    ChatSidebarComponent,
    ChatThreadComponent,
    SystemStatusBannerComponent,
  ],
  host: {
    class: 'block h-full',
  },
  templateUrl: './chat.page.html',
})
export class ChatPage implements OnInit {
  private readonly orchestrator = inject(AGENT_ORCHESTRATOR);
  private readonly bootstrap = inject(AppBootstrapService);
  protected readonly conversations = inject(ConversationService);

  private readonly thread = viewChild(ChatThreadComponent);
  private readonly composer = viewChild(ChatComposerComponent);
  private readonly shell = viewChild(AppShellComponent);

  protected readonly timeline = signal<TimelineItem[]>([]);
  protected readonly draft = signal('');
  protected readonly asking = signal(false);
  protected readonly phase = signal<ChatPhase>('idle');
  protected readonly error = signal<string | null>(null);
  protected readonly sidebarCollapsed = signal(false);

  protected appReady(): boolean {
    return this.bootstrap.isReady();
  }

  async ngOnInit(): Promise<void> {
    await this.conversations.refreshConversations();
    const list = this.conversations.conversations();
    if (list.length > 0) {
      await this.selectConversation(list[0]!.id);
    }
  }

  protected async onNewChat(): Promise<void> {
    await this.conversations.createConversation();
    this.timeline.set([]);
    this.draft.set('');
    this.error.set(null);
    this.phase.set('idle');
    this.shell()?.closeMobile();
    queueMicrotask(() => this.composer()?.focus());
  }

  protected async selectConversation(id: string): Promise<void> {
    await this.conversations.selectConversation(id);
    this.timeline.set(
      this.conversations.turns().flatMap((turn) => {
        const cards: CardPreviewData[] = [];
        for (const t of turn.toolTrace) {
          cards.push(...cardsFromToolResult(t.name, t.result));
        }
        return [
          {
            kind: 'user' as const,
            id: `${turn.turnId}-u`,
            text: turn.userMessage,
          },
          {
            kind: 'assistant' as const,
            id: `${turn.turnId}-a`,
            text: turn.assistantMessage,
            citations: turn.citations ?? citationsFromTrace(turn.trace),
            cards,
            tools: turn.toolTrace.map((t) => ({
              name: t.name,
              ok: t.ok,
              args: t.args,
            })),
            streaming: false,
            trace: turn.trace ?? null,
          },
        ];
      }),
    );
    this.error.set(null);
    this.phase.set('idle');
    this.shell()?.closeMobile();
    this.thread()?.requestScroll();
  }

  protected onSuggestion(text: string): void {
    this.draft.set(text);
    queueMicrotask(() => this.composer()?.focus());
  }

  protected async onSend(message: string): Promise<void> {
    if (this.asking()) {
      return;
    }
    this.error.set(null);

    if (!this.bootstrap.isReady()) {
      this.error.set('The app is still preparing. Please wait until setup finishes.');
      return;
    }

    const conversation = await this.conversations.ensureActive();
    const userId = crypto.randomUUID();
    const assistantId = crypto.randomUUID();

    this.timeline.update((items) => [
      ...items,
      { kind: 'user', id: userId, text: message },
      {
        kind: 'assistant',
        id: assistantId,
        text: '',
        citations: [],
        cards: [],
        tools: [],
        streaming: true,
        trace: {
          turnId: '',
          conversationId: conversation.id,
          spans: [],
        },
      },
    ]);
    this.draft.set('');
    this.asking.set(true);
    this.phase.set('classifying');
    this.thread()?.requestScroll();

    let assistantText = '';
    const liveSpans: TraceSpan[] = [];

    try {
      for await (const event of this.orchestrator.submitTurn({
        conversationId: conversation.id,
        message,
      })) {
        this.applyEvent(event, assistantId, liveSpans, (chunk) => {
          assistantText += chunk;
          this.patchAssistant(assistantId, (msg) => ({
            ...msg,
            text: assistantText,
          }));
        });
      }

      await this.conversations.renameFromFirstMessage(
        conversation.id,
        message,
      );
      await this.conversations.touchConversation(conversation.id);
    } catch (err) {
      this.error.set(
        err instanceof Error ? err.message : 'Orchestrator failed.',
      );
      this.phase.set('error');
    } finally {
      this.patchAssistant(assistantId, (msg) => ({
        ...msg,
        streaming: false,
      }));
      this.asking.set(false);
      if (this.phase() !== 'error') {
        this.phase.set('done');
      }
      this.thread()?.requestScroll();
    }
  }

  protected async onStop(): Promise<void> {
    const id = this.conversations.activeId();
    if (!id) {
      return;
    }
    await this.orchestrator.cancelTurn(id);
  }

  private applyEvent(
    event: TurnEvent,
    assistantId: string,
    liveSpans: TraceSpan[],
    onToken: (text: string) => void,
  ): void {
    switch (event.type) {
      case 'status':
        this.phase.set(event.phase);
        this.thread()?.requestScroll();
        break;
      case 'token':
        onToken(event.text);
        this.thread()?.requestScroll();
        break;
      case 'tool_start':
        this.patchAssistant(assistantId, (msg) => ({
          ...msg,
          tools: [
            ...msg.tools,
            { name: event.name, ok: null, args: event.args },
          ],
        }));
        break;
      case 'tool_end': {
        const cards = cardsFromToolResult(event.name, event.result);
        this.patchAssistant(assistantId, (msg) => {
          const tools = [...msg.tools];
          for (let i = tools.length - 1; i >= 0; i -= 1) {
            if (tools[i]!.name === event.name && tools[i]!.ok === null) {
              tools[i] = { ...tools[i]!, ok: event.ok };
              break;
            }
          }
          return {
            ...msg,
            tools,
            cards: cards.length ? [...msg.cards, ...cards] : msg.cards,
          };
        });
        break;
      }
      case 'trace': {
        const idx = liveSpans.findIndex((s) => s.id === event.span.id);
        if (idx >= 0) {
          liveSpans[idx] = event.span;
        } else {
          liveSpans.push(event.span);
        }
        const citations =
          event.span.name === 'llm_generate_answer' &&
          Array.isArray(event.span.detail?.['citations'])
            ? (event.span.detail['citations'] as string[])
            : undefined;
        this.patchAssistant(assistantId, (msg) => ({
          ...msg,
          ...(citations ? { citations } : {}),
          trace: {
            turnId: msg.trace?.turnId || event.span.id,
            conversationId:
              msg.trace?.conversationId ||
              this.conversations.activeId() ||
              '',
            spans: [...liveSpans],
          },
        }));
        break;
      }
      case 'trace_done':
        this.patchAssistant(assistantId, (msg) => ({
          ...msg,
          trace: event.trace,
        }));
        break;
      case 'error':
        this.error.set(event.message);
        this.phase.set('error');
        break;
      case 'done':
        if (typeof event.finalText === 'string') {
          assistantText = event.finalText;
          this.patchAssistant(assistantId, (msg) => ({
            ...msg,
            text: event.finalText!,
          }));
        }
        this.phase.set('done');
        break;
    }
  }

  private patchAssistant(
    id: string,
    patch: (msg: TimelineAssistantMessage) => TimelineAssistantMessage,
  ): void {
    this.timeline.update((items) =>
      items.map((item) =>
        item.kind === 'assistant' && item.id === id ? patch(item) : item,
      ),
    );
  }
}

function citationsFromTrace(trace: TurnTrace | null | undefined): string[] {
  if (!trace) {
    return [];
  }
  for (let i = trace.spans.length - 1; i >= 0; i -= 1) {
    const span = trace.spans[i]!;
    if (
      span.name === 'llm_generate_answer' &&
      Array.isArray(span.detail?.['citations'])
    ) {
      return span.detail['citations'] as string[];
    }
  }
  return [];
}
