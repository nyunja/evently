import db from '../config/db.js';
import bcrypt from 'bcryptjs';

const isoDate = (daysFromNow: number): string => {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  return date.toISOString().slice(0, 10);
};

async function seed() {
  try {
    console.log('Starting user seeding process...');

    const hashedPassword = await bcrypt.hash('password123', 10);

    // Seed Admin
    const admin = await db.query(
      `INSERT INTO users (name, email, password, role, balance, avatar, notification_settings) 
       VALUES ($1, $2, $3, $4, $5, $6, $7) 
       ON CONFLICT (email) DO UPDATE SET 
         password = EXCLUDED.password,
         role = EXCLUDED.role,
         name = EXCLUDED.name,
         balance = EXCLUDED.balance,
         avatar = EXCLUDED.avatar,
         notification_settings = EXCLUDED.notification_settings
       RETURNING id`,
      [
        'Admin User', 
        'admin@evently.com', 
        hashedPassword, 
        'admin', 
        500.00, 
        'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg',
        JSON.stringify({ eventReminders: true, newEvents: true, priceDrops: true, bookingConfirmations: true })
      ]
    );
    const adminId = admin.rows[0].id;
    console.log('Admin user seeded.');

    // Seed Regular User
    const user = await db.query(
      `INSERT INTO users (name, email, password, role, balance, avatar, notification_settings) 
       VALUES ($1, $2, $3, $4, $5, $6, $7) 
       ON CONFLICT (email) DO UPDATE SET 
         password = EXCLUDED.password,
         name = EXCLUDED.name,
         balance = EXCLUDED.balance,
         avatar = EXCLUDED.avatar,
         notification_settings = EXCLUDED.notification_settings
       RETURNING id`,
      [
        'Regular User', 
        'user@evently.com', 
        hashedPassword, 
        'user', 
        150.00, 
        'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg',
        JSON.stringify({ eventReminders: true, newEvents: true, priceDrops: true, bookingConfirmations: true })
      ]
    );
    const userId = user.rows[0]?.id;
    console.log('Regular user seeded.');

    // Seed some events and link to users
    await db.query('DELETE FROM events');
    
    const events = [
      {
        title: 'Tech Summit 2024',
        description: 'The biggest tech event of the year.',
        date: isoDate(20),
        time: '09:00',
        venue: 'Tech Hub',
        location: 'Silicon Valley',
        image: 'https://images.pexels.com/photos/1181396/pexels-photo-1181396.jpeg',
        category: 'Conference',
        price: 299,
        rating: 4.9,
        status: 'approved',
        organizer_id: adminId
      },
      {
        title: 'Community Music Night',
        description: 'Relax and enjoy local artists.',
        date: isoDate(27),
        time: '19:00',
        venue: 'The Garage',
        location: 'Portland, OR',
        image: 'https://images.pexels.com/photos/167636/pexels-photo-167636.jpeg',
        category: 'Music',
        price: 0,
        rating: 4.2,
        status: 'pending',
        organizer_id: userId || adminId // Fallback if regular user conflict
      }
    ];

    for (const event of events) {
      await db.query(
        `INSERT INTO events (title, description, date, time, venue, location, image, category, price, rating, status, organizer_id, has_assigned_seats, capacity, available_seats) 
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)`,
        [
          event.title,
          event.description,
          event.date,
          event.time,
          event.venue,
          event.location,
          event.image,
          event.category,
          event.price,
          event.rating,
          event.status,
          event.organizer_id,
          true,
          100,
          100
        ]
      );
    }

    console.log('Seeding completed successfully.');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding users/events:', error);
    process.exit(1);
  }
}

seed();
