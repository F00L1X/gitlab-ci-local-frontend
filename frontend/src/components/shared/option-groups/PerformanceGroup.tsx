import { NumberInput } from '../NumberInput';
import { useSettingsStore } from '../../../stores/settings-store';

export function PerformanceGroup() {
  const { options, setOption } = useSettingsStore();

  return (
    <div className="flex flex-col gap-3">
      <NumberInput
        label="Concurrency"
        value={options.concurrency}
        onChange={(v) => setOption('concurrency', v)}
        min={0}
        max={64}
        placeholder="0 (unlimited)"
      />
    </div>
  );
}
