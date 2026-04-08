import { useState } from 'react';
import { Toggle } from '../Toggle';
import { TextInput } from '../TextInput';
import { useSettingsStore } from '../../../stores/settings-store';

function EyeIcon({ open }: { open: boolean }) {
  return open ? (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ) : (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );
}

export function IncludeResolutionGroup() {
  const { options, setOption } = useSettingsStore();
  const [showToken, setShowToken] = useState(false);

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded border border-[var(--gl-border-default)] bg-[var(--gl-bg-subtle)] px-3 py-2 text-xs text-[var(--gl-text-secondary)] leading-relaxed">
        When enabled, <code className="font-mono text-[var(--gl-text-primary)]">include: project:</code> directives are automatically
        rewritten to <code className="font-mono text-[var(--gl-text-primary)]">include: local:</code> using mounted template directories,
        avoiding GitLab API calls. Disable this to have gitlab-ci-local fetch includes directly from GitLab.
      </div>

      <div className="flex flex-col gap-1">
        <Toggle
          id="rewriteProjectIncludes"
          label="Rewrite project includes to local"
          checked={options.rewriteProjectIncludes}
          onChange={(v) => setOption('rewriteProjectIncludes', v)}
        />
        <p className="text-xs text-[var(--gl-text-secondary)] pl-11">
          Converts <code className="font-mono">include: project:</code> to <code className="font-mono">include: local:</code> using mounted template directories.
          Disable if you want gitlab-ci-local to fetch from GitLab directly.
        </p>
      </div>

      <div className="flex flex-col gap-1">
        <div className="relative flex items-center gap-1">
          <div className="flex-1">
            <TextInput
              id="gitlabToken"
              label="GitLab Token"
              value={options.gitlabToken}
              onChange={(v) => setOption('gitlabToken', v)}
              type={showToken ? 'text' : 'password'}
              placeholder="glpat-xxxxxxxxxxxxxxxxxxxx"
            />
          </div>
          <button
            type="button"
            onClick={() => setShowToken((s) => !s)}
            className="mt-4 p-1.5 rounded text-[var(--gl-text-secondary)] hover:text-[var(--gl-text-primary)] hover:bg-[var(--gl-bg-subtle)] transition-colors duration-150"
            aria-label={showToken ? 'Hide token' : 'Show token'}
          >
            <EyeIcon open={showToken} />
          </button>
        </div>
        <p className="text-xs text-[var(--gl-text-secondary)]">
          Personal access token for fetching remote project includes from GitLab.
          Required when "Rewrite project includes" is disabled and your CI file uses{' '}
          <code className="font-mono">include: project:</code>.
        </p>
      </div>
    </div>
  );
}
