import { Router } from 'express';
import { authenticateToken } from '../middleware/authMiddleware.js';
import * as userController from '../controllers/userController.js';

const router = Router();

router.use(authenticateToken);

router.get('/profile', userController.getProfile);
router.patch('/profile', userController.updateProfile);
router.post('/topup', userController.topupBalance);

export default router;
