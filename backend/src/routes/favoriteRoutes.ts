import { Router } from 'express';
import { authenticateToken } from '../middleware/authMiddleware.js';
import * as favoriteController from '../controllers/favoriteController.js';
import { validateRequest, toggleFavoriteSchema } from '../middleware/validateMiddleware.js';

const router = Router();

router.use(authenticateToken);

router.get('/', favoriteController.getFavorites);
router.post('/toggle', validateRequest(toggleFavoriteSchema), favoriteController.toggleFavorite);

export default router;
