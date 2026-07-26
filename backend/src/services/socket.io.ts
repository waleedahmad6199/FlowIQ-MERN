/**
 * -------------------------------------------------------
 * File: socket.io.ts
 *
 * Purpose:
 * Singleton registry for the global Socket.IO server instance.
 *
 * Responsibilities:
 * - Store the initialized Server reference for access across the application
 * - Throw errors if accessed before initialization
 * -------------------------------------------------------
 */
import { Server as SocketServer } from 'socket.io';

let io: SocketServer | null = null;

/**
 * Caches the active Socket.IO server instance.
 */
export function setIO(instance: SocketServer): void {
    io = instance;
}

/**
 * Retrieves the cached Socket.IO server instance.
 * @throws If called before `setIO` is invoked during bootstrap
 */
export function getIO(): SocketServer {
    if (!io) throw new Error('Socket.IO not initialized');
    return io;
}
