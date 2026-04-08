import path from 'path';
import fs from 'fs/promises';
import yaml from 'js-yaml';

const ALLOWED_REMOTE_HOSTS = ['gitlab.com', 'raw.githubusercontent.com'];

const SSRF_BLOCKED_PATTERNS = [
  /^127\./,
  /^10\./,
  /^172\.(1[6-9]|2\d|3[01])\./,
  /^192\.168\./,
  /^169\.254\./,
  /^::1$/,
  /^localhost$/i,
];

function isBlockedHost(hostname: string): boolean {
  return SSRF_BLOCKED_PATTERNS.some((p) => p.test(hostname));
}

function isAllowedRemoteUrl(urlStr: string): boolean {
  try {
    const u = new URL(urlStr);
    const host = u.hostname;
    if (isBlockedHost(host)) return false;
    return ALLOWED_REMOTE_HOSTS.some((allowed) => host === allowed || host.endsWith(`.${allowed}`));
  } catch {
    return false;
  }
}

async function fetchRemote(urlStr: string): Promise<string> {
  if (!isAllowedRemoteUrl(urlStr)) {
    throw Object.assign(new Error(`Remote URL not allowed: ${urlStr}`), { statusCode: 400 });
  }
  const res = await fetch(urlStr);
  if (!res.ok) throw new Error(`Failed to fetch ${urlStr}: HTTP ${res.status}`);
  return res.text();
}

async function fetchTemplate(name: string): Promise<string> {
  const encoded = encodeURIComponent(name);
  const url = `https://gitlab.com/api/v4/templates/gitlab_ci_ymls/${encoded}`;
  if (!isAllowedRemoteUrl(url)) throw new Error(`SSRF guard triggered for template URL`);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch template ${name}: HTTP ${res.status}`);
  const json = (await res.json()) as { content?: string };
  return json.content ?? '';
}

type IncludeEntry =
  | string
  | { local?: string; remote?: string; template?: string };

type RawDoc = Record<string, unknown>;

function deepMerge(base: RawDoc, override: RawDoc): RawDoc {
  const result: RawDoc = { ...base };
  for (const key of Object.keys(override)) {
    const bv = base[key];
    const ov = override[key];
    if (
      bv !== null &&
      ov !== null &&
      typeof bv === 'object' &&
      typeof ov === 'object' &&
      !Array.isArray(bv) &&
      !Array.isArray(ov)
    ) {
      result[key] = deepMerge(bv as RawDoc, ov as RawDoc);
    } else {
      result[key] = ov;
    }
  }
  return result;
}

/**
 * Resolves include: directives and returns a fully expanded YAML string.
 * @param content  Raw YAML content
 * @param cwd      Project directory (for local: includes)
 */
export async function resolveIncludes(content: string, cwd: string): Promise<string> {
  let doc: unknown;
  try {
    doc = yaml.load(content, { schema: yaml.DEFAULT_SCHEMA });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    throw Object.assign(new Error(`YAML parse error: ${msg}`), { statusCode: 400 });
  }

  if (doc === null || typeof doc !== 'object' || Array.isArray(doc)) {
    throw Object.assign(new Error('CI YAML must be a mapping'), { statusCode: 400 });
  }

  const raw = doc as RawDoc;
  const includes = raw['include'];

  if (!includes) {
    return content;
  }

  const includeList: IncludeEntry[] = Array.isArray(includes) ? includes : [includes as IncludeEntry];

  let merged: RawDoc = {};

  for (const entry of includeList) {
    let includedContent = '';

    if (typeof entry === 'string') {
      // bare string = local path
      const resolved = path.resolve(cwd, entry);
      if (!resolved.startsWith(cwd + path.sep) && resolved !== cwd) {
        throw Object.assign(new Error(`Path traversal detected: ${entry}`), { statusCode: 400 });
      }
      includedContent = await fs.readFile(resolved, 'utf-8');
    } else if (entry.local) {
      const resolved = path.resolve(cwd, entry.local);
      if (!resolved.startsWith(cwd + path.sep) && resolved !== cwd) {
        throw Object.assign(new Error(`Path traversal detected: ${entry.local}`), { statusCode: 400 });
      }
      includedContent = await fs.readFile(resolved, 'utf-8');
    } else if (entry.remote) {
      includedContent = await fetchRemote(entry.remote);
    } else if (entry.template) {
      includedContent = await fetchTemplate(entry.template);
    }

    if (includedContent) {
      const includedDoc = yaml.load(includedContent, { schema: yaml.DEFAULT_SCHEMA });
      if (includedDoc && typeof includedDoc === 'object' && !Array.isArray(includedDoc)) {
        merged = deepMerge(merged, includedDoc as RawDoc);
      }
    }
  }

  // Remove include key and merge included content first, then main doc overrides
  const { include: _include, ...mainWithoutInclude } = raw;
  const finalDoc = deepMerge(merged, mainWithoutInclude as RawDoc);

  return yaml.dump(finalDoc, { lineWidth: -1 });
}
