import type { QuickFix } from '../types/builder';

export function applyQuickFix(content: string, fix: QuickFix): string {
  switch (fix.type) {
    case 'add-stage':
      return applyAddStage(content, fix.data?.stage ?? '');
    case 'add-script':
      return applyAddScript(content, fix.data?.jobName ?? '');
    case 'remove-only-except':
      return applyRemoveOnlyExcept(content, fix.data?.jobName ?? '');
    default:
      return content;
  }
}

function applyAddStage(content: string, stage: string): string {
  if (!stage) return content;
  const lines = content.split('\n');

  // Find the stages: block and append
  for (let i = 0; i < lines.length; i++) {
    if (/^stages\s*:/.test(lines[i])) {
      // Find the end of the stages array (last consecutive line starting with `  -`)
      let insertAt = i + 1;
      while (insertAt < lines.length && /^\s+-/.test(lines[insertAt])) {
        insertAt++;
      }
      lines.splice(insertAt, 0, `  - ${stage}`);
      return lines.join('\n');
    }
  }

  // No stages block found — prepend one before the first job
  return `stages:\n  - ${stage}\n\n${content}`;
}

function applyAddScript(content: string, jobName: string): string {
  if (!jobName) return content;
  const lines = content.split('\n');
  const pattern = new RegExp(`^${jobName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*:`);

  for (let i = 0; i < lines.length; i++) {
    if (pattern.test(lines[i])) {
      // Insert script after the job header line
      lines.splice(i + 1, 0, '  script:', '    - echo "TODO"');
      return lines.join('\n');
    }
  }
  return content;
}

function applyRemoveOnlyExcept(content: string, jobName: string): string {
  if (!jobName) return content;
  const lines = content.split('\n');
  const pattern = new RegExp(`^${jobName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*:`);

  let jobStart = -1;
  for (let i = 0; i < lines.length; i++) {
    if (pattern.test(lines[i])) {
      jobStart = i;
      break;
    }
  }
  if (jobStart === -1) return content;

  // Find the extent of this job (lines that are indented under it)
  const result: string[] = [];
  let i = 0;
  while (i <= jobStart) {
    result.push(lines[i]);
    i++;
  }

  while (i < lines.length) {
    const line = lines[i];
    // If we hit a new top-level key (non-indented, not blank), we're past this job
    if (line.length > 0 && !/^\s/.test(line)) break;

    // Skip only: and except: blocks (the key line + any indented children)
    if (/^\s+only\s*:/.test(line) || /^\s+except\s*:/.test(line)) {
      i++;
      // Skip continuation lines (deeper indentation)
      const keyIndent = line.match(/^(\s+)/)?.[1].length ?? 0;
      while (i < lines.length) {
        const next = lines[i];
        if (next.trim() === '') { i++; continue; }
        const nextIndent = next.match(/^(\s+)/)?.[1].length ?? 0;
        if (nextIndent <= keyIndent && next.trim() !== '') break;
        i++;
      }
      continue;
    }

    result.push(line);
    i++;
  }

  // Append the rest of the file
  while (i < lines.length) {
    result.push(lines[i]);
    i++;
  }

  return result.join('\n');
}
