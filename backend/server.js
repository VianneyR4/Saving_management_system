/* eslint-disable no-console */
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const dotenv = require('dotenv');

dotenv.config();

const app = require('./src/app');
const { connect: connectDB } = require('./src/utils/db');
const { syncModels } = require('./src/models');

// App middlewares and routes moved into src/app.js for testing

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
