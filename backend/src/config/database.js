import dotenv from 'dotenv';

dotenv.config();

const commonOptions = {
  dialectOptions: {
    ssl: {
      require: true,
      rejectUnauthorized: false, // Required for Neon, which uses SSL by default
    },
  },
};

const development = {
  url: process.env.DATABASE_URL || `postgres://${process.env.DB_USER}:${process.env.DB_PASSWORD}@${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_NAME}`,
  dialect: 'postgres',
  ...commonOptions,
  logging: console.log,
};

const test = {
  url: process.env.TEST_DATABASE_URL || `postgres://${process.env.TEST_DB_USER}:${process.env.TEST_DB_PASSWORD}@${process.env.TEST_DB_HOST}:${process.env.TEST_DB_PORT}/${process.env.TEST_DB_NAME}`,
  dialect: 'postgres',
  ...commonOptions,
  logging: false,
};

const production = {
  url: process.env.DATABASE_URL || `postgres://${process.env.DB_USER}:${process.env.DB_PASSWORD}@${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_NAME}`,
  dialect: 'postgres',
  ...commonOptions,
  logging: false,
};



export default { development, test, production };
export { development, test, production };
