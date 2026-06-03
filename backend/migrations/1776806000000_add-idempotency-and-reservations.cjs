exports.up = (pgm) => {
  // Add idempotency_key to bookings table
  pgm.addColumn('bookings', {
    idempotency_key: { type: 'varchar(255)', unique: true, notNull: false }
  });

  // Create reservations table
  pgm.createTable('reservations', {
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
    quantity: { type: 'integer', notNull: true, default: 1 },
    selected_seats: { type: 'jsonb', default: '[]' },
    expires_at: {
      type: 'timestamp',
      notNull: true,
    },
    status: { type: 'varchar(50)', notNull: true, default: 'pending' }, // 'pending', 'completed', 'expired'
    created_at: {
      type: 'timestamp',
      notNull: true,
      default: pgm.func('current_timestamp'),
    },
  });

  // Create indexes for fast lookup and expiration cleanup
  pgm.createIndex('reservations', ['event_id', 'status', 'expires_at']);
  pgm.createIndex('reservations', 'user_id');
};

exports.down = (pgm) => {
  pgm.dropTable('reservations');
  pgm.dropColumn('bookings', 'idempotency_key');
};
