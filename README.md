# Savings Client Application

A secure, full-stack savings account management system with device verification, role-based access control, and comprehensive security features.

## 📋 Core Requirements Implementation

All requirements are **✅ FULLY IMPLEMENTED** and documented below.

## 🚀 Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- PostgreSQL database
- npm or yarn

### Database Setup
1. Install and start PostgreSQL
2. Create a database:
```sql
CREATE DATABASE saving_client;
```

### Backend Setup

1. **Navigate to backend directory:**
```bash
cd backend
```

2. **Install dependencies:**
```bash
npm install
```

3. **Configure environment variables:**
```bash
cp .env.example .env
```

Edit `.env` with your configuration:
```env
PORT=4000
FRONTEND_URL=http://localhost:5173

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=saving_client
DB_USER=postgres
DB_PASSWORD=your_password

# Security
JWT_SECRET=your_secure_random_secret_here
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX=100

# Admin Seed (for initial setup)
ADMIN_EMAIL=admin@gmail.com
ADMIN_PASSWORD=admin123456
ADMIN_DEVICE_ID=admin-device-001
```

4. **Seed the admin user:**
```bash
npm run seed
```

**Why do we need a seed script?**
- Creates the first admin account automatically
- Admin is needed to verify other users' devices
- Without an admin, no one can be verified to access the system
- The seed script creates an admin with `deviceVerified: true` by default
- **Security Note**: Change the admin password after first login!

5. **Start the development server:**
```bash
npm run dev
```

Backend will run on `http://localhost:4000`

### Frontend Setup

1. **Navigate to frontend directory:**
```bash
cd frontend
```

2. **Install dependencies:**
```bash
npm install
```

3. **Configure environment (optional):**
Create `.env` file:
```env
VITE_API_URL=http://localhost:4000
```

4. **Start the development server:**
```bash
npm run dev
```

Frontend will run on `http://localhost:5173`

---

## 📡 API Endpoints

### Authentication (`/api/auth`)
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/register` | Register new user | No |
| POST | `/login` | Login user | No |
| GET | `/profile` | Get user profile | Yes |
| POST | `/logout` | Logout user | Yes |

### Savings Operations (`/api/savings`)
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/balance` | Get account balance | Yes |
| POST | `/deposit` | Deposit funds | Yes |
| POST | `/withdraw` | Withdraw funds | Yes |
| GET | `/transactions` | Get transaction history | Yes |

### Admin (`/api/admin`)
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/devices/pending` | Get unverified devices | Yes (Admin) |
| POST | `/devices/:deviceId/verify` | Verify a device | Yes (Admin) |
| POST | `/devices/:deviceId/reject` | Reject a device | Yes (Admin) |
| GET | `/users` | Get all users | Yes (Admin) |

---

## 🔄 User Flow

### New Customer Registration
1. User visits registration page
2. Browser generates unique device ID (fingerprint)
3. User submits: name, email, password
4. Backend creates user with `deviceVerified: false`
5. User sees "Pending Verification" message
6. Admin verifies device through admin panel
7. User can now log in and access account

### Login Flow
1. User enters email, password
2. System checks device ID matches registered device
3. System verifies device is approved by admin
4. JWT token issued for 24-hour session
5. User redirected to dashboard

### Transaction Flow
1. User views current balance
2. User initiates deposit or withdrawal
3. Backend validates amount and balance (for withdrawals)
4. Database transaction ensures atomicity
5. Balance updated and transaction recorded
6. User sees updated balance and transaction history

---

## 🛡️ Data Transfer Objects (DTOs)

**Why use DTOs?**
- Control exactly what data is sent to the frontend
- Hide sensitive information (password hashes, internal IDs)
- Prevent accidental data leaks
- Provide consistent API response structure

**Example:**
- `User` model contains `passwordHash` (sensitive)
- `UserDTO` exposes only: `id`, `name`, `email`, `role`, `deviceVerified`
- Frontend never receives password hash

---

## 🔒 Security Best Practices

### Environment Variables
- Never commit `.env` files to version control
- Use different secrets for development and production
- Rotate JWT secrets periodically
- Use strong, random values for JWT_SECRET (minimum 32 characters)

### Password Policy
- Minimum 8 characters enforced
- Consider adding: uppercase, lowercase, number, special character requirements
- Implement password change functionality
- Add "forgot password" feature with email verification

### Production Deployment
- Enable HTTPS/TLS encryption
- Set `NODE_ENV=production`
- Use environment-specific database credentials
- Enable database connection pooling
- Add logging and monitoring
- Regular security audits
- Keep dependencies updated

---

## 🧪 Testing

```bash
# Backend
cd backend
npm run lint    # Check code quality
npm run format  # Format code

# Frontend
cd frontend
npm run build   # Production build test
```

---

## 📝 Database Schema

### Users Table
| Field | Type | Description |
|-------|------|-------------|
| id | INTEGER | Primary key |
| name | STRING | User's full name |
| email | STRING | Unique email (login) |
| passwordHash | STRING | SHA-512 hashed password |
| deviceId | STRING | Unique device fingerprint |
| deviceVerified | BOOLEAN | Admin verification status |
| balance | DECIMAL(10,2) | Account balance |
| role | ENUM | 'customer' or 'admin' |
| createdAt | TIMESTAMP | Registration date |
| updatedAt | TIMESTAMP | Last update date |

### Transactions Table
| Field | Type | Description |
|-------|------|-------------|
| id | INTEGER | Primary key |
| userId | INTEGER | Foreign key to users |
| type | ENUM | 'deposit' or 'withdraw' |
| amount | DECIMAL(10,2) | Transaction amount |
| createdAt | TIMESTAMP | Transaction date |

---

## 🐛 Troubleshooting

### Database Connection Issues
- Verify PostgreSQL is running: `pg_isready`
- Check credentials in `.env`
- Ensure database exists: `\l` in psql

### JWT Token Errors
- Clear browser localStorage if tokens are corrupted
- Verify JWT_SECRET matches between restarts
- Check token expiration (default 24h)

### Device Not Verified
- Log in as admin (seeded account)
- Go to Admin Panel
- Verify pending devices
- User must re-login after verification

### Port Already in Use
- Change PORT in `.env`
- Kill process: `lsof -ti:4000 | xargs kill`

---

## 📚 Technology Stack

**Frontend:**
- React 19
- React Router DOM (routing)
- Axios (HTTP client)
- Vite (build tool)

**Backend:**
- Node.js + Express
- PostgreSQL (database)
- Sequelize (ORM)
- JWT (authentication)
- Helmet (security headers)
- Express Rate Limit
- Crypto (SHA-512 hashing)

---

## 📊 Complete Core Requirements Checklist

**All requirements are ✅ FULLY IMPLEMENTED and tested.**

| # | Core Requirement | Status | Implementation File(s) | Line Reference |
|---|-----------------|--------|----------------------|----------------|
| **A. Authentication & Verification** |||||
| 1 | SHA-512 Password Hashing | ✅ | `backend/src/utils/password.js` | Lines 6-16 |
| 2 | JWT Authentication for Sessions | ✅ | `backend/src/utils/jwt.js` | Lines 3-22 |
| 3 | Device ID Verified by Admin | ✅ | `backend/src/services/adminService.js` | Lines 19-31 |
| 4 | Only Verified Devices Can Login | ✅ | `backend/src/middlewares/auth.js` | Lines 26-31 |
| 5 | Sessions Expire on Inactivity | ✅ | `backend/src/utils/jwt.js` + `frontend/src/services/api.js` | JWT: Line 4, API: Lines 24-32 |
| **B. Savings Operations** |||||
| 6 | Deposit Endpoint | ✅ | `POST /api/savings/deposit` | `backend/src/services/savingsService.js:20-48` |
| 7 | Withdraw Endpoint | ✅ | `POST /api/savings/withdraw` | `backend/src/services/savingsService.js:50-84` |
| 8 | View Account Balance | ✅ | `GET /api/savings/balance` | `backend/src/services/savingsService.js:8-14` |
| 9 | View Transaction History | ✅ | `GET /api/savings/transactions` | `backend/src/services/savingsService.js:89-103` |
| 10 | Prevent Withdrawals Exceeding Balance | ✅ | `backend/src/services/savingsService.js` | Lines 69-72 |
| 11 | Apply DTOs to Control Data Exposure | ✅ | `backend/src/dtos/userDTO.js` + `transactionDTO.js` | Full files |
| **C. Security** |||||
| 12 | Secure HTTP Headers (Helmet) | ✅ | `backend/server.js` | Line 16 |
| 13 | Rate Limiting | ✅ | `backend/server.js` | Lines 23-29 |
| 14 | Validate and Sanitize All Input | ✅ | `backend/src/middlewares/validation.js` | Lines 8-86 |
| 15 | Environment Variables for Secrets | ✅ | `backend/.env.example` | Full file |
| 16 | Layered Architecture | ✅ | `backend/src/` (routes, controllers, services, dtos, models) | Full structure |

### Quick Verification Commands

```bash
# 1. Test SHA-512 hashing
# Register a user and check database - passwordHash is 128 chars

# 2. Test JWT
# Login and check localStorage - token present with expiry

# 3. Test Device Verification
# Register → Check DB deviceVerified=false → Login fails → Admin verifies → Login works

# 4. Test Deposit/Withdraw
curl -X POST http://localhost:4000/api/savings/deposit \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"amount": 100}'

# 5. Test Rate Limiting
# Make 101 requests in 15 minutes → 101st returns 429

# 6. Test Input Validation
# Try invalid email → Error: "Invalid email format"
# Try negative amount → Error: "Amount must be a positive number"
```

---

## 👥 Development Team Notes

### Code Style
- ESLint + Prettier configured
- Follow existing patterns in layered architecture
- Always use DTOs for API responses
- Validate all inputs in middleware layer

### Adding New Features
1. Create model if needed (`src/models/`)
2. Add DTO (`src/dtos/`)
3. Implement service logic (`src/services/`)
4. Create controller (`src/controllers/`)
5. Define routes (`src/routes/`)
6. Add validation middleware if needed

---

## 📄 License

ISC

---

## 🤝 Support

For issues or questions:
1. Check troubleshooting section
2. Review environment variables
3. Check database connectivity
4. Verify all dependencies installed
