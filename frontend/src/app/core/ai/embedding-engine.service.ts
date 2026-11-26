import { Injectable } from '@angular/core';

import type { EmbeddingEnginePort } from '../rag/contracts';
import { detectWebGpu } from './device-capability';
import { EMBEDDING_MODEL_ID } from './model-catalog';

type FeatureExtractionPipeline = (
  texts: string[],
  options: { pooling: 'mean'; normalize: boolean },
) => Promise<{ tolist: () => number[][] }>;

type TransformersModule = {
  pipeline: (
    task: 'feature-extraction',
    model: string,
    options: { device: 'webgpu' | 'wasm'; dtype?: string },
  ) => Promise<FeatureExtractionPipeline>;
};

export type EmbeddingPipelineFactory = (
  modelId: string,
  device: 'webgpu' | 'wasm',
) => Promise<FeatureExtractionPipeline>;

@Injectable()
export class EmbeddingEngineService implements EmbeddingEnginePort {
  private pipeline: FeatureExtractionPipeline | null = null;
  private loadedModelId: string | null = null;
  private device: 'webgpu' | 'wasm' | null = null;
  private pipelineFactory: EmbeddingPipelineFactory | null = null;

  setPipelineFactory(factory: EmbeddingPipelineFactory | null): void {
    this.pipelineFactory = factory;
  }

  isReady(): boolean {
    return this.pipeline !== null;
  }

  getLoadedModelId(): string | null {
    return this.loadedModelId;
  }

  getDevice(): 'webgpu' | 'wasm' | null {
    return this.device;
  }

  async initialize(modelId: string = EMBEDDING_MODEL_ID): Promise<void> {
    await this.dispose();

    const gpu = await detectWebGpu();
    const device: 'webgpu' | 'wasm' = gpu.ok ? 'webgpu' : 'wasm';

    const factory =
      this.pipelineFactory ?? (await this.defaultPipelineFactory());
    this.pipeline = await factory(modelId, device);
    this.loadedModelId = modelId;
    this.device = device;
  }

  async embed(texts: string[]): Promise<number[][]> {
    if (!this.pipeline) {
      throw new Error('Embedding engine is not initialized.');
    }
    const output = await this.pipeline(texts, {
      pooling: 'mean',
      normalize: true,
    });
    return output.tolist();
  }

  async dispose(): Promise<void> {
    this.pipeline = null;
    this.loadedModelId = null;
    this.device = null;
  }

  private async defaultPipelineFactory(): Promise<EmbeddingPipelineFactory> {
    const transformers = (await import(
      '@huggingface/transformers'
    )) as TransformersModule;

    return async (modelId, device) =>
      transformers.pipeline('feature-extraction', modelId, {
        device,
        dtype: device === 'wasm' ? 'q8' : 'fp32',
      });
  }
}
