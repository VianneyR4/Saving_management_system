/* eslint-disable no-console */
import dotenv from 'dotenv';
dotenv.config();

import { sequelize } from '../src/utils/db.js';

async function fix() {
  try {
    await sequelize.authenticate();
    await sequelize.query('ALTER TABLE "users" ALTER COLUMN "deviceId" DROP NOT NULL;');
    console.log('✅ Altered users.deviceId to be NULLABLE');
    process.exit(0);
  } catch (e) {
    console.error('❌ Failed to alter column:', e);
    process.exit(1);
  }
}

fix();


