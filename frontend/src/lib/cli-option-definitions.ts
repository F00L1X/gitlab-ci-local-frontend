import type { CliOptions } from '../types/cli-options';

export type OptionType = 'boolean' | 'string' | 'number' | 'array' | 'select';

export type OptionGroup =
  | 'jobSelection'
  | 'container'
  | 'network'
  | 'services'
  | 'performance'
  | 'output'
  | 'artifacts'
  | 'schema'
  | 'registry'
  | 'variablesSettings'
  | 'state'
  | 'includeResolution';

export interface OptionChoice {
  value: string;
  label: string;
}

export interface CliOptionDef {
  key: keyof CliOptions;
  cliFlag: string;
  label: string;
  description: string;
  type: OptionType;
  group: OptionGroup;
  default: CliOptions[keyof CliOptions];
  choices?: OptionChoice[];
  placeholder?: string;
  min?: number;
  max?: number;
}

export const CLI_OPTION_DEFS: CliOptionDef[] = [
  // ── Job Selection ──────────────────────────────────────────────────────────
  {
    key: 'job',
    cliFlag: '--job',
    label: 'Jobs',
    description: 'Run specific jobs by name (can specify multiple)',
    type: 'array',
    group: 'jobSelection',
    default: [],
    placeholder: 'job-name',
  },
  {
    key: 'manual',
    cliFlag: '--manual',
    label: 'Manual Jobs',
    description: 'Include manual jobs by name',
    type: 'array',
    group: 'jobSelection',
    default: [],
    placeholder: 'manual-job',
  },
  {
    key: 'stage',
    cliFlag: '--stage',
    label: 'Stage',
    description: 'Run all jobs in a specific stage',
    type: 'string',
    group: 'jobSelection',
    default: '',
    placeholder: 'build',
  },
  {
    key: 'needs',
    cliFlag: '--needs',
    label: 'Run Needs',
    description: 'Run job dependencies defined by needs:',
    type: 'boolean',
    group: 'jobSelection',
    default: false,
  },
  {
    key: 'onlyNeeds',
    cliFlag: '--only-needs',
    label: 'Only Needs',
    description: 'Only run jobs specified in needs: (not entire dependency chain)',
    type: 'boolean',
    group: 'jobSelection',
    default: false,
  },

  // ── Container ──────────────────────────────────────────────────────────────
  {
    key: 'containerExecutable',
    cliFlag: '--container-executable',
    label: 'Container Executable',
    description: 'Container runtime to use',
    type: 'select',
    group: 'container',
    default: 'docker',
    choices: [
      { value: 'docker', label: 'Docker' },
      { value: 'podman', label: 'Podman' },
    ],
  },
  {
    key: 'forceShellExecutor',
    cliFlag: '--force-shell-executor',
    label: 'Force Shell Executor',
    description: 'Force all jobs to run with shell executor (no container)',
    type: 'boolean',
    group: 'container',
    default: false,
  },
  {
    key: 'shellExecutorNoImage',
    cliFlag: '--shell-executor-no-image',
    label: 'Shell Executor No Image',
    description: 'Use shell executor when job has no image defined',
    type: 'boolean',
    group: 'container',
    default: false,
  },
  {
    key: 'shellIsolation',
    cliFlag: '--shell-isolation',
    label: 'Shell Isolation',
    description: 'Enable shell isolation for shell executor jobs',
    type: 'boolean',
    group: 'container',
    default: false,
  },
  {
    key: 'defaultImage',
    cliFlag: '--default-image',
    label: 'Default Image',
    description: 'Fallback Docker image when job has none',
    type: 'string',
    group: 'container',
    default: '',
    placeholder: 'alpine:latest',
  },
  {
    key: 'privileged',
    cliFlag: '--privileged',
    label: 'Privileged',
    description: 'Run containers in privileged mode',
    type: 'boolean',
    group: 'container',
    default: false,
  },
  {
    key: 'device',
    cliFlag: '--device',
    label: 'Devices',
    description: 'Host devices to expose to containers',
    type: 'array',
    group: 'container',
    default: [],
    placeholder: '/dev/dri',
  },
  {
    key: 'ulimit',
    cliFlag: '--ulimit',
    label: 'ulimit',
    description: 'Ulimit options passed to containers',
    type: 'string',
    group: 'container',
    default: '',
    placeholder: 'nofile=1024:1024',
  },
  {
    key: 'shmSize',
    cliFlag: '--shm-size',
    label: 'Shared Memory Size',
    description: 'Size of /dev/shm for containers',
    type: 'string',
    group: 'container',
    default: '',
    placeholder: '256m',
  },
  {
    key: 'userns',
    cliFlag: '--userns',
    label: 'User Namespace',
    description: 'User namespace mode for containers',
    type: 'string',
    group: 'container',
    default: '',
    placeholder: 'host',
  },
  {
    key: 'containerMacAddress',
    cliFlag: '--container-mac-address',
    label: 'MAC Address',
    description: 'MAC address for containers',
    type: 'string',
    group: 'container',
    default: '',
    placeholder: '02:42:ac:11:00:02',
  },
  {
    key: 'pullPolicy',
    cliFlag: '--pull-policy',
    label: 'Pull Policy',
    description: 'Image pull policy',
    type: 'select',
    group: 'container',
    default: '',
    choices: [
      { value: '', label: '(default)' },
      { value: 'always', label: 'Always' },
      { value: 'if-not-present', label: 'If not present' },
      { value: 'never', label: 'Never' },
    ],
  },
  {
    key: 'containerEmulate',
    cliFlag: '--container-emulate',
    label: 'Container Emulate',
    description: 'Emulate a specific GitLab Runner preset environment',
    type: 'select',
    group: 'container',
    default: '',
    choices: [
      { value: '', label: '(none)' },
      { value: 'GitlabRunnerLinux', label: 'GitLab Runner Linux' },
      { value: 'GitlabRunnerMac', label: 'GitLab Runner Mac' },
      { value: 'GitlabRunnerWindows', label: 'GitLab Runner Windows' },
      { value: 'GitlabRunnerFreeBSD', label: 'GitLab Runner FreeBSD' },
    ],
  },
  {
    key: 'umask',
    cliFlag: '--umask',
    label: 'Apply umask',
    description: 'Apply umask to container processes',
    type: 'boolean',
    group: 'container',
    default: false,
  },

  // ── Network ────────────────────────────────────────────────────────────────
  {
    key: 'network',
    cliFlag: '--network',
    label: 'Networks',
    description: 'Docker networks to attach containers to',
    type: 'array',
    group: 'network',
    default: [],
    placeholder: 'my-network',
  },
  {
    key: 'volume',
    cliFlag: '--volume',
    label: 'Volumes',
    description: 'Volume mounts for containers (host:container)',
    type: 'array',
    group: 'network',
    default: [],
    placeholder: '/host/path:/container/path',
  },
  {
    key: 'extraHost',
    cliFlag: '--extra-host',
    label: 'Extra Hosts',
    description: 'Extra host entries added to /etc/hosts',
    type: 'array',
    group: 'network',
    default: [],
    placeholder: 'hostname:1.2.3.4',
  },
  {
    key: 'caFile',
    cliFlag: '--ca-file',
    label: 'CA File',
    description: 'Path to CA certificate for TLS verification',
    type: 'string',
    group: 'network',
    default: '',
    placeholder: '/path/to/ca.crt',
  },
  {
    key: 'mountCache',
    cliFlag: '--mount-cache',
    label: 'Mount Cache',
    description: 'Mount GitLab CI cache directories',
    type: 'boolean',
    group: 'network',
    default: false,
  },

  // ── Services ───────────────────────────────────────────────────────────────
  {
    key: 'waitImage',
    cliFlag: '--wait-image',
    label: 'Wait Image',
    description: 'Image used to wait for services to become ready',
    type: 'string',
    group: 'services',
    default: '',
    placeholder: 'alpine:latest',
  },
  {
    key: 'waitForServicesTimeout',
    cliFlag: '--wait-for-services-timeout',
    label: 'Service Timeout (s)',
    description: 'Seconds to wait for services to become healthy',
    type: 'number',
    group: 'services',
    default: '',
    min: 0,
    max: 3600,
  },
  {
    key: 'helperImage',
    cliFlag: '--helper-image',
    label: 'Helper Image',
    description: 'GitLab Runner helper image override',
    type: 'string',
    group: 'services',
    default: '',
    placeholder: 'gitlab/gitlab-runner-helper:latest',
  },

  // ── Performance ────────────────────────────────────────────────────────────
  {
    key: 'concurrency',
    cliFlag: '--concurrency',
    label: 'Concurrency',
    description: 'Number of jobs to run in parallel (0 = unlimited)',
    type: 'number',
    group: 'performance',
    default: '',
    min: 0,
    max: 64,
  },

  // ── Output ─────────────────────────────────────────────────────────────────
  {
    key: 'timestamps',
    cliFlag: '--timestamps',
    label: 'Timestamps',
    description: 'Prefix each output line with a timestamp',
    type: 'boolean',
    group: 'output',
    default: false,
  },
  {
    key: 'maxJobNamePadding',
    cliFlag: '--max-job-name-padding',
    label: 'Max Job Name Padding',
    description: 'Maximum column width for job name prefix in output',
    type: 'number',
    group: 'output',
    default: '',
    min: 0,
    max: 200,
  },
  {
    key: 'quiet',
    cliFlag: '--quiet',
    label: 'Quiet',
    description: 'Suppress informational output, show only job output',
    type: 'boolean',
    group: 'output',
    default: false,
  },
  {
    key: 'color',
    cliFlag: '--color',
    label: 'Force Color',
    description: 'Force ANSI color output (recommended: enabled for terminal rendering)',
    type: 'boolean',
    group: 'output',
    default: true,
  },

  // ── Artifacts ──────────────────────────────────────────────────────────────
  {
    key: 'artifactsToSource',
    cliFlag: '--artifacts-to-source',
    label: 'Artifacts to Source',
    description: 'Extract artifacts relative to source directory',
    type: 'boolean',
    group: 'artifacts',
    default: false,
  },
  {
    key: 'fetchIncludes',
    cliFlag: '--fetch-includes',
    label: 'Fetch Includes',
    description: 'Fetch remote include files',
    type: 'boolean',
    group: 'artifacts',
    default: false,
  },
  {
    key: 'maximumIncludes',
    cliFlag: '--maximum-includes',
    label: 'Maximum Includes',
    description: 'Maximum number of include files to fetch',
    type: 'number',
    group: 'artifacts',
    default: '',
    min: 1,
    max: 1000,
  },
  {
    key: 'cleanup',
    cliFlag: '--cleanup',
    label: 'Cleanup',
    description: 'Remove intermediate containers and artifacts after run',
    type: 'boolean',
    group: 'artifacts',
    default: false,
  },

  // ── Schema ─────────────────────────────────────────────────────────────────
  {
    key: 'jsonSchemaValidation',
    cliFlag: '--json-schema-validation',
    label: 'JSON Schema Validation',
    description: 'Validate CI file against GitLab JSON schema',
    type: 'boolean',
    group: 'schema',
    default: false,
  },
  {
    key: 'ignoreSchemaPaths',
    cliFlag: '--ignore-schema-paths',
    label: 'Ignore Schema Paths',
    description: 'JSON paths to ignore during schema validation',
    type: 'array',
    group: 'schema',
    default: [],
    placeholder: '$.jobs.my-job',
  },

  // ── Registry ───────────────────────────────────────────────────────────────
  {
    key: 'registry',
    cliFlag: '--registry',
    label: 'Use Registry Auth',
    description: 'Use Docker registry credentials from ~/.docker/config.json',
    type: 'boolean',
    group: 'registry',
    default: false,
  },

  // ── Variables Settings ─────────────────────────────────────────────────────
  {
    key: 'variablesFile',
    cliFlag: '--variables-file',
    label: 'Variables File',
    description: 'Path to a .env file with additional variables',
    type: 'string',
    group: 'variablesSettings',
    default: '',
    placeholder: '.env',
  },
  {
    key: 'remoteVariables',
    cliFlag: '--remote-variables',
    label: 'Remote Variables',
    description: 'Remote variable sources (URL or git reference)',
    type: 'array',
    group: 'variablesSettings',
    default: [],
    placeholder: 'https://example.com/vars.env',
  },
  {
    key: 'unsetVariable',
    cliFlag: '--unset-variable',
    label: 'Unset Variables',
    description: 'Variables to explicitly unset before execution',
    type: 'array',
    group: 'variablesSettings',
    default: [],
    placeholder: 'MY_SECRET',
  },
  {
    key: 'ignorePredefinedVars',
    cliFlag: '--ignore-predefined-vars',
    label: 'Ignore Predefined Vars',
    description: 'Comma-separated list of predefined CI variables to ignore',
    type: 'string',
    group: 'variablesSettings',
    default: '',
    placeholder: 'CI_COMMIT_SHA,CI_PIPELINE_ID',
  },
  {
    key: 'evaluateRuleChanges',
    cliFlag: '--evaluate-rule-changes',
    label: 'Evaluate Rule Changes',
    description: 'Evaluate changes: rules as if running in a pipeline',
    type: 'boolean',
    group: 'variablesSettings',
    default: false,
  },

  // ── Include Resolution ─────────────────────────────────────────────────────
  {
    key: 'rewriteProjectIncludes',
    cliFlag: '--rewrite-project-includes',
    label: 'Rewrite Project Includes',
    description: 'Automatically converts include: project: to include: local: using mounted template directories',
    type: 'boolean',
    group: 'includeResolution',
    default: true,
  },
  {
    key: 'gitlabToken',
    cliFlag: '--gitlab-token',
    label: 'GitLab Token',
    description: 'Personal access token for fetching remote project includes from GitLab',
    type: 'string',
    group: 'includeResolution',
    default: '',
    placeholder: 'glpat-xxxxxxxxxxxxxxxxxxxx',
  },

  // ── State / Paths ──────────────────────────────────────────────────────────
  {
    key: 'stateDir',
    cliFlag: '--state-dir',
    label: 'State Directory',
    description: 'Directory for storing pipeline state between runs',
    type: 'string',
    group: 'state',
    default: '',
    placeholder: '.gitlab-ci-local',
  },
  {
    key: 'home',
    cliFlag: '--home',
    label: 'Home Directory',
    description: 'Override home directory for the runner',
    type: 'string',
    group: 'state',
    default: '',
    placeholder: '/home/user',
  },
];

export const DEFAULT_CLI_OPTIONS: CliOptions = CLI_OPTION_DEFS.reduce(
  (acc, def) => ({ ...acc, [def.key]: def.default }),
  {} as CliOptions,
);

export const OPTION_GROUP_LABELS: Record<string, string> = {
  jobSelection: 'Job Selection',
  container: 'Container',
  network: 'Network',
  services: 'Services',
  performance: 'Performance',
  output: 'Output',
  artifacts: 'Artifacts',
  schema: 'Schema',
  registry: 'Registry',
  variablesSettings: 'Variables Settings',
  state: 'State / Paths',
  includeResolution: 'Include Resolution',
};
