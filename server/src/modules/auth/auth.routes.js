import { Router } from 'express';
import { validate } from '../../middlewares/validate.js';
import { protect } from '../../middlewares/protect.js';
import { loginSchema, registerSchema } from './auth.validation.js';
import * as authController from './auth.controller.js';

const router = Router();

router.post('/register', validate(registerSchema), authController.register);
router.post('/login', validate(loginSchema), authController.login);
router.post('/refresh', authController.refresh);
router.post('/logout', authController.logout);
router.get('/me', protect, authController.getMe);

export default router;
