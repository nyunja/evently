import db from '../config/db.js';

export interface UserProfile {
  id: number;
  name: string;
  email: string;
  avatar?: string;
  role: string;
  balance: number;
  created_at: Date;
}

export const getUserById = async (id: number): Promise<UserProfile | null> => {
  const result = await db.query(
    'SELECT id, name, email, avatar, role, balance, created_at FROM users WHERE id = $1',
    [id]
  );
  return result.rows[0] || null;
};

export const updateUserProfile = async (id: number, data: Partial<UserProfile>): Promise<UserProfile | null> => {
  const fields = Object.keys(data).filter(k => ['name', 'avatar', 'email'].includes(k));
  if (fields.length === 0) return null;

  const setClause = fields.map((f, i) => `${f} = $${i + 2}`).join(', ');
  const values = fields.map(f => (data as any)[f]);

  const result = await db.query(
    `UPDATE users SET ${setClause} WHERE id = $1 RETURNING id, name, email, avatar, role, balance, created_at`,
    [id, ...values]
  );

  return result.rows[0] || null;
};

export const updateUserBalance = async (id: number, amount: number): Promise<UserProfile | null> => {
  const result = await db.query(
    'UPDATE users SET balance = balance + $2 WHERE id = $1 RETURNING id, name, email, avatar, role, balance, created_at',
    [id, amount]
  );
  return result.rows[0] || null;
};
