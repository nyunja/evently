import db from '../config/db.js';

export const isFavorite = async (userId: number, eventId: number): Promise<boolean> => {
  const result = await db.query(
    'SELECT 1 FROM favorites WHERE user_id = $1 AND event_id = $2',
    [userId, eventId]
  );
  return (result.rowCount ?? 0) > 0;
};

export const addFavorite = async (userId: number, eventId: number): Promise<void> => {
  await db.query(
    'INSERT INTO favorites (user_id, event_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
    [userId, eventId]
  );
};

export const removeFavorite = async (userId: number, eventId: number): Promise<void> => {
  await db.query(
    'DELETE FROM favorites WHERE user_id = $1 AND event_id = $2',
    [userId, eventId]
  );
};

export const getFavoritesByUserId = async (userId: number): Promise<number[]> => {
  const result = await db.query(
    'SELECT event_id FROM favorites WHERE user_id = $1 ORDER BY created_at DESC',
    [userId]
  );
  return result.rows.map(row => row.event_id);
};
