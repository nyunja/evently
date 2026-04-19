exports.shorthands = undefined;

exports.up = (pgm) => {
  pgm.createTable('users', {
    id: 'id',
    name: { type: 'varchar(255)', notNull: true },
    email: { type: 'varchar(255)', notNull: true, unique: true },
    password: { type: 'varchar(255)', notNull: true },
    avatar: { type: 'text' },
    role: { type: 'varchar(50)', notNull: true, default: 'user' },
    balance: { type: 'numeric', notNull: true, default: 100.00 },
    notification_settings: { 
      type: 'jsonb', 
      notNull: true, 
      default: '{"eventReminders": true, "newEvents": true, "priceDrops": true, "bookingConfirmations": true}' 
    },
    created_at: {
      type: 'timestamp',
      notNull: true,
      default: pgm.func('current_timestamp'),
    },
  });

  pgm.createTable('events', {
    id: 'id',
    title: { type: 'varchar(255)', notNull: true },
    description: { type: 'text', notNull: true },
    date: { type: 'varchar(100)', notNull: true },
    time: { type: 'varchar(50)', notNull: true },
    venue: { type: 'varchar(255)', notNull: true },
    location: { type: 'varchar(255)', notNull: true },
    image: { type: 'text', notNull: true },
    category: { type: 'varchar(100)', notNull: true },
    price: { type: 'numeric', notNull: true, default: 0 },
    rating: { type: 'numeric', default: 0 },
    status: { type: 'varchar(20)', notNull: true, default: 'pending' },
    has_assigned_seats: { type: 'boolean', default: false, notNull: true },
    capacity: { type: 'integer', default: 100, notNull: true },
    available_seats: { type: 'integer', default: 100, notNull: true },
    organizer_id: {
      type: 'integer',
      references: '"users"',
      onDelete: 'CASCADE',
    },
    created_at: {
      type: 'timestamp',
      notNull: true,
      default: pgm.func('current_timestamp'),
    },
  });

  pgm.createIndex('events', 'status');
};

exports.down = (pgm) => {
  pgm.dropTable('events');
  pgm.dropTable('users');
};
