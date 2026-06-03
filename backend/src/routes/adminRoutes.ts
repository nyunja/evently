import { Router } from 'express';
import { authenticateToken, authorizeAdmin } from '../middleware/authMiddleware.js';
import * as adminController from '../controllers/adminController.js';
import { validateRequest, verifyAndCheckInSchema } from '../middleware/validateMiddleware.js';

const router = Router();

router.use(authenticateToken);
router.use(authorizeAdmin as any);

router.get('/stats', adminController.getDashboardStats);
router.get('/users', adminController.getAllUsers);
router.post('/check-in', validateRequest(verifyAndCheckInSchema), adminController.verifyAndCheckIn);

export default router;
