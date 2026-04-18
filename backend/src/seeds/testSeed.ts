import db from '../config/db.js';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';

async function seed() {
  const client = await db.pool.connect();
  try {
    console.log('Starting verification test seeding...');
    await client.query('BEGIN');

    const hashedPassword = await bcrypt.hash('password123', 10);

    // 1. Create Test User
    const userResult = await client.query(
      `INSERT INTO users (name, email, password, role, balance) 
       VALUES ($1, $2, $3, $4, $5) 
       ON CONFLICT (email) DO UPDATE SET 
         balance = EXCLUDED.balance,
         password = EXCLUDED.password
       RETURNING id`,
      ['Tester User', 'tester@evently.com', hashedPassword, 'user', 1000.00]
    );
    const userId = userResult.rows[0].id;

    // 2. Create Test Event
    const eventResult = await client.query(
      `INSERT INTO events (title, description, date, time, venue, location, image, category, price, rating, status, has_assigned_seats, capacity, available_seats) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14) 
       RETURNING id`,
      [
        'Verification Test Event',
        'Used for automated and manual verification of the booking system.',
        '2024-12-31',
        '23:59',
        'Test Venue',
        'Test City',
        'https://images.pexels.com/photos/1105666/pexels-photo-1105666.jpeg',
        'Verification',
        50.00,
        5.0,
        'approved',
        true,
        50,
        50
      ]
    );
    const eventId = eventResult.rows[0].id;

    // 3. Create Extras
    const extras = [
      { name: 'Popcorn', price: 5, icon: '🍿' },
      { name: 'VIP Pass', price: 50, icon: '🎫' }
    ];

    for (const extra of extras) {
      await client.query(
        'INSERT INTO event_extras (event_id, name, price, icon) VALUES ($1, $2, $3, $4)',
        [eventId, extra.name, extra.price, extra.icon]
      );
    }

    // 4. Create Seats (A1 to A10)
    for (let i = 1; i <= 10; i++) {
      await client.query(
        'INSERT INTO event_seats (event_id, seat_label, is_reserved) VALUES ($1, $2, $3)',
        [eventId, `T${i}`, false]
      );
    }

    await client.query('COMMIT');
    console.log('Seeding successful!');
    console.log(`User ID: ${userId}`);
    console.log(`Event ID: ${eventId}`);

    // Output to a file for the test script
    const testData = { userId, eventId, email: 'tester@evently.com', password: 'password123' };
    const scratchDir = '/home/nyunja/.gemini/antigravity/brain/917c8e5b-86dd-415e-a650-2251b74bb251/scratch';
    if (!fs.existsSync(scratchDir)) fs.mkdirSync(scratchDir, { recursive: true });
    fs.writeFileSync(path.join(scratchDir, 'test_data.json'), JSON.stringify(testData, null, 2));

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Seeding failed:', error);
    process.exit(1);
  } finally {
    client.release();
    process.exit(0);
  }
}

seed();
