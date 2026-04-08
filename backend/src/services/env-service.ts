import fs from 'fs/promises';
import { stat } from 'fs/promises';
import path from 'path';
import yaml from 'js-yaml';
import { config } from '../config.js';

export interface EnvVariable {
  key: string;
  value: string;
}

export interface EnvFileEntry {
  name: string;
  path: string;
  variables: EnvVariable[];
}

/** Matches .env, .env.local, .env.production, .*.env, etc. */
const ENV_FILE_RE = /^\.env(\..+)?$|^\.[\w-]+\.env$/;

/** Parses KEY=VALUE dotenv-style content, skipping comments and blank lines. */
function parseDotenv(content: string): EnvVariable[] {
  const vars: EnvVariable[] = [];
  for (const raw of content.split('\n')) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq < 1) continue;
    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    // Strip surrounding quotes
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (/^\w+$/.test(key)) {
      vars.push({ key, value });
    }
  }
  return vars;
}

/** Parses .gitlab-ci-local-variables.yml format: { KEY: value } or { KEY: { value: "...", ... } } */
function parseGclVariablesYml(content: string): EnvVariable[] {
  let doc: unknown;
  try {
    doc = yaml.load(content);
  } catch {
    return [];
  }
  if (!doc || typeof doc !== 'object' || Array.isArray(doc)) return [];
  const vars: EnvVariable[] = [];
  for (const [key, val] of Object.entries(doc as Record<string, unknown>)) {
    if (typeof val === 'string') {
      vars.push({ key, value: val });
    } else if (val && typeof val === 'object' && 'value' in val) {
      const v = (val as Record<string, unknown>).value;
      if (typeof v === 'string') vars.push({ key, value: v });
    }
  }
  return vars;
}

export async function listEnvFiles(): Promise<EnvFileEntry[]> {
  const root = config.projectsDir;
  const results: EnvFileEntry[] = [];

  async function scan(dir: string): Promise<void> {
    let names: string[];
    try {
      names = await fs.readdir(dir);
    } catch {
      return;
    }
    for (const name of names) {
      if (name === 'node_modules') continue;
      const full = path.join(dir, name);
      let st;
      try {
        st = await stat(full);
      } catch {
        continue;
      }
      if (st.isDirectory()) {
        // Only recurse one level (project subdirectories)
        if (full !== root) continue;
        await scan(full);
      } else if (st.isFile()) {
        const isEnv = ENV_FILE_RE.test(name);
        const isGclVars = name === '.gitlab-ci-local-variables.yml';
        if (!isEnv && !isGclVars) continue;

        let content: string;
        try {
          content = await fs.readFile(full, 'utf8');
        } catch {
          continue;
        }

        const variables = isGclVars ? parseGclVariablesYml(content) : parseDotenv(content);
        const relPath = '/' + path.relative(root, full).replace(/\\/g, '/');
        results.push({ name, path: relPath, variables });
      }
    }
  }

  await scan(root);

  // Also scan immediate subdirectories (project folders)
  let topLevel: string[];
  try {
    topLevel = await fs.readdir(root);
  } catch {
    return results;
  }
  for (const entry of topLevel) {
    const full = path.join(root, entry);
    let st;
    try {
      st = await stat(full);
    } catch {
      continue;
    }
    if (!st.isDirectory()) continue;

    let names: string[];
    try {
      names = await fs.readdir(full);
    } catch {
      continue;
    }
    for (const name of names) {
      const isEnv = ENV_FILE_RE.test(name);
      const isGclVars = name === '.gitlab-ci-local-variables.yml';
      if (!isEnv && !isGclVars) continue;

      const fileFull = path.join(full, name);
      let st2;
      try {
        st2 = await stat(fileFull);
      } catch {
        continue;
      }
      if (!st2.isFile()) continue;

      let content: string;
      try {
        content = await fs.readFile(fileFull, 'utf8');
      } catch {
        continue;
      }

      const variables = isGclVars ? parseGclVariablesYml(content) : parseDotenv(content);
      const relPath = '/' + path.relative(root, fileFull).replace(/\\/g, '/');
      results.push({ name, path: relPath, variables });
    }
  }

  return results;
}
