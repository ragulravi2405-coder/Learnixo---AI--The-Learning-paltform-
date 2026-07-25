const Review = require('../models/Review');
const Course = require('../models/Course');

// Submit a review for a course (student only)
// Expected body: { courseId, rating, comment }
const submitReview = async (req, res) => {
  try {
    const userId = req.user._id;
    const { courseId, rating, comment } = req.body;
    if (!courseId || !rating) {
      return res.status(400).json({ success: false, message: 'courseId and rating are required' });
    }
    // Ensure rating is within bounds
    const numericRating = Number(rating);
    if (numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5' });
    }
    // Create review
    const review = await Review.create({
      courseId,
      studentId: userId,
      rating: numericRating,
      comment,
    });
    // Optionally update course average rating
    const reviews = await Review.find({ courseId });
    const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
    await Course.findByIdAndUpdate(courseId, { rating: avgRating });
    return res.json({ success: true, data: review });
  } catch (err) {
    console.error('Submit review error:', err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

// Get all reviews for a specific course (public)
const getReviewsByCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const reviews = await Review.find({ courseId })
      .populate('studentId', 'name email')
      .sort({ createdAt: -1 });
    return res.json({ success: true, count: reviews.length, data: reviews });
  } catch (err) {
    console.error('Get reviews error:', err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { submitReview, getReviewsByCourse };
