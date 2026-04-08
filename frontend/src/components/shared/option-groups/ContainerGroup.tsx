import { SelectInput } from '../SelectInput';
import { TextInput } from '../TextInput';
import { Toggle } from '../Toggle';
import { ArrayInput } from '../ArrayInput';
import { useSettingsStore } from '../../../stores/settings-store';
import type { ContainerExecutable, ContainerEmulate, PullPolicy } from '../../../types/cli-options';

export function ContainerGroup() {
  const { options, setOption } = useSettingsStore();

  return (
    <div className="flex flex-col gap-3">
      <SelectInput
        label="Container Executable"
        value={options.containerExecutable}
        onChange={(v) => setOption('containerExecutable', v as ContainerExecutable)}
        options={[
          { value: 'docker', label: 'Docker' },
          { value: 'podman', label: 'Podman' },
        ]}
      />
      <Toggle
        label="Force Shell Executor"
        checked={options.forceShellExecutor}
        onChange={(v) => setOption('forceShellExecutor', v)}
      />
      <Toggle
        label="Shell Executor No Image"
        checked={options.shellExecutorNoImage}
        onChange={(v) => setOption('shellExecutorNoImage', v)}
      />
      <Toggle
        label="Shell Isolation"
        checked={options.shellIsolation}
        onChange={(v) => setOption('shellIsolation', v)}
      />
      <TextInput
        label="Default Image"
        value={options.defaultImage}
        onChange={(v) => setOption('defaultImage', v)}
        placeholder="alpine:latest"
      />
      <Toggle
        label="Privileged"
        checked={options.privileged}
        onChange={(v) => setOption('privileged', v)}
      />
      <ArrayInput
        label="Devices"
        values={options.device}
        onChange={(v) => setOption('device', v)}
        placeholder="/dev/dri"
      />
      <TextInput
        label="ulimit"
        value={options.ulimit}
        onChange={(v) => setOption('ulimit', v)}
        placeholder="nofile=1024:1024"
      />
      <TextInput
        label="Shared Memory Size"
        value={options.shmSize}
        onChange={(v) => setOption('shmSize', v)}
        placeholder="256m"
      />
      <TextInput
        label="User Namespace"
        value={options.userns}
        onChange={(v) => setOption('userns', v)}
        placeholder="host"
      />
      <TextInput
        label="MAC Address"
        value={options.containerMacAddress}
        onChange={(v) => setOption('containerMacAddress', v)}
        placeholder="02:42:ac:11:00:02"
      />
      <SelectInput
        label="Pull Policy"
        value={options.pullPolicy}
        onChange={(v) => setOption('pullPolicy', v as PullPolicy | '')}
        options={[
          { value: '', label: '(default)' },
          { value: 'always', label: 'Always' },
          { value: 'if-not-present', label: 'If not present' },
          { value: 'never', label: 'Never' },
        ]}
      />
      <SelectInput
        label="Container Emulate"
        value={options.containerEmulate}
        onChange={(v) => setOption('containerEmulate', v as ContainerEmulate | '')}
        options={[
          { value: '', label: '(none)' },
          { value: 'GitlabRunnerLinux', label: 'GitLab Runner Linux' },
          { value: 'GitlabRunnerMac', label: 'GitLab Runner Mac' },
          { value: 'GitlabRunnerWindows', label: 'GitLab Runner Windows' },
          { value: 'GitlabRunnerFreeBSD', label: 'GitLab Runner FreeBSD' },
        ]}
      />
      <Toggle
        label="Apply umask"
        checked={options.umask}
        onChange={(v) => setOption('umask', v)}
      />
    </div>
  );
}
