const sequelize = require('../config/db');
const User = require('./User');
const Rating = require('./Rating');

Rating.belongsTo(User, {
  as: 'reviewer',
  foreignKey: 'userId',
  onDelete: 'CASCADE',
});

Rating.belongsTo(User, {
  as: 'store',
  foreignKey: 'storeId',
  onDelete: 'CASCADE',
});

User.hasMany(Rating, {
  as: 'reviewsWritten',
  foreignKey: 'userId',
  onDelete: 'CASCADE',
});

User.hasMany(Rating, {
  as: 'reviewsReceived',
  foreignKey: 'storeId',
  onDelete: 'CASCADE',
});

module.exports = {
  sequelize,
  User,
  Rating,
};
