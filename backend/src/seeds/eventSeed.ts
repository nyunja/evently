import db from '../config/db.js';

const isoDate = (daysFromNow: number): string => {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  return date.toISOString().slice(0, 10);
};

const events = [
  {
    title: 'Summer Music Festival',
    description: 'Join us for an unforgettable evening of live music featuring top artists from around the world.',
    date: isoDate(10),
    time: '18:00',
    venue: 'Central Park',
    location: 'New York, NY',
    image: 'https://images.pexels.com/photos/1763075/pexels-photo-1763075.jpeg',
    category: 'Music',
    price: 45,
    rating: 4.5,
    has_assigned_seats: true,
    latitude: 40.7812,
    longitude: -73.9665,
  },
  {
    title: 'Tech Conference 2024',
    description: 'Discover the latest in technology with industry leaders and innovative startups.',
    date: isoDate(20),
    time: '09:00',
    venue: 'Convention Center',
    location: 'San Francisco, CA',
    image: 'https://images.pexels.com/photos/2774556/pexels-photo-2774556.jpeg',
    category: 'Conference',
    price: 120,
    rating: 4.8,
    latitude: 37.7842,
    longitude: -122.4016,
  },
  {
    title: 'Broadway Show',
    description: 'Experience the magic of Broadway with this acclaimed musical production.',
    date: isoDate(30),
    time: '20:00',
    venue: 'Theatre District',
    location: 'New York, NY',
    image: 'https://images.pexels.com/photos/3822864/pexels-photo-3822864.jpeg',
    category: 'Theater',
    price: 85,
    rating: 4.7,
    latitude: 40.7590,
    longitude: -73.9845,
  },
  {
    title: 'Jazz Night',
    description: 'A smooth evening of jazz music at the Blue Note.',
    date: isoDate(0),
    time: '21:00',
    venue: 'Blue Note',
    location: 'New York, NY',
    image: 'https://images.pexels.com/photos/167636/pexels-photo-167636.jpeg',
    category: 'Music',
    price: 35,
    rating: 4.8,
    latitude: 40.7309,
    longitude: -74.0007,
  },
  {
    title: 'Stand-up Comedy',
    description: 'Laugh your heart out with the best comedians in town.',
    date: isoDate(1),
    time: '20:30',
    venue: 'Comedy Club',
    location: 'Chicago, IL',
    image: 'https://images.pexels.com/photos/713149/pexels-photo-713149.jpeg',
    category: 'Comedy',
    price: 25,
    rating: 4.6,
    latitude: 41.8781,
    longitude: -87.6298,
  },
  {
    title: 'Art Exhibition',
    description: 'Explore contemporary art at the Modern Gallery.',
    date: isoDate(3),
    time: '10:00',
    venue: 'Modern Gallery',
    location: 'Los Angeles, CA',
    image: 'https://images.pexels.com/photos/1028638/pexels-photo-1028638.jpeg',
    category: 'Art',
    price: 15,
    rating: 4.9,
    latitude: 34.0522,
    longitude: -118.2437,
  },
  {
    title: 'Food Festival',
    description: 'Taste cuisines from all over the world at the City Square.',
    date: isoDate(7),
    time: '12:00',
    venue: 'City Square',
    location: 'Austin, TX',
    image: 'https://images.pexels.com/photos/958545/pexels-photo-958545.jpeg',
    category: 'Food',
    price: 20,
    rating: 4.7,
    latitude: 30.2672,
    longitude: -97.7431,
  },
];

async function seed() {
  const client = await db.pool.connect();
  try {
    console.log('Starting seeding process...');
    await client.query('BEGIN');
    
    // Clear existing tables
    await client.query('DELETE FROM event_seats');
    await client.query('DELETE FROM event_extras');
    await client.query('DELETE FROM bookings');
    await client.query('DELETE FROM favorites');
    await client.query('DELETE FROM events');
    console.log('Cleared existing data.');

    for (const event of events) {
      const result = await client.query(
        `INSERT INTO events (title, description, date, time, venue, location, image, category, price, rating, status, has_assigned_seats, capacity, available_seats, latitude, longitude) 
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16) 
         RETURNING id`,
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
          'approved',
          event.has_assigned_seats || false,
          100,
          100,
          event.latitude,
          event.longitude
        ]
      );
      const eventId = result.rows[0].id;

      // Seed extras for this event
      const eventExtras = [
        { name: 'Popcorn & Cola', price: 10, icon: '🍿', description: 'Salt medium' },
        { name: 'VIP Package', price: 25, icon: '🎁', description: 'VIP experience' }
      ];

      for (const extra of eventExtras) {
        await client.query(
          'INSERT INTO event_extras (event_id, name, price, icon, description) VALUES ($1, $2, $3, $4, $5)',
          [eventId, extra.name, extra.price, extra.icon, extra.description]
        );
      }

      // Seed seats if it has assigned seats
      if (event.has_assigned_seats) {
        const rows = ['A', 'B', 'C', 'D'];
        for (const row of rows) {
          for (let i = 1; i <= 10; i++) {
            await client.query(
              'INSERT INTO event_seats (event_id, seat_label, is_reserved) VALUES ($1, $2, $3)',
              [eventId, `${row}${i}`, false]
            );
          }
        }
      }
    }

    await client.query('COMMIT');
    console.log(`Successfully seeded ${events.length} events.`);
  } catch (error) {
    if (client) await client.query('ROLLBACK');
    console.error('Error seeding data:', error);
  } finally {
    if (client) client.release();
    process.exit(0);
  }
}

seed();
