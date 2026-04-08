import { Toggle } from '../Toggle';
import { useSettingsStore } from '../../../stores/settings-store';

export function RegistryGroup() {
  const { options, setOption } = useSettingsStore();

  return (
    <div className="flex flex-col gap-3">
      <Toggle
        label="Use Registry Auth"
        checked={options.registry}
        onChange={(v) => setOption('registry', v)}
      />
      <p className="text-xs text-[var(--gl-text-secondary)]">
        Uses Docker registry credentials from ~/.docker/config.json
      </p>
    </div>
  );
}
