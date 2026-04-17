import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/authMiddleware.js';
import * as userModel from '../models/userModel.js';

export const getProfile = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    const user = await userModel.getUserById(req.user.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    const updatedUser = await userModel.updateUserProfile(req.user.userId, req.body);
    if (!updatedUser) {
      return res.status(400).json({ error: 'Invalid update data' });
    }
    res.json(updatedUser);
  } catch (error) {
    next(error);
  }
};

export const topupBalance = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    const { amount } = req.body;
    if (!amount || typeof amount !== 'number' || amount <= 0) {
      return res.status(400).json({ error: 'Invalid amount' });
    }
    const updatedUser = await userModel.updateUserBalance(req.user.userId, amount);
    res.json(updatedUser);
  } catch (error) {
    next(error);
  }
};
