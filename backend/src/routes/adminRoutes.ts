import { Router } from 'express';
import { authenticateToken, authorizeAdmin } from '../middleware/authMiddleware.js';
import * as adminController from '../controllers/adminController.js';

const router = Router();

router.use(authenticateToken);
router.use(authorizeAdmin as any);

router.get('/stats', adminController.getDashboardStats);
router.get('/users', adminController.getAllUsers);

export default router;
