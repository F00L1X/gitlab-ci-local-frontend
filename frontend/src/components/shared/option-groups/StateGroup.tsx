import { TextInput } from '../TextInput';
import { useSettingsStore } from '../../../stores/settings-store';

export function StateGroup() {
  const { options, setOption } = useSettingsStore();

  return (
    <div className="flex flex-col gap-3">
      <TextInput
        label="State Directory"
        value={options.stateDir}
        onChange={(v) => setOption('stateDir', v)}
        placeholder=".gitlab-ci-local"
      />
      <TextInput
        label="Home Directory"
        value={options.home}
        onChange={(v) => setOption('home', v)}
        placeholder="/home/user"
      />
    </div>
  );
}
