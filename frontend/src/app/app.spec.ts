import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { vi } from 'vitest';

import { App } from './app';
import { LOCAL_AI_RUNTIME } from './core/ai';
import { AppBootstrapService } from './core/bootstrap';
import { coreAiProviders } from './core/providers';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        ...coreAiProviders,
        {
          provide: AppBootstrapService,
          useValue: {
            start: vi.fn().mockResolvedValue(undefined),
            isReady: () => false,
            phase: () => 'running',
            steps: () => [],
            statusText: () => 'Starting…',
            lastError: () => null,
            currentProgress: () => 0,
            retry: vi.fn(),
          },
        },
      ],
    }).compileComponents();
  });

  it('should create the app shell and start bootstrap', () => {
    const bootstrap = TestBed.inject(AppBootstrapService);
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
    expect(bootstrap.start).toHaveBeenCalled();
  });

  it('should resolve LOCAL_AI_RUNTIME as not ready before load', () => {
    const runtime = TestBed.inject(LOCAL_AI_RUNTIME);
    expect(runtime.isReady()).toBe(false);
  });
});
