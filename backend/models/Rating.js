const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Rating = sequelize.define('Rating', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  storeId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  rating: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: {
        args: [1],
        msg: 'Rating must be at least 1.',
      },
      max: {
        args: [5],
        msg: 'Rating cannot exceed 5.',
      },
    },
  },
}, {
  indexes: [
    {
      unique: true,
      fields: ['userId', 'storeId'],
      name: 'ratings_user_store_unique',
    },
  ],
});

module.exports = Rating;
