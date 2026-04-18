import db from '../config/db.js';

export interface Event {
  id: number;
  title: string;
  description: string;
  date: string;
  time: string;
  venue: string;
  location: string;
  image: string;
  category: string;
  price: number;
  rating: number;
  status: 'pending' | 'approved' | 'rejected';
  has_assigned_seats: boolean;
  capacity: number;
  available_seats: number;
  organizer_id?: number;
  organizer_name?: string;
  organizer_avatar?: string;
}

export interface EventExtra {
  id: number;
  event_id: number;
  name: string;
  description?: string;
  price: number;
  icon?: string;
}

export interface EventSeat {
  id: number;
  event_id: number;
  seat_label: string;
  is_reserved: boolean;
  booking_id?: number;
}

export const getAllEvents = async (status?: string): Promise<Event[]> => {
  let query = `
    SELECT e.*, u.name as organizer_name, u.avatar as organizer_avatar 
    FROM events e
    LEFT JOIN users u ON e.organizer_id = u.id
  `;
  const params: any[] = [];

  if (status) {
    query += ' WHERE e.status = $1';
    params.push(status);
  }

  query += ' ORDER BY e.created_at DESC';
  
  const result = await db.query(query, params);
  return result.rows;
};

export const getEventById = async (id: number): Promise<Event | null> => {
  const result = await db.query(
    `SELECT e.*, u.name as organizer_name, u.avatar as organizer_avatar 
     FROM events e
     LEFT JOIN users u ON e.organizer_id = u.id
     WHERE e.id = $1`,
    [id]
  );
  return result.rows[0] || null;
};

export const getEventExtras = async (eventId: number): Promise<EventExtra[]> => {
  const result = await db.query('SELECT * FROM event_extras WHERE event_id = $1', [eventId]);
  return result.rows;
};

export const getEventSeats = async (eventId: number): Promise<EventSeat[]> => {
  const result = await db.query('SELECT * FROM event_seats WHERE event_id = $1', [eventId]);
  return result.rows;
};

export const createEvent = async (event: Omit<Event, 'id' | 'status'> & { status?: string }): Promise<Event> => {
  const {
    title,
    description,
    date,
    time,
    venue,
    location,
    image,
    category,
    price,
    rating,
    organizer_id,
    status = 'pending',
  } = event;

  const result = await db.query(
    `INSERT INTO events (title, description, date, time, venue, location, image, category, price, rating, organizer_id, status) 
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) 
     RETURNING *`,
    [
      title,
      description,
      date,
      time,
      venue,
      location,
      image,
      category,
      price,
      rating,
      organizer_id,
      status,
    ]
  );

  return result.rows[0];
};

export const updateEvent = async (id: number, event: Partial<Event>): Promise<Event | null> => {
  const fields = Object.keys(event).filter(k => !['id', 'created_at', 'organizer_name', 'organizer_avatar'].includes(k));
  if (fields.length === 0) return null;

  const setClause = fields.map((f, i) => `${f} = $${i + 2}`).join(', ');
  const values = fields.map(f => (event as any)[f]);

  const result = await db.query(
    `UPDATE events SET ${setClause} WHERE id = $1 RETURNING *`,
    [id, ...values]
  );

  return result.rows[0] || null;
};

export const deleteEvent = async (id: number): Promise<boolean> => {
  const result = await db.query('DELETE FROM events WHERE id = $1', [id]);
  return (result.rowCount ?? 0) > 0;
};

export const updateEventStatus = async (id: number, status: string): Promise<Event | null> => {
  const result = await db.query(
    'UPDATE events SET status = $2 WHERE id = $1 RETURNING *',
    [id, status]
  );
  return result.rows[0] || null;
};

