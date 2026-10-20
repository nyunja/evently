import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import db from '../config/db.js';
import { JWT_ACCESS_SECRET, JWT_REFRESH_SECRET } from '../config/auth.js';

const httpError = (message: string, statusCode: number): Error =>
  Object.assign(new Error(message), { statusCode });

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  avatar?: string;
  created_at: Date;
}

export class AuthService {
  static async register(name: string, email: string, password: string) {
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Public registration always creates a regular user. Admin accounts must be
    // provisioned through a trusted, server-side flow.
    const result = await db.query(
      `INSERT INTO users (name, email, password, role) 
       VALUES ($1, $2, $3, 'user') 
       RETURNING id, name, email, role, avatar, balance, notification_settings, created_at`,
      [name, email.toLowerCase(), hashedPassword]
    );

    const user = result.rows[0];
    const tokens = await this.generateTokens(user);

    return { user, ...tokens };
  }

  static async login(email: string, password: string) {
    const result = await db.query(
      'SELECT * FROM users WHERE email = $1',
      [email.toLowerCase()]
    );

    const user = result.rows[0];
    if (!user) {
      throw httpError('Invalid email or password', 401);
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw httpError('Invalid email or password', 401);
    }

    const tokens = await this.generateTokens(user);
    
    // Remove password from user object
    const { password: _, ...userWithoutPassword } = user;

    return { user: userWithoutPassword, ...tokens };
  }

  static async refresh(refreshToken: string) {
    try {
      const payload = jwt.verify(refreshToken, JWT_REFRESH_SECRET) as any;
      const tokenHash = this.hashToken(refreshToken);

      const result = await db.query(
        'SELECT * FROM refresh_tokens WHERE token_hash = $1 AND user_id = $2',
        [tokenHash, payload.userId]
      );

      const tokenEntry = result.rows[0];
      if (!tokenEntry) {
        throw new Error('Invalid refresh token');
      }

      if (new Date(tokenEntry.expires_at) < new Date()) {
        await this.revokeRefreshToken(refreshToken);
        throw new Error('Refresh token expired');
      }

      // Important: Fetch fresh user data to include current role
      const userResult = await db.query('SELECT * FROM users WHERE id = $1', [payload.userId]);
      const user = userResult.rows[0];
      
      if (!user) throw new Error('User not found');

      // Generate new pair and rotate refresh token
      await this.revokeRefreshToken(refreshToken);
      const tokens = await this.generateTokens(user);

      return tokens;
    } catch (err) {
      throw new Error('Invalid refresh token');
    }
  }

  static async logout(refreshToken: string) {
    await this.revokeRefreshToken(refreshToken);
  }

  private static async generateTokens(user: any) {
    const payload = { userId: user.id, email: user.email, role: user.role };
    
    const accessToken = jwt.sign(payload, JWT_ACCESS_SECRET, { expiresIn: '15m' });
    // Refresh tokens are stored by hash and must be unique. Without a jti, two
    // tokens issued for the same user in the same second are identical.
    const refreshToken = jwt.sign(payload, JWT_REFRESH_SECRET, {
      expiresIn: '7d',
      jwtid: crypto.randomUUID(),
    });

    const tokenHash = this.hashToken(refreshToken);
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await db.query(
      'INSERT INTO refresh_tokens (user_id, token_hash, expires_at) VALUES ($1, $2, $3)',
      [user.id, tokenHash, expiresAt]
    );

    return { accessToken, refreshToken };
  }

  private static hashToken(token: string) {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  private static async revokeRefreshToken(token: string) {
    const tokenHash = this.hashToken(token);
    await db.query('DELETE FROM refresh_tokens WHERE token_hash = $1', [tokenHash]);
  }
}
