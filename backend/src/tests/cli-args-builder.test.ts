import { describe, it, expect, beforeEach } from 'vitest';
import { buildCliArgs } from '../utils/cli-args-builder.js';
import type { PipelineRunRequest } from '../utils/cli-args-builder.js';

function baseReq(overrides: Partial<PipelineRunRequest> = {}): PipelineRunRequest {
  return {
    file: '.gitlab-ci.yml',
    cwd: '/project',
    options: {},
    ...overrides,
  };
}

describe('buildCliArgs', () => {
  describe('file flag', () => {
    it('always includes --file', () => {
      const args = buildCliArgs(baseReq({ file: 'ci/build.yml' }), new Map());
      expect(args).toContain('--file');
      expect(args[args.indexOf('--file') + 1]).toBe('ci/build.yml');
    });
  });

  describe('color forcing', () => {
    it('forces --color true by default', () => {
      const args = buildCliArgs(baseReq(), new Map());
      const idx = args.indexOf('--color');
      expect(idx).toBeGreaterThan(-1);
      expect(args[idx + 1]).toBe('true');
    });

    it('passes --color false when color is false', () => {
      const args = buildCliArgs(baseReq({ options: { color: false } }), new Map());
      const idx = args.indexOf('--color');
      expect(args[idx + 1]).toBe('false');
    });
  });

  describe('job selection', () => {
    it('adds positional job names', () => {
      const args = buildCliArgs(baseReq({ jobs: ['build', 'test'] }), new Map());
      expect(args).toContain('build');
      expect(args).toContain('test');
    });

    it('adds --manual for each manual job', () => {
      const args = buildCliArgs(baseReq({ manual: ['deploy'] }), new Map());
      const idx = args.indexOf('--manual');
      expect(idx).toBeGreaterThan(-1);
      expect(args[idx + 1]).toBe('deploy');
    });

    it('adds --stage when specified', () => {
      const args = buildCliArgs(baseReq({ stage: 'build' }), new Map());
      expect(args).toContain('--stage');
      expect(args[args.indexOf('--stage') + 1]).toBe('build');
    });

    it('adds --needs when true', () => {
      const args = buildCliArgs(baseReq({ options: { needs: true } }), new Map());
      expect(args).toContain('--needs');
    });

    it('does not add --needs when false', () => {
      const args = buildCliArgs(baseReq({ options: { needs: false } }), new Map());
      expect(args).not.toContain('--needs');
    });

    it('adds --only-needs when true', () => {
      const args = buildCliArgs(baseReq({ options: { onlyNeeds: true } }), new Map());
      expect(args).toContain('--only-needs');
    });
  });

  describe('variables', () => {
    it('adds --variable KEY=VALUE for env_var type', () => {
      const vars = new Map([['MY_VAR', 'hello']]);
      const args = buildCliArgs(baseReq(), vars);
      expect(args).toContain('--variable');
      expect(args).toContain('MY_VAR=hello');
    });

    it('adds --variable KEY=/tmp/path for file type (pre-resolved)', () => {
      const vars = new Map([['MY_FILE', '/tmp/gcl-vars/run123/MY_FILE']]);
      const args = buildCliArgs(baseReq(), vars);
      expect(args).toContain('MY_FILE=/tmp/gcl-vars/run123/MY_FILE');
    });

    it('throws on invalid variable key', () => {
      const vars = new Map([['bad-key!', 'value']]);
      expect(() => buildCliArgs(baseReq(), vars)).toThrow('Invalid variable key');
    });

    it('throws on shell-injection attempt in key', () => {
      const vars = new Map([['KEY;rm -rf /', 'value']]);
      expect(() => buildCliArgs(baseReq(), vars)).toThrow('Invalid variable key');
    });
  });

  describe('container options', () => {
    it('adds --container-executable', () => {
      const args = buildCliArgs(baseReq({ options: { containerExecutable: 'podman' } }), new Map());
      expect(args).toContain('--container-executable');
      expect(args[args.indexOf('--container-executable') + 1]).toBe('podman');
    });

    it('adds --privileged when true', () => {
      const args = buildCliArgs(baseReq({ options: { privileged: true } }), new Map());
      expect(args).toContain('--privileged');
    });

    it('adds --default-image', () => {
      const args = buildCliArgs(baseReq({ options: { defaultImage: 'alpine:3.18' } }), new Map());
      expect(args).toContain('--default-image');
      expect(args[args.indexOf('--default-image') + 1]).toBe('alpine:3.18');
    });

    it('adds --pull-policy', () => {
      const args = buildCliArgs(baseReq({ options: { pullPolicy: 'always' } }), new Map());
      expect(args).toContain('--pull-policy');
      expect(args[args.indexOf('--pull-policy') + 1]).toBe('always');
    });

    it('adds multiple --device entries', () => {
      const args = buildCliArgs(baseReq({ options: { device: ['/dev/dri', '/dev/kvm'] } }), new Map());
      const indices = args.reduce<number[]>((acc, a, i) => (a === '--device' ? [...acc, i] : acc), []);
      expect(indices).toHaveLength(2);
      expect(args[indices[0] + 1]).toBe('/dev/dri');
      expect(args[indices[1] + 1]).toBe('/dev/kvm');
    });
  });

  describe('network options', () => {
    it('adds multiple --network entries', () => {
      const args = buildCliArgs(baseReq({ options: { network: ['host', 'mynet'] } }), new Map());
      const indices = args.reduce<number[]>((acc, a, i) => (a === '--network' ? [...acc, i] : acc), []);
      expect(indices).toHaveLength(2);
    });

    it('adds multiple --volume entries', () => {
      const args = buildCliArgs(baseReq({ options: { volume: ['/a:/b', '/c:/d'] } }), new Map());
      const indices = args.reduce<number[]>((acc, a, i) => (a === '--volume' ? [...acc, i] : acc), []);
      expect(indices).toHaveLength(2);
    });

    it('adds --mount-cache when true', () => {
      const args = buildCliArgs(baseReq({ options: { mountCache: true } }), new Map());
      expect(args).toContain('--mount-cache');
    });
  });

  describe('output options', () => {
    it('adds --timestamps when true', () => {
      const args = buildCliArgs(baseReq({ options: { timestamps: true } }), new Map());
      expect(args).toContain('--timestamps');
    });

    it('adds --quiet when true', () => {
      const args = buildCliArgs(baseReq({ options: { quiet: true } }), new Map());
      expect(args).toContain('--quiet');
    });

    it('adds --concurrency with value', () => {
      const args = buildCliArgs(baseReq({ options: { concurrency: 4 } }), new Map());
      expect(args).toContain('--concurrency');
      expect(args[args.indexOf('--concurrency') + 1]).toBe('4');
    });

    it('adds --max-job-name-padding with value', () => {
      const args = buildCliArgs(baseReq({ options: { maxJobNamePadding: 20 } }), new Map());
      expect(args).toContain('--max-job-name-padding');
      expect(args[args.indexOf('--max-job-name-padding') + 1]).toBe('20');
    });
  });

  describe('state options', () => {
    it('adds --state-dir', () => {
      const args = buildCliArgs(baseReq({ options: { stateDir: '.gcl-state' } }), new Map());
      expect(args).toContain('--state-dir');
      expect(args[args.indexOf('--state-dir') + 1]).toBe('.gcl-state');
    });

    it('adds --home', () => {
      const args = buildCliArgs(baseReq({ options: { home: '/custom/home' } }), new Map());
      expect(args).toContain('--home');
      expect(args[args.indexOf('--home') + 1]).toBe('/custom/home');
    });
  });

  describe('no extra flags for defaults', () => {
    it('produces minimal args for empty request', () => {
      const args = buildCliArgs(baseReq(), new Map());
      // Only --file and --color should be present
      expect(args).toHaveLength(4); // --file .gitlab-ci.yml --color true
    });
  });
});
