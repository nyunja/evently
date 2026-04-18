import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/authMiddleware.js';
import * as bookingModel from '../models/bookingModel.js';

export const createBooking = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.userId;
    const { eventId, quantity, selectedSeats, extras, totalPrice } = req.body;

    if (!userId) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    if (!eventId || !quantity || totalPrice === undefined) {
      return res.status(400).json({ error: 'Missing required booking information' });
    }

    const booking = await bookingModel.createBooking({
      userId,
      eventId,
      quantity,
      selectedSeats: selectedSeats || [],
      extras: extras || [],
      totalPrice
    });

    res.status(201).json(booking);
  } catch (error: any) {
    if (error.message === 'Insufficient balance' || error.message.includes('already reserved') || error.message.includes('Not enough tickets')) {
      return res.status(400).json({ error: error.message });
    }
    next(error);
  }
};

export const getMyBookings = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const bookings = await bookingModel.getBookingsByUserId(userId);
    res.json(bookings);
  } catch (error) {
    next(error);
  }
};
