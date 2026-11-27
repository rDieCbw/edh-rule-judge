import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { AIRuntimeService } from './ai-runtime.service';

describe('AIRuntimeService', () => {
  let service: AIRuntimeService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [AIRuntimeService],
    });
    service = TestBed.inject(AIRuntimeService);
  });

  it('starts not ready and streams tokens from a fake engine', async () => {
    expect(service.isReady()).toBe(false);

    service.setEngineFactory(async () => {
      return {
        chat: {
          completions: {
            create: async () => {
              async function* stream() {
                yield { choices: [{ delta: { content: '4' } }] };
              }
              return stream();
            },
          },
        },
        unload: async () => undefined,
      } as never;
    });

    vi.stubGlobal(
      'Worker',
      class {
        terminate(): void {
          return;
        }
      },
    );

    await service.initialize('fake-model');
    expect(service.isReady()).toBe(true);

    const tokens: string[] = [];
    for await (const event of service.generate({
      messages: [{ role: 'user', content: '2+2?' }],
      stream: true,
    })) {
      if (event.type === 'token') {
        tokens.push(event.text);
      }
    }
    expect(tokens.join('')).toBe('4');

    await service.unload();
    expect(service.isReady()).toBe(false);
    vi.unstubAllGlobals();
  });

  it('forwards responseFormat, temperature, and maxTokens to the engine', async () => {
    const create = vi.fn(async () => ({
      choices: [{ message: { content: '{"ok":true}' } }],
    }));

    service.setEngineFactory(async () => {
      return {
        chat: { completions: { create } },
        unload: async () => undefined,
      } as never;
    });

    vi.stubGlobal(
      'Worker',
      class {
        terminate(): void {
          return;
        }
      },
    );

    await service.initialize('fake-model');
    const schema = JSON.stringify({
      type: 'object',
      properties: { ok: { type: 'boolean' } },
    });

    const events = [];
    for await (const event of service.generate({
      messages: [{ role: 'user', content: 'classify' }],
      stream: false,
      temperature: 0,
      maxTokens: 256,
      responseFormat: { type: 'json_object', schema },
    })) {
      events.push(event);
    }

    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({
        stream: false,
        temperature: 0,
        max_tokens: 256,
        response_format: { type: 'json_object', schema },
      }),
    );
    expect(events).toEqual([
      { type: 'token', text: '{"ok":true}' },
      { type: 'done', finishReason: null },
    ]);

    await service.unload();
    vi.unstubAllGlobals();
  });

  it('emits tool_call events from non-streaming completions', async () => {
    service.setEngineFactory(async () => {
      return {
        chat: {
          completions: {
            create: async (req: { tools?: unknown }) => {
              expect(req.tools).toBeTruthy();
              return {
                choices: [
                  {
                    message: {
                      tool_calls: [
                        {
                          id: 'call_1',
                          type: 'function',
                          function: {
                            name: 'search_local_rules',
                            arguments: JSON.stringify({ query: 'stack' }),
                          },
                        },
                      ],
                    },
                  },
                ],
              };
            },
          },
        },
        unload: async () => undefined,
      } as never;
    });

    vi.stubGlobal(
      'Worker',
      class {
        terminate(): void {
          return;
        }
      },
    );

    await service.initialize('fake-model');
    const events = [];
    for await (const event of service.generate({
      messages: [{ role: 'user', content: 'stack?' }],
      tools: [
        {
          name: 'search_local_rules',
          description: 'local rules',
          domains: ['judge'],
          source: 'local',
          inputSchema: { type: 'object' },
        },
      ],
      stream: false,
    })) {
      events.push(event);
    }

    expect(events).toEqual([
      {
        type: 'tool_call',
        id: 'call_1',
        name: 'search_local_rules',
        argsJson: JSON.stringify({ query: 'stack' }),
      },
      { type: 'done', finishReason: null },
    ]);

    await service.unload();
    vi.unstubAllGlobals();
  });
});
