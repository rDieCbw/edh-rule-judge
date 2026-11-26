export type BootstrapPhase = 'idle' | 'running' | 'ready' | 'error';

export type BootstrapStepId =
  | 'webgpu'
  | 'embeddings'
  | 'rules_index'
  | 'chat_model'
  | 'mcp';

export type BootstrapStepStatus = 'pending' | 'active' | 'done' | 'error';

export type BootstrapStep = {
  id: BootstrapStepId;
  label: string;
  status: BootstrapStepStatus;
};

export const BOOTSTRAP_STEP_DEFS: readonly {
  id: BootstrapStepId;
  label: string;
}[] = [
  { id: 'webgpu', label: 'Checking WebGPU' },
  { id: 'embeddings', label: 'Loading embedding model' },
  { id: 'rules_index', label: 'Indexing Comprehensive Rules' },
  { id: 'chat_model', label: 'Downloading chat model' },
  { id: 'mcp', label: 'Connecting data tools' },
] as const;
