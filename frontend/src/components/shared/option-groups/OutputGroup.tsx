import { Toggle } from '../Toggle';
import { NumberInput } from '../NumberInput';
import { useSettingsStore } from '../../../stores/settings-store';

export function OutputGroup() {
  const { options, setOption } = useSettingsStore();

  return (
    <div className="flex flex-col gap-3">
      <Toggle
        label="Timestamps"
        checked={options.timestamps}
        onChange={(v) => setOption('timestamps', v)}
      />
      <NumberInput
        label="Max Job Name Padding"
        value={options.maxJobNamePadding}
        onChange={(v) => setOption('maxJobNamePadding', v)}
        min={0}
        max={200}
        placeholder="auto"
      />
      <Toggle
        label="Quiet"
        checked={options.quiet}
        onChange={(v) => setOption('quiet', v)}
      />
      <Toggle
        label="Force Color"
        checked={options.color}
        onChange={(v) => setOption('color', v)}
      />
    </div>
  );
}
