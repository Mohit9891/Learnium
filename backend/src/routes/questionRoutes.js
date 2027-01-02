const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { optionalAuth } = require('../middleware/authMiddleware');
const { schemas: s, validateBody: body } = require('../middleware/requestSchemas');
const {
  validateObjectIdParam,
  validateDifficultyQuery,
} = require('../middleware/validate');
const {
  getQuestionsByChapter,
  getQuestionById,
  submitAttempt,
  bookmarkQuestion,
  removeBookmark,
} = require('../controllers/questionController');

// Hybrid access: guests may practise without saving progress. Signed-in users
// get the same questions plus persisted attempts, streaks and mistakes.
router.get(
  '/chapters/:chapterId/questions',
  optionalAuth,
  validateObjectIdParam('chapterId'),
  validateDifficultyQuery,
  getQuestionsByChapter
);
router.get('/questions/:id', optionalAuth, validateObjectIdParam('id'), getQuestionById);
router.post(
  '/questions/:id/attempt',
  optionalAuth,
  validateObjectIdParam('id'),
  body(s.attempt),
  submitAttempt
);
router.post('/questions/:id/bookmark', authMiddleware, validateObjectIdParam('id'), body(s.empty), bookmarkQuestion);
router.delete(
  '/questions/:id/bookmark',
  authMiddleware,
  validateObjectIdParam('id'),
  body(s.empty),
  removeBookmark
);

module.exports = router;
