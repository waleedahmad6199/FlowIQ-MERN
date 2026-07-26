/**
 * -------------------------------------------------------
 * File: main.ts
 *
 * Purpose:
 * Primary entry point for bootstrapping the backend application.
 *
 * Responsibilities:
 * - Establish database connections via Mongoose
 * - Create HTTP and Socket.IO servers
 * - Initialize background jobs (e.g., activity cleanup)
 * - Listen on the configured port
 * -------------------------------------------------------
 */
import 'dotenv/config';
import http from 'http';
import { Server as SocketServer } from 'socket.io';
import { createApp } from './index';
import connectDB from './config/database';
import { registerSocketHandlers } from './services/socket.socketHandler';
import { setIO } from './services/socket.io';
import logger from './utils/logger';

const PORT = Number(process.env.PORT ?? 5000);

async function bootstrap() {
  await connectDB();

  const app = createApp();
  const httpServer = http.createServer(app);

  const io = new SocketServer(httpServer, {
    cors: { origin: process.env.CORS_ORIGINS?.split(',') ?? ['*'] },
  });

  setIO(io);
  registerSocketHandlers(io);

  const { startActivityCleanup } = await import('./services/activity-cleanup.service');
  startActivityCleanup();

  httpServer.listen(PORT, () => {
    logger.info(`FlowIQ API running on port ${PORT} [${process.env.NODE_ENV ?? 'development'}]`);
  });
}

bootstrap().catch((err) => {
  logger.error('Failed to start server', { error: err.stack || err.message });
  process.exit(1);
});
