/**
 * -------------------------------------------------------
 * File: socket.socketHandler.ts
 *
 * Purpose:
 * Core websocket listener definitions.
 *
 * Responsibilities:
 * - Authenticate incoming socket handshakes using JWT
 * - Map users to specific socket rooms for targeted broadcasts (projects, workspaces)
 * -------------------------------------------------------
 */
import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { jwtConfig } from '../config/jwt.config';

/**
 * Registers Socket.IO event handlers.
 * Called once during app bootstrap with the IO server instance.
 */
export function registerSocketHandlers(io: Server): void {
  // Auth middleware for socket connections
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token as string | undefined;
    if (!token) return next(new Error('Authentication required'));

    try {
      const payload = jwt.verify(token, jwtConfig.accessTokenSecret) as { id: string };
      (socket as any).userId = payload.id;
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket: Socket) => {
    const userId = (socket as any).userId as string;

    socket.join(`user:${userId}`);

    socket.on('join:workspace', (workspaceId: string) => {
      socket.join(`workspace:${workspaceId}`);
    });

    socket.on('leave:workspace', (workspaceId: string) => {
      socket.leave(`workspace:${workspaceId}`);
    });

    socket.on('join:project', (projectId: string) => {
      socket.join(`project:${projectId}`);
    });

    socket.on('leave:project', (projectId: string) => {
      socket.leave(`project:${projectId}`);
    });
  });
}
