import yaml from 'js-yaml';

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

const RESERVED_KEYS = new Set([
  'stages',
  'variables',
  'cache',
  'default',
  'include',
  'workflow',
  'image',
  'services',
  'before_script',
  'after_script',
]);

type RawJob = {
  stage?: string;
  image?: string | { name: string };
  when?: string;
  needs?: Array<string | { job: string }>;
  allow_failure?: boolean;
};

type RawDoc = {
  stages?: string[];
  [key: string]: unknown;
};

export function buildPipelineGraph(content: string): PipelineGraph {
  const errors: string[] = [];

  let doc: unknown;
  try {
    doc = yaml.load(content, { schema: yaml.DEFAULT_SCHEMA });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    return { nodes: [], edges: [], stages: [], errors: [`YAML parse error: ${msg}`] };
  }

  if (doc === null || typeof doc !== 'object' || Array.isArray(doc)) {
    return { nodes: [], edges: [], stages: [], errors: ['CI YAML must be a mapping'] };
  }

  const raw = doc as RawDoc;
  const stages: string[] = Array.isArray(raw.stages) ? (raw.stages as string[]) : ['test'];

  const jobNames = Object.keys(raw).filter((k) => !RESERVED_KEYS.has(k));

  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];

  // Map stage -> list of job names for stage-ordering edges
  const stageJobs: Record<string, string[]> = {};

  for (const name of jobNames) {
    const job = raw[name] as RawJob;
    if (job === null || typeof job !== 'object') continue;

    const stage = job.stage ?? 'test';
    const image =
      typeof job.image === 'string'
        ? job.image
        : job.image && typeof job.image === 'object' && 'name' in job.image
          ? job.image.name
          : null;

    const needsNames: string[] = [];
    if (Array.isArray(job.needs)) {
      for (const n of job.needs) {
        const depName = typeof n === 'string' ? n : (n as { job: string }).job;
        if (depName) needsNames.push(depName);
      }
    }

    if (!stageJobs[stage]) stageJobs[stage] = [];
    stageJobs[stage].push(name);

    nodes.push({
      name,
      stage,
      image,
      when: job.when ?? 'on_success',
      needs: needsNames,
      allowFailure: job.allow_failure === true,
      x: stages.indexOf(stage),
      y: stageJobs[stage].length - 1,
    });

    // Add explicit needs edges
    for (const dep of needsNames) {
      edges.push({ from: dep, to: name, type: 'needs' });
    }
  }

  // Add stage-ordering edges (jobs in stage N depend on jobs in stage N-1)
  for (let i = 1; i < stages.length; i++) {
    const prevStage = stages[i - 1];
    const currStage = stages[i];
    const prevJobs = stageJobs[prevStage] ?? [];
    const currJobs = stageJobs[currStage] ?? [];
    for (const from of prevJobs) {
      for (const to of currJobs) {
        edges.push({ from, to, type: 'stage' });
      }
    }
  }

  // Cycle detection
  const adj: Record<string, string[]> = {};
  for (const node of nodes) adj[node.name] = node.needs;

  const WHITE = 0, GRAY = 1, BLACK = 2;
  const color: Record<string, number> = {};
  for (const n of nodes) color[n.name] = WHITE;

  function dfs(node: string, path: string[]): void {
    color[node] = GRAY;
    for (const neighbor of (adj[node] ?? [])) {
      if (color[neighbor] === GRAY) {
        errors.push(`Circular dependency: ${[...path, node, neighbor].join(' -> ')}`);
        return;
      }
      if (color[neighbor] === WHITE) {
        dfs(neighbor, [...path, node]);
      }
    }
    color[node] = BLACK;
  }

  for (const n of nodes) {
    if (color[n.name] === WHITE) dfs(n.name, []);
  }

  return { nodes, edges, stages, errors };
}
