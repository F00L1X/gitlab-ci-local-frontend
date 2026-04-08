import fs from 'fs/promises';
import yaml from 'js-yaml';
import { Ajv } from 'ajv';
// ajv-formats is CJS; cast needed under NodeNext
import addFormatsRaw from 'ajv-formats';
const addFormats = addFormatsRaw as unknown as (ajv: Ajv) => void;

const SCHEMA_URL =
  'https://gitlab.com/gitlab-org/gitlab/-/raw/master/app/assets/javascripts/editor/schema/ci.json';
const SCHEMA_CACHE_PATH = '/tmp/gcl-ci-schema.json';
const SCHEMA_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

export interface QuickFix {
  type: string;
  label: string;
  data?: Record<string, string>;
}

export interface Issue {
  line: number;
  message: string;
  rule: string;
  severity: 'error' | 'warning' | 'info';
  quickFix?: QuickFix;
}

export interface ValidationResult {
  errors: Issue[];
  warnings: Issue[];
  info: Issue[];
}

let cachedSchema: Record<string, unknown> | null = null;

async function fetchSchema(): Promise<Record<string, unknown>> {
  if (cachedSchema) return cachedSchema;

  // Try disk cache first
  try {
    const stat = await fs.stat(SCHEMA_CACHE_PATH);
    if (Date.now() - stat.mtimeMs < SCHEMA_TTL_MS) {
      const raw = await fs.readFile(SCHEMA_CACHE_PATH, 'utf8');
      cachedSchema = JSON.parse(raw) as Record<string, unknown>;
      return cachedSchema;
    }
  } catch {
    // Cache miss or stat failed — fall through to fetch
  }

  // Fetch from remote
  const res = await fetch(SCHEMA_URL);
  if (!res.ok) throw new Error(`Schema fetch failed: ${res.status}`);
  const schema = (await res.json()) as Record<string, unknown>;

  // Persist to disk (best-effort)
  try {
    await fs.writeFile(SCHEMA_CACHE_PATH, JSON.stringify(schema), 'utf8');
  } catch {
    // Ignore write errors
  }

  cachedSchema = schema;
  return schema;
}

/** CI_* predefined variables prefix */
const CI_VAR_RE = /^\$CI_/;
/** Any $VAR reference */
const VAR_REF_RE = /\$([A-Za-z_][A-Za-z0-9_]*)/g;

type CIJob = {
  stage?: string;
  script?: unknown;
  before_script?: unknown;
  after_script?: unknown;
  extends?: string | string[];
  trigger?: unknown;
  needs?: Array<string | { job: string }>;
  dependencies?: string[];
  rules?: unknown;
  only?: unknown;
  except?: unknown;
  variables?: Record<string, string>;
  when?: string;
  cache?: unknown;
};

type CIDocument = {
  stages?: string[];
  variables?: Record<string, string>;
  [key: string]: unknown;
};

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

const VALID_WHEN_VALUES = new Set(['on_success', 'on_failure', 'always', 'manual', 'delayed', 'never']);

function looksLikeJob(value: unknown): value is CIJob {
  if (value === null || typeof value !== 'object') return false;
  return true;
}

function getJobNames(doc: CIDocument): string[] {
  return Object.keys(doc).filter((k) => !RESERVED_KEYS.has(k));
}

/** Returns 1-based line number for the first occurrence of `jobName:` in yamlLines, or 0 if not found. */
function findJobLine(yamlLines: string[], jobName: string): number {
  const pattern = new RegExp(`^${jobName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*:`);
  for (let i = 0; i < yamlLines.length; i++) {
    if (pattern.test(yamlLines[i])) return i + 1;
  }
  return 0;
}

function collectSemanticIssues(doc: CIDocument, yamlLines: string[]): Issue[] {
  const issues: Issue[] = [];
  const stages: string[] = Array.isArray(doc.stages) ? (doc.stages as string[]) : [];
  const jobNames = getJobNames(doc);
  const globalVars = doc.variables ? Object.keys(doc.variables) : [];

  const seen = new Set<string>();
  for (const name of jobNames) {
    if (seen.has(name)) {
      issues.push({
        line: findJobLine(yamlLines, name),
        message: `Duplicate job name: "${name}"`,
        rule: 'duplicate-job',
        severity: 'error',
      });
    }
    seen.add(name);
  }

  // Build adjacency for cycle detection
  const adj: Record<string, string[]> = {};

  for (const name of jobNames) {
    const job = doc[name];
    if (!looksLikeJob(job)) continue;

    const jobLine = findJobLine(yamlLines, name);
    const jobVars = job.variables ? Object.keys(job.variables) : [];
    const allVars = new Set([...globalVars, ...jobVars]);

    // Stage reference check
    if (job.stage && stages.length > 0 && !stages.includes(job.stage)) {
      issues.push({
        line: jobLine,
        message: `Job "${name}" references undefined stage "${job.stage}"`,
        rule: 'undefined-stage',
        severity: 'error',
        quickFix: { type: 'add-stage', label: `Add stage "${job.stage}"`, data: { stage: job.stage } },
      });
    }

    // Missing script (unless extends or trigger)
    if (!job.script && !job.extends && !job.trigger) {
      issues.push({
        line: jobLine,
        message: `Job "${name}" is missing required "script:" key`,
        rule: 'missing-script',
        severity: 'error',
        quickFix: { type: 'add-script', label: 'Add placeholder script', data: { jobName: name } },
      });
    }

    // only/except mixed with rules
    if (job.rules !== undefined && (job.only !== undefined || job.except !== undefined)) {
      issues.push({
        line: jobLine,
        message: `Job "${name}" mixes "rules:" with "only:"/"except:" (deprecated combination)`,
        rule: 'rules-only-except-conflict',
        severity: 'warning',
        quickFix: { type: 'remove-only-except', label: 'Remove only:/except:', data: { jobName: name } },
      });
    }

    // needs references
    const needsArr: string[] = [];
    if (Array.isArray(job.needs)) {
      for (const n of job.needs) {
        const depName = typeof n === 'string' ? n : (n as { job: string }).job;
        if (depName && !jobNames.includes(depName)) {
          issues.push({
            line: jobLine,
            message: `Job "${name}" has needs referencing undefined job "${depName}"`,
            rule: 'undefined-needs',
            severity: 'error',
          });
        }
        if (depName) needsArr.push(depName);
      }
    }
    adj[name] = needsArr;

    // dependencies references
    if (Array.isArray(job.dependencies)) {
      for (const dep of job.dependencies) {
        if (typeof dep === 'string' && !jobNames.includes(dep)) {
          issues.push({
            line: jobLine,
            message: `Job "${name}" has dependencies referencing undefined job "${dep}"`,
            rule: 'undefined-dependency',
            severity: 'error',
          });
        }
      }
    }

    // Undefined variable references in script/before_script/after_script (warn, skip $CI_*)
    const scriptLines: string[] = [];
    for (const scriptKey of [job.script, job.before_script, job.after_script]) {
      if (typeof scriptKey === 'string') scriptLines.push(scriptKey);
      if (Array.isArray(scriptKey)) scriptLines.push(...scriptKey.filter((s): s is string => typeof s === 'string'));
    }

    const reportedVars = new Set<string>();
    for (const scriptLine of scriptLines) {
      let m: RegExpExecArray | null;
      VAR_REF_RE.lastIndex = 0;
      while ((m = VAR_REF_RE.exec(scriptLine)) !== null) {
        const varRef = m[0];
        const varName = m[1];
        if (CI_VAR_RE.test(varRef)) continue;
        if (!allVars.has(varName) && !reportedVars.has(varName)) {
          reportedVars.add(varName);
          issues.push({
            line: jobLine,
            message: `Job "${name}" references possibly undefined variable "$${varName}"`,
            rule: 'undefined-variable',
            severity: 'warning',
          });
        }
      }
    }

    // Empty script
    if (job.script !== undefined) {
      const isEmpty =
        (Array.isArray(job.script) && job.script.length === 0) ||
        (Array.isArray(job.script) && job.script.every((s) => typeof s === 'string' && s.trim() === ''));
      if (isEmpty) {
        issues.push({
          line: jobLine,
          message: `Job "${name}" has an empty "script:" array`,
          rule: 'empty-script',
          severity: 'warning',
        });
      }
    }

    // Invalid when values
    if (job.when !== undefined && !VALID_WHEN_VALUES.has(job.when)) {
      issues.push({
        line: jobLine,
        message: `Job "${name}" has invalid "when:" value "${job.when}". Must be one of: ${[...VALID_WHEN_VALUES].join(', ')}`,
        rule: 'invalid-when',
        severity: 'error',
      });
    }

    // Unreachable jobs: when: never with no rules
    if (job.when === 'never' && job.rules === undefined) {
      issues.push({
        line: jobLine,
        message: `Job "${name}" has "when: never" with no "rules:" override — it will never run`,
        rule: 'unreachable-job',
        severity: 'info',
      });
    }

    // Cache without cache key
    if (job.cache !== undefined) {
      const cacheObj = job.cache as Record<string, unknown>;
      const hasKey =
        Array.isArray(job.cache)
          ? (job.cache as Array<Record<string, unknown>>).every((c) => c && typeof c === 'object' && 'key' in c)
          : (typeof cacheObj === 'object' && cacheObj !== null && 'key' in cacheObj);
      if (!hasKey) {
        issues.push({
          line: jobLine,
          message: `Job "${name}" uses "cache:" without a "cache: key:" — cache may not be reused correctly`,
          rule: 'cache-no-key',
          severity: 'warning',
        });
      }
    }
  }

  // Cycle detection using DFS
  const WHITE = 0, GRAY = 1, BLACK = 2;
  const color: Record<string, number> = {};
  for (const n of jobNames) color[n] = WHITE;

  function dfs(node: string, path: string[]): boolean {
    color[node] = GRAY;
    for (const neighbor of (adj[node] ?? [])) {
      if (color[neighbor] === GRAY) {
        issues.push({
          line: findJobLine(yamlLines, node),
          message: `Circular dependency detected: ${[...path, node, neighbor].join(' -> ')}`,
          rule: 'circular-dependency',
          severity: 'error',
        });
        return true;
      }
      if (color[neighbor] === WHITE) {
        if (dfs(neighbor, [...path, node])) return true;
      }
    }
    color[node] = BLACK;
    return false;
  }

  for (const n of jobNames) {
    if (color[n] === WHITE) dfs(n, []);
  }

  return issues;
}

export async function validateCIYaml(content: string): Promise<ValidationResult> {
  const result: ValidationResult = { errors: [], warnings: [], info: [] };

  // Parse YAML safely
  let doc: unknown;
  try {
    doc = yaml.load(content, { schema: yaml.DEFAULT_SCHEMA });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    result.errors.push({ line: 0, message: `YAML parse error: ${msg}`, rule: 'yaml-parse', severity: 'error' });
    return result;
  }

  if (doc === null || typeof doc !== 'object' || Array.isArray(doc)) {
    result.errors.push({ line: 0, message: 'CI YAML must be a mapping', rule: 'yaml-structure', severity: 'error' });
    return result;
  }

  // JSON Schema validation
  try {
    const schema = await fetchSchema();
    const ajv = new Ajv({ strict: false, allErrors: true });
    addFormats(ajv);
    const validate = ajv.compile(schema);
    const valid = validate(doc);
    if (!valid && validate.errors) {
      for (const err of validate.errors) {
        result.errors.push({
          line: 0,
          message: `Schema: ${err.instancePath || '/'} ${err.message ?? 'invalid'}`,
          rule: 'schema',
          severity: 'error',
        });
      }
    }
  } catch {
    result.info.push({
      line: 0,
      message: 'Schema validation skipped (could not fetch schema)',
      rule: 'schema-unavailable',
      severity: 'info',
    });
  }

  // Semantic checks
  const yamlLines = content.split('\n');
  const semanticIssues = collectSemanticIssues(doc as CIDocument, yamlLines);
  for (const issue of semanticIssues) {
    if (issue.severity === 'error') result.errors.push(issue);
    else if (issue.severity === 'warning') result.warnings.push(issue);
    else result.info.push(issue);
  }

  return result;
}
