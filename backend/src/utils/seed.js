/* eslint-disable no-console */
/**
 * Seed script to create initial users
 * Run with: node src/utils/seed.js
 */

const dotenv = require('dotenv');
dotenv.config();

const { connect } = require('./db');
const { User, syncModels } = require('../models');
const { hashPassword } = require('./password');

async function seedUsers() {
  try {
    await connect();
    await syncModels();

    const users = [
      // Admin user without device binding
      {
        name: process.env.ADMIN_NAME || 'Admin',
        email: process.env.ADMIN_EMAIL || 'admin@gmail.com',
        password: process.env.ADMIN_PASSWORD || '123456',
        deviceId: null,
        role: 'admin',
      },
      {
        name: 'User Client',
        email: 'client@gmail.com',
        password: '123456',
        deviceId: '32c18835',
        role: 'customer',
      },
      {
        name: 'User Mobile',
        email: 'mobile@gmail.com',
        password: '123456',
        deviceId: '1761872328948',
        role: 'customer',
      },
    ];

    for (const userData of users) {
      const existing = await User.findOne({ where: { email: userData.email } });

      if (existing) {
        console.log(`⚠️  User already exists: ${userData.email}`);
        continue;
      }

      await User.create({
        name: userData.name,
        email: userData.email,
        passwordHash: hashPassword(userData.password),
        deviceId: userData.deviceId,
        deviceVerified: userData.role === 'admin' ? true : true,
        balance: 0,
        role: userData.role,
      });

      console.log(`✅ Created user: ${userData.email}`);
      console.log(`   Password: ${userData.password}`);
      console.log(`   Device ID: ${userData.deviceId ?? '(none)'}`);
    }

    console.log('\n🎉 Seeding complete!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding users:', error);
    process.exit(1);
  }
}

seedUsers();
