import { Router } from 'express';
import * as eventController from '../controllers/eventController.js';
import { authenticateToken, authorizeAdmin, optionalAuthenticate } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', optionalAuthenticate as any, eventController.getEvents);
router.get('/:id/recommended', eventController.getRecommendedEvents);
router.get('/:id', eventController.getEvent);
router.post('/', authenticateToken as any, eventController.addEvent);
router.put('/:id', authenticateToken as any, eventController.updateEvent as any);
router.delete('/:id', authenticateToken as any, eventController.deleteEvent as any);
router.patch('/:id/status', authenticateToken as any, authorizeAdmin as any, eventController.updateStatus as any);

export default router;
