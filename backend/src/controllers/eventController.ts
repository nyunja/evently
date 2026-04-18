import { Request, Response, NextFunction } from 'express';
import * as eventModel from '../models/eventModel.js';
import { AuthRequest } from '../middleware/authMiddleware.js';

export const getEvents = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const isAdmin = req.user?.role === 'admin';
    const requestedStatus = req.query.status as string | undefined;

    // Admins can filter by any status explicitly; otherwise everyone (admin or not) sees only approved
    const status = (isAdmin && requestedStatus) ? requestedStatus : 'approved';
    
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
    
    res.json(updatedEvent);
  } catch (error) {
    next(error);
  }
};

