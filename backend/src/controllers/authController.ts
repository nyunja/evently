import { Request, Response } from 'express';
import { AuthService } from '../services/authService.js';
import { AuthRequest } from '../middleware/authMiddleware.js';
import * as userModel from '../models/userModel.js';

export class AuthController {
  static async register(req: Request, res: Response) {
    try {
      const { name, email, password } = req.body;
      if (!name || !email || !password) {
        return res.status(400).json({ error: 'Name, email and password are required' });
      }

      // Deliberately ignore any client-supplied role.
      const result = await AuthService.register(name, email, password);
      res.status(201).json(result);
    } catch (err: any) {
      if (err.message.includes('unique constraint') || err.message.includes('already registered')) {
        return res.status(400).json({ error: 'Email already registered' });
      }
      console.error('Registration failed:', err);
      res.status(500).json({ error: 'Registration failed. Please try again.' });
    }
  }

  static async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
      }

      const result = await AuthService.login(email, password);
      res.status(200).json(result);
    } catch (err: any) {
      // Only deliberate credential failures are reported as 401. Anything else
      // (for example a database outage) is logged and hidden from the client.
      if (err.statusCode === 401) {
        return res.status(401).json({ error: err.message });
      }
      console.error('Login failed:', err);
      res.status(500).json({ error: 'Login failed. Please try again.' });
    }
  }

  static async refresh(req: Request, res: Response) {
    try {
      const { refreshToken } = req.body;
      if (!refreshToken) {
        return res.status(400).json({ error: 'Refresh token required' });
      }

      const tokens = await AuthService.refresh(refreshToken);
      res.status(200).json(tokens);
    } catch (err: any) {
      if (err.statusCode === 401) {
        return res.status(401).json({ error: err.message });
      }
      console.error('Token refresh failed:', err);
      res.status(500).json({ error: 'Session refresh failed. Please try again.' });
    }
  }

  static async logout(req: Request, res: Response) {
    try {
      const { refreshToken } = req.body;
      if (refreshToken) {
        await AuthService.logout(refreshToken);
      }
      res.status(200).json({ message: 'Logged out successfully' });
    } catch (err: any) {
      console.error('Logout failed:', err);
      res.status(500).json({ error: 'Logout failed. Please try again.' });
    }
  }

  static async me(req: AuthRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Authentication required' });
      }
      const user = await userModel.getUserById(req.user.userId);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
      res.json({ user });
    } catch (err: any) {
      console.error('Loading current user failed:', err);
      res.status(500).json({ error: 'Could not load your account. Please try again.' });
    }
  }
}
