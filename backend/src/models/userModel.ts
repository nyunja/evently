import db from '../config/db.js';

export interface UserProfile {
  id: number;
  name: string;
  email: string;
  avatar?: string;
  role: string;
  balance: number;
  notification_settings: {
    eventReminders: boolean;
    newEvents: boolean;
    priceDrops: boolean;
    bookingConfirmations: boolean;
  };
  created_at: Date;
}

export const getUserById = async (id: number): Promise<UserProfile | null> => {
  const result = await db.query(
    'SELECT id, name, email, avatar, role, balance, notification_settings, created_at FROM users WHERE id = $1',
    [id]
  );
  return result.rows[0] || null;
};

export const getAllUsers = async (): Promise<UserProfile[]> => {
  const result = await db.query(
    'SELECT id, name, email, avatar, role, balance, notification_settings, created_at FROM users ORDER BY created_at DESC'
  );
  return result.rows;
};

export const updateUserProfile = async (id: number, data: Partial<UserProfile>): Promise<UserProfile | null> => {
  const fields = Object.keys(data).filter(k => ['name', 'avatar', 'email', 'notification_settings'].includes(k));
  if (fields.length === 0) return null;

  const setClause = fields.map((f, i) => `${f} = $${i + 2}`).join(', ');
  const values = fields.map(f => f === 'notification_settings' ? JSON.stringify((data as any)[f]) : (data as any)[f]);

  const result = await db.query(
    `UPDATE users SET ${setClause} WHERE id = $1 RETURNING id, name, email, avatar, role, balance, notification_settings, created_at`,
    [id, ...values]
  );

  return result.rows[0] || null;
};

export const updateUserBalance = async (id: number, amount: number): Promise<UserProfile | null> => {
  const result = await db.query(
    'UPDATE users SET balance = balance + $2 WHERE id = $1 RETURNING id, name, email, avatar, role, balance, notification_settings, created_at',
    [id, amount]
  );
  return result.rows[0] || null;
};
