import pg from 'pg';
import axios from 'axios';
import dotenv from 'dotenv';
dotenv.config();

const { Pool } = pg;
const API_URL = `http://localhost:${process.env.PORT || 5000}/api`;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

async function setupTestData() {
  console.log('--- Setting up Test Data ---');
  
  // Clean old test users/events
  await pool.query("DELETE FROM users WHERE email LIKE 'race_user_%@example.com'");
  await pool.query("DELETE FROM events WHERE title = 'Race Condition Concert'");

  // 1. Create two test users via registration API
  const regARes = await axios.post(`${API_URL}/auth/register`, {
    name: 'User A',
    email: 'race_user_a@example.com',
    password: 'password',
    role: 'user',
  });
  const regBRes = await axios.post(`${API_URL}/auth/register`, {
    name: 'User B',
    email: 'race_user_b@example.com',
    password: 'password',
    role: 'user',
  });

  const userIdA = regARes.data.user.id;
  const userIdB = regBRes.data.user.id;

  // Top up balances directly in DB
  await pool.query(
    "UPDATE users SET balance = 200.00 WHERE id IN ($1, $2)",
    [userIdA, userIdB]
  );

  // 2. Create one test event with has_assigned_seats = true and capacity = 1
  const eventRes = await pool.query(
    `INSERT INTO events (title, description, date, time, venue, location, image, category, price, rating, organizer_id, status, has_assigned_seats, capacity, available_seats) 
     VALUES ('Race Condition Concert', 'Concert to test transactions', '2026-12-31', '20:00', 'Stadium', 'Nairobi', 'https://example.com/image.jpg', 'Music', 100.00, 5, $1, 'approved', true, 1, 1) 
     RETURNING id`,
    [userIdA] // organizer doesn't matter
  );
  const eventId = eventRes.rows[0].id;

  // 3. Create one seat label 'A1'
  await pool.query(
    `INSERT INTO event_seats (event_id, seat_label, is_reserved) 
     VALUES ($1, 'A1', false)`,
    [eventId]
  );

  console.log(`Setup complete. Users: A(ID: ${userIdA}), B(ID: ${userIdB}). Event ID: ${eventId}. Seat: A1.`);
  return { userIdA, userIdB, eventId };
}

async function runRaceConditionTest() {
  const { eventId } = await setupTestData();

  console.log('\n--- Logging in Test Users ---');
  // Log in user A
  const loginARes = await axios.post(`${API_URL}/auth/login`, {
    email: 'race_user_a@example.com',
    password: 'password',
  });
  const tokenA = loginARes.data.accessToken;

  // Log in user B
  const loginBRes = await axios.post(`${API_URL}/auth/login`, {
    email: 'race_user_b@example.com',
    password: 'password',
  });
  const tokenB = loginBRes.data.accessToken;

  console.log('Login successful.');

  console.log('\n--- Simulating Concurrent Seat Reservations (Race Condition) ---');
  const payload = {
    eventId,
    quantity: 1,
    selectedSeats: ['A1'],
  };

  const headersA = { Authorization: `Bearer ${tokenA}` };
  const headersB = { Authorization: `Bearer ${tokenB}` };

  // Fire requests concurrently
  const requestA = axios.post(`${API_URL}/bookings/reserve`, payload, { headers: headersA });
  const requestB = axios.post(`${API_URL}/bookings/reserve`, payload, { headers: headersB });

  let resA, resB;
  const results = await Promise.allSettled([requestA, requestB]);

  if (results[0].status === 'fulfilled') {
    resA = { success: true, data: results[0].value.data };
  } else {
    resA = { success: false, error: results[0].reason.response?.data?.error || results[0].reason.message };
  }

  if (results[1].status === 'fulfilled') {
    resB = { success: true, data: results[1].value.data };
  } else {
    resB = { success: false, error: results[1].reason.response?.data?.error || results[1].reason.message };
  }

  console.log('User A Result:', resA.success ? `SUCCESS (Reservation ID: ${resA.data.id})` : `FAILED (${resA.error})`);
  console.log('User B Result:', resB.success ? `SUCCESS (Reservation ID: ${resB.data.id})` : `FAILED (${resB.error})`);

  // Assertions: exactly one must succeed and one must fail
  const successCount = (resA.success ? 1 : 0) + (resB.success ? 1 : 0);
  if (successCount !== 1) {
    throw new Error(`CRITICAL FAIL: Concurrency violation! ${successCount} reservations succeeded (expected exactly 1).`);
  }
  console.log('🎉 Concurrency Check Passed: Exactly one reservation succeeded!');

  const winnerToken = resA.success ? tokenA : tokenB;
  const winnerResId = resA.success ? resA.data.id : resB.data.id;
  const winnerHeaders = { Authorization: `Bearer ${winnerToken}` };

  console.log('\n--- Simulating Idempotent Booking Completions ---');
  const idempotencyKey = 'idem-test-key-' + Date.now();
  const bookingPayload = {
    reservationId: winnerResId,
    totalPrice: 100.00,
    extras: [],
    idempotencyKey,
  };

  console.log('Sending booking request 1...');
  const bookRes1 = await axios.post(`${API_URL}/bookings`, bookingPayload, { headers: winnerHeaders });
  console.log('Booking 1 created successfully. ID:', bookRes1.data.id, 'QR Code:', bookRes1.data.qrCode);

  console.log('Sending identical booking request 2 (idempotency check)...');
  const bookRes2 = await axios.post(`${API_URL}/bookings`, bookingPayload, { headers: winnerHeaders });
  console.log('Booking 2 completed. ID:', bookRes2.data.id, 'QR Code:', bookRes2.data.qrCode);

  if (bookRes1.data.id !== bookRes2.data.id) {
    throw new Error('CRITICAL FAIL: Idempotent requests returned different booking records!');
  }
  console.log('🎉 Idempotency Check Passed: Server returned the same booking record for the duplicate request!');

  // Verify DB state
  console.log('\n--- Verifying Database Integrity ---');
  const winnerEmail = resA.success ? 'race_user_a@example.com' : 'race_user_b@example.com';
  const userDbRes = await pool.query('SELECT balance FROM users WHERE email = $1', [winnerEmail]);
  const balance = Number(userDbRes.rows[0].balance);
  console.log(`Winner's ending balance: $${balance} (Expected $100.00)`);
  if (balance !== 100.00) {
    throw new Error(`CRITICAL FAIL: Incorrect balance deduction! Balance is ${balance}`);
  }

  const eventDbRes = await pool.query('SELECT available_seats FROM events WHERE id = $1', [eventId]);
  const availSeats = Number(eventDbRes.rows[0].available_seats);
  console.log(`Event available seats: ${availSeats} (Expected 0)`);
  if (availSeats !== 0) {
    throw new Error(`CRITICAL FAIL: Event seats were not updated properly!`);
  }

  const seatDbRes = await pool.query("SELECT is_reserved FROM event_seats WHERE event_id = $1 AND seat_label = 'A1'", [eventId]);
  const seatReserved = seatDbRes.rows[0].is_reserved;
  console.log(`Seat A1 reserved in DB: ${seatReserved} (Expected true)`);
  if (!seatReserved) {
    throw new Error(`CRITICAL FAIL: Seat A1 was not marked as reserved!`);
  }

  console.log('\n🌟 ALL TESTS PASSED SUCCESSFULLY! 🌟');
}

runRaceConditionTest()
  .catch(err => {
    console.error('Test run failed:', err);
    process.exit(1);
  })
  .finally(() => pool.end());
