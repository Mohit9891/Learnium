const express = require('express');
const { rateLimit, ipKeyGenerator } = require('express-rate-limit');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { optionalAuth } = require('../middleware/authMiddleware');
const {
  validateObjectIdParam,
  validateAttempt,
  validateDifficultyQuery,
} = require('../middleware/validate');
const {
  getQuestionsByChapter,
  getQuestionById,
  submitAttempt,
  bookmarkQuestion,
  removeBookmark,
} = require('../controllers/questionController');
const { createReport } = require('../controllers/reportController');

// Reports: at most 10 per hour per signed-in user (or per IP for guests).
const reportLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => (req.user && req.user.id ? `user:${req.user.id}` : ipKeyGenerator(req.ip)),
  message: { message: 'Too many reports. Please try again in a while.' },
});

// Public reads (answers still stripped); writes that need identity stay protected.
router.get(
  '/chapters/:chapterId/questions',
  optionalAuth,
  validateObjectIdParam('chapterId'),
  validateDifficultyQuery,
  getQuestionsByChapter
);
router.get('/questions/:id', optionalAuth, validateObjectIdParam('id'), getQuestionById);
// Anonymous attempts allowed (graded, not stored — returns tracked:false).
router.post(
  '/questions/:id/attempt',
  optionalAuth,
  validateObjectIdParam('id'),
  validateAttempt,
  submitAttempt
);
router.post('/questions/:id/bookmark', authMiddleware, validateObjectIdParam('id'), bookmarkQuestion);
router.delete(
  '/questions/:id/bookmark',
  authMiddleware,
  validateObjectIdParam('id'),
  removeBookmark
);

// Report a problem with a question. Guests allowed.
router.post('/questions/:id/report', optionalAuth, validateObjectIdParam('id'), reportLimiter, createReport);

module.exports = router;
