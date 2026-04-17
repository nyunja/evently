import { Router } from 'express';
import { authenticateToken } from '../middleware/authMiddleware.js';
import * as favoriteController from '../controllers/favoriteController.js';

const router = Router();

router.use(authenticateToken);

router.get('/', favoriteController.getFavorites);
router.post('/toggle', favoriteController.toggleFavorite);

export default router;
