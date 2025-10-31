const express = require('express');
const adminController = require('../controllers/adminController');
const { authenticate, requireAdmin } = require('../middlewares/auth');

const router = express.Router();

// All routes require authentication and admin role
router.use(authenticate, requireAdmin);

router.get('/devices/pending', adminController.getPendingDevices);
router.post('/devices/:deviceId/verify', adminController.verifyDevice);
router.post('/devices/:deviceId/reject', adminController.rejectDevice);
router.get('/users', adminController.getAllUsers);
router.get('/transactions', adminController.getTransactions);
router.get('/transactions/summary', adminController.getTransactionsSummary);

module.exports = router;
