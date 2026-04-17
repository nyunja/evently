
exports.up = (pgm) => {
  pgm.addColumns('users', {
    balance: {
      type: 'numeric',
      notNull: true,
      default: 100.00,
    },
  });
};

exports.down = (pgm) => {
  pgm.dropColumns('users', ['balance']);
};
