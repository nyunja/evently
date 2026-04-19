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

export const createEvent = async (event: Omit<Event, 'id' | 'status'> & { status?: string, extras?: any[] }): Promise<Event> => {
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
    rating = 0,
    organizer_id,
    status = 'pending',
    has_assigned_seats = false,
    capacity = 100,
    available_seats = 100,
    extras = [],
  } = event;

  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');

    // 1. Insert the event
    const eventResult = await client.query(
      `INSERT INTO events (
        title, description, date, time, venue, location, image, 
        category, price, rating, organizer_id, status, 
        has_assigned_seats, capacity, available_seats
      ) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15) 
       RETURNING *`,
      [
        title, description, date, time, venue, location, image,
        category, price, rating, organizer_id, status,
        has_assigned_seats, capacity, available_seats
      ]
    );
    const newEvent = eventResult.rows[0];

    // 2. Insert extras if any
    if (extras && extras.length > 0) {
      for (const extra of extras) {
        await client.query(
          'INSERT INTO event_extras (event_id, name, description, price, icon) VALUES ($1, $2, $3, $4, $5)',
          [newEvent.id, extra.name, extra.description || '', extra.price || 0, extra.icon || '']
        );
      }
    }

    // 3. Generate seats if applicable
    if (has_assigned_seats) {
      const rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
      const seatsPerRow = 10;
      let totalGenerated = 0;

      for (const row of rows) {
        if (totalGenerated >= capacity) break;
        for (let i = 1; i <= seatsPerRow; i++) {
          if (totalGenerated >= capacity) break;
          const seatLabel = `${row}${i}`;
          await client.query(
            'INSERT INTO event_seats (event_id, seat_label, is_reserved) VALUES ($1, $2, $3)',
            [newEvent.id, seatLabel, false]
          );
          totalGenerated++;
        }
      }
    }

    await client.query('COMMIT');
    return newEvent;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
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

