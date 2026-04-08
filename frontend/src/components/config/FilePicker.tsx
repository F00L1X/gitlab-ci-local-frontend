import { useState, useEffect } from 'react';
import { filesApi } from '../../lib/api-client';
import type { YamlFileEntry } from '../../lib/api-client';

interface FilePickerProps {
  value: string;
  onChange: (file: string) => void;
  disabled?: boolean;
  onViewFile?: (file: string) => void;
}

function fileLabel(entry: YamlFileEntry): string {
  return `[${entry.project}] ${entry.name}`;
}

export function FilePicker({ value, onChange, disabled, onViewFile }: FilePickerProps) {
  const [files, setFiles] = useState<YamlFileEntry[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    filesApi
      .list()
      .then((res) => {
        setFiles(res.files);
        // Auto-select first file if no value set
        if (!value && res.files.length > 0) {
          onChange(res.files[0].path);
        }
      })
      .catch(() => setError('Failed to load files'))
      .finally(() => setLoading(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = files.filter((f) =>
    fileLabel(f).toLowerCase().includes(search.toLowerCase()) ||
    f.path.toLowerCase().includes(search.toLowerCase()),
  );

  // value is the path string (e.g. "/project/.gitlab-ci.yml")
  const selectedEntry = files.find((f) => f.path === value);
  const displayValue = selectedEntry ? fileLabel(selectedEntry) : value;

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor="ci-file-search" className="text-xs font-medium text-[var(--gl-text-secondary)]">
        CI File
      </label>
      <div className="flex gap-1.5">
        <div className="relative flex-1">
          <input
            id="ci-file-search"
            name="ci-file-search"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search files..."
            disabled={disabled || loading}
            className={[
              'w-full h-8 rounded px-2.5 text-sm border bg-[var(--gl-bg-default)] text-[var(--gl-text-primary)]',
              'placeholder:text-[var(--gl-text-secondary)]',
              'focus:outline-none focus:ring-2 focus:ring-[var(--gl-color-purple)]',
              'border-[var(--gl-border-default)] hover:border-[var(--gl-text-secondary)]',
              'transition-colors duration-150',
            ].join(' ')}
          />
          {search && filtered.length > 0 && (
            <ul className="absolute top-full left-0 right-0 mt-1 z-20 rounded border border-[var(--gl-border-default)] bg-[var(--gl-bg-default)] shadow-lg max-h-48 overflow-y-auto">
              {filtered.map((f) => (
                <li key={f.path}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange(f.path);
                      setSearch('');
                    }}
                    className={[
                      'w-full text-left px-3 py-1.5 text-sm',
                      'hover:bg-[var(--gl-bg-subtle)] transition-colors duration-100',
                      f.path === value
                        ? 'text-[var(--gl-color-purple)] font-medium'
                        : 'text-[var(--gl-text-primary)]',
                    ].join(' ')}
                  >
                    <span className="font-medium text-[var(--gl-text-secondary)]">[{f.project}]</span>
                    {' '}
                    <span>{f.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <select
          id="ci-file-select"
          name="ci-file-select"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled || loading}
          title={displayValue}
          className={[
            'h-8 max-w-56 rounded px-2.5 text-sm border bg-[var(--gl-bg-default)] text-[var(--gl-text-primary)]',
            'focus:outline-none focus:ring-2 focus:ring-[var(--gl-color-purple)]',
            'border-[var(--gl-border-default)] transition-colors duration-150',
          ].join(' ')}
        >
          {value && !files.find((f) => f.path === value) && (
            <option value={value}>{value}</option>
          )}
          {filtered.map((f) => (
            <option key={f.path} value={f.path}>
              {fileLabel(f)}
            </option>
          ))}
        </select>
        {value && onViewFile && (
          <button
            type="button"
            onClick={() => onViewFile(value)}
            disabled={disabled}
            title="View file contents"
            className={[
              'h-8 px-2.5 rounded text-xs font-medium border',
              'border-[var(--gl-border-default)] bg-[var(--gl-bg-default)] text-[var(--gl-text-secondary)]',
              'hover:bg-[var(--gl-bg-subtle)] hover:text-[var(--gl-color-purple)]',
              'focus:outline-none focus:ring-2 focus:ring-[var(--gl-color-purple)]',
              'transition-colors duration-150',
              'disabled:opacity-50 disabled:cursor-not-allowed',
            ].join(' ')}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
          </button>
        )}
      </div>
      {error && <span className="text-xs text-[var(--gl-color-red)]">{error}</span>}
      {loading && (
        <span className="text-xs text-[var(--gl-text-secondary)]">Loading files...</span>
      )}
    </div>
  );
}
