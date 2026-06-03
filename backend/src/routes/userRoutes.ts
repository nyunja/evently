import { Router } from 'express';
import { authenticateToken } from '../middleware/authMiddleware.js';
import * as userController from '../controllers/userController.js';
import { validateRequest, updateProfileSchema, topupBalanceSchema } from '../middleware/validateMiddleware.js';

const router = Router();

router.use(authenticateToken);

router.get('/profile', userController.getProfile);
router.patch('/profile', validateRequest(updateProfileSchema), userController.updateProfile);
router.post('/topup', validateRequest(topupBalanceSchema), userController.topupBalance);

export default router;
