import { Router } from 'express';
import { AuthController } from '../controllers/authController.js';
import { authenticateToken } from '../middleware/authMiddleware.js';
import { validateRequest, registerSchema, loginSchema, refreshSchema, logoutSchema } from '../middleware/validateMiddleware.js';

const router = Router();

router.post('/register', validateRequest(registerSchema), AuthController.register);
router.post('/login', validateRequest(loginSchema), AuthController.login);
router.post('/refresh', validateRequest(refreshSchema), AuthController.refresh);
router.post('/logout', validateRequest(logoutSchema), AuthController.logout);
router.get('/me', authenticateToken as any, AuthController.me);

export default router;
