import { ArrayInput } from '../ArrayInput';
import { TextInput } from '../TextInput';
import { Toggle } from '../Toggle';
import { useSettingsStore } from '../../../stores/settings-store';

export function NetworkGroup() {
  const { options, setOption } = useSettingsStore();

  return (
    <div className="flex flex-col gap-3">
      <ArrayInput
        label="Networks"
        values={options.network}
        onChange={(v) => setOption('network', v)}
        placeholder="my-network"
      />
      <ArrayInput
        label="Volumes"
        values={options.volume}
        onChange={(v) => setOption('volume', v)}
        placeholder="/host/path:/container/path"
      />
      <ArrayInput
        label="Extra Hosts"
        values={options.extraHost}
        onChange={(v) => setOption('extraHost', v)}
        placeholder="hostname:1.2.3.4"
      />
      <TextInput
        label="CA File"
        value={options.caFile}
        onChange={(v) => setOption('caFile', v)}
        placeholder="/path/to/ca.crt"
      />
      <Toggle
        label="Mount Cache"
        checked={options.mountCache}
        onChange={(v) => setOption('mountCache', v)}
      />
    </div>
  );
}
