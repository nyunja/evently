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

    // This endpoint is a development/demo convenience only. In production it
    // must stay disabled until a real payment provider has verified the funds.
    if (process.env.ALLOW_MOCK_TOPUP !== 'true') {
      return res.status(503).json({
        error: 'Wallet top-ups are disabled. Please complete a payment to add funds.'
      });
    }

    const maxTopup = Number(process.env.MAX_MOCK_TOPUP || 1000);
    if (!Number.isFinite(maxTopup) || amount > maxTopup) {
      return res.status(400).json({ error: `Mock top-ups are limited to $${maxTopup}.` });
    }

    const updatedUser = await userModel.updateUserBalance(req.user.userId, amount);
    res.json(updatedUser);
  } catch (error) {
    next(error);
  }
};
