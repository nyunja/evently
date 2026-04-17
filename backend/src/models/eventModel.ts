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
  organizer_id?: number;
}

export const getAllEvents = async (): Promise<Event[]> => {
  const result = await db.query('SELECT * FROM events ORDER BY created_at DESC');
  return result.rows;
};

export const getEventById = async (id: number): Promise<Event | null> => {
  const result = await db.query('SELECT * FROM events WHERE id = $1', [id]);
  return result.rows[0] || null;
};

export const createEvent = async (event: Omit<Event, 'id'>): Promise<Event> => {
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
  } = event;

  const result = await db.query(
    `INSERT INTO events (title, description, date, time, venue, location, image, category, price, rating, organizer_id) 
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) 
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
    ]
  );

  return result.rows[0];
};
