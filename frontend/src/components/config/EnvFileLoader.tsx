import { useState, useEffect } from 'react';
import { envFilesApi } from '../../lib/api-client';
import type { EnvFileEntry, EnvVariable } from '../../lib/api-client';
import type { Variable } from '../../types/variables';

let idCounter = 1000;
function nextId() {
  return `env-import-${++idCounter}`;
}

interface EnvFileLoaderProps {
  onImport: (vars: Variable[]) => void;
}

export function EnvFileLoader({ onImport }: EnvFileLoaderProps) {
  const [files, setFiles] = useState<EnvFileEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<EnvFileEntry | null>(null);
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    setLoading(true);
    envFilesApi
      .list()
      .then((res) => {
        setFiles(res.files);
        if (res.files.length > 0) {
          setSelectedFile(res.files[0]);
          setChecked(new Set(res.files[0].variables.map((v) => v.key)));
        }
      })
      .catch(() => setError('Failed to load env files'))
      .finally(() => setLoading(false));
  }, []);

  const handleSelectFile = (path: string) => {
    const f = files.find((x) => x.path === path) ?? null;
    setSelectedFile(f);
    setChecked(new Set(f?.variables.map((v) => v.key) ?? []));
    setShowPreview(false);
  };

  const toggleVar = (key: string) => {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const toggleAll = () => {
    if (!selectedFile) return;
    const allKeys = selectedFile.variables.map((v) => v.key);
    if (checked.size === allKeys.length) {
      setChecked(new Set());
    } else {
      setChecked(new Set(allKeys));
    }
  };

  const handleImport = () => {
    if (!selectedFile) return;
    const toImport: Variable[] = selectedFile.variables
      .filter((v: EnvVariable) => checked.has(v.key))
      .map((v: EnvVariable) => ({
        id: nextId(),
        key: v.key,
        value: v.value,
        type: 'variable' as const,
        masked: false,
        protected: false,
      }));
    onImport(toImport);
    setShowPreview(false);
  };

  if (loading) {
    return (
      <div className="text-xs text-[var(--gl-text-secondary)] py-2">Loading env files...</div>
    );
  }

  if (error) {
    return <div className="text-xs text-[var(--gl-color-red)] py-2">{error}</div>;
  }

  if (files.length === 0) {
    return (
      <div className="text-xs text-[var(--gl-text-secondary)] py-2">
        No .env files detected in the project directory.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2 flex-wrap">
        <select
          value={selectedFile?.path ?? ''}
          onChange={(e) => handleSelectFile(e.target.value)}
          className={[
            'h-8 rounded px-2.5 text-sm border bg-[var(--gl-bg-default)] text-[var(--gl-text-primary)]',
            'focus:outline-none focus:ring-2 focus:ring-[var(--gl-color-purple)]',
            'border-[var(--gl-border-default)] transition-colors duration-150',
          ].join(' ')}
        >
          {files.map((f) => (
            <option key={f.path} value={f.path}>
              {f.name} ({f.variables.length} vars)
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => setShowPreview((p) => !p)}
          disabled={!selectedFile || selectedFile.variables.length === 0}
          className={[
            'h-8 px-3 rounded text-xs font-medium border transition-colors duration-150',
            'border-[var(--gl-border-default)] bg-[var(--gl-bg-default)] text-[var(--gl-text-secondary)]',
            'hover:bg-[var(--gl-bg-subtle)] hover:text-[var(--gl-text-primary)]',
            'disabled:opacity-50 disabled:cursor-not-allowed',
          ].join(' ')}
        >
          {showPreview ? 'Hide' : 'Preview'}
        </button>
        <button
          type="button"
          onClick={handleImport}
          disabled={!selectedFile || checked.size === 0}
          className={[
            'h-8 px-3 rounded text-xs font-medium border transition-colors duration-150',
            'border-[var(--gl-color-purple)] text-[var(--gl-color-purple)]',
            'hover:bg-[var(--gl-color-purple)] hover:text-white',
            'disabled:opacity-50 disabled:cursor-not-allowed',
          ].join(' ')}
        >
          Load {checked.size > 0 ? `${checked.size} ` : ''}variable{checked.size !== 1 ? 's' : ''}
        </button>
      </div>

      {showPreview && selectedFile && selectedFile.variables.length > 0 && (
        <div className="rounded border border-[var(--gl-border-default)] bg-[var(--gl-bg-subtle)] overflow-hidden">
          <div className="flex items-center justify-between px-3 py-1.5 border-b border-[var(--gl-border-default)]">
            <span className="text-xs font-medium text-[var(--gl-text-secondary)]">
              {selectedFile.path}
            </span>
            <button
              type="button"
              onClick={toggleAll}
              className="text-xs text-[var(--gl-color-purple)] hover:underline"
            >
              {checked.size === selectedFile.variables.length ? 'Deselect all' : 'Select all'}
            </button>
          </div>
          <ul className="max-h-48 overflow-y-auto divide-y divide-[var(--gl-border-default)]">
            {selectedFile.variables.map((v) => (
              <li key={v.key} className="flex items-center gap-2 px-3 py-1.5">
                <input
                  type="checkbox"
                  id={`env-var-${v.key}`}
                  checked={checked.has(v.key)}
                  onChange={() => toggleVar(v.key)}
                  className="accent-[var(--gl-color-purple)]"
                />
                <label
                  htmlFor={`env-var-${v.key}`}
                  className="flex-1 flex items-center gap-2 cursor-pointer text-xs"
                >
                  <span className="font-mono font-medium text-[var(--gl-text-primary)]">{v.key}</span>
                  <span className="text-[var(--gl-text-secondary)] truncate max-w-48">=</span>
                  <span className="font-mono text-[var(--gl-text-secondary)] truncate max-w-48">{v.value || '(empty)'}</span>
                </label>
              </li>
            ))}
          </ul>
        </div>
      )}

      {showPreview && selectedFile && selectedFile.variables.length === 0 && (
        <div className="text-xs text-[var(--gl-text-secondary)] px-1">
          No variables found in this file.
        </div>
      )}
    </div>
  );
}
