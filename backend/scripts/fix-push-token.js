import { sequelize } from '../src/utils/db.js';
import { DataTypes } from 'sequelize';

async function fixPushTokenColumn() {
  try {
    // Check if the column already exists
    const [results] = await sequelize.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name='users' AND column_name='pushToken';
    `);

    if (results.length === 0) {
      // Add the column if it doesn't exist
      await sequelize.query(`
        ALTER TABLE users 
        ADD COLUMN "pushToken" VARCHAR(255) NULL;
      `);
      
      console.log('✅ Added pushToken column to users table');
    } else {
      console.log('ℹ️ pushToken column already exists in users table');
    }
  } catch (error) {
    console.error('❌ Error adding pushToken column:', error.message);
  } finally {
    await sequelize.close();
  }
}

fixPushTokenColumn();
