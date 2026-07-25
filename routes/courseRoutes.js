const express = require('express');
const router = express.Router();
const {
  createCourse,
  getAllCourses,
  getCourseById,
} = require('../controllers/courseController');
const { authMiddleware, adminOnly } = require('../middleware/authMiddleware');

router.post('/', authMiddleware, adminOnly, createCourse);
router.get('/', getAllCourses);
router.get('/:id', getCourseById);

module.exports = router;
