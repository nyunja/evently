import express from 'express';
import { initiateSTKPush, mpesaCallback } from '../controllers/mpesaController.js';
import { authenticateToken } from '../middleware/authMiddleware.js';
import { validateRequest, initiateSTKPushSchema } from '../middleware/validateMiddleware.js';

const router = express.Router();

router.post('/stkpush', authenticateToken, validateRequest(initiateSTKPushSchema), initiateSTKPush);
router.post('/callback', mpesaCallback);

export default router;
