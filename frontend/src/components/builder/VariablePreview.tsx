import { useState } from 'react';
import type { DryRunJob } from '../../types/builder';

interface Props {
  jobs: DryRunJob[];
  globalVariables: Record<string, string>;
}

type Filter = 'all' | 'overrides';

export function VariablePreview({ jobs, globalVariables }: Props) {
  const [filter, setFilter] = useState<Filter>('all');
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const toggle = (name: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center gap-2 px-3 py-2 border-b border-[var(--gl-border-default)] flex-shrink-0">
        <span className="text-xs font-semibold text-[var(--gl-text-secondary)] uppercase tracking-wide">
          Variables
        </span>
        <div className="ml-auto flex items-center gap-1">
          {(['all', 'overrides'] as Filter[]).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={[
                'px-2 py-0.5 rounded text-xs transition-colors duration-100',
                filter === f
                  ? 'bg-[var(--gl-color-purple)] text-white'
                  : 'text-[var(--gl-text-secondary)] hover:text-[var(--gl-text-primary)]',
              ].join(' ')}
            >
              {f === 'all' ? 'All' : 'Overrides only'}
            </button>
          ))}
        </div>
      </div>

      {/* Global variables */}
      {Object.keys(globalVariables).length > 0 && (
        <div className="flex-shrink-0 border-b border-[var(--gl-border-default)]">
          <div className="px-3 py-1.5 text-xs font-medium text-[var(--gl-text-secondary)] bg-[var(--gl-bg-subtle)]">
            Global variables
          </div>
          <table className="w-full text-xs">
            <tbody>
              {Object.entries(globalVariables).map(([k, v]) => (
                <tr key={k} className="border-b border-[var(--gl-border-default)] last:border-0">
                  <td className="px-3 py-1.5 font-mono text-[var(--gl-text-primary)] w-1/2">{k}</td>
                  <td className="px-3 py-1.5 font-mono text-[var(--gl-text-secondary)] w-1/3 truncate max-w-0">{v || <em className="not-italic opacity-50">empty</em>}</td>
                  <td className="px-3 py-1.5 text-[var(--gl-text-tertiary,var(--gl-text-secondary))] w-20">global</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Per-job variables */}
      <div className="flex-1 overflow-y-auto">
        {jobs.map((job) => {
          const overrides = Object.entries(job.variables).filter(
            ([k, v]) => globalVariables[k] !== undefined && globalVariables[k] !== v,
          );
          const jobOnly = Object.entries(job.variables).filter(
            ([k]) => globalVariables[k] === undefined,
          );
          const rows = filter === 'overrides' ? overrides : Object.entries(job.variables);

          if (filter === 'overrides' && overrides.length === 0) return null;
          if (rows.length === 0 && filter === 'all' && Object.keys(job.variables).length === 0) return null;

          const isExpanded = expanded.has(job.name);

          return (
            <div key={job.name} className="border-b border-[var(--gl-border-default)]">
              <button
                type="button"
                onClick={() => toggle(job.name)}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-[var(--gl-text-primary)] hover:bg-[var(--gl-bg-subtle)] transition-colors text-left"
              >
                <span className={`transition-transform duration-150 ${isExpanded ? 'rotate-90' : ''}`}>▶</span>
                <span>{job.name}</span>
                <span className="text-[var(--gl-text-secondary)] font-normal ml-1">({job.stage})</span>
                {overrides.length > 0 && (
                  <span className="ml-auto px-1.5 py-0.5 rounded text-[10px] bg-[var(--gl-color-orange,#fc8c00)] text-white">
                    {overrides.length} override{overrides.length !== 1 ? 's' : ''}
                  </span>
                )}
                {jobOnly.length > 0 && (
                  <span className={`${overrides.length > 0 ? '' : 'ml-auto'} px-1.5 py-0.5 rounded text-[10px] bg-[var(--gl-bg-subtle)] text-[var(--gl-text-secondary)] border border-[var(--gl-border-default)]`}>
                    +{jobOnly.length} local
                  </span>
                )}
              </button>

              {isExpanded && (
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-[var(--gl-bg-subtle)]">
                      <th className="px-3 py-1 text-left font-medium text-[var(--gl-text-secondary)] w-2/5">Variable</th>
                      <th className="px-3 py-1 text-left font-medium text-[var(--gl-text-secondary)] w-2/5">Value</th>
                      <th className="px-3 py-1 text-left font-medium text-[var(--gl-text-secondary)] w-1/5">Source</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map(([k, v]) => {
                      const isOverride = globalVariables[k] !== undefined && globalVariables[k] !== v;
                      const isLocal = globalVariables[k] === undefined;
                      return (
                        <tr
                          key={k}
                          className={[
                            'border-t border-[var(--gl-border-default)]',
                            isOverride ? 'bg-[var(--gl-color-orange,rgba(252,140,0,0.07))]' : '',
                          ].join(' ')}
                        >
                          <td className="px-3 py-1.5 font-mono text-[var(--gl-text-primary)]">{k}</td>
                          <td className="px-3 py-1.5 font-mono text-[var(--gl-text-secondary)] truncate max-w-0">
                            {v || <em className="not-italic opacity-50">empty</em>}
                          </td>
                          <td className="px-3 py-1.5">
                            {isOverride ? (
                              <span className="text-[var(--gl-color-orange,#fc8c00)] font-medium">override</span>
                            ) : isLocal ? (
                              <span className="text-[var(--gl-text-secondary)]">job</span>
                            ) : (
                              <span className="text-[var(--gl-text-secondary)]">global</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
