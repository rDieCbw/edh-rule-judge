import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { API_RULES_COMPREHENSIVE, API_RULES_METADATA } from './paths';
import type {
  ComprehensiveRulesDocument,
  ComprehensiveRulesMetadata,
} from './types';

@Injectable({ providedIn: 'root' })
export class RulesApiService {
  private readonly http = inject(HttpClient);

  getMetadata(): Observable<ComprehensiveRulesMetadata> {
    return this.http.get<ComprehensiveRulesMetadata>(API_RULES_METADATA);
  }

  getDocument(): Observable<ComprehensiveRulesDocument> {
    return this.http.get<ComprehensiveRulesDocument>(API_RULES_COMPREHENSIVE);
  }
}
