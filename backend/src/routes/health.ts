import { Router } from 'express';
import { execFile } from 'child_process';
import { promisify } from 'util';
import { config } from '../config.js';

const execFileAsync = promisify(execFile);
const router = Router();

router.get('/', async (_req, res) => {
  let cliVersion: string | null = null;
  try {
    const { stdout } = await execFileAsync(config.cliPath, ['--version']);
    cliVersion = stdout.trim();
  } catch {
    // CLI not available
  }
  res.json({ status: 'ok', cliVersion });
});

export default router;
