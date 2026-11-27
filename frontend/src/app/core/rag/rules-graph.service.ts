import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { RulesApiService } from '../api';
import type { RulesGraphDocument } from './rules-graph.types';

@Injectable({ providedIn: 'root' })
export class RulesGraphService {
  private readonly api = inject(RulesApiService);
  private cache: RulesGraphDocument | null = null;
  private loadPromise: Promise<RulesGraphDocument> | null = null;

  async ensureLoaded(force = false): Promise<RulesGraphDocument> {
    if (this.cache && !force) {
      return this.cache;
    }
    if (!this.loadPromise || force) {
      this.loadPromise = firstValueFrom(this.api.getRulesGraph()).then(
        (graph) => {
          this.cache = graph;
          return graph;
        },
      );
    }
    return this.loadPromise;
  }

  peek(): RulesGraphDocument | null {
    return this.cache;
  }

  clear(): void {
    this.cache = null;
    this.loadPromise = null;
  }
}
