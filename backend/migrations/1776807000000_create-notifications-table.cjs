exports.shorthands = undefined;

exports.up = (pgm) => {
  pgm.createTable('notifications', {
    id: 'id',
    user_id: {
      type: 'integer',
      notNull: true,
      references: '"users"',
      onDelete: 'CASCADE'
    },
    title: { type: 'varchar(255)', notNull: true },
    message: { type: 'text', notNull: true },
    type: { type: 'varchar(50)', notNull: true, default: 'system' },
    is_read: { type: 'boolean', notNull: true, default: false },
    created_at: {
      type: 'timestamp',
      notNull: true,
      default: pgm.func('current_timestamp')
    }
  });

  pgm.createIndex('notifications', ['user_id', 'is_read']);
};

exports.down = (pgm) => {
  pgm.dropTable('notifications');
};
