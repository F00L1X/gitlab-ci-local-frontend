export type PullPolicy = 'always' | 'if-not-present' | 'never';
export type ContainerExecutable = 'docker' | 'podman';
export type ContainerEmulate =
  | 'GitlabRunnerLinux'
  | 'GitlabRunnerMac'
  | 'GitlabRunnerWindows'
  | 'GitlabRunnerFreeBSD';

export interface CliOptions {
  // Job Selection
  job: string[];
  manual: string[];
  stage: string;
  needs: boolean;
  onlyNeeds: boolean;

  // Container
  containerExecutable: ContainerExecutable;
  forceShellExecutor: boolean;
  shellExecutorNoImage: boolean;
  shellIsolation: boolean;
  defaultImage: string;
  privileged: boolean;
  device: string[];
  ulimit: string;
  shmSize: string;
  userns: string;
  containerMacAddress: string;
  pullPolicy: PullPolicy | '';
  containerEmulate: ContainerEmulate | '';
  umask: boolean;

  // Network
  network: string[];
  volume: string[];
  extraHost: string[];
  caFile: string;
  mountCache: boolean;

  // Services
  waitImage: string;
  waitForServicesTimeout: number | '';
  helperImage: string;

  // Performance
  concurrency: number | '';

  // Output
  timestamps: boolean;
  maxJobNamePadding: number | '';
  quiet: boolean;
  color: boolean;

  // Artifacts
  artifactsToSource: boolean;
  fetchIncludes: boolean;
  maximumIncludes: number | '';
  cleanup: boolean;

  // Schema
  jsonSchemaValidation: boolean;
  ignoreSchemaPaths: string[];

  // Registry
  registry: boolean;

  // Variables Settings
  variablesFile: string;
  remoteVariables: string[];
  unsetVariable: string[];
  ignorePredefinedVars: string;
  evaluateRuleChanges: boolean;

  // State / Paths
  stateDir: string;
  home: string;

  // Include Resolution
  rewriteProjectIncludes: boolean;
  gitlabToken: string;
}
