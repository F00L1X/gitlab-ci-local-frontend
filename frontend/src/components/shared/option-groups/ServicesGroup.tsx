import { TextInput } from '../TextInput';
import { NumberInput } from '../NumberInput';
import { useSettingsStore } from '../../../stores/settings-store';

export function ServicesGroup() {
  const { options, setOption } = useSettingsStore();

  return (
    <div className="flex flex-col gap-3">
      <TextInput
        label="Wait Image"
        value={options.waitImage}
        onChange={(v) => setOption('waitImage', v)}
        placeholder="alpine:latest"
      />
      <NumberInput
        label="Service Timeout (seconds)"
        value={options.waitForServicesTimeout}
        onChange={(v) => setOption('waitForServicesTimeout', v)}
        min={0}
        max={3600}
        placeholder="30"
      />
      <TextInput
        label="Helper Image"
        value={options.helperImage}
        onChange={(v) => setOption('helperImage', v)}
        placeholder="gitlab/gitlab-runner-helper:latest"
      />
    </div>
  );
}
