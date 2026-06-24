import express from 'express';
import cors from 'cors';
import { config } from './config/env';
import { errorHandler } from './middleware/errorHandler';

// Route imports
import authRoutes from './modules/auth/auth.routes';
import tasksRoutes from './modules/tasks/tasks.routes';
import integrationsRoutes from './modules/integrations/integrations.routes';
import analyticsRoutes from './modules/analytics/analytics.routes';
import briefRoutes from './modules/brief/brief.routes';
import syncRoutes from './modules/sync/sync.routes';

const app = express();

// Global middleware
app.use(cors({ origin: config.corsOrigin, credentials: true }));
app.use(express.json());

// Health check (no auth required)
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', message: 'AI Work Command Center API is running', timestamp: new Date().toISOString() });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/tasks', tasksRoutes);
app.use('/api/integrations', integrationsRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/brief', briefRoutes);
app.use('/api/sync', syncRoutes);

// Global error handler
app.use(errorHandler);

// Start server
app.listen(config.port, () => {
  console.log(`\n🚀 AI Work Command Center API running on http://localhost:${config.port}`);
  console.log(`📊 Health check: http://localhost:${config.port}/health`);
  console.log(`🤖 AI Service expected at: ${config.aiServiceUrl}\n`);
});

export default app;
