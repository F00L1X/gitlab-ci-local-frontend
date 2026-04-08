import { Toggle } from '../Toggle';
import { ArrayInput } from '../ArrayInput';
import { useSettingsStore } from '../../../stores/settings-store';

export function SchemaGroup() {
  const { options, setOption } = useSettingsStore();

  return (
    <div className="flex flex-col gap-3">
      <Toggle
        label="JSON Schema Validation"
        checked={options.jsonSchemaValidation}
        onChange={(v) => setOption('jsonSchemaValidation', v)}
      />
      <ArrayInput
        label="Ignore Schema Paths"
        values={options.ignoreSchemaPaths}
        onChange={(v) => setOption('ignoreSchemaPaths', v)}
        placeholder="$.jobs.my-job"
        disabled={!options.jsonSchemaValidation}
      />
    </div>
  );
}
