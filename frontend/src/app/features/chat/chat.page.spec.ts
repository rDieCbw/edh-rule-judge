import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';

import {
  AGENT_ORCHESTRATOR,
  ModelManagerService,
} from '../../core/ai';
import { AppBootstrapService } from '../../core/bootstrap';
import { ConversationService } from '../../core/chat';
import { INDEXED_DB, InMemoryChatStore } from '../../core/storage';
import { ChatPage } from './chat.page';

describe('ChatPage', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ChatPage],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        ConversationService,
        { provide: INDEXED_DB, useClass: InMemoryChatStore },
        {
          provide: AppBootstrapService,
          useValue: {
            isReady: () => true,
            phase: () => 'ready',
          },
        },
        {
          provide: ModelManagerService,
          useValue: {
            phase: () => 'ready',
            lastError: () => null,
            webGpuInfo: () => null,
            webGpuOk: () => true,
            overallProgress: () => 1,
          },
        },
        {
          provide: AGENT_ORCHESTRATOR,
          useValue: {
            submitTurn: async function* () {
              yield { type: 'token', text: 'hi' };
              yield { type: 'done', turnId: 't1' };
            },
            cancelTurn: async () => undefined,
          },
        },
      ],
    }).compileComponents();
  });

  it('renders shell welcome with Magic AI brand', () => {
    const fixture = TestBed.createComponent(ChatPage);
    fixture.detectChanges();
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Magic AI');
    expect(text).toContain('New chat');
    expect(text).toContain('Local rules judge');
  });
});
