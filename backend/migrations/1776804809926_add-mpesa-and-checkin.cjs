exports.up = (pgm) => {
  pgm.addColumns('bookings', {
    is_checked_in: { type: 'boolean', default: false, notNull: true },
  });

  pgm.createTable('mpesa_transactions', {
    id: 'id',
    user_id: {
      type: 'integer',
      notNull: true,
      references: '"users"',
      onDelete: 'CASCADE',
    },
    amount: { type: 'numeric(10,2)', notNull: true },
    phone_number: { type: 'varchar(15)', notNull: true },
    checkout_request_id: { type: 'varchar(255)', notNull: true, unique: true },
    merchant_request_id: { type: 'varchar(255)' },
    status: { type: 'varchar(50)', notNull: true, default: 'pending' },
    created_at: {
      type: 'timestamp',
      notNull: true,
      default: pgm.func('current_timestamp'),
    },
    updated_at: {
      type: 'timestamp',
      notNull: true,
      default: pgm.func('current_timestamp'),
    },
  });
};

exports.down = (pgm) => {
  pgm.dropTable('mpesa_transactions');
  pgm.dropColumns('bookings', ['is_checked_in']);
};
