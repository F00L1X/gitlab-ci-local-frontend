import { useState, useEffect } from 'react';
import { registryApi } from '../../lib/api-client';
import type { EnvVariable } from '../../lib/api-client';
import type { Variable } from '../../types/variables';

let idCounter = 3000;
function nextId() {
  return `registry-${++idCounter}`;
}

interface RegistryBannerProps {
  ciFile: string;
  onApply: (vars: Variable[]) => void;
}

export function RegistryBanner({ ciFile, onApply }: RegistryBannerProps) {
  const [hasDockerJobs, setHasDockerJobs] = useState(false);
  const [suggestedVars, setSuggestedVars] = useState<EnvVariable[]>([]);
  const [dismissed, setDismissed] = useState(false);
  const [applied, setApplied] = useState(false);

  useEffect(() => {
    if (!ciFile) return;
    setDismissed(false);
    setApplied(false);
    registryApi
      .suggest(ciFile)
      .then((res) => {
        setHasDockerJobs(res.hasDockerJobs);
        setSuggestedVars(res.suggestedVars);
      })
      .catch(() => {
        // Silently ignore — banner is non-critical
      });
  }, [ciFile]);

  if (!hasDockerJobs || dismissed || applied) return null;

  const handleApply = () => {
    const vars: Variable[] = suggestedVars.map((v) => ({
      id: nextId(),
      key: v.key,
      value: v.value,
      type: 'variable' as const,
      masked: false,
      protected: false,
    }));
    onApply(vars);
    setApplied(true);
  };

  return (
    <div className="flex items-start gap-3 px-4 py-3 rounded-lg border border-[var(--gl-color-blue,#1f75cb)] bg-[color-mix(in_srgb,var(--gl-color-blue,#1f75cb)_8%,transparent)] text-sm">
      <svg className="w-4 h-4 mt-0.5 flex-shrink-0 text-[var(--gl-color-blue,#1f75cb)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M12 2a10 10 0 100 20A10 10 0 0012 2z" />
      </svg>
      <div className="flex-1">
        <span className="font-medium text-[var(--gl-text-primary)]">Docker jobs detected.</span>
        {' '}
        <span className="text-[var(--gl-text-secondary)]">Auto-configure the local registry variables?</span>
        <div className="mt-1.5 flex items-center gap-2">
          <button
            type="button"
            onClick={handleApply}
            className="h-7 px-3 rounded text-xs font-medium border border-[var(--gl-color-purple)] text-[var(--gl-color-purple)] hover:bg-[var(--gl-color-purple)] hover:text-white transition-colors duration-150"
          >
            Auto-configure registry
          </button>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            className="h-7 px-2 rounded text-xs text-[var(--gl-text-secondary)] hover:text-[var(--gl-text-primary)] transition-colors duration-150"
          >
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
}
