import { useState, useEffect } from 'react';
import { filesApi, variablesApi } from '../../lib/api-client';
import type { YamlFileEntry, EnvVariable } from '../../lib/api-client';
import type { Variable } from '../../types/variables';

let idCounter = 2000;
function nextId() {
  return `ci-import-${++idCounter}`;
}

interface CIVariablesImportProps {
  onImport: (vars: Variable[]) => void;
}

export function CIVariablesImport({ onImport }: CIVariablesImportProps) {
  const [ciFiles, setCiFiles] = useState<YamlFileEntry[]>([]);
  const [selectedFile, setSelectedFile] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetchingVars, setFetchingVars] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [globalVars, setGlobalVars] = useState<EnvVariable[]>([]);
  const [jobVars, setJobVars] = useState<Record<string, EnvVariable[]>>({});
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    setLoading(true);
    filesApi
      .list()
      .then((res) => {
        setCiFiles(res.files);
        if (res.files.length > 0) setSelectedFile(res.files[0].path);
      })
      .catch(() => setError('Failed to load CI files'))
      .finally(() => setLoading(false));
  }, []);

  const fetchVars = async (file: string) => {
    if (!file) return;
    setFetchingVars(true);
    setError(null);
    setGlobalVars([]);
    setJobVars({});
    setChecked(new Set());
    try {
      const result = await variablesApi.fromYml(file);
      setGlobalVars(result.global);
      setJobVars(result.jobs);
      // Pre-check all global vars
      setChecked(new Set(result.global.map((v) => `global:${v.key}`)));
      setShowPreview(true);
    } catch {
      setError('Failed to extract variables from CI file');
    } finally {
      setFetchingVars(false);
    }
  };

  const handleFileChange = (file: string) => {
    setSelectedFile(file);
    setShowPreview(false);
    setGlobalVars([]);
    setJobVars({});
    setChecked(new Set());
  };

  const toggleVar = (id: string) => {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleImport = () => {
    const toImport: Variable[] = [];
    for (const v of globalVars) {
      if (checked.has(`global:${v.key}`)) {
        toImport.push({ id: nextId(), key: v.key, value: v.value, type: 'variable', masked: false, protected: false });
      }
    }
    for (const [jobName, vars] of Object.entries(jobVars)) {
      for (const v of vars) {
        if (checked.has(`job:${jobName}:${v.key}`)) {
          toImport.push({ id: nextId(), key: v.key, value: v.value, type: 'variable', masked: false, protected: false });
        }
      }
    }
    onImport(toImport);
    setShowPreview(false);
  };

  const allIds = [
    ...globalVars.map((v) => `global:${v.key}`),
    ...Object.entries(jobVars).flatMap(([job, vars]) => vars.map((v) => `job:${job}:${v.key}`)),
  ];

  const totalVars = allIds.length;

  if (loading) {
    return <div className="text-xs text-[var(--gl-text-secondary)] py-2">Loading CI files...</div>;
  }

  if (error && ciFiles.length === 0) {
    return <div className="text-xs text-[var(--gl-color-red)] py-2">{error}</div>;
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2 flex-wrap">
        <select
          value={selectedFile}
          onChange={(e) => handleFileChange(e.target.value)}
          disabled={ciFiles.length === 0}
          className={[
            'h-8 rounded px-2.5 text-sm border bg-[var(--gl-bg-default)] text-[var(--gl-text-primary)]',
            'focus:outline-none focus:ring-2 focus:ring-[var(--gl-color-purple)]',
            'border-[var(--gl-border-default)] transition-colors duration-150',
            'disabled:opacity-50',
          ].join(' ')}
        >
          {ciFiles.length === 0 && <option value="">No CI files found</option>}
          {ciFiles.map((f) => (
            <option key={f.path} value={f.path}>
              [{f.project}] {f.name}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => void fetchVars(selectedFile)}
          disabled={!selectedFile || fetchingVars}
          className={[
            'h-8 px-3 rounded text-xs font-medium border transition-colors duration-150',
            'border-[var(--gl-border-default)] bg-[var(--gl-bg-default)] text-[var(--gl-text-secondary)]',
            'hover:bg-[var(--gl-bg-subtle)] hover:text-[var(--gl-text-primary)]',
            'disabled:opacity-50 disabled:cursor-not-allowed',
          ].join(' ')}
        >
          {fetchingVars ? 'Loading...' : 'Load vars'}
        </button>
        {showPreview && totalVars > 0 && (
          <button
            type="button"
            onClick={handleImport}
            disabled={checked.size === 0}
            className={[
              'h-8 px-3 rounded text-xs font-medium border transition-colors duration-150',
              'border-[var(--gl-color-purple)] text-[var(--gl-color-purple)]',
              'hover:bg-[var(--gl-color-purple)] hover:text-white',
              'disabled:opacity-50 disabled:cursor-not-allowed',
            ].join(' ')}
          >
            Import {checked.size > 0 ? `${checked.size} ` : ''}variable{checked.size !== 1 ? 's' : ''}
          </button>
        )}
      </div>

      {error && <div className="text-xs text-[var(--gl-color-red)]">{error}</div>}

      {showPreview && totalVars === 0 && (
        <div className="text-xs text-[var(--gl-text-secondary)] px-1">No variables defined in this CI file.</div>
      )}

      {showPreview && totalVars > 0 && (
        <div className="rounded border border-[var(--gl-border-default)] bg-[var(--gl-bg-subtle)] overflow-hidden">
          <div className="flex items-center justify-between px-3 py-1.5 border-b border-[var(--gl-border-default)]">
            <span className="text-xs font-medium text-[var(--gl-text-secondary)]">Variables from CI file</span>
            <button
              type="button"
              onClick={() => setChecked(checked.size === totalVars ? new Set() : new Set(allIds))}
              className="text-xs text-[var(--gl-color-purple)] hover:underline"
            >
              {checked.size === totalVars ? 'Deselect all' : 'Select all'}
            </button>
          </div>
          <div className="max-h-64 overflow-y-auto">
            {globalVars.length > 0 && (
              <div>
                <div className="px-3 py-1 text-xs font-semibold text-[var(--gl-text-secondary)] bg-[var(--gl-bg-default)] border-b border-[var(--gl-border-default)]">
                  Global variables
                </div>
                <ul className="divide-y divide-[var(--gl-border-default)]">
                  {globalVars.map((v) => (
                    <li key={v.key} className="flex items-center gap-2 px-3 py-1.5">
                      <input
                        type="checkbox"
                        id={`ci-global-${v.key}`}
                        checked={checked.has(`global:${v.key}`)}
                        onChange={() => toggleVar(`global:${v.key}`)}
                        className="accent-[var(--gl-color-purple)]"
                      />
                      <label htmlFor={`ci-global-${v.key}`} className="flex-1 flex items-center gap-2 cursor-pointer text-xs">
                        <span className="font-mono font-medium text-[var(--gl-text-primary)]">{v.key}</span>
                        <span className="font-mono text-[var(--gl-text-secondary)] truncate max-w-48">{v.value || '(empty)'}</span>
                      </label>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {Object.entries(jobVars).map(([jobName, vars]) => (
              <div key={jobName}>
                <div className="px-3 py-1 text-xs font-semibold text-[var(--gl-text-secondary)] bg-[var(--gl-bg-default)] border-b border-[var(--gl-border-default)]">
                  Job: {jobName}
                </div>
                <ul className="divide-y divide-[var(--gl-border-default)]">
                  {vars.map((v) => (
                    <li key={v.key} className="flex items-center gap-2 px-3 py-1.5">
                      <input
                        type="checkbox"
                        id={`ci-job-${jobName}-${v.key}`}
                        checked={checked.has(`job:${jobName}:${v.key}`)}
                        onChange={() => toggleVar(`job:${jobName}:${v.key}`)}
                        className="accent-[var(--gl-color-purple)]"
                      />
                      <label htmlFor={`ci-job-${jobName}-${v.key}`} className="flex-1 flex items-center gap-2 cursor-pointer text-xs">
                        <span className="font-mono font-medium text-[var(--gl-text-primary)]">{v.key}</span>
                        <span className="font-mono text-[var(--gl-text-secondary)] truncate max-w-48">{v.value || '(empty)'}</span>
                      </label>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
