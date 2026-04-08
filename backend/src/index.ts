import express from 'express';
import { createServer } from 'http';
import { corsMiddleware } from './middleware/cors.js';
import { inputSanitizer } from './middleware/input-sanitizer.js';
import { errorHandler } from './middleware/error-handler.js';
import { initWebSocketServer } from './websocket/ws-server.js';
import { cleanupOrphanProcesses } from './services/process-manager.js';
import healthRouter from './routes/health.js';
import filesRouter from './routes/files.js';
import envFilesRouter from './routes/env-files.js';
import variablesRouter from './routes/variables.js';
import jobsRouter from './routes/jobs.js';
import pipelineRouter from './routes/pipeline.js';
import validateRouter from './routes/validate.js';
import templatesRouter from './routes/templates.js';
import projectsRouter from './routes/projects.js';
import registryRouter from './routes/registry.js';
import { config } from './config.js';

const app = express();
const server = createServer(app);

// Middleware
app.use(corsMiddleware);
app.use(express.json({ limit: '2mb' }));
app.use(inputSanitizer);

// Routes
app.use('/api/health', healthRouter);
app.use('/api/files', filesRouter);
app.use('/api/env-files', envFilesRouter);
app.use('/api/variables', variablesRouter);
app.use('/api/jobs', jobsRouter);
app.use('/api/pipeline', pipelineRouter);
app.use('/api/validate', validateRouter);
app.use('/api/templates', templatesRouter);
app.use('/api/projects', projectsRouter);
app.use('/api/registry', registryRouter);

// Global error handler (must be last)
app.use(errorHandler);

// WebSocket
initWebSocketServer(server);

// Startup
cleanupOrphanProcesses();

server.listen(config.port, () => {
  console.log(`Backend listening on port ${config.port}`);
});
