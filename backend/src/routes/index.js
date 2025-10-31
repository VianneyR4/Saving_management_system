const express = require('express');
const authRoutes = require('./authRoutes');
const savingsRoutes = require('./savingsRoutes');
const adminRoutes = require('./adminRoutes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/savings', savingsRoutes);
router.use('/admin', adminRoutes);

module.exports = router;
