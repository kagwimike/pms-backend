const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const UserInvitation = sequelize.define('UserInvitation', {
  id: {
    type: DataTypes.BIGINT,
    primaryKey: true,
    autoIncrement: true,
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  username: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  first_name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  last_name: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: '',
  },
  phone: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  tenant_id_passport: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  citizenship: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  gender: {
    type: DataTypes.ENUM('MALE', 'FEMALE', 'OTHER', 'PREFER_NOT_TO_SAY'),
    allowNull: true,
  },
  role: {
    type: DataTypes.ENUM('TENANT', 'CARETAKER', 'AGENT', 'VENDOR'),
    allowNull: false,
  },
  token_hash: {
    type: DataTypes.STRING(64),
    allowNull: false,
    unique: true,
  },
  invited_by: {
    type: DataTypes.BIGINT,
    allowNull: false,
  },
  expires_at: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  accepted_at: {
    type: DataTypes.DATE,
    allowNull: true,
  },
}, {
  tableName: 'user_invitations',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

module.exports = UserInvitation;
