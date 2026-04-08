import { API_BASE_URL } from './constants';

class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...init?.headers },
    ...init,
  });
  if (!res.ok) {
    throw new ApiError(res.status, `HTTP ${res.status}: ${res.statusText}`);
  }
  return res.json() as Promise<T>;
}

export const apiClient = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'POST', body: JSON.stringify(body) }),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
};

export { ApiError };

export interface YamlFileEntry {
  name: string;
  path: string;
  project: string;
}

export interface FilesResponse {
  files: YamlFileEntry[];
}

export interface EnvVariable {
  key: string;
  value: string;
}

export interface EnvFileEntry {
  name: string;
  path: string;
  variables: EnvVariable[];
}

export interface EnvFilesResponse {
  files: EnvFileEntry[];
}

export interface CIVariablesResponse {
  global: EnvVariable[];
  jobs: Record<string, EnvVariable[]>;
}

export interface RegistrySuggestResponse {
  hasDockerJobs: boolean;
  suggestedVars: EnvVariable[];
}

export interface RunResponse {
  runId: string;
}

export interface StopResponse {
  ok: boolean;
}

export interface FileContentResponse {
  content: string;
}

export const filesApi = {
  list: () => apiClient.get<FilesResponse>('/api/files'),
  read: (filePath: string) =>
    apiClient.get<FileContentResponse>(`/api/files/read?path=${encodeURIComponent(filePath)}`),
};

export const envFilesApi = {
  list: () => apiClient.get<EnvFilesResponse>('/api/env-files'),
};

export const variablesApi = {
  fromYml: (file: string) =>
    apiClient.get<CIVariablesResponse>(`/api/variables/from-yml?file=${encodeURIComponent(file)}`),
};

export const registryApi = {
  suggest: (file?: string) =>
    apiClient.get<RegistrySuggestResponse>(
      `/api/registry/suggest${file ? `?file=${encodeURIComponent(file)}` : ''}`,
    ),
};

export const pipelineApi = {
  run: (payload: unknown) => apiClient.post<RunResponse>('/api/pipeline/run', payload),
  stop: (runId: string) => apiClient.delete<StopResponse>(`/api/pipeline/stop/${runId}`),
  graph: (content: string) => apiClient.post<PipelineGraph>('/api/pipeline/graph', { content }),
  expand: (content: string, cwd?: string) => apiClient.post<ExpandResponse>('/api/pipeline/expand', { content, cwd }),
  dryRun: (content: string) => apiClient.post<DryRunResponse>('/api/pipeline/dry-run', { content }),
};

import type { ValidationResponse, TemplatesResponse, TemplateResponse, ProjectsResponse, PipelineGraph, DryRunResponse, ExpandResponse } from '../types/builder';

export const validationApi = {
  validate: (content: string) => apiClient.post<ValidationResponse>('/api/validate', { content }),
};

export const templateApi = {
  list: () => apiClient.get<TemplatesResponse>('/api/templates'),
  get: (key: string) => apiClient.get<TemplateResponse>(`/api/templates/by-key?key=${encodeURIComponent(key)}`),
  refresh: () => apiClient.post<{ updated: number }>('/api/templates/refresh'),
};

export const projectApi = {
  list: () => apiClient.get<ProjectsResponse>('/api/projects'),
};
