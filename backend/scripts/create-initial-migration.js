import { Sequelize } from 'sequelize';
import { fileURLToPath } from 'url';
import path from 'path';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

const migrationName = process.argv[2] || 'initial';
const timestamp = new Date().getTime();
const migrationFileName = `${timestamp}-${migrationName}.js`;

const migrationContent = `import { Sequelize } from 'sequelize';

export const up = async (queryInterface, Sequelize) => {
  // Create Users table
  await queryInterface.createTable('Users', {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
      type: Sequelize.STRING,
      allowNull: false,
    },
    email: {
      type: Sequelize.STRING,
      allowNull: false,
      unique: true,
    },
    passwordHash: {
      type: Sequelize.STRING,
      allowNull: false,
    },
    deviceId: {
      type: Sequelize.STRING,
      allowNull: false,
    },
    isAdmin: {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
    },
    createdAt: {
      type: Sequelize.DATE,
      allowNull: false,
      defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
    },
    updatedAt: {
      type: Sequelize.DATE,
      allowNull: false,
      defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
    },
  });

  // Create Transactions table
  await queryInterface.createTable('Transactions', {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    amount: {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: false,
    },
    type: {
      type: Sequelize.ENUM('deposit', 'withdrawal'),
      allowNull: false,
    },
    status: {
      type: Sequelize.ENUM('pending', 'completed', 'failed'),
      defaultValue: 'completed',
    },
    userId: {
      type: Sequelize.INTEGER,
      references: {
        model: 'Users',
        key: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    createdAt: {
      type: Sequelize.DATE,
      allowNull: false,
      defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
    },
    updatedAt: {
      type: Sequelize.DATE,
      allowNull: false,
      defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
    },
  });

  // Add indexes
  await queryInterface.addIndex('Transactions', ['userId']);
  await queryInterface.addIndex('Transactions', ['type']);
  await queryInterface.addIndex('Transactions', ['createdAt']);
};

export const down = async (queryInterface, Sequelize) => {
  await queryInterface.dropTable('Transactions');
  await queryInterface.dropTable('Users');
};
`;

// Save the migration file
import fs from 'fs';
import path from 'path';

const migrationsDir = path.join(__dirname, 'src', 'migrations');
const migrationPath = path.join(migrationsDir, migrationFileName);

if (!fs.existsSync(migrationsDir)) {
  fs.mkdirSync(migrationsDir, { recursive: true });
}

fs.writeFileSync(migrationPath, migrationContent);
console.log(`Created migration: ${migrationPath}`);
