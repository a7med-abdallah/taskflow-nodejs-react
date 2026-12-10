import pino from 'pino';
import { env } from './env.js';

const LEVELS = {
  production: 'info',
  development: 'debug',
  test: 'silent',
};

export const logger = pino({
  level: LEVELS[env.NODE_ENV],
  redact: ['req.headers.authorization', 'req.headers.cookie', 'res.headers["set-cookie"]'],
  transport:
    env.NODE_ENV === 'development'
      ? {
          target: 'pino-pretty',
          options: {
            colorize: true,
            translateTime: 'SYS:standard',
            ignore: 'pid,hostname',
          },
        }
      : undefined,
});
