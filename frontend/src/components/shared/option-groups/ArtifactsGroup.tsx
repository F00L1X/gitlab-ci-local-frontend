import { Toggle } from '../Toggle';
import { NumberInput } from '../NumberInput';
import { useSettingsStore } from '../../../stores/settings-store';

export function ArtifactsGroup() {
  const { options, setOption } = useSettingsStore();

  return (
    <div className="flex flex-col gap-3">
      <Toggle
        label="Artifacts to Source"
        checked={options.artifactsToSource}
        onChange={(v) => setOption('artifactsToSource', v)}
      />
      <Toggle
        label="Fetch Includes"
        checked={options.fetchIncludes}
        onChange={(v) => setOption('fetchIncludes', v)}
      />
      <NumberInput
        label="Maximum Includes"
        value={options.maximumIncludes}
        onChange={(v) => setOption('maximumIncludes', v)}
        min={1}
        max={1000}
        placeholder="100"
      />
      <Toggle
        label="Cleanup"
        checked={options.cleanup}
        onChange={(v) => setOption('cleanup', v)}
      />
    </div>
  );
}
