/* eslint-disable no-console */
import dotenv from 'dotenv';
dotenv.config();

import { connect } from '../src/utils/db.js';
import { User, syncModels } from '../src/models/index.js';
import { hashPassword } from '../src/utils/password.js';

async function createAdmin() {
  const name = process.env.ADMIN_NAME || 'Admin';
  const email = process.env.ADMIN_EMAIL || 'admin@gmail.com';
  const password = process.env.ADMIN_PASSWORD || '123456';

  try {
    await connect();
    await syncModels();

    const existing = await User.findOne({ where: { email } });
    if (existing) {
      console.log(`⚠️  Admin already exists: ${email}`);
      process.exit(0);
    }

    await User.create({
      name,
      email,
      passwordHash: hashPassword(password),
      deviceId: null,
      deviceVerified: true,
      balance: 0,
      role: 'admin',
    });

    console.log('✅ Admin created');
    console.log(`   Email: ${email}`);
    console.log(`   Password: ${password}`);
    process.exit(0);
  } catch (err) {
    console.error('❌ Failed to create admin:', err);
    process.exit(1);
  }
}

createAdmin();


