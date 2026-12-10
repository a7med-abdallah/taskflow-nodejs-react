import mongoose from 'mongoose';
import { env } from './env.js';
import { logger } from './logger.js';

// Only allow querying on fields defined in the schema.
mongoose.set('strictQuery', true);

export async function connectDB() {
  const conn = await mongoose.connect(env.MONGODB_URI);
  logger.info(`MongoDB connected: ${conn.connection.host}`);
  return conn;
}

export async function disconnectDB() {
  await mongoose.connection.close();
  logger.info('MongoDB connection closed');
}

export function isDbConnected() {
  return mongoose.connection.readyState === 1;
}
