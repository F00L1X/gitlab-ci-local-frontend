import fs from 'fs/promises';
import { stat } from 'fs/promises';
import path from 'path';
import { config } from '../config.js';
import { safePath } from '../utils/sanitize.js';

const YAML_RE = /\.(ya?ml)$/i;

export interface YamlFileEntry {
  name: string;
  path: string;
  project: string;
}

/**
 * Lists all .yml/.yaml files across all project directories under PROJECTS_DIR.
 * Each project is a subdirectory of PROJECTS_DIR (e.g. /projects/rxp-logger/).
 */
export async function listYamlFiles(cwd?: string): Promise<YamlFileEntry[]> {
  const projectsRoot = cwd ? safePath(cwd) : config.projectsDir;
  const results: YamlFileEntry[] = [];

  // Check if projectsRoot has subdirectories (multi-project mode)
  let entries;
  try {
    entries = await fs.readdir(projectsRoot, { withFileTypes: true });
  } catch {
    return results;
  }

  // Check if any subdirectories look like projects (have files, not just empty)
  const subdirs = entries.filter((e) => e.isDirectory() && !e.name.startsWith('.') && !e.name.startsWith('_empty') && e.name !== 'node_modules');

  if (subdirs.length > 0) {
    // Multi-project mode: scan each subdirectory as a project
    for (const subdir of subdirs) {
      const projectPath = path.join(projectsRoot, subdir.name);
      const projectFiles: string[] = [];
      await walk(projectPath, projectPath, projectFiles);

      for (const relPath of projectFiles) {
        results.push({
          name: relPath,
          path: `${subdir.name}/${relPath}`,
          project: subdir.name,
        });
      }
    }
  }

  // Also check root level for YAML files (backward compat)
  const rootFiles: string[] = [];
  for (const entry of entries) {
    if (entry.isFile() && YAML_RE.test(entry.name)) {
      rootFiles.push(entry.name);
    }
  }
  for (const f of rootFiles) {
    results.push({
      name: f,
      path: f,
      project: path.basename(projectsRoot),
    });
  }

  return results;
}

async function walk(base: string, dir: string, results: string[]): Promise<void> {
  let names: string[];
  try {
    names = await fs.readdir(dir);
  } catch {
    return;
  }
  for (const name of names) {
    // Skip hidden directories and node_modules, but allow hidden YAML files (e.g. .gitlab-ci.yml)
    if (name === 'node_modules') continue;
    if (name.startsWith('.') && !YAML_RE.test(name)) continue;
    const full = path.join(dir, name);
    let st;
    try {
      st = await stat(full);
    } catch {
      continue;
    }
    if (st.isDirectory()) {
      await walk(base, full, results);
    } else if (st.isFile() && YAML_RE.test(name)) {
      results.push(path.relative(base, full).replace(/\\/g, '/'));
    }
  }
}

/**
 * Reads a file, validating the path stays within PROJECTS_DIR.
 */
export async function readProjectFile(userPath: string): Promise<string> {
  // Support both direct paths and project-relative paths
  const fullPath = path.isAbsolute(userPath)
    ? userPath
    : path.join(config.projectsDir, userPath);

  // Security: ensure path is within projectsDir
  const resolved = path.resolve(fullPath);
  const projectsResolved = path.resolve(config.projectsDir);
  if (!resolved.startsWith(projectsResolved)) {
    throw new Error('Path traversal detected');
  }

  return fs.readFile(resolved, 'utf8');
}
