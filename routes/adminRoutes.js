const express = require('express');
const router = express.Router();
const { authMiddleware, adminOnly: adminMiddleware } = require('../middleware/authMiddleware');
const { submitVerification, getPendingAdmins, verifyAdmin } = require('../controllers/adminController');

// Submit verification data (any logged-in user can request admin upgrade)
router.post('/verify', authMiddleware, submitVerification);

// Get list of pending admin verifications (admin only)
router.get('/pending', authMiddleware, adminMiddleware, getPendingAdmins);

// Approve/reject an admin verification (admin only)
router.put('/verify/:adminId', authMiddleware, adminMiddleware, verifyAdmin);

module.exports = router;
