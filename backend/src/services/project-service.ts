import fs from 'fs/promises';
import path from 'path';
import { config } from '../config.js';

export interface Project {
  name: string;
  path: string;
  hasCI: boolean;
}

export interface ProjectList {
  projects: Project[];
}

function safeProjectPath(base: string, subdir: string): string | null {
  const resolved = path.resolve(base, subdir);
  if (!resolved.startsWith(path.resolve(base) + path.sep) && resolved !== path.resolve(base)) {
    return null; // Path traversal attempt
  }
  return resolved;
}

async function scanForProjects(baseDir: string): Promise<Project[]> {
  const projects: Project[] = [];

  let entries: string[];
  try {
    entries = await fs.readdir(baseDir);
  } catch {
    return projects;
  }

  for (const entry of entries) {
    // Skip placeholder empty dirs
    if (entry.startsWith('_empty') || entry.startsWith('_unused')) continue;
    const resolved = safeProjectPath(baseDir, entry);
    if (!resolved) continue;

    let stat;
    try {
      stat = await fs.stat(resolved);
    } catch {
      continue;
    }

    if (!stat.isDirectory()) continue;

    const ciPath = path.join(resolved, '.gitlab-ci.yml');
    let hasCI = false;
    try {
      await fs.access(ciPath);
      hasCI = true;
    } catch {
      hasCI = false;
    }

    projects.push({ name: entry, path: resolved, hasCI });
  }

  return projects;
}

export async function listProjects(): Promise<ProjectList> {
  const projectsDir = process.env['PROJECTS_DIR'];
  const projectDir = config.projectDir;

  if (projectsDir) {
    const projects = await scanForProjects(projectsDir);
    return { projects };
  }

  // Single-project mode
  const ciPath = path.join(projectDir, '.gitlab-ci.yml');
  let hasCI = false;
  try {
    await fs.access(ciPath);
    hasCI = true;
  } catch {
    hasCI = false;
  }

  const name = path.basename(projectDir);
  return {
    projects: [{ name, path: projectDir, hasCI }],
  };
}
