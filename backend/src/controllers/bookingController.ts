import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/authMiddleware.js';
import * as bookingModel from '../models/bookingModel.js';

export const reserveTickets = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.userId;
    const { eventId, quantity, selectedSeats } = req.body;

    if (!userId) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const reservation = await bookingModel.createReservation({
      userId,
      eventId,
      quantity,
      selectedSeats: selectedSeats || []
    });

    res.status(201).json(reservation);
  } catch (error: any) {
    if (
      error.message.includes('Not enough tickets') || 
      error.message.includes('already booked') || 
      error.message.includes('temporarily held')
    ) {
      return res.status(400).json({ error: error.message });
    }
    next(error);
  }
};

export const createBooking = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.userId;
    const { reservationId, extras, totalPrice, idempotencyKey } = req.body;

    if (!userId) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const booking = await bookingModel.createBooking({
      userId,
      reservationId,
      extras: extras || [],
      totalPrice,
      idempotencyKey
    });

    res.status(201).json(booking);
  } catch (error: any) {
    if (
      error.message === 'Insufficient balance' ||
      error.message.includes('already reserved') ||
      error.message.includes('Reservation')
    ) {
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
