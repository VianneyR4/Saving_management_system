/* eslint-disable no-console */
const { Sequelize } = require('sequelize');
const dotenv = require('dotenv');

dotenv.config();

const {
  DB_URL,
  DB_HOST = 'localhost',
  DB_PORT = '5432',
  DB_NAME,
  DB_USER,
  DB_PASSWORD,
  NODE_ENV,
} = process.env;

const connectionString =
  DB_URL ||
  (DB_NAME && DB_USER
    ? `postgres://${DB_USER}:${encodeURIComponent(DB_PASSWORD || '')}@${DB_HOST}:${DB_PORT}/${DB_NAME}`
    : undefined);

if (!connectionString) {
  console.warn('[DB] Missing DB_URL or (DB_NAME, DB_USER). Database will not connect.');
}

// Only initialize Sequelize when we have a valid connection string
let sequelize = null;
if (connectionString) {
  sequelize = new Sequelize(connectionString, {
    logging: NODE_ENV === 'development' ? console.log : false,
    dialect: 'postgres',
    dialectOptions: {
      ssl: {
        require: true,
        rejectUnauthorized: false, // Required for cloud databases that use SSL by default
      },
    },
  });
}

async function connect() {
  if (!connectionString) return;
  try {
    await sequelize.authenticate();
    console.log('[DB] PostgreSQL connection has been established successfully.');
  } catch (error) {
    console.error('[DB] Unable to connect to the database:', error.message);
    process.exit(1);
  }
}

module.exports = { sequelize, connect };
