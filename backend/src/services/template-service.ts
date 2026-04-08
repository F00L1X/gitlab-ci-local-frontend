import fs from 'fs/promises';
import path from 'path';

const TEMPLATES_API = 'https://gitlab.com/api/v4/templates/gitlab_ci_ymls';
const CACHE_PATH = '/tmp/gcl-templates.json';
const TTL_MS = 60 * 60 * 1000; // 1 hour
const LOCAL_TEMPLATES_DIR = process.env['TEMPLATES_DIR'] ?? '/templates';

export interface CITemplate {
  key: string;
  name: string;
  content: string;
  category: string;
  source: 'gitlab' | 'local';
}

export interface TemplateCategory {
  name: string;
  templates: CITemplate[];
}

export interface TemplateCatalog {
  categories: TemplateCategory[];
}

interface GitLabTemplateListItem {
  key: string;
  name: string;
  content?: string;
}

interface DiskCache {
  fetchedAt: number;
  templates: CITemplate[];
}

let memCache: { fetchedAt: number; templates: CITemplate[] } | null = null;

function buildCategories(templates: CITemplate[]): TemplateCategory[] {
  const categoryMap: Record<string, CITemplate[]> = {};

  for (const t of templates) {
    if (!categoryMap[t.category]) categoryMap[t.category] = [];
    categoryMap[t.category].push(t);
  }

  return Object.entries(categoryMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([name, tmpls]) => ({ name, templates: tmpls }));
}

function deriveCategory(name: string): string {
  const slashIdx = name.indexOf('/');
  if (slashIdx > 0) return name.slice(0, slashIdx).trim();
  const match = name.match(/^([A-Za-z]+)/);
  return match ? match[1] : 'General';
}

async function loadFromDisk(): Promise<CITemplate[] | null> {
  try {
    const raw = await fs.readFile(CACHE_PATH, 'utf8');
    const data = JSON.parse(raw) as DiskCache;
    if (Date.now() - data.fetchedAt < TTL_MS) {
      return data.templates;
    }
  } catch {
    // Cache miss
  }
  return null;
}

async function saveToDisk(templates: CITemplate[]): Promise<void> {
  try {
    const disk: DiskCache = { fetchedAt: Date.now(), templates };
    await fs.writeFile(CACHE_PATH, JSON.stringify(disk), 'utf8');
  } catch {
    // Ignore
  }
}

async function fetchFromGitLab(): Promise<CITemplate[]> {
  const res = await fetch(TEMPLATES_API);
  if (!res.ok) throw new Error(`GitLab templates API error: ${res.status}`);

  const list = (await res.json()) as GitLabTemplateListItem[];

  return list.map((item) => ({
    key: item.key,
    name: item.name,
    content: item.content ?? '',
    category: deriveCategory(item.name),
    source: 'gitlab' as const,
  }));
}

async function scanLocalTemplates(): Promise<CITemplate[]> {
  const templates: CITemplate[] = [];

  try {
    await fs.access(LOCAL_TEMPLATES_DIR);
  } catch {
    return templates; // directory doesn't exist, skip
  }

  async function walk(dir: string, categoryPrefix: string): Promise<void> {
    let entries;
    try {
      entries = await fs.readdir(dir, { withFileTypes: true });
    } catch {
      return;
    }

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        await walk(fullPath, entry.name);
      } else if (entry.isFile() && /\.(ya?ml)$/i.test(entry.name)) {
        try {
          const content = await fs.readFile(fullPath, 'utf8');
          const nameWithoutExt = entry.name.replace(/\.(ya?ml)$/i, '');
          templates.push({
            key: `local:${categoryPrefix}/${nameWithoutExt}`,
            name: nameWithoutExt,
            content,
            category: `Local: ${categoryPrefix || 'General'}`,
            source: 'local',
          });
        } catch {
          // skip unreadable files
        }
      }
    }
  }

  await walk(LOCAL_TEMPLATES_DIR, '');
  return templates;
}

async function getAllTemplates(forceRefresh: boolean): Promise<CITemplate[]> {
  let gitlabTemplates: CITemplate[] = [];

  // Try cache first for GitLab templates
  if (!forceRefresh && memCache && Date.now() - memCache.fetchedAt < TTL_MS) {
    gitlabTemplates = memCache.templates.filter((t) => t.source === 'gitlab');
  } else if (!forceRefresh) {
    const diskTemplates = await loadFromDisk();
    if (diskTemplates) {
      gitlabTemplates = diskTemplates.filter((t) => t.source === 'gitlab');
    }
  }

  // Fetch from GitLab if not cached
  if (gitlabTemplates.length === 0) {
    try {
      gitlabTemplates = await fetchFromGitLab();
    } catch {
      // Fall back to any cached data
      const diskTemplates = await loadFromDisk().catch(() => null);
      if (diskTemplates) {
        gitlabTemplates = diskTemplates.filter((t) => t.source === 'gitlab');
      }
    }
  }

  // Always scan local templates fresh (they're on disk, fast)
  const localTemplates = await scanLocalTemplates();

  const all = [...gitlabTemplates, ...localTemplates];

  // Update caches
  memCache = { fetchedAt: Date.now(), templates: all };
  await saveToDisk(all);

  return all;
}

export async function getTemplateCatalog(forceRefresh = false): Promise<TemplateCatalog> {
  const templates = await getAllTemplates(forceRefresh);
  return { categories: buildCategories(templates) };
}

export async function getTemplate(key: string): Promise<CITemplate | null> {
  const templates = await getAllTemplates(false);
  const cached = templates.find((t) => t.key === key);

  // Local templates always have content
  if (cached && cached.content) return cached;

  // Fetch individual GitLab template content
  if (cached && cached.source === 'gitlab') {
    try {
      const res = await fetch(`${TEMPLATES_API}/${encodeURIComponent(key)}`);
      if (!res.ok) return cached;
      const data = (await res.json()) as { key: string; name: string; content: string };
      cached.content = data.content;
      return cached;
    } catch {
      return cached;
    }
  }

  return cached ?? null;
}
