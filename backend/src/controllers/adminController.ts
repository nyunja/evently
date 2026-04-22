import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/authMiddleware.js';
import * as userModel from '../models/userModel.js';
import * as eventModel from '../models/eventModel.js';
import * as bookingModel from '../models/bookingModel.js';
import db from '../config/db.js';

export const getDashboardStats = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const events = await eventModel.getAllEvents();
    
    // Get total tickets sold and revenue from bookings
    const bookingsResult = await db.query(
      'SELECT SUM(quantity) as "ticketsSold", SUM(total_price) as "revenue" FROM bookings'
    );
    
    // Get daily revenue for the last 7 days for analytics
    const dailyRevenueResult = await db.query(`
      SELECT DATE(created_at) as date, SUM(total_price) as revenue 
      FROM bookings 
      WHERE created_at > CURRENT_DATE - INTERVAL '7 days'
      GROUP BY DATE(created_at)
      ORDER BY DATE(created_at) ASC
    `);

    const stats = {
      totalEvents: events.length,
      pendingEvents: events.filter(e => e.status === 'pending').length,
      approvedEvents: events.filter(e => e.status === 'approved').length,
      ticketsSold: parseInt(bookingsResult.rows[0].ticketsSold || '0'),
      revenue: parseFloat(bookingsResult.rows[0].revenue || '0'),
      dailyRevenue: dailyRevenueResult.rows.map(row => ({
        date: row.date.toISOString().split('T')[0],
        revenue: parseFloat(row.revenue || '0')
      }))
    };
    
    res.json(stats);
  } catch (error) {
    next(error);
  }
};

export const getAllUsers = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const users = await userModel.getAllUsers();
    res.json(users);
  } catch (error) {
    next(error);
  }
};

export const verifyAndCheckIn = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { qrCode } = req.body;
    if (!qrCode) {
      return res.status(400).json({ error: 'QR Code is required' });
    }

    const booking = await bookingModel.getBookingByQRCode(qrCode);
    if (!booking) {
      return res.status(404).json({ error: 'Invalid QR Code: Booking not found' });
    }

    if (booking.is_checked_in) {
      return res.status(400).json({ error: 'Already checked in' });
    }

    const updatedBooking = await bookingModel.checkInBooking(qrCode);
    res.json({ message: 'Check-in successful', booking: updatedBooking });
  } catch (error) {
    next(error);
  }
};
