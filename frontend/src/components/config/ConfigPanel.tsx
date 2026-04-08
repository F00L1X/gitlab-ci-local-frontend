import { useState } from 'react';
import { useSettingsStore } from '../../stores/settings-store';
import { JobSelectionGroup } from '../shared/option-groups/JobSelectionGroup';
import { ContainerGroup } from '../shared/option-groups/ContainerGroup';
import { NetworkGroup } from '../shared/option-groups/NetworkGroup';
import { ServicesGroup } from '../shared/option-groups/ServicesGroup';
import { PerformanceGroup } from '../shared/option-groups/PerformanceGroup';
import { OutputGroup } from '../shared/option-groups/OutputGroup';
import { ArtifactsGroup } from '../shared/option-groups/ArtifactsGroup';
import { SchemaGroup } from '../shared/option-groups/SchemaGroup';
import { RegistryGroup } from '../shared/option-groups/RegistryGroup';
import { VariablesSettingsGroup } from '../shared/option-groups/VariablesSettingsGroup';
import { StateGroup } from '../shared/option-groups/StateGroup';
import { IncludeResolutionGroup } from '../shared/option-groups/IncludeResolutionGroup';

interface GroupConfig {
  id: string;
  label: string;
  component: React.ReactNode;
}

const GROUPS: GroupConfig[] = [
  { id: 'jobSelection', label: 'Job Selection', component: <JobSelectionGroup /> },
  { id: 'container', label: 'Container', component: <ContainerGroup /> },
  { id: 'network', label: 'Network', component: <NetworkGroup /> },
  { id: 'services', label: 'Services', component: <ServicesGroup /> },
  { id: 'performance', label: 'Performance', component: <PerformanceGroup /> },
  { id: 'output', label: 'Output', component: <OutputGroup /> },
  { id: 'artifacts', label: 'Artifacts', component: <ArtifactsGroup /> },
  { id: 'schema', label: 'Schema', component: <SchemaGroup /> },
  { id: 'registry', label: 'Registry', component: <RegistryGroup /> },
  { id: 'variablesSettings', label: 'Variables Settings', component: <VariablesSettingsGroup /> },
  { id: 'state', label: 'State / Paths', component: <StateGroup /> },
  { id: 'includeResolution', label: 'Include Resolution', component: <IncludeResolutionGroup /> },
];

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

export function ConfigPanel() {
  const [openGroups, setOpenGroups] = useState<Set<string>>(new Set(['jobSelection']));
  const { resetToDefaults } = useSettingsStore();

  const toggle = (id: string) => {
    setOpenGroups((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between px-3 py-2 border-b border-[var(--gl-border-default)]">
        <h2 className="text-xs font-semibold text-[var(--gl-text-primary)] uppercase tracking-wide">
          CLI Options
        </h2>
        <button
          type="button"
          onClick={resetToDefaults}
          className="text-xs text-[var(--gl-text-secondary)] hover:text-[var(--gl-color-red)] transition-colors duration-150"
        >
          Reset
        </button>
      </div>

      <div className="flex flex-col divide-y divide-[var(--gl-border-default)]">
        {GROUPS.map(({ id, label, component }) => {
          const open = openGroups.has(id);
          return (
            <div key={id}>
              <button
                type="button"
                onClick={() => toggle(id)}
                className="w-full flex items-center justify-between px-3 py-2 text-left hover:bg-[var(--gl-bg-subtle)] transition-colors duration-150"
              >
                <span className="text-xs font-medium text-[var(--gl-text-primary)]">{label}</span>
                <ChevronIcon open={open} />
              </button>
              {open && (
                <div className="px-3 pb-3 pt-1">
                  {component}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
