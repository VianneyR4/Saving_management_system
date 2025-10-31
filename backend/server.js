/* eslint-disable no-console */
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const { connect: connectDB } = require('./src/utils/db');
const { syncModels } = require('./src/models');
const routes = require('./src/routes');

// Middlewares
app.use(helmet());
app.use(cors({
  origin: [
    'http://localhost:3000', 
    'http://localhost:5174',
    'http://192.168.1.68:8081', // Expo web
    'exp://192.168.1.68:8081',  // Expo client
    /^\.*exp\.expo\.dev$/,     // Expo Go app
    process.env.FRONTEND_URL
  ].filter(Boolean),
  credentials: true,
  allowedHeaders: ['Content-Type', 'Authorization'],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']
}));
app.use(express.json());

// Rate Limiting
const limiter = rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW || 15) * 60 * 1000, // minutes to ms
  max: Number(process.env.RATE_LIMIT_MAX || 100),
  message: 'Too many requests from this IP, please try again later.',
});
app.use('/api', limiter);

// API Routes
app.use('/api', routes);

// Health check (must be after routes to avoid conflicts)
app.get('/api/health', (_req, res) => {
  res.status(200).json({ 
    status: 'ok', 
    app: 'Saving Client Backend',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('[Error]', err);
  res.status(err.status || 500).json({
    message: err.message || 'Internal server error',
  });
});

const PORT = process.env.PORT || 4000;
const HOST = '0.0.0.0';

// Initialize DB, sync models, then start server
(async () => {
  await connectDB();
  await syncModels();
  app.listen(PORT, HOST, () => {
    console.log(`Saving Client backend running on port ${PORT}`);
  });
})();
