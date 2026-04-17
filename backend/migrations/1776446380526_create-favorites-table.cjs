
exports.up = (pgm) => {
  pgm.createTable('favorites', {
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
    created_at: {
      type: 'timestamp',
      notNull: true,
      default: pgm.func('current_timestamp'),
    },
  });

  // Composite primary key ensures a user can only favorite an event once
  pgm.addConstraint('favorites', 'favorites_pkey', {
    primaryKey: ['user_id', 'event_id'],
  });
};

exports.down = (pgm) => {
  pgm.dropTable('favorites');
};
