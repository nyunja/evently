import { Router } from 'express';
import { authenticateToken } from '../middleware/authMiddleware.js';
import * as bookingController from '../controllers/bookingController.js';

const router = Router();

router.use(authenticateToken);

router.post('/', bookingController.createBooking);
router.get('/my', bookingController.getMyBookings);

export default router;
