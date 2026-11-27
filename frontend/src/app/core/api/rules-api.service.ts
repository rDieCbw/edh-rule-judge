import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import {
  API_RULES_COMPREHENSIVE,
  API_RULES_GRAPH,
  API_RULES_METADATA,
} from './paths';
import type {
  ComprehensiveRulesDocument,
  ComprehensiveRulesMetadata,
} from './types';
import type { RulesGraphDocument } from '../rag/rules-graph.types';

@Injectable({ providedIn: 'root' })
export class RulesApiService {
  private readonly http = inject(HttpClient);

  getMetadata(): Observable<ComprehensiveRulesMetadata> {
    return this.http.get<ComprehensiveRulesMetadata>(API_RULES_METADATA);
  }

  getDocument(): Observable<ComprehensiveRulesDocument> {
    return this.http.get<ComprehensiveRulesDocument>(API_RULES_COMPREHENSIVE);
  }

  getRulesGraph(): Observable<RulesGraphDocument> {
    return this.http.get<RulesGraphDocument>(API_RULES_GRAPH);
  }
}
