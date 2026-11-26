import { Injectable } from '@angular/core';

import {
  analyzeAmbiguity,
  isComboQuestion,
  planSources,
} from '../judge';
import type { IntentResult, IntentRouterPort } from './contracts';

const OUT_OF_SCOPE_RE =
  /\b(weather|stock market|recipe|cook|bitcoin|politics|previs[aã]o do tempo|pronóstico del tiempo)\b/i;

@Injectable()
export class IntentRouterService implements IntentRouterPort {
  async classify(input: {
    message: string;
    recentLocalHints?: string[];
  }): Promise<IntentResult> {
    const message = input.message.trim();

    if (message.length < 3) {
      return {
        domain: 'clarify',
        confidence: 0.9,
        toolAllowlist: [],
        corpusId: null,
      };
    }

    if (OUT_OF_SCOPE_RE.test(message)) {
      return {
        domain: 'out_of_scope',
        confidence: 0.85,
        toolAllowlist: [],
        corpusId: null,
      };
    }

    const ambiguity = analyzeAmbiguity(message);
    if (ambiguity.needsClarify) {
      return {
        domain: 'clarify',
        confidence: 0.8,
        toolAllowlist: [],
        corpusId: null,
      };
    }

    if (isComboQuestion(message)) {
      const plan = planSources('combo');
      return {
        domain: 'combo',
        confidence: 0.75,
        toolAllowlist: plan.toolAllowlist,
        corpusId: plan.corpusId,
      };
    }

    const plan = planSources('rules');
    return {
      domain: 'rules',
      confidence: 0.75,
      toolAllowlist: plan.toolAllowlist,
      corpusId: plan.corpusId,
    };
  }
}
