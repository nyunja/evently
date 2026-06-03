import { Request, Response, NextFunction } from 'express';
import * as eventModel from '../models/eventModel.js';
import { AuthRequest } from '../middleware/authMiddleware.js';

export const getEvents = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const isAdmin = req.user?.role === 'admin';
    const requestedStatus = req.query.status as string | undefined;
    const status = (isAdmin && requestedStatus) ? requestedStatus : 'approved';

    // If pagination or filter params are present, use the cursor-paginated path
    const hasPaginationParams = req.query.limit || req.query.cursor || req.query.search
      || req.query.category || req.query.price_min || req.query.price_max
      || req.query.date_filter || req.query.sort_by;

    if (hasPaginationParams) {
      const result = await eventModel.getFilteredEvents({
        status,
        search:       req.query.search as string | undefined,
        category:     req.query.category as string | undefined,
        price_min:    req.query.price_min ? Number(req.query.price_min) : undefined,
        price_max:    req.query.price_max ? Number(req.query.price_max) : undefined,
        date_filter:  req.query.date_filter as eventModel.DateFilter | undefined,
        sort_by:      req.query.sort_by as eventModel.SortBy | undefined,
        cursor:       req.query.cursor as string | undefined,
        limit:        req.query.limit ? Number(req.query.limit) : 9,
      });
      return res.json(result);
    }

    // Simple all-events path — used by Admin dashboard and Landing page
    const events = await eventModel.getAllEvents(status);
    res.json(events);
  } catch (error) {
    next(error);
  }
};

export const getEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(req.params.id);
    const event = await eventModel.getEventById(id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const extras = await eventModel.getEventExtras(id);
    const seats = event.has_assigned_seats ? await eventModel.getEventSeats(id) : [];

    res.json({
      ...event,
      extras,
      seats
    });
  } catch (error) {
    next(error);
  }
};

export const addEvent = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const eventData = {
      ...req.body,
      organizer_id: req.user.userId,
      // Auto-approve if created by admin
      status: req.user.role === 'admin' ? 'approved' : 'pending'
    };

    const newEvent = await eventModel.createEvent(eventData);

    // Broadcast if auto-approved
    if (newEvent.status === 'approved') {
      try {
        const { NotificationService } = await import('../services/notificationService.js');
        await NotificationService.broadcastNewEvent(newEvent);
      } catch (nsErr) {
        console.error('Failed to broadcast new event:', nsErr);
      }
    }

    res.status(201).json(newEvent);
  } catch (error) {
    next(error);
  }
};

export const updateEvent = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(req.params.id);
    const event = await eventModel.getEventById(id);
    
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Only admin or organizer can update
    if (req.user?.role !== 'admin' && event.organizer_id !== req.user?.userId) {
      return res.status(403).json({ error: 'Not authorized to update this event' });
    }

    const updatedEvent = await eventModel.updateEvent(id, req.body);
    res.json(updatedEvent);
  } catch (error) {
    next(error);
  }
};

export const deleteEvent = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(req.params.id);
    const event = await eventModel.getEventById(id);

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Only admin or organizer can delete
    if (req.user?.role !== 'admin' && event.organizer_id !== req.user?.userId) {
      return res.status(403).json({ error: 'Not authorized to delete this event' });
    }

    await eventModel.deleteEvent(id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

export const updateStatus = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(req.params.id);
    const { status } = req.body;

    if (!['approved', 'rejected', 'pending'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const updatedEvent = await eventModel.updateEventStatus(id, status);
    if (!updatedEvent) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Send notifications to organizer and/or broadcast if approved
    try {
      const { NotificationService } = await import('../services/notificationService.js');
      
      // Notify organizer
      if (updatedEvent.organizer_id) {
        await NotificationService.sendNotification(updatedEvent.organizer_id, {
          title: `Event ${status.charAt(0).toUpperCase() + status.slice(1)}`,
          message: `Your event "${updatedEvent.title}" has been ${status}.`,
          type: 'event'
        });
      }

      // Broadcast to other users if newly approved
      if (status === 'approved') {
        await NotificationService.broadcastNewEvent(updatedEvent);
      }
    } catch (nsErr) {
      console.error('Failed to handle event update notifications:', nsErr);
    }
    
    res.json(updatedEvent);
  } catch (error) {
    next(error);
  }
};

export const getRecommendedEvents = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(req.params.id);
    const limit = parseInt(req.query.limit as string) || 3;
    
    // Check if event exists
    const event = await eventModel.getEventById(id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const recommended = await eventModel.getRecommendedEvents(id, limit);
    res.json(recommended);
  } catch (error) {
    next(error);
  }
};

