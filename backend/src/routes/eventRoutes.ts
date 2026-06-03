import { Router } from 'express';
import * as eventController from '../controllers/eventController.js';
import { authenticateToken, authorizeAdmin, optionalAuthenticate } from '../middleware/authMiddleware.js';
import {
  validateRequest,
  getEventsSchema,
  getRecommendedEventsSchema,
  getEventSchema,
  addEventSchema,
  updateEventSchema,
  deleteEventSchema,
  updateStatusSchema
} from '../middleware/validateMiddleware.js';

const router = Router();

router.get('/', optionalAuthenticate as any, validateRequest(getEventsSchema), eventController.getEvents);
router.get('/:id/recommended', validateRequest(getRecommendedEventsSchema), eventController.getRecommendedEvents);
router.get('/:id', validateRequest(getEventSchema), eventController.getEvent);
router.post('/', authenticateToken as any, validateRequest(addEventSchema), eventController.addEvent);
router.put('/:id', authenticateToken as any, validateRequest(updateEventSchema), eventController.updateEvent as any);
router.delete('/:id', authenticateToken as any, validateRequest(deleteEventSchema), eventController.deleteEvent as any);
router.patch('/:id/status', authenticateToken as any, authorizeAdmin as any, validateRequest(updateStatusSchema), eventController.updateStatus as any);

export default router;
