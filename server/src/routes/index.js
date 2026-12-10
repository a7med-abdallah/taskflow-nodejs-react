import { Router } from 'express';
import { isDbConnected } from '../config/db.js';
import { authLimiter } from '../middlewares/rateLimiter.js';
import { sendSuccess } from '../utils/response.js';
import authRoutes from '../modules/auth/auth.routes.js';

const router = Router();

router.get('/v1/health', (_req, res) => {
  sendSuccess(res, {
    status: 'ok',
    db: isDbConnected() ? 'up' : 'down',
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

router.use('/v1/auth', authLimiter, authRoutes);

export default router;
