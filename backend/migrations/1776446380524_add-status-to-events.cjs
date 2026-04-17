exports.shorthands = undefined;

exports.up = (pgm) => {
  pgm.addColumn('events', {
    status: { 
      type: 'varchar(20)', 
      notNull: true, 
      default: 'pending',
      comment: 'pending, approved, rejected'
    },
  });
  pgm.addIndex('events', 'status');
};

exports.down = (pgm) => {
  pgm.dropIndex('events', 'status');
  pgm.dropColumn('events', 'status');
};
