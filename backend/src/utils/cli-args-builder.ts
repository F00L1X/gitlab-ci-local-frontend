import { validateVariableKey } from './sanitize.js';
import { config } from '../config.js';

export interface PipelineRunRequest {
  file: string;
  cwd: string;
  jobs?: string[];
  manual?: string[];
  stage?: string;
  variables?: Array<{
    key: string;
    value: string;
    type: 'env_var' | 'file';
    masked: boolean;
    protected: boolean;
  }>;
  options: {
    needs?: boolean;
    onlyNeeds?: boolean;
    concurrency?: number;
    containerExecutable?: string;
    forceShellExecutor?: boolean;
    shellExecutorNoImage?: boolean;
    shellIsolation?: boolean;
    defaultImage?: string;
    privileged?: boolean;
    device?: string[];
    ulimit?: number;
    shmSize?: string;
    userns?: string;
    containerMacAddress?: string;
    pullPolicy?: string;
    network?: string[];
    volume?: string[];
    extraHost?: string[];
    caFile?: string;
    mountCache?: boolean;
    waitImage?: string;
    waitForServicesTimeout?: number;
    helperImage?: string;
    containerEmulate?: string;
    timestamps?: boolean;
    maxJobNamePadding?: number;
    quiet?: boolean;
    color?: boolean;
    artifactsToSource?: boolean;
    fetchIncludes?: boolean;
    maximumIncludes?: number;
    cleanup?: boolean;
    jsonSchemaValidation?: boolean;
    ignoreSchemaPaths?: string[];
    ignorePredefinedVars?: string;
    evaluateRuleChanges?: boolean;
    remoteVariables?: string[];
    variablesFile?: string;
    stateDir?: string;
    home?: string;
    registry?: boolean;
    umask?: boolean;
    validateDependencyChain?: boolean;
    rewriteProjectIncludes?: boolean;
    gitlabToken?: string;
  };
}

/**
 * Builds a safe argv array for gitlab-ci-local from a PipelineRunRequest.
 * Never uses shell string concatenation — always argv arrays.
 */
export function buildCliArgs(
  req: PipelineRunRequest,
  resolvedVars: Map<string, string>,
): string[] {
  const args: string[] = [];

  // File
  args.push('--file', req.file);

  // Color: always explicit — spawn() creates non-TTY pipe, chalk auto-disables
  const colorEnabled = req.options.color !== false;
  args.push('--color', colorEnabled ? 'true' : 'false');

  // Job selection
  if (req.jobs && req.jobs.length > 0) {
    for (const job of req.jobs) {
      args.push(job);
    }
  }

  if (req.manual && req.manual.length > 0) {
    for (const job of req.manual) {
      args.push('--manual', job);
    }
  }

  if (req.stage) {
    args.push('--stage', req.stage);
  }

  // Variables
  for (const [key, value] of resolvedVars.entries()) {
    validateVariableKey(key);
    args.push('--variable', `${key}=${value}`);
  }

  const o = req.options;

  // Boolean flags
  if (o.needs === true) args.push('--needs');
  if (o.onlyNeeds === true) args.push('--only-needs');
  if (o.forceShellExecutor === true) args.push('--force-shell-executor');
  if (o.shellExecutorNoImage === true) args.push('--shell-executor-no-image');
  if (o.shellIsolation === true) args.push('--shell-isolation');
  if (o.privileged === true) args.push('--privileged');
  if (o.mountCache === true) args.push('--mount-cache');
  if (o.timestamps === true) args.push('--timestamps');
  if (o.quiet === true) args.push('--quiet');
  if (o.artifactsToSource === true) args.push('--artifacts-to-source');
  if (o.fetchIncludes === true) args.push('--fetch-includes');
  if (o.cleanup === true) args.push('--cleanup');
  if (o.jsonSchemaValidation === true) args.push('--json-schema-validation');
  if (o.evaluateRuleChanges === true) args.push('--evaluate-rule-changes');
  if (o.registry === true) args.push('--registry');
  if (o.umask === true) args.push('--umask');
  if (o.validateDependencyChain === true) args.push('--validate-dependency-chain');

  // String options
  if (o.containerExecutable) args.push('--container-executable', o.containerExecutable);
  if (o.defaultImage) args.push('--default-image', o.defaultImage);
  if (o.shmSize) args.push('--shm-size', o.shmSize);
  if (o.userns) args.push('--userns', o.userns);
  if (o.containerMacAddress) args.push('--container-mac-address', o.containerMacAddress);
  if (o.pullPolicy) args.push('--pull-policy', o.pullPolicy);
  if (o.caFile) args.push('--ca-file', o.caFile);
  if (o.waitImage) args.push('--wait-image', o.waitImage);
  if (o.helperImage) args.push('--helper-image', o.helperImage);
  if (o.containerEmulate) args.push('--container-emulate', o.containerEmulate);
  if (o.ignorePredefinedVars) args.push('--ignore-predefined-vars', o.ignorePredefinedVars);
  if (o.variablesFile) args.push('--variables-file', o.variablesFile);
  if (o.stateDir) args.push('--state-dir', o.stateDir);
  if (o.home) args.push('--home', o.home);

  // Numeric options
  if (o.concurrency !== undefined) args.push('--concurrency', String(o.concurrency));
  if (o.ulimit !== undefined) args.push('--ulimit', String(o.ulimit));
  if (o.waitForServicesTimeout !== undefined) args.push('--wait-for-services-timeout', String(o.waitForServicesTimeout));
  if (o.maxJobNamePadding !== undefined) args.push('--max-job-name-padding', String(o.maxJobNamePadding));
  args.push('--maximum-includes', String(o.maximumIncludes || 150));

  // Array options
  if (o.device) {
    for (const d of o.device) args.push('--device', d);
  }
  if (o.network) {
    for (const n of o.network) args.push('--network', n);
  }
  if (o.volume) {
    for (const v of o.volume) args.push('--volume', v);
  }
  if (o.extraHost) {
    for (const h of o.extraHost) args.push('--extra-host', h);
  }
  if (o.ignoreSchemaPaths) {
    for (const p of o.ignoreSchemaPaths) args.push('--ignore-schema-paths', p);
  }
  if (o.remoteVariables) {
    for (const rv of o.remoteVariables) args.push('--remote-variables', rv);
  }

  // GitLab token — per-request override takes precedence over config default
  const gitlabToken = o.gitlabToken ?? config.gitlabToken;
  if (gitlabToken) {
    args.push('--variable', `GITLAB_TOKEN=${gitlabToken}`);
  }

  return args;
}
