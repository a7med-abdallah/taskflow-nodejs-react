import http from 'http';
import app from './app.js';
import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import { logger } from './config/logger.js';
import { initSocket } from './sockets/index.js';

async function bootstrap() {
  await connectDB();

  const httpServer = http.createServer(app);
  initSocket(httpServer);

  httpServer.listen(env.PORT, () => {
    logger.info(`TaskFlow server running on http://localhost:${env.PORT} (${env.NODE_ENV})`);
  });
}

bootstrap();
