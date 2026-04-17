import db from '../config/db.js';

const events = [
  {
    title: 'Summer Music Festival',
    description: 'Join us for an unforgettable evening of live music featuring top artists from around the world.',
    date: 'July 15, 2024',
    time: '18:00',
    venue: 'Central Park',
    location: 'New York, NY',
    image: 'https://images.pexels.com/photos/1763075/pexels-photo-1763075.jpeg',
    category: 'Music',
    price: 45,
    rating: 4.5,
  },
  {
    title: 'Tech Conference 2024',
    description: 'Discover the latest in technology with industry leaders and innovative startups.',
    date: 'August 22, 2024',
    time: '09:00',
    venue: 'Convention Center',
    location: 'San Francisco, CA',
    image: 'https://images.pexels.com/photos/2774556/pexels-photo-2774556.jpeg',
    category: 'Conference',
    price: 120,
    rating: 4.8,
  },
  {
    title: 'Broadway Show',
    description: 'Experience the magic of Broadway with this acclaimed musical production.',
    date: 'September 10, 2024',
    time: '20:00',
    venue: 'Theatre District',
    location: 'New York, NY',
    image: 'https://images.pexels.com/photos/3822864/pexels-photo-3822864.jpeg',
    category: 'Theater',
    price: 85,
    rating: 4.7,
  },
  {
    title: 'Jazz Night',
    description: 'A smooth evening of jazz music at the Blue Note.',
    date: 'Tonight',
    time: '21:00',
    venue: 'Blue Note',
    location: 'New York, NY',
    image: 'https://images.pexels.com/photos/167636/pexels-photo-167636.jpeg',
    category: 'Music',
    price: 35,
    rating: 4.8,
  },
  {
    title: 'Stand-up Comedy',
    description: 'Laugh your heart out with the best comedians in town.',
    date: 'Tomorrow',
    time: '20:30',
    venue: 'Comedy Club',
    location: 'Chicago, IL',
    image: 'https://images.pexels.com/photos/713149/pexels-photo-713149.jpeg',
    category: 'Comedy',
    price: 25,
    rating: 4.6,
  },
  {
    title: 'Art Exhibition',
    description: 'Explore contemporary art at the Modern Gallery.',
    date: 'This Weekend',
    time: '10:00',
    venue: 'Modern Gallery',
    location: 'Los Angeles, CA',
    image: 'https://images.pexels.com/photos/1028638/pexels-photo-1028638.jpeg',
    category: 'Art',
    price: 15,
    rating: 4.9,
  },
  {
    title: 'Food Festival',
    description: 'Taste cuisines from all over the world at the City Square.',
    date: 'Next Week',
    time: '12:00',
    venue: 'City Square',
    location: 'Austin, TX',
    image: 'https://images.pexels.com/photos/958545/pexels-photo-958545.jpeg',
    category: 'Food',
    price: 20,
    rating: 4.7,
  },
];

async function seed() {
  try {
    console.log('Starting seeding process...');

    // Clear existing events
    await db.query('DELETE FROM events');
    console.log('Cleared existing events.');

    for (const event of events) {
      await db.query(
        `INSERT INTO events (title, description, date, time, venue, location, image, category, price, rating, status) 
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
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
        ]
      );
    }

    console.log(`Successfully seeded ${events.length} events.`);
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
}

seed();
