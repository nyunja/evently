import { Request, Response, NextFunction } from 'express';
import * as eventModel from '../models/eventModel.js';

export const getEvents = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const events = await eventModel.getAllEvents();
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
    res.json(event);
  } catch (error) {
    next(error);
  }
};

export const addEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const newEvent = await eventModel.createEvent(req.body);
    res.status(201).json(newEvent);
  } catch (error) {
    next(error);
  }
};
