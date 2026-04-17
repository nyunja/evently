export const shorthands = undefined;

export const up = (pgm) => {
  pgm.createTable('users', {
    id: 'id',
    name: { type: 'varchar(255)', notNull: true },
    email: { type: 'varchar(255)', notNull: true, unique: true },
    password: { type: 'varchar(255)', notNull: true },
    avatar: { type: 'text' },
    role: { type: 'varchar(50)', notNull: true, default: 'user' },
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
};

export const down = (pgm) => {
  pgm.dropTable('events');
  pgm.dropTable('users');
};
