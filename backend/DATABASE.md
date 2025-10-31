# Database Management Guide

This document provides comprehensive documentation for managing the database schema and migrations in the Savings Client application.

## Table of Contents
- [Database Setup](#database-setup)
- [Migrations](#migrations)
- [Common Tasks](#common-tasks)
- [Troubleshooting](#troubleshooting)

## Database Setup

### Prerequisites
- PostgreSQL 12+
- Node.js 16+
- NPM or Yarn

### Environment Variables
Create a `.env` file in the backend directory with the following variables:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=savings_db
DB_USER=your_db_user
DB_PASSWORD=your_db_password

# For production
DATABASE_URL=postgres://user:password@host:port/database
```

## Migrations

### Installation

1. Install the required dependencies:

```bash
npm install --save-dev sequelize-cli
```

### Available Scripts

- `npm run db:migrate` - Run all pending migrations
- `npm run db:migrate:undo` - Undo the last migration
- `npm run db:migrate:undo:all` - Undo all migrations
- `npm run db:create-migration -- --name=description` - Create a new migration file

### Creating Migrations

1. Create a new migration:

```bash
npm run db:create-migration -- --name=add_new_column_to_users
```

2. Edit the generated migration file in `src/migrations/`

Example migration file:

```javascript
'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('Users', 'newColumn', {
      type: Sequelize.STRING,
      allowNull: true
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('Users', 'newColumn');
  }
};
```

3. Run the migration:

```bash
npm run db:migrate
```

## Common Tasks

### Seeding the Database

To seed the database with initial data:

```bash
npm run seed
```

### Resetting the Database

To completely reset the database (be careful - this will drop all data):

```bash
# Undo all migrations
npm run db:migrate:undo:all

# Run all migrations again
npm run db:migrate

# Seed the database
npm run seed
```

## Database Schema

### Users Table
- `id` - Primary key
- `name` - User's full name
- `email` - Unique email address
- `passwordHash` - Hashed password
- `deviceId` - Device identifier for multi-factor auth
- `isAdmin` - Boolean indicating admin status
- `createdAt` - Timestamp of creation
- `updatedAt` - Timestamp of last update

### Transactions Table
- `id` - Primary key
- `amount` - Transaction amount (DECIMAL)
- `type` - 'deposit' or 'withdrawal'
- `status` - 'pending', 'completed', or 'failed'
- `userId` - Foreign key to Users table
- `createdAt` - Timestamp of creation
- `updatedAt` - Timestamp of last update

## Troubleshooting

### Common Issues

1. **Migrations not running**
   - Ensure database credentials in `.env` are correct
   - Check that the database exists and is accessible
   - Verify that the `migrations` table exists in your database

2. **Connection Issues**
   - Check if PostgreSQL is running
   - Verify network connectivity to the database
   - Check firewall settings if connecting to a remote database

3. **Migration Errors**
   - Check for syntax errors in your migration files
   - Ensure all required columns are present in your models
   - Verify that foreign key constraints are properly set up

### Getting Help

If you encounter any issues not covered in this guide, please:
1. Check the error message in the console
2. Verify your database connection settings
3. Check the Sequelize documentation: https://sequelize.org/
4. Open an issue in the repository if the problem persists
