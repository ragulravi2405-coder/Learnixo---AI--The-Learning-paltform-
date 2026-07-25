const express = require('express');
const { createSubscription, webhook, getStatus } = require('../controllers/subscriptionController');
const { authMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

// Create a new subscription (protected route)
router.post('/create', authMiddleware, createSubscription);

// Razorpay subscription webhook (public endpoint, Razorpay will POST)
router.post('/webhook', webhook);

// Get subscription status for a specific subscription ID (protected route)
router.get('/status/:subId', authMiddleware, getStatus);

module.exports = router;
