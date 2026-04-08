import { TextInput } from '../TextInput';
import { Toggle } from '../Toggle';
import { ArrayInput } from '../ArrayInput';
import { useSettingsStore } from '../../../stores/settings-store';

export function JobSelectionGroup() {
  const { options, setOption } = useSettingsStore();

  return (
    <div className="flex flex-col gap-3">
      <ArrayInput
        label="Jobs"
        values={options.job}
        onChange={(v) => setOption('job', v)}
        placeholder="job-name"
      />
      <ArrayInput
        label="Manual Jobs"
        values={options.manual}
        onChange={(v) => setOption('manual', v)}
        placeholder="manual-job"
      />
      <TextInput
        label="Stage"
        value={options.stage}
        onChange={(v) => setOption('stage', v)}
        placeholder="build"
      />
      <Toggle
        label="Run Needs"
        checked={options.needs}
        onChange={(v) => setOption('needs', v)}
      />
      <Toggle
        label="Only Needs"
        checked={options.onlyNeeds}
        onChange={(v) => setOption('onlyNeeds', v)}
      />
    </div>
  );
}
