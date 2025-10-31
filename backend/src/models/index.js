const { sequelize } = require('../utils/db');
const User = require('./User');
const Transaction = require('./Transaction');

// Sync models (create tables if they don't exist)
async function syncModels() {
  try {
    await sequelize.sync({ alter: process.env.NODE_ENV === 'development' });
    console.log('[Models] Database models synchronized');
  } catch (error) {
    console.error('[Models] Failed to sync models:', error.message);
    throw error;
  }
}

module.exports = {
  User,
  Transaction,
  syncModels,
};
