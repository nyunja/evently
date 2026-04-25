exports.shorthands = undefined;

exports.up = (pgm) => {
  pgm.addColumns('events', {
    latitude: { type: 'decimal', notNull: false },
    longitude: { type: 'decimal', notNull: false },
  });
};

exports.down = (pgm) => {
  pgm.dropColumns('events', ['latitude', 'longitude']);
};
