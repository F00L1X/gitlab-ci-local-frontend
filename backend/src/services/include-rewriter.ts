import yaml from 'js-yaml';
import path from 'path';
import fs from 'fs/promises';
import { config } from '../config.js';

interface ProjectInclude {
  project: string;
  ref?: string;
  file: string;
}

type IncludeEntry = string | ProjectInclude | Record<string, unknown>;

/**
 * Pre-populates gitlab-ci-local's include cache so it doesn't need to
 * fetch project includes via SSH/HTTPS.
 *
 * Instead of rewriting the YAML, this copies local template files into
 * the `.gitlab-ci-local/includes/{host}/{project}/{ref}/` directory
 * structure that the CLI expects.
 *
 * This way the original .gitlab-ci.yml is used unchanged — the CLI
 * just finds the includes already cached.
 */
export async function prepopulateIncludeCache(
  yamlContent: string,
  projectCwd: string,
  options: {
    enabled: boolean;
    projectMappings?: Record<string, string>;
  },
): Promise<void> {
  if (!options.enabled) return;

  let doc: Record<string, unknown>;
  try {
    doc = yaml.load(yamlContent) as Record<string, unknown>;
  } catch {
    return;
  }

  if (!doc || typeof doc !== 'object') return;

  const includes = doc['include'];
  if (!includes) return;

  const includeArray: IncludeEntry[] = Array.isArray(includes) ? includes : [includes];
  const mappings = options.projectMappings ?? (await autoDetectMappings());

  for (const entry of includeArray) {
    if (typeof entry === 'object' && entry !== null && 'project' in entry) {
      const projInclude = entry as ProjectInclude;
      const ref = projInclude.ref ?? 'main';

      // Find local source for this template
      const localBase = findMapping(projInclude.project, mappings);
      if (!localBase) continue;

      const sourceFile = path.join(localBase, projInclude.file);
      try {
        await fs.access(sourceFile);
      } catch {
        continue; // source doesn't exist locally
      }

      // Determine the gitlab host from the project path
      // gitlab-ci-local uses different cache paths depending on the git remote
      // Common patterns: gitlab.com, gitlab.{company}.com, etc.
      // We'll populate for multiple possible hosts
      const hosts = ['gitlab.com', 'gitlab.rxp-media.com'];

      for (const host of hosts) {
        const cachePath = path.join(
          projectCwd,
          '.gitlab-ci-local',
          'includes',
          host,
          projInclude.project,
          ref,
          projInclude.file,
        );

        try {
          await fs.mkdir(path.dirname(cachePath), { recursive: true });
          await fs.copyFile(sourceFile, cachePath);
        } catch {
          // best effort
        }
      }
    }
  }
}

/**
 * Auto-detect project->local mappings by scanning /projects and /templates.
 */
async function autoDetectMappings(): Promise<Record<string, string>> {
  const mappings: Record<string, string> = {};
  const templatesDir = process.env['TEMPLATES_DIR'] ?? '/templates';
  const dirsToScan = [config.projectsDir, templatesDir];

  for (const baseDir of dirsToScan) {
    try {
      const entries = await fs.readdir(baseDir, { withFileTypes: true });
      for (const entry of entries) {
        if (entry.isDirectory() && !entry.name.startsWith('_')) {
          mappings[entry.name] = path.join(baseDir, entry.name);
        }
      }
    } catch {
      // directory doesn't exist
    }
  }

  // Map the templates dir itself for common template repo names
  try {
    await fs.access(templatesDir);
    const templateAliases = [
      'pipeline_templates', 'pipeline-templates', 'ci-templates',
      'gitlab-ci-templates', 'templates', 'shared-templates',
    ];
    for (const alias of templateAliases) {
      if (!mappings[alias]) {
        mappings[alias] = templatesDir;
      }
    }
  } catch {
    // templates dir doesn't exist
  }

  return mappings;
}

/**
 * Find a local path for a GitLab project path.
 */
function findMapping(projectPath: string, mappings: Record<string, string>): string | null {
  if (mappings[projectPath]) return mappings[projectPath];
  const lastSegment = projectPath.split('/').pop();
  if (lastSegment && mappings[lastSegment]) return mappings[lastSegment];
  return null;
}
