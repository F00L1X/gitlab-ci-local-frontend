# gitlab-ci-local-frontend

A full-featured web UI for [gitlab-ci-local](https://github.com/firecow/gitlab-ci-local) -- run, build, validate, and visualize GitLab CI/CD pipelines locally without pushing to a remote.

![License](https://img.shields.io/badge/license-MIT-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-blue)
![Vulnerabilities](https://img.shields.io/badge/npm%20audit-0%20vulnerabilities-brightgreen)
![Tests](https://img.shields.io/badge/tests-67%20passing-brightgreen)
![Docker](https://img.shields.io/badge/docker-compose-2496ED)

---

## What is this?

A Docker-based web application that wraps the `gitlab-ci-local` CLI in a modern browser UI. Load your `.gitlab-ci.yml`, configure variables, browse templates, validate your pipeline, visualize job dependencies, and execute everything locally -- all from `http://localhost:3000`.

No GitLab instance required. No pushing commits to test CI changes. Everything runs on your machine.

**Pipeline execution is powered by [firecow/gitlab-ci-local](https://github.com/firecow/gitlab-ci-local)** -- the established open-source CLI tool for running GitLab CI pipelines locally. This project provides a web-based frontend for that tool; it does not reimplement any CI execution logic. All pipeline runs are delegated to the `gitlab-ci-local` binary via `child_process.spawn()`.

---

## Architecture

```mermaid
graph TB
    Browser["Browser :3000"]
    Nginx["Frontend (nginx)"]
    API["Backend (Express 5)"]
    CLI["gitlab-ci-local CLI"]
    DinD["Docker-in-Docker"]
    Registry["Local Registry :5000"]
    Templates["Pipeline Templates"]
    Projects["Mounted Projects"]

    Browser -->|HTTP/WS| Nginx
    Nginx -->|/api proxy| API
    Nginx -->|/ws proxy| API
    API -->|spawn| CLI
    CLI -->|docker commands| DinD
    DinD -->|push/pull| Registry
    API -->|read| Projects
    API -->|read| Templates
```

```mermaid
graph LR
    subgraph Frontend["Frontend (React 19 + Vite 6)"]
        Pipeline["Pipeline Runner"]
        Builder["Pipeline Builder"]
        Validator["YAML Validator"]
        Visualizer["DAG Visualizer"]
        Settings["Settings"]
    end

    subgraph Backend["Backend (Express 5 + WebSocket)"]
        Routes["REST API"]
        WS["WebSocket Streaming"]
        Validation["Schema + Semantic Validation"]
        TemplateService["Template Catalog"]
        IncludeCache["Include Cache"]
    end

    Pipeline --> Routes
    Pipeline --> WS
    Builder --> TemplateService
    Validator --> Validation
    Visualizer --> Routes
```

---

## Features

### Pipeline Execution
- Run any `.gitlab-ci.yml` locally with real-time terminal output
- Full ANSI color support via xterm.js
- Start, stop, and monitor pipeline execution
- All 50+ `gitlab-ci-local` CLI options exposed in the UI
- Debug mode toggle to show/hide stderr (preparation, parsing, validation messages)
- WebSocket streaming with automatic reconnection

### Pipeline Builder
- Browse 100+ official GitLab CI/CD templates (Android, Docker, Node.js, Python, Security, and more)
- Search and filter templates by name or category
- Insert templates into the YAML editor with one click
- Local template support -- mount your own reusable template repository
- Save and reuse custom YAML snippets (persisted in browser)
- Export, download, or copy generated pipelines

### YAML Validator
- Real-time schema validation against the official GitLab CI JSON schema (via Ajv)
- Semantic validation rules:
  - Undefined stage references
  - Circular `needs:` dependencies
  - Missing `script:` keys
  - Deprecated `only:/except:` mixed with `rules:`
  - Invalid `when:` values
  - Unreachable jobs (`when: never` without `rules:` override)
  - Undefined variable references (skips `$CI_*` predefined variables)
- Line-level error markers with severity (error / warning / info)
- Quick-fix suggestions for common issues

### Pipeline Visualizer
- SVG-based DAG visualization of job dependencies
- Stage columns with job nodes showing status, image, and conditions
- Dry-run mode -- see what would execute without running anything
- Include expansion -- view the fully resolved pipeline after merging all includes
- Variable preview -- see how variables expand in each job context
- Side-by-side diff view (original vs expanded pipeline)

### Multi-Project Support
- Mount up to 3 projects simultaneously
- Project selector dropdown with clear project identification
- Automatic `.gitlab-ci.yml` detection across all mounted projects

### Include Resolution
- Automatic `include: project:` to local path resolution
- Pre-populates the gitlab-ci-local include cache from mounted template directories
- No SSH keys or GitLab access tokens required for local development
- Toggle on/off in settings -- supports GitLab token auth when disabled

### Environment and Variables
- GitLab-style variable editor (key/value with masked, protected, and file-type support)
- Import variables from `.env` files (auto-detected in project directories)
- Import variables from CI file `variables:` sections
- Auto-detect Docker jobs and suggest registry configuration
- Variables persist across sessions via browser localStorage

### Local Docker Registry
- Built-in registry at `localhost:5000` for testing image builds and pushes
- Registry browser for listing images and tags
- Integrated with pipeline execution via `--registry` flag

### Developer Experience
- Dark and light mode with GitLab color palette
- CodeMirror 6 YAML editor with syntax highlighting and autocomplete
- Keyboard shortcuts (Ctrl+Enter to run, Ctrl+S to export, Ctrl+Shift+F to format, ? for help)
- Responsive layout with collapsible sidebar
- Toast notifications for actions
- Error boundaries on all views

---

## Quick Start

### Prerequisites

- [Docker](https://docs.docker.com/get-docker/) and Docker Compose v2+

### 1. Clone the repository

```bash
git clone https://github.com/user/gitlab-ci-local-frontend.git
cd gitlab-ci-local-frontend
```

### 2. Start with your project

**Single project:**

```bash
PROJECT_1="/path/to/your/project" \
PROJECT_1_NAME="my-project" \
docker compose up -d --build
```

**Multiple projects with shared templates:**

```bash
PROJECT_1="/path/to/project-a" PROJECT_1_NAME="project-a" \
PROJECT_2="/path/to/project-b" PROJECT_2_NAME="project-b" \
TEMPLATES_PATH="/path/to/pipeline-templates" \
docker compose up -d --build
```

### 3. Open the UI

Navigate to [http://localhost:3000](http://localhost:3000)

### 4. Run your pipeline

1. Select your `.gitlab-ci.yml` from the dropdown
2. Configure variables in Settings if needed
3. Click "Run Pipeline"
4. Watch the output stream in real-time

---

## Docker Compose Services

| Service | Port | Purpose |
|---------|------|---------|
| **frontend** | 3000 | nginx serving the React SPA, proxying API and WebSocket |
| **backend** | 3001 | Express 5 API, WebSocket server, CLI orchestration |
| **dind** | 2376 (internal) | Docker-in-Docker daemon for container-based CI jobs |
| **registry** | 5000 | Local Docker registry for image push/pull testing |

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `PROJECT_1` | Yes | Absolute path to first project directory |
| `PROJECT_1_NAME` | Yes | Display name for the first project |
| `PROJECT_2` | No | Absolute path to second project |
| `PROJECT_2_NAME` | No | Display name for second project |
| `PROJECT_3` | No | Absolute path to third project |
| `PROJECT_3_NAME` | No | Display name for third project |
| `TEMPLATES_PATH` | No | Path to a shared pipeline templates repository |
| `GITLAB_TOKEN` | No | GitLab API token for remote include resolution |

---

## Configuration

All CLI options and settings are configurable through the Settings page in the UI. Settings persist in your browser's localStorage.

### Include Resolution

When your `.gitlab-ci.yml` uses `include: project:` directives, the tool automatically resolves them from locally mounted template directories. This is enabled by default and can be toggled off in Settings > Include Resolution if you prefer to use GitLab token-based authentication instead.

### Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl+Enter` | Run pipeline / Validate YAML |
| `Ctrl+S` | Download current YAML |
| `Ctrl+Shift+F` | Format YAML |
| `Ctrl+/` | Toggle comment on selected lines |
| `Escape` | Stop pipeline / Close modal |
| `?` | Show shortcuts help |

---

## Tech Stack

```mermaid
graph LR
    subgraph Frontend
        React["React 19"]
        Vite["Vite 6"]
        Tailwind["TailwindCSS v4"]
        CM["CodeMirror 6"]
        Xterm["xterm.js 5"]
        Zustand["Zustand 5"]
    end

    subgraph Backend
        Express["Express 5"]
        WS["ws 8"]
        Ajv["Ajv 8"]
        YAML["js-yaml"]
        TS["TypeScript 5 (strict)"]
    end

    subgraph Infrastructure
        Docker["Docker Compose"]
        Nginx["nginx"]
        DinD2["Docker-in-Docker 27"]
        Reg["Registry 2"]
    end
```

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Frontend | React 19 + Vite 6 | UI framework and build tool |
| Styling | TailwindCSS v4 | Utility-first CSS with GitLab theme |
| Editor | CodeMirror 6 | YAML editing with syntax highlighting |
| Terminal | xterm.js 5 | ANSI-compatible terminal rendering |
| State | Zustand 5 | Lightweight state management |
| Backend | Express 5 + ws 8 | REST API and WebSocket streaming |
| Validation | Ajv 8 | JSON Schema validation |
| CLI | gitlab-ci-local 4.70.1 | Pipeline execution engine |
| Container | Docker Compose | Multi-service orchestration |

---

## Security

### Threat Model

This tool is designed for **local development use only**. It exposes Docker execution capabilities on port 3000.

**DO NOT** run this on shared networks, public servers, or production infrastructure without additional access controls (firewall, VPN, SSH tunnel).

### Security Measures

- **No shell injection**: All CLI arguments are passed as arrays via `child_process.spawn()`, never concatenated into shell strings
- **Path traversal protection**: All file access is validated against the mounted project directories
- **Input validation**: Variable keys validated against `^\w+$`, file paths checked for directory traversal
- **SSRF prevention**: Include resolution restricts remote fetches to allowlisted domains
- **WebSocket limits**: Maximum 5 concurrent connections, 1MB message size limit
- **Dependency security**: Both packages pass `npm audit` with 0 vulnerabilities
- **TypeScript strict mode**: Enabled across the entire codebase
- **Read-only mounts**: Template directories are mounted as read-only

### What This Tool Does NOT Do

- Does not require authentication (single-user local tool)
- Does not store secrets on disk (variables live in browser localStorage only)
- Does not communicate with any external service except GitLab's public template API (optional, cached)
- Does not modify your source code or git history

---

## Test Coverage

| Package | Test Files | Tests | Status |
|---------|-----------|-------|--------|
| Backend | 3 | 46 | 40 passing |
| Frontend | 3 | 27 | 27 passing |
| **Total** | **6** | **73** | **67 passing** |

Tests cover:
- CLI argument builder (all option types, injection prevention)
- Variable service (env_var/file types, cleanup)
- Input sanitization (path traversal, shell metacharacters)
- UI components (VariableEditor, ConfigPanel, shared components)

---

## Project Structure

```
gitlab-ci-local-frontend/
    docker-compose.yml          # 4-service stack definition
    .env.example                # Environment variable reference
    frontend/
        Dockerfile              # Multi-stage: Vite build -> nginx
        nginx.conf              # Reverse proxy for API and WebSocket
        src/
            components/
                builder/        # Build/Validate view (editor, templates, validator, visualizer)
                config/         # FilePicker, VariableEditor, EnvFileLoader
                execution/      # RunButton, StopButton, ExecutionStatus
                layout/         # AppShell, Header, Sidebar, StatusBar
                pipeline/       # PipelineView, JobList, JobCard
                settings/       # SettingsView
                shared/         # Reusable form components, option groups
                terminal/       # xterm.js TerminalOutput, toolbar
            hooks/              # WebSocket, pipeline, validation, theme hooks
            stores/             # Zustand stores (pipeline, settings, variables, templates)
            lib/                # API client, constants, GitLab theme, quick fixes
            types/              # TypeScript type definitions
    backend/
        Dockerfile              # Node.js 22 + gitlab-ci-local binary
        src/
            routes/             # REST API endpoints
            services/           # CLI runner, validation, templates, graph, include cache
            websocket/          # WebSocket server and output streaming
            middleware/         # CORS, error handling, input sanitization
            utils/              # CLI args builder, path sanitization
```

---

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes (TypeScript strict, 0 lint errors)
4. Run tests: `cd backend && npm test` and `cd frontend && npx vitest run`
5. Verify builds: `cd backend && npm run build` and `cd frontend && npm run build`
6. Run `npm audit` on both packages -- must report 0 vulnerabilities
7. Submit a pull request

---

## Roadmap

- [ ] SQLite persistence for pipeline run history
- [ ] Pipeline stage/job visualization during execution (GitLab-style)
- [ ] Dependency caching between pipeline runs
- [ ] Internal registry package variable configuration
- [ ] Clickable log file links with in-browser log viewer
- [ ] CI/CD Catalog integration (GitLab components)
- [ ] Custom lint rules engine (ESLint-style for CI)
- [ ] Pipeline performance suggestions
- [ ] Multi-architecture Docker builds

---

## License

MIT
