import express from 'express';
import { initiateSTKPush, mpesaCallback } from '../controllers/mpesaController.js';
import { authenticateToken } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/stkpush', authenticateToken, initiateSTKPush);
router.post('/callback', mpesaCallback);

export default router;
