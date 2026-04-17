import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/authMiddleware.js';
import * as favoriteModel from '../models/favoriteModel.js';

export const toggleFavorite = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.userId;
    const { eventId } = req.body;

    if (!userId || !eventId) {
      return res.status(400).json({ error: 'User ID and Event ID are required' });
    }

    const currentStatus = await favoriteModel.isFavorite(userId, eventId);
    
    if (currentStatus) {
      await favoriteModel.removeFavorite(userId, eventId);
      res.json({ status: 'removed', eventId });
    } else {
      await favoriteModel.addFavorite(userId, eventId);
      res.json({ status: 'added', eventId });
    }
  } catch (error) {
    next(error);
  }
};

export const getFavorites = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const favorites = await favoriteModel.getFavoritesByUserId(userId);
    res.json({ favorites: favorites.map(id => id.toString()) });
  } catch (error) {
    next(error);
  }
};
