import { spawn } from 'child_process';
import type { ChildProcess } from 'child_process';
import { config } from '../config.js';

export interface SpawnOptions {
  cwd: string;
  args: string[];
}

/**
 * Spawns the gitlab-ci-local binary as a child process.
 * NEVER imports gitlab-ci-local as a library (it calls process.exit()).
 * Always uses argv arrays — never shell string concatenation.
 */
export function spawnCli(opts: SpawnOptions): ChildProcess {
  const env: NodeJS.ProcessEnv = { ...process.env };
  if (config.dockerHost) {
    env['DOCKER_HOST'] = config.dockerHost;
  }

  const child = spawn(config.cliPath, opts.args, {
    cwd: opts.cwd,
    env,
    stdio: ['ignore', 'pipe', 'pipe'],
    shell: false,
  });

  return child;
}
