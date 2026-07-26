/**
 * -------------------------------------------------------
 * File: database.ts
 *
 * Purpose:
 * Initializes and manages the MongoDB connection using Mongoose.
 *
 * Responsibilities:
 * - Establish robust connection to MongoDB with retry/pool strategies
 * - Export global connection instance and health-check utilities
 * -------------------------------------------------------
 */
import mongoose, { Connection } from 'mongoose';

/**
 * Connects to MongoDB using environment variables and global pool settings.
 * 
 * @returns {Promise<Connection>} The active Mongoose connection object.
 * @throws {Error} If connection string is missing or connection fails.
 */
const connectDB = async (): Promise<Connection> => {
  const uri = process.env.MONGODB_URI;
  
  if (!uri) {
    throw new Error(
      'MONGODB_URI is missing in environment variables. Please configure your .env file correctly.'
    );
  }

  try {
    // Default connection settings optimized for scaling
    const options: mongoose.ConnectOptions = {
      maxPoolSize: 10,
      minPoolSize: 5,
      serverSelectionTimeoutMS: 20000,
      socketTimeoutMS: 45000,
      autoCreate: false,
      bufferCommands: true,
    };

    await mongoose.connect(uri as string, options);
    console.log(`✅ Connected to MongoDB Database`);
    return mongoose.connection;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown Database Connection Error';
    console.error('❌ Failed to connect to MongoDB:', errorMessage);
    throw new Error('Database connection failed. Please check environment variables and network status.');
  }
};

// ---------------------------
// Global Connection Helpers
// ---------------------------

/**
 * Wrapper to fetch the active mongoose connection.
 */
export const getMongooseConnection = async () => {
  return await connectDB();
};

/**
 * Performs a fast health-check ping to the database.
 * 
 * @returns {Promise<boolean>} True if database responds to ping.
 */
export const isConnectionActive = async (): Promise<boolean> => {
  try {
    const db = mongoose.connection.db;
    if (!db) return false;
    await db.admin().serverStatus();
    return true;
  } catch {
    console.warn('Database connection check failed');
    return false;
  }
};

export default connectDB;
