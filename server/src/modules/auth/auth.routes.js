import { Router } from 'express';
import { validate } from '../../middlewares/validate.js';
import { verifyToken } from '../../middlewares/verifyToken.js';
import { credentialsLimiter } from '../../middlewares/rateLimiter.js';
import { loginSchema, registerSchema } from './auth.validation.js';
import * as authController from './auth.controller.js';

const router = Router();

router.post('/register', credentialsLimiter, validate(registerSchema), authController.register);
router.post('/login', credentialsLimiter, validate(loginSchema), authController.login);
router.post('/refresh', authController.refresh);
router.post('/logout', authController.logout);
router.post('/logout-all', verifyToken, authController.logoutAll);
router.get('/me', verifyToken, authController.getMe);

export default router;
