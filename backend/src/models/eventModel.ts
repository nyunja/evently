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
  latitude?: number;
  longitude?: number;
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

export type SortBy = 'date-asc' | 'date-desc' | 'price-asc' | 'price-desc' | 'rating-desc';
export type DateFilter = 'today' | 'tomorrow' | 'this-week' | 'this-month';

export interface EventQuery {
  status?: string;
  search?: string;
  category?: string;
  price_min?: number;
  price_max?: number;
  date_filter?: DateFilter;
  sort_by?: SortBy;
  cursor?: string;
  limit?: number;
}

export interface PaginatedEvents {
  events: Event[];
  nextCursor: string | null;
  hasMore: boolean;
}

export const getFilteredEvents = async (query: EventQuery): Promise<PaginatedEvents> => {
  const {
    status = 'approved',
    search,
    category,
    price_min,
    price_max,
    date_filter,
    sort_by = 'date-desc',
    cursor,
    limit = 9,
  } = query;

  const params: any[] = [];
  const addParam = (value: any): string => {
    params.push(value);
    return `$${params.length}`;
  };

  const conditions: string[] = [`e.status = ${addParam(status)}`];

  if (search) {
    const p1 = addParam(`%${search}%`);
    const p2 = addParam(`%${search}%`);
    const p3 = addParam(`%${search}%`);
    conditions.push(`(e.title ILIKE ${p1} OR e.venue ILIKE ${p2} OR e.location ILIKE ${p3})`);
  }

  if (category && category !== 'all') {
    conditions.push(`LOWER(e.category) = ${addParam(category.toLowerCase())}`);
  }

  if (price_min !== undefined) {
    conditions.push(`e.price >= ${addParam(price_min)}`);
  }

  if (price_max !== undefined) {
    conditions.push(`e.price <= ${addParam(price_max)}`);
  }

  if (date_filter) {
    // `date` is stored as free text for backwards compatibility (e.g. legacy
    // seed values like "Tonight"). Only rows with an ISO date are comparable;
    // everything else is treated as not matching instead of throwing a cast
    // error that would 500 the whole request.
    const safeEventDate = `(CASE WHEN e.date ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' THEN e.date::date END)`;

    switch (date_filter) {
      case 'today':
        conditions.push(`${safeEventDate} = CURRENT_DATE`);
        break;
      case 'tomorrow':
        conditions.push(`${safeEventDate} = CURRENT_DATE + INTERVAL '1 day'`);
        break;
      case 'this-week':
        conditions.push(`${safeEventDate} >= CURRENT_DATE AND ${safeEventDate} <= CURRENT_DATE + INTERVAL '7 days'`);
        break;
      case 'this-month':
        conditions.push(`${safeEventDate} >= DATE_TRUNC('month', CURRENT_DATE) AND ${safeEventDate} < DATE_TRUNC('month', CURRENT_DATE + INTERVAL '1 month')`);
        break;
    }
  }

  // Sort configuration: field, SQL direction, and seek comparison operator
  const sortConfig: Record<SortBy, { field: string; dir: 'ASC' | 'DESC'; seekOp: '<' | '>' }> = {
    'date-desc':   { field: 'e.date',   dir: 'DESC', seekOp: '<' },
    'date-asc':    { field: 'e.date',   dir: 'ASC',  seekOp: '>' },
    'price-asc':   { field: 'e.price',  dir: 'ASC',  seekOp: '>' },
    'price-desc':  { field: 'e.price',  dir: 'DESC', seekOp: '<' },
    'rating-desc': { field: 'e.rating', dir: 'DESC', seekOp: '<' },
  };
  const sort = sortConfig[sort_by] ?? sortConfig['date-desc'];

  // Decode cursor for compound seek — stable across inserts/deletes
  if (cursor) {
    try {
      const { sort_value, id } = JSON.parse(Buffer.from(cursor, 'base64').toString('utf8'));
      const sv1 = addParam(sort_value);
      const sv2 = addParam(sort_value);
      const pid = addParam(id);
      const op = sort.seekOp;
      conditions.push(`(${sort.field} ${op} ${sv1} OR (${sort.field} = ${sv2} AND e.id ${op} ${pid}))`);
    } catch {
      // Malformed cursor — start from the beginning
    }
  }

  const whereClause = `WHERE ${conditions.join(' AND ')}`;
  const orderClause = `ORDER BY ${sort.field} ${sort.dir}, e.id ${sort.dir}`;
  // Fetch limit+1 to determine hasMore without a separate COUNT query
  const limitClause = `LIMIT ${addParam(limit + 1)}`;

  const queryStr = `
    SELECT e.*, u.name as organizer_name, u.avatar as organizer_avatar
    FROM events e
    LEFT JOIN users u ON e.organizer_id = u.id
    ${whereClause}
    ${orderClause}
    ${limitClause}
  `;

  const result = await db.query(queryStr, params);
  const rows = result.rows;

  const hasMore = rows.length > limit;
  const events: Event[] = hasMore ? rows.slice(0, limit) : rows;

  let nextCursor: string | null = null;
  if (hasMore && events.length > 0) {
    const last = events[events.length - 1];
    const sortValueMap: Record<SortBy, any> = {
      'date-asc':    last.date,
      'date-desc':   last.date,
      'price-asc':   last.price,
      'price-desc':  last.price,
      'rating-desc': last.rating,
    };
    nextCursor = Buffer.from(
      JSON.stringify({ sort_value: sortValueMap[sort_by], id: last.id })
    ).toString('base64');
  }

  return { events, nextCursor, hasMore };

};

export const getEventById = async (id: number): Promise<Event | null> => {
  const result = await db.query(
    `SELECT e.id, e.title, e.description, e.date, e.time, e.venue, e.location, e.image, 
            e.category, e.price, e.rating, e.organizer_id, e.status, e.has_assigned_seats, e.capacity,
            e.latitude, e.longitude, e.created_at,
            (
              e.available_seats - COALESCE((
                SELECT SUM(quantity) FROM reservations r 
                WHERE r.event_id = e.id 
                  AND r.status = 'pending' 
                  AND r.expires_at > NOW()
              ), 0)
            ) as available_seats,
            u.name as organizer_name, u.avatar as organizer_avatar 
     FROM events e
     LEFT JOIN users u ON e.organizer_id = u.id
     WHERE e.id = $1`,
    [id]
  );
  if (result.rows[0]) {
    result.rows[0].available_seats = Math.max(0, Number(result.rows[0].available_seats));
  }
  return result.rows[0] || null;
};

export const getEventExtras = async (eventId: number): Promise<EventExtra[]> => {
  const result = await db.query('SELECT * FROM event_extras WHERE event_id = $1', [eventId]);
  return result.rows;
};

export const getEventSeats = async (eventId: number): Promise<EventSeat[]> => {
  const result = await db.query(
    `SELECT 
      es.id,
      es.event_id,
      es.seat_label,
      (
        es.is_reserved OR EXISTS (
          SELECT 1 FROM reservations r 
          WHERE r.event_id = es.event_id 
            AND r.status = 'pending' 
            AND r.expires_at > NOW() 
            AND r.selected_seats @> jsonb_build_array(es.seat_label)
        )
      ) as is_reserved,
      es.booking_id
     FROM event_seats es
     WHERE es.event_id = $1`,
    [eventId]
  );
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
    latitude,
    longitude,
  } = event;

  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');

    // 1. Insert the event
    const eventResult = await client.query(
      `INSERT INTO events (
        title, description, date, time, venue, location, image, 
        category, price, rating, organizer_id, status, 
        has_assigned_seats, capacity, available_seats, latitude, longitude
      ) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17) 
       RETURNING *`,
      [
        title, description, date, time, venue, location, image,
        category, price, rating, organizer_id, status,
        has_assigned_seats, capacity, available_seats, latitude, longitude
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

export const getRecommendedEvents = async (eventId: number, limit: number = 3): Promise<Event[]> => {
  // Collaborative Filtering (Item-based)
  // Find users who interacted with THIS event (booked or favorited)
  // Then find OTHER upcoming events those users also interacted with.
  // Rank by frequency (how many shared users).
  const query = `
    WITH event_users AS (
      SELECT DISTINCT user_id FROM bookings WHERE event_id = $1
      UNION
      SELECT DISTINCT user_id FROM favorites WHERE event_id = $1
    ),
    recommended_candidates AS (
      SELECT e.id, COUNT(DISTINCT u.user_id) as shared_users
      FROM events e
      JOIN (
        SELECT user_id, event_id FROM bookings
        UNION
        SELECT user_id, event_id FROM favorites
      ) u ON e.id = u.event_id
      WHERE u.user_id IN (SELECT user_id FROM event_users)
        AND e.id != $1
        AND e.status = 'approved'
        AND (CASE WHEN e.date ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' THEN e.date::date END) >= CURRENT_DATE
      GROUP BY e.id
      ORDER BY shared_users DESC
      LIMIT $2
    )
    SELECT e.*, c.shared_users
    FROM recommended_candidates c
    JOIN events e ON c.id = e.id
    ORDER BY c.shared_users DESC;
  `;

  const result = await db.query(query, [eventId, limit]);
  
  // Fallback: If not enough collaborative data, fill with events in the same category
  if (result.rows.length < limit) {
    const remaining = limit - result.rows.length;
    const excludeIds = [eventId, ...result.rows.map(r => r.id)];
    
    // Find category of target event
    const targetEventResult = await db.query('SELECT category FROM events WHERE id = $1', [eventId]);
    const category = targetEventResult.rows[0]?.category;

    if (category) {
      const fallbackQuery = `
        SELECT e.* 
        FROM events e
        WHERE e.category = $1
          AND e.id != ALL($2)
          AND e.status = 'approved'
          AND (CASE WHEN e.date ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' THEN e.date::date END) >= CURRENT_DATE
        ORDER BY e.rating DESC, e.date ASC
        LIMIT $3
      `;
      const fallbackResult = await db.query(fallbackQuery, [category, excludeIds, remaining]);
      return [...result.rows, ...fallbackResult.rows];
    }
  }

  return result.rows;
};

