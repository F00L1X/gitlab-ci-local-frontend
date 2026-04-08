export interface QuickFix {
  type: string;
  label: string;
  data?: Record<string, string>;
}

export interface ValidationIssue {
  line: number;
  message: string;
  rule: string;
  severity: 'error' | 'warning' | 'info';
  quickFix?: QuickFix;
}

export interface Template {
  key: string;
  name: string;
  content: string;
  category: string;
}

export interface TemplateCategory {
  name: string;
  templates: Template[];
}

export interface PipelineNode {
  name: string;
  stage: string;
  image?: string;
  when?: string;
  needs?: string[];
}

export interface PipelineEdge {
  from: string;
  to: string;
  type: 'stage' | 'needs';
}

export interface GraphNode {
  name: string;
  stage: string;
  image: string | null;
  when: string;
  needs: string[];
  allowFailure: boolean;
  x: number;
  y: number;
}

export interface GraphEdge {
  from: string;
  to: string;
  type: 'stage' | 'needs';
}

export interface PipelineGraph {
  nodes: GraphNode[];
  edges: GraphEdge[];
  stages: string[];
  errors: string[];
}

export interface DryRunJob {
  name: string;
  stage: string;
  image: string | null;
  when: string;
  needs: string[];
  variables: Record<string, string>;
}

export interface DryRunResponse {
  jobs: DryRunJob[];
  variables: Record<string, string>;
}

export interface ExpandResponse {
  expanded: string;
}

export interface Project {
  name: string;
  path: string;
  hasCI: boolean;
}

export interface ValidationResponse {
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
  info: ValidationIssue[];
}

export interface TemplatesResponse {
  categories: TemplateCategory[];
}

export type TemplateResponse = Template;

export interface ProjectsResponse {
  projects: Project[];
}
