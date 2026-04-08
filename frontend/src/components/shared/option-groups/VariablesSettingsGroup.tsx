import { TextInput } from '../TextInput';
import { ArrayInput } from '../ArrayInput';
import { Toggle } from '../Toggle';
import { useSettingsStore } from '../../../stores/settings-store';

export function VariablesSettingsGroup() {
  const { options, setOption } = useSettingsStore();

  return (
    <div className="flex flex-col gap-3">
      <TextInput
        label="Variables File"
        value={options.variablesFile}
        onChange={(v) => setOption('variablesFile', v)}
        placeholder=".env"
      />
      <ArrayInput
        label="Remote Variables"
        values={options.remoteVariables}
        onChange={(v) => setOption('remoteVariables', v)}
        placeholder="https://example.com/vars.env"
      />
      <ArrayInput
        label="Unset Variables"
        values={options.unsetVariable}
        onChange={(v) => setOption('unsetVariable', v)}
        placeholder="MY_SECRET"
      />
      <TextInput
        label="Ignore Predefined Vars"
        value={options.ignorePredefinedVars}
        onChange={(v) => setOption('ignorePredefinedVars', v)}
        placeholder="CI_COMMIT_SHA,CI_PIPELINE_ID"
      />
      <Toggle
        label="Evaluate Rule Changes"
        checked={options.evaluateRuleChanges}
        onChange={(v) => setOption('evaluateRuleChanges', v)}
      />
    </div>
  );
}
