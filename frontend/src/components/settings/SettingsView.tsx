import { ConfigPanel } from '../config/ConfigPanel';
import { VariableEditor } from '../config/VariableEditor';
import { EnvFileLoader } from '../config/EnvFileLoader';
import { CIVariablesImport } from '../config/CIVariablesImport';
import { useVariablesStore } from '../../stores/variables-store';
import type { Variable } from '../../types/variables';

export function SettingsView() {
  const variables = useVariablesStore((s) => s.variables);
  const setVariables = useVariablesStore((s) => s.setVariables);

  const handleImport = (imported: Variable[]) => {
    // Merge: skip keys already present, add new ones
    const existingKeys = new Set(variables.map((v) => v.key));
    const fresh = imported.filter((v) => !existingKeys.has(v.key));
    setVariables([...variables, ...fresh]);
  };

  return (
    <div className="h-full overflow-y-auto">
      <div className="max-w-3xl mx-auto p-6 flex flex-col gap-6">
        <div>
          <h2 className="text-lg font-semibold text-[var(--gl-text-primary)] mb-1">
            Variables
          </h2>
          <p className="text-sm text-[var(--gl-text-secondary)] mb-3">
            Define CI/CD variables for pipeline runs. Supports environment variables and file-type variables.
          </p>

          <div className="flex flex-col gap-3 mb-3">
            <div className="rounded-lg border border-[var(--gl-border-default)] bg-[var(--gl-bg-default)] p-3">
              <div className="text-xs font-semibold text-[var(--gl-text-secondary)] uppercase tracking-wide mb-2">
                Import from .env file
              </div>
              <EnvFileLoader onImport={handleImport} />
            </div>
            <div className="rounded-lg border border-[var(--gl-border-default)] bg-[var(--gl-bg-default)] p-3">
              <div className="text-xs font-semibold text-[var(--gl-text-secondary)] uppercase tracking-wide mb-2">
                Import from CI file
              </div>
              <CIVariablesImport onImport={handleImport} />
            </div>
          </div>

          <div className="rounded-lg border border-[var(--gl-border-default)] bg-[var(--gl-bg-default)]">
            <VariableEditor variables={variables} onChange={setVariables} />
          </div>
        </div>

        <div>
          <h2 className="text-lg font-semibold text-[var(--gl-text-primary)] mb-1">
            CLI Settings
          </h2>
          <p className="text-sm text-[var(--gl-text-secondary)] mb-3">
            Configure gitlab-ci-local CLI options. These settings are persisted in your browser and applied to every pipeline run.
          </p>
          <div className="rounded-lg border border-[var(--gl-border-default)] bg-[var(--gl-bg-default)]">
            <ConfigPanel />
          </div>
        </div>
      </div>
    </div>
  );
}
