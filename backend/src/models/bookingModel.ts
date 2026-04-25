import db from '../config/db.js';

export interface BookingData {
  userId: number;
  eventId: number;
  quantity: number;
  selectedSeats: string[];
  extras: { name: string; price: number }[];
  totalPrice: number;
}

export const createBooking = async (data: BookingData) => {
  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');

    // 1. Check user balance
    const userResult = await client.query('SELECT balance FROM users WHERE id = $1 FOR UPDATE', [data.userId]);
    const userBalance = Number(userResult.rows[0].balance);
    
    if (userBalance < data.totalPrice) {
      throw new Error('Insufficient balance');
    }

    // 2. Check event availability and get info
    const eventResult = await client.query(
      'SELECT has_assigned_seats, capacity, available_seats FROM events WHERE id = $1 FOR UPDATE',
      [data.eventId]
    );
    const event = eventResult.rows[0];

    if (event.available_seats < data.quantity) {
      throw new Error('Not enough tickets available');
    }

    // 3. If assigned seats, check if they are free
    if (event.has_assigned_seats && data.selectedSeats.length > 0) {
      const seatsResult = await client.query(
        'SELECT seat_label FROM event_seats WHERE event_id = $1 AND seat_label = ANY($2) AND is_reserved = true',
        [data.eventId, data.selectedSeats]
      );
      
      if ((seatsResult.rowCount ?? 0) > 0) {
        const takenSeats = seatsResult.rows.map(r => r.seat_label).join(', ');
        throw new Error(`Seats already reserved: ${takenSeats}`);
      }
    }

    // 4. Record the booking
    const qrCode = `QR-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
    const bookingResult = await client.query(
      `INSERT INTO bookings (user_id, event_id, total_price, quantity, extras, qr_code) 
       VALUES ($1, $2, $3, $4, $5, $6) 
       RETURNING id, user_id as "userId", event_id as "eventId", total_price as "totalPrice", quantity, extras, qr_code as "qrCode", created_at as "bookingDate"`,
      [data.userId, data.eventId, data.totalPrice, data.quantity, JSON.stringify(data.extras), qrCode]
    );
    const booking = bookingResult.rows[0];

    // 5. Update user balance
    await client.query('UPDATE users SET balance = balance - $1 WHERE id = $2', [data.totalPrice, data.userId]);

    // 6. Update event availability
    await client.query(
      'UPDATE events SET available_seats = available_seats - $1 WHERE id = $2',
      [data.quantity, data.eventId]
    );

    // 7. Update seats if applicable
    if (event.has_assigned_seats && data.selectedSeats.length > 0) {
      await client.query(
        'UPDATE event_seats SET is_reserved = true, booking_id = $1 WHERE event_id = $2 AND seat_label = ANY($3)',
        [booking.id, data.eventId, data.selectedSeats]
      );
    }

    await client.query('COMMIT');
    return booking;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

export const getBookingsByUserId = async (userId: number) => {
  const result = await db.query(
    `SELECT 
      b.id, 
      b.user_id as "userId", 
      b.event_id as "eventId", 
      b.total_price as "totalPrice", 
      b.quantity, 
      b.extras, 
      b.qr_code as "qrCode", 
      b.created_at as "bookingDate", 
      e.title as "eventTitle", 
      e.date as "eventDate", 
      e.time as "eventTime", 
      e.venue, 
      e.location,
      e.description,
      e.image as image,
      b.is_checked_in as "isCheckedIn",
      (SELECT array_agg(seat_label) FROM event_seats WHERE booking_id = b.id) as seats
     FROM bookings b
     JOIN events e ON b.event_id = e.id
     WHERE b.user_id = $1
     ORDER BY b.created_at DESC`,
    [userId]
  );
  return result.rows;
};

export const getBookingByQRCode = async (qrCode: string) => {
  const result = await db.query(
    `SELECT b.*, e.title as "eventTitle" 
     FROM bookings b
     JOIN events e ON b.event_id = e.id
     WHERE b.qr_code = $1`,
    [qrCode]
  );
  return result.rows[0];
};

export const checkInBooking = async (qrCode: string) => {
  const result = await db.query(
    `UPDATE bookings 
     SET is_checked_in = true 
     WHERE qr_code = $1 
     RETURNING *`,
    [qrCode]
  );
  return result.rows[0];
};
