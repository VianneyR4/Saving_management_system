const express = require('express');
const savingsController = require('../controllers/savingsController');
const { authenticate } = require('../middlewares/auth');
const { validateAmount } = require('../middlewares/validation');

const router = express.Router();

// All routes require authentication
router.use(authenticate);

router.get('/balance', savingsController.getBalance);
router.post('/deposit', validateAmount, savingsController.deposit);
router.post('/withdraw', validateAmount, savingsController.withdraw);
router.get('/transactions', savingsController.getTransactions);

module.exports = router;
