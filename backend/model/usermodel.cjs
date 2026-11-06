const { DataTypes } = require('sequelize');
const sequelize = require('../config/db_config.cjs');

const User = sequelize.define('User', {
  userid: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV1,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  password: {
    type: DataTypes.STRING,
    allowNull: true
  },
  role: {
    type: DataTypes.ENUM('reader', 'author', 'admin'),
    defaultValue: 'reader',
    allowNull: false
  },
  profileImage: {
    type: DataTypes.STRING,
    allowNull: true
  }
});

module.exports = User;