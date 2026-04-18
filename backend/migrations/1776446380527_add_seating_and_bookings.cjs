
exports.up = (pgm) => {
  // Update events table
  pgm.addColumns('events', {
    has_assigned_seats: { type: 'boolean', default: false, notNull: true },
    capacity: { type: 'integer', default: 100, notNull: true },
    available_seats: { type: 'integer', default: 100, notNull: true },
  });

  // Create event_extras table
  pgm.createTable('event_extras', {
    id: 'id',
    event_id: {
      type: 'integer',
      notNull: true,
      references: '"events"',
      onDelete: 'CASCADE',
    },
    name: { type: 'string', notNull: true },
    description: { type: 'string' },
    price: { type: 'numeric', notNull: true, default: 0 },
    icon: { type: 'string' }, // e.g., "🍿"
    created_at: {
      type: 'timestamp',
      notNull: true,
      default: pgm.func('current_timestamp'),
    },
  });

  // Create bookings table
  pgm.createTable('bookings', {
    id: 'id',
    user_id: {
      type: 'integer',
      notNull: true,
      references: '"users"',
      onDelete: 'CASCADE',
    },
    event_id: {
      type: 'integer',
      notNull: true,
      references: '"events"',
      onDelete: 'CASCADE',
    },
    total_price: { type: 'numeric', notNull: true },
    quantity: { type: 'integer', notNull: true, default: 1 },
    extras: { type: 'jsonb', default: '[]' }, // Array of selected extra names and prices
    status: { type: 'string', notNull: true, default: 'confirmed' },
    qr_code: { type: 'string', unique: true },
    created_at: {
      type: 'timestamp',
      notNull: true,
      default: pgm.func('current_timestamp'),
    },
  });

  // Create event_seats table (Normalized for scalability)
  pgm.createTable('event_seats', {
    id: 'id',
    event_id: {
      type: 'integer',
      notNull: true,
      references: '"events"',
      onDelete: 'CASCADE',
    },
    seat_label: { type: 'string', notNull: true }, // e.g., "A1"
    is_reserved: { type: 'boolean', notNull: true, default: false },
    booking_id: {
      type: 'integer',
      references: '"bookings"',
      onDelete: 'SET NULL',
    },
  });

  // Ensure unique seat labels per event
  pgm.addConstraint('event_seats', 'unique_seat_per_event', {
    unique: ['event_id', 'seat_label'],
  });

  // Indexes for performance
  pgm.createIndex('event_seats', ['event_id', 'is_reserved']);
  pgm.createIndex('bookings', 'user_id');
  pgm.createIndex('bookings', 'event_id');
};

exports.down = (pgm) => {
  pgm.dropTable('event_seats');
  pgm.dropTable('bookings');
  pgm.dropTable('event_extras');
  pgm.dropColumns('events', ['has_assigned_seats', 'capacity', 'available_seats']);
};
