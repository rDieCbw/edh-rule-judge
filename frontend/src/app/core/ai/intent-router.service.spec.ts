import { TestBed } from '@angular/core/testing';

import { SAMPLE_QUESTIONS } from '../judge';
import { IntentRouterService } from './intent-router.service';

describe('IntentRouterService', () => {
  let router: IntentRouterService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [IntentRouterService] });
    router = TestBed.inject(IntentRouterService);
  });

  it('classifies sample questions into expected domains', async () => {
    for (const sample of SAMPLE_QUESTIONS) {
      const result = await router.classify({ message: sample.text });
      expect(result.domain).toBe(sample.expectDomain);
      if (sample.expectDomain === 'rules') {
        expect(result.toolAllowlist).toContain('search_local_rules');
        expect(result.toolAllowlist).not.toContain('search_combos');
        expect(result.corpusId).toBe('comprehensive_rules');
      }
      if (sample.expectDomain === 'combo') {
        expect(result.toolAllowlist).toContain('search_combos');
      }
      if (
        sample.expectDomain === 'clarify' ||
        sample.expectDomain === 'out_of_scope'
      ) {
        expect(result.toolAllowlist).toEqual([]);
      }
    }
  });
});
