const express = require('express');
const router = express.Router();
const { askTutor, generateQuiz } = require('../controllers/aiController');
const { authMiddleware, adminOnly } = require('../middleware/authMiddleware');

router.post('/ask-tutor', authMiddleware, askTutor);
router.post('/generate-quiz', authMiddleware, adminOnly, generateQuiz);

module.exports = router;
