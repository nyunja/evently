import db from '../config/db.js';

export interface ReservationData {
  userId: number;
  eventId: number;
  quantity: number;
  selectedSeats: string[];
}

export interface BookingWithReservationData {
  userId: number;
  reservationId: number;
  extras: { name: string; quantity: number }[];
  idempotencyKey: string;
}

const httpError = (message: string, statusCode: number): Error =>
  Object.assign(new Error(message), { statusCode });

export const createReservation = async (data: ReservationData) => {
  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');

    // 1. Get event info and lock the row to prevent concurrent updates
    const eventResult = await client.query(
      'SELECT has_assigned_seats, capacity, available_seats FROM events WHERE id = $1 FOR UPDATE',
      [data.eventId]
    );
    if (eventResult.rowCount === 0) {
      throw httpError('Event not found', 404);
    }
    const event = eventResult.rows[0];

    // 2. Calculate currently active pending reservations for this event
    const activeReservationsResult = await client.query(
      "SELECT COALESCE(SUM(quantity), 0) as reserved_qty FROM reservations WHERE event_id = $1 AND status = 'pending' AND expires_at > NOW()",
      [data.eventId]
    );
    const reservedQty = Number(activeReservationsResult.rows[0].reserved_qty);

    const availableTickets = event.available_seats - reservedQty;
    if (availableTickets < data.quantity) {
      throw new Error('Not enough tickets available (temporarily held by other checkouts)');
    }

    // 3. If assigned seats, check if they are free (neither permanently reserved nor temporarily held by active reservations of other users)
    if (event.has_assigned_seats && data.selectedSeats.length > 0) {
      // Check permanent reservations in event_seats
      const permSeatsResult = await client.query(
        'SELECT seat_label FROM event_seats WHERE event_id = $1 AND seat_label = ANY($2) AND is_reserved = true',
        [data.eventId, data.selectedSeats]
      );
      if ((permSeatsResult.rowCount ?? 0) > 0) {
        const takenSeats = permSeatsResult.rows.map(r => r.seat_label).join(', ');
        throw new Error(`Seats already booked: ${takenSeats}`);
      }

      // Check temporary active reservations by other users
      const tempSeatsResult = await client.query(
        `SELECT DISTINCT jsonb_array_elements_text(selected_seats) as seat_label 
         FROM reservations 
         WHERE event_id = $1 
           AND status = 'pending' 
           AND expires_at > NOW() 
           AND user_id != $2`,
        [data.eventId, data.userId]
      );
      const heldSeats = new Set(tempSeatsResult.rows.map(r => r.seat_label));
      const doubleReserved = data.selectedSeats.filter(s => heldSeats.has(s));
      if (doubleReserved.length > 0) {
        throw new Error(`Seats temporarily held by another customer: ${doubleReserved.join(', ')}`);
      }
    }

    // 4. Create the reservation
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes from now
    const reservationResult = await client.query(
      `INSERT INTO reservations (user_id, event_id, quantity, selected_seats, expires_at, status)
       VALUES ($1, $2, $3, $4, $5, 'pending')
       RETURNING id, user_id as "userId", event_id as "eventId", quantity, selected_seats as "selectedSeats", expires_at as "expiresAt", status`,
      [data.userId, data.eventId, data.quantity, JSON.stringify(data.selectedSeats), expiresAt]
    );

    await client.query('COMMIT');
    return reservationResult.rows[0];
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

export const createBooking = async (data: BookingWithReservationData) => {
  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');

    // 1. Idempotency Check: check if idempotencyKey already exists
    if (data.idempotencyKey) {
      const existingResult = await client.query(
        `SELECT id, user_id as "userId", event_id as "eventId", total_price as "totalPrice", quantity, extras, qr_code as "qrCode", created_at as "bookingDate" 
         FROM bookings 
         WHERE idempotency_key = $1`,
        [data.idempotencyKey]
      );
      if (existingResult.rows && existingResult.rows.length > 0) {
        await client.query('COMMIT');
        return existingResult.rows[0];
      }
    }

    // 2. Retrieve and lock the reservation row
    const resResult = await client.query(
      "SELECT * FROM reservations WHERE id = $1 FOR UPDATE",
      [data.reservationId]
    );
    if (resResult.rowCount === 0) {
      throw new Error('Reservation not found');
    }
    const reservation = resResult.rows[0];

    // Verify reservation belongs to the user
    if (reservation.user_id !== data.userId) {
      throw new Error('Reservation belongs to another user');
    }

    // Check if reservation is pending and not expired
    if (reservation.status !== 'pending') {
      throw new Error(`Reservation is already ${reservation.status}`);
    }
    if (new Date(reservation.expires_at) < new Date()) {
      throw new Error('Reservation has expired');
    }

    // 3. Lock event row and derive the authoritative price from stored data.
    // NEVER trust a total supplied by the client.
    const eventResult = await client.query(
      'SELECT title, price, has_assigned_seats, capacity, available_seats FROM events WHERE id = $1 FOR UPDATE',
      [reservation.event_id]
    );
    const event = eventResult.rows[0];
    if (!event) {
      throw httpError('Event not found', 404);
    }
    if (event.available_seats < reservation.quantity) {
      throw new Error('Not enough tickets available');
    }

    const requestedExtras = data.extras || [];
    const resolvedExtras: { name: string; price: number; quantity: number }[] = [];
    let extrasTotal = 0;

    for (const item of requestedExtras) {
      const extraResult = await client.query(
        'SELECT name, price FROM event_extras WHERE event_id = $1 AND name = $2 LIMIT 1',
        [reservation.event_id, item.name]
      );
      const extra = extraResult.rows[0];
      if (!extra) {
        throw httpError(`Extra not available: ${item.name}`, 400);
      }
      const price = Number(extra.price);
      extrasTotal += price * item.quantity;
      resolvedExtras.push({ name: extra.name, price, quantity: item.quantity });
    }

    const totalPrice =
      Math.round((Number(event.price) * reservation.quantity + extrasTotal) * 100) / 100;

    // 4. Lock user balance row
    const userResult = await client.query(
      'SELECT balance FROM users WHERE id = $1 FOR UPDATE',
      [data.userId]
    );
    const userBalance = Number(userResult.rows[0].balance);
    if (userBalance < totalPrice) {
      throw new Error('Insufficient balance');
    }

    // 5. If assigned seats, double check permanent seat availability
    const selectedSeats = reservation.selected_seats; // Array from JSONB
    if (event.has_assigned_seats && selectedSeats.length > 0) {
      const seatsResult = await client.query(
        'SELECT seat_label FROM event_seats WHERE event_id = $1 AND seat_label = ANY($2) AND is_reserved = true',
        [reservation.event_id, selectedSeats]
      );
      if ((seatsResult.rowCount ?? 0) > 0) {
        const takenSeats = seatsResult.rows.map(r => r.seat_label).join(', ');
        throw new Error(`Seats already reserved: ${takenSeats}`);
      }
    }

    // 6. Create the booking record
    const qrCode = `QR-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
    const bookingResult = await client.query(
      `INSERT INTO bookings (user_id, event_id, total_price, quantity, extras, qr_code, idempotency_key) 
       VALUES ($1, $2, $3, $4, $5, $6, $7) 
       RETURNING id, user_id as "userId", event_id as "eventId", total_price as "totalPrice", quantity, extras, qr_code as "qrCode", created_at as "bookingDate"`,
      [
        data.userId,
        reservation.event_id,
        totalPrice,
        reservation.quantity,
        JSON.stringify(resolvedExtras),
        qrCode,
        data.idempotencyKey
      ]
    );
    const booking = bookingResult.rows[0];

    // 7. Update user balance
    await client.query('UPDATE users SET balance = balance - $1 WHERE id = $2', [totalPrice, data.userId]);

    // 8. Update event available seats
    await client.query(
      'UPDATE events SET available_seats = available_seats - $1 WHERE id = $2',
      [reservation.quantity, reservation.event_id]
    );

    // 9. Update event_seats if applicable
    if (event.has_assigned_seats && selectedSeats.length > 0) {
      await client.query(
        'UPDATE event_seats SET is_reserved = true, booking_id = $1 WHERE event_id = $2 AND seat_label = ANY($3)',
        [booking.id, reservation.event_id, selectedSeats]
      );
    }

    // 10. Update reservation status to completed
    await client.query(
      "UPDATE reservations SET status = 'completed' WHERE id = $1",
      [data.reservationId]
    );

    await client.query('COMMIT');

    // Send async real-time notification
    try {
      const { NotificationService } = await import('../services/notificationService.js');
      await NotificationService.sendNotification(data.userId, {
        title: 'Booking Confirmed!',
        message: `Your booking for "${event.title}" (${reservation.quantity} ticket(s)) has been confirmed. Code: ${booking.qrCode}`,
        type: 'booking'
      });
    } catch (nsErr) {
      console.error('Failed to send booking notification:', nsErr);
    }

    return booking;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

export const getReservationById = async (id: number) => {
  const result = await db.query(
    'SELECT * FROM reservations WHERE id = $1',
    [id]
  );
  return result.rows[0];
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
