export const config = {
  port: parseInt(process.env.PORT ?? '3001', 10),
  dockerHost: process.env.DOCKER_HOST ?? '',
  projectDir: process.env.PROJECT_DIR ?? process.env.PROJECTS_DIR ?? '/projects',
  projectsDir: process.env.PROJECTS_DIR ?? '/projects',
  frontendOrigin: process.env.FRONTEND_ORIGIN ?? 'http://localhost:5173',
  cliPath: process.env.CLI_PATH ?? 'gitlab-ci-local',
  gitlabToken: process.env.GITLAB_TOKEN ?? '',
  maxConnections: 5,
  maxMessageSize: 1024 * 1024, // 1MB
  sigkillTimeoutMs: 10_000,
} as const;
