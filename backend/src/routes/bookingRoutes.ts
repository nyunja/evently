import { Router } from 'express';
import { authenticateToken } from '../middleware/authMiddleware.js';
import * as bookingController from '../controllers/bookingController.js';
import { validateRequest, createBookingSchema } from '../middleware/validateMiddleware.js';

const router = Router();

router.use(authenticateToken);

router.post('/', validateRequest(createBookingSchema), bookingController.createBooking);
router.get('/my', bookingController.getMyBookings);

export default router;
