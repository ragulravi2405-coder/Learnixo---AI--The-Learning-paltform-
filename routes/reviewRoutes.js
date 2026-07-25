const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/authMiddleware');
const { submitReview, getReviewsByCourse } = require('../controllers/reviewController');

// Submit a review for a course (student only)
router.post('/', authMiddleware, submitReview);

// Get all reviews for a specific course
router.get('/:courseId', getReviewsByCourse);

module.exports = router;
