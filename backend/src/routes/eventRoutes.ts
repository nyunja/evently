import { Router } from 'express';
import * as eventController from '../controllers/eventController.js';

const router = Router();

router.get('/', eventController.getEvents);
router.get('/:id', eventController.getEvent);
router.post('/', eventController.addEvent);

export default router;
