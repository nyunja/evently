import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/authMiddleware.js';
import * as userModel from '../models/userModel.js';
import * as eventModel from '../models/eventModel.js';
import db from '../config/db.js';

export const getDashboardStats = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const events = await eventModel.getAllEvents();
    
    // Get total tickets sold and revenue from bookings
    const bookingsResult = await db.query(
      'SELECT SUM(quantity) as "ticketsSold", SUM(total_price) as "revenue" FROM bookings'
    );
    
    const stats = {
      totalEvents: events.length,
      pendingEvents: events.filter(e => e.status === 'pending').length,
      approvedEvents: events.filter(e => e.status === 'approved').length,
      ticketsSold: parseInt(bookingsResult.rows[0].ticketsSold || '0'),
      revenue: parseFloat(bookingsResult.rows[0].revenue || '0'),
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
