import { useId } from 'react';
import type { Variable } from '../../types/variables';
import { VariableRow } from './VariableRow';

interface VariableEditorProps {
  variables: Variable[];
  onChange: (variables: Variable[]) => void;
}

let idCounter = 0;
function nextId() {
  return `var-${++idCounter}`;
}

export function VariableEditor({ variables, onChange }: VariableEditorProps) {
  const headerId = useId();

  const addVariable = () => {
    onChange([
      ...variables,
      { id: nextId(), key: '', value: '', type: 'variable', masked: false, protected: false },
    ]);
  };

  const updateVariable = (id: string, updated: Variable) => {
    onChange(variables.map((v) => (v.id === id ? updated : v)));
  };

  const deleteVariable = (id: string) => {
    onChange(variables.filter((v) => v.id !== id));
  };

  return (
    <section aria-labelledby={headerId} className="flex flex-col">
      <div className="flex items-center justify-between px-3 py-2 border-b border-[var(--gl-border-default)]">
        <h2 id={headerId} className="text-xs font-semibold text-[var(--gl-text-primary)] uppercase tracking-wide">
          Variables
        </h2>
        <button
          type="button"
          onClick={addVariable}
          className="flex items-center gap-1 h-6 px-2 rounded text-xs text-[var(--gl-color-purple)] border border-[var(--gl-color-purple)] hover:bg-[var(--gl-color-purple)] hover:text-white transition-colors duration-150"
        >
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Add variable
        </button>
      </div>

      <div className="px-3">
        {variables.length === 0 ? (
          <p className="py-4 text-xs text-center text-[var(--gl-text-secondary)]">
            No variables defined
          </p>
        ) : (
          variables.map((v) => (
            <VariableRow
              key={v.id}
              variable={v}
              onChange={(updated) => updateVariable(v.id, updated)}
              onDelete={() => deleteVariable(v.id)}
            />
          ))
        )}
      </div>
    </section>
  );
}
